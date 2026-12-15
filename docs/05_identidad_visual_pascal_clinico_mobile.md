# Clinical Pascal (PASCAL-Dx) — Identidad Visual de las 4 Pañoletas y Arquitectura Móvil (Android & iOS)

> **Coherencia de Familia:** Evoluciona directamente la identidad de **Concomitant Pascal** (`drugsconcomitant.com`: labrador negro con pañoleta y postura según nivel) al dominio diagnóstico de **Clinical Pascal**, manteniendo el mismo lenguaje visual inmediato pero adaptado con rigor clínico a la estadística bayesiana-credal de `@pascal-dx/core`.

---

## 1. Los 4 Niveles de Pañoleta de Clinical Pascal (Mapeo 1:1 al Motor)

A diferencia de una alerta binaria o un porcentaje puntual engañoso, la pañoleta de **Clinical Pascal** es una función determinista pura del estado de decisión del motor (`HypothesisEvaluationResponse.decision`) sobre la banda credal $[P_{\text{low}}, P_{\text{high}}]$ y los umbrales de Pauker–Kassirer $(T_{\text{test}}, T_{\text{treat}})$:

| `level_id` | Estado del Motor (`decision`) | Pañoleta y Color | Hex / Tint | Postura de Pascal (`posture_id`) | Título y Subtítulo en App | Significado Clínico-Estadístico |
|---|---|---|---|---|---|---|
| `PASCAL_BAJA_SOSPECHA` | `RULED_OUT_EXCLUDE` ($P_{\text{high}} \le T_{\text{test}}$) | **Verde Menta** (`mint_green`) | `#0F766E` / `#F0FDFA` | `relaxed_sit` (sentado relajado, calma) | **Pascal · Baja sospecha** — *Poco probable con los datos actuales* | Todo el intervalo credal cayó por debajo del umbral de descarte. Revisar diagnósticos diferenciales. |
| `PASCAL_RASTREADOR` | `TEST_TO_VALIDATE` (zona de incertidumbre) | **Ámbar** (`amber`) | `#D97706` / `#FFFBEB` | `tracking_alert` (orejas erguidas, rastreando) | **Pascal · Rastreador** — *Validar hipótesis con el próximo test* | La banda aún no cruza con dominancia los umbrales; muestra el próximo test de mayor VoI. |
| `PASCAL_CONFIRMADO` | `RULED_IN_TREAT` ($P_{\text{low}} \ge T_{\text{treat}}$) | **Azul Clínico** (`clinical_blue`) | `#1D4ED8` / `#EFF6FF` | `pointer_firm` (perro de muestra firme, señalando) | **Pascal · Confirmado** — *Hipótesis sustentada sobre umbral* | Dominancia estricta sobre el umbral terapéutico (o criterio diagnóstico cumplido). Pasar a líneas y posología. |
| `PASCAL_GUARDIAN_CLINICO` | `EMPIRIC_TREAT_AND_TEST` ($P_{\text{high}} \ge T_{\text{treat}}$ + tiempo-crítica) | **Rojo Carmesí** (`crimson_red`) | `#DC2626` / `#FEF2F2` | `guardian_urgent` (alerta máxima, misma familia que Concomitant) | **Pascal · Guardián Clínico** — *Asimetría de Pascal: actuar hoy y confirmar* | Enfermedad tiempo-crítica donde el riesgo de no tratar supera el de sobretratar: iniciar terapia empírica mientras llega la confirmación. |

### Regla de Banderas Rojas Independiente (`active_red_flags`)
- Si el clínico marca como presente una bandera roja (`is_red_flag: true`, p. ej. ideación suicida, hemoptisis, hipotensión, coma postictal), el contrato expone `active_red_flags[]` y `has_red_flag_alert: true`.
- La app móvil muestra una cápsula de advertencia (`⚠ Bandera roja activa`) junto a la cabecera **sin distorsionar** la matemática bayesiana de la pañoleta.

---

## 2. Anatomía de la Pantalla Móvil (Android & iOS)

1. **Cabecera Fija "Pascal + Banda Credal" (siempre visible arriba):**
   - **Avatar de Pascal** (`asset_key`: `pascal_clinical_mint | pascal_clinical_amber | pascal_clinical_blue | pascal_clinical_crimson`) con detalle diferenciador sutil respecto a *Concomitant Pascal* (estetoscopio / insignia clínica).
   - **Título del nivel** + **Intervalo credal en porcentaje** (`[low% – high%]`) + ancho de incertidumbre (`±` o amplitud `certainty_width_pct`).
   - **Micro-barra horizontal `0%–100%`** con dos marcas verticales ($T_{\text{test}}$ y $T_{\text{treat}}$) y la banda credal animada en `<10 ms` al tocar cada hallazgo o test.
   - **Frase accionable (`action_summary_es`)** generada directamente por el motor.
2. **Doble Pañoleta Sincronizada (Clinical ↔ Concomitant):**
   - Arriba: pañoleta diagnóstica de **Clinical Pascal** (4 niveles).
   - En la pestaña **Tratamiento por líneas**: junto a cada línea (`1L`, `1L alt`, `2L`) aparece la **mini-pañoleta de Concomitant Pascal** (3 niveles: 🟢 `Tranquilo`, 🟡 `Atento`, 🔴 `Guardián`) evaluada localmente con `@pascal-rx/core` contra la lista de fármacos del paciente.
3. **4 Pestañas Táctiles (Navegación con Pulgar) + Toggle `Guardia (30 s)` / `Estudiante (Glass-Box)`:**
   - **Clínica & Signos:** ligera descripción + toggles de 3 estados (`Sí / No / No sé`) + banderas rojas.
   - **Validar Dx:** ranking VoI de tests + criterios/scores computables con rango explícito ante ítems `unknown`.
   - **Evolución:** curso sin tratar vs. tratado, hitos temporales (`48–72 h`, `día 14`), complicaciones y criterios de escalada.
   - **Tratamiento:** posología por líneas, ajustes renales/hepáticos/geriátricos, guías asociadas y chequeo en vivo con Concomitant Pascal.

---

## 3. Arquitectura Técnica Offline-First para Android e iOS

- **Núcleo compartido 100% local:** `@pascal-dx/core` + `@pascal-rx/core`, ambos **TypeScript puro con cero dependencias de ejecución**, ejecutables directamente en **React Native / Expo (Hermes/JSI)** o **Capacitor (WebView nativo)** sin latencia de red ni llamadas obligatorias a servidores externos.
- **Almacenamiento escalable para toda la medicina actual:**
  - En fase piloto (`L4`): bundle JSON directo (`cube_seed_v1.json`).
  - Al escalar a los 26 capítulos CIE-11 (`~17,000+` entidades `L0–L4`): base local **SQLite + FTS5** (búsqueda instantánea por sinónimos, CIE-11, CIE-10, signos y fármacos) hidratando bajo demanda cada ficha `DiseaseEntry` hacia `@pascal-dx/core`.
- **Determinismo auditable:** cada pantalla guarda el `audit_envelope.output_sha256_prefix` exacto, idéntico en Python, Android e iOS.
