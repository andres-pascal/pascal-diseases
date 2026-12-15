# Hoja de Ruta Maestra para Robustecer y Escalar el Cubo PASCAL-Dx (`5 → 25 → 100 → 500 → 5.000+` enfermedades)

**Fecha:** 2026-12-15  
**Base auditada:** `d:\Pascal_Diseases` (v2.1, 44/44 axiomas, 59/59 tests TS, paridad `<1e-9` + SHA-256 en `gv1`–`gv9`) y `D:\pascaldrugsapproach\data\kb_seed_v2.json` (30 fármacos PK).  
**Síntesis consolidada de 4 agentes especialistas:** Nosología Clínica CIE-11, Escalabilidad Bioestadística, Terapéutica/PASCAL-Rx/Guías y Arquitectura Offline-First Android/iOS/Web.

---

## 1. Diagnóstico Crítico: Bloqueantes Día-0 (Antes de Agregar la Enfermedad #6)

Los 4 agentes coincidieron en que el motor v2.1 es matemáticamente sólido para los 5 pilotos, pero presenta **8 bloqueantes estructurales concretos** que fallarían o degradarían la seguridad clínica apenas escalemos el cubo:

| # | Bloqueante verificado en código | Ubicación exacta | Impacto al escalar |
|---|---|---|---|
| **B1** | **Crash garantizado al duplicar signos vitales:** `compileBedsideVitals` emite `fever_gt_38`, `hypothermia_lt_36`, `tachypnea_ge_30`, `hypotension_sbp_lt_90` y `acute_confusion` sin que estén en `shared_concepts`. Cuando la Enfermedad #6 declare cualquiera de ellos, el catálogo los prefija `${did}:fever_gt_38` y `evaluateExplorerPool` lanza excepción en runtime. | `packages/core/src/explorer.ts:218,449–482,975–978` | Caída inmediata en runtime al ingresar `temp_c`, `rr_bpm`, `sbp_mmhg` o `gcs`. |
| **B2** | **Lógica hardcodeada por enfermedad + 2 IDs rotos:** `deriveCriteriaPrefill` tiene `if/else if` para los 5 pilotos (referenciando `bal_aspergillus_pcr_or_culture` y `chest_xray_congestion` que no existen, y omitiendo `neutropenic_prolonged`/`icu_viral_ards`); `nt_probnp` tiene cutoffs hardcodeados en `diagnosis.ts`; `CHAPTER_DOMAIN_MAP` solo cubre 5/26 capítulos; `onset_tempo_strata` lista IDs manualmente y promueve todo el cubo a `ACTIVE_MATCH` con 0 síntomas. | `explorer.ts:73–79,580–688,1030–1046`; `diagnosis.ts:156–175`; `explorer_concepts_v2.json:63–124` | Cada enfermedad nueva obliga a editar TS + Python; falsa activación masiva al usar ALICIA. |
| **B3** | **Bug latente en `criteria.ts` con puntajes negativos y reglas no monótonas:** ante `unknown` suma `maxScore += pts` sin comprobar signo; escalas como **Wells TEP/TVP (`-2`)** o **Centor (`-1`)** invierten `minScore > maxScore`. | `packages/core/src/criteria.ts:86–91,119–129` | Corrupción de `score_interval` y falsos `NOT_MET` al incorporar TEP/TVP/faringitis. |
| **B4** | **Duplicación de tests compartidos + SSLR fuera de rango en NAC:** `recommendedPoolTests` emite filas duplicadas por enfermedad (no agrega `sumEvsi - maxBurden`); `crp_or_procalcitonin` (`50_to_100`) tiene `p1/p0 = 0.34/0.20 = 1.70 ∉ [1.8, 3.0]`; `result_mode: "dynamic_delta"` (troponina 0/1h) aún no está implementado. | `explorer.ts:1329–1355`; `community_acquired_pneumonia.json:317`; `diagnosis.ts:210,636` | Ranking sesgado de tests compartidos e inconsistencia SSLR no atrapada en CI. |
| **B5** | **Agujeros de seguridad PASCAL-Rx y Catalog Drift (8/30):** `trigger_rx_tags` nunca se evalúa; los fármacos `pending_rx_monograph` (`sertraline`, `lorazepam`, `sacubitril/valsartan`, `bisoprolol`) quedan ciegos a guardrails; basales fuera de los 30 se descartan silenciosamente (dejando `DXGR_HFREF_NON_DHP_CCB` muerto); 8/30 dosis divergen de `D:\pascaldrugsapproach\data\kb_seed_v2.json`; NAC omite 1.ª líneas reales (`amoxicilina`, `ceftriaxona`, `azitromicina`, `vancomicina`). | `concomitant_bridge.ts:114–139`; `explorer.ts:699,768–775`; `constants.ts:139–170`; `community_acquired_pneumonia.json` | Falsa sensación de seguridad en fármacos no enlazados y desincronización silenciosa con Concomitant Pascal. |
| **B6** | **Complejidad $O(N \cdot T^2)$ + SHA-256 descartados:** `evaluateExplorerPool` reconstruye el catálogo por clic y corre Bellman 2-pasos + `runHcclr` duplicado + `sha256` sobre las $N$ enfermedades incluso con 0 evidencia. | `explorer.ts:940,1025–1086`; `diagnosis.ts:1203–1220` | A 1.000 enf.: `150–400 ms`/clic; a 5.000 enf.: `>2 s`. |
| **B7** | **Techo RAM/Cold-start del monolito JS en móviles:** `cube_seed_v2.js` pesa 292 KB para 5 enf. (~45 KB/enf. L4, 90% narrativa). A 500 enf. → ~27,5 MB JS / ~195 MB pico RAM (freeze 3–5 s); a 5.000 enf. → OOM seguro en iOS Safari/WKWebView. | `scripts/build_core_esm.mjs:23–27`; `cube.ts:5,25`; `sw.js:32,61` | Pantalla blanca (Jetsam iOS / ANR Android); precache atómico roto; `sw.js` devuelve HTML en fallo de shard JSON. |
| **B8** | **Deuda de PWA/UI:** `app.js` tiene 2.683 líneas con `root.innerHTML` total por tecla y `auditDiseaseMaturityV2()` en bucle por tarjeta; `manifest.json` carece de `icons[]` (bloquea instalación Android WebAPK). | `apps/pascal-clinico/app.js:2252,2655`; `manifest.json` | Lag al tipear con >50 fichas e imposibilidad de instalar PWA como WebAPK. |

