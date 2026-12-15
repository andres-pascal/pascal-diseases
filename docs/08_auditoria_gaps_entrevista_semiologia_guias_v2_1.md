# Auditoría Multi-Agente de Gaps v2.1: Entrevista Médica, Semiología Objetiva, Guías Clínicas e Integración E2E

**Fecha:** 2026-12-15  
**Alcance auditado:** `apps/pascal-clinico/`, `packages/core/src/`, `data/diseases/*.json`, `data/concepts/explorer_concepts_v2.json`, `data/guidelines/guidelines_registry_v1.json`, `docs/02_esquema_datos_v2.json`, `scripts/verify_cube_v2.py`.  
**Metodología:** 4 agentes especialistas independientes en paralelo:
1. **Agente 1 (`medical_interview_auditor`)** — Entrevista Médica, Anamnesis, Demografía, HPI/ALICIA, Medicación, Alergias y ROS (`MI-1`–`MI-12`).
2. **Agente 2 (`semiology_physical_exam_auditor`)** — Semiología Objetiva, Signos Vitales Continuos, ABCDE, Examen Físico por Sistemas y Ejes Kish $L_p$ (`SM-1`–`SM-12`).
3. **Agente 3 (`clinical_guidelines_library_auditor`)** — Guías Clínicas en Biblioteca/Ficha Clínica, Gobernanza GRADE/AGREE II y Adaptación LATAM (`GL-1`–`GL-12`).
4. **Agente 4 (`stats_ux_integration_auditor`)** — Continuidad de Estado Explorador ↔ Ficha ↔ Concomitant Pascal, Acoplamiento CLU vivo y UX Móvil en Guardia (`UX-1`–`UX-12`).

---

## 1. Hallazgos Convergentes Críticos (`P0`) — Bugs y Brechas Reales

Los siguientes 12 hallazgos `P0` requieren cierre prioritario antes de escalar el cubo a Ola 1 (50–150 enfermedades):

