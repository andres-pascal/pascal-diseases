/**
 * PASCAL-Dx v2.1.0 — Global Semiology-First Open-Pool Explorer Engine (Modo Explorador)
 *
 * Mirrors the clinical propedeutic method 1:1 with PASCAL-Dx v2.0 statistics:
 *   1. Antecedents / Demographics / Meds & Allergies -> Prior, Spectrum Overrides & PASCAL-Rx CLU Coupling
 *   2. Chief Complaint & ALICIA Onset Tempo -> Focused Initial Questioning (Zero Tunnel-Vision Guardrail)
 *   3. Subjective Anamnesis (Symptoms + Informant Reliability)
 *   4. Objective Exam (ABCDE Primary Survey + Continuous Bedside Vitals + Physical Exam by System/Technique)
 *      -> H-CCLR v2.0 checkpoint (`after_semiology_probability`) + Bedside VoI (`ENBS`) + Unified Criteria Prefill
 *   5. Statistically Deployed Tests -> Blackwell Credal EVSI/ENBS (1- & 2-step Bellman + Bundles)
 *
 * Zero runtime dependencies; exact numerical (< 1e-9) and SHA-256 parity with scripts/verify_cube_v2.py.
 */

import {
  ALLERGY_ATC_PREFIX_MAP,
  GRADE_EPIST_ETA,
  PASCAL_RX_DRUG_CATALOG,
  PASCAL_RX_HARD_GUARDRAILS_EMBEDDED,
  SKJ_BETA_SEMIOLOGY,
  VALID_CARE_SETTINGS,
} from "./constants.ts";
import { evaluateDiagnosticCriteria } from "./criteria.ts";
import { evaluateHypothesisV2, runHcclr, type ExtraEvidenceItem } from "./diagnosis.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  AbcdePrimaryFlags,
  AllergyId,
  BedsideVitalsInput,
  CareSettingDx,
  ChiefComplaintSpec,
  ClinicalFinding,
  CompiledVitalsSummary,
  CriteriaEvaluationResponse,
  CriteriaItemAnswer,
  DiagnosticDecisionEnum,
  DiseaseCubeV2,
  DiseaseDrugAlert,
  DiseaseEntry,
  DiseaseRxCouplingSummary,
  EvidenceByLayerCounts,
  ExamSystem,
  ExamTechnique,
  ExplorerConceptCatalogEntry,
  ExplorerConceptStratumSummary,
  ExplorerHypothesisEntry,
  ExplorerPoolActionRec,
  ExplorerPoolResponseV2,
  ExplorerPoolStatus,
  FindingObservationState,
  HypothesisEvaluationResponseV2,
  HypothesisTestSpec,
  InformantReliability,
  MandatoryStatActionSpec,
  OnsetTempoId,
  OnsetTempoSpec,
  PatientDemographics,
  PatientModifiers,
  SemiologyLayer,
  TestResultInput,
} from "./types.ts";

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function cleanNum(val: unknown): number | null {
  if (val === null || val === undefined || typeof val === "boolean") return null;
  if (typeof val === "number" && Number.isFinite(val)) return val;
  return null;
}

const CHAPTER_DOMAIN_MAP: Readonly<Record<string, string>> = {
  "01": "infeccioso",
  "06": "psiquiatrico",
  "08": "neurologico",
  "11": "cardiovascular",
  "12": "respiratorio",
};

function inferTestDomain(test: HypothesisTestSpec): string {
  const cat = String(test.category ?? "").toLowerCase();
  const tid = String(test.id ?? "").toLowerCase();
  if (
    cat === "imaging" ||
    tid.includes("xray") ||
    tid.includes("hrct") ||
    tid.includes("ct_") ||
    tid.includes("_ct") ||
    tid.includes("ultrasound") ||
    tid.includes("echocardiogram")
  ) {
    return "imagenes";
  }
  if (
    cat === "clinical_scale" ||
    cat === "structured_interview" ||
    cat === "neurophysiology" ||
    cat === "functional_score" ||
    tid.includes("phq9") ||
    tid.includes("interview") ||
    tid.includes("eeg")
  ) {
    return "escalas_y_neurofisiologia";
  }
  return "laboratorio_y_biomarcadores";
}

function defaultExamSystem(domain: string, layer: SemiologyLayer): ExamSystem {
  if (layer === "diagnostic_test") return "diagnostic_test";
  if (layer === "subjective_anamnesis") return "history";
  if (layer === "objective_vitals") return "abcde_general";
  if (domain === "respiratorio") return "respiratory";
  if (domain === "cardiovascular") return "cardiovascular";
  if (domain === "neurologico") return "neurological";
  if (domain === "psiquiatrico") return "mental_status";
  return "abcde_general";
}

function defaultExamTechnique(layer: SemiologyLayer): ExamTechnique {
  if (layer === "diagnostic_test") return "diagnostic_test";
  if (layer === "subjective_anamnesis") return "interview";
  if (layer === "objective_vitals") return "vital_measurement";
  return "inspection";
}

function findingSemiologyLayer(finding: ClinicalFinding): SemiologyLayer {
  const k = finding.kind ?? "sign";
  if (k === "symptom") return "subjective_anamnesis";
  if (k === "vital_sign") return "objective_vitals";
  return "objective_physical_exam";
}

