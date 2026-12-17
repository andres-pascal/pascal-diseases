export function stripDiseaseForEngineCore(d) {
    const tax = d.taxonomy;
    const compactFindings = (d.signs_and_symptoms ?? []).map((f)=>{
        const copy = {
            ...f
        };
        delete copy.clinical_pearl;
        delete copy.source_ref;
        delete copy.frequency;
        delete copy.phase;
        if (copy.evidence_origin !== "expert_calibrated") delete copy.evidence_origin;
        delete copy.hpo_id;
        delete copy.snomed_ct;
        return copy;
    });
    const compactTests = (d.hypothesis_validation_tests ?? []).map((t)=>{
        const copy = {
            ...t
        };
        delete copy.hypothesis_purpose;
        delete copy.expected_findings;
        delete copy.limitations_and_pitfalls;
        delete copy.source_ref;
        delete copy.guideline_refs;
        delete copy.sensitivity;
        delete copy.specificity;
        if (copy.evidence_origin !== "expert_calibrated") delete copy.evidence_origin;
        delete copy.loinc_code;
        return copy;
    });
    const compactCriteria = (d.diagnostic_criteria ?? []).map((c)=>{
        const copy = {
            ...c
        };
        delete copy.summary;
        delete copy.source_guideline_ref;
        return copy;
    });
    const compactSchemes = (d.treatment_schemes ?? []).map((sc)=>({
            scenario_id: sc.scenario_id,
            care_settings: sc.care_settings,
            default_horizon_days: sc.default_horizon_days,
            lines: (sc.lines ?? []).map((ln)=>({
                    line_id: ln.line_id,
                    line_kind: ln.line_kind,
                    line_rank: ln.line_rank,
                    line_label: ln.line_label,
                    regimen_drugs: (ln.regimen_drugs ?? []).map((dr)=>({
                            drug_name_es: dr.drug_name_es,
                            inn_en: dr.inn_en,
                            atc: dr.atc,
                            pascal_concomitant_link: {
                                link_status: dr.pascal_concomitant_link.link_status,
                                pascal_rx_drug_id: dr.pascal_concomitant_link.pascal_rx_drug_id
                            }
                        }))
                }))
        }));
    const out = {
        id: d.id,
        name_es: d.name_es,
        declared_maturity_tier: d.declared_maturity_tier,
        diagnostic_paradigm: d.diagnostic_paradigm,
        taxonomy: {
            icd11: {
                code: tax.icd11.code,
                chapter_code: tax.icd11.chapter_code
            },
            etiology_category: tax.etiology_category,
            temporal_pattern: tax.temporal_pattern
        },
        clinical_overview: {
            contextos_atencion: d.clinical_overview?.contextos_atencion ?? []
        },
        signs_and_symptoms: compactFindings,
        diagnostic_thresholds: {
            test_threshold: d.diagnostic_thresholds.test_threshold,
            treat_threshold: d.diagnostic_thresholds.treat_threshold,
            is_time_critical_empiric: d.diagnostic_thresholds.is_time_critical_empiric
        },
        pretest_priors_by_setting: d.pretest_priors_by_setting,
        clinical_loss_profile: d.clinical_loss_profile,
        hypothesis_validation_tests: compactTests,
        diagnostic_criteria: compactCriteria,
        treatment_schemes: compactSchemes,
        drug_disease_guardrails: d.drug_disease_guardrails ?? []
    };
    if (d.eligibility) out.eligibility = d.eligibility;
    if (d.prior_spectrum_overrides) out.prior_spectrum_overrides = d.prior_spectrum_overrides;
    if (d.onset_tempo_overrides) out.onset_tempo_overrides = d.onset_tempo_overrides;
    if (d.definitional_gate) out.definitional_gate = d.definitional_gate;
    if (d.mandatory_stat_actions) out.mandatory_stat_actions = d.mandatory_stat_actions;
    return out;
}
export function buildEngineCoreFromCube(fullCube) {
    const compactDiseases = {};
    for (const did of Object.keys(fullCube.diseases ?? {}).sort()){
        compactDiseases[did] = stripDiseaseForEngineCore(fullCube.diseases[did]);
    }
    return {
        cube_version: fullCube.cube_version,
        schema_version: fullCube.schema_version,
        pascal_rx_contract_version: fullCube.pascal_rx_contract_version,
        last_reviewed_at: fullCube.last_reviewed_at,
        language: fullCube.language,
        disclaimer: fullCube.disclaimer,
        guidelines_registry: {
            registry_version: fullCube.guidelines_registry.registry_version,
            last_updated: fullCube.guidelines_registry.last_updated,
            guidelines: {}
        },
        rx_contract: fullCube.rx_contract,
        regional_overlays: fullCube.regional_overlays,
        icd11_chapters_covered: fullCube.icd11_chapters_covered,
        diseases: compactDiseases,
        syndromes: fullCube.syndromes,
        explorer_concepts: fullCube.explorer_concepts
    };
}
function normalizeSearchStr(s) {
    return String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
export function createShardedCubeStore(opts) {
    const engineCore = opts.engineCore;
    const manifest = opts.manifest ?? null;
    const fallbackFullCube = opts.fallbackFullCube ?? null;
    const baseUrl = (opts.shardBaseUrl ?? "./data/shards").replace(/\/+$/, "");
    const fullDiseaseCache = new Map();
    const guidelinesMap = {
        ...fallbackFullCube?.guidelines_registry?.guidelines ?? {},
        ...engineCore.guidelines_registry?.guidelines ?? {}
    };
    const citationsMap = {
        ...fallbackFullCube?.citations_registry?.citations ?? {},
        ...engineCore.citations_registry?.citations ?? {}
    };
    const loadedChapters = new Set();
    const inflightChapters = new Map();
    const defaultFetcher = async (url)=>{
        if (typeof fetch !== "function") return null;
        try {
            const resp = await fetch(url, {
                cache: "default"
            });
            if (!resp.ok) return null;
            return await resp.json();
        } catch  {
            return null;
        }
    };
    const fetcher = opts.fetcher ?? defaultFetcher;
    const fallbackIndex = manifest ? [
        ...manifest.library_index
    ] : Object.values(fallbackFullCube?.diseases ?? engineCore.diseases ?? {}).sort((a, b)=>a.id < b.id ? -1 : a.id > b.id ? 1 : 0).map((d)=>({
            id: d.id,
            name_es: d.name_es,
            name_en: d.name_en,
            icd11_code: d.taxonomy.icd11.code,
            chapter_code: d.taxonomy.icd11.chapter_code,
            chapter_name_es: d.taxonomy.icd11.chapter_name_es,
            declared_maturity_tier: d.declared_maturity_tier,
            diagnostic_paradigm: d.diagnostic_paradigm,
            etiology_category: d.taxonomy.etiology_category,
            temporal_pattern: d.taxonomy.temporal_pattern,
            specialties: d.taxonomy.specialties ?? [],
            synonyms_es: d.taxonomy.synonyms_es ?? [],
            care_settings: d.clinical_overview?.contextos_atencion ?? [],
            summary_es: (d.clinical_overview?.resumen_clinico ?? "").slice(0, 220)
        }));
    const preNormalizedHaystacks = fallbackIndex.map((item)=>normalizeSearchStr([
            item.id,
            item.name_es,
            item.name_en,
            item.icd11_code,
            item.chapter_name_es,
            ...item.synonyms_es ?? [],
            ...item.specialties ?? [],
            item.summary_es
        ].join(" ")));
    async function loadChapter(chapterCode) {
        if (loadedChapters.has(chapterCode)) return null;
        const inflight = inflightChapters.get(chapterCode);
        if (inflight) return inflight;
        const meta = manifest?.chapters?.[chapterCode];
        const fileName = meta?.file ?? `ch${chapterCode}.json`;
        const url = `${baseUrl}/${fileName}`;
        const task = (async ()=>{
            const payload = await fetcher(url);
            if (payload && payload.diseases) {
                for (const [did, entry] of Object.entries(payload.diseases)){
                    fullDiseaseCache.set(did, entry);
                }
                if (payload.guidelines_subset) {
                    Object.assign(guidelinesMap, payload.guidelines_subset);
                }
                if (payload.citations_subset) {
                    Object.assign(citationsMap, payload.citations_subset);
                }
                loadedChapters.add(chapterCode);
                return payload;
            }
            return null;
        })();
        inflightChapters.set(chapterCode, task);
        try {
            return await task;
        } finally{
            inflightChapters.delete(chapterCode);
        }
    }
    function hasFullDisease(diseaseId) {
        return fullDiseaseCache.has(diseaseId) || Boolean(fallbackFullCube?.diseases?.[diseaseId]?.evolution);
    }
    function getDiseaseImmediate(diseaseId) {
        return fullDiseaseCache.get(diseaseId) ?? fallbackFullCube?.diseases?.[diseaseId] ?? engineCore.diseases?.[diseaseId] ?? null;
    }
    async function getFullDisease(diseaseId) {
        const cached = fullDiseaseCache.get(diseaseId);
        if (cached) return cached;
        const ch = manifest?.disease_to_chapter?.[diseaseId] ?? engineCore.diseases?.[diseaseId]?.taxonomy?.icd11?.chapter_code ?? null;
        if (ch && manifest) {
            await loadChapter(ch);
            const afterLoad = fullDiseaseCache.get(diseaseId);
            if (afterLoad) return afterLoad;
        }
        const fb = fallbackFullCube?.diseases?.[diseaseId];
        if (fb) {
            fullDiseaseCache.set(diseaseId, fb);
            return fb;
        }
        return engineCore.diseases?.[diseaseId] ?? null;
    }
    function searchLibraryIndex(query = "", chapterCode) {
        const q = normalizeSearchStr(query).trim();
        const out = [];
        for(let i = 0; i < fallbackIndex.length; i++){
            const item = fallbackIndex[i];
            if (chapterCode && item.chapter_code !== chapterCode) continue;
            if (q && !preNormalizedHaystacks[i].includes(q)) continue;
            out.push(item);
        }
        return out;
    }
    return {
        engineCore,
        manifest,
        getLoadedChapters: ()=>Array.from(loadedChapters).sort(),
        getDiseaseImmediate,
        hasFullDisease,
        loadChapter,
        getFullDisease,
        getGuidelinesMap: ()=>guidelinesMap,
        getCitationsMap: ()=>citationsMap,
        searchLibraryIndex
    };
}


//# sourceURL=shards.ts