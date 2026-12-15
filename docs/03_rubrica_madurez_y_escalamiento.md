# Rúbrica de Madurez (`L0`–`L4`) y Estrategia de Escalamiento a Toda la Medicina Actual

> **Objetivo:** Definir un estándar medible y auditable que permita al cubo **PASCAL-Dx (`Pascal_Diseases`)** contener **todas las enfermedades de la medicina actual** (los 26 capítulos de la CIE-11 MMS + enfermedades raras ORPHA) alcanzando progresivamente la misma madurez de ingeniería clínica que **PASCAL-Rx v2.1.0**.

---

## 1. Matriz de Madurez Progresiva (`L0` → `L4`)

Ninguna ficha puede "autodeclararse" madura: el auditor automático (`packages/core/src/maturity.ts` y `scripts/verify_cube_v1.py`) calcula el nivel alcanzado y un puntaje `0–100` con desglose de brechas (`missing_gates[]`).

| Nivel | Nombre | Requisitos Obligatorios (Gates Duros) | Cobertura Esperada |
|---|---|---|---|
| **`L0_TAXONOMY`** | Esqueleto Taxonómico | `id` único, `name_es`, `name_en`, `taxonomy.icd11.code` + `chapter_code` válido (`01`–`26`), `specialties[]` no vacío, `organ_systems[]` no vacío | **100% de la medicina** (~17,000 categorías CIE-11 MMS + >6,000 ORPHA) |
| **`L1_CLINICAL_CORE`** | Núcleo Clínico Pascal | Todo `L0` + mapeo `icd10[]` y `snomed_ct[]` + `clinical_overview` conciso (`resumen_clinico` 60–900 caracteres, `fisiopatologia_esencial`, `epidemiologia_clave`, `perlas_clinicas[]`, `trampas_diagnosticas[]`, ≥2 `diagnosticos_diferenciales[]`) + ≥4 `signs_and_symptoms[]` incluyendo banderas rojas identificadas | Alta prioridad médica (~3,000 enfermedades troncales de clínica médica, cirugía, urgencias, pediatría, obstetricia, psiquiatría) |
| **`L2_DIAGNOSTIC_EVOLUTION`** | Validación de Hipótesis y Evolución | Todo `L1` + `diagnostic_thresholds` ($0 < T_{\text{test}} < T_{\text{treat}} < 1$) + ≥1 `pretest_priors_by_setting` + ≥3 `hypothesis_validation_tests[]` con intervalos credales (`sensitivity`/`specificity` o `lr_pos`/`lr_neg`, `evidence_grade`, `turnaround_hours`) + ≥1 `diagnostic_criteria[]` computable + bloque `evolution` completo (`natural_history_untreated`, `expected_course_treated`, ≥2 `response_milestones[]`, ≥2 `complications[]`, `prognosis`, `follow_up_and_monitoring`) | Enfermedades de prevalencia clínica/académica alta y media (~1,500–3,000 entidades) |
| **`L3_THERAPEUTIC_GUIDELINE`** | Terapéutica Multi-Línea y Enlace Concomitante | Todo `L2` + ≥1 escenario en `treatment_schemes[]` con ≥2 líneas terapéuticas (`1L_preferred` + alternativa/2L/rescate según corresponda) + posología estructurada completa (`maintenance_dose`, `route`, `duration`, `adjustments`) + trazabilidad explícita a guías en `guidelines_registry_v1.json` (si `has_applicable_guidelines = true`) + bloque `pascal_concomitant_link` completo (`rxcui`, `atc[]`, `medication_order_template` válido para `@pascal-rx/core`) + `drug_disease_guardrails[]` | Enfermedades con manejo farmacológico estandarizado por guías |
| **`L4_PASCAL_CLINICO_VERIFIED`** | **Madurez Pascal Clínico** (Equivalente a PASCAL-Rx v2.1) | Todo `L3` + **0 errores** del validador estructural/matemático + verificación de integridad de referencias de guías + ≥1 fármaco `linked_verified` con `PASCAL-Rx` (o justificación explícita cuando la terapia es exclusivamente no farmacológica/aún fuera de KB PK) + ≥1 caso clínico canónico en la suite de pruebas con **paridad Python $\leftrightarrow$ TypeScript `< 1e-9`** y sello determinista `audit_envelope.output_sha256_prefix` | Set dorado progresivo por oleadas clínicas hasta cobertura integral |

---

## 2. Regla de Estilo "Nivel Pascal Clínico" (Clínicos y Estudiantes de la Salud)

Para evitar que el cubo se convierta en un libro de texto inmanejable o, en el extremo opuesto, en una lista telegráfica superficial, toda ficha `L2+` respeta estas cotas editoriales:

1. **Concisión estructurada ("ligera descripción"):**
   - `resumen_clinico`: 2 a 4 oraciones (máximo ~900 caracteres). Responde *qué es*, *en quién sospecharla* y *por qué importa clínicamente*.
   - `fisiopatologia_esencial`: 1 a 3 oraciones que conectan el mecanismo con los signos clave y las dianas terapéuticas.
2. **Orientación a hipótesis y decisión (no solo memorización):**
   - Cada signo/síntoma distingue fase (`early`, `established`, `severe_complicated`, `atypical_elderly`) y marca `is_red_flag`.
   - Cada test explica **qué hipótesis valida** (`hypothesis_purpose`), su rendimiento cuantitativo (`LR+`, `LR-`) y sus trampas (`limitations_and_pitfalls`).
