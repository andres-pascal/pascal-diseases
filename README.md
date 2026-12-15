# PASCAL-Dx (`Pascal_Diseases`) v2.0.0 — Cubo Clínico de Enfermedades (Nivel Pascal Clínico)

> **Propósito:** Cubo multidimensional de conocimiento clínico sobre enfermedades diseñado para abarcar **toda la medicina actual** (eje troncal **CIE-11 / ICD-11 MMS**, 26 capítulos + mapeos cruzados a **CIE-10, SNOMED CT, MONDO, ORPHA, MeSH y DSM-5-TR**), con una madurez formal, auditable y computable equivalente a **PASCAL-Rx v2.1.0 (`@pascal-rx/core`)**, acoplamiento directo con **PASCAL Concomitant** y ejecución **100% offline-first en Android e iOS** (`< 2 ms`, cero dependencias de runtime).
>
> **Audiencia objetivo (Nivel *Pascal Clínico*):** Médicos clínicos, residentes, farmacéuticos clínicos y estudiantes avanzados de ciencias de la salud. Foco en **síntesis clínica accionable de alta densidad**: descripción esencial, semiología discriminadora, tests cuantitativos de validación de hipótesis, criterios diagnósticos computables, evolución natural vs. tratada, esquemas terapéuticos y posología por líneas anclados a guías internacionales/LATAM y enlace nativo a PASCAL Concomitant.

---

## Arquitectura Estadística Central v2.0 (Motor de Incertidumbre Diagnóstica)

Validado mediante auditoría adversarial de 4 especialistas (fusión bioestadística, teoría de umbrales de decisión, valor de la información VoI y pedagogía clínica), el núcleo **PASCAL-Dx v2.0.0** evalúa la incertidumbre sobre **todos los diagnósticos posibles** con 4 capas acopladas en una métrica unificada (**CLU — Clinical Loss Units**, idéntica a **PASCAL-Rx v2.1.0**):

1. **Capa 0 — Guardrails Clínicos Duros & Carril STAT:**
   - *Zero-Evidence Guardrail*: con 0 hallazgos/tests ingresados nunca dispara confirmación (Azul) ni tratamiento empírico (Rojo).
   - *Definitional Gate & Exclusion*: bloquea confirmación si falta un criterio definitorio obligatorio (ej. `FEVI ≤ 40%` en IC-FEr, factor huésped EORTC en API) y excluye determinísticamente ante criterios excluyentes (ej. manía previa en TDM unipolar).
   - *Mandatory STAT Actions*: separa acciones inmediatas de seguridad etiológica/farmacológica (ej. glucemia capilar minuto 0 en Estado Epiléptico, QTc/K+/Mg2+ pre-antifúngico).
2. **Capa 1 — Fusión Semiología + Tests (`H-CCLR v2.0`):**
   - **Norma $\ell_{p_g}$ de Kish por eje fisiopatológico** (monótona, invariante a permutación, libre de doble conteo) con **pesos de Euler** para explicabilidad exacta.
   - **Subsunción estructural** (`subsumes_ids`, ej. PHQ-9 subsume síntomas individuales preservando la bandera roja suicida) y **dominancia de modalidad superior** (`superior_modality_supersedes`, ej. ecografía pulmonar positiva desplaza Rx portátil negativa).
   - **SSLR multi-estrato** (NT-proBNP, Galactomanano LBA, PCR, PHQ-9) + **Spectrum Overrides** por perfil del paciente (obesidad IMC ≥ 30, anciano frágil afebril, huésped inmunocompetente o no neutropénico).
   - **Intervalos credales + penalización de conflicto** ($e_{\text{conf}} = r_g \min(M_g^+, M_g^-)$) + **Axioma de No-Imputación**.