---

## 2. Arquitectura Objetivo en 4 Pilares

### Pilar A — Motor Declarativo, Ontología Canónica y Screening `<5 ms` (`@pascal-dx/core` v2.2 → v3.0)
1. **Deshardcodear el motor (Invarianza a `disease_id` — Axioma A45):**
   - Promover signos vitales/sensorio a conceptos canónicos compartidos (`concept_fever`, `concept_hypothermia`, `concept_tachypnea`, `concept_tachycardia`, `concept_hypotension`, `concept_acute_confusion`, `concept_hypoglycemia`).
   - Migrar `deriveCriteriaPrefill` a **`prefill_rule` declarativo** dentro de `DiagnosticCriteriaItem` (preservando No-Imputación).
   - Migrar `nt_probnp` y futuros biomarcadores covariables (**Dímero-D ajustado por edad `edad × 10`**, **hs-cTn 0h/1h**) a **`cutoff_policy` declarativa** + implementación real de **`result_mode: "dynamic_delta"`**.
   - Mapear los **26 capítulos CIE-11** en `CHAPTER_DOMAIN_MAP` y derivar `onset_tempo` desde `taxonomy.temporal_pattern` (sin promover por sí solo a `ACTIVE_MATCH`).
2. **Ontología Canónica (`data/ontology/canonical_concepts_v3.json`):**
   - Mapear síntomas/signos a **HPO / SNOMED-CT**, vitales/labs a **LOINC + UCUM** (con conversión de unidades anti-error 1000×), e imágenes a `modality_snomed_id` (auto-generando `modality_bundles`).
   - Reemplazar `target_propagation` manual por un **DAG formal de implicación (`implies`) y exclusión mutua (`mutually_exclusive`)**: $A \implies B$ propaga `present` hacia arriba, contrapositiva `absent` hacia abajo, evita doble conteo intra-enfermedad y previene `eConfG` artificiales.