| # | IDs de Agentes | Área | Gap / Bug Concreto Verificado en Código | Riesgo Clínico / Estadístico |
|---|---|---|---|---|
| **1** | `GL-1`, `UX-3` | Biblioteca / Guías | **Bug activo de render en `app.js:1406`**: lee `gr.strength` y `gr.evidence_quality` (inexistentes) en vez de `recommendation_class`, `evidence_level` y `section_or_note`. `g.url_or_doi` jamás se renderiza en toda la app. | Píldoras de recomendaciones vacías y cero acceso a la guía/DOI original. |
| **2** | `MI-1`, `UX-4` | Entrevista / Seguridad | **Violación de No-Imputación + Fuga entre pacientes**: `host_immune_status` arranca como `"immunocompetent"` (sin opción `"unknown"`), 6 antecedentes arrancan en `false` ("No"), Paso 1D solo tiene 2 estados y **`btn-clear-explorer` no limpia `patientModifiers`, `criteriaAnswersByDisease`, `baselineDrugIds` ni peso**. | Falso descarte de API sin interrogar inmunidad y contaminación cruzada entre el paciente A y el paciente B en guardia. |
| **3** | `SM-4`, `MI-4` | Semiología / Motor | **Bug de fan-out asimétrico en `concept_fever_refractory`**: apunta a `CAP.fever_gt_38` de forma bidireccional; negar fiebre refractaria (>72–96 h) inyecta `fever_gt_38 = "absent"` en NAC. | Penaliza con `LR− 0.55–0.72` a un paciente con NAC febril aguda de 12 h. |
| **4** | `MI-4`, `UX-6` | VoI / Anti-Túnel | **Cierre prematuro en `explorer.ts:447-456`**: en cuanto entra 1 hallazgo (ej. `orthopnea = Sí` en Disnea), `targetIds` expulsa a `CAP` e `IPA` del cálculo ENBS. | Deja de sugerir preguntas por fiebre/crepitantes y colapsa `bundle_bedside_lung_ultrasound` (coexistencia NAC + IC-FEr). |
| **5** | `UX-1`, `SM-5` | Continuidad de Estado | **Ruptura Explorador ↔ Criterios y Tratamientos**: `perDiseaseCriteria` y `criteriaAnswersByDisease` están desconectados; vitales/signos del Explorador no pre-cargan `CURB-65`, `EORTC`, `DSM-5-TR` ni `Universal IC`; `transthoracic_echocardiogram = "positive"` no destraba `lvef_le_40`; `openDiseaseSheet` resetea `selectedScenarioIdx = 0` ignorando `setting`. | Pérdida de datos al cambiar de vista, paciente de UCI abre tratamiento ambulatorio y doble carga manual en guardia. |
| **6** | `MI-3`, `UX-2`, `UX-3` | Concomitant ↔ CLU | **Medicación habitual fuera del Explorador + Falsos positivos en guardrails**: `rxLineHarmFullClu`/`EmpClu` nunca pasan a `evaluateExplorerPool`; `concomitant_bridge.ts` dispara `CONTRAINDICATED` en líneas seguras (ej. `Meropenem` + `Levetiracetam`); `indication_criticality` en `app.js` está en escala `0–10` en vez de `[0, 100]`; `baselineDrugIds` arranca con `meropenem` imputado; `screenPascalRxHardGuardrails()` no se invoca en UI. | Cortes $T_{\text{emp}}$ / $T_{\text{conf}}$ congelados ante polimedicación (Amiodarona, Rifampicina, AINEs) y alertas falsas en líneas seguras. |
| **7** | `SM-1`, `SM-2`, `MI-2` | Vitales Continuos y Demografía | **Sin demografía continua (`edad`, `sexo`, `peso/talla → IMC`) ni signos vitales continuos (`T°`, `FC`, `FR`, `PAS/PAD`, `SpO2 + FiO2 → S/F`, `GCS/AVPU`, `glucemia capilar`)**: fiebre+hipotermia binarias disparan falso conflicto `eConfG`; `tachypnea_ge_30` castiga `FR = 26 rpm` con `LR−`; `NT-proBNP` hardcodea cortes `300`/`900` ignorando ambulatorio `<125` y edad `<50 / 50–75 / >75`; `SpO2 94%` con O2 alto flujo parece normal; `glucemia capilar` minuto 0 se oculta del catálogo. | Errores reales de clasificación SSLR, omisión de hipoxemia grave con O2 suplementario, omisión de Índice de Shock (`FC/PAS`) y sin input para descartar hipoglucemia imitadora de EEC. |
| **8** | `SM-3`, `MI-10` | Triaje ABCDE y Urgencia | **Sin encuesta primaria ABCDE en Guardia/UCI + huecos en `acute_instability_red_flag_ids`**: shock cardiogénico en IC-FEr (`PAS <90` sin `SpO2 <90%`), NAC con `FR ≥30 + confusión` y plan suicida activo/catatonía en TDM no elevan `delay_rate_per_hour` ni disparan carril STAT de contención. | Subestimación de urgencia en shock cardiogénico, sepsis sin hipoxemia y crisis suicida. |
| **9** | `MI-5` | Motor H-CCLR / VoI | **Prohibición de hallazgos inversos (`LR+ < 1, LR− > 1`)** en `validator.ts:96` y `diagnosis.ts:505-511`. | Impide codificar pistas excluyentes de alta especificidad (ojos cerrados forzados contra EEC / a favor de PNES, rinorrea contra NAC bacteriana). |
| **10** | `GL-2`, `GL-3` | Guías en Ficha Clínica | **Guías invisibles en 5 de 6 pestañas** (`Biblioteca`, `Descripción`, `Signos`, `Tests`, `Criterios`, `Evolución`, `Guardrails`), campos ocultos de `evolution` y `treatment` (`pregnancy`, `elderly_frail`, `tdm_target`, `non_pharmacological_measures`), y validadores no verifican `guidelines_registry`, `criteria.source_guideline_ref`, `guardrails.guideline_ref` ni `provenance`. | La Ficha Clínica oculta el respaldo normativo que ya existe en los JSON y permite referencias rotas. |
| **11** | `GL-4`, `GL-5`, `GL-6` | Gobernanza de Guías | **Contaminación ontológica y vigencia inoperante**: mezcla CPGs con RCTs (`ESETT_SE_2019`), manuales (`DSM5_TR_2022`), conglomerados sin DOI (`CPIC`, `ALAT_SADI`) y ediciones fusionadas (`ESC_HF_2021_2023`); etiqueta mal `"GRADE"` en ECIL/AES/EORTC/CPIC; 100% figuran `"active"` pese a guías 2015–2017. | Imposible auditar vigencia, nivel real de evidencia ni escalar con rigor GRADE/AGREE II. |
| **12** | `UX-5`, `UX-8` | Ergonomía Móvil (<60 s) | **Fricción crítica en móvil y búsqueda rota sin tildes**: en `<920px` los resultados/STAT quedan >1000 px abajo, `root.innerHTML` rompe scroll y teclado, botones miden ~24–28 px (`<44 px`), y buscar `"neumonia"` o `"depresion"` sin tilde devuelve **0 resultados**. | Barrera severa de uso con una mano en guardia y frustración inmediata al buscar en celular. |

