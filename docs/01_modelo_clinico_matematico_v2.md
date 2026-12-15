# PASCAL-Dx v2.0.0 — Especificación Clínico-Matemática Unificada (Nivel Pascal Clínico)

> **Estado:** **v2.0.0 — Motor Estadístico Unificado (H-CCLR + 4-Acciones CLU + EVSI/ENBS Credal + Diferencial Multi-Hipótesis)**
> **Auditoría de Origen:** [06_auditoria_estadistica_4_agentes_v2.md](file:///d:/Pascal_Diseases/docs/06_auditoria_estadistica_4_agentes_v2.md) (cierre formal de brechas `D1`–`D8`)
> **Contrato Canónico:** [02_esquema_datos_v2.json](file:///d:/Pascal_Diseases/docs/02_esquema_datos_v2.json) (`schema_version = "2.0.0"`)
> **Motor de Referencia Python:** [verify_cube_v2.py](file:///d:/Pascal_Diseases/scripts/verify_cube_v2.py) (`ENGINE_VERSION = "2.0.0"`)
> **Núcleo TypeScript Móvil (Android/iOS):** `@pascal-dx/core` (`packages/core/src/`, cero dependencias, `< 2 ms` offline)
> **Integración Concomitant Pascal:** `@pascal-rx/core` v2.1.0 (`CLU` escala `0–100` compartida 1:1)

---

## 1. Arquitectura de 4 Capas + Capa Multi-Hipótesis (Espejo de PASCAL-Rx v2.1)

| Capa | Nombre | Qué resuelve | Garantías formales |
|---|---|---|---|
| **Capa 0** | **Paradigma, Procedencia y Guardrails** | Clasifica cada enfermedad en uno de 4 `diagnostic_paradigm`, audita `evidence_origin`, aplica **Zero-Evidence Guardrail**, **Definitional Gate** y expone `mandatory_stat_actions` | Cero alucinaciones de LRs al escalar a 17,000 CIE-11; nunca confirma ni dispara Rojo con `0` evidencias; nunca confirma sin criterio definitorio |
| **Capa 1** | **Fusión `H-CCLR v2.0`** *(Semiología + SSLR + Espectro)* | Compila signos atómicos + tests binarios/SSLR/continuos con subsunción (`subsumes_ids`), modificadores de espectro (`spectrum_overrides`), shrinkage SKJ ($\beta_{\text{sem}}=0.70, \beta_{\text{test}}=0.95$) y **norma $\ell_{p_g}$ de Kish** | Monotonía estricta probada; invarianza exacta a permutaciones; sin explosión $O(K)$ de intervalos ($\ell_2$ muestral + $\ell_1$ epistémica); GRADE proporcional jamás cruza $LR=1$ |
| **Capa 2** | **Decisión de 4 Acciones en `CLU` + 4 Pañoletas** | Deriva endógenamente $(T_{\text{test}}, T_{\text{emp}}, T_{\text{conf}})$ en escala `CLU` acoplada en vivo a $\Delta J_{\text{Rx}}$ de Concomitant Pascal, minimizando $J_{\text{Pascal}}(a)$ auditado por Minimax Regret | Elimina umbrales fijos a mano y booleanos `is_time_critical_empiric`; separa `Guardián Clínico` (Rojo) de `Confirmado` (Azul) con urgencia persistente |
| **Capa 3** | **VoI Diagnóstico Credal (`EVSI` / `ENBS` 1- y 2-Pasos)** | Mide la reducción accionable de incertidumbre en `CLU` (Blackwell 2-esquinas + integral analítica de trapecios exactos para binarios y SSLR + Bellman 2-pasos `ENBS_2`) para **signos y tests** | `EVSI = 0.000 CLU` exacto cuando nada cambia la conducta; unifica signos (`1 min`) + tests; reproduce protocolos secuenciales (`TC → LBA`) |
| **Capa 4** | **Motor Diferencial Multi-Hipótesis (Síndromes)** | Evalúa en paralelo **todos los diagnósticos posibles** de un síndrome de entrada, normaliza clústeres mutuamente excluyentes, alerta coexistencia y calcula **`joint_enbs_clu`** multi-diagnóstico | Resuelve la incertidumbre conjunta de todo el diferencial activo en `< 1.5 ms` en celular |

---

## 2. Ecuaciones Exactas de la Capa 1: `H-CCLR v2.0`

### 2.1 Representación de Evidencia (Binaria y SSLR Multinivel)
Todo hallazgo o test observado $k$ (con resultado $x_k \notin \{\text{unknown}, \text{not\_done}\}$) aporta un intervalo $[LR_{k,L}(x_k), LR_{k,H}(x_k)]$:
- En `result_mode = "binary"`: usa `lr_pos` o `lr_neg`.
- En `result_mode = "ordinal_strata"` o `"continuous_cutoffs"`: mapea el estrato elegido (o el valor numérico continuo) a su `sslr = [low, high]` y marginales exactas $(\pi_{j|D^+}, \pi_{j|D^-})$.
- **Modificadores de espectro (`spectrum_overrides`):** si coincide un modificador del paciente (`patient_modifiers`: anciano frágil, obesidad IMC $\ge 30$, inmunosupresión/neutropenia, profilaxis antimoho, etc.), reemplaza $[LR_L, LR_H]$ o aplica $(\kappa_{k,c}, e_{\text{spec},k})$.
- **Subsunción estructural (`subsumes_ids` / `superior_modality_supersedes`):** un score compuesto observado (p. ej. PHQ-9 o entrevista DSM) excluye los síntomas atómicos que ya contiene del cómputo de log-odds (conservando sus banderas rojas activas); una modalidad superior (p. ej. ecografía pulmonar positiva) puede subsumir un falso negativo de modalidad inferior (Rx portátil).

### 2.2 Shrinkage SKJ y Norma $\ell_{p_g}$ con Signo Calibrada a Kish
Con centro $\mu_k = \frac{\ln LR_{k,L} + \ln LR_{k,H}}{2}$ y semiancho muestral $s_k = \frac{\ln LR_{k,H} - \ln LR_{k,L}}{2}$, se aplica el shrinkage de Spiegelhalter–Knill-Jones ($\beta_{\text{sem}} = 0.70$, $\beta_{\text{test}} = 0.95$, o `1.00` en gold standard):
$$\tilde{\mu}_k = \beta_k \mu_k, \qquad s_k' = \beta_k s_k$$

Dentro de cada eje fisiopatológico compartido $g$ con correlación residual $r_g \in [0, 0.90]$ (`0.00 | 0.35 | 0.55 | 0.75`):
$$p_g = \begin{cases} 1.0, & r_g \le 10^{-9} \\ \dfrac{1}{1 - \log_2(1 + r_g)}, & r_g > 10^{-9} \end{cases}, \qquad M_g^{\pm} = \left(\sum_{k \in \mathcal{E}_g^{\pm}} |\tilde{\mu}_k|^{p_g}\right)^{1/p_g}, \qquad M_g = M_g^+ - M_g^-$$
$$w_k^{\text{eff}} = \left(\frac{|\tilde{\mu}_k|}{M_g^{\text{sgn}(\tilde{\mu}_k)}}\right)^{p_g - 1} \in (0, 1], \qquad e_{\text{conf},g} = r_g \cdot \min(M_g^+, M_g^-)$$

### 2.3 Propagación Credal Calibrada ($\ell_2$ Muestral + $\ell_1$ Epistémica)
Con incertidumbre epistémica GRADE proporcional $\eta(A)=0.00, \eta(B)=0.08, \eta(C)=0.16, \eta(D)=0.25$ (y piso automático $\eta \ge 0.16$ si `evidence_origin === "expert_calibrated"`):
$$S_g = \sqrt{\sum_{k \in \mathcal{E}_g} (w_k^{\text{eff}} s_k')^2 + r_g \sum_{j \ne k \in \mathcal{E}_g} (w_j^{\text{eff}} s_j')(w_k^{\text{eff}} s_k')}, \qquad E_{\text{GRADE},g} = \sum_{k \in \mathcal{E}_g} \eta(q_k)\, w_k^{\text{eff}} |\tilde{\mu}_k|$$
$$\ell_{\text{mid}} = \ell_{0,\text{mid}} + \sum_{g=1}^G M_g, \qquad H_{\text{total}} = \sqrt{h_{0,\text{stat}}^2 + \sum_{g=1}^G S_g^2} + h_{0,\text{epist}} + \sum_{g=1}^G \big(e_{\text{conf},g} + E_{\text{GRADE},g} + E_{\text{spec},g}\big)$$
$$P_{\text{post}} = \Big[\sigma(\text{clamp}_{[-20,20]}(\ell_{\text{mid}} - H_{\text{total}})),\; \sigma(\text{clamp}_{[-20,20]}(\ell_{\text{mid}} + H_{\text{total}}))\Big]$$

---

## 3. Ecuaciones Exactas de la Capa 2: Teorema de las 4 Acciones en CLU y Cortes de Pañoletas

Para la mejor línea terapéutica factible $\ell^*$ y un test candidato $k$ con rendimiento efectivo $(\text{Se}, \text{Sp})$, demora $\tau$ (horas) y daño procedimental $L_{\text{test}}$ (CLU):
- $L_{\text{FN}}$: pérdida clínica modificable por omisión (CLU).
- $L_{\text{delay}}(\tau) = L_{\text{FN}}\,\big(1 - e^{-\mu_{\text{prog}}(e,\text{acuity})\,\tau}\big)$: daño irreversible durante la espera $\tau$ ($\mu_{\text{prog}}$ sube automáticamente si hay banderas rojas agudas de inestabilidad).
- $L_{\text{FP}}(\ell^*) = \Delta J_{\text{Rx,full}}(\ell^*) + L_{\text{anchor,full}}$ y $L_{\text{FP,emp}}(\ell^*, \tau) = \Delta J_{\text{Rx,emp}}(\ell^*, \tau) + L_{\text{anchor,emp}}$ (alimentados en vivo por `@pascal-rx/core` v2.1 o por su fallback calibrado).

Las 4 funciones de pérdida condicional en CLU son:
$$\ell_{a_0}(p) = p\,L_{\text{FN}}, \qquad \ell_{a_1}(p) = (1 - p)\,L_{\text{FP}}$$
$$\ell_{a_{\text{wait}}}(p) = L_{\text{test}} + p\big[(1 - \text{Se})L_{\text{FN}} + \text{Se}\,L_{\text{delay}}(\tau)\big] + (1 - p)(1 - \text{Sp})L_{\text{FP}}$$
$$\ell_{a_{\text{emp}}}(p) = L_{\text{test}} + p(1 - \text{Se})\gamma_{\text{stop}}L_{\text{FN}} + (1 - p)\big[(1 - \text{Sp})L_{\text{FP}} + \text{Sp}\,L_{\text{FP,emp}}(\tau)\big]$$

De sus intersecciones emergen los **3 cortes exactos** en $[0, 1]$:
$$p^* = \frac{L_{\text{FP}}}{L_{\text{FN}} + L_{\text{FP}}}, \qquad T_{\text{test}}^{\text{wait}} = \frac{(1-\text{Sp})L_{\text{FP}} + L_{\text{test}}}{\text{Se}(L_{\text{FN}} - L_{\text{delay}}) + (1-\text{Sp})L_{\text{FP}}}$$
$$T_{\text{emp}} = \frac{\text{Sp}\,L_{\text{FP,emp}}}{\text{Se}\,L_{\text{delay}} + (1-\text{Se})(1-\gamma_{\text{stop}})L_{\text{FN}} + \text{Sp}\,L_{\text{FP,emp}}}, \qquad T_{\text{conf}} = \frac{\text{Sp}(L_{\text{FP}} - L_{\text{FP,emp}}) - L_{\text{test}}}{\text{Sp}(L_{\text{FP}} - L_{\text{FP,emp}}) + (1-\text{Se})\gamma_{\text{stop}}L_{\text{FN}}}$$

Sobre los vértices credales coherentes $\mathcal{V}(\mathcal{S}_{\text{Dx}})$, cada acción se evalúa exactamente como en **PASCAL-Rx v2.1**:
$$J_{\text{Pascal}}(a) = L_{\text{low}}(a) + \lambda(a)\,\Delta(a), \qquad \lambda(a) = 0.50 + 0.45\min\!\left(1, \frac{K^*(a)}{100}\right)\frac{\Delta(a)}{\Delta(a) + 1.0}$$
$$R(a) = \max_{b \in \mathcal{A}_{\text{Dx}}} \max_{s \in \mathcal{V}} \big[L(a \mid s) - L(b \mid s)\big]$$

---

## 4. Ecuaciones Exactas de la Capa 3 y Capa 4: EVSI / ENBS Credal (Binario + SSLR) y Multi-Hipótesis

Para todo candidato (signo físico o test) con $J \ge 2$ estratos $(\pi_{j|D^+}, \pi_{j|D^-})$ en cada esquina de Blackwell $\theta \in \{\theta_L, \theta_H\}$:
$$\text{EVSI}(p;\,\theta) = \min\!\big(p\,L_{\text{FN}},\; (1-p)\,L_{\text{FP}}\big) - \sum_{j=1}^J \min\!\big(p\,\pi_{j|D^+}\,L_{\text{FN}},\; (1-p)\,\pi_{j|D^-}\,L_{\text{FP}}\big)$$
Al ser lineal a trozos con a lo sumo $J + 1$ quiebres ($p^*$ y $p_j^*$), su integral analítica exacta sobre $[p_L, p_H]$ es una suma exacta de trapecios ($\overline{\text{EVSI}}(P;\theta)$), agregada por aversión GRADE $\lambda_{\text{test}} \in [0.50, 0.95]$ en $\text{EVSI}_{\text{Pascal}}(k)$, descontando carga procedimental y demora en CLU para obtener **`enbs_1step_clu`** y el protocolo secuencial Bellman 2-pasos **`enbs_2step_clu`** (junto con $\Delta\text{NB} = \text{EVSI}_{\text{Pascal}}/L_{\text{FN}}$).

En **evaluación diferencial multi-hipótesis** sobre un síndrome con candidatas $\mathcal{D} = \{D_1, \dots, D_M\}$:
- Cada enfermedad mantiene su evaluación completa `H-CCLR` + `4-Acciones CLU` + `pascal_badge`.
- Dentro de clústeres mutuamente excluyentes, se normaliza $P_{\text{comp}}(D_i) = \frac{p_{0,i} BF_i}{\sum_j p_{0,j} BF_j + p_{0,\text{other}}}$.
- Para cada signo o test $k$ compartido por el síndrome, su **Valor Neto Conjunto Multi-Diagnóstico** es:
  $$\text{ENBS}_{\text{joint}}(k) = \left(\sum_{D_i \in \mathcal{D}} \text{EVSI}_{\text{Pascal}}(k \mid D_i)\right) - C_{\text{proc}}(k) - \max_{D_i \in \mathcal{D}} C_{\text{delay}}(k \mid D_i)$$
  identificando en `< 1.5 ms` qué único signo o estudio reduce más la pérdida clínica esperada sobre **todos los diagnósticos posibles**.