3. **Screening Exacto en 2 Etapas + `CompiledCubeIndex` (`<5 ms` en 1.000–5.000 enfermedades, SHA-256 idéntico):**
   - Precomputar en build-time/carga el catálogo, índices invertidos (`concept -> diseases`), `RxCouplingDigest` y `zeroEvidenceBaseline[setting][did]`.
   - **Etapa 1 (`<1 ms`):** evaluar solo enfermedades tocadas ($D_{\text{touched}}$); el resto lee baseline en $O(1)$.
   - **Etapa 2 (`~2–3 ms`):** correr VoI + Bellman 2-pasos incremental $O(1)$ por eje únicamente sobre `targetSet` (y poda determinista Top-$K \times M$ para $N \ge 1.000$).
   - Corregir `criteria.ts` (puntos negativos), agregación de `recommendedPoolTests` sin duplicados, y **calibración multi-enfermedad** (priors jerárquicos 2 niveles `base_prevalence + syndrome_lift`, normalización competitiva credal en `evaluateExplorerPool`, control anti-fatiga de alarmas).
4. **Ampliación de Suite Formal (`A45`–`A56`):**
   - `A45` Invarianza a renombrado de `disease_id` (cero hardcoding); `A46` Resiliencia a colisión de vitales; `A47` Criterios con puntos negativos/exclusiones; `A48` DAG acíclico + códigos HPO/SNOMED/LOINC; `A49` Leyes de implicación jerárquica; `A50` SSLR continuo + `dynamic_delta` + paridad `spectrum_overrides`; `A51` Coherencia de priors + no-promoción por `onset_tempo`; `A52` Stress test anti-fatiga ($N=500$); `A53` Subaditividad EVSI + no-duplicación tests; `A54` Paridad `<1e-12` y SHA-256 Optimizado vs Naïve; `A55` SLA latencia p95 `<10 ms` en $N=1.000$; `A56` Desacoplamiento PASCAL-Rx + daño calibrado de 2.ª línea.

### Pilar B — Co-Evolución PASCAL-Rx, Guías Regionales y "Fábrica de Fichas L4" Anti-Alucinación
1. **Seguridad Farmacológica en 3 Niveles (Sin Fabricar PK):**
   - **Tier 1 (`linked_verified`):** motor mecanicista completo `@pascal-rx/core` + sincronización automática vía `scripts/sync_pascal_rx_contract.py` (elimina el drift 8/30 en CI).
   - **Tier 2 (`ATC_CLASS_SAFETY_MATRIX`):** tabla curada `data/rx_contract/atc_class_guardrails_v1.json` con prefijos ATC + **exclusiones explícitas por código ATC-7** (p. ej. `J01FA` macrólidos → `QT_KNOWN`, pero excluir `J01FA10` Azitromicina de `CYP3A4_STRONG_INH`). Evalúa `trigger_rx_tags`, `trigger_atc_prefixes` y basales fuera del seed de 30 fármacos (resucita `DXGR_HFREF_NON_DHP_CCB` y protege `sertraline`+`linezolid`, `lorazepam`+`fentanyl`, `IECA`+`ARNI` washout 36 h) sin inventar nunca `AUCR`/`fm_h`.
   - **Expansión coordinada PASCAL-Rx (`30 → 80` fármacos):**
     - *Bloque A (16 fármacos — lleva los 5 pilotos reales a 100% `linked_verified`):* `amoxicillin`, `amoxicillin_clavulanate`, `ceftriaxone`, `ampicillin_sulbactam`, `azithromycin`, `piperacillin_tazobactam`, `cefepime`, `vancomycin`, `liposomal_amphotericin_b`, `posaconazole_dr_tab`, `sertraline`, `lorazepam`, `levetiracetam`, `sacubitril_valsartan`, `bisoprolol`, `dapagliflozin`.
     - *Bloques B + C (34 fármacos — cubren ≥85% de Ola 1):* `enalapril`, `losartan`, `carvedilol`, `metoprolol`, `digoxin`, `diltiazem`, `verapamil`, `hydrochlorothiazide`, `empagliflozin`, `enoxaparin`, `heparin_ufh`, `rivaroxaban`, `warfarin`, `aspirin`, `clopidogrel`, `norepinephrine`, `midazolam`, `propofol`, `hydrocortisone`/`dexamethasone`, `trimethoprim_sulfamethoxazole`, `metronidazole`, `fluconazole`, `acyclovir`, `oseltamivir`, `metformin`, `insulin`, `levothyroxine`, `escitalopram`, `fluoxetine`, `haloperidol`, `carbamazepine`, `morphine`, `pantoprazole`, `tacrolimus`.
