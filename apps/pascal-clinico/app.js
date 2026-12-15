/**
 * Pascal Clínico v2.0.0 — Offline-First Mobile/Web App
 * Direct consumer of @pascal-dx/core v2.0.0 pure ES Modules (zero external dependencies).
 *
 * Implements the 2 core clinical workflows:
 *   1. Modo Explorador (Open-Pool Differential Engine driven by H-CCLR + 4-Action CLU + Joint ENBS)
 *   2. Modo Biblioteca / Ficha Clínica (Nivel Pascal Clínico: descripción, epidemiología, semiología,
 *      tests, criterios interactivos No-Imputación, evolución, tratamientos por línea + Concomitant Pascal)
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
const GMAP = CUBE.guidelines_registry.guidelines;

const SETTING_LABELS = {
  outpatient: "Consultorio / APS",
  emergency: "Guardia / Urgencias",
  ward: "Sala de Internación",
  icu: "Terapia Intensiva (UCI)",
};

const DOMAIN_LABELS = {
  all: "Todos",
  respiratorio: "Respiratorio",
  cardiovascular: "Cardiovascular",
  infeccioso: "Infeccioso",
  neurologico: "Neurológico",
  psiquiatrico: "Psiquiátrico",
  imagenes: "Imágenes",
  laboratorio_y_biomarcadores: "Laboratorio",
  escalas_y_neurofisiologia: "Escalas / EEG",
};

const PARADIGM_LABELS = {
  bayesian_probabilistic: "Bayesiano-Probabilístico",
  criteria_driven: "Basado en Criterios",
  definitional_gold_standard: "Estándar Definitorio",
  clinical_pattern_recognition: "Patrón Clínico",
};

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
    findings: {
      concept_hypoxemia: "present",
      focal_crackles_or_consolidation: "present",
      orthopnea: "present",
      elevated_jvp_hepatojugular: "present",
    },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent" },
  },
  {
    id: "mdd_phq9",
    label: "Depresión + PHQ-9 = 14",
    setting: "outpatient",
    findings: { depressed_mood_2w: "present", suicidal_ideation_or_plan: "present" },
    tests: { phq9_screen: 14 },
    modifiers: {},
  },
  {
    id: "cse_stat",
    label: "Convulsión ≥5 min (Guardia)",
    setting: "emergency",
    findings: { continuous_gtc_ge_5min: "present" },
    tests: {},
    modifiers: {},
  },
  {
    id: "ipa_ward",
    label: "Fiebre refractaria + TCAR+ (Sala)",
    setting: "ward",
    findings: { concept_fever_refractory: "present" },
    tests: { hrct_chest: "positive" },
    modifiers: { host_immune_status: "neutropenic_prolonged" },
  },
];

// Global reactive state
const state = {
  tab: "explorer", // "explorer" | "library"
  // Explorer state
  setting: "emergency",
  inputSubtab: "finding", // "finding" | "test"
  conceptSearch: "",
  conceptDomain: "all",
  conceptFindings: {
    concept_hypoxemia: "present",
    focal_crackles_or_consolidation: "present",
    orthopnea: "present",
    elevated_jvp_hepatojugular: "present",
  },
  conceptTests: {},
  numericInputs: {}, // tracks raw text in numeric boxes
  patientModifiers: {
    host_immune_status: "immunocompetent",
    age_ge_75_or_frail: false,
    obesity_bmi_ge_30: false,
    ckd_gfr_lt_30: false,
  },
  perDiseaseCriteria: {},
  // Library state
  librarySearch: "",
  libraryChapter: "all",
  selectedDiseaseId: null,
  diseaseSection: "overview", // overview | findings | tests | criteria | evolution | treatment
  criteriaAnswersByDisease: {},
  selectedScenarioIdx: 0,
  selectedLineIdx: 0,
  patientWeightKg: 70,
  baselineDrugIds: new Set(["meropenem"]),
};

const CONCOMITANT_PASCAL_BASE_URL = "https://drugsconcomitant.com/";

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
  // Hash fragment (#) ensures clinical regimen payloads NEVER reach HTTP server logs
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

function fmtIntervalLr(iv) {
  if (!iv) return "—";
  return `${Number(iv.low).toFixed(2)} – ${Number(iv.high).toFixed(2)}`;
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
        <span>Probabilidad credal: <strong>${lo.toFixed(1)}% – ${hi.toFixed(1)}%</strong></span>
        <span>Pre-test: ${fmtPct(hyp.pretest_probability.low)}–${fmtPct(hyp.pretest_probability.high)}</span>
      </div>
      <div class="credal-track">
        <div class="credal-interval" style="left:${lo}%;width:${width}%;background:${b.color_hex};"></div>
        ${markers}
      </div>
      <div class="cut-legend">
        <span><strong style="color:#0F766E;">|</strong> T<sub>test</sub>: ${tTest.toFixed(1)}%</span>
        ${tEmp !== null ? `<span><strong style="color:#DC2626;">|</strong> T<sub>emp</sub>: ${tEmp.toFixed(1)}%</span>` : `<span class="muted">T<sub>emp</sub>: inactivo</span>`}
        <span><strong style="color:#1D4ED8;">|</strong> T<sub>conf</sub>: ${tConf.toFixed(1)}%</span>
        <span class="muted">ΔlogBF: ${hyp.log_bayes_factor >= 0 ? "+" : ""}${hyp.log_bayes_factor.toFixed(2)}</span>
        <span class="muted">EVPI: ${hyp.evpi_clu.toFixed(2)} CLU</span>
      </div>
    </div>
  `;
}

function renderHypothesisCard(hyp, idx, isCompact = false) {
  const b = hyp.pascal_badge;
  const urgentTag = b.is_urgent_confirmed
    ? `<span class="pill pill-red">URGENTE · ACTUAR YA</span>`
    : "";
  const rfTag =
    b.active_red_flags.length > 0
      ? `<span class="pill pill-red">Bandera roja (${b.active_red_flags.length})</span>`
      : "";
  const defTag =
    b.missing_definitional_items.length > 0
      ? `<span class="pill pill-amber">Falta criterio definitorio: ${esc(b.missing_definitional_items.join(", "))}</span>`
      : "";

  const evidenceRows = hyp.applied_evidence
    .map(
      (ev) => `
      <tr>
        <td><code>${esc(ev.id)}</code></td>
        <td>${esc(ev.state)}</td>
        <td>${esc(ev.independence_group)}</td>
        <td>${fmtIntervalLr(ev.lr_used)}</td>
        <td>${ev.weight_euler.toFixed(2)}</td>
      </tr>`,
    )
    .join("");

  const subsumedNote =
    hyp.subsumed_evidence.length > 0
      ? `<p class="small muted" style="margin:6px 0 0;">Subsumidos sin doble conteo: ${hyp.subsumed_evidence
          .map((s) => `<code>${esc(s.id)}</code> ← <code>${esc(s.subsumed_by)}</code>`)
          .join(", ")}</p>`
      : "";

  const overrideNote =
    hyp.applied_spectrum_overrides.length > 0
      ? `<p class="small" style="margin:6px 0 0;color:#0f766e;"><strong>Spectrum overrides activos:</strong> ${hyp.applied_spectrum_overrides
          .map((o) => `<code>${esc(o)}</code>`)
          .join(", ")}</p>`
      : "";

  // Definitional gate interactive toggle if missing definitional criterion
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
              <summary>Trazabilidad matemática H-CCLR (${hyp.applied_evidence.length} evidencia(s) · ${esc(hyp.reason_code)})</summary>
              ${
                hyp.applied_evidence.length > 0
                  ? `<div style="overflow-x:auto;margin-top:8px;">
                      <table class="data-table">
                        <thead><tr><th>Dato</th><th>Estado</th><th>Eje</th><th>LR usado</th><th>Peso Euler</th></tr></thead>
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

function renderExplorerView() {
  const t0 = performance.now();
  const res = evaluateExplorerPool(CUBE, state.setting, {
    conceptFindings: state.conceptFindings,
    conceptTests: state.conceptTests,
    patientModifiers: state.patientModifiers,
    perDiseaseCriteria: state.perDiseaseCriteria,
  });
  const elapsedMs = (performance.now() - t0).toFixed(2);

  // Filter concepts for input column
  const q = state.conceptSearch.trim().toLowerCase();
  const filteredConcepts = CATALOG.filter((c) => {
    if (c.kind !== state.inputSubtab) return false;
    if (!c.care_settings.includes(state.setting)) return false;
    if (state.conceptDomain !== "all" && c.domain !== state.conceptDomain) return false;
    if (q && !`${c.label_es} ${c.concept_id} ${c.domain}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const domainsAvailable = Array.from(
    new Set(
      CATALOG.filter((c) => c.kind === state.inputSubtab && c.care_settings.includes(state.setting)).map(
        (c) => c.domain,
      ),
    ),
  ).sort();

  const activeCount =
    Object.values(state.conceptFindings).filter((v) => v === "present" || v === "absent").length +
    Object.values(state.conceptTests).filter((v) => v !== undefined && v !== null && v !== "not_done").length;

  const conceptItemsHtml = filteredConcepts
    .map((c) => {
      if (c.kind === "finding") {
        const val = state.conceptFindings[c.concept_id] ?? "unknown";
        const isSet = val === "present" || val === "absent";
        const targetsCount = Object.keys(c.disease_targets).length;
        return `
          <div class="concept-item ${isSet ? "has-value" : ""}">
            <div class="concept-header">
              <div class="concept-name">
                ${esc(c.label_es)}
                ${c.is_red_flag ? `<span class="pill pill-red" style="margin-left:4px;">Alarma</span>` : ""}
                ${targetsCount > 1 ? `<span class="pill pill-teal" style="margin-left:4px;">${targetsCount} dx</span>` : ""}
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

      // Test concept (binary OR multi-stratum / numeric)
      const val = state.conceptTests[c.concept_id];
      const isSet = val !== undefined && val !== null && val !== "not_done";
      if (c.result_mode === "binary") {
        return `
          <div class="concept-item ${isSet ? "has-value" : ""}">
            <div class="concept-header">
              <div class="concept-name">
                ${esc(c.label_es)}
                <div class="small muted">${c.turnaround_hours} h · ${esc(c.invasiveness)}</div>
              </div>
              <div class="tri-toggle">
                <button class="tri-btn ${val === "positive" ? "on-pos" : ""}" data-test="${esc(c.concept_id)}" data-val="positive">Pos</button>
                <button class="tri-btn ${val === "negative" ? "on-neg" : ""}" data-test="${esc(c.concept_id)}" data-val="negative">Neg</button>
                <button class="tri-btn ${!isSet ? "on-unk" : ""}" data-test="${esc(c.concept_id)}" data-val="not_done">—</button>
              </div>
            </div>
          </div>
        `;
      }

      // Ordinal / continuous SSLR test
      const rawNum = state.numericInputs[c.concept_id] ?? (typeof val === "number" ? String(val) : "");
      return `
        <div class="concept-item ${isSet ? "has-value" : ""}">
          <div class="concept-name">
            ${esc(c.label_es)}
            <span class="pill pill-blue" style="margin-left:4px;">SSLR</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input
              type="number"
              step="any"
              class="num-input"
              style="max-width:140px;padding:6px 9px;font-size:0.82rem;"
              placeholder="Valor numérico..."
              value="${esc(rawNum)}"
              data-num-test="${esc(c.concept_id)}"
            />
            ${isSet ? `<button class="btn btn-sm" data-test="${esc(c.concept_id)}" data-val="not_done">Limpiar</button>` : ""}
          </div>
          <div class="stratum-row">
            ${c.strata
              .map(
                (st) => `
              <button class="stratum-btn ${val === st.stratum_id ? "active" : ""}" data-test="${esc(c.concept_id)}" data-val="${esc(st.stratum_id)}">${esc(st.label)}</button>
            `,
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");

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

  // Next Discriminating Findings & Tests (Pool Joint ENBS)
  const topFindings = res.recommended_pool_findings.slice(0, 3);
  const topTests = res.recommended_pool_tests.slice(0, 3);

  const voiBox = `
    <section class="card" style="margin-bottom:14px;border-color:#99f6e4;background:#fcfffe;">
      <div class="card-title">
        <span>¿Qué preguntar o pedir ahora? (Máximo ENBS del Pool)</span>
        <span class="pill pill-teal">Incertidumbre activa: ${res.total_active_evpi_clu.toFixed(2)} CLU</span>
      </div>
      <div class="voi-grid">
        <div>
          <p class="section-label">Próximos signos semiológicos (bedside)</p>
          ${
            topFindings.length === 0
              ? `<p class="small muted">Todos los signos relevantes fueron evaluados.</p>`
              : topFindings
                  .map(
                    (f) => `
                <div class="voi-item" style="margin-bottom:8px;">
                  <div style="font-size:0.82rem;font-weight:700;">${esc(f.label_es)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="voi-enbs">${fmtClu(f.joint_enbs_clu)} · ${f.diseases_informed.length} dx</span>
                    <div class="tri-toggle">
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="present">+ Sí</button>
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>
                </div>`,
                  )
                  .join("")
          }
        </div>
        <div>
          <p class="section-label">Próximos estudios diagnósticos (1 y 2 pasos Bellman)</p>
          ${
            topTests.length === 0
              ? `<p class="small muted">No hay estudios pendientes con ganancia positiva.</p>`
              : topTests
                  .map(
                    (t) => `
                <div class="voi-item" style="margin-bottom:8px;">
                  <div style="font-size:0.82rem;font-weight:700;">
                    ${esc(t.label_es)}
                    ${t.is_bundle ? `<span class="pill pill-teal" style="margin-left:4px;">Estudio conjunto</span>` : ""}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="voi-enbs">${fmtClu(t.joint_enbs_clu)} · ${t.turnaround_hours} h</span>
                    <span class="small muted">${t.diseases_informed.map((d) => esc(CUBE.diseases[d]?.taxonomy.icd11.code ?? d)).join(" + ")}</span>
                  </div>
                </div>`,
                  )
                  .join("")
          }
        </div>
      </div>
    </section>
  `;

  return `
    <section class="card" style="margin-bottom:14px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <div>
          <p class="section-label" style="margin-bottom:3px;">Modo Explorador · Evaluación del Pool Completo (PASCAL-Dx v2.0)</p>
          <div class="small muted">Ingresá signos, síntomas y tests del paciente: Pascal actualiza simultáneamente todas las enfermedades del pool con H-CCLR + cortes CLU.</div>
        </div>
        <div class="chip-row">
          ${EXPLORER_PRESETS.map((p) => `<button class="chip chip-preset" data-preset="${esc(p.id)}">${esc(p.label)}</button>`).join("")}
          <button class="chip" id="btn-clear-explorer">Limpiar (${activeCount})</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
        <div>
          <p class="section-label">Contexto asistencial (Pre-test y deterioro λ)</p>
          <div class="chip-row">
            ${Object.entries(SETTING_LABELS)
              .map(
                ([k, lbl]) =>
                  `<button class="chip ${state.setting === k ? "active" : ""}" data-setting="${k}">${esc(lbl)}</button>`,
              )
              .join("")}
          </div>
        </div>
        <div>
          <p class="section-label">Perfil del paciente (Spectrum Overrides)</p>
          <div class="chip-row">
            <button class="chip ${state.patientModifiers.age_ge_75_or_frail ? "active" : ""}" data-mod-bool="age_ge_75_or_frail">Edad ≥75 / frágil</button>
            <button class="chip ${state.patientModifiers.obesity_bmi_ge_30 ? "active" : ""}" data-mod-bool="obesity_bmi_ge_30">Obesidad IMC ≥30</button>
            <button class="chip ${state.patientModifiers.ckd_gfr_lt_30 ? "active" : ""}" data-mod-bool="ckd_gfr_lt_30">ERC TFG &lt;30</button>
            <select id="sel-immune" class="select-input" style="width:auto;padding:5px 10px;font-size:0.78rem;border-radius:999px;">
              <option value="immunocompetent" ${state.patientModifiers.host_immune_status === "immunocompetent" ? "selected" : ""}>Huésped: Inmunocompetente</option>
              <option value="neutropenic_prolonged" ${state.patientModifiers.host_immune_status === "neutropenic_prolonged" ? "selected" : ""}>Huésped: Neutropenia prolongada</option>
              <option value="non_neutropenic_ic" ${state.patientModifiers.host_immune_status === "non_neutropenic_ic" ? "selected" : ""}>Huésped: Inmunocomp. no neutropénico</option>
              <option value="icu_viral_ards" ${state.patientModifiers.host_immune_status === "icu_viral_ards" ? "selected" : ""}>Huésped: UCI / SDRA viral</option>
            </select>
          </div>
        </div>
      </div>
    </section>

    <div class="explorer-grid">
      <!-- Left Column: Evidence Input -->
      <section class="card">
        <div class="card-title">
          <span>Evidencia clínica del paciente</span>
          <span class="pill pill-teal">${activeCount} dato(s)</span>
        </div>
        <div class="subtabs" style="margin-top:4px;">
          <button class="subtab ${state.inputSubtab === "finding" ? "active" : ""}" data-input-subtab="finding">Signos y Síntomas</button>
          <button class="subtab ${state.inputSubtab === "test" ? "active" : ""}" data-input-subtab="test">Tests y Estudios</button>
        </div>
        <input id="explorer-search" class="search-input" type="search" placeholder="Buscar signo, síntoma o estudio (ej. hipoxemia, NT-proBNP, PHQ-9)..." value="${esc(state.conceptSearch)}" />
        <div class="chip-row" style="margin:9px 0 10px;">
          <button class="chip ${state.conceptDomain === "all" ? "active" : ""}" data-domain="all">Todos</button>
          ${domainsAvailable
            .map(
              (dom) =>
                `<button class="chip ${state.conceptDomain === dom ? "active" : ""}" data-domain="${esc(dom)}">${esc(DOMAIN_LABELS[dom] ?? dom)}</button>`,
            )
            .join("")}
        </div>
        <div class="concept-list">
          ${conceptItemsHtml || `<p class="small muted">No hay conceptos que coincidan con este filtro en ${esc(SETTING_LABELS[state.setting])}.</p>`}
        </div>
      </section>

      <!-- Right Column: Live Ranked Pool Differential -->
      <div>
        ${statBanner}
        ${coexistBanner}
        ${voiBox}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <p class="section-label" style="margin:0;">
            Diagnósticos activos del pool (${res.active_hypotheses.length} de ${res.evaluated_pool_size} evaluados en ${elapsedMs} ms)
          </p>
          <span class="small mono muted">SHA-256: ${esc(res.audit_envelope.output_sha256_prefix)}</span>
        </div>

        ${
          res.active_hypotheses.length === 0
            ? `<div class="alert-box alert-info">
                <strong>Sin evidencia ingresada todavía (Zero-Evidence Guardrail activo):</strong>
                Ingresá al menos un signo, síntoma o resultado de test a la izquierda — o elegí un caso rápido arriba — para que Pascal calcule el ranking diferencial del pool.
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
                <summary>Otras patologías del pool en ${esc(SETTING_LABELS[state.setting])} sin datos ingresados (${res.background_hypotheses.length})</summary>
                <div style="margin-top:10px;">
                  ${res.background_hypotheses
                    .map(
                      (h) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 4px;border-bottom:1px solid var(--border);gap:8px;flex-wrap:wrap;">
                      <div>
                        <span class="pill pill-slate mono">${esc(h.icd11_code)}</span>
                        <strong style="margin-left:6px;font-size:0.86rem;">${esc(h.name_es)}</strong>
                        <span class="small muted" style="margin-left:6px;">Pre-test ${fmtPct(h.pretest_probability.low)}–${fmtPct(h.pretest_probability.high)}</span>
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
            <tr><th>Signo / Síntoma</th><th>Fase / Frecuencia</th><th>LR+ (credal)</th><th>LR− (credal)</th><th>Grado / Perla</th></tr>
          </thead>
          <tbody>
            ${disease.signs_and_symptoms
              .map(
                (f) => `
              <tr>
                <td>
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
              </tr>`,
              )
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
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
            <div>
              <h3 style="margin:0 0 4px;font-size:0.96rem;">${esc(t.name)}</h3>
              <div class="chip-row">
                <span class="pill pill-teal">${esc(t.role)}</span>
                <span class="pill pill-slate">${t.turnaround_hours} h</span>
                <span class="pill pill-slate">${esc(t.invasiveness)}</span>
                <span class="pill pill-blue">GRADE ${esc(t.evidence_grade)} · ${esc(t.evidence_origin)}</span>
              </div>
            </div>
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
              ${
                ev.score_interval
                  ? `<div><strong>Puntaje (No-Imputación):</strong> <span class="mono">[${ev.score_interval.low}, ${ev.score_interval.high}]</span></div>`
                  : ""
              }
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
            .map(
              (s, i) =>
                `<button class="chip ${i === scIdx ? "active" : ""}" data-scen-idx="${i}">${esc(s.scenario_label)}</button>`,
            )
            .join("")}
        </div>

        <p class="section-label">Líneas terapéuticas</p>
        <div class="chip-row" style="margin-bottom:12px;">
          ${lines
            .map(
              (l, i) =>
                `<button class="chip ${i === lnIdx ? "active" : ""}" data-line-idx="${i}">${esc(l.line_label)}</button>`,
            )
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
              <span class="small muted" style="align-self:center;">Fármacos basales del paciente:</span>
              ${Object.entries(SIMULATED_BASELINE_DRUGS)
                .map(
                  ([id, info]) =>
                    `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${id}">${esc(info.label)}</button>`,
                )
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
          .map(
            ([id, lbl]) =>
              `<button class="subtab ${sec === id ? "active" : ""}" data-disease-sec="${id}">${esc(lbl)}</button>`,
          )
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
      <input id="library-search" class="search-input" type="search" placeholder="Buscar enfermedad por nombre, sinónimo, CIE-11 o CIE-10 (ej. neumonía, BD10, depresión, epilepsia)..." value="${esc(state.librarySearch)}" />
      <div class="chip-row" style="margin-top:10px;">
        <button class="chip ${state.libraryChapter === "all" ? "active" : ""}" data-lib-ch="all">Todos los capítulos</button>
        ${CUBE.icd11_chapters_covered
          .map(
            (ch) =>
              `<button class="chip ${state.libraryChapter === ch ? "active" : ""}" data-lib-ch="${esc(ch)}">Cap. ${esc(ch)}</button>`,
          )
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
        host_immune_status: "immunocompetent",
        ...p.modifiers,
      };
      state.perDiseaseCriteria = {};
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
      render();
    });
  }

  // Setting & modifiers
  root.querySelectorAll("[data-setting]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setting = btn.dataset.setting;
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

  // Input subtabs & domain filter
  root.querySelectorAll("[data-input-subtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.inputSubtab = btn.dataset.inputSubtab;
      state.conceptDomain = "all";
      render();
    });
  });

  root.querySelectorAll("[data-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.conceptDomain = btn.dataset.domain;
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

  // Definitional gate quick buttons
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

// Register offline PWA Service Worker (works on HTTPS & localhost)
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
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
