/**
 * Pascal Clínico v2.1.0 — Offline-First Mobile/Web App (Semiology-First Explorer + Clinical Cube)
 * Direct consumer of @pascal-dx/core v2.0.0 pure ES Modules (zero external dependencies).
 *
 * 2 coupled modes on the same verified statistical engine (H-CCLR + 4-Action CLU + Blackwell ENBS):
 *   1. Modo Explorador Semiológico (Antecedentes + Motivo de Consulta -> Exploración Subjetiva ->
 *      Exploración Objetiva -> Tests desplegados dinámicamente por ENBS en CLU)
 *   2. Modo Biblioteca / Ficha Clínica (Nivel Pascal Clínico + Criterios interactivos + Puente Concomitant Pascal)
 */

import {
  DEFAULT_CUBE_V2,
  auditDiseaseMaturityV2,
  buildExplorerConceptCatalog,
  compileTreatmentLineForPascalRx,
  evaluateDiagnosticCriteria,
  evaluateExplorerPool,
  queryCube,
} from "./core/index.js";
import { renderPascalMascotSvg } from "./pascal_mascot.js";

const CUBE = DEFAULT_CUBE_V2;
const CATALOG = buildExplorerConceptCatalog(CUBE);
const CATALOG_BY_ID = new Map(CATALOG.map((c) => [c.concept_id, c]));
const CHIEF_COMPLAINTS = CUBE.explorer_concepts?.chief_complaints ?? [];
const MODALITY_BUNDLES = CUBE.explorer_concepts?.modality_bundles ?? [];
const BUNDLE_BY_ID = new Map(MODALITY_BUNDLES.map((b) => [b.bundle_id, b]));
const GMAP = CUBE.guidelines_registry.guidelines;

const CONCOMITANT_PASCAL_BASE_URL = "https://drugsconcomitant.com/";

const SETTING_LABELS = {
  outpatient: "Consultorio / APS",
  emergency: "Guardia / Urgencias",
  ward: "Sala de Internación",
  icu: "Terapia Intensiva (UCI)",
};

const PARADIGM_LABELS = {
  bayesian_probabilistic: "Bayesiano-Probabilístico",
  criteria_driven: "Basado en Criterios",
  definitional_gold_standard: "Estándar Definitorio",
  clinical_pattern_recognition: "Patrón Clínico",
};

const LAYER_LABELS = {
  subjective_anamnesis: "Subjetiva (Anamnesis)",
  objective_vitals: "Objetiva (Vitales)",
  objective_physical_exam: "Objetiva (Ex. Físico)",
  diagnostic_test: "Test Diagnóstico",
};

const ANTECEDENT_FLAGS = [
  {
    key: "age_ge_75_or_frail",
    label: "Edad ≥75 años / fragilidad",
    statEffect: "Neutraliza LR− de ausencia de fiebre en NAC (anciano afebril).",
  },
  {
    key: "obesity_bmi_ge_30",
    label: "Obesidad (IMC ≥30)",
    statEffect: "Recalibra SSLR de NT-proBNP <300 en IC-FEr (evita falso descarte).",
  },
  {
    key: "ckd_gfr_lt_30",
    label: "ERC avanzada (TFG <30)",
    statEffect: "Modula interpretación de NT-proBNP y seguridad terapéutica.",
  },
  {
    key: "prior_antimicrobial_or_antifungal",
    label: "Antimicrobiano / antifúngico previo",
    statEffect: "Atenúa sensibilidad de pruebas microbiológicas / galactomanano.",
  },
  {
    key: "atrial_fibrillation",
    label: "Fibrilación auricular crónica",
    statEffect: "Contexto hemodinámico de péptidos natriuréticos y riesgo tromboembólico.",
  },
  {
    key: "pregnancy",
    label: "Embarazo",
    statEffect: "Restringe fármacos teratogénicos y ajusta decisiones diagnósticas.",
  },
];

const SIMULATED_BASELINE_DRUGS = {
  meropenem: {
    label: "Meropenem 3g/d IV",
    order: {
      drug_id: "meropenem",
      daily_dose_mg: 3000,
      route: "iv",
      infusion_mode: "extended",
      therapy_status: "days_known",
      days_on_therapy: 3,
      loading_dose_given: false,
      indication: "Sepsis nosocomial",
      indication_criticality: 9,
      relapse_daily_hazard: 0.08,
    },
  },
  ibuprofen: {
    label: "Ibuprofeno 1800mg/d VO",
    order: {
      drug_id: "ibuprofen",
      daily_dose_mg: 1800,
      route: "oral",
      infusion_mode: "bolus",
      therapy_status: "new_start",
      days_on_therapy: 2,
      loading_dose_given: false,
      indication: "Lumbalgia aguda",
      indication_criticality: 3,
      relapse_daily_hazard: 0.01,
    },
  },
  amiodarone: {
    label: "Amiodarona 400mg/d VO",
    order: {
      drug_id: "amiodarone",
      daily_dose_mg: 400,
      route: "oral",
      infusion_mode: "bolus",
      therapy_status: "chronic",
      days_on_therapy: 90,
      loading_dose_given: true,
      indication: "Fibrilación auricular",
      indication_criticality: 7,
      relapse_daily_hazard: 0.04,
    },
  },
  simvastatin: {
    label: "Simvastatina 40mg/d VO",
    order: {
      drug_id: "simvastatin",
      daily_dose_mg: 40,
      route: "oral",
      infusion_mode: "bolus",
      therapy_status: "chronic",
      days_on_therapy: 180,
      loading_dose_given: false,
      indication: "Dislipidemia",
      indication_criticality: 4,
      relapse_daily_hazard: 0.01,
    },
  },
};

const EXPLORER_PRESETS = [
  {
    id: "mixed_dyspnea",
    label: "Disnea mixta (Guardia)",
    setting: "emergency",
    chiefComplaintId: "cc_dyspnea_respiratory",
    step: "objective",
    findings: {
      concept_hypoxemia: "present",
      focal_crackles_or_consolidation: "present",
      orthopnea: "present",
      elevated_jvp_hepatojugular: "present",
    },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent" },
    criteria: {},
  },
  {
    id: "mdd_phq9",
    label: "Depresión + PHQ-9 = 14",
    setting: "outpatient",
    chiefComplaintId: "cc_mood_suicidal",
    step: "tests",
    findings: { depressed_mood_2w: "present", suicidal_ideation_or_plan: "present" },
    tests: { phq9_screen: 14 },
    modifiers: { host_immune_status: "immunocompetent" },
    criteria: {},
  },
  {
    id: "cse_stat",
    label: "Convulsión ≥5 min (Guardia)",
    setting: "emergency",
    chiefComplaintId: "cc_seizure_altered_mental",
    step: "objective",
    findings: { continuous_gtc_ge_5min: "present" },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent" },
    criteria: {},
  },
  {
    id: "ipa_ward",
    label: "Neutropénico + Fiebre + TCAR+",
    setting: "ward",
    chiefComplaintId: "cc_fever_infection",
    step: "tests",
    findings: { concept_fever_refractory: "present" },
    tests: { hrct_chest: "positive" },
    modifiers: { host_immune_status: "neutropenic_prolonged" },
    criteria: { invasive_pulmonary_aspergillosis: { host_factor_present: "true" } },
  },
];

// Global reactive state
const state = {
  tab: "explorer", // "explorer" | "library"
  // Semiology-First Explorer state
  setting: "emergency",
  chiefComplaintId: "cc_dyspnea_respiratory",
  explorerStep: "antecedents", // "antecedents" | "subjective" | "objective" | "tests"
  conceptSearch: "",
  conceptFindings: {
    concept_hypoxemia: "present",
    focal_crackles_or_consolidation: "present",
    orthopnea: "present",
    elevated_jvp_hepatojugular: "present",
  },
  conceptTests: {},
  numericInputs: {},
  patientModifiers: {
    host_immune_status: "immunocompetent",
    age_ge_75_or_frail: false,
    obesity_bmi_ge_30: false,
    ckd_gfr_lt_30: false,
    prior_antimicrobial_or_antifungal: false,
    atrial_fibrillation: false,
    pregnancy: false,
  },
  perDiseaseCriteria: {},
  // Library state
  librarySearch: "",
  libraryChapter: "all",
  selectedDiseaseId: null,
  diseaseSection: "overview",
  criteriaAnswersByDisease: {},
  selectedScenarioIdx: 0,
  selectedLineIdx: 0,
  patientWeightKg: 70,
  baselineDrugIds: new Set(["meropenem"]),
};

function encodeBase64UrlJson(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function buildConcomitantDeepLink(disease, pkg) {
  const payload = {
    contract_version: pkg.pascal_rx_contract_version,
    source: "pascal-dx",
    disease_id: disease.id,
    icd11_code: disease.taxonomy.icd11.code,
    scenario_id: pkg.scenario_id,
    line_id: pkg.line_id,
    orders: pkg.combined_regimen_orders,
  };
  return `${CONCOMITANT_PASCAL_BASE_URL}#pascal_dx_orders=${encodeBase64UrlJson(payload)}`;
}

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtPct(p) {
  return `${(Number(p) * 100).toFixed(1)}%`;
}

function fmtIntervalPct(iv) {
  return `${fmtPct(iv.low)}–${fmtPct(iv.high)}`;
}

function fmtIntervalLr(iv) {
  if (!iv) return "—";
  return `${Number(iv.low).toFixed(2)}–${Number(iv.high).toFixed(2)}`;
}

function fmtClu(v) {
  const num = Number(v);
  return `${num >= 0 ? "+" : ""}${num.toFixed(2)} CLU`;
}

function switchTab(nextTab) {
  state.tab = nextTab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === nextTab);
  });
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openDiseaseSheet(diseaseId, section = "overview") {
  state.selectedDiseaseId = diseaseId;
  state.diseaseSection = section;
  state.selectedScenarioIdx = 0;
  state.selectedLineIdx = 0;
  switchTab("library");
}