2. **Gobernanza de Guías v2 + Capas Regionales (LATAM / Argentina / España / OMS):**
   - `guidelines_registry_v2.json`: separar `document_type` (`cpg` vs `definitional_consensus` vs `pgx_guideline` vs `antimicrobial_stewardship`), TTL de vigencia automático (`24/36/60 meses`), `superseded_by` con bloqueo CI, y normalización GRADE (`normalized_strength` + `normalized_certainty`). Mover ECAs (`ESETT`) y citas DTA a `data/evidence/citations_registry_v1.json` (PMID/DOI verificados).
   - **Overlays Regionales Declarativos (`data/regional_overlays/{region}_v1.json`):** capa sobre el tronco internacional (`SADI/SAC/MSAL` Argentina, `SEIMC/SEPAR/SEC` España, `ALAT/OPS` LATAM, `WHO EML/AWaRe`) con alertas AMR computables (p. ej. resistencia neumococo macrólidos >25% degrada monoterapia y promueve Amoxicilina 1L; tamizaje de Chagas en IC-FEr).
3. **"Fábrica de Fichas L4" Anti-Alucinación:**
   - 4 plantillas por paradigma (`bayesian_probabilistic`, `criteria_driven`, `definitional_gold_standard`, `clinical_pattern_recognition`) — **cero LRs inventados** para enfermedades definitorias/raras (`ORPHA`).
   - 10 reglas nuevas de linter (`V1`–`V10`, incluyendo cierre `Se/Sp ↔ LR`, coherencia `p1/p0 ∈ [sslr.low, sslr.high]`, `expert_calibrated ⇒ grade ∈ {C, D}`, `source_ref` resuelto en registro).
   - **Viñetas canónicas declarativas** (`data/vignettes/<disease_id>.vignettes.json`, 3 por ficha) que auto-generan `golden_vectors_v2.json` y prueban paridad Python↔TS `<1e-9` automáticamente.
   - **Sello editorial criptográfico (`editorial_governance.clinical_payload_sha256`):** cualquier edición clínica sin re-firma degrada automáticamente a `needs_re_review`.

### Pilar C — Olas de Expansión Nosológica (CIE-11, 26 Capítulos)
1. **Ola 1A — Cierre de 10 Urgencias *Can't-Miss* en los 5 motivos existentes (5 → 15 L4):**
   - `pulmonary_embolism` (`BB00`), `acute_coronary_syndrome` (`BA41`), `sepsis_septic_shock` (`1G40`), `acute_bacterial_meningitis` (`1D01.0`), `acute_ischemic_stroke` (`8B11`), `intracerebral_hemorrhage` (`8B00`), `diabetic_ketoacidosis` (`5A22`), `copd_acute_exacerbation` (`CA22.0`), `heart_failure_preserved_ef` (`BD10`), `bipolar_disorder` (`6A60`).
   - Cierra el monopolio de 1 enfermedad en `cc_edema_congestion` y `cc_mood_suicidal`, y ejercita `mutually_exclusive_clusters` (`ACV isquémico vs HIC`; `TDM vs Bipolar`).