3. **Posología lista para razonar (no ambigua):**
   - Siempre diferencia dosis de carga vs. mantenimiento, vía/infusión, duración, ajustes por TFG/Child-Pugh/edad-fragilidad/embarazo y parámetros de monitoreo/TDM.
4. **Anclaje obligatorio a guías reales:**
   - Cada línea indica sociedad, año, clase de recomendación y nivel de evidencia (p. ej. `ESC 2021/2023 — Clase I, Nivel A` o `ATS/IDSA 2019 — Fuerte, Evidencia Alta`), permitiendo además superponer adaptaciones regionales/LATAM (`ALAT`, `SADI`, `SAC`, `MINSAL`, `OPS/OMS`) sin perder la referencia internacional.

---

## 3. Estrategia de Escalamiento para Cubrir Toda la Medicina Actual

Cubrir todas las enfermedades de la medicina actual en un solo paso manual es inviable y propenso a alucinaciones clínicas. La arquitectura de PASCAL-Dx resuelve esto mediante **expansión desacoplada en 4 oleadas sobre el esqueleto completo de los 26 capítulos CIE-11**:

### Capa Base Automática (`L0_TAXONOMY` — 100% de la medicina)
- Ingesta automatizada desde fuentes abiertas oficiales (API/dumps de **WHO ICD-11 MMS**, **MONDO Disease Ontology**, **Orphanet ORPHAdata** y mapeos cruzados **ICD-10 / SNOMED CT / MeSH**).
- Cada entidad de medicina actual queda registrada inmediatamente en el cubo en nivel `L0_TAXONOMY`, organizada por capítulo CIE-11 (ver [icd11_chapters_skeleton.json](file:///d:/Pascal_Diseases/data/taxonomy/icd11_chapters_skeleton.json)) con `maturity_tier = "L0_TAXONOMY"`.
- El motor **jamás oculta** el nivel de madurez: si un clínico consulta una entidad `L0`, la interfaz muestra su taxonomía y advierte transparentemente qué capas clínicas están pendientes.

### Oleadas de Curación Clínica (`L0` → `L4`)

| Oleada | Alcance Clínico | Volumen Aproximado | Prioridad con PASCAL Concomitant |
|---|---|---:|---|
| **Oleada 0 (Actual — Piloto Verificado)** | 5 enfermedades troncales en 5 capítulos CIE-11 (`01`, `06`, `08`, `11`, `12`) + infraestructura completa de motor, validador, auditor y puente Rx | **5 entidades `L4`** + 26 capítulos CIE-11 | 100% acoplada al seed de 30 fármacos de PASCAL-Rx v2.1 |
| **Oleada 1 (Núcleo Urgencias, UCI y Medicina Interna)** | Top 150 enfermedades de mayor mortalidad, carga asistencial y riesgo de polifarmacia (sepsis, TEP/TVP, SCA, ACV, FA, IC, ERC, cirrosis, EPOC, asma, diabetes, infecciones graves, meningitis, hemorragia digestiva, delirium, etc.) | **150 entidades `L4`** | Expansión coordinada del KB PK de PASCAL-Rx de 30 → ~180 fármacos esenciales |
| **Oleada 2 (Especialidades Clínicas y Quirúrgicas)** | Infectología, cardiología, neumología, neurología, psiquiatría, endocrinología, nefrología, gastroenterología, hematología, oncología sólida, reumatología, dermatología, gineco-obstetricia y pediatría | **~1,500 entidades `L3–L4`** | Cobertura de ~600–800 principios activos en PASCAL-Rx (WHO EML + guías mayores) |
| **Oleada 3 (Cobertura Integral y Enfermedades Raras)** | Resto de categorías clínicas CIE-11 + enfermedades raras ORPHA (con foco en reconocimiento precoz, tests genéticos/metabólicos, derivación a centros de referencia y medicamentos huérfanos) | **~15,000+ entidades `L1–L3`** | Mapeo completo RxNorm/ATC + ampliación incremental de monografías PK |

---

## 4. Puertas de Calidad (CI/CD Editorial y Computacional)

Ningún commit que incorpore o actualice enfermedades en el cubo puede pasar a producción sin aprobar:
1. **Schema & Structural Gate:** validación estricta contra [02_esquema_datos_v1.json](file:///d:/Pascal_Diseases/docs/02_esquema_datos_v1.json).
2. **Mathematical & Clinical Axiom Gate:** 100% PASS de `verify_cube_v1.py` (invariantes `LR+`/`LR-`, Pauker–Kassirer, No-Imputación, invarianza a permutaciones).
3. **Guideline Freshness Gate:** toda guía referenciada debe existir en `guidelines_registry_v1.json` y no estar marcada `superseded` sin plan de migración.
4. **PASCAL Concomitant Contract Gate:** toda orden `linked_verified` debe resolver contra `kb_seed_v2.json` (o la versión activa de `@pascal-rx/core`) con vía válida (`RouteId`) y parámetros PK/críticos coherentes.
5. **Cross-Runtime Parity Gate:** `|Python - TypeScript| < 1e-9` y coincidencia exacta de `output_sha256_prefix` en todos los vectores dorados.