3. **Capa 2 — Teorema de Decisión de 4 Acciones en CLU & Las 4 Pañoletas de Pascal Clínico:**
   - Optimiza en el mismo espacio CLU que `@pascal-rx/core` las 4 acciones: `EXCLUDE`, `WAIT_AND_TEST`, `EMPIRIC_AND_TEST`, `CONFIRM`, derivando endógenamente los 3 cortes dinámicos ($T_{\text{test}}$, $T_{\text{emp}}$, $T_{\text{conf}}$) acoplados a la toxicidad real de la línea terapéutica (`rx_line_harm_full_clu`, `rx_line_harm_emp_clu`) y la tasa de deterioro por retraso ($\lambda_{\text{delay}}$):
     - **`PASCAL_BAJA_SOSPECHA`** (`mint_green` `#0F766E`) ↔ `RULED_OUT_EXCLUDE`
     - **`PASCAL_RASTREADOR`** (`amber` `#D97706`) ↔ `TEST_TO_VALIDATE`
     - **`PASCAL_CONFIRMADO`** (`clinical_blue` `#1D4ED8`, con indicador `is_urgent_confirmed` si es emergencia) ↔ `RULED_IN_TREAT`
     - **`PASCAL_GUARDIAN_CLINICO`** (`crimson_red` `#DC2626`) ↔ `EMPIRIC_TREAT_AND_TEST`