2. **Ola 1B — 10 Troncales + 5 Nuevos Motivos de Consulta + 5 Bundles (15 → 25 L4, 12 capítulos):**
   - `acute_asthma_exacerbation`, `atrial_fibrillation`, `anaphylaxis`, `acute_pyelonephritis`, `acute_kidney_injury`, `upper_gi_bleeding`, `acute_appendicitis`, `acute_cholecystitis_cholangitis`, `deep_vein_thrombosis`, `pulmonary_tuberculosis`.
   - Nuevos motivos: `cc_chest_pain`, `cc_acute_abdominal_pain`, `cc_headache_focal_neuro`, `cc_syncope_shock_palpitations`, `cc_rash_allergy_anaphylaxis`.
   - Nuevos bundles ENBS: `bundle_ecg_12lead_stat`, `bundle_vbg_lactate_ketones_bmp`, `bundle_ct_head_noncontrast`, `bundle_pocus_rush_cardiopulmonary`, `bundle_ctpa_chest`.
3. **Ola 2 — Alta Prevalencia APS + Sala + Prioridades LATAM (+60–75 enf. `L3/L4` → ~100 enf., 18/26 cap.):**
   - Dengue grave, Chagas, VIH/PJP/Mucormicosis, Endocarditis, Disección aórtica, Neumotórax, Cirrosis/PBE, Pancreatitis, Isquemia mesentérica, Preeclampsia/Eclampsia, Embarazo ectópico, Artritis séptica, SJS/TEN, Hipotiroidismo, Crisis suprarrenal, Hiponatremia/Hiperkalemia, Delirium, Abstinencia alcohólica, Toxídromes (opioides, paracetamol, serotoninérgico).
4. **Ola 3 (300–500 enf. `L1–L4`):** Subespecialidades + 150–250 enfermedades raras/huérfanas (`ORPHA`) en `definitional_gold_standard` / `criteria_driven` sin LRs ficticios.
5. **Ola 4 (26/26 capítulos completos):** Ingesta automatizada WHO ICD-11 MMS a `L0/L1` (~5.000+ categorías navegables en Biblioteca) con promoción progresiva a `L4` por demanda y carga de enfermedad.

### Pilar D — Arquitectura Offline-First en 2 Capas + App Nativa Android/iOS
1. **Separación Tier 1 / Tier 2 (de 190 MB OOM → <15 MB RAM a 5.000 enfermedades):**
   - **Tier 1 (`tier1.<hash>.json` → binario `.pidx` con TypedArrays, ~1 KB/enf.):** Spine de búsqueda + índice invertido CSR + priors/LRs/SSLRs/CLU + `RxCouplingDigest` + baseline 0-evidencia. Corre en **Web Worker** (`<5 ms` en 5.000 enf., 0 ms de jank UI).
   - **Tier 2 (`shards/<ch>_<bucket>.<hash>.json`):** narrativa clínica, evolución, posología y guías cargados lazy on-demand con LRU de 15 fichas en RAM + descarga background opcional *"Modo Guardia 100% Offline"* (`~3 MB brotli` para 500 enf., `~14 MB brotli` para 5.000 mixto).
2. **Delta Updates Criptográficos & Infraestructura Zero-Downtime:**
   - `data/manifest.json` content-addressed: ante cambios en 3 enfermedades solo baja `tier1` + 1 shard (>95% ahorro), verifica SHA-256 y hace commit atómico en IndexedDB/SQLite.
   - `sw.js` generado con hashes, fallback JSON `503` (nunca `index.html`) en `/data/*`, y toast de actualización sin `skipWaiting()` brusco durante un caso activo.
   - `Dockerfile` multi-stage con `brotli -11` + `gzip -9`, Caddy interno (`precompressed br gzip`, `immutable` 1 año, CSP anti-PHI) y `icons[]` PNG en `manifest.json`.
