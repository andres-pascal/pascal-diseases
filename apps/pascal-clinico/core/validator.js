import { PASCAL_RX_SEED_DRUGS_V21, SCHEMA_VERSION, VALID_CARE_SETTINGS, VALID_DIAGNOSTIC_PARADIGMS, VALID_EVIDENCE_GRADES, VALID_EVIDENCE_ORIGINS, VALID_ICD11_CHAPTERS, VALID_ROUTES_RX } from "./constants.js";
const SNAKE_ID_RE = /^[a-z][a-z0-9_]{2,63}$/;
function checkIv(iv, label, errors, opts = {}) {
    if (!iv || typeof iv !== "object" || typeof iv.low !== "number" || typeof iv.high !== "number") {
        errors.push(`${label}: invalid interval`);
        return;
    }
    if (!Number.isFinite(iv.low) || !Number.isFinite(iv.high)) {
        errors.push(`${label}: non-finite interval`);
        return;
    }
    if (iv.low > iv.high) errors.push(`${label}: low > high`);
    if (opts.strictPos && iv.low <= 0) errors.push(`${label}: low <= 0`);
    if (opts.minV !== undefined && iv.low < opts.minV) errors.push(`${label}: low < ${opts.minV}`);
    if (opts.maxV !== undefined && iv.high > opts.maxV) errors.push(`${label}: high > ${opts.maxV}`);
}
export function validateDiseaseEntryV2(disease, guidelinesMap, pascalRxKb) {
    const errors = [];
    const did = disease?.id ?? "<missing>";
    if (typeof did !== "string" || !SNAKE_ID_RE.test(did)) {
        errors.push(`${did}: invalid snake_case id`);
    }
    if (!VALID_DIAGNOSTIC_PARADIGMS.has(disease?.diagnostic_paradigm)) {
        errors.push(`${did}: invalid diagnostic_paradigm '${disease?.diagnostic_paradigm}'`);
    }
    const tax = disease?.taxonomy;
    if (!VALID_ICD11_CHAPTERS.has(tax?.icd11?.chapter_code)) {
        errors.push(`${did}: invalid ICD-11 chapter`);
    }
    if (!tax?.icd11?.code) errors.push(`${did}: missing ICD-11 code`);
    if (tax?.is_rare_disease && !tax.cross_maps?.orpha?.length) {
        errors.push(`${did}: rare disease missing ORPHA cross-map`);
    }
    for (const [s, iv] of Object.entries(disease.pretest_priors_by_setting ?? {})){
        if (!VALID_CARE_SETTINGS.has(s)) errors.push(`${did}: unknown setting '${s}'`);
        checkIv(iv, `${did}.priors.${s}`, errors, {
            minV: 1e-6,
            maxV: 1 - 1e-6,
            strictPos: true
        });
    }
    const clp = disease.clinical_loss_profile;
    if (clp) {
        for (const [s, val] of Object.entries(clp.l_fn_clu_by_setting)){
            if (!VALID_CARE_SETTINGS.has(s) || !(typeof val === "number" && val > 0 && val <= 100)) {
                errors.push(`${did}.clp.l_fn.${s}: invalid CLU value`);
            }
        }
        for (const [s, val] of Object.entries(clp.delay_rate_per_hour_by_setting)){
            if (!VALID_CARE_SETTINGS.has(s) || !(typeof val === "number" && val >= 0)) {
                errors.push(`${did}.clp.delay_rate.${s}: invalid rate`);
            }
        }
        if (clp.l_anchor_emp_clu > clp.l_anchor_full_clu) {
            errors.push(`${did}.clp: l_anchor_emp_clu > l_anchor_full_clu`);
        }
    }
    const findingIds = new Set();
    for (const f of disease.signs_and_symptoms ?? []){
        if (findingIds.has(f.id)) errors.push(`${did}: duplicate finding '${f.id}'`);
        findingIds.add(f.id);
        if (f.lr_pos) checkIv(f.lr_pos, `${did}.finding.${f.id}.lr_pos`, errors, {
            strictPos: true
        });
        if (f.lr_neg) checkIv(f.lr_neg, `${did}.finding.${f.id}.lr_neg`, errors, {
            strictPos: true
        });
        if (f.lr_pos && f.lr_neg) {
            const isNeutral = f.lr_pos.high === 1 && f.lr_neg.low === 1;
            const isInverseExcluding = f.lr_pos.high < 1.0 && f.lr_neg.low > 1.0;
            if (!isNeutral && !isInverseExcluding && f.lr_pos.low <= f.lr_neg.high) {
                errors.push(`${did}.finding.${f.id}: lr_pos.low <= lr_neg.high`);
            }
        }
        if (f.evidence_origin && !VALID_EVIDENCE_ORIGINS.has(f.evidence_origin)) {
            errors.push(`${did}.finding.${f.id}: invalid evidence_origin`);
        }
        if (f.evidence_grade && !VALID_EVIDENCE_GRADES.has(f.evidence_grade)) {
            errors.push(`${did}.finding.${f.id}: invalid evidence_grade`);
        }
        if ((f.evidence_grade === "A" || f.evidence_grade === "B") && !f.source_ref) {
            errors.push(`${did}.finding.${f.id}: Grade A/B finding missing source_ref`);
        }
    }
    const testIds = new Set();
    for (const t of disease.hypothesis_validation_tests ?? []){
        if (testIds.has(t.id)) errors.push(`${did}: duplicate test '${t.id}'`);
        testIds.add(t.id);
        checkIv(t.lr_pos, `${did}.test.${t.id}.lr_pos`, errors, {
            strictPos: true
        });
        checkIv(t.lr_neg, `${did}.test.${t.id}.lr_neg`, errors, {
            strictPos: true
        });
        if (!t.evidence_origin || !VALID_EVIDENCE_ORIGINS.has(t.evidence_origin)) {
            errors.push(`${did}.test.${t.id}: invalid or missing evidence_origin`);
        }
        if ((t.evidence_grade === "A" || t.evidence_grade === "B") && !t.source_ref) {
            errors.push(`${did}.test.${t.id}: Grade A/B test missing source_ref`);
        }
        if (t.result_mode === "ordinal_strata" || t.result_mode === "continuous_cutoffs") {
            const strata = t.strata ?? [];
            if (strata.length < 3) {
                errors.push(`${did}.test.${t.id}: ordinal/continuous test needs >=3 strata`);
            } else {
                const s1 = strata.reduce((a, b)=>a + b.p_given_disease, 0);
                const s0 = strata.reduce((a, b)=>a + b.p_given_no_disease, 0);
                if (Math.abs(s1 - 1) > 1e-4 || Math.abs(s0 - 1) > 1e-4) {
                    errors.push(`${did}.test.${t.id}: SSLR strata marginals do not sum to 1.0`);
                }
                for (const st of strata)checkIv(st.sslr, `${did}.test.${t.id}.${st.stratum_id}.sslr`, errors, {
                    strictPos: true
                });
            }
        }
        for (const gref of t.guideline_refs ?? []){
            if (!guidelinesMap[gref]) errors.push(`${did}.test.${t.id}: unknown guideline_ref '${gref}'`);
        }
    }
    const allNodes = new Set([
        ...findingIds,
        ...testIds
    ]);
    for (const t of disease.hypothesis_validation_tests ?? []){
        for (const sid of t.subsumes_ids ?? []){
            if (sid === t.id || !allNodes.has(sid)) {
                errors.push(`${did}.test.${t.id}: invalid subsumes_ids target '${sid}'`);
            }
        }
    }
    if (disease.definitional_gate) {
        const crit = (disease.diagnostic_criteria ?? []).find((c)=>c.id === disease.definitional_gate.criteria_id);
        if (!crit) {
            errors.push(`${did}.definitional_gate: unknown criteria_id`);
        } else {
            const cIds = new Set(crit.items.map((it)=>it.id));
            for (const req of disease.definitional_gate.required_item_ids){
                if (!cIds.has(req)) errors.push(`${did}.definitional_gate: unknown item '${req}'`);
            }
        }
    }
    const rxDrugs = pascalRxKb?.drugs ?? null;
    const validRxIds = rxDrugs ? new Set(Object.keys(rxDrugs)) : PASCAL_RX_SEED_DRUGS_V21;
    for (const sc of disease.treatment_schemes ?? []){
        for (const ln of sc.lines){
            if (sc.has_applicable_guidelines && ln.guideline_recommendations.length === 0) {
                errors.push(`${did}.${sc.scenario_id}.${ln.line_id}: missing guideline_recommendations`);
            }
            for (const gr of ln.guideline_recommendations){
                if (!guidelinesMap[gr.guideline_id]) errors.push(`${did}.${ln.line_id}: unknown guideline '${gr.guideline_id}'`);
            }
            for (const dr of ln.regimen_drugs){
                const link = dr.pascal_concomitant_link;
                const tpl = link.medication_order_template;
                if (!VALID_ROUTES_RX.has(tpl.route)) errors.push(`${did}.${dr.drug_name_es}: invalid route`);
                if (link.link_status === "linked_verified") {
                    const rxId = link.pascal_rx_drug_id;
                    if (!rxId || !validRxIds.has(rxId)) {
                        errors.push(`${did}.${dr.drug_name_es}: unknown PASCAL-Rx id '${rxId}'`);
                    } else if (rxDrugs && !rxDrugs[rxId].available_routes.includes(tpl.route)) {
                        errors.push(`${did}.${dr.drug_name_es}: route '${tpl.route}' unavailable for '${rxId}'`);
                    }
                } else if (link.link_status === "pending_rx_monograph" && link.pascal_rx_drug_id !== null) {
                    errors.push(`${did}.${dr.drug_name_es}: pending_rx_monograph must have null id`);
                }
            }
        }
    }
    for (const crit of disease.diagnostic_criteria ?? []){
        if (crit.source_guideline_ref && !guidelinesMap[crit.source_guideline_ref]) {
            errors.push(`${did}.criteria.${crit.id}: unknown source_guideline_ref '${crit.source_guideline_ref}'`);
        }
    }
    for (const gr of disease.drug_disease_guardrails ?? []){
        if (gr.guideline_ref && !guidelinesMap[gr.guideline_ref]) {
            errors.push(`${did}.guardrail.${gr.id}: unknown guideline_ref '${gr.guideline_ref}'`);
        }
    }
    return errors;
}
export function validateCubeV2(cube, pascalRxKb) {
    const errors = [];
    if (cube.schema_version !== SCHEMA_VERSION) errors.push(`schema_version mismatch: ${cube.schema_version}`);
    const gmap = cube.guidelines_registry?.guidelines ?? {};
    const diseases = cube.diseases ?? {};
    for (const [did, entry] of Object.entries(diseases)){
        if (entry.id !== did) errors.push(`key '${did}' != id '${entry.id}'`);
        errors.push(...validateDiseaseEntryV2(entry, gmap, pascalRxKb));
    }
    for (const [sid, syn] of Object.entries(cube.syndromes ?? {})){
        for (const cid of syn.candidate_disease_ids){
            if (!diseases[cid]) errors.push(`syndrome.${sid}: unknown candidate disease '${cid}'`);
        }
    }
    const ec = cube.explorer_concepts;
    if (ec) {
        for (const sc of ec.shared_concepts ?? []){
            for (const [did, targetId] of Object.entries(sc.disease_targets)){
                const d = diseases[did];
                if (!d) {
                    errors.push(`explorer_concepts.${sc.concept_id}: unknown disease '${did}'`);
                    continue;
                }
                const validIds = new Set(sc.kind === "finding" ? (d.signs_and_symptoms ?? []).map((f)=>f.id) : (d.hypothesis_validation_tests ?? []).map((t)=>t.id));
                if (!validIds.has(targetId)) {
                    errors.push(`explorer_concepts.${sc.concept_id}: unknown target '${did}:${targetId}'`);
                }
            }
        }
        for (const b of ec.modality_bundles ?? []){
            for (const [did, targetId] of Object.entries(b.disease_targets)){
                const d = diseases[did];
                if (!d) {
                    errors.push(`explorer_concepts.bundle.${b.bundle_id}: unknown disease '${did}'`);
                    continue;
                }
                const validTids = new Set((d.hypothesis_validation_tests ?? []).map((t)=>t.id));
                if (!validTids.has(targetId)) {
                    errors.push(`explorer_concepts.bundle.${b.bundle_id}: unknown test '${did}:${targetId}'`);
                }
            }
        }
        for (const cc of ec.chief_complaints ?? []){
            for (const did of cc.focus_disease_ids ?? []){
                if (!diseases[did]) {
                    errors.push(`explorer_concepts.chief_complaint.${cc.complaint_id}: unknown disease '${did}'`);
                }
            }
        }
    }
    return errors;
}


//# sourceURL=validator.ts