function isConceptInChiefComplaint(concept, ccObj) {
  if (!ccObj || !ccObj.focus_disease_ids || ccObj.focus_disease_ids.length === 0) return false;
  const focusSet = new Set(ccObj.focus_disease_ids);
  return Object.keys(concept.disease_targets).some((did) => focusSet.has(did));
}

function renderFindingRow(c, isFocus) {
  const val = state.conceptFindings[c.concept_id] ?? "unknown";
  const isSet = val === "present" || val === "absent";
  const targetsCount = Object.keys(c.disease_targets).length;
  const lrHint =
    c.lr_pos && c.lr_neg
      ? `<div class="small muted mono" style="margin-top:2px;">LR+ ${fmtIntervalLr(c.lr_pos)} · LR− ${fmtIntervalLr(c.lr_neg)}</div>`
      : `<div class="small muted" style="margin-top:2px;">Concepto transversal (${targetsCount} diagnósticos)</div>`;

  return `
    <div class="concept-item ${isSet ? "has-value" : ""}">
      <div class="concept-header">
        <div class="concept-name">
          ${esc(c.label_es)}
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;">
            ${c.is_red_flag ? `<span class="pill pill-red">Bandera roja</span>` : ""}
            ${isFocus ? `<span class="pill pill-teal">Motivo actual</span>` : ""}
            ${targetsCount > 1 ? `<span class="pill pill-blue">${targetsCount} dx</span>` : ""}
          </div>
          ${lrHint}
        </div>
        <div class="tri-toggle">
          <button class="tri-btn ${val === "present" ? "on-pos" : ""}" data-finding="${esc(c.concept_id)}" data-val="present">Sí</button>
          <button class="tri-btn ${val === "absent" ? "on-neg" : ""}" data-finding="${esc(c.concept_id)}" data-val="absent">No</button>
          <button class="tri-btn ${val === "unknown" ? "on-unk" : ""}" data-finding="${esc(c.concept_id)}" data-val="unknown">—</button>
        </div>
      </div>
    </div>
  `;
}