export function buildExplorerConceptCatalog(cube: DiseaseCubeV2): ExplorerConceptCatalogEntry[] {
  const diseases = cube.diseases ?? {};
  const ec = cube.explorer_concepts;
  const sharedConcepts = ec?.shared_concepts ?? [];
  const sysOverrides = ec?.exam_system_overrides ?? {};
  const techOverrides = ec?.exam_technique_overrides ?? {};
  const synMap = ec?.colloquial_synonyms_es ?? {};

  const replacedKeys = new Set<string>();
  for (const sc of sharedConcepts) {
    for (const rk of sc.replaces_native_keys ?? []) {
      replacedKeys.add(rk);
    }
  }

  const sortedDids = Object.keys(diseases).sort(cmpAscii);
  const findingIdCounts = new Map<string, number>();
  const testIdCounts = new Map<string, number>();

  for (const did of sortedDids) {
    const d = diseases[did];
    for (const f of d.signs_and_symptoms ?? []) {
      if (replacedKeys.has(`${did}:${f.id}`)) continue;
      if (!f.lr_pos && !f.lr_neg) continue;
      findingIdCounts.set(f.id, (findingIdCounts.get(f.id) ?? 0) + 1);
    }
    for (const t of d.hypothesis_validation_tests ?? []) {
      if (t.lr_pos.high <= 1.0001 && t.lr_neg.low >= 0.9999) continue;
      testIdCounts.set(t.id, (testIdCounts.get(t.id) ?? 0) + 1);
    }
  }

  const catalog: ExplorerConceptCatalogEntry[] = [];

  for (const sc of sharedConcepts) {
    const settingsUnion = new Set<CareSettingDx>();
    const sortedTargets: Record<string, string> = {};
    for (const did of Object.keys(sc.disease_targets).sort(cmpAscii)) {
      sortedTargets[did] = sc.disease_targets[did];
      const d = diseases[did];
      if (d?.pretest_priors_by_setting) {
        for (const s of Object.keys(d.pretest_priors_by_setting) as CareSettingDx[]) {
          settingsUnion.add(s);
        }
      }
    }
    const sortedProp: Record<string, "bidirectional" | "present_only"> = {};
    for (const did of Object.keys(sc.target_propagation ?? {}).sort(cmpAscii)) {
      sortedProp[did] = sc.target_propagation![did];
    }
    const defaultLayer: SemiologyLayer = sc.kind === "finding" ? "objective_physical_exam" : "diagnostic_test";
    const layer = sc.semiology_layer ?? defaultLayer;
    const cid = sc.concept_id;
    catalog.push({
      concept_id: cid,
      label_es: sc.label_es,
      kind: sc.kind,
      semiology_layer: layer,
      exam_system: sc.exam_system ?? sysOverrides[cid] ?? defaultExamSystem(sc.domain, layer),
      exam_technique: sc.exam_technique ?? techOverrides[cid] ?? defaultExamTechnique(layer),
      domain: sc.domain,
      is_red_flag: Boolean(sc.is_red_flag),
      lr_pos: null,
      lr_neg: null,
      result_mode: "binary",
      strata: [],
      turnaround_hours: sc.kind === "finding" ? 0.02 : 1.0,
      invasiveness: "non_invasive",
      care_settings: Array.from(settingsUnion).sort(cmpAscii),
      disease_targets: sortedTargets,
      target_propagation: sortedProp,
      synonyms_es: [...(synMap[cid] ?? [])],
    });
  }

  for (const did of sortedDids) {
    const d = diseases[did];
    const ch = d.taxonomy.icd11.chapter_code;
    const fDomain = CHAPTER_DOMAIN_MAP[ch] ?? "clinico_general";
    const dSettings = (Object.keys(d.pretest_priors_by_setting ?? {}) as CareSettingDx[]).sort(cmpAscii);

    for (const f of d.signs_and_symptoms ?? []) {
      if (replacedKeys.has(`${did}:${f.id}`)) continue;
      if (!f.lr_pos && !f.lr_neg) continue;
      const cid = findingIdCounts.get(f.id) === 1 ? f.id : `${did}:${f.id}`;
      const layer = findingSemiologyLayer(f);
      catalog.push({
        concept_id: cid,
        label_es: f.name,
        kind: "finding",
        semiology_layer: layer,
        exam_system: sysOverrides[cid] ?? sysOverrides[f.id] ?? defaultExamSystem(fDomain, layer),
        exam_technique: techOverrides[cid] ?? techOverrides[f.id] ?? defaultExamTechnique(layer),
        domain: fDomain,
        is_red_flag: Boolean(f.is_red_flag),
        lr_pos: f.lr_pos ?? null,
        lr_neg: f.lr_neg ?? null,
        result_mode: "binary",
        strata: [],
        turnaround_hours: 0.02,
        invasiveness: "non_invasive",
        care_settings: dSettings,
        disease_targets: { [did]: f.id },
        target_propagation: {},
        synonyms_es: [...(synMap[cid] ?? synMap[f.id] ?? [])],
      });
    }

    for (const t of d.hypothesis_validation_tests ?? []) {
      if (t.lr_pos.high <= 1.0001 && t.lr_neg.low >= 0.9999) continue;
      const cid = testIdCounts.get(t.id) === 1 ? t.id : `${did}:${t.id}`;
      const mode = t.result_mode ?? "binary";
      const strataSummary: ExplorerConceptStratumSummary[] = [];
      if ((mode === "ordinal_strata" || mode === "continuous_cutoffs") && t.strata) {
        for (const st of t.strata) {
          strataSummary.push({
            stratum_id: st.stratum_id,
            label: st.label,
            numeric_min: st.numeric_min ?? null,
            numeric_max: st.numeric_max ?? null,
          });
        }
      }
      catalog.push({
        concept_id: cid,
        label_es: t.name,
        kind: "test",
        semiology_layer: "diagnostic_test",
        exam_system: "diagnostic_test",
        exam_technique: "diagnostic_test",
        domain: inferTestDomain(t),
        is_red_flag: false,
        lr_pos: t.lr_pos ?? null,
        lr_neg: t.lr_neg ?? null,
        result_mode: mode,
        strata: strataSummary,
        turnaround_hours: Number(t.turnaround_hours ?? 1.0),
        invasiveness: t.invasiveness ?? "non_invasive",
        care_settings: [...(t.care_settings ?? dSettings)].sort(cmpAscii),
        disease_targets: { [did]: t.id },
        target_propagation: {},
        synonyms_es: [...(synMap[cid] ?? synMap[t.id] ?? [])],
      });
    }
  }

  catalog.sort((a, b) => {
    const ka = a.kind === "finding" ? 0 : 1;
    const kb = b.kind === "finding" ? 0 : 1;
    if (ka !== kb) return ka - kb;
    const dc = cmpAscii(a.domain, b.domain);
    if (dc !== 0) return dc;
    return cmpAscii(a.concept_id, b.concept_id);
  });
  return catalog;
}