---

## 2. Resumen de Gaps `P1` y `P2` por Eje Clínico

### A. Entrevista Médica (`MI-6` – `MI-12`)
- **`MI-6` (P1) — HPI estructurada (ALICIA / Curso Temporal):** `taxonomy.temporal_pattern` no participa del cálculo; incorporar `hpi_temporal_course` como SSLR transversal (`hyperacute_min`, `acute_hours_days`, `subacute_weeks`, `chronic_months`, `acute_on_chronic`) en eje `"temporal_course"` + desencadenantes y severidad funcional.
- **`MI-7` (P1) — Antecedentes Personales Patológicos (PMH) y Cirugías/Internaciones `<90 d`:** reemplazar Paso 1D hardcodeado por `antecedent_concepts[]` declarativos (IC previa `LR+ 5.8`, IAM previo `LR+ 3.1`, epilepsia, EPOC, cirrosis Child-Pugh, hospitalización `<90 d` para MDR) con `criteria_mappings[]` (`neutropenic_prolonged → host_factor_present`).
- **`MI-8` (P1) — Alergias medicamentosas estructuradas:** `allergy_status` (`nkda / known / unknown`) + fenotipo de reacción (`anaphylaxis_ige`, `angioedema`, `scar`, `non_severe_rash`) filtrando líneas inviables en `concomitant_bridge.ts` y actualizando $L_{\text{FP}}(\ell^*)$ hacia Capa 2.
- **`MI-9` (P1) — Fiabilidad del informante + bug `e_spec = 0` en hallazgos:** habilitar `kappa_reliability` y `epistemic_margin` en `runHcclr` para hallazgos subjetivos cuando hay delirium, coma postictal o falta de testigo colateral.
- **`MI-10` (P1) — Revisión por Sistemas (ROS) por 8 aparatos + separación de crisis suicida:** desdoblar ideación pasiva vs plan suicida activo con carril STAT de contención psiquiátrica.
- **`MI-11` / `MI-12` (P2) — Hábitos tóxicos, epidemiología LATAM (Chagas, brotes, viajes) y barreras psicosociales de disposición** (sin vía oral, sin contención domiciliaria, acceso a medios letales, QT corto familiar bloqueando Isavuconazol).

