# Contrato de Integración: PASCAL-Dx (`Pascal_Diseases`) ↔ PASCAL Concomitant (`@pascal-rx/core` v2.1.0)

> **Repositorio Hermano Referenciado:** `D:\pascaldrugsapproach` (`@pascal-rx/core` v2.1.0, `schema_version = "2.1.0"`, `kb_version = "2.1.0-seed"`)
> **Principio Rector:** Ningún esquema terapéutico de **PASCAL-Dx** se evalúa en aislamiento. Toda línea de tratamiento compila deterministamente hacia el contrato canónico `MedicationOrder` / `DecisionRequest` de **PASCAL Concomitant**, preservando la separación de dominios y el Axioma de No-Imputación.

---

## 1. Mapeo Exacto de Campos (`DiseaseTreatmentDrug` → `MedicationOrder`)

En `@pascal-rx/core` ([types.ts](file:///d:/pascaldrugsapproach/packages/core/src/types.ts)), el contrato de entrada de cada fármaco prescrito es `MedicationOrder`:

| Campo en `@pascal-rx/core` (`MedicationOrder`) | Origen en PASCAL-Dx (`RegimenDrug`) | Regla de Integridad |
|---|---|---|
| `drug_id` | `pascal_concomitant_link.pascal_rx_drug_id` | Debe coincidir exactamente con una clave de `kb.drugs` de PASCAL-Rx cuando `link_status === "linked_verified"`. Siempre acompañado de `rxcui` y `atc[]`. |
| `daily_dose_mg` | `pascal_concomitant_link.medication_order_template.daily_dose_mg` | Dosis diaria de referencia en mg (`> 0` o `null` si se expresa por kg/superficie sin peso aún conocido; en runtime puede escalarse por `patient.weight_kg` cuando `dose_mg_per_kg_day` está declarado). |
| `route` | `medication_order_template.route` | Enum exacto de PASCAL-Rx: `oral \| enteral_tube \| iv \| sc \| im \| transdermal \| inhaled \| sublingual`. |
| `infusion_mode` | `medication_order_template.infusion_mode` | Enum exacto de PASCAL-Rx: `bolus \| extended \| continuous`. Crítico para $\beta$-lactámicos en sepsis/ARC (p. ej. `meropenem` en NAC UCI). |
| `therapy_status` | `medication_order_template.therapy_status` | `"new_start"` al iniciar línea terapéutica aguda; `"chronic"` en terapia de mantenimiento ya establecida. |
| `days_on_therapy` | `medication_order_template.days_on_therapy` | `0.0` en inicio nuevo; editable por estado real del paciente. |
| `loading_dose_given` | `medication_order_template.loading_dose_given` | `true` si el esquema incluye dosis de carga (p. ej. `voriconazole`, `isavuconazole`, `valproate`, `phenytoin`, `amiodarone`). |
| `indication` | `medication_order_template.indication` | Identificador normalizado enlazado a la enfermedad (p. ej. `"invasive_aspergillosis"`, `"cap_icu_severe"`, `"status_epilepticus"`, `"hfref_gdmt"`, `"major_depressive_disorder"`). |
| `indication_criticality` ($W_{\text{ind}}$) | `medication_order_template.indication_criticality` | Escala `[0, 100]` calibrada a PASCAL-Rx (UCI letal: `90–98`; profilaxis/control crónico mayor: `70–85`; sintomático/baja criticidad: `15–45`). |
| `relapse_daily_hazard` ($h_{\text{relapse}}$) | `medication_order_template.relapse_daily_hazard` | Tasa diaria de recaída/progresión clínica ante suspensión o subexposición, calibrada a los rangos validados en `golden_vectors_v2.json` (`0.0002` crónico lento hasta `0.04–0.15` emergencias/UCI). |

---

## 2. Catálogo Verificado de Fármacos en `PASCAL-Rx v2.1.0-seed` (30 Monografías PK)

Las claves canónicas actualmente disponibles como `linked_verified` en `D:\pascaldrugsapproach\data\kb_seed_v2.json` son:

- **Antimicrobianos y Antifúngicos (10):** `voriconazole`, `isavuconazole`, `posaconazole_susp`, `ciprofloxacin`, `levofloxacin`, `clarithromycin`, `doxycycline`, `rifampin`, `meropenem`, `linezolid`.
- **Cardiovascular y Hemostasia (7):** `amlodipine`, `rosuvastatin`, `atorvastatin`, `simvastatin`, `amiodarone`, `apixaban`, `furosemide`, `spironolactone` *(8 contando ambos diuréticos)*.
- **Neurología, Psiquiatría y Analgesia (8):** `paroxetine`, `venlafaxine`, `fentanyl`, `quetiapine`, `ibuprofen`, `acetaminophen`, `phenytoin`, `valproate`.
- **Oncología y Soporte GI/Electrolitos (4):** `tamoxifen`, `ondansetron`, `calcium_carbonate`, `omeprazole`.

---

## 3. Coexistencia Segura: `linked_verified` vs. `pending_rx_monograph`

Dado que **PASCAL-Dx** cubre toda la medicina actual (~miles de principios activos) mientras el KB mecanicista de **PASCAL-Rx** crece progresivamente (30 monografías PK en v2.1.0-seed), el puente implementa la **Regla de Transparencia de Cobertura**:

1. **Nunca se omite un fármaco estándar de una guía clínica** porque todavía no exista en `PASCAL-Rx` (p. ej., `sacubitril_valsartan`, `dapagliflozin`, `bisoprolol`, `amoxicillin`, `lorazepam`, `levetiracetam`, `sertraline`).
2. Cada fármaco no enlazado aún a PASCAL-Rx se marca explícitamente como:
   ```json
   {
     "link_status": "pending_rx_monograph",
     "pascal_rx_drug_id": null
   }
   ```
   pero **conserva obligatoriamente** `rxcui`, `atc[]`, `inn_en`, `posology` completa y `medication_order_template` válido para que, en el instante en que se agregue su monografía PK a `@pascal-rx/core`, el enlace se active sin migrar el esquema.
3. Al compilar una línea terapéutica, `compileTreatmentLineForPascalRx()` devuelve explícitamente:
   - `rx_coverage_ratio` $\in [0, 1]$ (proporción de fármacos de la línea cubiertos por el motor PK/PD de PASCAL-Rx).
   - `unlinked_drugs[]` con una advertencia estructurada `COVERAGE_GAP_UNLINKED_DRUGS` si existe al menos un fármaco pendiente, impidiendo inferir erróneamente "riesgo de interacción cero".

---

## 4. Escenarios Clínicos Cruzados de Alto Impacto (Validados en el Set Piloto)

| Enfermedad en PASCAL-Dx | Concomitancia Basal del Paciente | Línea Evaluada | Comportamiento Esperado en Puente Dx ↔ Rx |
|---|---|---|---|
| **Aspergilosis Pulmonar Invasiva** (`1F20.0`) | `amiodarone` + `fentanyl` (UCI, QTc 475 ms) | `1L_preferred` (`voriconazole`) vs. `1L_alternative` (`isavuconazole`) | `voriconazole` eleva carga QTc + inhibición fuerte CYP3A4; `isavuconazole` evita prolongación QTc manteniendo eficacia (SECURE trial) |
| **Neumonía Adquirida en Comunidad** (`CA40.0`) | `simvastatin` 40 mg crónico (ambulatorio) | `1L_macrolide` (`clarithromycin`) vs. `1L_tetracycline` (`doxycycline`) | `clarithromycin` dispara guardrail duro `GR_SIMVASTATIN_STRONG_3A4` (`CONTRAINDICATED`); `doxycycline` es seguro |
| **Neumonía Adquirida en Comunidad UCI** (`CA40.0`) | `paroxetine` o `venlafaxine` crónico | Cobertura MRSA con `linezolid` | Dispara guardrail duro `GR_LINEZOLID_SSRI` (`CONTRAINDICATED`, síndrome serotoninérgico) → guía hacia Vancomicina |
| **Estatus Epiléptico Convulsivo** (`8A62`) | `meropenem` en paciente séptico UCI | `2L_valproate` (`valproate`) vs. `2L_levetiracetam` / `2L_phenytoin` | Dispara guardrail duro `GR_CARBAPENEM_VALPROATE` + alerta fármaco-enfermedad APEH (caída 65–83% valproato en <48 h) |
| **Trastorno Depresivo Mayor** (`6A70`) | `tamoxifen` adyuvante en cáncer de mama | `1L_paroxetine` (`paroxetine`) vs. `1L_venlafaxine` (`venlafaxine`) | `paroxetine` bloquea activación CYP2D6 → Endoxifeno (`TX_FAIL`); `venlafaxine` (u otro inhibidor débil) preserva eficacia oncológica |
| **Insuficiencia Cardíaca FEVI Reducida** (`BD10`) | `ibuprofen` crónico por artrosis | `1L_gdmt` (`spironolactone`) + `1L_decongestion` (`furosemide`) | Dispara alerta fármaco-enfermedad (AINE empeora congestión/TFG en IC-FEr) + sinergia `syn_loop_nsaid_aki` en PASCAL-Rx |

---

## 5. Retroalimentación Bidireccional: Laboratorios Diagnósticos → `PatientState` de PASCAL-Rx

Muchos tests diagnósticos o de evaluación basal de una enfermedad (`hypothesis_validation_tests[].feeds_pascal_rx_labs`) completan directamente los 6 laboratorios críticos nulables de `PatientState` en PASCAL-Rx (`qtc_ms`, `potassium_meq_l`, `magnesium_mg_dl`, `sodium_meq_l`, `albumin_g_dl`, `platelets_k`) además de `crp_mg_l` y `gfr_ml_min`. El compilador expone automáticamente qué estudios del protocolo diagnóstico de la enfermedad eliminan la alerta `MISSING_CRITICAL_LABS` antes de iniciar la línea terapéutica.