export function compileBedsideVitals(
  bedsideVitals?: BedsideVitalsInput | null,
  abcdeFlags?: AbcdePrimaryFlags | null,
  demographics?: PatientDemographics | null,
  existingModifiers?: PatientModifiers | null,
): CompiledVitalsSummary {
  const v = bedsideVitals ?? {};
  const ab = abcdeFlags ?? {};
  const demo = demographics ?? {};
  const mods = existingModifiers ?? {};

  const tempC = cleanNum(v.temp_c);
  const hrBpm = cleanNum(v.hr_bpm);
  const rrBpm = cleanNum(v.rr_bpm);
  const sbpMmhg = cleanNum(v.sbp_mmhg);
  const dbpMmhg = cleanNum(v.dbp_mmhg);
  const spo2Pct = cleanNum(v.spo2_pct);
  const fio2Pct = cleanNum(v.fio2_pct);
  const onSuppO2 = v.on_supplemental_o2 === true;
  const gcsTotal = cleanNum(v.gcs_total);
  const avpuRaw = typeof v.avpu === "string" ? v.avpu.toUpperCase() : null;
  const avpu = avpuRaw === "A" || avpuRaw === "V" || avpuRaw === "P" || avpuRaw === "U" ? avpuRaw : null;
  const glucose = cleanNum(v.capillary_glucose_mg_dl);

  const ageYears = cleanNum(demo.age_years);
  const weightKg = cleanNum(demo.weight_kg);
  const heightCm = cleanNum(demo.height_cm);

  let bmi: number | null = null;
  if (weightKg !== null && weightKg > 0 && heightCm !== null && heightCm > 0) {
    bmi = weightKg / (heightCm / 100.0) ** 2;
  }

  let mapMmhg: number | null = null;
  let pulsePressurePct: number | null = null;
  if (sbpMmhg !== null && dbpMmhg !== null) {
    mapMmhg = (sbpMmhg + 2.0 * dbpMmhg) / 3.0;
    if (sbpMmhg > 0) {
      pulsePressurePct = ((sbpMmhg - dbpMmhg) / sbpMmhg) * 100.0;
    }
  }

  let shockIndex: number | null = null;
  if (hrBpm !== null && sbpMmhg !== null && sbpMmhg > 0) {
    shockIndex = hrBpm / sbpMmhg;
  }

  let sfRatio: number | null = null;
  if (spo2Pct !== null) {
    const effFio2 = fio2Pct !== null && fio2Pct >= 21.0 ? fio2Pct : onSuppO2 ? null : 21.0;
    if (effFio2 !== null) {
      sfRatio = spo2Pct / (effFio2 / 100.0);
    }
  }

  let amsState: boolean | null = null;
  if (gcsTotal !== null) {
    amsState = gcsTotal < 15;
  } else if (avpu !== null) {
    amsState = avpu === "V" || avpu === "P" || avpu === "U";
  } else if (ab.disability_acute_altered_mental) {
    amsState = true;
  }

  let qKnown = 0;
  let qLo = 0;
  let qHi = 0;
  if (rrBpm !== null) {
    qKnown += 1;
    if (rrBpm >= 22) {
      qLo += 1;
      qHi += 1;
    }
  } else {
    qHi += 1;
  }
  if (sbpMmhg !== null) {
    qKnown += 1;
    if (sbpMmhg <= 100) {
      qLo += 1;
      qHi += 1;
    }
  } else {
    qHi += 1;
  }
  if (amsState !== null) {
    qKnown += 1;
    if (amsState) {
      qLo += 1;
      qHi += 1;
    }
  } else {
    qHi += 1;
  }
  const qsofaInterval = qKnown >= 1 ? { low: qLo, high: qHi } : null;

  let nEntered = 0;
  let nLo = 0;
  let nHi = 0;
  if (rrBpm !== null) {
    nEntered += 1;
    const pts = rrBpm <= 8 || rrBpm >= 25 ? 3 : rrBpm >= 21 ? 2 : rrBpm <= 11 ? 1 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  if (spo2Pct !== null) {
    nEntered += 1;
    const pts = spo2Pct <= 91 ? 3 : spo2Pct <= 93 ? 2 : spo2Pct <= 95 ? 1 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  if (v.on_supplemental_o2 !== undefined && v.on_supplemental_o2 !== null || fio2Pct !== null) {
    nEntered += 1;
    const o2On = onSuppO2 || (fio2Pct !== null && fio2Pct > 21.5);
    const pts = o2On ? 2 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 2;
  }
  if (sbpMmhg !== null) {
    nEntered += 1;
    const pts = sbpMmhg <= 90 || sbpMmhg >= 220 ? 3 : sbpMmhg <= 100 ? 2 : sbpMmhg <= 110 ? 1 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  if (hrBpm !== null) {
    nEntered += 1;
    const pts = hrBpm <= 40 || hrBpm >= 131 ? 3 : hrBpm >= 111 ? 2 : hrBpm <= 50 || hrBpm >= 91 ? 1 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  if (amsState !== null) {
    nEntered += 1;
    const pts = amsState ? 3 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  if (tempC !== null) {
    nEntered += 1;
    const pts = tempC <= 35.0 ? 3 : tempC >= 39.1 ? 2 : tempC <= 36.0 || tempC >= 38.1 ? 1 : 0;
    nLo += pts;
    nHi += pts;
  } else {
    nHi += 3;
  }
  const news2Interval = nEntered >= 1 ? { low: nLo, high: nHi, entered_params: nEntered } : null;

  const derivedFindings: Record<string, FindingObservationState> = {};
  if (tempC !== null) {
    if (tempC >= 38.0) derivedFindings.fever_gt_38 = "present";
    else if (tempC < 36.0) derivedFindings.hypothermia_lt_36 = "present";
    else derivedFindings.fever_gt_38 = "absent";
  }
  if (rrBpm !== null) {
    if (rrBpm >= 30.0) derivedFindings.tachypnea_ge_30 = "present";
    else if (rrBpm < 20.0) derivedFindings.tachypnea_ge_30 = "absent";
  }
  if (sbpMmhg !== null || dbpMmhg !== null) {
    const isHypo =
      (sbpMmhg !== null && sbpMmhg < 90.0) ||
      (dbpMmhg !== null && dbpMmhg <= 60.0) ||
      (mapMmhg !== null && mapMmhg < 65.0);
    if (isHypo) {
      derivedFindings.hypotension_sbp_lt_90 = "present";
    } else if (sbpMmhg !== null && sbpMmhg >= 100.0 && (dbpMmhg === null || dbpMmhg > 60.0)) {
      derivedFindings.hypotension_sbp_lt_90 = "absent";
    }
  }
  if (spo2Pct !== null || onSuppO2) {
    const isHypox =
      (spo2Pct !== null && spo2Pct < 92.0) ||
      (sfRatio !== null && sfRatio < 438.0) ||
      (onSuppO2 && (spo2Pct === null || spo2Pct <= 94.0));
    if (isHypox) {
      derivedFindings.concept_hypoxemia = "present";
    } else if (spo2Pct !== null && spo2Pct >= 95.0 && !onSuppO2 && (fio2Pct === null || fio2Pct <= 22.0)) {
      derivedFindings.concept_hypoxemia = "absent";
    }
  }
  if (amsState === true) derivedFindings.acute_confusion = "present";
  else if (amsState === false) derivedFindings.acute_confusion = "absent";

  const derivedModifiers: Record<string, boolean | string | undefined> = {};
  if (ageYears !== null && ageYears >= 75.0 && mods.age_ge_75_or_frail === undefined) {
    derivedModifiers.age_ge_75_or_frail = true;
  }
  if (bmi !== null && bmi >= 30.0 && mods.obesity_bmi_ge_30 === undefined) {
    derivedModifiers.obesity_bmi_ge_30 = true;
  }

  const airwayCrit = Boolean(ab.airway_compromised) || (gcsTotal !== null && gcsTotal <= 8) || avpu === "U";
  const breathingCrit =
    Boolean(ab.breathing_distress) ||
    (spo2Pct !== null && spo2Pct < 90.0) ||
    (sfRatio !== null && sfRatio < 315.0) ||
    (rrBpm !== null && (rrBpm >= 30.0 || rrBpm <= 8.0));
  const circulationCrit =
    Boolean(ab.circulation_shock_or_hypoperfusion) ||
    (sbpMmhg !== null && sbpMmhg < 90.0) ||
    (mapMmhg !== null && mapMmhg < 65.0) ||
    (shockIndex !== null && shockIndex >= 1.0);
  const disabilityCrit =
    Boolean(ab.disability_acute_altered_mental) ||
    (gcsTotal !== null && gcsTotal <= 12) ||
    avpu === "P" ||
    avpu === "U";
  const hypoglycemiaCrit = glucose !== null && glucose < 70.0;
  const abcdeCritical = airwayCrit || breathingCrit || circulationCrit || disabilityCrit || hypoglycemiaCrit;

  const statVitalAlerts: MandatoryStatActionSpec[] = [];
  if (hypoglycemiaCrit) {
    statVitalAlerts.push({
      id: "stat_hypoglycemia_dextrose_rescue",
      name: "Hipoglucemia aguda (<70 mg/dL): administrar dextrosa IV / glucagón INMEDIATO",
      category: "life_saving_stat",
      reason_es:
        "Glucemia capilar <70 mg/dL registrada en signos vitales: corregir hipoglucemia de inmediato antes de escalar antiepilépticos o atribuir alteración del sensorio a otra etiología.",
      turnaround_hours: 0.02,
      feeds_pascal_rx_labs: [],
    });
  }
  if (airwayCrit) {
    statVitalAlerts.push({
      id: "stat_abcde_airway_protection",
      name: "Vía aérea comprometida / GCS ≤8: permeabilizar vía aérea, O2 alto flujo y preparar vía aérea avanzada",
      category: "life_saving_stat",
      reason_es:
        "Depresión severa del sensorio o compromiso de vía aérea: estabilización ABCDE paralela al estudio diagnóstico.",
      turnaround_hours: 0.02,
      feeds_pascal_rx_labs: [],
    });
  }
  if (circulationCrit) {
    statVitalAlerts.push({
      id: "stat_abcde_hemodynamic_stabilization",
      name: "Inestabilidad hemodinámica / shock: acceso vascular, monitorización continua y soporte ABCDE",
      category: "life_saving_stat",
      reason_es:
        "PAS <90 mmHg, PAM <65 mmHg, índice de shock ≥1.0 o signos clínicos de hipoperfusión: el retraso diagnóstico-terapéutico incrementa severamente la mortalidad (motor eleva tasa de demora aguda).",
      turnaround_hours: 0.05,
      feeds_pascal_rx_labs: ["heart_rate_bpm"],
    });
  }

  const axes: string[] = [];
  if (airwayCrit) axes.push("A");
  if (breathingCrit) axes.push("B");
  if (circulationCrit) axes.push("C");
  if (disabilityCrit) axes.push("D");
  if (hypoglycemiaCrit) axes.push("G");

  const vitalsEnteredCount = [
    tempC,
    hrBpm,
    rrBpm,
    sbpMmhg,
    spo2Pct,
    gcsTotal !== null ? gcsTotal : avpu,
    glucose,
  ].filter((x) => x !== null).length;

  return {
    vitals_entered_count: vitalsEnteredCount,
    bmi,
    map_mmhg: mapMmhg,
    pulse_pressure_pct: pulsePressurePct,
    shock_index: shockIndex,
    sf_ratio: sfRatio,
    qsofa_interval: qsofaInterval,
    news2_interval: news2Interval,
    abcde_critical: abcdeCritical,
    abcde_triggered_axes: axes,
    derived_concept_findings: derivedFindings,
    derived_modifiers: derivedModifiers as PatientModifiers,
    stat_vital_alerts: statVitalAlerts,
  };
}

export function deriveCriteriaPrefill(
  cube: DiseaseCubeV2,
  setting: CareSettingDx,
  pdf: Readonly<Record<string, Readonly<Record<string, FindingObservationState>>>>,
  pdt: Readonly<Record<string, Readonly<Record<string, TestResultInput>>>>,
  modifiers: PatientModifiers,
  demographics?: PatientDemographics | null,
  bedsideVitals?: BedsideVitalsInput | null,
  manualPerDiseaseCriteria?: Readonly<Record<string, Readonly<Record<string, CriteriaItemAnswer>>>>,
): Record<string, Record<string, CriteriaItemAnswer>> {
  const ageYears = cleanNum(demographics?.age_years);
  const rrBpm = cleanNum(bedsideVitals?.rr_bpm);
  const sbpMmhg = cleanNum(bedsideVitals?.sbp_mmhg);
  const dbpMmhg = cleanNum(bedsideVitals?.dbp_mmhg);

  const out: Record<string, Record<string, CriteriaItemAnswer>> = {};
  for (const did of Object.keys(cube.diseases).sort(cmpAscii)) {
    const auto: Record<string, CriteriaItemAnswer> = {};
    const fmap = pdf[did] ?? {};
    const tmap = pdt[did] ?? {};

    if (did === "community_acquired_pneumonia") {
      if (fmap.acute_confusion === "present") auto.confusion_new = "true";
      else if (fmap.acute_confusion === "absent") auto.confusion_new = "false";
      if (fmap.tachypnea_ge_30 === "present" || (rrBpm !== null && rrBpm >= 30.0)) auto.respiratory_rate_ge_30 = "true";
      else if (fmap.tachypnea_ge_30 === "absent" || (rrBpm !== null && rrBpm < 30.0)) auto.respiratory_rate_ge_30 = "false";
      if (
        fmap.hypotension_sbp_lt_90 === "present" ||
        (sbpMmhg !== null && sbpMmhg < 90.0) ||
        (dbpMmhg !== null && dbpMmhg <= 60.0)
      ) {
        auto.blood_pressure_low = "true";
      } else if (
        fmap.hypotension_sbp_lt_90 === "absent" ||
        (sbpMmhg !== null && sbpMmhg >= 90.0 && (dbpMmhg === null || dbpMmhg > 60.0))
      ) {
        auto.blood_pressure_low = "false";
      }
      if ((ageYears !== null && ageYears >= 65.0) || modifiers.age_ge_75_or_frail === true) auto.age_ge_65 = "true";
      else if (ageYears !== null && ageYears < 65.0) auto.age_ge_65 = "false";
    } else if (did === "convulsive_status_epilepticus") {
      if (fmap.continuous_gtc_ge_5min === "present") auto.seizure_duration_ge_5min = "true";
      else if (fmap.continuous_gtc_ge_5min === "absent") auto.seizure_duration_ge_5min = "false";
    } else if (did === "heart_failure_reduced_ef") {
      const hfSym = [
        "orthopnea",
        "paroxysmal_nocturnal_dyspnea",
        "elevated_jvp_hepatojugular",
        "s3_gallop",
        "pulmonary_crackles",
        "peripheral_edema_weight_gain",
        "acute_hypoxemia_spo2_lt_90",
      ];
      if (hfSym.some((k) => fmap[k] === "present")) auto.symptoms_or_signs_hf = "true";
      if (tmap.transthoracic_echocardiogram === "positive") auto.lvef_le_40 = "true";
      else if (tmap.transthoracic_echocardiogram === "negative") auto.lvef_le_40 = "false";
      const bnp = tmap.nt_probnp;
      if (typeof bnp === "number" && Number.isFinite(bnp)) {
        const bnpCut = setting === "outpatient" ? 125.0 : 300.0;
        auto.elevated_natriuretic_peptides = bnp >= bnpCut ? "true" : "false";
      } else if (
        bnp === "300_to_age_cutoff" ||
        bnp === "age_cutoff_to_5000" ||
        bnp === "300_to_899" ||
        bnp === "900_to_1799" ||
        bnp === "1800_to_5000" ||
        bnp === "gt_5000"
      ) {
        auto.elevated_natriuretic_peptides = "true";
      } else if (bnp === "lt_300") {
        auto.elevated_natriuretic_peptides = "false";
      }
      if (tmap.lung_ultrasound_b_lines === "positive" || tmap.chest_xray_congestion === "positive") {
        auto.objective_congestion_imaging_hemo = "true";
      }
    } else if (did === "invasive_pulmonary_aspergillosis") {
      if (
        modifiers.host_immune_status === "severe_neutropenia_hsct" ||
        modifiers.host_immune_status === "non_neutropenic_ic"
      ) {
        auto.host_factor_present = "true";
      }
      if (tmap.hrct_chest === "positive") auto.ct_compatible_lesion = "true";
      else if (tmap.hrct_chest === "negative") auto.ct_compatible_lesion = "false";
      if (
        tmap.bal_galactomannan === "1_0_to_2_99" ||
        tmap.bal_galactomannan === "ge_3_0" ||
        tmap.serum_galactomannan === "positive" ||
        tmap.bal_aspergillus_pcr_or_culture === "positive"
      ) {
        auto.mycological_gm_or_pcr_or_culture = "true";
      }
    } else if (did === "major_depressive_disorder") {
      if (fmap.depressed_mood_2w === "present") auto.core_depressed_mood = "true";
      else if (fmap.depressed_mood_2w === "absent") auto.core_depressed_mood = "false";
      if (fmap.anhedonia_2w === "present") auto.core_anhedonia = "true";
      else if (fmap.anhedonia_2w === "absent") auto.core_anhedonia = "false";
      if (fmap.suicidal_ideation_or_plan === "present") auto.suicidality = "true";
      else if (fmap.suicidal_ideation_or_plan === "absent") auto.suicidality = "false";
    }

    const merged: Record<string, CriteriaItemAnswer> = { ...auto };
    for (const [k, v] of Object.entries(manualPerDiseaseCriteria?.[did] ?? {})) {
      merged[k] = v;
    }
    if (Object.keys(merged).length > 0) out[did] = merged;
  }
  return out;
}

export function estimateDiseaseRxCoupling(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  baselineDrugIds?: readonly string[] | null,
  allergies?: readonly (AllergyId | string)[] | null,
): DiseaseRxCouplingSummary {
  const lp = disease.clinical_loss_profile!;
  const baseFull = Number(lp.default_tx_harm_full_clu);
  const baseEmp = Number(lp.default_tx_harm_emp_clu);
  const bIds = Array.from(new Set((baselineDrugIds ?? []).filter((d) => Boolean(PASCAL_RX_DRUG_CATALOG[d])))).sort(cmpAscii);
  const aIds = Array.from(new Set((allergies ?? []).filter((a) => Boolean(ALLERGY_ATC_PREFIX_MAP[a])))).sort(cmpAscii);

  if (bIds.length === 0 && aIds.length === 0) {
    return {
      effective_rx_line_harm_full_clu: baseFull,
      effective_rx_line_harm_emp_clu: baseEmp,
      harm_delta_full_clu: 0.0,
      harm_delta_emp_clu: 0.0,
      alerts: [],
      safe_alternative_line_label_es: null,
      all_1l_blocked: false,
    };
  }

  const bSet = new Set(bIds);
  const bTags = new Set<string>();
  const bAtcs: Array<{ id: string; atc: readonly string[] }> = [];
  for (const bid of bIds) {
    const info = PASCAL_RX_DRUG_CATALOG[bid];
    for (const tag of info.tags) bTags.add(tag);
    bAtcs.push({ id: bid, atc: info.atc });
  }

  const schemes = disease.treatment_schemes ?? [];
  const scenario = schemes.find((s) => s.care_settings.includes(setting)) ?? schemes[0];
  const lines = scenario?.lines ?? [];

  const seenAlertIds = new Set<string>();
  const allAlerts: DiseaseDrugAlert[] = [];
  const addAlert = (
    id: string,
    severity: DiseaseDrugAlert["severity"],
    message: string,
    drugs: readonly string[],
    guidelineRef: string | null = null,
  ) => {
    if (seenAlertIds.has(id)) return;
    seenAlertIds.add(id);
    allAlerts.push({
      id,
      severity,
      matched_drugs: Array.from(new Set(drugs)).sort(cmpAscii),
      message,
      guideline_ref: guidelineRef,
    });
  };

  for (const gr of disease.drug_disease_guardrails ?? []) {
    if ((gr.requires_proposed_drug_ids ?? []).length > 0) continue;
    const matched: string[] = [];
    for (const tid of gr.trigger_drug_ids) {
      if (bSet.has(tid)) matched.push(tid);
    }
    for (const ba of bAtcs) {
      for (const pref of gr.trigger_atc_prefixes) {
        if (ba.atc.some((c) => c.startsWith(pref))) matched.push(ba.id);
      }
    }
    if (matched.length > 0) {
      addAlert(gr.id, gr.severity, gr.message, matched, gr.guideline_ref ?? null);
    }
  }

  const lineSevs: Array<{ line: (typeof lines)[number]; sev: "CLEAN" | "CAUTION" | "BLOCKED" }> = [];
  for (const ln of lines) {
    const propIds = new Set<string>();
    const propAtcs: Array<{ name: string; atc: readonly string[] }> = [];
    const propTags = new Set<string>();
    for (const dr of ln.regimen_drugs) {
      propAtcs.push({ name: dr.drug_name_es, atc: dr.atc });
      const pid = dr.pascal_concomitant_link.pascal_rx_drug_id;
      if (pid) {
        propIds.add(pid);
        for (const tag of PASCAL_RX_DRUG_CATALOG[pid]?.tags ?? []) propTags.add(tag);
      }
    }

    let lnSev: "CLEAN" | "CAUTION" | "BLOCKED" = "CLEAN";

    for (const gr of disease.drug_disease_guardrails ?? []) {
      const req = gr.requires_proposed_drug_ids ?? [];
      if (req.length === 0 || !req.some((r) => propIds.has(r))) continue;
      const matched: string[] = [];
      for (const tid of gr.trigger_drug_ids) {
        if (bSet.has(tid)) matched.push(tid);
      }
      for (const ba of bAtcs) {
        for (const pref of gr.trigger_atc_prefixes) {
          if (ba.atc.some((c) => c.startsWith(pref))) matched.push(ba.id);
        }
      }
      if (matched.length > 0) {
        const propMatched = req.filter((r) => propIds.has(r)).sort(cmpAscii);
        addAlert(gr.id, gr.severity, gr.message, [...matched, ...propMatched], gr.guideline_ref ?? null);
        if (gr.severity === "CONTRAINDICATED" || gr.severity === "AVOID") lnSev = "BLOCKED";
        else if (lnSev === "CLEAN") lnSev = "CAUTION";
      }
    }

    const combinedTags = new Set([...bTags, ...propTags]);
    for (const hgr of PASCAL_RX_HARD_GUARDRAILS_EMBEDDED) {
      if (
        hgr.required_tags.every((t) => combinedTags.has(t)) &&
        hgr.required_tags.some((t) => propTags.has(t)) &&
        hgr.required_tags.some((t) => bTags.has(t))
      ) {
        addAlert(hgr.id, hgr.severity, hgr.message, [...Array.from(propIds).sort(cmpAscii), ...bIds], null);
        lnSev = "BLOCKED";
      }
    }

    if (propTags.has("QT_KNOWN") && bTags.has("QT_KNOWN")) {
      const qtBase = bIds.filter((bid) => PASCAL_RX_DRUG_CATALOG[bid].tags.includes("QT_KNOWN"));
      const qtProp = Array.from(propIds)
        .sort(cmpAscii)
        .filter((pid) => PASCAL_RX_DRUG_CATALOG[pid]?.tags.includes("QT_KNOWN"));
      addAlert(
        `RX_QT_STACKING_${ln.line_id}`,
        "CAUTION_MONITOR",
        `Suma de prolongación QTc en ${ln.line_label} (${qtProp.join(", ")} + ${qtBase.join(", ")}): monitorizar ECG/K+/Mg2+ o preferir alternativa sin efecto QTc.`,
        [...qtProp, ...qtBase],
        null,
      );
      if (lnSev === "CLEAN") lnSev = "CAUTION";
    }

    for (const al of aIds) {
      const { label_es, atc_prefixes } = ALLERGY_ATC_PREFIX_MAP[al];
      const alMatched = propAtcs
        .filter((p) => p.atc.some((c) => atc_prefixes.some((pref) => c.startsWith(pref))))
        .map((p) => p.name);
      if (alMatched.length > 0) {
        addAlert(
          `ALLERGY_${al.toUpperCase()}_${ln.line_id}`,
          "CONTRAINDICATED",
          `${label_es}: bloquea ${alMatched.join(", ")} en ${ln.line_label}.`,
          alMatched,
          null,
        );
        lnSev = "BLOCKED";
      }
    }

    lineSevs.push({ line: ln, sev: lnSev });
  }

  let firstLines = lineSevs.filter(
    ({ line }) => String(line.line_kind ?? "").startsWith("1L") || line.line_id.includes("1L"),
  );
  if (firstLines.length === 0 && lineSevs.length > 0) firstLines = [lineSevs[0]];

  const all1lBlocked = firstLines.length > 0 && firstLines.every(({ sev }) => sev === "BLOCKED");
  const any1lBlocked = firstLines.some(({ sev }) => sev === "BLOCKED");
  const any1lCaution = firstLines.some(({ sev }) => sev === "CAUTION");
  const cleanAlt = lineSevs.find(({ sev }) => sev === "CLEAN")?.line.line_label ?? null;

  let deltaFull = 0.0;
  let deltaEmp = 0.0;
  if (all1lBlocked) {
    deltaFull = 8.0;
    deltaEmp = 2.0;
  } else if (any1lBlocked) {
    deltaFull = 2.5;
    deltaEmp = 0.5;
  } else if (any1lCaution) {
    deltaFull = 1.5;
    deltaEmp = 0.3;
  }

  return {
    effective_rx_line_harm_full_clu: baseFull + deltaFull,
    effective_rx_line_harm_emp_clu: baseEmp + deltaEmp,
    harm_delta_full_clu: deltaFull,
    harm_delta_emp_clu: deltaEmp,
    alerts: allAlerts,
    safe_alternative_line_label_es: any1lBlocked || any1lCaution ? cleanAlt : null,
    all_1l_blocked: all1lBlocked,
  };
}

export interface EvaluateExplorerPoolOptions {
  readonly conceptFindings?: Readonly<Record<string, FindingObservationState>>;
  readonly conceptTests?: Readonly<Record<string, TestResultInput>>;
  readonly patientModifiers?: PatientModifiers;
  readonly perDiseaseCriteria?: Readonly<Record<string, Readonly<Record<string, CriteriaItemAnswer>>>>;
  readonly diseaseFilterIds?: readonly string[] | null;
  readonly chiefComplaintId?: string | null;
  readonly demographics?: PatientDemographics | null;
  readonly bedsideVitals?: BedsideVitalsInput | null;
  readonly abcdeFlags?: AbcdePrimaryFlags | null;
  readonly onsetTempo?: OnsetTempoId | null;
  readonly informantReliability?: InformantReliability;
  readonly baselineDrugIds?: readonly string[] | null;
  readonly allergies?: readonly (AllergyId | string)[] | null;
}

const DEC_PRIO: Readonly<Record<DiagnosticDecisionEnum, number>> = {
  EMPIRIC_TREAT_AND_TEST: 0,
  RULED_IN_TREAT: 1,
  TEST_TO_VALIDATE: 2,
  RULED_OUT_EXCLUDE: 3,
};

export function evaluateExplorerPool(
  cube: DiseaseCubeV2,
  setting: CareSettingDx,
  options: EvaluateExplorerPoolOptions = {},
): ExplorerPoolResponseV2 {
  if (!VALID_CARE_SETTINGS.has(setting)) {
    throw new Error(`Invalid setting '${setting}'`);
  }

  const ec = cube.explorer_concepts;
  const ccMap = new Map<string, ChiefComplaintSpec>(
    (ec?.chief_complaints ?? []).map((cc) => [cc.complaint_id, cc]),
  );
  let activeCc: ChiefComplaintSpec | null = null;
  if (options.chiefComplaintId && options.chiefComplaintId !== "cc_open_pool") {
    const found = ccMap.get(options.chiefComplaintId);
    if (!found) {
      throw new Error(`Unknown chief_complaint_id '${options.chiefComplaintId}'`);
    }
    activeCc = found;
  }
  const normalizedCcId = activeCc ? activeCc.complaint_id : "cc_open_pool";

  const tempoMap = new Map<string, OnsetTempoSpec>(
    (ec?.onset_tempo_strata ?? []).map((t) => [t.tempo_id, t]),
  );
  let activeTempo: OnsetTempoSpec | null = null;
  if (options.onsetTempo && options.onsetTempo !== "unknown") {
    const found = tempoMap.get(options.onsetTempo);
    if (!found) {
      throw new Error(`Unknown onset_tempo '${options.onsetTempo}'`);
    }
    activeTempo = found;
  }
  const normalizedTempo: OnsetTempoId = activeTempo ? activeTempo.tempo_id : "unknown";
  const informantReliability: InformantReliability = options.informantReliability ?? "reliable";

  const catalog = buildExplorerConceptCatalog(cube);
  const catById = new Map<string, ExplorerConceptCatalogEntry>(catalog.map((c) => [c.concept_id, c]));

  // 0. Compile continuous bedside vitals, ABCDE & demographics
  const vitalsSummary = compileBedsideVitals(
    options.bedsideVitals,
    options.abcdeFlags,
    options.demographics,
    options.patientModifiers,
  );
  const effModifiers: Record<string, boolean | string | undefined> = { ...(options.patientModifiers ?? {}) };
  for (const [mk, mv] of Object.entries(vitalsSummary.derived_modifiers)) {
    if (effModifiers[mk] === undefined) effModifiers[mk] = mv;
  }

  const cFindings: Record<string, FindingObservationState> = { ...vitalsSummary.derived_concept_findings };
  for (const [k, v] of Object.entries(options.conceptFindings ?? {})) {
    if (v !== "unknown" && v !== null && v !== undefined) {
      cFindings[k] = v;
    }
  }
  const cTests = options.conceptTests ?? {};
  const pdf: Record<string, Record<string, FindingObservationState>> = {};
  const pdt: Record<string, Record<string, TestResultInput>> = {};

  // 1. Fan-out findings: shared concepts first, then specific concepts (honoring target_propagation)
  const findingKeys = Object.keys(cFindings).sort((a, b) => {
    const sa = Object.keys(catById.get(a)?.disease_targets ?? {}).length > 1 ? 0 : 1;
    const sb = Object.keys(catById.get(b)?.disease_targets ?? {}).length > 1 ? 0 : 1;
    if (sa !== sb) return sa - sb;
    return cmpAscii(a, b);
  });
  for (const cid of findingKeys) {
    const val = cFindings[cid];
    if (val === "unknown" || val === null || val === undefined) continue;
    const entry = catById.get(cid);
    if (!entry || entry.kind !== "finding") {
      throw new Error(`Unknown explorer finding concept '${cid}'`);
    }
    const propRules = entry.target_propagation ?? {};
    for (const [did, nativeId] of Object.entries(entry.disease_targets)) {
      const prop = propRules[did] ?? "bidirectional";
      if (prop === "present_only" && val !== "present") continue;
      pdf[did] = pdf[did] ?? {};
      pdf[did][nativeId] = val;
    }
  }

  // 2. Fan-out tests
  for (const cid of Object.keys(cTests).sort(cmpAscii)) {
    const val = cTests[cid];
    if (val === "not_done" || val === "unknown" || val === null || val === undefined) continue;
    const entry = catById.get(cid);
    if (!entry || entry.kind !== "test") {
      throw new Error(`Unknown explorer test concept '${cid}'`);
    }
    for (const [did, nativeId] of Object.entries(entry.disease_targets)) {
      pdt[did] = pdt[did] ?? {};
      pdt[did][nativeId] = val;
    }
  }

  // 2B. Unified No-Imputation criteria prefill
  const mergedCriteria = deriveCriteriaPrefill(
    cube,
    setting,
    pdf,
    pdt,
    effModifiers as PatientModifiers,
    options.demographics,
    options.bedsideVitals,
    options.perDiseaseCriteria,
  );
  const ageYears = cleanNum(options.demographics?.age_years);
  const abcdeCritical = vitalsSummary.abcde_critical;
  const hasRxInputs = (options.baselineDrugIds?.length ?? 0) > 0 || (options.allergies?.length ?? 0) > 0;

  // 3. Evaluate all compatible diseases in pool (+ semiology-only H-CCLR checkpoint + Rx coupling)
  const diseases = cube.diseases;
  const allowedSet = options.diseaseFilterIds ? new Set(options.diseaseFilterIds) : null;
  const evals = new Map<string, HypothesisEvaluationResponseV2>();
  const semOnlyEvals = new Map<string, ReturnType<typeof runHcclr>>();
  const rxCouplings = new Map<string, DiseaseRxCouplingSummary>();
  const criteriaSummariesByDid = new Map<string, CriteriaEvaluationResponse[]>();

  for (const did of Object.keys(diseases).sort(cmpAscii)) {
    if (allowedSet && !allowedSet.has(did)) continue;
    const d = diseases[did];
    if (!d.pretest_priors_by_setting?.[setting]) continue;

    let extraItems: ExtraEvidenceItem[] | undefined;
    if (activeTempo && activeTempo.disease_sslr[did]) {
      const sslr = activeTempo.disease_sslr[did];
      extraItems = [
        {
          id: `hpi_temporal_course:${activeTempo.tempo_id}`,
          source_kind: "finding",
          state: activeTempo.tempo_id,
          axis: "temporal_course",
          r_g: 0.0,
          lr_used: { low: Number(sslr.low), high: Number(sslr.high) },
          beta: SKJ_BETA_SEMIOLOGY,
          eta: GRADE_EPIST_ETA.C,
          e_spec: 0.0,
        },
      ];
    }

    const rxC = estimateDiseaseRxCoupling(d, setting, options.baselineDrugIds, options.allergies);
    rxCouplings.set(did, rxC);

    evals.set(
      did,
      evaluateHypothesisV2(d, setting, pdt[did] ?? {}, {
        findingResults: pdf[did],
        patientModifiers: effModifiers as PatientModifiers,
        criteriaAnswers: mergedCriteria[did],
        rxLineHarmFullClu: hasRxInputs ? rxC.effective_rx_line_harm_full_clu : undefined,
        rxLineHarmEmpClu: hasRxInputs ? rxC.effective_rx_line_harm_emp_clu : undefined,
        cubeVersion: cube.cube_version,
        ageYears,
        informantReliability,
        abcdeCritical,
        extraEvidenceItems: extraItems,
      }),
    );
    semOnlyEvals.set(
      did,
      runHcclr(d, setting, {}, pdf[did], effModifiers as PatientModifiers, undefined, {
        ageYears,
        informantReliability,
        extraEvidenceItems: extraItems,
      }),
    );

    const csums: CriteriaEvaluationResponse[] = [];
    const dCritAns = mergedCriteria[did] ?? {};
    for (const crit of d.diagnostic_criteria ?? []) {
      const validCIds = new Set(crit.items.map((it) => it.id));
      const scoped: Record<string, CriteriaItemAnswer> = {};
      for (const [k, v] of Object.entries(dCritAns)) {
        if (validCIds.has(k)) scoped[k] = v;
      }
      csums.push(evaluateDiagnosticCriteria(d, crit.id, scoped, cube.cube_version));
    }
    criteriaSummariesByDid.set(did, csums);
  }

  // 4. Partition into active, ruled-out-by-evidence, and background
  const activeHypotheses: ExplorerHypothesisEntry[] = [];
  const ruledOutHypotheses: ExplorerHypothesisEntry[] = [];
  const backgroundHypotheses: ExplorerHypothesisEntry[] = [];

  for (const [did, ev] of evals.entries()) {
    const d = diseases[did];
    const semHc = semOnlyEvals.get(did)!;
    const fLayerById = new Map<string, SemiologyLayer>(
      (d.signs_and_symptoms ?? []).map((f) => [f.id, findingSemiologyLayer(f)]),
    );

    let subjCnt = 0;
    let vitCnt = 0;
    let physCnt = 0;
    let testCnt = 0;
    for (const ae of ev.applied_evidence) {
      if (ae.source_kind === "test") {
        testCnt += 1;
      } else if (ae.id.startsWith("hpi_temporal_course:")) {
        subjCnt += 1;
      } else {
        const lay = fLayerById.get(ae.id) ?? "objective_physical_exam";
        if (lay === "subjective_anamnesis") subjCnt += 1;
        else if (lay === "objective_vitals") vitCnt += 1;
        else physCnt += 1;
      }
    }
    const evByLayer: EvidenceByLayerCounts = {
      antecedents_overrides: ev.applied_spectrum_overrides.length,
      subjective_anamnesis: subjCnt,
      objective_vitals: vitCnt,
      objective_physical_exam: physCnt,
      diagnostic_test: testCnt,
    };

    const evCount = ev.applied_evidence.length + ev.subsumed_evidence.length;
    const hasEvidence =
      evCount > 0 ||
      ev.pascal_badge.active_red_flags.length > 0 ||
      ev.reason_code === "DEFINITIONAL_GOLD_STANDARD_CONFIRMED" ||
      ev.reason_code === "DEFINITIONAL_EXCLUSION";
    const pM = ev.posterior_mid;
    const st = ev.stakes_clu;
    const evpiClu = Math.min(pM * st.l_fn_clu, (1.0 - pM) * st.l_fp_full_clu);
    const logBf = Math.log(Math.max(1e-12, ev.effective_bayes_factor));
    const semLogBf = Math.log(Math.max(1e-12, semHc.effective_bayes_factor));
    const status: ExplorerPoolStatus = !hasEvidence
      ? "UNEXPLORED_BACKGROUND"
      : ev.decision === "RULED_OUT_EXCLUDE"
        ? "RULED_OUT_BY_EVIDENCE"
        : "ACTIVE_MATCH";

    const row: ExplorerHypothesisEntry = {
      disease_id: did,
      name_es: d.name_es,
      icd11_code: d.taxonomy.icd11.code,
      chapter_code: d.taxonomy.icd11.chapter_code,
      diagnostic_paradigm: d.diagnostic_paradigm,
      pool_status: status,
      evidence_match_count: evCount,
      evidence_by_layer: evByLayer,
      log_bayes_factor: logBf,
      semiology_log_bayes_factor: semLogBf,
      evpi_clu: evpiClu,
      pretest_probability: ev.pretest_probability,
      after_semiology_probability: semHc.posterior_probability,
      posterior_probability: ev.posterior_probability,
      posterior_mid: pM,
      decision: ev.decision,
      reason_code: ev.reason_code,
      pascal_badge: ev.pascal_badge,
      clu_cuts: ev.clu_cuts,
      stakes_clu: ev.stakes_clu,
      applied_evidence: ev.applied_evidence,
      subsumed_evidence: ev.subsumed_evidence,
      applied_spectrum_overrides: ev.applied_spectrum_overrides,
      criteria_summaries: criteriaSummariesByDid.get(did) ?? [],
      rx_coupling: rxCouplings.get(did)!,
    };
    if (status === "ACTIVE_MATCH") activeHypotheses.push(row);
    else if (status === "RULED_OUT_BY_EVIDENCE") ruledOutHypotheses.push(row);
    else backgroundHypotheses.push(row);
  }

  activeHypotheses.sort((a, b) => {
    const dp = DEC_PRIO[a.decision] - DEC_PRIO[b.decision];
    if (dp !== 0) return dp;
    if (b.posterior_mid !== a.posterior_mid) return b.posterior_mid - a.posterior_mid;
    return cmpAscii(a.disease_id, b.disease_id);
  });
  ruledOutHypotheses.sort((a, b) => {
    if (b.posterior_mid !== a.posterior_mid) return b.posterior_mid - a.posterior_mid;
    return cmpAscii(a.disease_id, b.disease_id);
  });
  backgroundHypotheses.sort((a, b) => {
    if (b.posterior_mid !== a.posterior_mid) return b.posterior_mid - a.posterior_mid;
    return cmpAscii(a.disease_id, b.disease_id);
  });

  // 5. Coexistence alerts across all syndromes
  const seenPairs = new Set<string>();
  const coexistenceAlerts: Array<{ readonly diseases: readonly [string, string]; readonly clinical_note_es: string }> = [];
  for (const sid of Object.keys(cube.syndromes ?? {}).sort(cmpAscii)) {
    const syn = cube.syndromes[sid];
    for (const pair of syn.coexistence_pairs ?? []) {
      const [d1, d2] = pair.diseases;
      const key = cmpAscii(d1, d2) <= 0 ? `${d1}|${d2}` : `${d2}|${d1}`;
      if (seenPairs.has(key)) continue;
      const e1 = evals.get(d1);
      const e2 = evals.get(d2);
      if (e1 && e2) {
        const a1 =
          e1.posterior_mid >= e1.stakes_clu.p_star ||
          e1.decision === "RULED_IN_TREAT" ||
          e1.decision === "EMPIRIC_TREAT_AND_TEST";
        const a2 =
          e2.posterior_mid >= e2.stakes_clu.p_star ||
          e2.decision === "RULED_IN_TREAT" ||
          e2.decision === "EMPIRIC_TREAT_AND_TEST";
        if (a1 && a2) {
          seenPairs.add(key);
          coexistenceAlerts.push({ diseases: [d1, d2], clinical_note_es: pair.clinical_note_es });
        }
      }
    }
  }

  // 6. Pool-Wide Joint ENBS for Next Discriminating Subjective, Objective & Test Actions
  // Anti-premature-closure union (MI-4, UX-6)
  const activeIds = activeHypotheses.map((h) => h.disease_id);
  const ruledOutIds = new Set(ruledOutHypotheses.map((h) => h.disease_id));
  let targetIds: string[];
  if (activeCc && activeCc.focus_disease_ids.length > 0) {
    const ccOpen = activeCc.focus_disease_ids.filter((did) => evals.has(did) && !ruledOutIds.has(did));
    const combined = Array.from(new Set([...activeIds, ...ccOpen])).sort(cmpAscii);
    targetIds = combined.length > 0 ? combined : Array.from(evals.keys()).sort(cmpAscii);
  } else if (activeIds.length > 0) {
    targetIds = Array.from(new Set(activeIds)).sort(cmpAscii);
  } else {
    targetIds = Array.from(evals.keys()).sort(cmpAscii);
  }
  const targetSet = new Set<string>(targetIds);

  const doneFindingCids = new Set(
    Object.entries(cFindings)
      .filter(([, v]) => v === "present" || v === "absent")
      .map(([k]) => k),
  );
  const doneTestCids = new Set(
    Object.entries(cTests)
      .filter(([, v]) => v !== "not_done" && v !== "unknown" && v !== "indeterminate" && v !== null && v !== undefined)
      .map(([k]) => k),
  );

  const recommendedPoolFindings: ExplorerPoolActionRec[] = [];
  for (const c of catalog) {
    if (c.kind !== "finding" || doneFindingCids.has(c.concept_id)) continue;
    let sumEvsi = 0.0;
    let maxBurden = 0.0;
    const covered: string[] = [];
    for (const did of Object.keys(c.disease_targets).sort(cmpAscii)) {
      if (!targetSet.has(did)) continue;
      const nativeId = c.disease_targets[did];
      const match = evals.get(did)?.recommended_next_findings.find((r) => r.id === nativeId);
      if (match) {
        sumEvsi += match.evsi_pascal_clu;
        maxBurden = Math.max(maxBurden, match.test_burden_clu);
        covered.push(did);
      }
    }
    if (covered.length > 0) {
      const enbs = sumEvsi - maxBurden;
      recommendedPoolFindings.push({
        concept_id: c.concept_id,
        label_es: c.label_es,
        kind: "finding",
        semiology_layer: c.semiology_layer,
        exam_system: c.exam_system,
        exam_technique: c.exam_technique,
        domain: c.domain,
        is_bundle: false,
        diseases_informed: covered,
        joint_evsi_clu: sumEvsi,
        shared_burden_clu: maxBurden,
        joint_enbs_clu: enbs,
        turnaround_hours: 0.02,
        invasiveness: "non_invasive",
        is_actionable: enbs > 0.0,
      });
    }
  }
  recommendedPoolFindings.sort((a, b) => {
    if (b.joint_enbs_clu !== a.joint_enbs_clu) return b.joint_enbs_clu - a.joint_enbs_clu;
    return cmpAscii(a.concept_id, b.concept_id);
  });

  const recommendedPoolSubjective = recommendedPoolFindings.filter(
    (r) => r.semiology_layer === "subjective_anamnesis",
  );
  const recommendedPoolObjective = recommendedPoolFindings.filter(
    (r) => r.semiology_layer === "objective_vitals" || r.semiology_layer === "objective_physical_exam",
  );

  const recommendedPoolTests: ExplorerPoolActionRec[] = [];
  for (const b of ec?.modality_bundles ?? []) {
    let sumEvsi = 0.0;
    let maxBurden = 0.0;
    const covered: string[] = [];
    for (const did of Object.keys(b.disease_targets).sort(cmpAscii)) {
      if (!targetSet.has(did)) continue;
      const nativeId = b.disease_targets[did];
      const match = evals.get(did)?.recommended_next_tests.find((r) => r.id === nativeId);
      if (match) {
        sumEvsi += match.evsi_pascal_clu;
        maxBurden = Math.max(maxBurden, match.test_burden_clu);
        covered.push(did);
      }
    }
    if (covered.length >= 2) {
      const enbs = sumEvsi - maxBurden;
      recommendedPoolTests.push({
        concept_id: b.bundle_id,
        label_es: b.label_es,
        kind: "test",
        semiology_layer: "diagnostic_test",
        exam_system: "diagnostic_test",
        exam_technique: "diagnostic_test",
        domain: b.domain,
        is_bundle: true,
        diseases_informed: covered,
        joint_evsi_clu: sumEvsi,
        shared_burden_clu: maxBurden,
        joint_enbs_clu: enbs,
        turnaround_hours: Number(b.turnaround_hours),
        invasiveness: b.invasiveness,
        is_actionable: enbs > 0.0,
      });
    }
  }

  for (const c of catalog) {
    if (c.kind !== "test" || doneTestCids.has(c.concept_id)) continue;
    for (const did of Object.keys(c.disease_targets).sort(cmpAscii)) {
      if (!targetSet.has(did)) continue;
      const nativeId = c.disease_targets[did];
      const match = evals.get(did)?.recommended_next_tests.find((r) => r.id === nativeId);
      if (match) {
        recommendedPoolTests.push({
          concept_id: c.concept_id,
          label_es: c.label_es,
          kind: "test",
          semiology_layer: "diagnostic_test",
          exam_system: "diagnostic_test",
          exam_technique: "diagnostic_test",
          domain: c.domain,
          is_bundle: false,
          diseases_informed: [did],
          joint_evsi_clu: match.evsi_pascal_clu,
          shared_burden_clu: match.test_burden_clu,
          joint_enbs_clu: match.enbs_2step_clu,
          turnaround_hours: match.turnaround_hours,
          invasiveness: match.invasiveness,
          is_actionable: match.enbs_2step_clu > 0.0,
        });
      }
    }
  }
  recommendedPoolTests.sort((a, b) => {
    if (b.joint_enbs_clu !== a.joint_enbs_clu) return b.joint_enbs_clu - a.joint_enbs_clu;
    return cmpAscii(a.concept_id, b.concept_id);
  });

  // Semiology coverage summary
  let activeAntecedents = 0;
  for (const val of Object.values(effModifiers)) {
    if ((typeof val === "boolean" && val) || (typeof val === "string" && val !== "" && val !== "unknown" && val !== "immunocompetent")) {
      activeAntecedents += 1;
    }
  }
  activeAntecedents += (options.baselineDrugIds ?? []).filter((d) => Boolean(PASCAL_RX_DRUG_CATALOG[d])).length;
  activeAntecedents += (options.allergies ?? []).filter((a) => Boolean(ALLERGY_ATC_PREFIX_MAP[a])).length;

  let subjEntered = activeTempo ? 1 : 0;
  let vitEntered = 0;
  let physEntered = 0;
  for (const cid of doneFindingCids) {
    const lay = catById.get(cid)?.semiology_layer;
    if (lay === "subjective_anamnesis") subjEntered += 1;
    else if (lay === "objective_vitals") vitEntered += 1;
    else if (lay === "objective_physical_exam") physEntered += 1;
  }
  vitEntered = Math.max(vitalsSummary.vitals_entered_count, vitEntered);

  // 7. Unique mandatory STAT actions across active hypotheses + vital/ABCDE STAT alerts
  const seenStat = new Set<string>();
  const statActions: MandatoryStatActionSpec[] = [];
  for (const va of vitalsSummary.stat_vital_alerts) {
    if (!seenStat.has(va.id)) {
      seenStat.add(va.id);
      statActions.push(va);
    }
  }
  for (const h of activeHypotheses) {
    for (const sa of evals.get(h.disease_id)?.mandatory_stat_actions ?? []) {
      if (!seenStat.has(sa.id)) {
        seenStat.add(sa.id);
        statActions.push(sa);
      }
    }
  }
  statActions.sort((a, b) => cmpAscii(a.id, b.id));

  const totalActiveEvpi = activeHypotheses.reduce((acc, h) => acc + h.evpi_clu, 0.0);
  const totalPoolEvpi =
    totalActiveEvpi +
    ruledOutHypotheses.reduce((acc, h) => acc + h.evpi_clu, 0.0) +
    backgroundHypotheses.reduce((acc, h) => acc + h.evpi_clu, 0.0);

  const audit = computeAuditEnvelope(
    {
      kind: "explorer_pool_v2",
      setting,
      chief_complaint: normalizedCcId,
      onset_tempo: normalizedTempo,
      abcde_critical: abcdeCritical,
      active: activeHypotheses.map((h) => [h.disease_id, h.decision, fmt6(h.posterior_mid)]),
      ruled_out: ruledOutHypotheses.map((h) => [h.disease_id, fmt6(h.posterior_mid)]),
      top_finding: recommendedPoolFindings[0]?.concept_id ?? "none",
      top_test: recommendedPoolTests[0]?.concept_id ?? "none",
      active_evpi: fmt6(totalActiveEvpi),
    },
    cube.cube_version,
  );

  return {
    setting,
    chief_complaint_id: normalizedCcId,
    onset_tempo: normalizedTempo,
    informant_reliability: informantReliability,
    evaluated_pool_size: evals.size,
    vitals_summary: vitalsSummary,
    derived_criteria_prefill: mergedCriteria,
    semiology_coverage: {
      active_antecedents_count: activeAntecedents,
      subjective_count: subjEntered,
      objective_vitals_count: vitEntered,
      objective_physical_count: physEntered,
      tests_count: doneTestCids.size,
    },
    active_hypotheses: activeHypotheses,
    ruled_out_hypotheses: ruledOutHypotheses,
    background_hypotheses: backgroundHypotheses,
    coexistence_alerts: coexistenceAlerts,
    recommended_pool_findings: recommendedPoolFindings,
    recommended_pool_subjective: recommendedPoolSubjective,
    recommended_pool_objective: recommendedPoolObjective,
    recommended_pool_tests: recommendedPoolTests,
    mandatory_stat_actions: statActions,
    total_active_evpi_clu: totalActiveEvpi,
    total_pool_evpi_clu: totalPoolEvpi,
    audit_envelope: audit,
  };
}
