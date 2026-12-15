# Auditoría Estadística y Teórico-Decisional Multi-Agente — PASCAL-Dx (`v1.0` → Arquitectura `v2.0`)

> **Fecha:** 2026-12-14  
> **Artefactos auditados:** [01_modelo_clinico_matematico_v1.md](file:///d:/Pascal_Diseases/docs/01_modelo_clinico_matematico_v1.md), [02_esquema_datos_v1.json](file:///d:/Pascal_Diseases/docs/02_esquema_datos_v1.json), [05_identidad_visual_pascal_clinico_mobile.md](file:///d:/Pascal_Diseases/docs/05_identidad_visual_pascal_clinico_mobile.md), [diagnosis.ts](file:///d:/Pascal_Diseases/packages/core/src/diagnosis.ts), [maturity.ts](file:///d:/Pascal_Diseases/packages/core/src/maturity.ts), las 5 fichas piloto `L4` y alineación con `@pascal-rx/core` v2.1.0 (`D:\pascaldrugsapproach`).
>
> **Panel de 4 agentes especialistas independientes:**
> 1. **Especialista en Fusión Bioestadística** (dependencia condicional, SSLR, credal Bayes, calibración)
> 2. **Teórico de Umbrales y Decisión Clínica** (Pauker–Kassirer 4-acciones, DCA/Net Benefit, CLU, $J_{\text{Pascal}}$ + Minimax Regret)
> 3. **Analista de Valor de Información (VoI) e Incertidumbre** (Entropía/KL, $\mathbb{E}[\Delta W]$, DOR, $P_{\text{flip}}$, EVSI/ENBS credal)
> 4. **Auditor Clínico-Adversarial y Pedagógico** (trampas de guardia, sesgo de espectro, competencia diferencial y escalabilidad a 17,000 entidades CIE-11)

---

## 1. Veredicto Ejecutivo y Convergencia de los 4 Agentes

Aunque `PASCAL-Dx v1.0` demostró solidez de ingeniería (cero dependencias, paridad `< 1e-9` Python↔TS, SHA-256 determinista, puente real a `PASCAL-Rx`), **los 4 agentes convergieron independientemente en que la estadística de `v1.0` no debe congelarse para escalar a producción móvil Android/iOS**.

Los 4 especialistas identificaron **8 brechas estructurales (`D1`–`D8`)** demostrables cuantitativamente hoy mismo sobre los 5 JSON piloto, y convergieron en **una única arquitectura estadística unificada (`PASCAL-Dx v2.0`)** que comparte la misma moneda clínica (**CLU**, escala `0–100`) y la misma Capa 4 ($J_{\text{Pascal}}$ + Minimax Regret) que **PASCAL-Rx v2.1.0**, corriendo en **`< 1.5 ms` offline en celular**.

---

## 2. Matriz Consolidada de Brechas Detectadas en `v1.0` (`D1`–`D8`)

| ID | Brecha Crítica | Convergencia | Evidencia Cuantitativa Verificada en las 5 Fichas Piloto | Solución Exacta para `v2.0` |
| :---: | :--- | :---: | :--- | :--- |
| **D1** | **Violación de monotonía en $\rho^{m-1}$, sobreponderación de redundancia y doble conteo semiología↔tests** | **2/4** *(Bioest., Clínico)* | Contraejemplo probado: añadir $B$ ($LR^+=[1.5,21]$) a $A$ ($[5,6]$) **reduce** $\Delta\ell_L$ de `1.609` a `1.452`. En IC-FEr, 4 signos congestivos dan $[83.1\%,98.7\%]$ (**falso `Confirmado` sin ecocardiograma**). En TDM, síntomas + PHQ-9=10 duplican los mismos ítems y dan $[78.3\%,98.4\%]$ (**falso `Confirmado` sin entrevista ni descarte bipolar**). | **Motor `H-CCLR v2.0`**: norma $\ell_{p_g}$ con signo calibrada a Kish ($p_g = \frac{1}{1-\log_2(1+r_g)}$) + shrinkage SKJ ($\beta_{\text{sem}}=0.70, \beta_{\text{test}}=0.95$) + ejes fisiopatológicos compartidos + `subsumes_ids` + penalización por conflicto $e_{\text{conf},g}=r_g\min(M_g^+,M_g^-)$. |
| **D2** | **Explosión lineal $O(K)$ de intervalos caja ($\ell_1$) y bug de cruce de $LR=1$ en GRADE** | **2/4** *(Bioest., Decisión)* | Con 6 evidencias concordantes el semiancho salta a `2.55` log-odds (razón de odds `164×`), disparando falsos `Guardián Clínico` solo por ancho epistémico. `expandLrGrade` divide $LR^+$ por `1.45`, cruzando `1.0` en tests moderados. | Descomposición **$\ell_2$ muestral ($O(\sqrt{G})$) + $\ell_1$ epistémica** (conflicto + espectro + GRADE proporcional $\eta(q_k) w_k^{\text{eff}} |\tilde{\mu}_k|$ que jamás cruza $LR=1$). |
| **D3** | **Colapso de $T_{\text{emp}}$ y $T_{\text{conf}}$, disparo con `0` datos y booleano `is_time_critical_empiric` estático** | **3/4** *(Decisión, Clínico, VoI)* | Estatus Epiléptico en Urgencias dispara **`PASCAL_CONFIRMADO` con 0 hallazgos** ($0.25 \ge 0.25$). NAC UCI abre en **Rojo con 0 datos**. API pasa a `CONFIRMADO` a $p_L=40.2\%$ sin TC ni LBA. NAC ambulatoria leve dispara Rojo; IC-FEr en edema agudo de pulmón **jamás** puede activar Rojo. | **Teorema de las 4 Acciones en CLU** ($a_0, a_{\text{wait}}, a_{\text{emp}}, a_1$): los 3 cortes exactos $(T_{\text{test}}, T_{\text{emp}}, T_{\text{conf}})$ emergen de $L_{\text{FN}}, L_{\text{FP}}, L_{\text{delay}}(\tau), L_{\text{test}}$ sin umbrales a mano ni booleanos + **Zero-Evidence Guardrail** + urgencia dinámica por banderas rojas. |
| **D4** | **Desconexión entre costo real del tratamiento ($L_{\text{FP}}$) y PASCAL Concomitant** | **2/4** *(Decisión, Clínico)* | El corte diagnóstico no cambia si el paciente toma Amiodarona (QTc 480ms con Voriconazol), Simvastatina (Claritromicina) o Tamoxifeno (Paroxetina). | $L_{\text{FP}}(\ell^*) = \Delta J_{\text{Rx,full}}^{\text{no-self-fail}}(\ell^*) + L_{\text{anchor}}$ calculado en vivo con `@pascal-rx/core` v2.1 sobre la mejor línea factible $\ell^*$. |
| **D5** | **Fallo grave del VoI heurístico v1.0 y de métricas puras de información (Entropía/KL, $\Delta W$, $P_{\text{flip}}$)** | **4/4** *(Unánime)* | v1.0 da **`+6.50`** al ecocardiograma en IC-FEr **ya descartada** y pide **broncoscopia antes que TC** en API. Entropía/KL da `+0.273 bits` al GM sérico tras TC+ (no cambia conducta: `EVSI = 0.000`). $\mathbb{E}[\Delta W]$ es **negativa** en PHQ-9 (`−0.017`). $P_{\text{flip}}$ prefiere taquipnea (`73%`) sobre ecografía (`69.5%`) por falsos negativos peligrosos. Signos físicos y `glucemia min 0` desaparecen. | **EVSI / ENBS Diagnóstico Credal en CLU** (Blackwell 2 esquinas + integral analítica de 2 trapecios + Hurwicz $\lambda_{\text{test}}$ − costo/TAT en CLU + Bellman 2-pasos `ENBS_2`) unificado para signos físicos y tests + carril fijo `mandatory_stat_actions` (mimics/seguridad Rx). |
| **D6** | **Dicotomización destructiva de tests continuos y sesgo de espectro atrapado en prosa** | **2/4** *(Clínico, Bioest.)* | NT-proBNP `310` vs `14,000 pg/mL`, PCR `45` vs `280`, PHQ-9 `10` vs `23`, GM `0.85` vs `3.5` colapsan a binario. Obeso con NT-proBNP bajo sale **Verde**; anciano afebril con NAC sale de empírico; no-neutropénico en API recibe $LR^-$ de neutropénico. | **SSLR multinivel + Log-LR continuo por tramos** (`result_mode: binary | ordinal_strata | continuous_cutoffs | dynamic_delta`) + `patient_modifiers` con `spectrum_overrides[]` computables. |
| **D7** | **Desconexión Criterios ↔ Bayes y monovisión de 1 enfermedad** | **2/4** *(Clínico, Bioest.)* | Se confirma IC-FEr sin FEVI y TDM sin descartar manía; al confirmar una emergencia letal baja visualmente de Rojo a Azul; signos compuestos impiden autocompletar `CURB-65`. | **Definitional Gate** (imposible `PASCAL_CONFIRMADO` si criterio definitorio es `unknown`/`false`), **signos atómicos SNOMED/HPO**, insignia de urgencia persistente al confirmar emergencia, y **Capa Sindrómica Multi-Hipótesis** (~50 síndromes de entrada). |
| **D8** | **Rúbrica `L0→L4` rígida que fuerza alucinación de LRs al escalar a 17,000 CIE-11** | **1/4** *(Clínico — crítico para escala)* | Solo ~150 enfermedades tienen LRs físicos publicados y ~600 tienen metaanálisis DTA; exigir 3 tests con LR + priors para publicar posología `L3–L4` en neoplasias o enfermedades raras ORPHA obligaría a inventar números. | **4 Paradigmas Diagnósticos** (`bayesian_probabilistic`, `criteria_driven`, `definitional_gold_standard`, `clinical_pattern_recognition`) + **Madurez Vectorial** (`D0–D3 × E0–E1 × Rx0–Rx2`) + **`evidence_origin` obligatorio** por parámetro. |

---

## 3. La Métrica Ganadora para Cada Pregunta (Síntesis Formal `PASCAL-Dx v2.0`)

### 3.1 Compilación Semiología + Tests Diagnósticos → **`H-CCLR v2.0`**
1. Cada observación $x_k$ (binaria, estrato SSLR o valor continuo en log-LR lineal por tramos) entrega centro $\mu_k$ y semiancho muestral $s_k$, ajustados por `spectrum_overrides` y shrinkage SKJ ($\tilde{\mu}_k = \beta_{\text{layer}}\mu_k$, con $\beta_{\text{sem}} = 0.70$, $\beta_{\text{test}} = 0.95$), tras aplicar subsunción estructural (`subsumes_ids`).
2. Dentro de cada **eje fisiopatológico compartido** $g$ (correlación residual $r_g \in \{0, 0.35, 0.55, 0.75\}$), se agrega por **Norma $\ell_{p_g}$ con signo calibrada exactamente a Kish**:
   $$p_g = \frac{1}{1 - \log_2(1 + r_g)}, \qquad M_g^{\pm} = \left(\sum_{k \in \mathcal{E}_g^{\pm}} |\tilde{\mu}_k|^{p_g}\right)^{1/p_g}, \qquad M_g = M_g^+ - M_g^-$$
   con pesos explicables exactos de Euler $w_k^{\text{eff}} = (|\tilde{\mu}_k|/M_g^{\pm})^{p_g - 1}$ y penalización de conflicto $e_{\text{conf},g} = r_g \min(M_g^+, M_g^-)$.
3. **Incertidumbre posterior calibrada ($\ell_2$ muestral + $\ell_1$ epistémica):**
   $$\ell_{\text{mid}} = \ell_{0,\text{mid}} + \sum_g M_g, \qquad H_{\text{total}} = \sqrt{h_{0,\text{stat}}^2 + \sum_g S_g^2} + h_{0,\text{epist}} + \sum_g \big(e_{\text{conf},g} + E_{\text{GRADE},g} + E_{\text{spec},g}\big)$$
   $$P_{\text{post}} = \big[\sigma(\ell_{\text{mid}} - H_{\text{total}}),\; \sigma(\ell_{\text{mid}} + H_{\text{total}})\big]$$

### 3.2 Cortes Exactos de las 4 Pañoletas → **Teorema de las 4 Acciones en CLU + $J_{\text{Pascal}}$ / Minimax Regret**
En la misma moneda **CLU (`0–100`)** de **PASCAL-Rx v2.1**, compiten las 4 acciones clínicas:
- $a_0$ (`PASCAL_BAJA_SOSPECHA`, Verde Menta): excluir
- $a_{\text{wait}}(k)$ (`PASCAL_RASTREADOR`, Ámbar): esperar y validar con test $k$
- $a_{\text{emp}}(k, \ell^*)$ (`PASCAL_GUARDIAN_CLINICO`, Rojo Carmesí): iniciar línea $\ell^*$ empíricamente hoy y confirmar/desescalar con test $k$
- $a_1(\ell^*)$ (`PASCAL_CONFIRMADO`, Azul Clínico): tratar definitivamente con línea $\ell^*$

Sus pérdidas esperadas condicionales definen endógenamente los **3 cortes exactos** sobre la micro-barra móvil `0–100%` (sin umbrales ni booleanos escritos a mano):
$$T_{\text{test}}^{\text{wait}} = \frac{(1 - \text{Sp})\,L_{\text{FP}} + L_{\text{test}}}{\text{Se}\,(L_{\text{FN}} - L_{\text{delay}}(\tau)) + (1 - \text{Sp})\,L_{\text{FP}}}$$
$$T_{\text{emp}} = \frac{1}{1 + \dfrac{\text{Se}}{\text{Sp}}\cdot\dfrac{L_{\text{delay}}(\tau)}{L_{\text{FP,emp}}(\tau)}}, \qquad T_{\text{conf}} = \frac{\text{Sp}\,(L_{\text{FP}} - L_{\text{FP,emp}}(\tau)) - L_{\text{test}}}{\text{Sp}\,(L_{\text{FP}} - L_{\text{FP,emp}}(\tau)) + (1 - \text{Se})\,\gamma_{\text{stop}}\,L_{\text{FN}}}$$
donde $L_{\text{delay}}(\tau) = L_{\text{FN}}(1 - e^{-\mu_{\text{prog}}(e,\text{acuity})\tau})$ y $L_{\text{FP}}(\ell^*) = \Delta J_{\text{Rx,full}}^{\text{no-self-fail}}(\ell^*) + L_{\text{anchor}}$ se alimenta **en vivo desde Concomitant Pascal (`@pascal-rx/core`)**.

Sobre el politopo credal coherente $\mathcal{V}(\mathcal{S}_{\text{Dx}})$, la selección final minimiza la **Pérdida Pascaliana Credal** (idéntica a PASCAL-Rx v2.1):
$$J_{\text{Pascal}}(a) = L_{\text{low}}(a) + \lambda(a)\,\Delta(a), \qquad \lambda(a) = 0.50 + 0.45\min\!\left(1, \frac{K^*(a)}{100}\right)\frac{\Delta(a)}{\Delta(a) + 1.0}$$
auditada por **Minimax Regret** $R(a)$ (empate de ambigüedad `< 0.50 CLU` con `R > 0.80 CLU` favorece validar), más tres guardrails clínicos duros:
1. **Zero-Evidence Guardrail:** con 0 evidencias ingresadas, nunca dispara `Confirmado` ni `Guardián`.
2. **Definitional Gate:** imposible emitir `PASCAL_CONFIRMADO` si un criterio definitorio obligatorio (p. ej. `FEVI <= 40%`, exclusión de manía) está `unknown` o `false`.
3. **Persistencia de Urgencia:** si una enfermedad tiempo-crítica se confirma (`PASCAL_CONFIRMADO`), conserva la insignia de acción inmediata urgente en la UI móvil.

### 3.3 Reducción de Incertidumbre y Selección del Próximo Signo/Test → **EVSI / ENBS Diagnóstico Credal en CLU (+ Bellman 2-Pasos)**
- **Por qué vence a Entropía/KL, $\mathbb{E}[\Delta W]$, DOR y $P_{\text{flip}}$:** es la única métrica no negativa que vale exactamente **`0.000 CLU`** cuando el test no puede cambiar la decisión clínica, pondera $L_{\text{FN}}$ vs. $L_{\text{FP}}$ en la misma moneda CLU que el costo procedimental/demora, y penaliza tests de evidencia débil (Grado C/D).
- **Cálculo cerrado exacto (`< 0.15 ms` en móvil):**
  1. Dominancia de Blackwell en 2 esquinas $\theta_L = (\widetilde{LR}^+_L, \widetilde{LR}^-_H)$ y $\theta_H = (\widetilde{LR}^+_H, \widetilde{LR}^-_L)$ con inversión exacta a $(\text{Se}, \text{Sp})$.
  2. Integral analítica exacta de 2 trapecios de $\text{EVSI}(p;\theta)$ sobre $[p_L, p_H]$ (cero Monte Carlo).
  3. Agregación Hurwicz-Pascaliana $\lambda_{\text{test}}$ sobre GRADE $\to \text{EVSI}_{\text{Pascal}}(k)$.
  4. Descuento por costo procedimental y demora TAT según régimen (espera vs. tratamiento empírico ya iniciado) $\to \text{ENBS}_1(k)$ y protocolo secuencial **Bellman 2-pasos (`ENBS_2`)** (reproduce automáticamente `TC tórax → LBA solo si TC+` en API!).
  5. Equivalencia Glass-Box con Decision Curve Analysis (Vickers): $\Delta\text{NB}(k) = \text{EVSI}_{\text{CLU}}(k)/L_{\text{FN}}$.
  6. **Unifica signos físicos por explorar (`1 min`) + tests**, y mantiene un carril fijo `mandatory_stat_actions` para exclusión de mimics (`glucemia min 0`, `TSH`) y laboratorios de seguridad `PASCAL-Rx` (`QTc`, `K+`, `Mg2+`, `TFG`).

---

## 4. Presupuesto de Latencia Móvil (Android & iOS Offline-First)

| Operación en `@pascal-dx/core` v2.0 (TypeScript cero dependencias) | Complejidad | Latencia estimada (Hermes / V8 / JSC) |
|---|---|---:|
| Fusión `H-CCLR v2.0` (1 enfermedad, signos + SSLR + overrides) | $O(K)$ | **`~0.01 ms`** |
| Decisión 4-Acciones CLU ($J_{\text{Pascal}}$ + Minimax Regret + 3 cortes) | $O(|\mathcal{A}|\cdot |\mathcal{V}|)$ | **`~0.05 ms`** |
| VoI Credal (`ENBS_1` + Bellman 2-pasos `ENBS_2` para 15 signos+tests) | $O(N^2)$ cerrado | **`~0.15 ms`** |
| Panel Sindrómico Multi-Hipótesis (50 diferenciales candidatos) | $O(M \cdot K)$ | **`< 1.5 ms`** |
| **Total ciclo completo interactivo al tocar un chip en celular** | — | **`< 2 ms`** (instantáneo 60 fps) |

---

## 5. Hoja de Ruta Recomendada para Implementar `PASCAL-Dx v2.0`

1. **Fase 2A — Upgrade del Motor Estadístico (`H-CCLR` + 4-Acciones CLU + `ENBS` Credal + Guardrails D1–D7):**
   - Actualizar esquema (`v2.0.0`), Python (`verify_cube_v2.py`) y TypeScript (`@pascal-dx/core`) con los nuevos axiomas formales (`A22–A30`), migrando las 5 fichas piloto a signos atómicos, SSLRs (NT-proBNP, PCR, Galactomanano, PHQ-9), `subsumes_ids`, `spectrum_overrides`, `clinical_loss_profile` y `mandatory_stat_actions`.
2. **Fase 2B — Escalabilidad Anti-Alucinación (`D8`):**
   - Activar los 4 `diagnostic_paradigm`, madurez vectorial (`D × E × Rx`) y `evidence_origin` obligatorio antes de escalar a Oleada 1 (Top 150 + 12 síndromes de guardia) y CIE-11 completo.
3. **Fase 2C — App Móvil Android/iOS (Prototipo Glass-Box):**
   - Integrar `@pascal-dx/core` v2.0 + `@pascal-rx/core` v2.1 en una interfaz táctil con las 4 pañoletas dinámicas, micro-barra con los 3 cortes vivos $(T_{\text{test}}, T_{\text{emp}}, T_{\text{conf}})$, radar `ENBS` de próximo signo/test y mini-pañoleta de Concomitant Pascal en cada línea terapéutica.