4. **Capa 3 & 4 — VoI Credal de Blackwell (`EVSI / ENBS` a 1 y 2 pasos Bellman) + Diferencial Sindrómico + Modo Explorador Global del Pool:**
   - Rankea en la misma escala CLU tanto **signos semiológicos** como **estudios diagnósticos** (con *lookahead* Bellman a 2 pasos para secuencias reales como `TCAR → LBA` en API).
   - **Modo Explorador Global (`evaluateExplorerPool`)**: permite ingresar signos, síntomas y tests desde un vocabulario clínico unificado ([explorer_concepts_v2.json](file:///d:/Pascal_Diseases/data/concepts/explorer_concepts_v2.json)) y evalúa **todo el pool de enfermedades compatibles** con la ecuación exacta `PASCAL-Dx v2.0`, separando hipótesis activas, descartadas por evidencia y fondo sin datos, detectando coexistencia real (`NAC + IC-FEr`) y sugiriendo el próximo signo o estudio de mayor **ENBS conjunto**.

---

## Madurez Vectorial Anti-Alucinación (`D × E × Rx` → `L0`–`L4`)

Para escalar a **toda la medicina actual** (~17,000 categorías CIE-11 + >6,000 enfermedades raras ORPHA) sin forzar *likelihood ratios* inventados en enfermedades definitorias o raras, v2.0 introduce **4 paradigmas diagnósticos** (`bayesian_probabilistic`, `criteria_driven`, `definitional_gold_standard`, `clinical_pattern_recognition`) y **madurez vectorial `D × E × Rx`**:

- **Eje `D` (`D0`–`D3`)**: Rigor diagnóstico acorde al paradigma + procedencia verificable (`evidence_origin` + `source_ref` obligatorios).
- **Eje `E` (`E0`–`E1`)**: Historia natural sin tratamiento vs. curso tratado, hitos de respuesta y complicaciones.
- **Eje `Rx` (`Rx0`–`Rx2`)**: Esquemas multi-línea con posología y guía clínica + enlace verificado a PASCAL Concomitant (`MedicationOrder` + guardrails).
- **`L4_PASCAL_CLINICO_VERIFIED`**: `D3-E1-Rx2` + 0 errores de validación + paridad dorada Python↔TypeScript `< 1e-9` + SHA-256 idéntico.

---

## Estructura del Repositorio

```text
d:\Pascal_Diseases\
├── README.md
├── package.json                                        # Monorepo @pascal-dx/core
├── docs/
│   ├── 01_modelo_clinico_matematico_v2.md              # Especificación formal v2.0 (H-CCLR, CLU 4-acciones, VoI, Diferencial)
│   ├── 02_esquema_datos_v2.json                        # Contrato canónico JSON Schema Draft 2020-12 v2.0
│   ├── 03_rubrica_madurez_y_escalamiento.md            # Rúbrica vectorial D x E x Rx (L0–L4) y escalamiento a 26 cap. CIE-11
│   ├── 04_contrato_pascal_concomitant.md               # Contrato de acoplamiento CLU + MedicationOrder con PASCAL-Rx v2.1.0
│   ├── 05_identidad_visual_pascal_clinico_mobile.md    # Diseño móvil Android/iOS + 4 pañoletas deterministas de Pascal Clínico
│   └── 06_auditoria_estadistica_4_agentes_v2.md        # Consolidación de auditoría de 4 agentes y cierre de brechas D1–D8
├── data/
│   ├── taxonomy/
│   │   └── icd11_chapters_skeleton.json                # 26 capítulos oficiales OMS CIE-11 (01–26)
│   ├── guidelines/
│   │   └── guidelines_registry_v1.json                 # Registro versionado de 16 guías internacionales y LATAM
│   ├── syndromes/
│   │   └── syndromes_seed_v2.json                      # 2 paneles sindrómicos multi-hipótesis v2.0
│   ├── diseases/                                       # 5 enfermedades piloto L4 (D3-E1-Rx2)
│   │   ├── invasive_pulmonary_aspergillosis.json       # Cap. 01 (1F20.0) — bayesian_probabilistic
│   │   ├── major_depressive_disorder.json              # Cap. 06 (6A70)   — criteria_driven
│   │   ├── convulsive_status_epilepticus.json          # Cap. 08 (8A62)   — criteria_driven
│   │   ├── heart_failure_reduced_ef.json               # Cap. 11 (BD10)   — bayesian_probabilistic
│   │   └── community_acquired_pneumonia.json           # Cap. 12 (CA40.0) — bayesian_probabilistic
│   ├── cube_seed_v2.json                               # Cubo consolidado v2.0.0-seed
│   └── golden_vectors_v2.json                          # 7 grupos de vectores dorados Python <-> TypeScript (< 1e-9 + SHA-256)
├── packages/
│   └── core/                                           # @pascal-dx/core v2.0.0 (TypeScript cero dependencias)
│       ├── package.json
│       ├── tsconfig.json
│       ├── src/
│       │   ├── types.ts                                # Tipos 1:1 con docs/02_esquema_datos_v2.json
│       │   ├── constants.ts                            # Constantes Kish/CLU/VoI y PASCAL_BADGE_MAP (4 pañoletas)
│       │   ├── validator.ts                            # Validador estructural v2.0 + anti-alucinación + cierre SSLR + rutas Rx
│       │   ├── maturity.ts                             # Auditor vectorial D x E x Rx
│       │   ├── diagnosis.ts                            # H-CCLR v2.0 + 4-Action CLU + Blackwell ENBS 1/2-step + Diferencial
│       │   ├── criteria.ts                             # Evaluador determinista de criterios y scores (No-Imputación)
│       │   ├── concomitant_bridge.ts                   # Compilador de líneas -> MedicationOrder + guardrails PASCAL-Rx
│       │   ├── sha256.ts                               # SHA-256 puro síncrono (paridad exacta con Python y PASCAL-Rx)
│       │   ├── cube.ts                                 # Carga validada, búsqueda multidimensional y paneles sindrómicos
│       │   └── index.ts                                # Barrel export público
│       └── tests/
│           ├── axioms_v2.test.ts                       # 30 axiomas formales (A01–A30) + criterios + puente PASCAL-Rx
│           └── golden_parity_v2.test.ts                # Paridad exacta Python <-> TypeScript (< 1e-9 + SHA-256) en gv1–gv7
└── scripts/
    └── verify_cube_v2.py                               # Motor de referencia Python v2.0 + 30 axiomas + generador v2
```

---

## Verificación Rápida y App Móvil Offline

```powershell
# 1. Consolidar cubo v2.0, validar 35 axiomas formales (A01-A35), cruzar contra PASCAL-Rx KB y generar vectores dorados (gv1-gv8)
npm run verify:py

# 2. Compilar @pascal-dx/core a ES Modules puros sin dependencias (browser / WebView Android & iOS)
npm run build:core

# 3. Ejecutar suite TypeScript (@pascal-dx/core v2.0.0): 35 axiomas + criterios/puente + paridad < 1e-9 y SHA-256
npm run test:core

# 4. Abrir prototipo móvil interactivo (Modo Explorador Global + Modo Ficha Clínica) en http://127.0.0.1:4173
npm run serve:app
```

---

## Nota de Seguridad Clínica y Gobernanza

Este repositorio constituye una **arquitectura de conocimiento clínico computable y motor de razonamiento diagnóstico-terapéutico** anclado a guías públicas de referencia (OMS CIE-11, IDSA, ATS/IDSA, ERS/ESCMID, ESC, AHA/ACC, AES, ILAE, CANMAT, NICE, ALAT/SADI). Todo despliegue asistencial requiere revisión editorial médica colegiada, calibración epidemiológica local y gobernanza continua de actualización de guías.