### B. Semiología Clínica Objetiva (`SM-6` – `SM-12`)
- **`SM-6` (P1) — Examen físico estructurado por sistemas y técnicas:** reemplazar `domain` heredado del capítulo CIE-11 por `exam_system` (`abcde_general`, `respiratory`, `cardiovascular`, `neurological`, `mental_status`, `perfusion_abdomen_skin`) y `exam_technique` (`vital_measurement`, `inspection`, `palpation`, `percussion`, `auscultation`, `bedside_maneuver`, `neuro_focal`, `mental_status_exam`). Corregir `progressive_hypoxemia` a `vital_sign`.
- **`SM-7` / `SM-8` (P1) — Atomización de signos compuestos + signos McGee/RCE + conceptos categóricos mutuamente exclusivos:** separar `focal_crackles_or_consolidation`, `elevated_jvp_hepatojugular`, `lateral_tongue_biting_cyanosis`; sumar choque de punta desplazado, perfil frío-húmedo, egofonía/frémito, ojos cerrados forzados (PNES), MSE objetivo; modelar `auscultation_crackles_pattern` y `cough_character` como categóricos mutuamente exclusivos.
- **`SM-9` (P1) — Calibración de ejes Kish $L_p$ y `subsumes_ids` entre hallazgos (`finding → finding`):** separar `gas_exchange_hypoxemia` de `pulmonary_venous_congestion` en IC-FEr para eliminar `eConfG` espurio en IC ambulatoria estable.
- **`SM-10` (P1) — Maniobras condicionales y filtros de seguridad en ENBS:** `trigger_conditions` (RHY si PVY limítrofe, egofonía si asimetría, 4AT/CAM si confusión) y `contraindicated_when` (bloquear `coma post-motor` si crisis activa; bloquear ortostatismo/bendopnea si inestabilidad ABCDE).
- **`SM-11` / `SM-12` (P2) — Síndromes semiológicos intermedios derivados** (Condensación vs Derrame, Perfil Stevenson Caliente/Frío × Seco/Húmedo, Síndrome Confusional Agudo) + `exam_bundles` en ENBS + corregir `test.test_type → test.category` en `explorer.ts:53`.

### C. Guías Clínicas en Biblioteca / Ficha Clínica (`GL-7` – `GL-12`)
- **`GL-7` (P1) — Citas estructuradas en `evolution`, `mandatory_stat_actions` y poblaciones especiales** + renderizar `stages_or_phenotypes`, `escalation_or_hospitalization_criteria`, `follow_up_and_monitoring`, `non_pharmacological_measures`, `tdm_target` y `titration_schedule`.
- **`GL-8` (P1) — Registro separado `evidence_references_v1.json`** para metaanálisis DTA y ensayos pivotales (`ESETT_SE_2019`, `van_Vugt_BMJ_2013`, `JAMA_RCE_Wang_2005`, `Levis_BMJ_2019`, `Brigo_Seizure_2012`), validando que ningún `source_ref` quede huérfano.
- **`GL-9` / `GL-10` (P1) — Actualización clínica y Divergencias Internacional vs. LATAM:** incorporar ATS 2025 CAP, SADI-AAMR-SATI 2024, ESC 2021 + 2023 desdobladas, SAC/SIAC 2023 (incl. Chagas y Enalapril), ESCMID-ECMM-ERS 2018 + CAPA/IAPA 2020, NICE NG217 / NCS / LACE-SNA, WHO mhGAP 2023 y Beers 2023; crear bloque `regional_divergences[]` y **7.ª subtab `"Guías y Evidencia"`** + catálogo navegable de guías en Biblioteca.
- **`GL-11` / `GL-12` (P2) — Auditoría de frescura de guías en `maturity.ts`** y acceso directo `"Guías"` desde tarjetas del Explorador.

### D. Integración Estadística y UX Móvil (`UX-7`, `UX-9` – `UX-12`)
- **`UX-7` (P1):** ejecutar `evaluateDiagnosticCriteria()` dentro de `evaluateExplorerPool()` para mostrar `CURB-65 [min–max]`, `EORTC`, `DSM-5-TR` e `ILAE` en vivo en las tarjetas del Explorador.
- **`UX-9` / `UX-10` (P1):** bandeja colapsable **"Resumen del caso"** con chips editables + persistencia offline en `localStorage` + exportación 1-toque de **Nota Clínica SOAP/HCE + JSON SHA-256** + botón `Aplicar` y resaltado de estrato activo en inputs numéricos SSLR.
- **`UX-11` / `UX-12` (P2):** deduplicar sub-tests ya mostrados dentro de `modality_bundles`, traducir enums crudos al español, tarjetas móviles para tablas de semiología y ajuste automático de `setting` al saltar Ficha → Explorador.

---

## 3. Hoja de Ruta Recomendada de Cierre (3 Sprints Cohesivos)

