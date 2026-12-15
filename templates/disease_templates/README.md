# Fábrica de Fichas L4 — Plantillas por Paradigma Diagnóstico

Toda ficha nueva en `data/diseases/<disease_id>.json` **no requiere editar ni una línea de código del motor** (`packages/core/` ni `scripts/verify_cube_v2.py`) si cumple estas 5 reglas declarativas:

1. **Paradigma correcto (Cero LRs inventados):**
   - `bayesian_probabilistic`: enfermedades con estudios DTA reales (`meta_analysis_dta` / `cohort_study_dta`) y `≥3` tests con `source_ref` en `guidelines_registry` o `citations_registry`.
   - `criteria_driven`: síndromes definidos por consensos (`diagnostic_criteria ≥ 1` + `definitional_gate`).
   - `definitional_gold_standard`: diagnóstico definido por un gold standard objetivo (ECG, TC, bioquímica, histopatología, genética/ORPHA); solo exige `tests ≥ 1`.
   - `clinical_pattern_recognition`: diagnóstico clínico-morfológico con exclusión de imitadores (`mandatory_stat_actions`).
2. **Vitales canónicos sin colisión:** usar `fever_gt_38`, `hypothermia_lt_36`, `tachypnea_ge_30`, `hypotension_sbp_lt_90`, `acute_confusion` o `hypoxemia_*` — el motor los enlaza automáticamente a `concept_fever`, `concept_hypothermia`, `concept_tachypnea`, `concept_hypotension`, `concept_acute_confusion`, `concept_hypoxemia` sin colisiones.
3. **Criterios declarativos (`prefill_rule`):** adjuntar `prefill_rule` en `diagnostic_criteria[].items[]` (soportando `finding`, `test_state`, `test_numeric_setting_cutoff`, `vital`, `demographic`, `modifier_in`, `any_of`, `all_of`).
4. **Biomarcadores continuos (`cutoff_policy` / `dynamic_delta`):** declarar `cutoff_policy` (`setting_age_strata` para NT-proBNP o `age_linear_floor` para Dímero-D) o `result_mode: "dynamic_delta"` (troponina 0h/1h) directamente en el test JSON.
5. **Seguridad farmacológica + Sello Editorial:**
   - Todos los `regimen_drugs` llevan `atc[]` y `rxcui`; los aún no presentes en PASCAL-Rx reciben protección automática Tier-2 por `atc_class_guardrails_v1.json`.
   - Ejecutar `npm run verify:py && npm run build:core && npm run test:core` verifica los 56 axiomas (`A01`–`A56`), el sello `editorial_governance.clinical_payload_sha256` y la paridad `<1e-9` + SHA-256 con TypeScript.