function renderTestControlBlock(c) {
  const val = state.conceptTests[c.concept_id];
  const isSet = val !== undefined && val !== null && val !== "not_done";
  if (c.result_mode === "binary") {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
        <span class="small muted mono">${c.lr_pos ? `LR+ ${fmtIntervalLr(c.lr_pos)} · LR− ${fmtIntervalLr(c.lr_neg)}` : ""}</span>
        <div class="tri-toggle">
          <button class="tri-btn ${val === "positive" ? "on-pos" : ""}" data-test="${esc(c.concept_id)}" data-val="positive">Positivo</button>
          <button class="tri-btn ${val === "negative" ? "on-neg" : ""}" data-test="${esc(c.concept_id)}" data-val="negative">Negativo</button>
          <button class="tri-btn ${!isSet ? "on-unk" : ""}" data-test="${esc(c.concept_id)}" data-val="not_done">—</button>
        </div>
      </div>
    `;
  }

  const rawNum = state.numericInputs[c.concept_id] ?? (typeof val === "number" ? String(val) : "");
  return `
    <div style="margin-top:7px;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        <input
          type="number"
          step="any"
          class="num-input"
          style="max-width:155px;padding:6px 9px;font-size:0.82rem;"
          placeholder="Valor numérico..."
          value="${esc(rawNum)}"
          data-num-test="${esc(c.concept_id)}"
        />
        <span class="pill pill-blue">SSLR multi-estrato</span>
        ${isSet ? `<button class="btn btn-sm" data-test="${esc(c.concept_id)}" data-val="not_done">Limpiar</button>` : ""}
      </div>
      <div class="stratum-row">
        ${c.strata
          .map(
            (st) =>
              `<button class="stratum-btn ${val === st.stratum_id ? "active" : ""}" data-test="${esc(c.concept_id)}" data-val="${esc(st.stratum_id)}">${esc(st.label)}</button>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderCredalBar(hyp) {
  const b = hyp.pascal_badge;
  const lo = Math.max(0, Math.min(100, b.probability_interval_pct.low));
  const hi = Math.max(lo, Math.min(100, b.probability_interval_pct.high));
  const width = Math.max(1.5, hi - lo);
  const cuts = b.threshold_markers_pct;
  const tTest = cuts.test;
  const tEmp = cuts.emp;
  const tConf = cuts.conf;

  const markers = [
    `<span class="cut-marker" style="left:${tTest}%;background:#0F766E;" title="Corte T_test (${tTest}%)"></span>`,
    tEmp !== null
      ? `<span class="cut-marker" style="left:${tEmp}%;background:#DC2626;" title="Corte T_emp (${tEmp}%)"></span>`
      : "",
    `<span class="cut-marker" style="left:${tConf}%;background:#1D4ED8;" title="Corte T_conf (${tConf}%)"></span>`,
  ].join("");

  return `
    <div class="credal-wrap">
      <div class="credal-labels">
        <span>Posterior credal: <strong>${lo.toFixed(1)}% – ${hi.toFixed(1)}%</strong></span>
        <span>EVPI: ${hyp.evpi_clu.toFixed(2)} CLU</span>
      </div>
      <div class="credal-track">
        <div class="credal-interval" style="left:${lo}%;width:${width}%;background:${b.color_hex};"></div>
        ${markers}
      </div>
      <div class="cut-legend">
        <span><strong style="color:#0F766E;">|</strong> T<sub>test</sub>: ${tTest.toFixed(1)}%</span>
        ${tEmp !== null ? `<span><strong style="color:#DC2626;">|</strong> T<sub>emp</sub>: ${tEmp.toFixed(1)}%</span>` : `<span class="muted">T<sub>emp</sub>: inactivo</span>`}
        <span><strong style="color:#1D4ED8;">|</strong> T<sub>conf</sub>: ${tConf.toFixed(1)}%</span>
      </div>
    </div>
  `;
}

function renderHypothesisCard(hyp, idx, isCompact = false) {
  const b = hyp.pascal_badge;
  const ebl = hyp.evidence_by_layer;
  const dObj = CUBE.diseases[hyp.disease_id];
  const fLayerById = new Map(
    (dObj?.signs_and_symptoms ?? []).map((f) => [
      f.id,
      f.kind === "symptom"
        ? "Subjetiva"
        : f.kind === "vital_sign"
          ? "Vitales"
          : "Ex. Físico",
    ]),
  );

  const urgentTag = b.is_urgent_confirmed ? `<span class="pill pill-red">URGENTE · ACTUAR YA</span>` : "";
  const rfTag =
    b.active_red_flags.length > 0 ? `<span class="pill pill-red">Bandera roja (${b.active_red_flags.length})</span>` : "";
  const defTag =
    b.missing_definitional_items.length > 0
      ? `<span class="pill pill-amber">Falta criterio definitorio: ${esc(b.missing_definitional_items.join(", "))}</span>`
      : "";

  const hasTests = ebl.diagnostic_test > 0;
  const trajectoryHtml = `
    <div class="trajectory-bar">
      <div class="traj-node">
        <span class="muted" style="font-size:0.67rem;font-weight:700;">1. PRE-TEST (Terreno)</span>
        <strong class="mono">${fmtIntervalPct(hyp.pretest_probability)}</strong>
      </div>
      <span class="traj-arrow">→</span>
      <div class="traj-node ${!hasTests ? "highlight" : ""}">
        <span class="muted" style="font-size:0.67rem;font-weight:700;">2. SOLO SEMIOLOGÍA</span>
        <strong class="mono">${fmtIntervalPct(hyp.after_semiology_probability)}</strong>
        <span class="muted" style="font-size:0.66rem;">ΔlogBF ${hyp.semiology_log_bayes_factor >= 0 ? "+" : ""}${hyp.semiology_log_bayes_factor.toFixed(2)}</span>
      </div>
      ${
        hasTests
          ? `<span class="traj-arrow">→</span>
             <div class="traj-node highlight">
               <span style="font-size:0.67rem;font-weight:700;color:#0f766e;">3. + TESTS (${ebl.diagnostic_test})</span>
               <strong class="mono">${fmtIntervalPct(hyp.posterior_probability)}</strong>
               <span class="muted" style="font-size:0.66rem;">ΔlogBF total ${hyp.log_bayes_factor >= 0 ? "+" : ""}${hyp.log_bayes_factor.toFixed(2)}</span>
             </div>`
          : ""
      }
    </div>
  `;

  const layerChips = `
    <div class="chip-row" style="margin-bottom:6px;">
      ${ebl.antecedents_overrides > 0 ? `<span class="pill pill-teal">Antec/Override: ${ebl.antecedents_overrides}</span>` : ""}
      ${ebl.subjective_anamnesis > 0 ? `<span class="pill pill-blue">Subjetiva: ${ebl.subjective_anamnesis}</span>` : ""}
      ${ebl.objective_vitals > 0 ? `<span class="pill pill-amber">Vitales: ${ebl.objective_vitals}</span>` : ""}
      ${ebl.objective_physical_exam > 0 ? `<span class="pill pill-amber">Ex. Físico: ${ebl.objective_physical_exam}</span>` : ""}
      ${ebl.diagnostic_test > 0 ? `<span class="pill pill-teal">Tests: ${ebl.diagnostic_test}</span>` : ""}
    </div>
  `;

  const evidenceRows = hyp.applied_evidence
    .map((ev) => {
      const layerTxt = ev.source_kind === "test" ? "Test" : fLayerById.get(ev.id) ?? "Signo";
      return `
      <tr>
        <td><span class="pill pill-slate">${esc(layerTxt)}</span></td>
        <td><code>${esc(ev.id)}</code> (${esc(ev.state)})</td>
        <td>${esc(ev.independence_group)}</td>
        <td class="mono">${fmtIntervalLr(ev.lr_used)}</td>
        <td class="mono">${ev.weight_euler.toFixed(2)}</td>
      </tr>`;
    })
    .join("");

  const subsumedNote =
    hyp.subsumed_evidence.length > 0
      ? `<p class="small muted" style="margin:6px 0 0;">Subsumidos sin doble conteo: ${hyp.subsumed_evidence
          .map((s) => `<code>${esc(s.id)}</code> ← <code>${esc(s.subsumed_by)}</code>`)
          .join(", ")}</p>`
      : "";

  const overrideNote =
    hyp.applied_spectrum_overrides.length > 0
      ? `<p class="small" style="margin:6px 0 0;color:#0f766e;"><strong>Overrides por antecedentes:</strong> ${hyp.applied_spectrum_overrides
          .map((o) => `<code>${esc(o)}</code>`)
          .join(", ")}</p>`
      : "";

  const defGateActions =
    b.missing_definitional_items.length > 0
      ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <span class="small muted"><strong>Confirmar criterio definitorio:</strong></span>
          ${b.missing_definitional_items
            .map(
              (itemId) => `
            <button class="btn btn-sm" data-def-disease="${esc(hyp.disease_id)}" data-def-item="${esc(itemId)}" data-def-val="true">✓ ${esc(itemId)} = Sí</button>
            <button class="btn btn-sm" data-def-disease="${esc(hyp.disease_id)}" data-def-item="${esc(itemId)}" data-def-val="false">✗ ${esc(itemId)} = No</button>
          `,
            )
            .join("")}
        </div>`
      : "";

  return `
    <article class="hyp-card" style="border-color:${b.color_hex}44;">
      <div class="hyp-top">
        <div>${renderPascalMascotSvg(b.bandana_color, isCompact ? 46 : 58, b.is_urgent_confirmed)}</div>
        <div class="hyp-head-info">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:3px;">
            ${idx !== null ? `<span class="pill pill-slate">#${idx + 1}</span>` : ""}
            <span class="pill pill-teal mono">${esc(hyp.icd11_code)}</span>
            ${urgentTag}
            ${rfTag}
          </div>
          <h3 class="hyp-name">${esc(hyp.name_es)}</h3>
          <div class="hyp-badge-title" style="color:${b.color_hex};">${esc(b.title_es)} · <span style="font-weight:600;color:var(--text-muted);">${esc(b.subtitle_es)}</span></div>
        </div>
      </div>

      <div class="hyp-summary" style="background:${b.bg_tint_hex};border:1px solid ${b.color_hex}33;">
        ${esc(b.action_summary_es)}
      </div>

      ${layerChips}
      ${trajectoryHtml}
      ${defTag ? `<div style="margin-bottom:6px;">${defTag}</div>` : ""}
      ${defGateActions}
      ${renderCredalBar(hyp)}

      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
        <button class="btn btn-sm btn-primary" data-open-disease="${esc(hyp.disease_id)}" data-open-section="overview">Abrir Ficha Clínica</button>
        <button class="btn btn-sm" data-open-disease="${esc(hyp.disease_id)}" data-open-section="treatment">Tratamientos → Concomitant</button>
        <button class="btn btn-sm" data-open-disease="${esc(hyp.disease_id)}" data-open-section="criteria">Criterios</button>
      </div>

      ${
        hyp.applied_evidence.length > 0 || hyp.applied_spectrum_overrides.length > 0
          ? `<details>
              <summary>Trazabilidad matemática H-CCLR por capa (${hyp.applied_evidence.length} evidencia(s) · ${esc(hyp.reason_code)})</summary>
              ${
                hyp.applied_evidence.length > 0
                  ? `<div style="overflow-x:auto;margin-top:8px;">
                      <table class="data-table">
                        <thead><tr><th>Capa</th><th>Dato</th><th>Eje</th><th>LR</th><th>Euler</th></tr></thead>
                        <tbody>${evidenceRows}</tbody>
                      </table>
                    </div>`
                  : ""
              }
              ${subsumedNote}
              ${overrideNote}
            </details>`
          : ""
      }
    </article>
  `;
}

function renderExplorerStepPanel(res) {
  const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === state.chiefComplaintId) ?? null;
  const q = state.conceptSearch.trim().toLowerCase();

  // Step 1: Antecedents + Setting + Chief Complaint
  if (state.explorerStep === "antecedents") {
    const bipolarExcluded = state.perDiseaseCriteria.major_depressive_disorder?.no_prior_mania_or_organic === "false";
    const eortcHost = state.perDiseaseCriteria.invasive_pulmonary_aspergillosis?.host_factor_present === "true";
    const priorLvef = state.perDiseaseCriteria.heart_failure_reduced_ef?.lvef_le_40 === "true";

    return `
      <div>
        <p class="section-label">1A · Contexto asistencial (Pre-test y tasa de deterioro λ)</p>
        <div class="chip-row" style="margin-bottom:14px;">
          ${Object.entries(SETTING_LABELS)
            .map(
              ([k, lbl]) =>
                `<button class="chip ${state.setting === k ? "active" : ""}" data-setting="${k}">${esc(lbl)}</button>`,
            )
            .join("")}
        </div>

        <p class="section-label">1B · Motivo de consulta (enfoca semiología sin visión de túnel)</p>
        <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;">
          ${CHIEF_COMPLAINTS.map(
            (cc) => `
            <button class="cc-card ${state.chiefComplaintId === cc.complaint_id ? "active" : ""}" data-cc="${esc(cc.complaint_id)}">
              <div style="font-weight:800;font-size:0.86rem;color:var(--text);">${esc(cc.label_es)}</div>
              <div class="small muted" style="margin-top:2px;">${esc(cc.subtitle_es)}</div>
            </button>`,
          ).join("")}
        </div>

        <p class="section-label">1C · Antecedentes y terreno del paciente (Spectrum Overrides)</p>
        <div style="margin-bottom:10px;">
          <label class="small" style="display:block;font-weight:700;margin-bottom:4px;">Estado inmunitario del huésped:</label>
          <select id="sel-immune" class="select-input" style="font-size:0.84rem;padding:8px 10px;">
            <option value="immunocompetent" ${state.patientModifiers.host_immune_status === "immunocompetent" ? "selected" : ""}>Inmunocompetente (pre-test API &lt;0.5%)</option>
            <option value="neutropenic_prolonged" ${state.patientModifiers.host_immune_status === "neutropenic_prolonged" ? "selected" : ""}>Neutropenia prolongada / hemato-oncológico</option>
            <option value="non_neutropenic_ic" ${state.patientModifiers.host_immune_status === "non_neutropenic_ic" ? "selected" : ""}>Inmunocomprometido no neutropénico (ajusta GM sérico)</option>
            <option value="icu_viral_ards" ${state.patientModifiers.host_immune_status === "icu_viral_ards" ? "selected" : ""}>UCI / SDRA viral (IAPA / CAPA)</option>
          </select>
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;">
          ${ANTECEDENT_FLAGS.map((af) => {
            const on = Boolean(state.patientModifiers[af.key]);
            return `
            <div class="concept-item ${on ? "has-value" : ""}" style="padding:8px 10px;">
              <div class="concept-header">
                <div>
                  <div class="concept-name">${esc(af.label)}</div>
                  <div class="small muted">${esc(af.statEffect)}</div>
                </div>
                <button class="chip ${on ? "active" : ""}" data-mod-bool="${esc(af.key)}">${on ? "✓ Presente" : "No"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <p class="section-label">1D · Antecedentes definitorios / excluyentes (Capa 0)</p>
        <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
          <div class="concept-item ${bipolarExcluded ? "has-value" : ""}" style="padding:8px 10px;">
            <div class="concept-header">
              <div>
                <div class="concept-name">Antecedente de episodio maníaco / bipolar</div>
                <div class="small muted">Excluye determinísticamente TDM unipolar (DSM-5-TR).</div>
              </div>
              <button class="chip ${bipolarExcluded ? "active" : ""}" data-ant-gate="bipolar">${bipolarExcluded ? "✓ Sí" : "No / Desc."}</button>
            </div>
          </div>
          <div class="concept-item ${eortcHost ? "has-value" : ""}" style="padding:8px 10px;">
            <div class="concept-header">
              <div>
                <div class="concept-name">Factor de huésped EORTC/MSGERC confirmado</div>
                <div class="small muted">Habilita confirmación diagnóstica de API.</div>
              </div>
              <button class="chip ${eortcHost ? "active" : ""}" data-ant-gate="eortc">${eortcHost ? "✓ Sí" : "No / Desc."}</button>
            </div>
          </div>
          <div class="concept-item ${priorLvef ? "has-value" : ""}" style="padding:8px 10px;">
            <div class="concept-header">
              <div>
                <div class="concept-name">Ecocardiograma documentado con FEVI ≤40%</div>
                <div class="small muted">Cumple criterio definitorio para confirmar IC-FEr.</div>
              </div>
              <button class="chip ${priorLvef ? "active" : ""}" data-ant-gate="lvef">${priorLvef ? "✓ Sí" : "No / Desc."}</button>
            </div>
          </div>
        </div>

        <button class="btn btn-primary" style="width:100%;" data-explorer-step="subjective">Continuar → 2. Exploración Subjetiva (Anamnesis)</button>
      </div>
    `;
  }

  // Step 2: Subjective Anamnesis (Symptoms)
  if (state.explorerStep === "subjective") {
    const topSubj = res.recommended_pool_subjective.slice(0, 2);
    const symptoms = CATALOG.filter(
      (c) =>
        c.semiology_layer === "subjective_anamnesis" &&
        c.care_settings.includes(state.setting) &&
        (!q || `${c.label_es} ${c.concept_id}`.toLowerCase().includes(q)),
    ).sort((a, b) => {
      const fa = isConceptInChiefComplaint(a, activeCc) ? 0 : 1;
      const fb = isConceptInChiefComplaint(b, activeCc) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.concept_id.localeCompare(b.concept_id);
    });

    return `
      <div>
        ${
          topSubj.length > 0
            ? `<div class="voi-focus-banner">
                <p class="section-label" style="color:#0f766e;margin-bottom:6px;">Próxima pregunta de anamnesis con mayor ENBS (CLU)</p>
                ${topSubj
                  .map(
                    (f) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:170px;">
                      <div style="font-size:0.83rem;font-weight:700;">${esc(f.label_es)}</div>
                      <span class="voi-enbs">${fmtClu(f.joint_enbs_clu)} · ${f.diseases_informed.map((d) => esc(CUBE.diseases[d]?.taxonomy.icd11.code ?? d)).join(", ")}</span>
                    </div>
                    <div class="tri-toggle">
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="present">+ Sí</button>
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>`
            : ""
        }

        <input id="explorer-search" class="search-input" style="margin-bottom:10px;" type="search" placeholder="Filtrar síntomas de anamnesis..." value="${esc(state.conceptSearch)}" />

        <div class="concept-list">
          ${symptoms.map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc))).join("") || `<p class="small muted">Sin síntomas para este filtro.</p>`}
        </div>

        <button class="btn btn-primary" style="width:100%;margin-top:12px;" data-explorer-step="objective">Continuar → 3. Exploración Objetiva (Vitales y Examen Físico)</button>
      </div>
    `;
  }

  // Step 3: Objective Examination (Vital Signs + Physical Exam Signs)
  if (state.explorerStep === "objective") {
    const topObj = res.recommended_pool_objective.slice(0, 2);
    const sortByFocus = (a, b) => {
      const fa = isConceptInChiefComplaint(a, activeCc) ? 0 : 1;
      const fb = isConceptInChiefComplaint(b, activeCc) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.concept_id.localeCompare(b.concept_id);
    };

    const vitals = CATALOG.filter(
      (c) =>
        c.semiology_layer === "objective_vitals" &&
        c.care_settings.includes(state.setting) &&
        (!q || `${c.label_es} ${c.concept_id}`.toLowerCase().includes(q)),
    ).sort(sortByFocus);

    const physical = CATALOG.filter(
      (c) =>
        c.semiology_layer === "objective_physical_exam" &&
        c.care_settings.includes(state.setting) &&
        (!q || `${c.label_es} ${c.concept_id}`.toLowerCase().includes(q)),
    ).sort(sortByFocus);

    return `
      <div>
        ${
          topObj.length > 0
            ? `<div class="voi-focus-banner">
                <p class="section-label" style="color:#0f766e;margin-bottom:6px;">Próximo signo objetivo a buscar (Máximo ENBS en CLU)</p>
                ${topObj
                  .map(
                    (f) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:170px;">
                      <div style="font-size:0.83rem;font-weight:700;">${esc(f.label_es)}</div>
                      <span class="voi-enbs">${fmtClu(f.joint_enbs_clu)} · ${esc(LAYER_LABELS[f.semiology_layer])}</span>
                    </div>
                    <div class="tri-toggle">
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="present">+ Sí</button>
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>`
            : ""
        }

        <input id="explorer-search" class="search-input" style="margin-bottom:10px;" type="search" placeholder="Filtrar signos vitales o del examen físico..." value="${esc(state.conceptSearch)}" />

        <div class="concept-list">
          <p class="section-label" style="margin:2px 0 4px;">Signos vitales medidos (${vitals.length})</p>
          ${vitals.map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc))).join("")}

          <p class="section-label" style="margin:10px 0 4px;">Examen físico objetivo (${physical.length})</p>
          ${physical.map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc))).join("")}
        </div>

        <button class="btn btn-primary" style="width:100%;margin-top:12px;" data-explorer-step="tests">Continuar → 4. Tests Desplegados por Estadística (ENBS)</button>
      </div>
    `;
  }

  // Step 4: Statistically Deployed Tests (ENBS-Driven Progressive Disclosure)
  const enteredTests = CATALOG.filter(
    (c) =>
      c.kind === "test" &&
      c.care_settings.includes(state.setting) &&
      state.conceptTests[c.concept_id] !== undefined &&
      state.conceptTests[c.concept_id] !== "not_done",
  );

  const recommendedIds = new Set();
  const deployedCardsHtml = res.recommended_pool_tests
    .map((rec, rankIdx) => {
      if (rec.is_bundle) {
        const bundle = BUNDLE_BY_ID.get(rec.concept_id);
        const subControls = bundle
          ? Object.entries(bundle.disease_targets)
              .map(([did, tid]) => {
                const subC = CATALOG_BY_ID.get(tid);
                if (!subC) return "";
                recommendedIds.add(tid);
                return `
                  <div style="border-top:1px solid var(--border);padding-top:7px;margin-top:7px;">
                    <div class="small" style="font-weight:700;">${esc(subC.label_es)} <span class="pill pill-slate mono">${esc(CUBE.diseases[did]?.taxonomy.icd11.code ?? did)}</span></div>
                    ${renderTestControlBlock(subC)}
                  </div>`;
              })
              .join("")
          : "";

        return `
          <div class="enbs-test-card bundle-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;flex-wrap:wrap;">
              <div>
                <span class="pill pill-blue">#${rankIdx + 1} · Estudio Conjunto</span>
                <span class="pill pill-teal">${fmtClu(rec.joint_enbs_clu)}</span>
                <span class="pill pill-slate">${rec.turnaround_hours} h</span>
              </div>
            </div>
            <div style="font-weight:800;font-size:0.9rem;margin-top:6px;">${esc(rec.label_es)}</div>
            <div class="small muted">Informa simultáneamente: ${rec.diseases_informed.map((d) => esc(CUBE.diseases[d]?.name_es ?? d)).join(" + ")} (una sola carga procedural).</div>
            ${subControls}
          </div>
        `;
      }

      const c = CATALOG_BY_ID.get(rec.concept_id);
      if (!c) return "";
      recommendedIds.add(c.concept_id);
      const isTop = rankIdx === 0 && rec.is_actionable;
      return `
        <div class="enbs-test-card ${isTop ? "top-rec" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <div class="chip-row">
              <span class="pill ${rec.is_actionable ? "pill-teal" : "pill-slate"}">#${rankIdx + 1} · ${fmtClu(rec.joint_enbs_clu)}</span>
              <span class="pill pill-slate">${rec.turnaround_hours} h · ${esc(rec.invasiveness)}</span>
            </div>
            <span class="small mono muted">${rec.diseases_informed.map((d) => esc(CUBE.diseases[d]?.taxonomy.icd11.code ?? d)).join(", ")}</span>
          </div>
          <div style="font-weight:800;font-size:0.87rem;margin-top:6px;">${esc(c.label_es)}</div>
          <div class="small muted">EVSI: ${rec.joint_evsi_clu.toFixed(2)} CLU · Carga/demora: ${rec.shared_burden_clu.toFixed(2)} CLU ${rec.is_actionable ? "· Accionable" : "· Baja ganancia actual"}</div>
          ${renderTestControlBlock(c)}
        </div>
      `;
    })
    .join("");

  const otherTests = CATALOG.filter(
    (c) =>
      c.kind === "test" &&
      c.care_settings.includes(state.setting) &&
      !recommendedIds.has(c.concept_id) &&
      state.conceptTests[c.concept_id] === undefined,
  );

  return `
    <div>
      ${
        enteredTests.length > 0
          ? `<div style="margin-bottom:12px;">
              <p class="section-label" style="color:#0f766e;">Tests cargados en este paciente (${enteredTests.length})</p>
              ${enteredTests
                .map(
                  (c) => `
                <div class="concept-item has-value" style="margin-bottom:7px;">
                  <div class="concept-name">${esc(c.label_es)}</div>
                  ${renderTestControlBlock(c)}
                </div>`,
                )
                .join("")}
            </div>`
          : ""
      }

      <p class="section-label">Tests desplegados según tu semiología actual (ordenados por ENBS Bellman 1–2 pasos)</p>
      <div class="concept-list" style="max-height:560px;">
        ${deployedCardsHtml || `<p class="small muted">No hay estudios pendientes con ganancia informativa para las hipótesis activas.</p>`}
      </div>

      ${
        otherTests.length > 0
          ? `<details style="margin-top:10px;">
              <summary>Otros estudios disponibles en ${esc(SETTING_LABELS[state.setting])} (${otherTests.length})</summary>
              <div style="margin-top:8px;display:flex;flex-direction:column;gap:8px;">
                ${otherTests
                  .map(
                    (c) => `
                  <div class="concept-item">
                    <div class="concept-name">${esc(c.label_es)}</div>
                    ${renderTestControlBlock(c)}
                  </div>`,
                  )
                  .join("")}
              </div>
            </details>`
          : ""
      }
    </div>
  `;
}

function renderExplorerView() {
  const t0 = performance.now();
  const res = evaluateExplorerPool(CUBE, state.setting, {
    conceptFindings: state.conceptFindings,
    conceptTests: state.conceptTests,
    patientModifiers: state.patientModifiers,
    perDiseaseCriteria: state.perDiseaseCriteria,
    chiefComplaintId: state.chiefComplaintId,
  });
  const elapsedMs = (performance.now() - t0).toFixed(2);
  const cov = res.semiology_coverage;
  const objTotal = cov.objective_vitals_count + cov.objective_physical_count;
  const totalEntered = cov.subjective_count + objTotal + cov.tests_count;
  const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === res.chief_complaint_id);

  // STAT lane banner
  const statBanner =
    res.mandatory_stat_actions.length > 0
      ? `<div class="alert-box alert-stat">
          <strong>⚡ Carril STAT (Acciones obligatorias minuto 0 / seguridad basal):</strong>
          <ul style="margin:6px 0 0 18px;padding:0;">
            ${res.mandatory_stat_actions
              .map((sa) => `<li><strong>${esc(sa.name)}</strong> (${sa.turnaround_hours} h): ${esc(sa.reason_es)}</li>`)
              .join("")}
          </ul>
        </div>`
      : "";

  // Coexistence banner
  const coexistBanner =
    res.coexistence_alerts.length > 0
      ? res.coexistence_alerts
          .map(
            (al) => `
          <div class="alert-box alert-coexist">
            <strong>⚠ Posible coexistencia simultánea (${al.diseases.map((d) => esc(CUBE.diseases[d]?.name_es ?? d)).join(" + ")}):</strong><br/>
            ${esc(al.clinical_note_es)}
          </div>`,
          )
          .join("")
      : "";

  // Next-step synthesis banner in right column
  const topSubj = res.recommended_pool_subjective[0];
  const topObj = res.recommended_pool_objective[0];
  const topTest = res.recommended_pool_tests[0];

  const nextActionStrip = `
    <section class="card" style="margin-bottom:14px;border-color:#99f6e4;background:#fcfffe;">
      <div class="card-title">
        <span>Guía estadística en tiempo real (Máximo ENBS en CLU)</span>
        <span class="pill pill-teal">Incertidumbre EVPI: ${res.total_active_evpi_clu.toFixed(2)} CLU</span>
      </div>
      <div class="kv-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">PREGUNTAR (SUBJETIVA)</div>
          ${
            topSubj
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topSubj.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topSubj.joint_enbs_clu)}</span>
                   <div class="tri-toggle">
                     <button class="tri-btn" data-finding="${esc(topSubj.concept_id)}" data-val="present">+Sí</button>
                     <button class="tri-btn" data-finding="${esc(topSubj.concept_id)}" data-val="absent">−No</button>
                   </div>
                 </div>`
              : `<div class="small muted">Anamnesis cubierta</div>`
          }
        </div>
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">EXAMINAR (OBJETIVA)</div>
          ${
            topObj
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topObj.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topObj.joint_enbs_clu)}</span>
                   <div class="tri-toggle">
                     <button class="tri-btn" data-finding="${esc(topObj.concept_id)}" data-val="present">+Sí</button>
                     <button class="tri-btn" data-finding="${esc(topObj.concept_id)}" data-val="absent">−No</button>
                   </div>
                 </div>`
              : `<div class="small muted">Examen físico cubierto</div>`
          }
        </div>
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">ESTUDIO ÓPTIMO (TESTS)</div>
          ${
            topTest
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topTest.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topTest.joint_enbs_clu)} · ${topTest.turnaround_hours}h</span>
                   <button class="btn btn-sm" data-explorer-step="tests">Cargar →</button>
                 </div>`
              : `<div class="small muted">Sin estudios pendientes</div>`
          }
        </div>
      </div>
    </section>
  `;

  return `
    <section class="card" style="margin-bottom:14px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <p class="section-label" style="margin-bottom:3px;">Modo Explorador Semiológico · Pool Completo PASCAL-Dx v2.0</p>
          <div class="small muted">
            <strong>${esc(SETTING_LABELS[state.setting])}</strong> · Motivo: <strong>${esc(activeCc?.label_es ?? "Exploración abierta")}</strong>
          </div>
        </div>
        <div class="chip-row">
          ${EXPLORER_PRESETS.map((p) => `<button class="chip chip-preset" data-preset="${esc(p.id)}">${esc(p.label)}</button>`).join("")}
          <button class="chip" id="btn-clear-explorer">Reiniciar (${totalEntered})</button>
        </div>
      </div>
    </section>

    <div class="explorer-grid">
      <!-- Left Column: Semiology-First Propedeutic Flow -->
      <section class="card">
        <div class="semio-steps" role="tablist" aria-label="Pasos de la Historia Clínica Semiológica">
          <button class="semio-step-btn ${state.explorerStep === "antecedents" ? "active" : ""}" data-explorer-step="antecedents">
            <span>1. Antec. y Motivo</span>
            <span class="step-cnt">${cov.active_antecedents_count} terreno</span>
          </button>
          <button class="semio-step-btn ${state.explorerStep === "subjective" ? "active" : ""}" data-explorer-step="subjective">
            <span>2. Subjetiva</span>
            <span class="step-cnt">${cov.subjective_count} síntoma(s)</span>
          </button>
          <button class="semio-step-btn ${state.explorerStep === "objective" ? "active" : ""}" data-explorer-step="objective">
            <span>3. Objetiva</span>
            <span class="step-cnt">${objTotal} signo(s)</span>
          </button>
          <button class="semio-step-btn ${state.explorerStep === "tests" ? "active" : ""}" data-explorer-step="tests">
            <span>4. Tests (ENBS)</span>
            <span class="step-cnt">${cov.tests_count} cargado(s)</span>
          </button>
        </div>

        ${renderExplorerStepPanel(res)}
      </section>

      <!-- Right Column: Live Statistical Reasoning Output -->
      <div>
        ${statBanner}
        ${coexistBanner}
        ${nextActionStrip}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <p class="section-label" style="margin:0;">
            Diagnósticos posibles del pool (${res.active_hypotheses.length} activos de ${res.evaluated_pool_size} · ${elapsedMs} ms)
          </p>
          <span class="small mono muted">SHA-256: ${esc(res.audit_envelope.output_sha256_prefix)}</span>
        </div>

        ${
          res.active_hypotheses.length === 0
            ? `<div class="alert-box alert-info">
                <strong>Zero-Evidence Guardrail activo (0 signos/tests ingresados):</strong>
                Definí antecedentes y motivo de consulta, y luego cargá hallazgos en <strong>2. Subjetiva</strong> o <strong>3. Objetiva</strong> para ver la trayectoria <em>Pre-test → Semiología → +Tests</em> sobre todo el pool.
              </div>`
            : res.active_hypotheses.map((h, i) => renderHypothesisCard(h, i, false)).join("")
        }

        ${
          res.ruled_out_hypotheses.length > 0
            ? `<details open>
                <summary>Descartados por la evidencia ingresada (${res.ruled_out_hypotheses.length})</summary>
                <div style="margin-top:10px;">
                  ${res.ruled_out_hypotheses.map((h) => renderHypothesisCard(h, null, true)).join("")}
                </div>
              </details>`
            : ""
        }

        ${
          res.background_hypotheses.length > 0
            ? `<details>
                <summary>Resto del pool en ${esc(SETTING_LABELS[state.setting])} sin evidencia ingresada (${res.background_hypotheses.length})</summary>
                <div style="margin-top:10px;">
                  ${res.background_hypotheses
                    .map(
                      (h) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 4px;border-bottom:1px solid var(--border);gap:8px;flex-wrap:wrap;">
                      <div>
                        <span class="pill pill-slate mono">${esc(h.icd11_code)}</span>
                        <strong style="margin-left:6px;font-size:0.86rem;">${esc(h.name_es)}</strong>
                        <span class="small muted" style="margin-left:6px;">Pre-test ${fmtIntervalPct(h.pretest_probability)}</span>
                      </div>
                      <button class="btn btn-sm" data-open-disease="${esc(h.disease_id)}" data-open-section="overview">Ver Ficha</button>
                    </div>`,
                    )
                    .join("")}
                </div>
              </details>`
            : ""
        }
      </div>
    </div>
  `;
}

function renderDiseaseDetail(disease) {
  const mat = auditDiseaseMaturityV2(disease, GMAP, null, true);
  const ov = disease.clinical_overview;
  const evo = disease.evolution;
  const sec = state.diseaseSection;

  let bodyHtml = "";

  if (sec === "overview") {
    bodyHtml = `
      <div class="card">
        <p class="section-label">Descripción clínica breve (Nivel Pascal Clínico)</p>
        <p style="margin:0 0 12px;line-height:1.55;font-size:0.93rem;">${esc(ov.resumen_clinico)}</p>
        <div class="kv-grid">
          <div class="kv-box">
            <p class="section-label">Epidemiología clave</p>
            ${esc(ov.epidemiologia_clave)}
          </div>
          <div class="kv-box">
            <p class="section-label">Fisiopatología esencial</p>
            ${esc(ov.fisiopatologia_esencial)}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="kv-grid">
          <div class="kv-box">
            <p class="section-label">Factores de riesgo</p>
            <ul style="margin:0;padding-left:18px;">${ov.factores_de_riesgo.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
          <div class="kv-box">
            <p class="section-label">Perlas clínicas</p>
            <ul style="margin:0;padding-left:18px;">${ov.perlas_clinicas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
          <div class="kv-box" style="background:#fffbeb;border-color:#fde68a;">
            <p class="section-label" style="color:#b45309;">Trampas diagnósticas</p>
            <ul style="margin:0;padding-left:18px;">${ov.trampas_diagnosticas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>

      <div class="card">
        <p class="section-label">Diagnósticos diferenciales clave</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ov.diagnosticos_diferenciales
            .map((df) => {
              const inCube = df.disease_id && CUBE.diseases[df.disease_id];
              return `
              <div class="kv-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <span class="pill pill-slate mono">${esc(df.icd11_code || "CIE-11")}</span>
                  <strong style="margin-left:6px;">${esc(df.name_es)}</strong>
                  <div class="small muted" style="margin-top:4px;">${esc(df.distinguishing_clue)}</div>
                </div>
                ${inCube ? `<button class="btn btn-sm" data-open-disease="${esc(df.disease_id)}" data-open-section="overview">Abrir ficha</button>` : ""}
              </div>`;
            })
            .join("")}
        </div>
      </div>
    `;
  } else if (sec === "findings") {
    bodyHtml = `
      <div class="card" style="overflow-x:auto;">
        <p class="section-label">Semiología cuantitativa (${disease.signs_and_symptoms.length} signos y síntomas)</p>
        <table class="data-table">
          <thead>
            <tr><th>Tipo / Signo o Síntoma</th><th>Fase / Frecuencia</th><th>LR+ (credal)</th><th>LR− (credal)</th><th>Grado / Perla</th></tr>
          </thead>
          <tbody>
            ${disease.signs_and_symptoms
              .map((f) => {
                const kindLabel =
                  f.kind === "symptom" ? "Subjetiva" : f.kind === "vital_sign" ? "Vitales" : "Ex. Físico";
                return `
              <tr>
                <td>
                  <span class="pill pill-blue" style="margin-bottom:4px;">${kindLabel}</span><br/>
                  <strong>${esc(f.name)}</strong>
                  ${f.is_red_flag ? `<div><span class="pill pill-red" style="margin-top:4px;">Bandera roja</span></div>` : ""}
                </td>
                <td>${esc(f.phase)}<br/><span class="muted">${esc(f.frequency)}</span></td>
                <td class="mono">${fmtIntervalLr(f.lr_pos)}</td>
                <td class="mono">${fmtIntervalLr(f.lr_neg)}</td>
                <td>
                  <span class="pill pill-slate">GRADE ${esc(f.evidence_grade)}</span>
                  <div class="small muted" style="margin-top:4px;">${esc(f.clinical_pearl || "")}</div>
                </td>
              </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } else if (sec === "tests") {
    bodyHtml = `
      ${disease.hypothesis_validation_tests
        .map(
          (t) => `
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:0.96rem;">${esc(t.name)}</h3>
          <div class="chip-row">
            <span class="pill pill-teal">${esc(t.role)}</span>
            <span class="pill pill-slate">${t.turnaround_hours} h</span>
            <span class="pill pill-slate">${esc(t.invasiveness)}</span>
            <span class="pill pill-blue">GRADE ${esc(t.evidence_grade)} · ${esc(t.evidence_origin)}</span>
          </div>
          <p class="small" style="margin:10px 0 8px;"><strong>Hallazgo esperado:</strong> ${esc(t.expected_findings)}</p>
          <div class="kv-grid">
            <div class="kv-box">
              <strong>LR+:</strong> <span class="mono">${fmtIntervalLr(t.lr_pos)}</span><br/>
              <strong>LR−:</strong> <span class="mono">${fmtIntervalLr(t.lr_neg)}</span>
            </div>
            <div class="kv-box">
              <strong>Sensibilidad:</strong> ${t.sensitivity ? `${fmtPct(t.sensitivity.low)}–${fmtPct(t.sensitivity.high)}` : "N/A (seguridad basal)"}<br/>
              <strong>Especificidad:</strong> ${t.specificity ? `${fmtPct(t.specificity.low)}–${fmtPct(t.specificity.high)}` : "N/A"}
            </div>
          </div>
          ${
            t.strata && t.strata.length > 0
              ? `<div style="overflow-x:auto;margin-top:10px;">
                  <table class="data-table">
                    <thead><tr><th>Estrato SSLR</th><th>SSLR credal</th><th>P(est|D+)</th><th>P(est|D−)</th></tr></thead>
                    <tbody>
                      ${t.strata
                        .map(
                          (st) => `
                        <tr>
                          <td><strong>${esc(st.label)}</strong></td>
                          <td class="mono">${fmtIntervalLr(st.sslr)}</td>
                          <td class="mono">${fmtPct(st.p_given_disease)}</td>
                          <td class="mono">${fmtPct(st.p_given_no_disease)}</td>
                        </tr>`,
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>`
              : ""
          }
          ${t.limitations_and_pitfalls ? `<p class="small muted" style="margin:8px 0 0;"><strong>Limitaciones:</strong> ${esc(t.limitations_and_pitfalls)}</p>` : ""}
          ${t.source_ref ? `<p class="small muted" style="margin:4px 0 0;"><strong>Fuente:</strong> ${esc(t.source_ref)}</p>` : ""}
        </div>`,
        )
        .join("")}
    `;
  } else if (sec === "criteria") {
    const crits = disease.diagnostic_criteria ?? [];
    bodyHtml = crits
      .map((c) => {
        const key = `${disease.id}:${c.id}`;
        const ansMap = state.criteriaAnswersByDisease[key] ?? {};
        const ev = evaluateDiagnosticCriteria(disease, c.id, ansMap);
        const statusClass =
          ev.status === "DETERMINATE"
            ? "pill-teal"
            : ev.status === "INDETERMINATE_MISSING_ITEMS"
              ? "pill-amber"
              : "pill-slate";
        return `
          <div class="card">
            <div class="card-title">
              <span>${esc(c.name)}</span>
              <span class="pill ${statusClass}">${esc(ev.status)}</span>
            </div>
            <p class="small muted" style="margin:0 0 10px;">${esc(c.summary)}</p>
            <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
              ${c.items
                .map((it) => {
                  const v = ansMap[it.id] ?? "unknown";
                  return `
                  <div class="concept-item ${v !== "unknown" ? "has-value" : ""}">
                    <div class="concept-header">
                      <div class="concept-name">
                        ${esc(it.label)}
                        ${it.points !== undefined ? `<span class="pill pill-slate" style="margin-left:5px;">+${it.points} pt</span>` : ""}
                      </div>
                      <div class="tri-toggle">
                        <button class="tri-btn ${v === "true" ? "on-pos" : ""}" data-crit-key="${esc(key)}" data-crit-item="${esc(it.id)}" data-crit-val="true">Sí</button>
                        <button class="tri-btn ${v === "false" ? "on-neg" : ""}" data-crit-key="${esc(key)}" data-crit-item="${esc(it.id)}" data-crit-val="false">No</button>
                        <button class="tri-btn ${v === "unknown" ? "on-unk" : ""}" data-crit-key="${esc(key)}" data-crit-item="${esc(it.id)}" data-crit-val="unknown">Desc.</button>
                      </div>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>
            <div class="kv-box" style="background:#f0fdfa;border-color:#99f6e4;">
              ${ev.score_interval ? `<div><strong>Puntaje (No-Imputación):</strong> <span class="mono">[${ev.score_interval.low}, ${ev.score_interval.high}]</span></div>` : ""}
              <div><strong>Clasificaciones confirmadas:</strong> ${ev.matched_classifications.length ? esc(ev.matched_classifications.join(" · ")) : "Ninguna todavía"}</div>
              <div><strong>Clasificaciones posibles:</strong> ${ev.possible_classifications.length ? esc(ev.possible_classifications.join(" · ")) : "No cumple"}</div>
              ${ev.missing_item_ids.length ? `<div class="small muted" style="margin-top:4px;">Ítems desconocidos: ${ev.missing_item_ids.map((x) => `<code>${esc(x)}</code>`).join(", ")}</div>` : ""}
              ${ev.recommended_actions.length ? `<div style="margin-top:6px;"><strong>Conducta:</strong> ${esc(ev.recommended_actions.join(" | "))}</div>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  } else if (sec === "evolution") {
    bodyHtml = `
      <div class="card">
        <div class="kv-grid">
          <div class="kv-box" style="background:#fef2f2;border-color:#fecaca;">
            <p class="section-label" style="color:#991b1b;">Historia natural sin tratamiento</p>
            ${esc(evo.natural_history_untreated)}
          </div>
          <div class="kv-box" style="background:#f0fdfa;border-color:#99f6e4;">
            <p class="section-label" style="color:#0f766e;">Curso esperado con tratamiento</p>
            ${esc(evo.expected_course_treated)}
          </div>
        </div>
        <div class="kv-box" style="margin-top:10px;">
          <p class="section-label">Pronóstico</p>
          ${esc(evo.prognosis)}
        </div>
      </div>

      <div class="card">
        <p class="section-label">Hitos temporales de respuesta</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${evo.response_milestones
            .map(
              (m) => `
            <div class="kv-box">
              <span class="pill pill-teal">${esc(m.timeframe)}</span>
              <div style="margin-top:6px;"><strong>Esperado:</strong> ${esc(m.expected_markers)}</div>
              <div class="small muted" style="margin-top:4px;"><strong>Si no responde:</strong> ${esc(m.action_if_no_response)}</div>
            </div>`,
            )
            .join("")}
        </div>
      </div>

      <div class="card">
        <p class="section-label">Complicaciones clave</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${evo.complications
            .map(
              (c) => `
            <div class="kv-box">
              <strong>${esc(c.name)}</strong>
              <span class="pill pill-amber" style="margin-left:6px;">${esc(c.timing)} · ${esc(c.severity)}</span>
              <div class="small muted" style="margin-top:4px;">${esc(c.clinical_clue)}</div>
            </div>`,
            )
            .join("")}
        </div>
      </div>
    `;
  } else if (sec === "treatment") {
    const schemes = disease.treatment_schemes ?? [];
    const scIdx = Math.min(state.selectedScenarioIdx, Math.max(0, schemes.length - 1));
    const scenario = schemes[scIdx];
    const lines = scenario?.lines ?? [];
    const lnIdx = Math.min(state.selectedLineIdx, Math.max(0, lines.length - 1));
    const line = lines[lnIdx];

    const baselineOrders = Array.from(state.baselineDrugIds)
      .map((id) => SIMULATED_BASELINE_DRUGS[id]?.order)
      .filter(Boolean);

    const pkg =
      scenario && line
        ? compileTreatmentLineForPascalRx(disease, scenario.scenario_id, line.line_id, {
            baselineOrders,
            patientWeightKg: state.patientWeightKg,
          })
        : null;

    bodyHtml = `
      <div class="card">
        <p class="section-label">Escenario clínico</p>
        <div class="chip-row" style="margin-bottom:12px;">
          ${schemes
            .map((s, i) => `<button class="chip ${i === scIdx ? "active" : ""}" data-scen-idx="${i}">${esc(s.scenario_label)}</button>`)
            .join("")}
        </div>

        <p class="section-label">Líneas terapéuticas</p>
        <div class="chip-row" style="margin-bottom:12px;">
          ${lines
            .map((l, i) => `<button class="chip ${i === lnIdx ? "active" : ""}" data-line-idx="${i}">${esc(l.line_label)}</button>`)
            .join("")}
        </div>

        ${
          line
            ? `
          <div class="kv-box" style="margin-bottom:12px;">
            <div><strong>Criterio de selección:</strong> ${esc(line.selection_criteria)}</div>
            <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
              ${line.guideline_recommendations
                .map((gr) => {
                  const g = GMAP[gr.guideline_id];
                  return `<span class="pill pill-blue">${esc(g ? `${g.organization} ${g.year}` : gr.guideline_id)} · ${esc(gr.strength)} (${esc(gr.evidence_quality)})</span>`;
                })
                .join("")}
            </div>
          </div>

          ${line.regimen_drugs
            .map((dr) => {
              const linked = dr.pascal_concomitant_link.link_status === "linked_verified";
              const pos = dr.posology;
              return `
              <div class="kv-box" style="margin-bottom:10px;background:#ffffff;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <strong style="font-size:0.95rem;">${esc(dr.drug_name_es)}</strong>
                    <span class="small muted">(${esc(dr.drug_class)} · RxCUI ${esc(dr.rxcui)} · ATC ${esc(dr.atc.join(", "))})</span>
                  </div>
                  <span class="pill ${linked ? "pill-teal" : "pill-amber"}">
                    ${linked ? `✓ Enlazado PASCAL-Rx (${esc(dr.pascal_concomitant_link.pascal_rx_drug_id)})` : "Monografía PK pendiente"}
                  </span>
                </div>
                <div style="margin-top:8px;font-size:0.84rem;line-height:1.5;">
                  ${pos.loading_dose ? `<div><strong>Carga:</strong> ${esc(pos.loading_dose)}</div>` : ""}
                  <div><strong>Mantenimiento:</strong> ${esc(pos.maintenance_dose)} (${esc(pos.route.toUpperCase())} · ${esc(pos.frequency_label)})</div>
                  <div><strong>Duración:</strong> ${esc(pos.duration.label)}</div>
                  <div class="small muted" style="margin-top:4px;">
                    <strong>Renal:</strong> ${esc(pos.adjustments.renal)} · <strong>Hepático:</strong> ${esc(pos.adjustments.hepatic)}
                  </div>
                </div>
              </div>`;
            })
            .join("")}
        `
            : ""
        }
      </div>

      ${
        pkg
          ? `
        <div class="card" style="border-color:#99f6e4;">
          <div class="card-title">
            <span>Puente en vivo → Concomitant Pascal (@pascal-rx/core v2.1.0)</span>
            <span class="pill pill-teal">Cobertura PK: ${(pkg.rx_coverage_ratio * 100).toFixed(0)}%</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px;">
            <label class="small"><strong>Peso (kg):</strong>
              <input id="inp-weight-kg" type="number" min="20" max="250" value="${state.patientWeightKg}" class="num-input" style="width:84px;display:inline-block;padding:5px 8px;margin-left:6px;" />
            </label>
            <div class="chip-row">
              <span class="small muted" style="align-self:center;">Fármacos basales:</span>
              ${Object.entries(SIMULATED_BASELINE_DRUGS)
                .map(([id, info]) => `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${id}">${esc(info.label)}</button>`)
                .join("")}
            </div>
          </div>

          ${
            pkg.disease_drug_alerts.length > 0
              ? pkg.disease_drug_alerts
                  .map(
                    (al) => `
                  <div class="alert-box ${al.severity === "CONTRAINDICATED" ? "alert-stat" : "alert-coexist"}">
                    <strong>${esc(al.severity)} · ${esc(al.id)}</strong> (${esc(al.matched_drugs.join(", "))}):<br/>
                    ${esc(al.message)}
                  </div>`,
                  )
                  .join("")
              : `<div class="alert-box alert-info">Sin alertas enfermedad-fármaco para los basales seleccionados.</div>`
          }

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;">
            <a
              href="${esc(buildConcomitantDeepLink(disease, pkg))}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary btn-sm"
              style="text-decoration:none;"
            >Abrir en Concomitant Pascal (drugsconcomitant.com) ↗</a>
            <button
              class="btn btn-sm"
              id="btn-copy-orders"
              data-orders-json="${esc(JSON.stringify(pkg.combined_regimen_orders, null, 2))}"
            >Copiar MedicationOrder[] JSON</button>
          </div>
          <p class="small muted" style="margin:0 0 8px;">El enlace transfiere el esquema por fragmento <code>#</code> en cliente (cero datos clínicos enviados a servidores).</p>

          <details>
            <summary>Ver payload compilado MedicationOrder[] (${pkg.combined_regimen_orders.length} orden(es) · SHA-256 ${esc(pkg.audit_envelope.output_sha256_prefix)})</summary>
            <pre class="code-block" style="margin-top:8px;">${esc(JSON.stringify(pkg.combined_regimen_orders, null, 2))}</pre>
          </details>
        </div>`
          : ""
      }
    `;
  }

  return `
    <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <button class="btn btn-sm" id="btn-back-library">← Volver a la Biblioteca</button>
      <button class="btn btn-sm btn-primary" id="btn-jump-explorer">Evaluar en Modo Explorador →</button>
    </div>

    <section class="card">
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
        <span class="pill pill-teal mono">CIE-11 ${esc(disease.taxonomy.icd11.code)}</span>
        <span class="pill pill-slate">Cap. ${esc(disease.taxonomy.icd11.chapter_code)}</span>
        <span class="pill pill-blue">${esc(PARADIGM_LABELS[disease.diagnostic_paradigm] ?? disease.diagnostic_paradigm)}</span>
        <span class="pill pill-teal">${esc(mat.vector_maturity)} · L4 Verificado</span>
      </div>
      <h2 style="margin:0 0 4px;font-size:1.25rem;">${esc(disease.name_es)}</h2>
      <div class="small muted">${esc(disease.name_en)} · CIE-10: ${esc((disease.taxonomy.cross_maps.icd10 ?? []).join(", "))} · SNOMED: ${esc(disease.taxonomy.cross_maps.snomed_ct || "—")}</div>

      <div class="subtabs">
        ${[
          ["overview", "Descripción y Epidemiología"],
          ["findings", "Signos y Síntomas"],
          ["tests", "Tests Diagnósticos"],
          ["criteria", "Criterios Interactivos"],
          ["evolution", "Evolución"],
          ["treatment", "Tratamientos & Concomitant"],
        ]
          .map(([id, lbl]) => `<button class="subtab ${sec === id ? "active" : ""}" data-disease-sec="${id}">${esc(lbl)}</button>`)
          .join("")}
      </div>
    </section>

    <div style="margin-top:12px;">${bodyHtml}</div>
  `;
}

function renderLibraryView() {
  if (state.selectedDiseaseId && CUBE.diseases[state.selectedDiseaseId]) {
    return renderDiseaseDetail(CUBE.diseases[state.selectedDiseaseId]);
  }

  const results = queryCube(CUBE, {
    chapterCode: state.libraryChapter === "all" ? undefined : state.libraryChapter,
    textQuery: state.librarySearch || undefined,
  });

  return `
    <section class="card">
      <div class="card-title">
        <span>Biblioteca Clínica · Cubo de Enfermedades CIE-11</span>
        <span class="pill pill-teal">${Object.keys(CUBE.diseases).length} pilotos L4 · 26 cap. CIE-11</span>
      </div>
      <p class="small muted" style="margin:0 0 10px;">
        Elegí cualquier enfermedad para consultar síntesis Nivel Pascal Clínico: descripción breve, epidemiología, semiología con LR, tests SSLR, criterios computables, evolución y posología por líneas enlazada a Concomitant Pascal.
      </p>
      <input id="library-search" class="search-input" type="search" placeholder="Buscar enfermedad por nombre, sinónimo, CIE-11 o CIE-10..." value="${esc(state.librarySearch)}" />
      <div class="chip-row" style="margin-top:10px;">
        <button class="chip ${state.libraryChapter === "all" ? "active" : ""}" data-lib-ch="all">Todos los capítulos</button>
        ${CUBE.icd11_chapters_covered
          .map((ch) => `<button class="chip ${state.libraryChapter === ch ? "active" : ""}" data-lib-ch="${esc(ch)}">Cap. ${esc(ch)}</button>`)
          .join("")}
      </div>
    </section>

    <div class="disease-grid">
      ${results
        .map((d) => {
          const mat = auditDiseaseMaturityV2(d, GMAP, null, true);
          return `
          <article class="disease-card" data-open-disease="${esc(d.id)}" data-open-section="overview">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span class="pill pill-teal mono">${esc(d.taxonomy.icd11.code)}</span>
              <span class="pill pill-slate">${esc(mat.vector_maturity)}</span>
            </div>
            <h3 style="margin:2px 0;font-size:1.02rem;">${esc(d.name_es)}</h3>
            <p class="small muted" style="margin:0;line-height:1.45;">${esc(d.clinical_overview?.resumen_clinico.slice(0, 145) ?? "")}...</p>
            <div class="chip-row" style="margin-top:auto;padding-top:6px;">
              <span class="pill pill-blue">${esc(PARADIGM_LABELS[d.diagnostic_paradigm] ?? d.diagnostic_paradigm)}</span>
              <span class="pill pill-slate">${(d.signs_and_symptoms ?? []).length} signos · ${(d.hypothesis_validation_tests ?? []).length} tests</span>
            </div>
          </article>`;
        })
        .join("")}
    </div>
  `;
}

function bindEvents() {
  const root = document.getElementById("app-root");

  // Presets & clear
  root.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = EXPLORER_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      state.setting = p.setting;
      state.chiefComplaintId = p.chiefComplaintId;
      state.explorerStep = p.step;
      state.conceptSearch = "";
      state.conceptFindings = { ...p.findings };
      state.conceptTests = { ...p.tests };
      state.numericInputs = {};
      for (const [k, v] of Object.entries(p.tests)) {
        if (typeof v === "number") state.numericInputs[k] = String(v);
      }
      state.patientModifiers = {
        age_ge_75_or_frail: false,
        obesity_bmi_ge_30: false,
        ckd_gfr_lt_30: false,
        prior_antimicrobial_or_antifungal: false,
        atrial_fibrillation: false,
        pregnancy: false,
        host_immune_status: "immunocompetent",
        ...p.modifiers,
      };
      state.perDiseaseCriteria = structuredClone(p.criteria ?? {});
      render();
    });
  });

  const btnClear = document.getElementById("btn-clear-explorer");
  if (btnClear) {
    btnClear.addEventListener("click", () => {
      state.conceptFindings = {};
      state.conceptTests = {};
      state.numericInputs = {};
      state.perDiseaseCriteria = {};
      state.chiefComplaintId = "cc_open_pool";
      state.explorerStep = "antecedents";
      render();
    });
  }

  // Semiology step switcher
  root.querySelectorAll("[data-explorer-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.explorerStep = btn.dataset.explorerStep;
      state.conceptSearch = "";
      render();
    });
  });

  // Setting, chief complaint & antecedents
  root.querySelectorAll("[data-setting]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setting = btn.dataset.setting;
      render();
    });
  });

  root.querySelectorAll("[data-cc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chiefComplaintId = btn.dataset.cc;
      render();
    });
  });

  root.querySelectorAll("[data-mod-bool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.modBool;
      state.patientModifiers[k] = !state.patientModifiers[k];
      render();
    });
  });

  const selImmune = document.getElementById("sel-immune");
  if (selImmune) {
    selImmune.addEventListener("change", () => {
      state.patientModifiers.host_immune_status = selImmune.value;
      render();
    });
  }

  // Antecedent definitional/exclusion gates (Capa 0)
  root.querySelectorAll("[data-ant-gate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = btn.dataset.antGate;
      if (g === "bipolar") {
        const cur = state.perDiseaseCriteria.major_depressive_disorder?.no_prior_mania_or_organic === "false";
        if (cur) delete state.perDiseaseCriteria.major_depressive_disorder;
        else state.perDiseaseCriteria.major_depressive_disorder = { no_prior_mania_or_organic: "false" };
      } else if (g === "eortc") {
        const cur = state.perDiseaseCriteria.invasive_pulmonary_aspergillosis?.host_factor_present === "true";
        if (cur) delete state.perDiseaseCriteria.invasive_pulmonary_aspergillosis;
        else state.perDiseaseCriteria.invasive_pulmonary_aspergillosis = { host_factor_present: "true" };
      } else if (g === "lvef") {
        const cur = state.perDiseaseCriteria.heart_failure_reduced_ef?.lvef_le_40 === "true";
        if (cur) delete state.perDiseaseCriteria.heart_failure_reduced_ef;
        else state.perDiseaseCriteria.heart_failure_reduced_ef = { lvef_le_40: "true" };
      }
      render();
    });
  });

  const expSearch = document.getElementById("explorer-search");
  if (expSearch) {
    expSearch.addEventListener("input", (e) => {
      state.conceptSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("explorer-search");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  // Finding toggles
  root.querySelectorAll("[data-finding]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.finding;
      const val = btn.dataset.val;
      if (val === "unknown") delete state.conceptFindings[cid];
      else state.conceptFindings[cid] = val;
      render();
    });
  });

  // Test toggles & strata
  root.querySelectorAll("[data-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.test;
      const val = btn.dataset.val;
      if (val === "not_done") {
        delete state.conceptTests[cid];
        delete state.numericInputs[cid];
      } else {
        state.conceptTests[cid] = val;
        delete state.numericInputs[cid];
      }
      render();
    });
  });

  // Numeric SSLR test input
  root.querySelectorAll("[data-num-test]").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      const cid = inp.dataset.numTest;
      const raw = e.target.value.trim();
      if (!raw) {
        delete state.conceptTests[cid];
        delete state.numericInputs[cid];
      } else {
        const num = Number(raw);
        if (!Number.isNaN(num)) {
          state.numericInputs[cid] = raw;
          state.conceptTests[cid] = num;
        }
      }
      render();
    });
  });

  // Definitional gate quick buttons on cards
  root.querySelectorAll("[data-def-disease]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const did = btn.dataset.defDisease;
      const item = btn.dataset.defItem;
      const val = btn.dataset.defVal;
      state.perDiseaseCriteria[did] = { ...(state.perDiseaseCriteria[did] ?? {}), [item]: val };
      render();
    });
  });

  // Open disease sheet
  root.querySelectorAll("[data-open-disease]").forEach((el) => {
    el.addEventListener("click", () => {
      openDiseaseSheet(el.dataset.openDisease, el.dataset.openSection || "overview");
    });
  });

  // Library interactions
  const libSearch = document.getElementById("library-search");
  if (libSearch) {
    libSearch.addEventListener("input", (e) => {
      state.librarySearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("library-search");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelectorAll("[data-lib-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.libraryChapter = btn.dataset.libCh;
      render();
    });
  });

  const btnBack = document.getElementById("btn-back-library");
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      state.selectedDiseaseId = null;
      render();
    });
  }

  const btnJumpExp = document.getElementById("btn-jump-explorer");
  if (btnJumpExp) {
    btnJumpExp.addEventListener("click", () => switchTab("explorer"));
  }

  root.querySelectorAll("[data-disease-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.diseaseSection = btn.dataset.diseaseSec;
      render();
    });
  });

  // Interactive diagnostic criteria buttons
  root.querySelectorAll("[data-crit-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.critKey;
      const item = btn.dataset.critItem;
      const val = btn.dataset.critVal;
      const nextMap = { ...(state.criteriaAnswersByDisease[key] ?? {}) };
      if (val === "unknown") delete nextMap[item];
      else nextMap[item] = val;
      state.criteriaAnswersByDisease[key] = nextMap;
      render();
    });
  });

  // Treatment scenario, line, weight, baseline drugs
  root.querySelectorAll("[data-scen-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedScenarioIdx = Number(btn.dataset.scenIdx);
      state.selectedLineIdx = 0;
      render();
    });
  });

  root.querySelectorAll("[data-line-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedLineIdx = Number(btn.dataset.lineIdx);
      render();
    });
  });

  const inpWeight = document.getElementById("inp-weight-kg");
  if (inpWeight) {
    inpWeight.addEventListener("change", (e) => {
      const w = Number(e.target.value);
      if (w >= 20 && w <= 250) {
        state.patientWeightKg = w;
        render();
      }
    });
  }

  root.querySelectorAll("[data-base-drug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.baseDrug;
      if (state.baselineDrugIds.has(id)) state.baselineDrugIds.delete(id);
      else state.baselineDrugIds.add(id);
      render();
    });
  });

  const btnCopyOrders = document.getElementById("btn-copy-orders");
  if (btnCopyOrders) {
    btnCopyOrders.addEventListener("click", async () => {
      const txt = btnCopyOrders.dataset.ordersJson || "[]";
      try {
        await navigator.clipboard.writeText(txt);
        btnCopyOrders.textContent = "✓ Copiado al portapapeles";
        setTimeout(() => {
          btnCopyOrders.textContent = "Copiar MedicationOrder[] JSON";
        }, 1800);
      } catch {
        btnCopyOrders.textContent = "Ver JSON desplegable abajo";
      }
    });
  }
}

function render() {
  const root = document.getElementById("app-root");
  if (!root) return;
  root.innerHTML = state.tab === "explorer" ? renderExplorerView() : renderLibraryView();
  bindEvents();
}

// Register offline PWA Service Worker
if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// Bootstrap
document.getElementById("header-mascot").innerHTML = renderPascalMascotSvg("mint_green", 40, false);
document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
render();