3. **Ruta a Android & iOS + Modularización UI:**
   - Desacoplar `@pascal-dx/core` de `@pascal-dx/core/seed` (inyectando `ICubeIndex` + `ICubeShardRepository`).
   - Modularizar `app.js` (2.683 l. → `apps/pascal-clinico/src/` con módulos `<300 l.`, event delegation único, sin `auditDiseaseMaturityV2()` en bucle, listas virtualizadas).
   - **Apps nativas inmediatas (3–5 semanas):** **Capacitor 6/7 + `@capacitor-community/sqlite` (FTS5)** compartiendo 100% de `@pascal-dx/core` + 95% de UI, seed SQLite embebido en APK/IPA para offline desde el segundo 0, y delta updates OTA de datos sin revisión de tiendas.

---

## 3. Secuencia Ejecutiva Recomendada (Plan de 90 Días)

| Fase | Horizonte | Entregables Concretos | Criterio de Salida (Gate CI) |
|---|---|---|---|
| **Fase 0 · Cimientos de Escala** | Semanas 1–2 | Deshardcodear vitales, `prefill_rule`, `cutoff_policy` + `dynamic_delta`, 26 caps.; arreglar `criteria.ts` (puntos negativos), tests compartidos, SSLR CAP, `trigger_rx_tags`; `ATC_CLASS_SAFETY_MATRIX` Tier-2; `sync_pascal_rx_contract.py`; `CompiledCubeIndex` + Screening 2-etapas; `guidelines_registry_v2` + `citations_registry_v1` + viñetas declarativas. | **56/56 axiomas (`A01`–`A56`) PASS**, paridad Python↔TS `<1e-9` + SHA-256, 0 drift con `kb_seed_v2.json`. |
| **Fase 1A · Ola 1A + Bloque A Rx** | Semanas 3–5 | 16 monografías nuevas en PASCAL-Rx (`30→46`) + re-curación de las 5 piloto (100% `linked_verified`) + **10 urgencias *Can't-Miss*** (`5→15 L4`) cerrando los 5 motivos existentes + Overlay Regional Argentina/LATAM v1. | 15 fichas `L4` (`D3-E1-Rx2`), 45 viñetas doradas con SHA-256 idéntico, `mutually_exclusive_clusters` activos. |
| **Fase 1B · Ola 1B + Shards + Modularización** | Semanas 6–8 | **10 enfermedades troncales** (`15→25 L4`) + 5 nuevos motivos + 5 `modality_bundles` + Bloque B Rx (`46→65`) + Pipeline 2-capas (`tier1` + `shards` + `manifest.json` + IndexedDB) + modularización `app.js` + `manifest.json` icons + Caddy Brotli. | 25 fichas `L4`, precache SW `<250 KB`, inferencia `<5 ms`, Lighthouse PWA Installable 100%. |
| **Fase 2 · Apps Nativas Android/iOS + Bloque C Rx** | Semanas 9–12 | Wrapper **Capacitor + SQLite FTS5** (APK/AAB + IPA) con delta sync OTA + Bloque C Rx (`65→80`) + primeros lotes de **Ola 2** (`25→50+ L4`). | App Android/iOS operando 100% en Modo Avión, búsqueda FTS5 `<2 ms`, ≥85% `linked_verified` en 50 enfermedades. |
| **Fase 3–4 · Escala Integral CIE-11** | Meses 4–9 | `tier1.pidx` binario + Web Worker (`<5 ms` en 5.000 enf.) + Ola 2 completa (`100 L3/L4`) + Ola 3 (`300–500`, raras `ORPHA` en `definitional_gold_standard`) + Ola 4 (ingesta WHO ICD-11 MMS `L0/L1` completa). | Benchmark CI en 5.000 enf.: p95 `<5 ms`, RAM `<20 MB`, 0 alucinaciones de LRs/citas. |