### Sprint 1 — Corrección de Bugs `P0`, Seguridad Clínica y Base de Guías (Impacto Inmediato)
1. **Motor & Validadores (`@pascal-dx/core` + `verify_cube_v2.py`):**
   - Corregir fan-out asimétrico de `concept_fever_refractory` (`propagation_mode: "present_only"`).
   - Corregir cierre prematuro en `explorer.ts` (`targetIds` conserva `focus_disease_ids` no descartadas).
   - Permitir hallazgos inversos (`LR+ < 1, LR− > 1`) en `validator.ts` y `extractTestChannels` + `kappa_reliability`/`epistemic_margin` en hallazgos.
   - Corregir `test.category` en `explorer.ts`, distinguir `disease_wide` vs `paired_regimen_drug_ids` en `concomitant_bridge.ts` y propagar `guideline_ref` a `DiseaseDrugAlert`.
   - Crear `deriveCriteriaPrefillFromExplorer()` (No-Imputación) e integrar `criteria_summaries[]` + acoplamiento `baselineOrders → rxLineHarmFullClu/EmpClu` en `evaluateExplorerPool`.
2. **UI Móvil & Ficha Clínica (`apps/pascal-clinico/`):**
   - Corregir bug `recommendation_class` / `evidence_level` / `section_or_note` + DOIs clicables + agregar **7.ª subtab `"Guías y Evidencia"`** + mostrar campos ocultos de `evolution` y `treatment`.
   - Convertir antecedentes a tri-estado estricto (`Sí / No / —`, `host_immune_status` default `"unknown"`) y arreglar `resetPatientSession()` completo (cero fuga entre pacientes).
   - Normalización sin tildes (`NFD`) en `cube.ts` y `app.js`, fijar inputs numéricos SSLR + **Sticky Clinical Pulse Bar** móvil + botones táctiles `≥44 px` + escala `indication_criticality [0,100]`.

### Sprint 2 — Entrevista Médica Estructurada + Vitales Continuos + Examen Físico por Sistemas (`v2.1`)
1. **Demografía y Vitales Continuos (`compileBedsideVitals` + `AbcdePrimarySurvey`):**
   - Panel compacto de `Edad`, `Sexo`, `Peso/Talla (IMC)`, `T°`, `FC`, `FR`, `PAS/PAD`, `SpO2 + FiO2 (S/F)`, `GCS/AVPU`, `Glucemia capilar` + `Curso Temporal` (SSLR en `"temporal_course"`).
   - Derivación automática sin imputación de `CURB-65`, `qSOFA`, `NEWS2`, `Shock Index`, `obesity_bmi_ge_30`, cortes `NT-proBNP` por edad/entorno y disparo de `ABCDE_CRITICAL` → `delay_rate_per_hour` (incluyendo shock cardiogénico y crisis suicida STAT).
   - Medicación habitual (30 fármacos `PASCAL-Rx` con estado `recently_stopped`) + Alergias en Paso 1 del Explorador.
2. **Propedéutica Objetiva por Sistemas y Maniobras Condicionales:**
   - Metadatos `exam_system` + `exam_technique`, atomización de signos McGee/RCE con ejes Kish calibrados (separando `gas_exchange_hypoxemia` de `pulmonary_venous_congestion`), `trigger_conditions`/`contraindicated_when`, y síndromes semiológicos intermedios derivados (`Condensación`, `Stevenson`, `Delirium`).

### Sprint 3 — Gobernanza de Guías v2.1 (Internacional vs. LATAM) + Exportación HCE + Ola 1
1. Migrar `guidelines_registry_v2.json` + `evidence_references_v1.json` (separando CPGs de RCTs/DTA, sistemas de gradación corregidos, semáforo de vigencia/caducidad y divergencias Internacional vs. LATAM con SADI/AAMR 2024, SAC/SIAC 2023, ATS 2025, ESC 2021+2023, NICE NG217, WHO mhGAP 2023).
2. Bandeja **"Resumen del caso"**, persistencia offline en `localStorage`, Omnibox con sinónimos coloquiales y exportación 1-toque de **Nota Clínica SOAP/HCE + JSON SHA-256**.
3. Nuevos axiomas `A39`–`A48` + paridad dorada Python↔TS `< 1e-9` antes de iniciar la **Ola 1 de expansión de enfermedades `L4`** (TEP, SCA/IAM, Sepsis, Meningitis, ACV, Cetoacidosis).
