# PASCAL-Dx v1.0 — Especificación Clínico-Matemática del Cubo de Enfermedades (Nivel Pascal Clínico)

> **Estado:** **v1.0.0 — Arquitectura Fundacional y Set Piloto L4 Verificado**
> **Motor de Referencia Python:** [verify_cube_v1.py](file:///d:/Pascal_Diseases/scripts/verify_cube_v1.py) (`ENGINE_VERSION = "1.0.0"`)
> **Contrato de Datos Canónico:** [02_esquema_datos_v1.json](file:///d:/Pascal_Diseases/docs/02_esquema_datos_v1.json) (`schema_version = "1.0.0"`)
> **Núcleo TypeScript:** `@pascal-dx/core` (`packages/core/src/`, cero dependencias de ejecución)
> **Contrato Hermano (Concomitancia Farmacológica):** PASCAL-Rx v2.1.0 (`@pascal-rx/core`, ver [04_contrato_pascal_concomitant.md](file:///d:/Pascal_Diseases/docs/04_contrato_pascal_concomitant.md))

---

## 1. Fundamento Filosófico: El Principio de Pascal Aplicado al Razonamiento Clínico

Así como **PASCAL-Rx v2.1.0** operacionaliza el *Principio de Incertidumbre de Pascal* en farmacología clínica (cuando la probabilidad exacta de daño es incierta pero la asimetría de pérdidas es severa, la decisión debe ser robusta en el intervalo credal y nunca colapsar a un punto falsamente preciso), **PASCAL-Dx (`Pascal Clínico`)** traslada exactamente los mismos principios al cubo de enfermedades:

1. **Separación Estricta de Dominios (Inmutable vs. Variable):**
   - **Ficha de Enfermedad (`DiseaseEntry`, conocimiento clínico curado e inmutable por versión):** taxonomía CIE-11, perfil clínico conciso, semiología, rendimiento diagnóstico credal, criterios computables, evolución natural/tratada, esquemas terapéuticos por línea con posología y guías asociadas, y plantillas de enlace a PASCAL Concomitant.
   - **Estado del Paciente y Entorno (`ClinicalCaseInput`):** hallazgos clínicos observados (`present | absent | unknown`), resultados de tests (`positive | negative | indeterminate | not_done`), ítems de criterios diagnósticos, entorno de atención (`outpatient | emergency | ward | icu`) y medicación crónica concomitante (`MedicationOrder[]` de `@pascal-rx/core`).
2. **Axioma de No-Imputación Diagnóstica (equivalente al Axioma 1 de PASCAL-Rx):**
   - Un signo no explorado, un test no realizado (`not_done`) o un ítem de criterio `unknown` **jamás** se imputa como ausente/normal.
   - En validación de hipótesis, un test `not_done` aporta $LR = [1.0, 1.0]$ y entra al ranking de **Valor de Información Diagnóstica (VoI)**.
   - En scores/criterios computables, los ítems `unknown` generan un **intervalo exacto de puntaje posible** $[\text{score}_{\min}, \text{score}_{\max}]$ y solo emiten clasificación definitiva cuando existe **dominancia estricta** sobre los umbrales de la regla.
3. **Incertidumbre Credal Calibrada por Evidencia GRADE:**
   - Sensibilidades, especificidades y razones de verosimilitud ($LR^+$, $LR^-$) se representan como **intervalos credales cerrados** $[l, h]$ en lugar de promedios puntuales engañosos, capturando heterogeneidad poblacional, espectro de severidad y calidad de evidencia (`A, B, C, D`).
4. **Asimetría Pascaliana de Decisiones (Umbrales de Pauker–Kassirer + Regla Tiempo-Crítica):**
   - No es equivalente omitir el tratamiento de una aspergilosis invasiva, un estatus epiléptico o una sepsis grave (falso negativo potencialmente letal) que sobretratar una condición benigna autolimitada.
   - El motor modela explícitamente el umbral de descarte $T_{\text{test}}$, el umbral terapéutico $T_{\text{treat}}$ y el modo tiempo-crítico empírico (`is_time_critical_empiric`).
5. **Trazabilidad Determinista y Paridad Auditada:**
   - Toda salida computacional lleva un `audit_envelope` con `engine_version`, `cube_version`, `schema_version`, `pascal_rx_contract_version` y `output_sha256_prefix` (16 hex deterministas, idéntico a `@pascal-rx/core`).
   - Paridad numérica verificada Python $\leftrightarrow$ TypeScript con tolerancia estricta $< 10^{-9}$.

---

## 2. Invariantes Estructurales y Matemáticos de la Base de Conocimiento

Todo registro `DiseaseEntry` con madurez $\ge \text{L2}$ debe satisfacer los siguientes invariantes formales (verificados automáticamente por `validator.ts` y `verify_cube_v1.py`):

### 2.1 Invariante Taxonómico y de Identidad
- `id`: identificador snake_case canónico único en el cubo.
- `taxonomy.icd11.code`: código válido de CIE-11 MMS (p. ej. `1F20.0`, `6A70`, `8A62`, `BD10`, `CA40.0`) y `chapter_code` perteneciente a los 26 capítulos oficiales (`"01"`–`"26"`).
- `taxonomy.cross_maps`: al menos un código en `icd10` y `snomed_ct` para fichas $\ge \text{L1}$; `orpha` obligatorio cuando `is_rare_disease = true`; `dsm5_tr` recomendado en capítulo `06`.

### 2.2 Invariante de Rendimiento Diagnóstico Credal
Para todo test diagnóstico $k$ con intervalos declarados de sensibilidad $[\text{Se}_L, \text{Se}_H] \subseteq (0, 1]$ y especificidad $[\text{Sp}_L, \text{Sp}_H] \subseteq (0, 1]$:
- $0 < \text{Se}_L \le \text{Se}_H \le 1$ y $0 < \text{Sp}_L \le \text{Sp}_H \le 1$.
- **Cotas de verosimilitud derivables (con $\epsilon = 10^{-4}$ para evitar división por cero cuando $\text{Sp}_H = 1$ o $\text{Se}_H = 1$):**
  $$LR^+_{\text{deriv},L} = \frac{\text{Se}_L}{\max(\epsilon,\, 1 - \text{Sp}_L)}, \qquad LR^+_{\text{deriv},H} = \frac{\text{Se}_H}{\max(\epsilon,\, 1 - \text{Sp}_H)}$$
  $$LR^-_{\text{deriv},L} = \frac{1 - \text{Se}_H}{\max(\epsilon,\, \text{Sp}_H)}, \qquad LR^-_{\text{deriv},H} = \frac{1 - \text{Se}_L}{\max(\epsilon,\, \text{Sp}_L)}$$
- Todo intervalo $LR^+$ declarado debe satisfacer $0 < LR^+_L \le LR^+_H$ y **consistencia informativa** ($LR^+_H \ge 1.0$ para un test cuya positividad apoya la hipótesis; $LR^-_L \le 1.0$ para un test cuya negatividad reduce la hipótesis).
- Además, todo `lr_pos` y `lr_neg` curado debe ser consistente con la envoltura $[\text{Se}, \text{Sp}]$ dentro de un margen de tolerancia clínica (o justificarse explícitamente cuando proviene de metaanálisis directos de LR sin tabla $2 \times 2$ común).

### 2.3 Invariante de Umbrales de Pauker–Kassirer
Para cada enfermedad con motor de validación de hipótesis:
$$0 < T_{\text{test}} < T_{\text{treat}} < 1$$
y para cada entorno de atención declarado $e \in \{\text{outpatient, emergency, ward, icu}\}$:
$$0 < p_{0,\text{low}}(e) \le p_{0,\text{high}}(e) < 1$$

### 2.4 Invariante Terapéutico y de Enlace con PASCAL Concomitant
- Toda línea terapéutica `L3+` tiene `line_rank >= 1`, al menos un `guideline_recommendation` referenciando un `guideline_id` existente en `guidelines_registry_v1.json` (cuando `has_applicable_guidelines = true`), y al menos un fármaco o medida no farmacológica primaria.
- Todo fármaco dentro de `regimen_drugs` declara:
  - Identificación estándar obligatoria: `drug_name_es`, `inn_en`, `rxcui`, `atc` (no vacío).
  - Contrato `pascal_concomitant_link`:
    - Si `link_status == "linked_verified"`, entonces `pascal_rx_drug_id` debe ser no nulo y existir en el catálogo de PASCAL-Rx v2.1 (verificable en auditoría cruzada).
    - `medication_order_template.route` pertenece estrictamente al enum `RouteId` de PASCAL-Rx v2.1 (`oral | enteral_tube | iv | sc | im | transdermal | inhaled | sublingual`).
    - `medication_order_template.infusion_mode` pertenece a `bolus | extended | continuous`.
    - `indication_criticality` $W_{\text{ind}} \in [0, 100]$ y `relapse_daily_hazard` $h_{\text{relapse}} \ge 0$.
    - Si `daily_dose_mg` no es `null`, entonces `daily_dose_mg > 0`.

---

## 3. Motor Matemático de Validación de Hipótesis Diagnósticas (Capa Diagnóstica)

### 3.1 Transformación Log-Odds y Actualización Bayesiana Credal con Atenuación por Correlación
Dado un intervalo de probabilidad pre-test $P_0 = [p_{0,L}, p_{0,H}] \subset (0, 1)$, definimos la transformación logit:
$$\text{logit}(p) = \ln\!\left(\frac{p}{1 - p}\right), \qquad \sigma(\ell) = \frac{1}{1 + e^{-\ell}}$$

Cuando se acumulan múltiples hallazgos o tests pertenecientes a la **misma familia fisiopatológica o categoría redundante** (por ejemplo, dos biomarcadores inflamatorios o dos técnicas sobre la misma muestra), el supuesto ingenuo de independencia condicional (Naive Bayes) produce sobreconfianza extrema. Para evitarlo, PASCAL-Dx aplica **atenuación geométrica por orden de redundancia dentro de cada `independence_group`**:
- El primer hallazgo positivo/negativo evaluado en un grupo $g$ actúa con peso $w_1 = 1.0$.
- El $m$-ésimo hallazgo adicional dentro del mismo grupo $g$ (ordenado de forma determinista por máximo poder discriminador $|\ln LR_{\text{mid}}|$ descendente, y luego por `id` alfabético — garantizando **invariancia exacta a permutaciones** del orden de entrada, análogo a `B4` de PASCAL-Rx!) actúa con peso:
  $$w_m = \rho^{m - 1}, \qquad \rho = 0.65$$
- Hallazgos en grupos fisiopatológicos independientes (`independence_group` distinto) operan con $w = 1.0$.

Además, cada test opcionalmente puede expandir su incertidumbre por grado de evidencia GRADE (`apply_grade_expansion = true`, desactivado por defecto cuando los intervalos ya incorporan IC 95% de metaanálisis; parametrizable) mediante el factor simétrico de PASCAL-Rx:
$$\delta_{\text{GRADE}} = \begin{cases} 1.00, & \text{Grado A} \\ 1.10, & \text{Grado B} \\ 1.25, & \text{Grado C} \\ 1.45, & \text{Grado D} \end{cases}$$

Con el conjunto de evidencias observadas $\mathcal{E}$ (`positive` o `negative`; nunca `not_done` ni `indeterminate`), los log-odds posteriores credales son:
$$\ell_{\text{post},L} = \text{logit}(p_{0,L}) + \sum_{k \in \mathcal{E}} w_k \ln\!\left(LR_{k,L}^{\text{obs}}\right), \qquad \ell_{\text{post},H} = \text{logit}(p_{0,H}) + \sum_{k \in \mathcal{E}} w_k \ln\!\left(LR_{k,H}^{\text{obs}}\right)$$
acotados numéricamente en $[-20, +20]$ para evitar *overflow/underflow*, y reconvertidos a probabilidad credal posterior:
$$P_{\text{post}} = \left[\sigma(\ell_{\text{post},L}),\; \sigma(\ell_{\text{post},H})\right]$$

**Teoremas verificados (Axiomas A01–A08):**
1. **Acotamiento exacto:** $0 < P_{\text{post},L} \le P_{\text{post},H} < 1$.
2. **No-Imputación exacta:** agregar evidencia `not_done` o `indeterminate` produce $\Delta P_{\text{post}} \equiv 0.000000000$.
3. **Monotonía bayesiana:** agregar un test positivo con $LR^+_L > 1$ incrementa estrictamente $P_{\text{post},L}$ y $P_{\text{post},H}$; agregar un test negativo con $LR^-_H < 1$ los reduce estrictamente.
4. **Invariancia exacta a permutaciones:** reordenar el arreglo de observaciones produce $|\Delta P_{\text{post}}| = 0$ y SHA-256 idéntico.
5. **Anti-sobreconfianza por correlación:** dos tests en el mismo `independence_group` producen un desplazamiento en log-odds estrictamente menor que dos tests idénticos en grupos independientes ($1 + \rho = 1.65 < 2.0$).

### 3.2 Regla de Decisión Diagnóstica Pascaliana
Con $P_{\text{post}} = [p_L, p_H]$ y umbrales $(T_{\text{test}}, T_{\text{treat}})$:
- Si $p_L \ge T_{\text{treat}}$ $\implies$ **`RULED_IN_TREAT`** (`STRICT_TREATMENT_DOMINANCE`).
- Si $p_H \le T_{\text{test}}$ $\implies$ **`RULED_OUT_EXCLUDE`** (`STRICT_EXCLUSION_DOMINANCE`).
- Si $p_H \ge T_{\text{treat}}$ y `is_time_critical_empiric == true` (p. ej. estatus epiléptico, NAC grave, aspergilosis invasiva en neutropénico febril) $\implies$ **`EMPIRIC_TREAT_AND_TEST`** (`PASCALIAN_TIME_CRITICAL_ASYMMETRY`): iniciar tratamiento empírico **sin retraso** mientras se ejecutan tests confirmatorios para confirmar o desescalar.
- En cualquier otro caso $\implies$ **`TEST_TO_VALIDATE`** (`UNCERTAINTY_ZONE_VALIDATE_HYPOTHESIS`).

### 3.3 Valor de Información Diagnóstica (Ranking de Próximo Test Recomendado)
Para todo test aún no realizado (`not_done`) disponible en el entorno del paciente, el motor simula las dos ramas contrafactuales — si resultara positivo ($P_{\text{post}}^+$) o negativo ($P_{\text{post}}^-$) — y calcula:
- `can_cross_treat_threshold`: $P_{\text{post},L}^+ \ge T_{\text{treat}}$ (capacidad confirmatoria estricta).
- `can_cross_test_threshold`: $P_{\text{post},H}^- \le T_{\text{test}}$ (capacidad de descarte estricto).
- **Índice de Poder Diagnóstico Pascaliano (`diagnostic_utility_score`):**
  $$U_k = \ln(LR^+_{k,\text{geom}}) - \ln(LR^-_{k,\text{geom}}) + 1.5\cdot \mathbb{I}(\text{cruza } T_{\text{treat}}) + 1.2\cdot \mathbb{I}(\text{cruza } T_{\text{test}}) - 0.15\cdot \text{penalización\_invasividad} - 0.10\cdot \ln(1 + \text{TAT}_h)$$
  donde $LR_{\text{geom}} = \sqrt{LR_L \cdot LR_H}$. Esto guía al clínico y al estudiante hacia el test con mayor capacidad real de **cambiar la conducta clínica** en el menor tiempo e invasividad posibles.

---

## 4. Evaluador Determinista de Criterios Diagnósticos y Scores Clínicos

El cubo soporta dos familias de reglas computables (y combinaciones):
1. **Scores por puntos (`point_score`)** (p. ej. `CURB-65`, `CHA2DS2-VA`, `PHQ-9`):
   - Cada ítem $i$ con valor observado $\in \{\text{true}, \text{false}, \text{unknown}\}$ contribuye:
     - `true`: $+p_i$ tanto a `min_score` como a `max_score`.
     - `false`: $+0$ a ambos.
     - `unknown`: $+0$ a `min_score` y $+p_i$ a `max_score`.
   - Si existe una única banda `[band_min, band_max]` que contiene por completo `[min_score, max_score]`, el resultado es **`DETERMINATE`**; si `[min_score, max_score]` cruza dos o más bandas, el resultado es **`INDETERMINATE_MISSING_ITEMS`**, listando explícitamente las bandas alcanzables y los ítems faltantes necesarios para resolver la ambigüedad.
2. **Reglas categóricas compuestas (`categorical_rules`)** (p. ej. `EORTC/MSGERC 2020`, `DSM-5-TR TDM`, `ILAE 2015`, `Definición Universal IC`):
   - Cada regla de clasificación define cláusulas de conteo por grupo (`group`, `min_count`) y requisitos obligatorios (`required_item_ids`).
   - El evaluador computa simultáneamente el estado en escenario **pesimista** (todos los `unknown` = `false`) y **optimista** (todos los `unknown` = `true`):
     - Cumple en ambos $\implies$ **`MET_DEFINITE`**.
     - No cumple en ninguno $\implies$ **`NOT_MET`**.
     - Cumple solo en el escenario optimista $\implies$ **`INDETERMINATE_MISSING_ITEMS`**.

---

## 5. Compilación de Líneas Terapéuticas hacia PASCAL Concomitant (`@pascal-rx/core`)

Cada línea terapéutica $L$ de un escenario clínico se compila deterministamente en un paquete `ConcomitantEvaluationPackage`:
1. **`proposed_orders` (`MedicationOrder[]`):** todas las órdenes listas para inyectarse directamente en `solveDecision` / `generateCandidateActions` de `@pascal-rx/core` v2.1.0 para los fármacos con `link_status == "linked_verified"`.
2. **`combined_regimen_orders`:** fusión sin duplicados (o con detección explícita de duplicación terapéutica!) de `patient_baseline_orders` + `proposed_orders`.
3. **`unlinked_drugs`:** lista transparente de fármacos de la línea con `link_status == "pending_rx_monograph"` (incluyendo `rxcui`, `atc`, `drug_name_es`, `posology`) para que el clínico **jamás** confunda "ausente en KB PK de PASCAL-Rx" con "libre de interacciones" (Axioma de No-Imputación Farmacológica).
4. **`disease_drug_alerts`:** guardrails fármaco-enfermedad declarados en la enfermedad evaluados contra el régimen completo (tanto fármacos propuestos como concomitantes basales — p. ej. detectar AINE basal en IC-FEr o carbapenémico basal al considerar valproato en estatus epiléptico).
5. **`suggested_rx_labs_from_dx`:** lista de laboratorios clave del `PatientState` de `@pascal-rx/core` asociados a los tests basales de la enfermedad.

---

## 6. Suite de 20 Axiomas Formales de Verificación (`v1.0.0`)

| Grupo | Axiomas | Qué garantiza |
|---|---|---|
| **Integridad del Cubo** | `A01`–`A04` | Esquema JSON estricto, validez CIE-11 (26 capítulos), integridad referencial del registro de guías y ausencia de IDs duplicados |
| **Motor Bayesiano-Credal** | `A05`–`A10` | Acotamiento $(0,1)$, No-Imputación (`not_done`), monotonía $LR^+$/$LR^-$, invariancia a permutaciones ($0.000000$), atenuación por correlación intra-grupo, asimetría tiempo-crítica (`EMPIRIC_TREAT_AND_TEST`) y VoI confirmatorio/descarte |
| **Criterios & Scores** | `A11`–`A13` | Evaluación exacta `CURB-65`, `DSM-5-TR TDM`, `EORTC/MSGERC`, `ILAE` y propagación estricta de incertidumbre ante ítems `unknown` |
| **Rúbrica de Madurez** | `A14`–`A15` | Clasificación automática `L0`–`L4` y degradación determinista cuando se omite una guía, test, evolución o posología |
| **Puente PASCAL Concomitant** | `A16`–`A20` | Compatibilidad 100% `MedicationOrder` con `@pascal-rx/core`, verificación cruzada real contra `D:\pascaldrugsapproach\data\kb_seed_v2.json`, detección de duplicados/fármacos no enlazados, disparo de alertas fármaco-enfermedad (Valproato+Meropenem, Simvastatina+Claritromicina, Furosemida+AINE en IC-FEr) y determinismo SHA-256 |
