import { PASCAL_RX_DRUG_CATALOG, PASCAL_RX_SEED_DRUGS_V21, SCHEMA_VERSION, VALID_CARE_SETTINGS, VALID_DIAGNOSTIC_PARADIGMS, VALID_EVIDENCE_GRADES, VALID_EVIDENCE_ORIGINS, VALID_GUARDRAIL_SEVERITIES, VALID_ICD11_CHAPTERS, VALID_INFUSION_MODES_RX, VALID_ROUTES_RX, VALID_RX_LAB_FIELDS, VALID_RX_TAGS, VALID_TEMPORAL_PATTERNS, VALID_THERAPY_STATUS_RX } from "./constants.js";
import { computeClinicalPayloadSha256 } from "./sha256.js";
const SNAKE_ID_RE = /^[a-z][a-z0-9_]{2,63}$/;
function hasDirectedCycle(adj) {
    const state = new Map();
    const dfs = (node)=>{
        const st = state.get(node) ?? 0;
        if (st === 1) return true;
        if (st === 2) return false;
        state.set(node, 1);
        for (const nxt of adj.get(node) ?? []){
            if (dfs(nxt)) return true;
        }
        state.set(node, 2);
        return false;
    };
    for (const n of Array.from(adj.keys()).sort()){
        if ((state.get(n) ?? 0) === 0 && dfs(n)) return true;
    }
    return false;
}
function checkSeSpLrClosure(item, label, errors) {
    const { sensitivity: se, specificity: sp, lr_pos: lp, lr_neg: ln } = item;
    if (!se || !sp || !lp || !ln) return;
    if (Math.abs(lp.low - 1.0) < 1e-9 && Math.abs(lp.high - 1.0) < 1e-9) return;
    const seMid = 0.5 * (se.low + se.high);
    const spMid = 0.5 * (sp.low + sp.high);
    if (!(seMid > 0 && seMid < 1 && spMid > 0 && spMid < 1)) return;
    const calcPos = seMid / (1.0 - spMid);
    const calcNeg = (1.0 - seMid) / spMid;
    if (!(lp.low * 0.7 <= calcPos && calcPos <= lp.high * 1.45)) {
        errors.push(`${label}: V1 Se/Sp->LR+ (${calcPos.toFixed(2)}) inconsistent with lr_pos [${lp.low}, ${lp.high}]`);
    }
    if (!(ln.low * 0.7 <= calcNeg && calcNeg <= ln.high * 1.45)) {
        errors.push(`${label}: V1 Se/Sp->LR- (${calcNeg.toFixed(2)}) inconsistent with lr_neg [${ln.low}, ${ln.high}]`);
    }
}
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
export function validateDiseaseEntryV2(disease, guidelinesMap, pascalRxKb, citationsMap) {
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
    const checkGuidelineRef = (gref, loc)=>{
        const g = guidelinesMap[gref];
        if (!g) errors.push(`${loc}: unknown guideline_ref '${gref}'`);
        else if (g.status === "withdrawn") errors.push(`${loc}: V8 withdrawn guideline_ref '${gref}'`);
    };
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
            const isInverseExcluding = f.lr_pos.high < 1.0 && f.lr_neg.low > 1.0 && f.lr_pos.high < f.lr_neg.low;
            if (!isNeutral && !isInverseExcluding && f.lr_pos.low <= f.lr_neg.high) {
                errors.push(`${did}.finding.${f.id}: lr_pos.low <= lr_neg.high`);
            }
        }
        checkSeSpLrClosure(f, `${did}.finding.${f.id}`, errors);
        if (f.evidence_origin && !VALID_EVIDENCE_ORIGINS.has(f.evidence_origin)) {
            errors.push(`${did}.finding.${f.id}: invalid evidence_origin`);
        }
        if (f.evidence_grade && !VALID_EVIDENCE_GRADES.has(f.evidence_grade)) {
            errors.push(`${did}.finding.${f.id}: invalid evidence_grade`);
        }
        if (f.evidence_origin === "expert_calibrated" && (f.evidence_grade === "A" || f.evidence_grade === "B")) {
            errors.push(`${did}.finding.${f.id}: V4 expert_calibrated cannot claim Grade A/B`);
        }
        if (f.evidence_grade === "A" || f.evidence_grade === "B") {
            if (!f.source_ref) {
                errors.push(`${did}.finding.${f.id}: Grade A/B finding missing source_ref`);
            } else if (citationsMap && !guidelinesMap[f.source_ref] && !citationsMap[f.source_ref]) {
                errors.push(`${did}.finding.${f.id}: V4 unresolved Grade A/B source_ref '${f.source_ref}'`);
            }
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
        checkSeSpLrClosure(t, `${did}.test.${t.id}`, errors);
        if (!t.evidence_origin || !VALID_EVIDENCE_ORIGINS.has(t.evidence_origin)) {
            errors.push(`${did}.test.${t.id}: invalid or missing evidence_origin`);
        }
        if (t.evidence_origin === "expert_calibrated" && (t.evidence_grade === "A" || t.evidence_grade === "B")) {
            errors.push(`${did}.test.${t.id}: V4 expert_calibrated cannot claim Grade A/B`);
        }
        if (t.evidence_grade === "A" || t.evidence_grade === "B") {
            if (!t.source_ref) {
                errors.push(`${did}.test.${t.id}: Grade A/B test missing source_ref`);
            } else if (citationsMap && !guidelinesMap[t.source_ref] && !citationsMap[t.source_ref]) {
                errors.push(`${did}.test.${t.id}: V4 unresolved Grade A/B source_ref '${t.source_ref}'`);
            }
        }
        if (t.result_mode === "ordinal_strata" || t.result_mode === "continuous_cutoffs" || t.result_mode === "dynamic_delta") {
            const strata = t.strata ?? [];
            if (strata.length < 3) {
                errors.push(`${did}.test.${t.id}: ordinal/continuous/dynamic_delta test needs >=3 strata`);
            } else {
                const s1 = strata.reduce((a, b)=>a + b.p_given_disease, 0);
                const s0 = strata.reduce((a, b)=>a + b.p_given_no_disease, 0);
                if (Math.abs(s1 - 1) > 1e-4 || Math.abs(s0 - 1) > 1e-4) {
                    errors.push(`${did}.test.${t.id}: SSLR strata marginals do not sum to 1.0`);
                }
                for (const st of strata){
                    checkIv(st.sslr, `${did}.test.${t.id}.${st.stratum_id}.sslr`, errors, {
                        strictPos: true
                    });
                    if (st.p_given_no_disease <= 0) {
                        errors.push(`${did}.test.${t.id}.${st.stratum_id}: p_given_no_disease <= 0`);
                    } else {
                        const ratio = st.p_given_disease / st.p_given_no_disease;
                        if (ratio < st.sslr.low - 1e-6 || ratio > st.sslr.high + 1e-6) {
                            errors.push(`${did}.test.${t.id}.${st.stratum_id}: V2 p1/p0 (${ratio.toFixed(3)}) outside sslr [${st.sslr.low}, ${st.sslr.high}]`);
                        }
                    }
                }
            }
        }
        for (const gref of t.guideline_refs ?? []){
            checkGuidelineRef(gref, `${did}.test.${t.id}`);
        }
        for (const nr of t.narrative_numeric_prefixes ?? []){
            const pRe = nr.prefix_re ?? "";
            if (/\(\?<[=!]/.test(pRe)) {
                errors.push(`${did}.test.${t.id}: V11 iOS Safari lookbehind banned in prefix_re '${pRe}'`);
            } else {
                try {
                    new RegExp(`\\b(?:${pRe})\\b`, "i");
                } catch  {
                    errors.push(`${did}.test.${t.id}: V11 invalid regex in prefix_re '${pRe}'`);
                }
            }
        }
    }
    const allNodes = new Set([
        ...findingIds,
        ...testIds
    ]);
    const subsumesAdj = new Map();
    for (const t of disease.hypothesis_validation_tests ?? []){
        const edges = [];
        for (const sid of t.subsumes_ids ?? []){
            if (sid === t.id || !allNodes.has(sid)) {
                errors.push(`${did}.test.${t.id}: invalid subsumes_ids target '${sid}'`);
            } else {
                edges.push(sid);
            }
        }
        subsumesAdj.set(t.id, edges);
        for (const supId of t.superior_modality_supersedes ?? []){
            if (supId === t.id || !testIds.has(supId)) {
                errors.push(`${did}.test.${t.id}: V3 invalid superior_modality_supersedes target '${supId}'`);
            }
        }
    }
    if (hasDirectedCycle(subsumesAdj)) {
        errors.push(`${did}: V3 cycle detected in subsumes_ids DAG`);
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
                checkGuidelineRef(gr.guideline_id, `${did}.${ln.line_id}`);
            }
            for (const dr of ln.regimen_drugs){
                const link = dr.pascal_concomitant_link;
                const tpl = link.medication_order_template;
                if (!VALID_ROUTES_RX.has(tpl.route)) errors.push(`${did}.${dr.drug_name_es}: invalid route`);
                if (!VALID_INFUSION_MODES_RX.has(tpl.infusion_mode)) {
                    errors.push(`${did}.${dr.drug_name_es}: V5 invalid infusion_mode '${tpl.infusion_mode}'`);
                }
                if (!VALID_THERAPY_STATUS_RX.has(tpl.therapy_status)) {
                    errors.push(`${did}.${dr.drug_name_es}: V5 invalid therapy_status '${tpl.therapy_status}'`);
                }
                if (typeof tpl.indication_criticality !== "number" || tpl.indication_criticality < 0 || tpl.indication_criticality > 100) {
                    errors.push(`${did}.${dr.drug_name_es}: V5 indication_criticality out of [0,100]`);
                }
                if (dr.posology?.route && dr.posology.route !== tpl.route) {
                    errors.push(`${did}.${dr.drug_name_es}: V5 posology.route '${dr.posology.route}' != template.route '${tpl.route}'`);
                }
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
        if (crit.source_guideline_ref) checkGuidelineRef(crit.source_guideline_ref, `${did}.criteria.${crit.id}`);
    }
    for (const gr of disease.drug_disease_guardrails ?? []){
        if (gr.guideline_ref) checkGuidelineRef(gr.guideline_ref, `${did}.guardrail.${gr.id}`);
        if (!VALID_GUARDRAIL_SEVERITIES.has(gr.severity)) {
            errors.push(`${did}.guardrail.${gr.id}: V15 invalid severity '${gr.severity}'`);
        }
        for (const rtag of gr.trigger_rx_tags ?? []){
            if (!VALID_RX_TAGS.has(rtag)) {
                errors.push(`${did}.guardrail.${gr.id}: V16 unknown trigger_rx_tag '${rtag}' not in closed Rx taxonomy`);
            }
        }
    }
    if (clp && clp.fn_catastrophic_k !== undefined) {
        if (!(typeof clp.fn_catastrophic_k === "number" && clp.fn_catastrophic_k >= 10.0 && clp.fn_catastrophic_k <= 100.0)) {
            errors.push(`${did}.clp: V14 fn_catastrophic_k (${clp.fn_catastrophic_k}) outside calibrated [10, 100] scale`);
        }
    }
    if (tax?.etiology_category !== "infectious") {
        const ovStr = JSON.stringify(disease.clinical_overview ?? {}).toLowerCase();
        const evoStr = JSON.stringify(disease.evolution ?? {}).toLowerCase();
        if (ovStr.includes("control de foco") || evoStr.includes("control de foco")) {
            errors.push(`${did}: V14 non-infectious boilerplate 'control de foco' detected`);
        }
    }
    if (tax?.temporal_pattern && !VALID_TEMPORAL_PATTERNS.has(tax.temporal_pattern)) {
        errors.push(`${did}: V15 invalid temporal_pattern '${tax.temporal_pattern}'`);
    }
    for (const t of disease.hypothesis_validation_tests ?? []){
        for (const lb of t.feeds_pascal_rx_labs ?? []){
            if (!VALID_RX_LAB_FIELDS.has(lb)) {
                errors.push(`${did}.test.${t.id}: V15 invalid feeds_pascal_rx_labs field '${lb}'`);
            }
        }
    }
    for (const sa of disease.mandatory_stat_actions ?? []){
        if (!sa.name || !sa.category || !sa.reason_es || typeof sa.turnaround_hours !== "number") {
            errors.push(`${did}.stat.${sa.id}: V15 malformed mandatory_stat_actions schema`);
        }
        for (const lb of sa.feeds_pascal_rx_labs ?? []){
            if (!VALID_RX_LAB_FIELDS.has(lb)) {
                errors.push(`${did}.stat.${sa.id}: V15 invalid feeds_pascal_rx_labs field '${lb}'`);
            }
        }
    }
    if (disease.eligibility) {
        const el = disease.eligibility;
        if (el.age_days_min != null && el.age_days_max != null && el.age_days_min > el.age_days_max) {
            errors.push(`${did}.eligibility: V15 age_days_min > age_days_max`);
        }
    }
    if (disease.editorial_governance?.clinical_payload_sha256) {
        const expectedSha = computeClinicalPayloadSha256(disease);
        if (disease.editorial_governance.clinical_payload_sha256 !== expectedSha) {
            errors.push(`${did}: V10 editorial_governance.clinical_payload_sha256 mismatch (stored=${disease.editorial_governance.clinical_payload_sha256} vs computed=${expectedSha})`);
        }
    }
    return errors;
}
export function validateCubeV2(cube, pascalRxKb) {
    const errors = [];
    if (cube.schema_version !== SCHEMA_VERSION) errors.push(`schema_version mismatch: ${cube.schema_version}`);
    const gmap = cube.guidelines_registry?.guidelines ?? {};
    const cmap = cube.citations_registry?.citations ?? null;
    const diseases = cube.diseases ?? {};
    for (const [did, entry] of Object.entries(diseases)){
        if (entry.id !== did) errors.push(`key '${did}' != id '${entry.id}'`);
        errors.push(...validateDiseaseEntryV2(entry, gmap, pascalRxKb, cmap));
    }
    for (const [sid, syn] of Object.entries(cube.syndromes ?? {})){
        for (const cid of syn.candidate_disease_ids){
            if (!diseases[cid]) errors.push(`syndrome.${sid}: unknown candidate disease '${cid}'`);
        }
    }
    const ec = cube.explorer_concepts;
    if (ec) {
        for (const sc of ec.shared_concepts ?? []){
            if (sc.semiology_layer === "objective_vitals" && sc.concept_id.startsWith("concept_")) {
                if (!sc.hpo_id && !sc.snomed_ct) {
                    errors.push(`explorer_concepts.${sc.concept_id}: canonical vital missing hpo_id/snomed_ct`);
                }
            }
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
            if (sc.coarse_evidence_targets) {
                if (sc.is_red_flag) {
                    errors.push(`explorer_concepts.${sc.concept_id}: V12 coarse_evidence_targets concept must have is_red_flag=false`);
                }
                for (const [did, ct] of Object.entries(sc.coarse_evidence_targets)){
                    const d = diseases[did];
                    if (!d) {
                        errors.push(`explorer_concepts.${sc.concept_id}: V12 unknown coarse target disease '${did}'`);
                        continue;
                    }
                    checkIv(ct.lr_pos, `explorer_concepts.${sc.concept_id}.coarse.${did}.lr_pos`, errors, {
                        strictPos: true
                    });
                    const gmPos = Math.sqrt(ct.lr_pos.low * ct.lr_pos.high);
                    if (ct.lr_pos.low <= 1.0 || ct.lr_pos.high > 2.5 || gmPos > 2.1) {
                        errors.push(`explorer_concepts.${sc.concept_id}.coarse.${did}: V12 lr_pos [${ct.lr_pos.low}, ${ct.lr_pos.high}] exceeds coarse calibration bounds (1.0 < low <= high <= 2.5, GM <= 2.1)`);
                    }
                    if (ct.lr_neg) {
                        checkIv(ct.lr_neg, `explorer_concepts.${sc.concept_id}.coarse.${did}.lr_neg`, errors, {
                            strictPos: true
                        });
                    }
                    const nativeFindings = d.signs_and_symptoms ?? [];
                    const nativeIds = new Set(nativeFindings.map((f)=>f.id));
                    const nativeAxes = new Set(nativeFindings.map((f)=>f.independence_group));
                    if (!nativeAxes.has(ct.axis)) {
                        errors.push(`explorer_concepts.${sc.concept_id}.coarse.${did}: V12 axis '${ct.axis}' not aligned to any native independence_group`);
                    }
                    for (const nf of ct.subsumed_by_native_findings ?? []){
                        if (!nativeIds.has(nf)) {
                            errors.push(`explorer_concepts.${sc.concept_id}.coarse.${did}: V12 unknown subsumed_by_native_finding '${nf}'`);
                        }
                    }
                }
            }
        }
        const impliesAdj = new Map();
        for (const edge of ec.concept_relations?.implies ?? []){
            if (!edge.from || !edge.to || edge.from === edge.to) {
                errors.push(`explorer_concepts.concept_relations.implies: invalid edge ${edge.from}->${edge.to}`);
                continue;
            }
            const list = impliesAdj.get(edge.from) ?? [];
            list.push(edge.to);
            impliesAdj.set(edge.from, list);
        }
        if (hasDirectedCycle(impliesAdj)) {
            errors.push("explorer_concepts.concept_relations.implies: V3 cycle detected in concept implies DAG");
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
        const knownSharedCids = new Set((ec.shared_concepts ?? []).map((sc)=>sc.concept_id));
        for (const [did, entry] of Object.entries(diseases)){
            for (const f of entry.signs_and_symptoms ?? []){
                if (f.canonical_concept_id === "concept_fever") {
                    const fnameLow = foldV17(f.name ?? "");
                    if (fnameLow.includes("fiebre refractaria") || fnameLow.includes("refractaria a antibioticos")) {
                        errors.push(`${did}.finding.${f.id}: V18 refractory fever finding must bind to 'concept_fever_refractory', not 'concept_fever'`);
                    }
                }
                for (const cpid of f.coarse_parent_ids ?? []){
                    if (!knownSharedCids.has(cpid)) {
                        errors.push(`${did}.finding.${f.id}: V18 unknown coarse_parent_id '${cpid}'`);
                    }
                }
            }
        }
    }
    return errors;
}
const V17_VALID_CATEGORIES = new Set([
    "symptom",
    "physical_sign",
    "syndrome",
    "diagnostic_test",
    "vital_sign",
    "antecedent",
    "drug"
]);
const V17_VALID_MAPS_TO = new Set([
    "finding",
    "test",
    "vital",
    "modifier",
    "drug",
    "semiology"
]);
const V17_VALID_VITALS = new Set([
    "spo2_pct",
    "sbp_mmhg",
    "temp_c",
    "rr_bpm",
    "hr_bpm",
    "gcs_total",
    "capillary_glucose_mg_dl"
]);
const V17_VALID_MODIFIERS = new Set([
    "obesity_bmi_ge_30",
    "pregnancy",
    "ckd_gfr_lt_30",
    "atrial_fibrillation",
    "prior_antimicrobial_or_antifungal",
    "active_cancer",
    "metastatic_cancer",
    "antineoplastic_therapy:cdk4_6_inhibitor",
    "antineoplastic_therapy:cytotoxic_chemo",
    "antineoplastic_therapy:checkpoint_inhibitor",
    "antineoplastic_therapy:targeted_tki_her2_vegf",
    "antineoplastic_therapy:endocrine_only",
    "antineoplastic_therapy:other_antineoplastic",
    "host_immune_status:severe_neutropenia_hsct",
    "host_immune_status:non_neutropenic_ic",
    "host_immune_status:immunocompetent"
]);
const V17_BARE_DISEASE_BLOCKLIST = new Set([
    "malaria",
    "paludismo",
    "migrana",
    "pericarditis",
    "diseccion",
    "neumotorax",
    "urticaria",
    "dolor lumbar",
    "epilepsia",
    "neumonia",
    "meningitis",
    "apendicitis",
    "pancreatitis",
    "anafilaxia",
    "cirrosis"
]);
const V17_LOOKBEHIND_RE = /\(\?<[=!]/;
function foldV17(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
export function validateSemiologyDictionaryV1(dict, cube) {
    const errors = [];
    if (!dict || typeof dict !== "object") return [
        "V17: dictionary object missing"
    ];
    if (dict.schema_version !== "1.0.0") {
        errors.push(`V17: expected schema_version '1.0.0', got '${String(dict.schema_version)}'`);
    }
    const entries = dict.entries ?? [];
    if (!Array.isArray(entries) || entries.length < 600) {
        errors.push(`V17: expected >= 600 dictionary entries, got ${Array.isArray(entries) ? entries.length : 0}`);
        return errors;
    }
    const validFindings = new Set();
    const validTests = new Set();
    for (const sc of cube.explorer_concepts?.shared_concepts ?? []){
        if (sc.kind === "finding") validFindings.add(sc.concept_id);
        else if (sc.kind === "test") validTests.add(sc.concept_id);
    }
    for (const d of Object.values(cube.diseases ?? {})){
        for (const f of d.signs_and_symptoms ?? [])validFindings.add(f.id);
        for (const t of d.hypothesis_validation_tests ?? [])validTests.add(t.id);
    }
    const seenIds = new Set();
    for (const e of entries){
        const id = e.id;
        if (!id || !SNAKE_ID_RE.test(id)) {
            errors.push(`V17.${String(id)}: invalid snake_case id`);
            continue;
        }
        if (seenIds.has(id)) {
            errors.push(`V17.${id}: duplicate dictionary id`);
        }
        seenIds.add(id);
        if (!V17_VALID_CATEGORIES.has(e.category)) {
            errors.push(`V17.${id}: invalid category '${String(e.category)}'`);
        }
        if (!V17_VALID_MAPS_TO.has(e.maps_to_kind)) {
            errors.push(`V17.${id}: invalid maps_to_kind '${String(e.maps_to_kind)}'`);
        }
        if (!e.term_es || e.term_es.trim().length < 2 || e.term_es.trim().length > 90) {
            errors.push(`V17.${id}: term_es length out of bounds [2..90]`);
        }
        if (!e.insert_text_es || e.insert_text_es.trim().length < 2 || e.insert_text_es.trim().length > 80) {
            errors.push(`V17.${id}: insert_text_es length out of bounds [2..80]`);
        }
        if (!e.brief_def_es || e.brief_def_es.trim().length < 15 || e.brief_def_es.trim().length > 320) {
            errors.push(`V17.${id}: brief_def_es length out of bounds [15..320]`);
        }
        if (!e.exam_cue_es || e.exam_cue_es.trim().length < 10 || e.exam_cue_es.trim().length > 300) {
            errors.push(`V17.${id}: exam_cue_es length out of bounds [10..300]`);
        }
        if (e.insert_negated_es && /^(?:sin|niega|no)\s+/i.test(e.insert_negated_es.trim())) {
            errors.push(`V17.${id}: insert_negated_es must not start with sin/niega/no ('${e.insert_negated_es}')`);
        }
        if (e.insert_template_es !== null && e.insert_template_es !== undefined) {
            if (typeof e.cursor_offset !== "number" || !Number.isInteger(e.cursor_offset) || e.cursor_offset < 0 || e.cursor_offset > e.insert_template_es.length) {
                errors.push(`V17.${id}: invalid cursor_offset (${String(e.cursor_offset)}) for template length ${e.insert_template_es.length}`);
            }
        }
        const textBlob = `${e.term_es} ${e.insert_text_es} ${e.brief_def_es} ${e.exam_cue_es} ${e.red_flag_note_es ?? ""}`;
        if (V17_LOOKBEHIND_RE.test(textBlob)) {
            errors.push(`V17.${id}: forbidden ES2018 lookbehind pattern`);
        }
        const cid = e.maps_to_concept_id;
        if (e.maps_to_kind === "semiology") {
            if (cid !== null && cid !== undefined) {
                errors.push(`V17.${id}: semiology entry must have maps_to_concept_id=null`);
            }
            if (e.engine_linked !== false) {
                errors.push(`V17.${id}: semiology entry must have engine_linked=false`);
            }
        } else {
            if (!cid) {
                errors.push(`V17.${id}: maps_to_kind='${e.maps_to_kind}' requires non-null maps_to_concept_id`);
            } else if (e.maps_to_kind === "finding") {
                if (!validFindings.has(cid)) errors.push(`V17.${id}: unknown finding concept '${cid}'`);
                if (V17_BARE_DISEASE_BLOCKLIST.has(foldV17(e.insert_text_es))) {
                    errors.push(`V17.${id}: bare disease name '${e.insert_text_es}' forbidden as finding insert_text_es`);
                }
            } else if (e.maps_to_kind === "test") {
                if (!validTests.has(cid)) errors.push(`V17.${id}: unknown test concept '${cid}'`);
            } else if (e.maps_to_kind === "vital") {
                if (!V17_VALID_VITALS.has(cid)) errors.push(`V17.${id}: unknown vital id '${cid}'`);
            } else if (e.maps_to_kind === "modifier") {
                if (!V17_VALID_MODIFIERS.has(cid)) errors.push(`V17.${id}: unknown modifier id '${cid}'`);
            } else if (e.maps_to_kind === "drug") {
                if (!(cid in PASCAL_RX_DRUG_CATALOG)) errors.push(`V17.${id}: unknown PASCAL-Rx drug id '${cid}'`);
            }
            if (e.engine_linked !== true) {
                errors.push(`V17.${id}: mapped entry '${e.maps_to_kind}:${String(cid)}' must have engine_linked=true`);
            }
        }
    }
    return errors;
}


//# sourceURL=validator.ts