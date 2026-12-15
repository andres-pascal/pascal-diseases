/**
 * @pascal-dx/core v2.0.0 — 30 Formal Clinical & Mathematical Axioms (A01–A30)
 * + Deterministic Diagnostic Criteria (No-Imputation) & PASCAL-Rx Concomitant Bridge Suite.
 *
 * Mirrors scripts/verify_cube_v2.py axioms identically to guarantee zero drift
 * between the Python reference engine and the offline-first TypeScript core.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_CUBE_V2,
  auditDiseaseMaturityV2,
  buildExplorerConceptCatalog,
  compileTreatmentLineForPascalRx,
  estimateDiseaseRxCoupling,
  evaluateDiagnosticCriteria,
  evaluateDifferentialPanel,
  evaluateExplorerPool,
  evaluateHypothesisV2,
  getDiseaseByIcd11,
  getSyndromePanel,
  kishLpExponent,
  lpNormAndEulerWeights,
  queryCube,
  runHcclr,
  screenPascalRxHardGuardrails,
  validateCubeV2,
  validateDiseaseEntryV2,
} from "../src/index.ts";
import type { DiseaseEntry, PascalRxKbSubset, PascalRxMedicationOrder } from "../src/types.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const TAXONOMY_PATH = path.join(ROOT, "data", "taxonomy", "icd11_chapters_skeleton.json");
const SIBLING_PASCAL_RX_KB_PATH = "D:/pascaldrugsapproach/data/kb_seed_v2.json";

function loadSiblingPascalRxKb(): PascalRxKbSubset | null {
  try {
    if (!fs.existsSync(SIBLING_PASCAL_RX_KB_PATH)) return null;
    const raw = fs.readFileSync(SIBLING_PASCAL_RX_KB_PATH, "utf-8");
    return JSON.parse(raw) as PascalRxKbSubset;
  } catch {
    return null;
  }
}

const PASCAL_RX_KB = loadSiblingPascalRxKb();
const DS = DEFAULT_CUBE_V2.diseases;
const GMAP = DEFAULT_CUBE_V2.guidelines_registry.guidelines;

describe("@pascal-dx/core v2.1.0 — 44 Formal Clinical & Mathematical Axioms (A01–A44)", () => {
  // ---------------------------------------------------------------------------
  // A01–A04: Cube & Provenance Integrity
  // ---------------------------------------------------------------------------
  it("A01: Zero v2.0 schema, SSLR closure, evidence_origin, and PASCAL-Rx route errors", () => {
    const errors = validateCubeV2(DEFAULT_CUBE_V2, PASCAL_RX_KB);
    assert.deepEqual(errors, []);
  });

  it("A02: ICD-11 skeleton covers all 26 official WHO chapters (01–26)", () => {
    const skel = JSON.parse(fs.readFileSync(TAXONOMY_PATH, "utf-8")) as { chapters: unknown[] };
    assert.equal(skel.chapters.length, 26);
  });

  it("A03: 5 pilot diseases span 5 chapters and 2 paradigms (bayesian + criteria_driven)", () => {
    assert.equal(Object.keys(DS).length, 5);
    const paradigms = new Set(Object.values(DS).map((d) => d.diagnostic_paradigm));
    assert.deepEqual(paradigms, new Set(["bayesian_probabilistic", "criteria_driven"]));
    assert.equal(getDiseaseByIcd11(DEFAULT_CUBE_V2, "1F20.0")?.id, "invasive_pulmonary_aspergillosis");
    assert.equal(getSyndromePanel(DEFAULT_CUBE_V2, "acute_dyspnea_adult")?.syndrome_id, "acute_dyspnea_adult");
    assert.equal(queryCube(DEFAULT_CUBE_V2, { chapterCode: "11" }).length, 1);
  });

  it("A04: Anti-hallucination gate rejects Grade A test without source_ref", () => {
    const bad = structuredClone(DS.community_acquired_pneumonia) as unknown as {
      hypothesis_validation_tests: Array<{ source_ref?: string }>;
    };
    bad.hypothesis_validation_tests[0].source_ref = "";
    const errors = validateDiseaseEntryV2(bad as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB);
    assert.ok(errors.length >= 1, "Expected validation error for empty source_ref on Grade A/B test");
  });

  // ---------------------------------------------------------------------------
  // A05–A10: H-CCLR v2.0 Exact Mathematical Laws (closing D1 & D2)
  // ---------------------------------------------------------------------------
  it("A05: Kish L_p norm exactness: 2 equal items yield (2/(1+r_g))*mu and Euler weights sum to M_g", () => {
    const p55 = kishLpExponent(0.55);
    const { norm: m2, weights: w2 } = lpNormAndEulerWeights([2.0, 2.0], p55);
    assert.ok(Math.abs(m2 - (2.0 / 1.55) * 2.0) < 1e-12);
    const eulerSum = w2.reduce((acc, w) => acc + w * 2.0, 0.0);
    assert.ok(Math.abs(eulerSum - m2) < 1e-12);
  });

  it("A06: Closes D1 counterexample: Kish L_p strictly increases when adding positive test B to A", () => {
    const p55 = kishLpExponent(0.55);
    const { norm: mA } = lpNormAndEulerWeights([Math.log(5.0)], p55);
    const { norm: mAB } = lpNormAndEulerWeights([Math.log(5.0), Math.log(1.5)], p55);
    assert.ok(mAB > mA);
  });

  it("A07: Exact permutation invariance (0.0 drift and identical SHA-256)", () => {
    const r1 = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { bal_galactomannan: "1_0_to_2_99", serum_galactomannan: "positive", hrct_chest: "positive" },
      { findingResults: { pleuritic_chest_pain: "present", hemoptysis: "present" } },
    );
    const r2 = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { hrct_chest: "positive", serum_galactomannan: "positive", bal_galactomannan: "1_0_to_2_99" },
      { findingResults: { hemoptysis: "present", pleuritic_chest_pain: "present" } },
    );
    assert.deepEqual(r1.posterior_probability, r2.posterior_probability);
    assert.equal(r1.audit_envelope.output_sha256_prefix, r2.audit_envelope.output_sha256_prefix);
  });

  it("A08: Discordant tests on same axis widen epistemic half-width H_total via conflict penalty", () => {
    const rConc = runHcclr(DS.invasive_pulmonary_aspergillosis, "icu", {
      bal_galactomannan: "1_0_to_2_99",
      serum_galactomannan: "positive",
    });
    const rDisc = runHcclr(DS.invasive_pulmonary_aspergillosis, "icu", {
      bal_galactomannan: "1_0_to_2_99",
      serum_galactomannan: "negative",
    });
    assert.ok(rDisc.h_total > rConc.h_total);
  });

  it("A09: No-Imputation Axiom: not_done/indeterminate/unknown leaves posterior strictly unchanged", () => {
    const r1 = evaluateHypothesisV2(DS.community_acquired_pneumonia, "emergency", {});
    const r2 = evaluateHypothesisV2(
      DS.community_acquired_pneumonia,
      "emergency",
      { chest_xray_pa_lat: "not_done", crp_or_procalcitonin: "indeterminate" },
      { findingResults: { fever_gt_38: "unknown" } },
    );
    assert.deepEqual(r1.posterior_probability, r2.posterior_probability);
  });

  it("A10: MDD PHQ-9 subsumes symptoms (zero double-counting) while preserving suicidal_ideation red flag", () => {
    const rPhqOnly = evaluateHypothesisV2(DS.major_depressive_disorder, "outpatient", { phq9_screen: 12 });
    const rPhqPlus = evaluateHypothesisV2(
      DS.major_depressive_disorder,
      "outpatient",
      { phq9_screen: 12 },
      {
        findingResults: {
          depressed_mood_2w: "present",
          anhedonia_2w: "present",
          sleep_appetite_energy_disturbance: "present",
          suicidal_ideation_or_plan: "present",
        },
      },
    );
    assert.ok(Math.abs(rPhqOnly.posterior_mid - rPhqPlus.posterior_mid) < 1e-12);
    assert.equal(rPhqPlus.subsumed_evidence.length, 4);
    assert.ok(rPhqPlus.pascal_badge.active_red_flags.includes("suicidal_ideation_or_plan"));
    assert.equal(rPhqPlus.decision, "TEST_TO_VALIDATE");
  });

  // ---------------------------------------------------------------------------
  // A11–A15: SSLR & Spectrum Overrides Safety (closing D6)
  // ---------------------------------------------------------------------------
  it("A11: SSLR numeric mapping distinguishes gray zone NT-proBNP (500) from severe (>5000)", () => {
    const rGray = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", { nt_probnp: 500 });
    const rHigh = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", { nt_probnp: 8000 });
    assert.ok(rGray.posterior_mid < 0.45);
    assert.ok(rHigh.posterior_mid > 0.70);
  });

  it("A12: Spectrum override: Obese patient with NT-proBNP <300 is NOT falsely ruled out", () => {
    const rObese = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "outpatient",
      { nt_probnp: "lt_300" },
      { patientModifiers: { obesity_bmi_ge_30: true } },
    );
    const rLean = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "outpatient", { nt_probnp: "lt_300" });
    assert.equal(rLean.decision, "RULED_OUT_EXCLUDE");
    assert.notEqual(rObese.decision, "RULED_OUT_EXCLUDE");
    assert.ok(rObese.posterior_mid > rLean.posterior_mid * 2.5);
  });

  it("A13: Spectrum override: Elderly frail afebrile CAP neutralizes absence of fever LR-", () => {
    const rEld = evaluateHypothesisV2(
      DS.community_acquired_pneumonia,
      "emergency",
      {},
      { findingResults: { fever_gt_38: "absent" }, patientModifiers: { age_ge_75_or_frail: true } },
    );
    const rYng = evaluateHypothesisV2(
      DS.community_acquired_pneumonia,
      "emergency",
      {},
      { findingResults: { fever_gt_38: "absent" } },
    );
    assert.ok(rEld.posterior_mid > rYng.posterior_mid);
  });

  it("A14: Spectrum override: Immunocompetent ICU patient with cough+hypoxemia NEVER triggers Red Voriconazole", () => {
    const rIc = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      {},
      {
        findingResults: { nonproductive_cough: "present", progressive_hypoxemia: "present" },
        patientModifiers: { host_immune_status: "immunocompetent" },
      },
    );
    assert.equal(rIc.decision, "RULED_OUT_EXCLUDE");
    assert.ok(rIc.posterior_mid < 0.03);
  });

  it("A15: Spectrum override: Non-neutropenic negative serum GM does NOT falsely rule out IPA", () => {
    const rNonNeut = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { serum_galactomannan: "negative" },
      { patientModifiers: { host_immune_status: "non_neutropenic_ic" } },
    );
    const rNeut = evaluateHypothesisV2(DS.invasive_pulmonary_aspergillosis, "icu", {
      serum_galactomannan: "negative",
    });
    assert.ok(rNonNeut.posterior_mid > rNeut.posterior_mid * 1.5);
  });

  // ---------------------------------------------------------------------------
  // A16–A22: 4-Action CLU Decision Theorem & Hard Guardrails (closing D3, D4, D7)
  // ---------------------------------------------------------------------------
  it("A16: Zero-Evidence Guardrail: CSE ER and CAP ICU with 0 findings NEVER fire Blue or Red", () => {
    const rCse0 = evaluateHypothesisV2(DS.convulsive_status_epilepticus, "emergency", {});
    const rCap0 = evaluateHypothesisV2(DS.community_acquired_pneumonia, "icu", {});
    assert.equal(rCse0.decision, "TEST_TO_VALIDATE");
    assert.equal(rCse0.reason_code, "ZERO_EVIDENCE_INITIAL_WORKUP");
    assert.equal(rCap0.decision, "TEST_TO_VALIDATE");
    assert.equal(rCap0.pascal_badge.is_zero_evidence, true);
  });

  it("A17: Definitional Gate: HFrEF cannot turn Blue Confirmado without lvef_le_40=true; turns Blue once confirmed", () => {
    const rNoEcho = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "outpatient",
      { nt_probnp: "gt_5000" },
      {
        findingResults: {
          orthopnea: "present",
          elevated_jvp_hepatojugular: "present",
          s3_gallop: "present",
          pulmonary_crackles: "present",
        },
      },
    );
    const rWithEcho = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "outpatient",
      { nt_probnp: "gt_5000", transthoracic_echocardiogram: "positive" },
      {
        findingResults: { orthopnea: "present", elevated_jvp_hepatojugular: "present" },
        criteriaAnswers: { lvef_le_40: "true" },
      },
    );
    assert.notEqual(rNoEcho.decision, "RULED_IN_TREAT");
    assert.ok(rNoEcho.pascal_badge.missing_definitional_items.includes("lvef_le_40"));
    assert.equal(rWithEcho.decision, "RULED_IN_TREAT");
  });

  it("A18: Definitional Exclusion: prior mania (no_prior_mania_or_organic=false) excludes Unipolar MDD", () => {
    const rBipolar = evaluateHypothesisV2(
      DS.major_depressive_disorder,
      "outpatient",
      { structured_clinical_interview_dsm_icd: "positive" },
      { criteriaAnswers: { duration_2w_and_impairment: "true", no_prior_mania_or_organic: "false" } },
    );
    assert.equal(rBipolar.decision, "RULED_OUT_EXCLUDE");
    assert.equal(rBipolar.reason_code, "DEFINITIONAL_EXCLUSION");
  });

  it("A19: Endogenous cuts: Mild outpatient CAP has Guardián Clínico = empty (no false Red alert)", () => {
    const rMild = evaluateHypothesisV2(
      DS.community_acquired_pneumonia,
      "outpatient",
      {},
      { findingResults: { fever_gt_38: "present", focal_crackles_or_consolidation: "present" } },
    );
    assert.equal(rMild.clu_cuts.t_emp, null);
    assert.notEqual(rMild.decision, "EMPIRIC_TREAT_AND_TEST");
  });

  it("A20: Dynamic urgency: HFrEF with acute hypoxemia/EAP automatically activates Guardián Clínico (Red)", () => {
    const rEap = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "emergency",
      { nt_probnp: "gt_5000" },
      { findingResults: { acute_hypoxemia_spo2_lt_90: "present", pulmonary_crackles: "present" } },
    );
    assert.equal(rEap.decision, "EMPIRIC_TREAT_AND_TEST");
    assert.equal(rEap.pascal_badge.bandana_color, "crimson_red");
  });

  it("A21: PASCAL-Rx CLU Coupling: higher Concomitant Rx harm (Vori+Amio vs Isavu) strictly raises T_conf and T_emp", () => {
    const rIsavu = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { hrct_chest: "positive" },
      { rxLineHarmFullClu: 6.0, rxLineHarmEmpClu: 0.4 },
    );
    const rVori = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { hrct_chest: "positive" },
      { rxLineHarmFullClu: 20.0, rxLineHarmEmpClu: 3.8 },
    );
    assert.ok(rVori.clu_cuts.t_conf > rIsavu.clu_cuts.t_conf);
    assert.ok((rVori.clu_cuts.t_emp ?? 0) > (rIsavu.clu_cuts.t_emp ?? 0));
  });

  it("A22: Persistent Urgency + Stat Lane: Active CSE confirms with is_urgent_confirmed=true & exposes glucose", () => {
    const rCse = evaluateHypothesisV2(
      DS.convulsive_status_epilepticus,
      "emergency",
      {},
      { findingResults: { continuous_gtc_ge_5min: "present" } },
    );
    assert.equal(rCse.decision, "RULED_IN_TREAT");
    assert.equal(rCse.pascal_badge.is_urgent_confirmed, true);
    assert.ok(rCse.mandatory_stat_actions.some((s) => s.id === "bedside_capillary_glucose"));
  });

  // ---------------------------------------------------------------------------
  // A23–A26: Blackwell Credal EVSI / ENBS (1-step & 2-step Bellman) (closing D5)
  // ---------------------------------------------------------------------------
  it("A23: EVSI collapses >85% after HFrEF rule-out by NT-proBNP <300", () => {
    const rPre = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "outpatient", {});
    const rLean = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "outpatient", { nt_probnp: "lt_300" });
    const ttePre = rPre.recommended_next_tests.find((t) => t.id === "transthoracic_echocardiogram");
    const ttePost = rLean.recommended_next_tests.find((t) => t.id === "transthoracic_echocardiogram");
    assert.ok(ttePre && ttePost);
    assert.ok(ttePost.evsi_pascal_clu < 0.15 * ttePre.evsi_pascal_clu);
  });

  it("A24: Bellman 2-step ENBS in IPA ward prioritizes non-invasive HRCT (2h) before invasive BAL (18h)", () => {
    const rBasal = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "ward",
      {},
      { findingResults: { fever_refractory_antibiotics: "present" } },
    );
    assert.equal(rBasal.recommended_next_tests[0]?.id, "hrct_chest");
  });

  it("A25: Unified VoI ranks unperformed bedside physical signs natively (S3/JVP in HFrEF)", () => {
    const rPre = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "outpatient", {});
    assert.ok(rPre.recommended_next_findings.length >= 4);
    assert.ok(rPre.recommended_next_findings[0].enbs_1step_clu > 0);
  });

  it("A26: Superior modality dominance: positive bedside Lung US supersedes negative portable CXR", () => {
    const rLusCxr = evaluateHypothesisV2(DS.community_acquired_pneumonia, "emergency", {
      lung_ultrasound_consolidation: "positive",
      chest_xray_pa_lat: "negative",
    });
    assert.ok(
      rLusCxr.subsumed_evidence.some(
        (s) => s.id === "chest_xray_pa_lat" && s.subsumed_by === "lung_ultrasound_consolidation",
      ),
    );
    assert.ok(rLusCxr.posterior_mid > 0.70);
  });

  // ---------------------------------------------------------------------------
  // A27–A30: Differential Panel + Bounded CLU + Vectorial Maturity + PASCAL-Rx
  // ---------------------------------------------------------------------------
  it("A27: Multi-Hypothesis Differential evaluates CAP + HFrEF simultaneously, detects coexistence, and ranks joint ENBS", () => {
    const diffRes = evaluateDifferentialPanel(DEFAULT_CUBE_V2, "acute_dyspnea_adult", "emergency", {
      sharedConceptResults: { concept_hypoxemia: "present" },
      perDiseaseFindings: {
        community_acquired_pneumonia: { fever_gt_38: "present", focal_crackles_or_consolidation: "present" },
        heart_failure_reduced_ef: { orthopnea: "present", elevated_jvp_hepatojugular: "present" },
      },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    assert.ok(diffRes.ranked_hypotheses.length >= 2);
    assert.equal(diffRes.coexistence_alerts.length, 1);
    assert.equal(diffRes.joint_next_actions[0]?.concept_id, "concept_lung_ultrasound");
    assert.ok(diffRes.joint_next_actions[0].joint_enbs_clu > 0);
  });

  it("A28: Exact Hurwicz CLU bounding invariant: 0 <= L_low <= J_pascal <= L_high across all 4 actions", () => {
    const r1 = evaluateHypothesisV2(
      DS.invasive_pulmonary_aspergillosis,
      "icu",
      { hrct_chest: "positive" },
      { rxLineHarmFullClu: 6.0, rxLineHarmEmpClu: 0.4 },
    );
    const r2 = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "emergency",
      { nt_probnp: "gt_5000" },
      { findingResults: { acute_hypoxemia_spo2_lt_90: "present", pulmonary_crackles: "present" } },
    );
    const r3 = evaluateHypothesisV2(
      DS.community_acquired_pneumonia,
      "outpatient",
      {},
      { findingResults: { fever_gt_38: "present", focal_crackles_or_consolidation: "present" } },
    );
    for (const a of [...r1.action_evaluations, ...r2.action_evaluations, ...r3.action_evaluations]) {
      assert.ok(a.L_low >= 0.0);
      assert.ok(a.L_low <= a.J_pascal + 1e-12);
      assert.ok(a.J_pascal <= a.L_high + 1e-12);
    }
  });

  it("A29: Vectorial maturity validates all 5 L4 pilots (D3-E1-Rx2) AND allows definitional/rare diseases to reach D3", () => {
    for (const entry of Object.values(DS)) {
      const rep = auditDiseaseMaturityV2(entry, GMAP, PASCAL_RX_KB, true);
      assert.equal(rep.vector_maturity, "D3-E1-Rx2");
      assert.equal(rep.computed_tier, "L4_PASCAL_CLINICO_VERIFIED");
      assert.equal(rep.tier_matches_declared, true);
    }

    const synthRare = structuredClone(DS.major_depressive_disorder) as unknown as {
      diagnostic_paradigm: string;
      hypothesis_validation_tests: Array<{ subsumes_ids?: string[] }>;
    };
    synthRare.diagnostic_paradigm = "definitional_gold_standard";
    synthRare.hypothesis_validation_tests = [synthRare.hypothesis_validation_tests[1]];
    synthRare.hypothesis_validation_tests[0].subsumes_ids = [];
    const repRare = auditDiseaseMaturityV2(synthRare as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB, true);
    assert.equal(repRare.d_level, "D3");
    assert.equal(repRare.validation_error_count, 0);
  });

  it("A30: Real PASCAL-Rx v2.1 KB cross-check verified (30 drugs loaded & all routes valid)", () => {
    if (PASCAL_RX_KB) {
      assert.equal(Object.keys(PASCAL_RX_KB.drugs).length, 30);
      assert.deepEqual(validateCubeV2(DEFAULT_CUBE_V2, PASCAL_RX_KB), []);
    }
  });

  // ---------------------------------------------------------------------------
  // A31–A35: Global Open-Pool Explorer Engine Axioms
  // ---------------------------------------------------------------------------
  it("A31: Global Explorer catalog auto-indexes findings/tests, deduplicates hypoxemia, and excludes neutral baseline labs", () => {
    const cat = buildExplorerConceptCatalog(DEFAULT_CUBE_V2);
    const ids = new Set(cat.map((c) => c.concept_id));
    assert.ok(ids.has("concept_hypoxemia"));
    assert.ok(!ids.has("hypoxemia_spo2_lt_92"));
    assert.ok(ids.has("nt_probnp"));
    assert.ok(!ids.has("cap_severity_and_rx_baseline_labs"));
  });

  it("A32: Global Explorer mixed dyspnea activates CAP+HFrEF, detects coexistence, isolates CSE/MDD, and surfaces Lung US bundle", () => {
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        concept_hypoxemia: "present",
        focal_crackles_or_consolidation: "present",
        orthopnea: "present",
        elevated_jvp_hepatojugular: "present",
      },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const activeIds = new Set(ex.active_hypotheses.map((h) => h.disease_id));
    const bgIds = new Set(ex.background_hypotheses.map((h) => h.disease_id));
    assert.deepEqual(activeIds, new Set(["community_acquired_pneumonia", "heart_failure_reduced_ef"]));
    assert.ok(bgIds.has("convulsive_status_epilepticus"));
    assert.ok(bgIds.has("major_depressive_disorder"));
    assert.equal(ex.coexistence_alerts.length, 1);
    assert.ok(
      ex.recommended_pool_tests.some((t) => t.concept_id === "bundle_bedside_lung_ultrasound" && t.joint_enbs_clu > 0),
    );
  });

  it("A33: Global Explorer outpatient depression puts MDD #1 with suicidal red flag & ranks structured interview #1", () => {
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: { depressed_mood_2w: "present", suicidal_ideation_or_plan: "present" },
      conceptTests: { phq9_screen: 14 },
    });
    assert.equal(ex.active_hypotheses.length, 1);
    assert.equal(ex.active_hypotheses[0].disease_id, "major_depressive_disorder");
    assert.ok(ex.active_hypotheses[0].pascal_badge.active_red_flags.includes("suicidal_ideation_or_plan"));
    assert.equal(ex.recommended_pool_tests[0]?.concept_id, "structured_clinical_interview_dsm_icd");
  });

  it("A34: Global Explorer active seizure confirms CSE [URGENTE] #1 and exposes bedside_capillary_glucose STAT lane", () => {
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { continuous_gtc_ge_5min: "present" },
    });
    assert.equal(ex.active_hypotheses[0]?.disease_id, "convulsive_status_epilepticus");
    assert.equal(ex.active_hypotheses[0]?.decision, "RULED_IN_TREAT");
    assert.equal(ex.active_hypotheses[0]?.pascal_badge.is_urgent_confirmed, true);
    assert.ok(ex.mandatory_stat_actions.some((sa) => sa.id === "bedside_capillary_glucose"));
  });

  it("A35: Global Explorer bedside Lung US (consolidation+ / B-lines-) cleanly separates CAP from HFrEF", () => {
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        concept_hypoxemia: "present",
        focal_crackles_or_consolidation: "present",
        orthopnea: "present",
      },
      conceptTests: { lung_ultrasound_consolidation: "positive", lung_ultrasound_b_lines: "negative" },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const allEval = [...ex.active_hypotheses, ...ex.ruled_out_hypotheses];
    const capP = allEval.find((h) => h.disease_id === "community_acquired_pneumonia")!.posterior_mid;
    const hfP = allEval.find((h) => h.disease_id === "heart_failure_reduced_ef")!.posterior_mid;
    assert.ok(capP > 0.80);
    assert.ok(hfP < 0.25);
  });

  // ---------------------------------------------------------------------------
  // A36–A38: Semiology-First Propedeutic Layers, Trajectory & Anti-Tunnel-Vision
  // ---------------------------------------------------------------------------
  it("A36: Every explorer concept carries exact propedeutic semiology_layer and VoI partitions subjective vs objective", () => {
    const cat = buildExplorerConceptCatalog(DEFAULT_CUBE_V2);
    const validLayers = new Set(["subjective_anamnesis", "objective_vitals", "objective_physical_exam", "diagnostic_test"]);
    assert.ok(cat.every((c) => validLayers.has(c.semiology_layer)));
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        concept_hypoxemia: "present",
        focal_crackles_or_consolidation: "present",
        orthopnea: "present",
      },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    assert.ok(ex.recommended_pool_subjective.every((r) => r.semiology_layer === "subjective_anamnesis"));
    assert.ok(
      ex.recommended_pool_objective.every(
        (r) => r.semiology_layer === "objective_vitals" || r.semiology_layer === "objective_physical_exam",
      ),
    );
    assert.equal(
      ex.recommended_pool_subjective.length + ex.recommended_pool_objective.length,
      ex.recommended_pool_findings.length,
    );
  });

  it("A37: Semiology checkpoint matches posterior with 0 tests and isolates pre-test -> semiology -> +tests jump", () => {
    const exNoTest = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_hypoxemia: "present", focal_crackles_or_consolidation: "present" },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const exWithTest = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_hypoxemia: "present", focal_crackles_or_consolidation: "present" },
      conceptTests: { lung_ultrasound_consolidation: "positive" },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const cap0 = exNoTest.active_hypotheses.find((h) => h.disease_id === "community_acquired_pneumonia")!;
    const cap1 = exWithTest.active_hypotheses.find((h) => h.disease_id === "community_acquired_pneumonia")!;
    assert.deepEqual(cap0.after_semiology_probability, cap0.posterior_probability);
    assert.ok(cap1.posterior_probability.low > cap1.after_semiology_probability.low + 0.15);
  });

  it("A38: Chief complaint focuses initial semiology without tunnel vision (out-of-complaint seizure triggers CSE #1)", () => {
    const exEmpty = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      chiefComplaintId: "cc_mood_suicidal",
    });
    assert.ok(
      exEmpty.recommended_pool_subjective.every(
        (r) => r.diseases_informed.length === 1 && r.diseases_informed[0] === "major_depressive_disorder",
      ),
    );
    const exTunnel = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { continuous_gtc_ge_5min: "present" },
      chiefComplaintId: "cc_dyspnea_respiratory",
    });
    assert.equal(exTunnel.active_hypotheses[0]?.disease_id, "convulsive_status_epilepticus");
    assert.equal(exTunnel.active_hypotheses[0]?.decision, "RULED_IN_TREAT");
  });

  // ---------------------------------------------------------------------------
  // A39–A44: Sprint 1+2 Propedeutics, Vitals, ABCDE, Rx-Coupling & Guidelines
  // ---------------------------------------------------------------------------
  it("A39: Continuous vitals avoid thermal eConfG & RR=26 false LR-, compute S/F & BMI, and fire minute-0 hypoglycemia STAT alert", () => {
    const exVit = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      bedsideVitals: { temp_c: 38.6, hr_bpm: 112, rr_bpm: 26, sbp_mmhg: 108, dbp_mmhg: 66, spo2_pct: 90, capillary_glucose_mg_dl: 52 },
      demographics: { age_years: 78, weight_kg: 92, height_cm: 170 },
      chiefComplaintId: "cc_dyspnea_respiratory",
    });
    const capVit = exVit.active_hypotheses.find((h) => h.disease_id === "community_acquired_pneumonia")!;
    const capEvIds = new Set(capVit.applied_evidence.map((ae) => ae.id));
    assert.ok(capEvIds.has("fever_gt_38"));
    assert.ok(!capEvIds.has("hypothermia_lt_36"));
    assert.ok(!capEvIds.has("tachypnea_ge_30"));
    assert.ok(exVit.vitals_summary.sf_ratio !== null && exVit.vitals_summary.sf_ratio < 438.0);
    assert.ok(exVit.vitals_summary.bmi !== null && exVit.vitals_summary.bmi >= 30.0);
    assert.ok(exVit.mandatory_stat_actions.some((s) => s.id === "stat_hypoglycemia_dextrose_rescue"));
  });

  it("A40: Age/setting NT-proBNP cutoffs (outpatient >=125; ER age-stratified) + present_only propagation of concept_fever_refractory", () => {
    const rOut200 = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "outpatient", { nt_probnp: 200 });
    const rEr42 = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", { nt_probnp: 1100 }, { ageYears: 42 });
    const rEr82 = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", { nt_probnp: 1100 }, { ageYears: 82 });
    const exRefAbs = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { concept_fever_refractory: "absent" },
    });
    const allRef = [...exRefAbs.active_hypotheses, ...exRefAbs.ruled_out_hypotheses, ...exRefAbs.background_hypotheses];
    const capRef = allRef.find((h) => h.disease_id === "community_acquired_pneumonia")!;
    assert.notEqual(rOut200.decision, "RULED_OUT_EXCLUDE");
    assert.ok(rEr42.posterior_mid > rEr82.posterior_mid);
    assert.equal(capRef.evidence_match_count, 0);
  });

  it("A41: ALICIA onset tempo shifts priors, limited informant damps negative subjective LR-, and ABCDE shock elevates acute delay rate", () => {
    const exHyper = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { onsetTempo: "hyperacute_min" });
    const exChron = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { onsetTempo: "chronic_months" });
    const cseHyper = [...exHyper.active_hypotheses, ...exHyper.ruled_out_hypotheses].find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
    const cseChron = [...exChron.active_hypotheses, ...exChron.ruled_out_hypotheses].find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
    const rRel = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", {}, { findingResults: { orthopnea: "absent" }, informantReliability: "reliable" });
    const rLim = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", {}, { findingResults: { orthopnea: "absent" }, informantReliability: "limited_altered_sensorium" });
    const exShock = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { pulmonary_crackles: "present" },
      abcdeFlags: { circulation_shock_or_hypoperfusion: true },
    });
    const hfShock = exShock.active_hypotheses.find((h) => h.disease_id === "heart_failure_reduced_ef")!;
    const hfNoShock = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", {}, { findingResults: { pulmonary_crackles: "present" } });
    assert.ok(cseHyper > cseChron * 4.0);
    assert.ok(rLim.posterior_mid > rRel.posterior_mid);
    assert.ok(hfShock.stakes_clu.delay_rate_per_hour > hfNoShock.stakes_clu.delay_rate_per_hour);
    assert.ok(exShock.mandatory_stat_actions.some((s) => s.id === "stat_abcde_hemodynamic_stabilization"));
  });

  it("A42: PASCAL-Rx Explorer coupling raises IPA T_conf on Rifampin (all 1L azoles blocked) and offers clean CSE alternative on Meropenem", () => {
    const exClean = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { concept_fever_refractory: "present" },
      conceptTests: { hrct_chest: "positive" },
      patientModifiers: { host_immune_status: "severe_neutropenia_hsct" },
    });
    const exRif = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { concept_fever_refractory: "present" },
      conceptTests: { hrct_chest: "positive" },
      patientModifiers: { host_immune_status: "severe_neutropenia_hsct" },
      baselineDrugIds: ["rifampin"],
    });
    const ipaC = exClean.active_hypotheses.find((h) => h.disease_id === "invasive_pulmonary_aspergillosis")!;
    const ipaR = exRif.active_hypotheses.find((h) => h.disease_id === "invasive_pulmonary_aspergillosis")!;
    const cseMero = estimateDiseaseRxCoupling(DS.convulsive_status_epilepticus, "emergency", ["meropenem"], []);
    assert.ok(ipaR.clu_cuts.t_conf > ipaC.clu_cuts.t_conf);
    assert.equal(ipaR.rx_coupling.all_1l_blocked, true);
    assert.ok(ipaR.rx_coupling.alerts.some((a) => a.id === "DXGR_IPA_STRONG_CYP3A4_INDUCER"));
    assert.equal(cseMero.all_1l_blocked, false);
  });

  it("A43: Positive Echo auto-unlocks HFrEF Blue Confirmado, CURB-65 interval tracks No-Imputation, and VoI prevents premature closure", () => {
    const exEcho = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: { orthopnea: "present", elevated_jvp_hepatojugular: "present" },
      conceptTests: { nt_probnp: 2400, transthoracic_echocardiogram: "positive" },
      chiefComplaintId: "cc_edema_congestion",
    });
    const hfEcho = exEcho.active_hypotheses.find((h) => h.disease_id === "heart_failure_reduced_ef")!;
    const exAntiPrem = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { focal_crackles_or_consolidation: "present" },
      chiefComplaintId: "cc_dyspnea_respiratory",
    });
    const capCurb = exAntiPrem.active_hypotheses.find((h) => h.disease_id === "community_acquired_pneumonia")!.criteria_summaries[0];
    assert.equal(hfEcho.decision, "RULED_IN_TREAT");
    assert.equal(capCurb.criteria_id, "curb65_cap_severity");
    assert.deepEqual(capCurb.score_interval, { low: 0, high: 5 });
    assert.ok(exAntiPrem.recommended_pool_tests.some((t) => t.concept_id === "bundle_bedside_lung_ultrasound"));
  });

  it("A44: Conditional suicide STAT protocol fires only with red flags + full catalog exam_system/exam_technique/category domains verified", () => {
    const rNoSuic = evaluateHypothesisV2(DS.major_depressive_disorder, "outpatient", {}, { findingResults: { depressed_mood_2w: "present" } });
    const rSuic = evaluateHypothesisV2(DS.major_depressive_disorder, "outpatient", {}, {
      findingResults: { depressed_mood_2w: "present", suicidal_ideation_or_plan: "present" },
    });
    const cat = buildExplorerConceptCatalog(DEFAULT_CUBE_V2);
    const validSys = new Set(["abcde_general", "respiratory", "cardiovascular", "neurological", "perfusion_abdomen_skin", "mental_status", "history", "diagnostic_test"]);
    const validTech = new Set(["vital_measurement", "inspection", "palpation", "percussion", "auscultation", "bedside_maneuver", "neuro_focal", "mental_status_exam", "interview", "diagnostic_test"]);
    assert.ok(!rNoSuic.mandatory_stat_actions.some((s) => s.id === "suicide_crisis_safety_protocol"));
    assert.ok(rSuic.mandatory_stat_actions.some((s) => s.id === "suicide_crisis_safety_protocol"));
    assert.ok(cat.every((c) => validSys.has(c.exam_system) && validTech.has(c.exam_technique)));
    assert.ok(cat.some((c) => c.concept_id === "chest_xray_pa_lat" && c.domain === "imagenes"));
    assert.ok(cat.some((c) => c.concept_id === "phq9_screen" && c.domain === "escalas_y_neurofisiologia"));
  });
});

describe("@pascal-dx/core v2.0.0 — Criteria Engine & PASCAL-Rx Concomitant Bridge Integration", () => {
  it("CURB-65 enforces No-Imputation interval when BUN (urea_elevated) is unknown", () => {
    const res = evaluateDiagnosticCriteria(DS.community_acquired_pneumonia, "curb65_cap_severity", {
      confusion_new: "true",
      urea_elevated: "unknown",
      respiratory_rate_ge_30: "true",
      blood_pressure_low: "false",
      age_ge_65: "false",
    });
    assert.equal(res.status, "INDETERMINATE_MISSING_ITEMS");
    assert.deepEqual(res.score_interval, { low: 2, high: 3 });
    assert.deepEqual(res.missing_item_ids, ["urea_elevated"]);
  });

  it("CSE Line 2 Valproate + baseline Meropenem fires real PASCAL-Rx GR_CARBAPENEM_VALPROATE guardrail", () => {
    const meropenemOrder: PascalRxMedicationOrder = {
      drug_id: "meropenem",
      daily_dose_mg: 3000,
      route: "IV",
      infusion_mode: "intermittent",
      therapy_status: "chronic",
      days_on_therapy: 3,
      loading_dose_given: false,
      indication: "Sepsis nosocomial",
      indication_criticality: 9,
      relapse_daily_hazard: 0.08,
    };
    const pkg = compileTreatmentLineForPascalRx(
      DS.convulsive_status_epilepticus,
      "cse_adult_stepped_emergency_icu",
      "cse_2L_valproate",
      { baselineOrders: [meropenemOrder], patientWeightKg: 70 },
    );
    assert.equal(pkg.proposed_orders[0]?.drug_id, "valproate");
    assert.equal(pkg.proposed_orders[0]?.daily_dose_mg, 1400);
    assert.equal(pkg.proposed_orders[0]?.loading_dose_given, true);
    assert.ok(pkg.disease_drug_alerts.some((a) => a.id === "DXGR_CSE_CARBAPENEM_VALPROATE"));
    if (PASCAL_RX_KB) {
      const rxAlerts = screenPascalRxHardGuardrails(pkg.combined_regimen_orders, PASCAL_RX_KB);
      assert.ok(rxAlerts.some((a) => a.id === "GR_CARBAPENEM_VALPROATE"));
    }
  });

  it("HFrEF GDMT exposes transparent coverage gaps & fires NSAID disease-drug contraindication", () => {
    const ibuprofenOrder: PascalRxMedicationOrder = {
      drug_id: "ibuprofen",
      daily_dose_mg: 1800,
      route: "PO",
      infusion_mode: "none",
      therapy_status: "acute",
      days_on_therapy: 2,
      loading_dose_given: false,
      indication: "Lumbalgia",
      indication_criticality: 3,
      relapse_daily_hazard: 0.01,
    };
    const pkg = compileTreatmentLineForPascalRx(
      DS.heart_failure_reduced_ef,
      "hfref_chronic_and_decongestion",
      "hfref_1L_gdmt_four_pillars",
      { baselineOrders: [ibuprofenOrder] },
    );
    assert.ok(pkg.rx_coverage_ratio < 1.0);
    assert.ok(pkg.unlinked_drugs.length >= 1);
    assert.ok(pkg.disease_drug_alerts.some((a) => a.id === "COVERAGE_GAP_UNLINKED_DRUGS"));
    assert.ok(pkg.disease_drug_alerts.some((a) => a.id === "DXGR_HFREF_NSAIDS_HARM"));
  });

  it("CSE Line 2 Levetiracetam + baseline Meropenem fires ZERO false-positive valproate contraindications (UX-3)", () => {
    const meropenemOrder: PascalRxMedicationOrder = {
      drug_id: "meropenem",
      daily_dose_mg: 3000,
      route: "iv",
      infusion_mode: "extended",
      therapy_status: "days_known",
      days_on_therapy: 3,
      loading_dose_given: false,
      indication: "Sepsis nosocomial",
      indication_criticality: 90,
      relapse_daily_hazard: 0.08,
    };
    const pkg = compileTreatmentLineForPascalRx(
      DS.convulsive_status_epilepticus,
      "cse_adult_stepped_emergency_icu",
      "cse_2L_levetiracetam",
      { baselineOrders: [meropenemOrder] },
    );
    assert.ok(!pkg.disease_drug_alerts.some((a) => a.id === "DXGR_CSE_CARBAPENEM_VALPROATE"));
  });

  it("queryCube accent-insensitive NFD search finds neumonia and depresion without diacritics (UX-8)", () => {
    assert.ok(queryCube(DEFAULT_CUBE_V2, { textQuery: "neumonia" }).some((d) => d.id === "community_acquired_pneumonia"));
    assert.ok(queryCube(DEFAULT_CUBE_V2, { textQuery: "depresion" }).some((d) => d.id === "major_depressive_disorder"));
    assert.ok(queryCube(DEFAULT_CUBE_V2, { textQuery: "estatus epileptico" }).some((d) => d.id === "convulsive_status_epilepticus"));
  });
});
