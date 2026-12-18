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
import { performance } from "node:perf_hooks";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_CUBE_V2,
  PASCAL_RX_DRUG_CATALOG,
  SEMIOLOGY_DICTIONARY_V1,
  SEMIOLOGY_PULL_CLUSTERS_V1,
  auditDiseaseMaturityV2,
  buildEngineCoreFromCube,
  buildExplorerConceptCatalog,
  compileBedsideVitals,
  compileCubeIndex,
  compileNarrativeIndex,
  compileTreatmentLineForPascalRx,
  createShardedCubeStore,
  deriveCriteriaPrefillForDisease,
  estimateDiseaseRxCoupling,
  evaluateDiagnosticCriteria,
  evaluateDifferentialPanel,
  evaluateExplorerPool,
  evaluateHypothesisV2,
  getDiseaseByIcd11,
  getInsertPhraseForConcept,
  getPullSuggestionsForCluster,
  getSyndromePanel,
  inferTagsFromAtc,
  kishLpExponent,
  lookupSemiologyDoc,
  lpNormAndEulerWeights,
  parseClinicalNarrative,
  queryCube,
  runHcclr,
  scanNarrativeSecondLook,
  screenPascalRxHardGuardrails,
  spanishClinicalMetaphone,
  suggestClinicalTerms,
  validateSemiologyPullClustersV1,
  validateCubeV2,
  validateDiseaseEntryV2,
  validateSemiologyDictionaryV1,
} from "../src/index.ts";
import type { DiseaseCubeV2, DiseaseEntry, PascalRxKbSubset, PascalRxMedicationOrder } from "../src/types.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const TAXONOMY_PATH = path.join(ROOT, "data", "taxonomy", "icd11_chapters_skeleton.json");
const VIGNETTES_PATH = path.join(ROOT, "data", "vignettes", "pilot_vignettes_v2.json");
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
const CMAP = DEFAULT_CUBE_V2.citations_registry?.citations ?? null;

describe("@pascal-dx/core v2.4.0 — 65 Formal Clinical, Statistical, Scaling & Ola 1A Axioms (A01–A65)", () => {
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

  it("A03: Seed diseases (>=10) span >=6 chapters and >=2 paradigms (bayesian + criteria_driven)", () => {
    assert.ok(Object.keys(DS).length >= 10);
    const chapters = new Set(Object.values(DS).map((d) => d.taxonomy.icd11.chapter_code));
    assert.ok(chapters.size >= 6);
    const paradigms = new Set(Object.values(DS).map((d) => d.diagnostic_paradigm));
    assert.ok(paradigms.has("bayesian_probabilistic") && paradigms.has("criteria_driven"));
    assert.equal(getDiseaseByIcd11(DEFAULT_CUBE_V2, "1F20.0")?.id, "invasive_pulmonary_aspergillosis");
    assert.equal(getSyndromePanel(DEFAULT_CUBE_V2, "acute_dyspnea_adult")?.syndrome_id, "acute_dyspnea_adult");
    assert.ok(queryCube(DEFAULT_CUBE_V2, { chapterCode: "11" }).length >= 3);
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
      editorial_governance?: unknown;
    };
    synthRare.diagnostic_paradigm = "definitional_gold_standard";
    synthRare.hypothesis_validation_tests = [synthRare.hypothesis_validation_tests[1]];
    synthRare.hypothesis_validation_tests[0].subsumes_ids = [];
    delete synthRare.editorial_governance;
    const repRare = auditDiseaseMaturityV2(synthRare as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB, true, CMAP);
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
    assert.ok(activeIds.has("community_acquired_pneumonia"));
    assert.ok(activeIds.has("heart_failure_reduced_ef"));
    assert.ok(bgIds.has("convulsive_status_epilepticus"));
    assert.ok(bgIds.has("major_depressive_disorder"));
    assert.ok(
      ex.coexistence_alerts.some(
        (ca) => ca.diseases.includes("community_acquired_pneumonia") && ca.diseases.includes("heart_failure_reduced_ef"),
      ),
    );
    assert.ok(
      ex.recommended_pool_tests.some((t) => t.concept_id === "bundle_bedside_lung_ultrasound" && t.joint_enbs_clu > 0),
    );
  });

  it("A33: Global Explorer outpatient depression puts MDD #1 with Bipolar differential active, suicidal red flag & joint DSM mood interview #1", () => {
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: { depressed_mood_2w: "present", suicidal_ideation_or_plan: "present" },
      conceptTests: { phq9_screen: 14 },
    });
    assert.equal(ex.active_hypotheses[0]?.disease_id, "major_depressive_disorder");
    assert.ok(ex.active_hypotheses.some((h) => h.disease_id === "bipolar_disorder"));
    assert.ok(ex.active_hypotheses[0].pascal_badge.active_red_flags.includes("suicidal_ideation_or_plan"));
    assert.equal(ex.recommended_pool_tests[0]?.concept_id, "bundle_structured_mood_dsm_interview");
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
    const ccMood = DEFAULT_CUBE_V2.explorer_concepts.chief_complaints.find((c) => c.complaint_id === "cc_mood_suicidal");
    const allowedMood = new Set(ccMood ? ccMood.focus_disease_ids : ["major_depressive_disorder", "bipolar_disorder"]);
    assert.ok(exEmpty.recommended_pool_subjective.length >= 1);
    assert.ok(
      exEmpty.recommended_pool_subjective.every((r) => r.diseases_informed.every((did) => allowedMood.has(did))),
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
    const cseHyper = [...exHyper.active_hypotheses, ...exHyper.ruled_out_hypotheses, ...exHyper.background_hypotheses].find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
    const cseChron = [...exChron.active_hypotheses, ...exChron.ruled_out_hypotheses, ...exChron.background_hypotheses].find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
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

  // ---------------------------------------------------------------------------
  // A45–A56: Fase 0 ("Cimientos de Escala") Scaling, Safety & SLA Axioms
  // ---------------------------------------------------------------------------
  it("A45: Disease ID rename invariance: cloned HFrEF yields identical posterior, CLU cuts (<1e-12), and declarative prefill", () => {
    const cloneHf = structuredClone(DS.heart_failure_reduced_ef) as unknown as Record<string, unknown>;
    cloneHf.id = "synth_clone_hfref";
    delete cloneHf.editorial_governance;
    const cloneEntry = cloneHf as unknown as DiseaseEntry;
    const rOrig = evaluateHypothesisV2(
      DS.heart_failure_reduced_ef,
      "outpatient",
      { nt_probnp: 2400, transthoracic_echocardiogram: "positive" },
      { findingResults: { orthopnea: "present" }, ageYears: 68 },
    );
    const rCln = evaluateHypothesisV2(
      cloneEntry,
      "outpatient",
      { nt_probnp: 2400, transthoracic_echocardiogram: "positive" },
      { findingResults: { orthopnea: "present" }, ageYears: 68 },
    );
    const pfOrig = deriveCriteriaPrefillForDisease(
      DS.heart_failure_reduced_ef,
      "outpatient",
      { orthopnea: "present" },
      { nt_probnp: 2400, transthoracic_echocardiogram: "positive" },
      {},
      { age_years: 68 },
      {},
    );
    const pfCln = deriveCriteriaPrefillForDisease(
      cloneEntry,
      "outpatient",
      { orthopnea: "present" },
      { nt_probnp: 2400, transthoracic_echocardiogram: "positive" },
      {},
      { age_years: 68 },
      {},
    );
    assert.ok(Math.abs(rOrig.posterior_mid - rCln.posterior_mid) < 1e-12);
    assert.ok(Math.abs(rOrig.clu_cuts.t_conf - rCln.clu_cuts.t_conf) < 1e-12);
    assert.deepEqual(pfOrig, pfCln);
    assert.equal(pfCln.lvef_le_40, "true");
    assert.equal(pfCln.elevated_natriuretic_peptides, "true");
  });

  it("A46: Disease #6 sharing fever/hypotension/tachypnea/confusion auto-binds to canonical vitals without collision", () => {
    const cubeD6 = structuredClone(DEFAULT_CUBE_V2) as unknown as { diseases: Record<string, unknown> };
    const sepsis = structuredClone(DS.community_acquired_pneumonia) as unknown as Record<string, unknown>;
    sepsis.id = "synth_sepsis_disease6";
    sepsis.name_es = "Sepsis bacteriana (Prueba Enfermedad #6)";
    delete sepsis.editorial_governance;
    cubeD6.diseases.synth_sepsis_disease6 = sepsis;
    const exD6 = evaluateExplorerPool(cubeD6 as unknown as DiseaseCubeV2, "emergency", {
      bedsideVitals: { temp_c: 39.1, rr_bpm: 32, sbp_mmhg: 84, spo2_pct: 89, gcs_total: 13 },
      useFastIndex: true,
    });
    const activeIds = new Set(exD6.active_hypotheses.map((h) => h.disease_id));
    assert.ok(activeIds.has("community_acquired_pneumonia"));
    assert.ok(activeIds.has("synth_sepsis_disease6"));
    assert.equal(exD6.vitals_summary.derived_concept_findings.concept_fever, "present");
    assert.equal(exD6.vitals_summary.derived_concept_findings.concept_hypotension, "present");
  });

  it("A47: Negative-point criteria preserve low <= high on unknown (-2 -> [0,2]) and non-monotonic excluded_item_ids stay sound", () => {
    const synthWells = structuredClone(DS.community_acquired_pneumonia) as unknown as Record<string, unknown>;
    synthWells.diagnostic_criteria = [
      {
        id: "synth_wells_dvt",
        name: "Wells DVT (prueba puntos negativos)",
        source_guideline_ref: "ATS_IDSA_CAP_2019",
        criteria_type: "point_score",
        summary: "Test",
        items: [
          { id: "active_cancer", label: "Cáncer activo", group: "wells", points: 1 },
          { id: "calf_swelling", label: "Edema pantorrilla >3 cm", group: "wells", points: 1 },
          { id: "alt_dx_likely", label: "Diagnóstico alternativo más probable", group: "wells", points: -2 },
        ],
        evaluation_rules: [
          { classification: "Wells >=2", label: "Probable", min_score: 2, clinical_action: "Eco Doppler" },
          { classification: "Wells <2", label: "Improbable", max_score: 1, clinical_action: "Dímero-D" },
        ],
      },
      {
        id: "synth_non_mono",
        name: "Criterio con exclusión (non-monotonic)",
        source_guideline_ref: "ATS_IDSA_CAP_2019",
        criteria_type: "categorical_rules",
        summary: "Test",
        items: [
          { id: "core_sign", label: "Signo nuclear", group: "core" },
          { id: "exclusion_factor", label: "Factor excluyente", group: "excl" },
        ],
        evaluation_rules: [
          {
            classification: "Cumple sin exclusión",
            label: "Cumple",
            required_item_ids: ["core_sign"],
            excluded_item_ids: ["exclusion_factor"],
            clinical_action: "Confirmar",
          },
        ],
      },
    ];
    const wRes = evaluateDiagnosticCriteria(synthWells as unknown as DiseaseEntry, "synth_wells_dvt", {
      active_cancer: "true",
      calf_swelling: "true",
    });
    const nmUnk = evaluateDiagnosticCriteria(synthWells as unknown as DiseaseEntry, "synth_non_mono", {
      core_sign: "true",
    });
    const nmExcl = evaluateDiagnosticCriteria(synthWells as unknown as DiseaseEntry, "synth_non_mono", {
      core_sign: "true",
      exclusion_factor: "true",
    });
    const nmOk = evaluateDiagnosticCriteria(synthWells as unknown as DiseaseEntry, "synth_non_mono", {
      core_sign: "true",
      exclusion_factor: "false",
    });
    assert.deepEqual(wRes.score_interval, { low: 0, high: 2 });
    assert.equal(wRes.status, "INDETERMINATE_MISSING_ITEMS");
    assert.equal(nmUnk.status, "INDETERMINATE_MISSING_ITEMS");
    assert.equal(nmExcl.status, "NOT_MET");
    assert.equal(nmOk.status, "DETERMINATE");
  });

  it("A48: Validator V2/V3/V8/V10 blocks subsumes & implies cycles, SSLR incoherence, withdrawn guidelines, and editorial payload tamper", () => {
    const badCyc = structuredClone(DS.major_depressive_disorder) as unknown as {
      editorial_governance?: unknown;
      hypothesis_validation_tests: Array<{ subsumes_ids?: string[] }>;
    };
    delete badCyc.editorial_governance;
    badCyc.hypothesis_validation_tests[0].subsumes_ids = ["structured_clinical_interview_dsm_icd"];
    badCyc.hypothesis_validation_tests[1].subsumes_ids = ["phq9_screen"];

    const badTamper = structuredClone(DS.community_acquired_pneumonia) as unknown as {
      pretest_priors_by_setting: { emergency: { low: number } };
    };
    badTamper.pretest_priors_by_setting.emergency.low = 0.09;

    const badSslr = structuredClone(DS.community_acquired_pneumonia) as unknown as {
      editorial_governance?: unknown;
      hypothesis_validation_tests: Array<{ strata?: Array<{ p_given_no_disease: number }> }>;
    };
    delete badSslr.editorial_governance;
    badSslr.hypothesis_validation_tests[2].strata![2].p_given_no_disease = 0.05;

    const badGmap = structuredClone(GMAP) as unknown as Record<string, { status: string }>;
    badGmap.ATS_IDSA_CAP_2019.status = "withdrawn";

    const badCubeCyc = structuredClone(DEFAULT_CUBE_V2) as unknown as {
      explorer_concepts: { concept_relations: { implies: Array<{ from: string; to: string }> } };
    };
    badCubeCyc.explorer_concepts.concept_relations.implies.push({
      from: "concept_fever",
      to: "concept_fever_refractory",
    });

    assert.ok(validateDiseaseEntryV2(badCyc as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB, CMAP).some((e) => e.includes("V3 cycle")));
    assert.ok(validateDiseaseEntryV2(badTamper as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB, CMAP).some((e) => e.includes("V10 editorial_governance")));
    assert.ok(validateDiseaseEntryV2(badSslr as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB, CMAP).some((e) => e.includes("V2 p1/p0")));
    assert.ok(validateDiseaseEntryV2(DS.community_acquired_pneumonia, badGmap as unknown as typeof GMAP, PASCAL_RX_KB, CMAP).some((e) => e.includes("V8 withdrawn")));
    assert.ok(validateCubeV2(badCubeCyc as unknown as DiseaseCubeV2, PASCAL_RX_KB).some((e) => e.includes("implies DAG")));
    const cat = buildExplorerConceptCatalog(DEFAULT_CUBE_V2);
    for (const cid of ["concept_hypoxemia", "concept_fever", "concept_hypothermia", "concept_tachypnea", "concept_hypotension"]) {
      const entry = cat.find((c) => c.concept_id === cid);
      assert.ok(entry?.hpo_id && entry?.snomed_ct, `Expected HPO & SNOMED on ${cid}`);
    }
  });

  it("A49: Formal DAG implies: refractory=present -> CAP fever=present; fever=absent -> contrapositive IPA absent; refractory=absent leaves CAP untouched", () => {
    const exMp = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", { conceptFindings: { concept_fever_refractory: "present" } });
    const capMp = [...exMp.active_hypotheses, ...exMp.ruled_out_hypotheses, ...exMp.background_hypotheses].find(
      (h) => h.disease_id === "community_acquired_pneumonia",
    )!;
    const exMt = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", { conceptFindings: { concept_fever: "absent" } });
    const ipaMt = [...exMt.active_hypotheses, ...exMt.ruled_out_hypotheses, ...exMt.background_hypotheses].find(
      (h) => h.disease_id === "invasive_pulmonary_aspergillosis",
    )!;
    const exAsym = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", { conceptFindings: { concept_fever_refractory: "absent" } });
    const capAsym = [...exAsym.active_hypotheses, ...exAsym.ruled_out_hypotheses, ...exAsym.background_hypotheses].find(
      (h) => h.disease_id === "community_acquired_pneumonia",
    )!;
    assert.ok(capMp.applied_evidence.some((ae) => ae.id === "fever_gt_38" && ae.state === "present"));
    assert.ok(ipaMt.applied_evidence.some((ae) => ae.id === "fever_refractory_antibiotics" && ae.state === "absent"));
    assert.equal(capAsym.evidence_match_count, 0);
  });

  it("A50: Declarative age_linear_floor D-dimer + dynamic_delta hs-cTn 0h/1h + symmetric VoI kappa override on CKD NT-proBNP", () => {
    const synthPeAcs = structuredClone(DS.heart_failure_reduced_ef) as unknown as {
      editorial_governance?: unknown;
      hypothesis_validation_tests: Array<Record<string, unknown>>;
    };
    delete synthPeAcs.editorial_governance;
    synthPeAcs.hypothesis_validation_tests.push(
      {
        id: "age_adj_ddimer",
        name: "Dímero-D ajustado por edad",
        category: "laboratory",
        role: "screening_rule_out",
        hypothesis_purpose: "Descarte TEP",
        expected_findings: "Dímero-D",
        lr_pos: { low: 1.6, high: 2.4 },
        lr_neg: { low: 0.05, high: 0.14 },
        result_mode: "continuous_cutoffs",
        cutoff_policy: {
          kind: "age_linear_floor",
          floor: 500.0,
          slope_per_year: 10.0,
          min_age_for_linear: 50.0,
          high_cutoff: 2000.0,
          stratum_ids: { below_cutoff: "below_cut", above_cutoff: "above_cut", very_high: "very_high" },
        },
        strata: [
          { stratum_id: "below_cut", label: "<corte", sslr: { low: 0.05, high: 0.14 }, p_given_disease: 0.05, p_given_no_disease: 0.55 },
          { stratum_id: "above_cut", label: ">=corte", sslr: { low: 1.3, high: 2.1 }, p_given_disease: 0.6, p_given_no_disease: 0.38 },
          { stratum_id: "very_high", label: ">=2000", sslr: { low: 3.5, high: 6.5 }, p_given_disease: 0.35, p_given_no_disease: 0.07 },
        ],
        evidence_grade: "A",
        evidence_origin: "meta_analysis_dta",
        source_ref: "ESC_HF_2021_2023",
        turnaround_hours: 1.0,
        invasiveness: "minimally_invasive",
        care_settings: ["emergency"],
        independence_group: "fibrinolysis",
        axis_correlation_tier: "independent",
      },
      {
        id: "hs_ctn_0h_1h",
        name: "Troponina ultrasensible protocolo 0h/1h",
        category: "laboratory",
        role: "confirmatory_rule_in",
        hypothesis_purpose: "Rule-in/out SCA",
        expected_findings: "hs-cTn 0h/1h",
        lr_pos: { low: 8.0, high: 18.0 },
        lr_neg: { low: 0.02, high: 0.08 },
        result_mode: "dynamic_delta",
        delta_rules: [
          { stratum_id: "rule_out_0h1h", lt_t0: 12.0, lt_abs_delta: 3.0, require_t1: true },
          { stratum_id: "rule_in_0h1h", min_t0: 52.0 },
          { stratum_id: "rule_in_0h1h", min_abs_delta: 5.0, require_t1: true },
          { stratum_id: "observe_zone", min_t0: 0.0 },
        ],
        strata: [
          { stratum_id: "rule_out_0h1h", label: "Descarte 0h/1h", sslr: { low: 0.02, high: 0.08 }, p_given_disease: 0.02, p_given_no_disease: 0.62 },
          { stratum_id: "observe_zone", label: "Observación", sslr: { low: 0.5, high: 1.2 }, p_given_disease: 0.23, p_given_no_disease: 0.32 },
          { stratum_id: "rule_in_0h1h", label: "Rule-in 0h/1h", sslr: { low: 9.0, high: 16.0 }, p_given_disease: 0.75, p_given_no_disease: 0.06 },
        ],
        evidence_grade: "A",
        evidence_origin: "meta_analysis_dta",
        source_ref: "ESC_HF_2021_2023",
        turnaround_hours: 1.5,
        invasiveness: "minimally_invasive",
        care_settings: ["emergency"],
        independence_group: "myocardial_necrosis",
        axis_correlation_tier: "independent",
      },
    );
    const entry = synthPeAcs as unknown as DiseaseEntry;
    const dd40 = evaluateHypothesisV2(entry, "emergency", { age_adj_ddimer: 680 }, { ageYears: 40 });
    const dd78 = evaluateHypothesisV2(entry, "emergency", { age_adj_ddimer: 680 }, { ageYears: 78 });
    const tnRo = evaluateHypothesisV2(entry, "emergency", { hs_ctn_0h_1h: { t0: 8.0, t1: 9.5, delta_hours: 1.0 } });
    const tnRi = evaluateHypothesisV2(entry, "emergency", { hs_ctn_0h_1h: { t0: 14.0, t1: 24.0, delta_hours: 1.0 } });
    const bnpClean = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", {});
    const bnpCkd = evaluateHypothesisV2(DS.heart_failure_reduced_ef, "emergency", {}, { patientModifiers: { ckd_gfr_lt_30: true } });
    const evsiClean = bnpClean.recommended_next_tests.find((t) => t.id === "nt_probnp")!.evsi_pascal_clu;
    const evsiCkd = bnpCkd.recommended_next_tests.find((t) => t.id === "nt_probnp")!.evsi_pascal_clu;
    assert.ok(dd40.posterior_mid > dd78.posterior_mid * 3.0);
    assert.ok(tnRi.posterior_mid > 0.75 && tnRo.posterior_mid < 0.08);
    assert.ok(evsiCkd < evsiClean);
  });

  it("A51: onset_tempo alone keeps 0 diseases in ACTIVE_MATCH (zero alarm flood) while shifting background posterior", () => {
    const exHyper = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { onsetTempo: "hyperacute_min" });
    const exChron = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { onsetTempo: "chronic_months" });
    assert.equal(exHyper.active_hypotheses.length, 0);
    assert.equal(exChron.active_hypotheses.length, 0);
    const cseH = exHyper.background_hypotheses.find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
    const cseC = exChron.background_hypotheses.find((h) => h.disease_id === "convulsive_status_epilepticus")!.posterior_mid;
    assert.ok(cseH > cseC * 4.0);
  });

  it("A52: Anti-alarm-fatigue stress (N>=100 ER pool, isolated fever 38.4C): ZERO false Blue/Red alerts on low-prior synthetic diseases", () => {
    const cube50 = structuredClone(DEFAULT_CUBE_V2) as unknown as { diseases: Record<string, Record<string, unknown>> };
    const baseErCount = Object.values(DS).filter((d) => Boolean(d.pretest_priors_by_setting?.emergency)).length;
    const targetPool = Math.max(100, baseErCount + 20);
    const clones50 = targetPool - baseErCount;
    for (let k = 0; k < clones50; k++) {
      const cl = structuredClone(DS.community_acquired_pneumonia) as unknown as Record<string, unknown>;
      const id = `synth_lowprior_${String(k).padStart(2, "0")}`;
      cl.id = id;
      cl.name_es = `Entidad febril rara #${k}`;
      (cl.pretest_priors_by_setting as Record<string, unknown>).emergency = { low: 0.005, high: 0.015 };
      delete cl.editorial_governance;
      cube50.diseases[id] = cl;
    }
    const ex50 = evaluateExplorerPool(cube50 as unknown as DiseaseCubeV2, "emergency", {
      bedsideVitals: { temp_c: 38.4 },
      useFastIndex: true,
    });
    const falseRedBlue = ex50.active_hypotheses.filter(
      (h) => h.disease_id.startsWith("synth_lowprior_") && (h.decision === "RULED_IN_TREAT" || h.decision === "EMPIRIC_TREAT_AND_TEST"),
    );
    assert.equal(ex50.evaluated_pool_size, targetPool);
    assert.equal(falseRedBlue.length, 0);
  });

  it("A53: Shared-test aggregation deduplicates concept_id and computes joint ENBS across both informed diseases", () => {
    const cubeSh = structuredClone(DEFAULT_CUBE_V2) as unknown as {
      explorer_concepts: { shared_concepts: Array<Record<string, unknown>> };
    };
    cubeSh.explorer_concepts.shared_concepts.push({
      concept_id: "concept_shared_thoracic_pocus",
      label_es: "POCUS torácico compartido (consolidación + líneas B)",
      kind: "test",
      semiology_layer: "diagnostic_test",
      exam_system: "diagnostic_test",
      exam_technique: "diagnostic_test",
      domain: "imagenes",
      is_red_flag: false,
      replaces_native_keys: [
        "community_acquired_pneumonia:lung_ultrasound_consolidation",
        "heart_failure_reduced_ef:lung_ultrasound_b_lines",
      ],
      disease_targets: {
        community_acquired_pneumonia: "lung_ultrasound_consolidation",
        heart_failure_reduced_ef: "lung_ultrasound_b_lines",
      },
      target_propagation: {},
    });
    const exSh = evaluateExplorerPool(cubeSh as unknown as DiseaseCubeV2, "emergency", {
      conceptFindings: { concept_hypoxemia: "present", focal_crackles_or_consolidation: "present", orthopnea: "present" },
      patientModifiers: { host_immune_status: "immunocompetent" },
      useFastIndex: false,
    });
    const shRows = exSh.recommended_pool_tests.filter((t) => t.concept_id === "concept_shared_thoracic_pocus");
    const allCids = exSh.recommended_pool_tests.map((t) => t.concept_id);
    assert.equal(shRows.length, 1);
    assert.deepEqual(shRows[0].diseases_informed, ["community_acquired_pneumonia", "heart_failure_reduced_ef"]);
    assert.equal(allCids.length, new Set(allCids).size);
  });

  it("A54: Exact bit-for-bit SHA-256 & <1e-12 numerical parity between CompiledCubeIndex 2-stage and naive evaluation", () => {
    const fastIdx = compileCubeIndex(DEFAULT_CUBE_V2);
    const opts = {
      conceptFindings: { concept_fever_refractory: "present" as const },
      conceptTests: { hrct_chest: "positive" as const },
      patientModifiers: { host_immune_status: "severe_neutropenia_hsct" as const },
      onsetTempo: "subacute_weeks" as const,
      baselineDrugIds: ["rifampin"],
      chiefComplaintId: "cc_fever_infection",
    };
    const rFast = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", { ...opts, compiledIndex: fastIdx, useFastIndex: true });
    const rNaive = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", { ...opts, useFastIndex: false });
    assert.equal(rFast.audit_envelope.output_sha256_prefix, rNaive.audit_envelope.output_sha256_prefix);
    assert.ok(Math.abs(rFast.total_active_evpi_clu - rNaive.total_active_evpi_clu) < 1e-12);
    assert.deepEqual(
      rFast.recommended_pool_tests.map((t) => t.concept_id),
      rNaive.recommended_pool_tests.map((t) => t.concept_id),
    );
  });

  it("A55: Synthetic N=1,000 diseases CompiledCubeIndex warm Explorer query meets < 10 ms interactive SLA", () => {
    const cube1000 = structuredClone(DEFAULT_CUBE_V2) as unknown as { diseases: Record<string, Record<string, unknown>> };
    const baseErCount = Object.values(DS).filter((d) => Boolean(d.pretest_priors_by_setting?.emergency)).length;
    const clones1000 = Math.max(0, 1000 - baseErCount);
    for (let k = 0; k < clones1000; k++) {
      const cl = structuredClone(DS.major_depressive_disorder) as unknown as Record<string, unknown>;
      const id = `synth_scale_${String(k).padStart(4, "0")}`;
      cl.id = id;
      cl.name_es = `Entidad escala #${k}`;
      (cl.pretest_priors_by_setting as Record<string, unknown>).emergency = { low: 0.01, high: 0.03 };
      delete cl.editorial_governance;
      cube1000.diseases[id] = cl;
    }
    const bigCube = cube1000 as unknown as DiseaseCubeV2;
    const idx1000 = compileCubeIndex(bigCube);
    // Warm up zero-evidence baseline & V8 JIT hot path
    for (let w = 0; w < 4; w++) {
      evaluateExplorerPool(bigCube, "emergency", {
        conceptFindings: { focal_crackles_or_consolidation: "present", orthopnea: "present" },
        compiledIndex: idx1000,
        useFastIndex: true,
      });
    }
    const times: number[] = [];
    let lastSize = 0;
    for (let i = 0; i < 7; i++) {
      const t0 = performance.now();
      const res = evaluateExplorerPool(bigCube, "emergency", {
        conceptFindings: { focal_crackles_or_consolidation: "present", orthopnea: "present" },
        compiledIndex: idx1000,
        useFastIndex: true,
      });
      times.push(performance.now() - t0);
      lastSize = res.evaluated_pool_size;
    }
    times.sort((a, b) => a - b);
    const medianMs = times[Math.floor(times.length / 2)];
    const slaMs = process.env.CI ? 50.0 : 25.0;
    assert.ok(lastSize >= 1000, `Expected N>=1,000 ER pool, got ${lastSize}`);
    assert.ok(medianMs < slaMs, `Expected N>=1,000 warm query < ${slaMs} ms, got median=${medianMs.toFixed(2)} ms`);
  });

  it("A56: Zero PASCAL-Rx drift + Tier-2 ATC protects unlinked Sertraline+Linezolid & Lorazepam+Fentanyl + Azithromycin J01FA10 excluded from CYP3A4 + >=30 vignettes PASS", () => {
    const mddLin = estimateDiseaseRxCoupling(DS.major_depressive_disorder, "outpatient", ["linezolid"], [], { cube: DEFAULT_CUBE_V2 });
    const cseFent = estimateDiseaseRxCoupling(DS.convulsive_status_epilepticus, "emergency", ["fentanyl"], [], { cube: DEFAULT_CUBE_V2 });
    const azithroTags = inferTagsFromAtc(["J01FA10"]);
    const clarithroTags = inferTagsFromAtc(["J01FA09"]);
    assert.ok(mddLin.alerts.some((a) => a.id === "GR_LINEZOLID_SSRI" && a.resolution_tier === "atc_class_fallback"));
    assert.ok(cseFent.alerts.some((a) => a.id === "GR_CLASS_BZD_OPIOID_RESP_DEP" && a.resolution_tier === "atc_class_fallback"));
    assert.ok(!azithroTags.has("CYP3A4_STRONG_INH") && azithroTags.has("QT_KNOWN"));
    assert.ok(clarithroTags.has("CYP3A4_STRONG_INH"));
    if (PASCAL_RX_KB) {
      assert.equal(Object.keys(PASCAL_RX_DRUG_CATALOG).length, Object.keys(PASCAL_RX_KB.drugs).length);
      assert.ok(
        Math.abs(
          PASCAL_RX_DRUG_CATALOG.acetaminophen.daily_dose_mg -
            Number(PASCAL_RX_KB.drugs.acetaminophen.reference_daily_dose_mg),
        ) < 1e-9,
      );
    }
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 3 * Object.keys(DS).length);
  });

  it("A57: Ola 1A-1 PE — Real age-adjusted D-dimer (76yo rule-out vs 42yo active at 680 ng/mL), Wells No-Imputation & Apixaban+Rifampin guardrail", () => {
    const pe76 = evaluateHypothesisV2(DS.pulmonary_embolism, "emergency", { ddimer_age_adjusted: 680 }, { ageYears: 76 });
    const pe42 = evaluateHypothesisV2(DS.pulmonary_embolism, "emergency", { ddimer_age_adjusted: 680 }, { ageYears: 42 });
    const wellsUnk = evaluateDiagnosticCriteria(DS.pulmonary_embolism, "wells_pe_score", {
      dvt_clinical_signs: "true",
      alternative_dx_less_likely: "unknown",
      heart_rate_gt_100: "true",
      immobilization_or_surgery_4w: "false",
      prior_dvt_or_pe: "false",
      hemoptysis_item: "false",
      active_malignancy: "false",
    });
    const peRif = estimateDiseaseRxCoupling(DS.pulmonary_embolism, "emergency", ["rifampin"], [], { cube: DEFAULT_CUBE_V2 });
    assert.equal(pe76.decision, "RULED_OUT_EXCLUDE");
    assert.ok(pe42.posterior_mid > pe76.posterior_mid * 5.0);
    assert.deepEqual(wellsUnk.score_interval, { low: 4.5, high: 7.5 });
    assert.ok(peRif.alerts.some((a) => a.id === "GR_RIFAMPIN_DOAC"));
  });

  it("A58: Ola 1A-1 ACS — Real hs-cTn 0h/1h dynamic_delta (rule-in vs rule-out), inverse chest-wall LR & cc_chest_pain", () => {
    const acsIn = evaluateHypothesisV2(
      DS.acute_coronary_syndrome,
      "emergency",
      { ecg_12lead_ischemic_st_t: "st_depression_or_t_inversion", hs_ctn_0h_1h: { t0: 18.0, t1: 31.0, delta_hours: 1.0 } },
      { findingResults: { substernal_pressure_chest_pain: "present", radiating_chest_pain_both_arms: "present" } },
    );
    const acsOut = evaluateHypothesisV2(DS.acute_coronary_syndrome, "emergency", {
      ecg_12lead_ischemic_st_t: "normal_non_ischemic",
      hs_ctn_0h_1h: { t0: 6.0, t1: 7.0, delta_hours: 1.0 },
    });
    const acsBase = evaluateHypothesisV2(DS.acute_coronary_syndrome, "emergency", {});
    const acsMsk = evaluateHypothesisV2(
      DS.acute_coronary_syndrome,
      "emergency",
      {},
      { findingResults: { chest_wall_reproducible_tenderness: "present" } },
    );
    const exCp = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { chiefComplaintId: "cc_chest_pain" });
    assert.equal(acsIn.decision, "RULED_IN_TREAT");
    assert.equal(acsOut.decision, "RULED_OUT_EXCLUDE");
    assert.ok(acsMsk.posterior_mid < acsBase.posterior_mid * 0.5);
    assert.ok(exCp.recommended_pool_subjective.some((r) => r.diseases_informed.includes("acute_coronary_syndrome")));
  });

  it("A59: Ola 1A-1 Sepsis+ABM — Multi-disease vitals activate Sepsis+ABM+CAP cleanly, expose STAT lanes & Meropenem+Valproate guardrail", () => {
    const exSm = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      bedsideVitals: { temp_c: 39.2, sbp_mmhg: 82, gcs_total: 12, hr_bpm: 118, rr_bpm: 31 },
      conceptFindings: { nuchal_rigidity_meningismus: "present", suspected_or_documented_infection_focus: "present" },
    });
    const smActive = new Set(exSm.active_hypotheses.map((h) => h.disease_id));
    const smStats = new Set(exSm.mandatory_stat_actions.map((sa) => sa.id));
    const sepValp = estimateDiseaseRxCoupling(DS.sepsis_septic_shock, "emergency", ["valproate"], [], { cube: DEFAULT_CUBE_V2 });
    assert.ok(smActive.has("sepsis_septic_shock"));
    assert.ok(smActive.has("acute_bacterial_meningitis"));
    assert.ok(smActive.has("community_acquired_pneumonia"));
    assert.ok(smStats.has("sepsis_hour1_bundle_cultures_lactate_abx"));
    assert.ok(smStats.has("abm_stat_abx_dexamethasone_before_ct"));
    assert.ok(sepValp.alerts.some((a) => a.id === "GR_CARBAPENEM_VALPROATE"));
  });

  it("A60: Ola 1A-1 DKA — Glucose 420 auto-activates DKA + STAT K+ before insulin + VBG/Lactate bundle + beta-OHB supersedes urine dipstick", () => {
    const exDka = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      bedsideVitals: { capillary_glucose_mg_dl: 420, rr_bpm: 32, hr_bpm: 122, sbp_mmhg: 86 },
      conceptFindings: { polyuria_polydipsia_dehydration: "present" },
    });
    const dkaActive = new Set(exDka.active_hypotheses.map((h) => h.disease_id));
    const dkaStats = new Set(exDka.mandatory_stat_actions.map((sa) => sa.id));
    const dkaSup = evaluateHypothesisV2(
      DS.diabetic_ketoacidosis,
      "emergency",
      { capillary_beta_hydroxybutyrate: 4.4, urine_ketones_dipstick: "negative" },
      { findingResults: { hyperglycemia_ge_200: "present" } },
    );
    const dkaAlone = evaluateHypothesisV2(
      DS.diabetic_ketoacidosis,
      "emergency",
      { capillary_beta_hydroxybutyrate: 4.4 },
      { findingResults: { hyperglycemia_ge_200: "present" } },
    );
    assert.equal(exDka.active_hypotheses[0]?.disease_id, "diabetic_ketoacidosis");
    assert.ok(dkaStats.has("stat_hyperglycemia_ketones_vbg"));
    assert.ok(dkaStats.has("dka_stat_potassium_before_insulin"));
    assert.ok(
      exDka.recommended_pool_tests.some((t) => t.concept_id === "bundle_vbg_lactate_ketones_bmp" && t.joint_enbs_clu > 0),
    );
    assert.ok(Math.abs(dkaSup.posterior_mid - dkaAlone.posterior_mid) < 1e-12);
    assert.ok(!dkaSup.applied_evidence.some((ae) => ae.id === "urine_ketones_dipstick"));
  });

  it("A61: Ola 1A-2 AIS vs ICH — CT blood excludes AIS & confirms ICH (mutually_exclusive_clusters), CT bundle & Alteplase+Apixaban Tier-2", () => {
    const diffStroke = evaluateDifferentialPanel(DEFAULT_CUBE_V2, "acute_focal_neurologic_deficit", "emergency", {
      sharedConceptResults: { concept_focal_neuro_weakness: "present", concept_facial_droop: "present" },
      perDiseaseTests: {
        acute_ischemic_stroke: { ct_head_noncontrast_stroke: "intracerebral_hemorrhage_detected" },
        intracerebral_hemorrhage: { ct_head_noncontrast_ich: "positive" },
      },
      perDiseaseCriteria: {
        acute_ischemic_stroke: { noncontrast_ct_no_hemorrhage: "false" },
        intracerebral_hemorrhage: { ct_head_confirmed_parenchymal_blood: "true" },
      },
    });
    const aisRow = diffStroke.ranked_hypotheses.find((h) => h.disease_id === "acute_ischemic_stroke")!;
    const ichRow = diffStroke.ranked_hypotheses.find((h) => h.disease_id === "intracerebral_hemorrhage")!;
    const exStroke = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_focal_neuro_weakness: "present", concept_facial_droop: "present" },
      chiefComplaintId: "cc_headache_focal_neuro",
    });
    const aisPkg = compileTreatmentLineForPascalRx(
      DS.acute_ischemic_stroke,
      "ais_hyperacute_reperfusion",
      "ais_1L_iv_thrombolysis_alteplase",
      {
        baselineOrders: [{
          drug_id: "apixaban", daily_dose_mg: 10, route: "oral", infusion_mode: "bolus",
          therapy_status: "chronic", days_on_therapy: 60, loading_dose_given: false,
          indication: "AF", indication_criticality: 85, relapse_daily_hazard: 0.01,
        }],
        cube: DEFAULT_CUBE_V2,
      },
    );
    assert.equal(ichRow.decision, "RULED_IN_TREAT");
    assert.equal(aisRow.decision, "RULED_OUT_EXCLUDE");
    assert.equal(aisRow.reason_code, "DEFINITIONAL_EXCLUSION");
    assert.ok((ichRow.competitive_probability ?? 0) > (aisRow.competitive_probability ?? 0) * 5.0);
    assert.ok(exStroke.recommended_pool_tests.some((t) => t.concept_id === "bundle_ct_head_noncontrast" && t.joint_enbs_clu > 0));
    assert.ok(exStroke.mandatory_stat_actions.some((sa) => sa.id === "ais_stat_glucose_and_ct_within_20min"));
    assert.ok(aisPkg.disease_drug_alerts.some((a) => a.id === "DXGR_AIS_THROMBOLYSIS_ON_DOAC"));
    assert.ok(aisPkg.disease_drug_alerts.some((a) => a.id === "GR_CLASS_THROMBOLYTIC_DOAC_BLEED" && a.resolution_tier === "atc_class_fallback"));
  });

  it("A62: Ola 1A-2 AECOPD — Hypercapnic ABG confirms + STAT O2/NIV lane + Rome AECOPD_SEVERE_NIV + Doxy/Calcium & Opioid guardrails", () => {
    const copdSev = evaluateHypothesisV2(
      DS.copd_acute_exacerbation,
      "emergency",
      { abg_hypercapnia_respiratory_acidosis: "acute_respiratory_acidosis_ph_le_7_35" },
      {
        findingResults: {
          known_copd_or_smoking_biomass_history: "present",
          worsening_dyspnea_and_sputum_purulence: "present",
          diffuse_expiratory_wheezing_prolonged_exp: "present",
          accessory_muscle_use_or_hypercapnic_drowsiness: "present",
        },
      },
    );
    const romeSev = evaluateDiagnosticCriteria(DS.copd_acute_exacerbation, "rome_gold_aecopd_severity", {
      rome_rr_ge_24: "true",
      rome_hr_ge_95: "true",
      rome_spo2_lt_92: "true",
      rome_crp_ge_10: "unknown",
      rome_acidosis_hypercapnia: "true",
    });
    const copdPkg = compileTreatmentLineForPascalRx(
      DS.copd_acute_exacerbation,
      "aecopd_moderate_severe_acute",
      "aecopd_1L_saba_prednisone_doxycycline",
      {
        baselineOrders: [
          {
            drug_id: "calcium_carbonate", daily_dose_mg: 1500, route: "oral", infusion_mode: "bolus",
            therapy_status: "chronic", days_on_therapy: 90, loading_dose_given: false,
            indication: "Osteopenia", indication_criticality: 20, relapse_daily_hazard: 0.001,
          },
          {
            drug_id: "fentanyl", daily_dose_mg: 1.2, route: "iv", infusion_mode: "continuous",
            therapy_status: "new_start", days_on_therapy: 1, loading_dose_given: false,
            indication: "Pain", indication_criticality: 40, relapse_daily_hazard: 0.01,
          },
        ],
        cube: DEFAULT_CUBE_V2,
      },
    );
    assert.equal(copdSev.decision, "RULED_IN_TREAT");
    assert.ok(copdSev.mandatory_stat_actions.some((sa) => sa.id === "aecopd_stat_controlled_o2_and_niv_eval"));
    assert.ok(romeSev.matched_classifications.includes("AECOPD_SEVERE_NIV"));
    assert.ok(copdPkg.disease_drug_alerts.some((a) => a.id === "DXGR_AECOPD_DOXY_CATION_CHELATION"));
    assert.ok(copdPkg.disease_drug_alerts.some((a) => a.id === "DXGR_AECOPD_OPIOID_BZD_RESP_DEPRESSION"));
  });

  it("A63: Ola 1A-2 HFpEF vs HFrEF — Shared NT-proBNP activates both, Echo HFpEF unlocks HFpEF while HFrEF awaits LVEF<=40%, obese override & NSAID harm", () => {
    const exHfpef = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: {
        orthopnea: "present",
        elevated_jvp_hepatojugular: "present",
        atrial_fibrillation_or_cardiometabolic_phenotype: "present",
      },
      conceptTests: { nt_probnp: 1600, transthoracic_echocardiogram_hfpef: "positive" },
      demographics: { age_years: 72, weight_kg: 96, height_cm: 168 },
      chiefComplaintId: "cc_edema_congestion",
    });
    const hfpefRow = exHfpef.active_hypotheses.find((h) => h.disease_id === "heart_failure_preserved_ef")!;
    const hfrefRow = exHfpef.active_hypotheses.find((h) => h.disease_id === "heart_failure_reduced_ef")!;
    const hfpefObese = evaluateHypothesisV2(
      DS.heart_failure_preserved_ef,
      "outpatient",
      { nt_probnp: "lt_300" },
      {
        findingResults: { orthopnea: "present", atrial_fibrillation_or_cardiometabolic_phenotype: "present" },
        patientModifiers: { obesity_bmi_ge_30: true },
      },
    );
    const hfpefNsaid = estimateDiseaseRxCoupling(DS.heart_failure_preserved_ef, "outpatient", ["ibuprofen"], [], { cube: DEFAULT_CUBE_V2 });
    assert.equal(hfpefRow.decision, "RULED_IN_TREAT");
    assert.notEqual(hfrefRow.decision, "RULED_IN_TREAT");
    assert.ok(hfrefRow.pascal_badge.missing_definitional_items.includes("lvef_le_40"));
    assert.notEqual(hfpefObese.decision, "RULED_OUT_EXCLUDE");
    assert.ok(hfpefRow.criteria_summaries.some((c) => c.criteria_id === "h2fpef_score" && (c.score_interval?.low ?? 0) >= 7.0));
    assert.ok(hfpefNsaid.alerts.some((a) => a.id === "DXGR_HFPEF_NSAIDS_HARM"));
  });

  it("A64: Ola 1A-2 Bipolar vs MDD — Prior mania confirms Bipolar & excludes MDD (mutually_exclusive_clusters) + Antidepressant switch & Lithium+NSAID Tier-2", () => {
    const diffMood = evaluateDifferentialPanel(DEFAULT_CUBE_V2, "depressive_mood_spectrum", "outpatient", {
      sharedConceptResults: { concept_depressed_mood: "present", concept_suicidal_ideation: "present" },
      perDiseaseFindings: {
        bipolar_disorder: { prior_or_current_mania_hypomania: "present", decreased_need_for_sleep_grandiosity: "present" },
      },
      perDiseaseTests: { bipolar_disorder: { structured_bipolar_dsm_interview: "positive" } },
      perDiseaseCriteria: {
        bipolar_disorder: { lifetime_mania_or_hypomania_criterion: "true", no_substance_or_medical_cause: "true" },
        major_depressive_disorder: { no_prior_mania_or_organic: "false" },
      },
    });
    const bipRow = diffMood.ranked_hypotheses.find((h) => h.disease_id === "bipolar_disorder")!;
    const mddRow = diffMood.ranked_hypotheses.find((h) => h.disease_id === "major_depressive_disorder")!;
    const bipPkg = compileTreatmentLineForPascalRx(
      DS.bipolar_disorder,
      "bipolar_acute_and_maintenance",
      "bipolar_1L_quetiapine_and_lithium",
      {
        baselineOrders: [
          {
            drug_id: "ibuprofen", daily_dose_mg: 1200, route: "oral", infusion_mode: "bolus",
            therapy_status: "new_start", days_on_therapy: 2, loading_dose_given: false,
            indication: "Pain", indication_criticality: 20, relapse_daily_hazard: 0.001,
          },
          {
            drug_id: "venlafaxine", daily_dose_mg: 75, route: "oral", infusion_mode: "bolus",
            therapy_status: "chronic", days_on_therapy: 30, loading_dose_given: false,
            indication: "Depression", indication_criticality: 40, relapse_daily_hazard: 0.002,
          },
        ],
        cube: DEFAULT_CUBE_V2,
      },
    );
    assert.equal(bipRow.decision, "RULED_IN_TREAT");
    assert.equal(mddRow.decision, "RULED_OUT_EXCLUDE");
    assert.equal(mddRow.reason_code, "DEFINITIONAL_EXCLUSION");
    assert.ok((bipRow.competitive_probability ?? 0) > (mddRow.competitive_probability ?? 0) * 3.0);
    assert.ok(bipPkg.disease_drug_alerts.some((a) => a.id === "DXGR_BIPOLAR_ANTIDEPRESSANT_MONOTHERAPY_SWITCH"));
    assert.ok(bipPkg.disease_drug_alerts.some((a) => a.id === "GR_CLASS_LITHIUM_NSAID_TOXICITY" && a.resolution_tier === "atc_class_fallback"));
  });

  it("A65: Ola 1A Full Closure — >=15 L4 diseases (D3-E1-Rx2), 45+ vignettes & 3 mutually_exclusive_clusters panels verified", () => {
    assert.ok(Object.keys(DS).length >= 15);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 45);
    for (const sid of ["acute_focal_neurologic_deficit", "acute_heart_failure_phenotype", "depressive_mood_spectrum"]) {
      assert.ok((DEFAULT_CUBE_V2.syndromes[sid]?.mutually_exclusive_clusters.length ?? 0) >= 1);
    }
  });
});

describe("@pascal-dx/core v2.2.0 — Criteria Engine & PASCAL-Rx Concomitant Bridge Integration", () => {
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

  it("HFrEF GDMT exposes transparent coverage gaps & fires NSAID + Tier-2 Triple Whammy alerts", () => {
    const ibuprofenOrder: PascalRxMedicationOrder = {
      drug_id: "ibuprofen",
      daily_dose_mg: 1800,
      route: "oral",
      infusion_mode: "bolus",
      therapy_status: "new_start",
      days_on_therapy: 2,
      loading_dose_given: false,
      indication: "Lumbalgia",
      indication_criticality: 30,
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

    // Adding baseline Furosemide completes the Triple Whammy (ARNI RAAS_BLOCKER + LOOP_DIURETIC + NSAID) via Tier-2 ATC!
    const furosemideOrder: PascalRxMedicationOrder = {
      drug_id: "furosemide",
      daily_dose_mg: 40,
      route: "oral",
      infusion_mode: "bolus",
      therapy_status: "chronic",
      days_on_therapy: 30,
      loading_dose_given: false,
      indication: "Congestión IC",
      indication_criticality: 70,
      relapse_daily_hazard: 0.02,
    };
    const pkgTriple = compileTreatmentLineForPascalRx(
      DS.heart_failure_reduced_ef,
      "hfref_chronic_and_decongestion",
      "hfref_1L_gdmt_four_pillars",
      { baselineOrders: [ibuprofenOrder, furosemideOrder] },
    );
    assert.ok(
      pkgTriple.disease_drug_alerts.some(
        (a) => a.id === "GR_CLASS_TRIPLE_WHAMMY_AKI" && a.resolution_tier === "atc_class_fallback",
      ),
    );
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

describe("@pascal-dx/core v2.5.0 — Offline Spanish Clinical Narrative Parser (NegEx + Explorer E2E)", () => {
  const IDX = compileCubeIndex(DEFAULT_CUBE_V2);

  it("Spanish NegEx handles pre-negation, coordinated 'ni', post-negation, and intrinsic negative words cleanly", () => {
    const p = parseClinicalNarrative(
      "Paciente afebril, sin rigidez de nuca ni hemoptisis; ortopnea ausente. Niega dolor torácico opresivo pero presenta sibilancias espiratorias.",
      DEFAULT_CUBE_V2,
      IDX,
    );
    assert.equal(p.concept_findings.concept_fever, "absent");
    assert.equal(p.concept_findings.nuchal_rigidity_meningismus, "absent");
    assert.equal(p.concept_findings.concept_hemoptysis, "absent");
    assert.equal(p.concept_findings.concept_orthopnea, "absent");
    assert.equal(p.concept_findings.substernal_pressure_chest_pain, "absent");
    assert.equal(p.concept_findings.concept_wheezing_bronchospasm, "present");
  });

  it("Zero false-positive phrase collisions on normal vitals and multi-word signs (sudoración fría, cuello duro, SpO2 98%, FR 16)", () => {
    const p = parseClinicalNarrative(
      "Paciente con sudoración fría y cuello duro; temperatura 36.7 °C, SpO2 98%, FR 16 rpm, TA 122/76.",
      DEFAULT_CUBE_V2,
      IDX,
    );
    assert.equal(p.concept_findings.diaphoresis_autonomic, "present");
    assert.equal(p.concept_findings.nuchal_rigidity_meningismus, "present");
    assert.equal(p.concept_findings.concept_hypothermia, undefined);
    assert.equal(p.concept_findings.concept_hypoxemia, undefined);
    assert.equal(p.concept_findings.concept_tachypnea, undefined);
    assert.equal(p.concept_findings.radiating_chest_pain_both_arms, undefined);
    assert.equal(p.bedside_vitals.temp_c, 36.7);
    assert.equal(p.bedside_vitals.spo2_pct, 98);
    assert.equal(p.bedside_vitals.rr_bpm, 16);
    assert.equal(p.bedside_vitals.sbp_mmhg, 122);
  });

  it("End-to-end Code Stroke narrative feeds evaluateExplorerPool -> AIS+ICH top 2, CT bundle & Apixaban DOAC guardrail", () => {
    const p = parseClinicalNarrative(
      "Varón de 71 años con fibrilación auricular en tratamiento con apixabán. Inicio súbito hace 2 horas de hemiparesia derecha, boca torcida y afasia; TA 178/96, glucemia 114, GCS 14, sin fiebre.",
      DEFAULT_CUBE_V2,
      IDX,
    );
    assert.equal(p.demographics.age_years, 71);
    assert.equal(p.demographics.sex, "male");
    assert.equal(p.onset_tempo, "hyperacute_min");
    assert.equal(p.patient_modifiers.atrial_fibrillation, true);
    assert.deepEqual(p.baseline_drug_ids, ["apixaban"]);
    assert.equal(p.concept_findings.concept_focal_neuro_weakness, "present");
    assert.equal(p.concept_findings.concept_facial_droop, "present");
    assert.equal(p.concept_findings.concept_speech_deficit, "present");
    assert.equal(p.concept_findings.concept_fever, "absent");

    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: p.concept_findings,
      conceptTests: p.concept_tests,
      bedsideVitals: p.bedside_vitals,
      demographics: p.demographics,
      patientModifiers: p.patient_modifiers,
      onsetTempo: p.onset_tempo ?? "unknown",
      baselineDrugIds: p.baseline_drug_ids,
      compiledIndex: IDX,
    });
    const top2 = ex.active_hypotheses.slice(0, 2).map((h) => h.disease_id);
    assert.ok(top2.includes("acute_ischemic_stroke"));
    assert.ok(top2.includes("intracerebral_hemorrhage"));
    assert.ok(ex.recommended_pool_tests.some((t) => t.concept_id === "bundle_ct_head_noncontrast"));
    const ais = ex.active_hypotheses.find((h) => h.disease_id === "acute_ischemic_stroke")!;
    assert.ok(ais.rx_coupling.alerts.some((a) => a.id === "DXGR_AIS_THROMBOLYSIS_ON_DOAC"));
  });

  it("End-to-end Bipolar vs MDD narrative extracts MDQ, mania, suicide red flag & venlafaxine/ibuprofen guardrails", () => {
    const p = parseClinicalNarrative(
      "Mujer de 31 años con ánimo deprimido hace 3 semanas, anhedonia e ideación suicida. Refiere antecedente de manía con disminución de la necesidad de sueño y verborrea. MDQ positivo. Toma venlafaxina e ibuprofeno.",
      DEFAULT_CUBE_V2,
      IDX,
    );
    assert.equal(p.onset_tempo, "subacute_weeks");
    assert.equal(p.concept_tests.mdq_bipolar_screen, "positive_ge_7_concurrent_impairment");
    assert.deepEqual(p.baseline_drug_ids, ["ibuprofen", "venlafaxine"]);

    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: p.concept_findings,
      conceptTests: p.concept_tests,
      demographics: p.demographics,
      onsetTempo: p.onset_tempo ?? "unknown",
      baselineDrugIds: p.baseline_drug_ids,
      compiledIndex: IDX,
    });
    assert.equal(ex.active_hypotheses[0]?.disease_id, "bipolar_disorder");
    assert.ok(ex.active_hypotheses[0].rx_coupling.alerts.some((a) => a.id === "DXGR_BIPOLAR_ANTIDEPRESSANT_MONOTHERAPY_SWITCH"));
    assert.ok(ex.active_hypotheses[0].rx_coupling.alerts.some((a) => a.id === "GR_CLASS_LITHIUM_NSAID_TOXICITY"));
  });

  it("End-to-end Mixed Dyspnea narrative extracts NT-proBNP 2200, obesity, vitals & excludes negated drug (no toma rifampicina)", () => {
    const p = parseClinicalNarrative(
      "Hombre de 74 años, obeso, con fiebre 38.8 °C, SpO2 89%, FR 31, crepitantes en base derecha, ortopnea e ingurgitación yugular; no toma rifampicina, toma ibuprofeno. NT-proBNP 2200.",
      DEFAULT_CUBE_V2,
      IDX,
    );
    assert.equal(p.patient_modifiers.obesity_bmi_ge_30, true);
    assert.equal(p.concept_tests.nt_probnp, 2200);
    assert.deepEqual(p.baseline_drug_ids, ["ibuprofen"]);
    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: p.concept_findings,
      conceptTests: p.concept_tests,
      bedsideVitals: p.bedside_vitals,
      demographics: p.demographics,
      patientModifiers: p.patient_modifiers,
      baselineDrugIds: p.baseline_drug_ids,
      compiledIndex: IDX,
    });
    const activeSet = new Set(ex.active_hypotheses.map((h) => h.disease_id));
    assert.ok(activeSet.has("community_acquired_pneumonia"));
    assert.ok(activeSet.has("heart_failure_reduced_ef"));
    assert.ok(activeSet.has("heart_failure_preserved_ef"));
  });
});

describe("PASCAL-Dx v3.0 — Base de Escala (A66–A68: Data-Driven Narrative, ICD-11 Shards & Tier-2 Essential ATC)", () => {
  it("A66: Zero-Code Data-Driven Narrative Scaling parses Synthetic Disease declarative phrases, NegEx & numeric test without editing narrative.ts", () => {
    const base = structuredClone(DEFAULT_CUBE_V2) as unknown as Record<string, unknown>;
    const diseases = base.diseases as Record<string, Record<string, unknown>>;
    const synth = structuredClone(diseases.acute_ischemic_stroke) as Record<string, unknown>;
    synth.id = "synth_hypocalcemia_tetany";
    synth.name_es = "Hipocalcemia Aguda con Tetania (Sintética)";
    const findings = synth.signs_and_symptoms as Array<Record<string, unknown>>;
    findings[0] = {
      ...findings[0],
      id: "trousseau_sign_positive",
      name: "Signo de Trousseau positivo",
      narrative_phrases_es: ["signo de trousseau positivo", "espasmo carpopedal"],
      narrative_intrinsic_absent_es: ["trousseau negativo"],
    };
    const tests = synth.hypothesis_validation_tests as Array<Record<string, unknown>>;
    tests[0] = {
      ...tests[0],
      id: "synth_ionized_ca_mmol",
      name: "Calcio iónico sérico",
      narrative_numeric_prefixes: [{ label_es: "Calcio iónico", unit: " mmol/L", prefix_re: "calcio\\s+ionico", min: 0.2, max: 3.0 }],
      narrative_qualitative_rules: [
        { value: "positive", label_es: "ECG: QT prolongado por hipocalcemia", phrases: ["qt prolongado severo por hipocalcemia"] },
      ],
    };
    diseases.synth_hypocalcemia_tetany = synth;
    const extCube = base as unknown as DiseaseCubeV2;

    const pPos = parseClinicalNarrative(
      "Mujer de 52 años con espasmo carpopedal, signo de Trousseau positivo y calcio iónico 0.72.",
      extCube,
    );
    assert.equal(pPos.concept_findings.trousseau_sign_positive, "present");
    assert.equal(pPos.concept_tests.synth_ionized_ca_mmol, 0.72);

    const pNeg = parseClinicalNarrative("Paciente sin signo de Trousseau positivo.", extCube);
    assert.equal(pNeg.concept_findings.trousseau_sign_positive, "absent");

    const pIntr = parseClinicalNarrative("Examen neuromuscular normal, Trousseau negativo.", extCube);
    assert.equal(pIntr.concept_findings.trousseau_sign_positive, "absent");
  });

  it("A67: Zero-Drift Engine-Core Sharding Parity (<1e-12 & identical SHA-256) + createShardedCubeStore lazy hydration", async () => {
    const shardsDir = path.join(ROOT, "data", "shards");
    const ecRaw = fs.readFileSync(path.join(shardsDir, "engine_core_v3.json"), "utf-8");
    const mfRaw = fs.readFileSync(path.join(shardsDir, "manifest_v3.json"), "utf-8");
    const engineCore = JSON.parse(ecRaw) as DiseaseCubeV2;
    const manifest = JSON.parse(mfRaw);

    assert.ok(manifest.compression_ratio < 0.45, `Expected <45% payload, got ${manifest.compression_ratio}`);

    // Parity between full cube and compact engine_core_v3.json
    const opts = {
      conceptFindings: {
        concept_hypoxemia: "present" as const,
        orthopnea: "present" as const,
        focal_crackles_or_consolidation: "present" as const,
      },
      conceptTests: { nt_probnp: 2400 },
      bedsideVitals: { temp_c: 38.7, rr_bpm: 28, spo2_pct: 89 },
      demographics: { age_years: 74 },
      baselineDrugIds: ["ibuprofen", "rifampin"],
    };
    const exFull = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", opts);
    const exCore = evaluateExplorerPool(engineCore, "emergency", opts);
    const exMemCore = evaluateExplorerPool(buildEngineCoreFromCube(DEFAULT_CUBE_V2), "emergency", opts);

    assert.equal(exCore.audit_envelope.output_sha256_prefix, exFull.audit_envelope.output_sha256_prefix);
    assert.equal(exMemCore.audit_envelope.output_sha256_prefix, exFull.audit_envelope.output_sha256_prefix);
    for (let i = 0; i < exFull.active_hypotheses.length; i++) {
      assert.ok(Math.abs(exCore.active_hypotheses[i].posterior_mid - exFull.active_hypotheses[i].posterior_mid) < 1e-12);
    }

    // Test lazy chapter shard hydration without fallbackFullCube
    let fetches = 0;
    const store = createShardedCubeStore({
      engineCore,
      manifest,
      fallbackFullCube: null,
      shardBaseUrl: "./data/shards",
      fetcher: async (url) => {
        fetches += 1;
        const fname = path.basename(url);
        return JSON.parse(fs.readFileSync(path.join(shardsDir, fname), "utf-8"));
      },
    });
    assert.equal(store.hasFullDisease("acute_ischemic_stroke"), false);
    const hydrated = await store.getFullDisease("acute_ischemic_stroke");
    assert.ok(hydrated?.evolution?.prognosis && hydrated.evolution.prognosis.length > 20);
    assert.equal(fetches, 1);
    // Second disease in same chapter 08 (ICH) hits in-memory shard cache with 0 extra fetches!
    const hydratedIch = await store.getFullDisease("intracerebral_hemorrhage");
    assert.ok(hydratedIch?.evolution?.prognosis);
    assert.equal(fetches, 1);
    assert.ok(store.searchLibraryIndex("neumonia").some((x) => x.id === "community_acquired_pneumonia"));
  });

  it("A68: Tier-2 WHO Essential ATC grants D3-E1-Rx2 transparently with 0 Tier-1 drugs & fires new class guardrails", () => {
    const synthAsthma = structuredClone(DEFAULT_CUBE_V2.diseases.copd_acute_exacerbation) as unknown as Record<string, unknown>;
    synthAsthma.id = "synth_tier2_asthma";
    const schemes = synthAsthma.treatment_schemes as Array<Record<string, unknown>>;
    const line0 = (schemes[0].lines as Array<Record<string, unknown>>)[0];
    const line1 = (schemes[0].lines as Array<Record<string, unknown>>)[1];
    const drugs = line0.regimen_drugs as Array<Record<string, unknown>>;
    line0.regimen_drugs = [
      {
        ...drugs[0],
        drug_name_es: "Salbutamol",
        inn_en: "salbutamol",
        rxcui: "435",
        atc: ["R03AC02"],
        pascal_concomitant_link: {
          ...(drugs[0].pascal_concomitant_link as Record<string, unknown>),
          link_status: "pending_rx_monograph",
          pascal_rx_drug_id: null,
        },
      },
      {
        ...drugs[1],
        drug_name_es: "Prednisona",
        inn_en: "prednisone",
        rxcui: "8640",
        atc: ["H02AB07"],
        pascal_concomitant_link: {
          ...(drugs[1].pascal_concomitant_link as Record<string, unknown>),
          link_status: "pending_rx_monograph",
          pascal_rx_drug_id: null,
        },
      },
    ];
    line1.regimen_drugs = [
      {
        ...drugs[0],
        drug_name_es: "Bromuro de ipratropio",
        inn_en: "ipratropium",
        rxcui: "7213",
        atc: ["R03BB01"],
        pascal_concomitant_link: {
          ...(drugs[0].pascal_concomitant_link as Record<string, unknown>),
          link_status: "pending_rx_monograph",
          pascal_rx_drug_id: null,
        },
      },
    ];
    schemes[0].lines = [line0, line1];
    delete synthAsthma.editorial_governance;

    const dEntry = synthAsthma as unknown as DiseaseEntry;
    const mat = auditDiseaseMaturityV2(
      dEntry,
      DEFAULT_CUBE_V2.guidelines_registry.guidelines,
      null,
      true,
      DEFAULT_CUBE_V2.citations_registry?.citations,
    );
    assert.equal(mat.vector_maturity, "D3-E1-Rx2");
    assert.equal(mat.computed_tier, "L4_PASCAL_CLINICO_VERIFIED");
    assert.equal(mat.rx_linked_drug_count, 0);
    assert.ok((mat.rx_tier2_covered_drug_count ?? 0) >= 2);

    const pkg = compileTreatmentLineForPascalRx(
      dEntry,
      String(schemes[0].scenario_id),
      String(line0.line_id),
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "propranolol",
            atc: ["C07AA05"],
            daily_dose_mg: 80,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "chronic",
            days_on_therapy: 180,
            loading_dose_given: false,
            indication: "Migraine",
            indication_criticality: 30,
            relapse_daily_hazard: 0.002,
          },
        ],
      },
    );
    assert.ok(
      pkg.disease_drug_alerts.some(
        (a) => a.id === "GR_CLASS_NONSEL_BB_BETA2_ANTAGONISM" && a.resolution_tier === "atc_class_fallback",
      ),
    );
  });

  it("A69: Ola 1B-1 Real Asthma (pure Tier-2 ATC Rx2) & Pancreatitis (Atlanta 2/3 gate + Lipase 1200 + Valproate)", () => {
    const matAsthma = auditDiseaseMaturityV2(
      DS.acute_severe_asthma,
      DEFAULT_CUBE_V2.guidelines_registry.guidelines,
      null,
      true,
      DEFAULT_CUBE_V2.citations_registry?.citations,
    );
    assert.equal(matAsthma.vector_maturity, "D3-E1-Rx2");
    assert.equal(matAsthma.rx_linked_drug_count, 0);
    assert.ok((matAsthma.rx_tier2_covered_drug_count ?? 0) >= 4);

    const pancBlocked = evaluateHypothesisV2(
      DS.acute_pancreatitis,
      "emergency",
      {},
      { findingResults: { epigastric_pain_radiating_to_back: "present", persistent_nausea_vomiting_pancreatitis: "present" } },
    );
    const pancConf = evaluateHypothesisV2(
      DS.acute_pancreatitis,
      "emergency",
      { serum_lipase_u_l: 1200 },
      {
        findingResults: { epigastric_pain_radiating_to_back: "present", persistent_nausea_vomiting_pancreatitis: "present" },
        criteriaAnswers: { atlanta_typical_epigastric_pain: "true", atlanta_2_of_3_met_or_lipase_3x: "true" },
      },
    );
    assert.notEqual(pancBlocked.decision, "RULED_IN_TREAT");
    assert.equal(pancConf.decision, "RULED_IN_TREAT");
  });

  it("A70: Ola 1B-1 Pyelonephritis + UGIB + Acute AF (Nitrofurantoin block, AF ECG gate + CHA2DS2-VA >=2)", () => {
    const pyeloNitro = compileTreatmentLineForPascalRx(
      DS.acute_pyelonephritis,
      "pyelonephritis_inpatient_and_outpatient",
      "pyelo_1L_ceftriaxone_iv",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "nitrofurantoin",
            atc: ["J01XE01"],
            daily_dose_mg: 200,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "new_start",
            days_on_therapy: 1,
            loading_dose_given: false,
            indication: "UTI",
            indication_criticality: 40,
            relapse_daily_hazard: 0.01,
          },
        ],
      },
    );
    assert.ok(pyeloNitro.disease_drug_alerts.some((a) => a.id === "DXGR_PYELO_NITROFURANTOIN_CONTRAINDICATED"));

    const exNoEcg = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { irregularly_irregular_pulse: "present", acute_palpitations_and_exertional_dyspnea: "present" },
      bedsideVitals: { hr_bpm: 136 },
      demographics: { age_years: 77 },
    });
    const afNo = exNoEcg.active_hypotheses.find((h) => h.disease_id === "acute_atrial_fibrillation");
    assert.ok(afNo && afNo.decision !== "RULED_IN_TREAT");

    const exEcg = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { irregularly_irregular_pulse: "present", acute_palpitations_and_exertional_dyspnea: "present" },
      conceptTests: { ecg_12lead_af_confirmation: "positive" },
      bedsideVitals: { hr_bpm: 136 },
      demographics: { age_years: 77 },
    });
    const afYes = exEcg.active_hypotheses.find((h) => h.disease_id === "acute_atrial_fibrillation");
    assert.ok(afYes && afYes.decision === "RULED_IN_TREAT");
    assert.ok(afYes.criteria_summaries.some((c) => c.criteria_id === "esc_2024_af_diagnosis_and_cha2ds2va" && (c.score_interval?.low ?? 0) >= 2));
  });

  it("A71: Ola 1B-2 Appendicitis + Necrotizing SSTI (CT supersedes US; STAT surgical lane)", () => {
    const sup = evaluateHypothesisV2(
      DS.acute_appendicitis,
      "emergency",
      { rlq_ultrasound_appendix: "negative", ct_abdomen_pelvis_appendicitis: "positive" },
      { findingResults: { rlq_pain_mcburney_tenderness: "present", pain_migration_periumbilical_to_rlq: "present" } },
    );
    const ctOnly = evaluateHypothesisV2(
      DS.acute_appendicitis,
      "emergency",
      { ct_abdomen_pelvis_appendicitis: "positive" },
      { findingResults: { rlq_pain_mcburney_tenderness: "present", pain_migration_periumbilical_to_rlq: "present" } },
    );
    assert.equal(sup.decision, "RULED_IN_TREAT");
    assert.ok(Math.abs(sup.posterior_mid - ctOnly.posterior_mid) < 1e-12);

    const exNsti = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        expanding_unilateral_erythema_warmth_edema: "present",
        nsti_pain_out_of_proportion_bullae_crepitus: "present",
      },
      bedsideVitals: { sbp_mmhg: 84, hr_bpm: 124, temp_c: 38.9 },
      baselineDrugIds: ["valproate", "venlafaxine"],
    });
    assert.ok(exNsti.mandatory_stat_actions.some((sa) => sa.id === "nsti_stat_surgical_debridement_and_broad_abx"));
  });

  it("A72: Ola 1B-2 DVT+PE Spectrum + HTN Emergency TOD Gate + AKI KDIGO STAT Hyperkalemia", () => {
    const wellsUnk = evaluateDiagnosticCriteria(DS.deep_vein_thrombosis, "wells_dvt_score", {
      wells_dvt_asymmetric_swelling: "true",
      wells_dvt_deep_tenderness_pitting: "true",
      wells_dvt_cancer_immob_prior: "false",
      wells_dvt_alternative_dx_more_likely: "unknown",
    });
    assert.deepEqual(wellsUnk.score_interval, { low: 1, high: 3 });

    const diffVte = evaluateDifferentialPanel(DEFAULT_CUBE_V2, "venous_thromboembolism_spectrum", "emergency", {
      sharedConceptResults: { concept_unilateral_leg_swelling: "present" },
      perDiseaseTests: {
        deep_vein_thrombosis: { compression_venous_ultrasound_dvt: "positive" },
        pulmonary_embolism: { ctpa_pulmonary_angiography: "positive" },
      },
    });
    assert.ok(
      diffVte.coexistence_alerts.some(
        (al) => al.diseases.includes("deep_vein_thrombosis") && al.diseases.includes("pulmonary_embolism"),
      ),
    );

    const exHtn = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      bedsideVitals: { sbp_mmhg: 196, dbp_mmhg: 118 },
      conceptFindings: { severe_bp_ge_180_120_crisis: "present" },
      conceptTests: { target_organ_damage_screen_ecg_trop_renal_tma: "negative" },
    });
    const htnRow = [...exHtn.active_hypotheses, ...exHtn.ruled_out_hypotheses].find((h) => h.disease_id === "hypertensive_emergency");
    assert.equal(htnRow?.decision, "RULED_OUT_EXCLUDE");

    const exAki = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { oliguria_or_anuria_lt_0_5_ml_kg_h: "present", volume_overload_uremia_or_hyperkalemia_signs: "present" },
      conceptTests: { serum_creatinine_kdigo_rise: 4.2 },
      baselineDrugIds: ["ibuprofen", "spironolactone"],
    });
    const akiRow = exAki.active_hypotheses.find((h) => h.disease_id === "acute_kidney_injury");
    assert.equal(akiRow?.decision, "RULED_IN_TREAT");
    assert.ok(exAki.mandatory_stat_actions.some((sa) => sa.id === "aki_stat_ecg_hyperkalemia_and_stop_nephrotoxins"));
  });

  it("A73: Ola 1B Full Closure (v3.0) — >=25 L4, >=75 vignettes, 9 shards & zero-code Enfermedad Actual E2E across Ola 1B", () => {
    assert.ok(Object.keys(DS).length >= 25);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 75);

    // Zero-code data-driven Enfermedad Actual parsing on brand-new Ola 1B diseases!
    const pPanc = parseClinicalNarrative(
      "Mujer de 54 años con litiasis vesicular, dolor en cinturón, epigastralgia intensa, lipasa 1240; toma ácido valproico.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pPanc.concept_findings.epigastric_pain_radiating_to_back, "present");
    assert.equal(pPanc.concept_findings.gallstones_alcohol_or_hypertriglyceridemia_risk, "present");
    assert.equal(pPanc.concept_tests.serum_lipase_u_l, 1240);
    assert.deepEqual(pPanc.baseline_drug_ids, ["valproate"]);

    const exPanc = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pPanc.concept_findings,
      conceptTests: pPanc.concept_tests,
      demographics: pPanc.demographics,
      baselineDrugIds: pPanc.baseline_drug_ids,
    });
    assert.equal(exPanc.active_hypotheses[0]?.disease_id, "acute_pancreatitis");
    assert.ok(["RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST"].includes(exPanc.active_hypotheses[0]?.decision));
    assert.ok(exPanc.active_hypotheses[0]?.rx_coupling.alerts.some((a) => a.id === "DXGR_PANCREATITIS_VALPROATE_DRUG_INDUCED"));

    const pApp = parseClinicalNarrative(
      "Varón de 23 años con dolor periumbilical que luego se localizó en FID, punto de McBurney positivo y signo de Blumberg positivo.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pApp.concept_findings.rlq_pain_mcburney_tenderness, "present");
    assert.equal(pApp.concept_findings.rebound_rigidity_or_rovsing_sign, "present");

    const pAki = parseClinicalNarrative(
      "Paciente de 72 años con oliguria, hiperkalemia severa y creatinina 4.6; toma ibuprofeno y espironolactona.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pAki.concept_findings.concept_oliguria_anuria, "present");
    assert.equal(pAki.concept_tests.serum_creatinine_kdigo_rise, 4.6);
  });

  it("A74: Ola 2A Acute Aortic Dissection — ADD-RS No-Imputation [1,2], CTA confirms, STAT anti-impulse & Apixaban/Thrombolytic/Vasodilator contraindications", () => {
    const addrsUnk = evaluateDiagnosticCriteria(DS.acute_aortic_dissection, "acc_aha_add_rs_score", {
      addrs_high_risk_condition: "false",
      addrs_high_risk_pain: "true",
      addrs_high_risk_exam: "unknown",
    });
    assert.deepEqual(addrsUnk.score_interval, { low: 1, high: 2 });

    const exAortic = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { abrupt_tearing_chest_back_pain: "present", pulse_or_sbp_differential_gt20: "present" },
      conceptTests: { cta_aorta_dissection: "positive" },
      baselineDrugIds: ["apixaban", "amlodipine"],
    });
    const aorticRow = exAortic.active_hypotheses.find((h) => h.disease_id === "acute_aortic_dissection");
    assert.equal(aorticRow?.decision, "RULED_IN_TREAT");
    assert.ok(exAortic.mandatory_stat_actions.some((sa) => sa.id === "aortic_stat_anti_impulse_and_ct_surgery"));
    assert.ok(aorticRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_AORTIC_ANTICOAGULANT_CONTRAINDICATED"));
    assert.ok(aorticRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_AORTIC_VASODILATOR_BEFORE_BB"));

    const aorticTpa = compileTreatmentLineForPascalRx(
      DS.acute_aortic_dissection,
      "acute_aortic_dissection_anti_impulse_2022",
      "aortic_1L_beta_blocker_plus_fentanyl",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "alteplase",
            atc: ["B01AD02"],
            daily_dose_mg: 90,
            route: "iv",
            infusion_mode: "extended",
            therapy_status: "new_start",
            days_on_therapy: 1,
            loading_dose_given: true,
            indication: "Suspected STEMI",
            indication_criticality: 95,
            relapse_daily_hazard: 0.05,
          },
        ],
      },
    );
    assert.ok(aorticTpa.disease_drug_alerts.some((a) => a.id === "DXGR_AORTIC_THROMBOLYTIC_CONTRAINDICATED"));
  });

  it("A75: Ola 2A Tension Pneumothorax — STAT decompression lane BEFORE CXR & POCUS Lung US supersedes negative supine CXR (0.0 drift)", () => {
    const ptxSup = evaluateHypothesisV2(
      DS.tension_pneumothorax,
      "emergency",
      { portable_supine_cxr_pneumothorax: "negative", pocus_lung_ultrasound_pneumothorax: "positive" },
      { findingResults: { absent_unilateral_breath_sounds: "present", pneumothorax_obstructive_shock_hypoxemia: "present" } },
    );
    const ptxUsOnly = evaluateHypothesisV2(
      DS.tension_pneumothorax,
      "emergency",
      { pocus_lung_ultrasound_pneumothorax: "positive" },
      { findingResults: { absent_unilateral_breath_sounds: "present", pneumothorax_obstructive_shock_hypoxemia: "present" } },
    );
    assert.equal(ptxSup.decision, "RULED_IN_TREAT");
    assert.ok(Math.abs(ptxSup.posterior_mid - ptxUsOnly.posterior_mid) < 1e-12);

    const exPtx = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { absent_unilateral_breath_sounds: "present", pneumothorax_obstructive_shock_hypoxemia: "present" },
      bedsideVitals: { sbp_mmhg: 78, spo2_pct: 84, hr_bpm: 134 },
    });
    assert.ok(exPtx.mandatory_stat_actions.some((sa) => sa.id === "tension_ptx_stat_needle_finger_decompression"));
  });

  it("A76: Ola 2A Pericarditis & Tamponade — ESC 2-of-4, STAT pericardiocentesis & Tier-2 Colchicine+Clarithromycin CONTRAINDICATED + Furosemide/Apixaban blocks", () => {
    const periCrit = evaluateDiagnosticCriteria(DS.acute_pericarditis_tamponade, "esc_2015_pericarditis_2of4_criteria", {
      esc_peri_typical_pain: "true",
      esc_peri_friction_rub: "true",
      esc_peri_ecg_changes: "unknown",
      esc_peri_effusion: "unknown",
    });
    assert.deepEqual(periCrit.score_interval, { low: 2, high: 4 });
    assert.ok(periCrit.matched_classifications.includes("ESC_PERICARDITIS_CONFIRMED"));

    const exTamp = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { pulsus_paradoxus_gt10_or_beck_triad: "present", tamponade_jvd_and_hypotension: "present" },
      conceptTests: { transthoracic_echo_pocus_pericardial_effusion: "positive" },
      baselineDrugIds: ["clarithromycin", "furosemide", "apixaban"],
    });
    const tampRow = exTamp.active_hypotheses.find((h) => h.disease_id === "acute_pericarditis_tamponade");
    assert.ok(exTamp.mandatory_stat_actions.some((sa) => sa.id === "tamponade_stat_urgent_pericardiocentesis"));
    assert.ok(tampRow?.rx_coupling.alerts.some((a) => a.id === "GR_CLASS_COLCHICINE_STRONG_3A4_PGP" && a.resolution_tier === "atc_class_fallback"));
    assert.ok(tampRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_TAMPONADE_DIURETIC_PRELOAD_COLLAPSE"));
    assert.ok(tampRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_TAMPONADE_ANTICOAGULANT_HEMOPERICARDIUM"));
  });

  it("A77: Ola 2A Biliary TG18 + Bologna SBO — Reynolds pentad STAT ERCP; SBO CT supersedes plain X-ray (0.0 drift) + strangulation STAT laparotomy", () => {
    const exChol = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        murphy_sign_ruq_tenderness: "present",
        jaundice_cholestasis_charcot: "present",
        reynolds_pentad_shock_confusion: "present",
      },
      conceptTests: { ruq_biliary_ultrasound: "positive" },
    });
    assert.ok(exChol.mandatory_stat_actions.some((sa) => sa.id === "cholangitis_stat_biliary_decompression_ercp"));

    const sboSup = evaluateHypothesisV2(
      DS.acute_bowel_obstruction,
      "emergency",
      { plain_abdominal_xray_sbo: "negative", ct_abdomen_contrast_sbo: "positive" },
      {
        findingResults: {
          abdominal_distension_sbo: "present",
          bilious_or_feculent_vomiting_obstipation: "present",
          prior_abdominal_surgery_or_hernia: "present",
        },
      },
    );
    const sboCtOnly = evaluateHypothesisV2(
      DS.acute_bowel_obstruction,
      "emergency",
      { ct_abdomen_contrast_sbo: "positive" },
      {
        findingResults: {
          abdominal_distension_sbo: "present",
          bilious_or_feculent_vomiting_obstipation: "present",
          prior_abdominal_surgery_or_hernia: "present",
        },
      },
    );
    assert.equal(sboSup.decision, "RULED_IN_TREAT");
    assert.ok(Math.abs(sboSup.posterior_mid - sboCtOnly.posterior_mid) < 1e-12);

    const exSbo = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { abdominal_distension_sbo: "present", sbo_strangulation_peritonitis_red_flag: "present" },
      conceptTests: { ct_abdomen_contrast_sbo: "positive" },
    });
    assert.ok(exSbo.mandatory_stat_actions.some((sa) => sa.id === "sbo_stat_emergency_laparotomy_strangulation"));
  });

  it("A78: Ola 2A & Master Nosology Closure (v3.1) — >=30 L4, >=90 vignettes, Master Index >=1200/26ch & zero-code Enfermedad Actual E2E", () => {
    assert.ok(Object.keys(DS).length >= 30);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 90);

    const nosoPath = path.join(ROOT, "data", "catalog", "nosology_master_index_v3.json");
    const noso = JSON.parse(fs.readFileSync(nosoPath, "utf-8")) as {
      summary: { total_target_entities: number; l4_verified_count: number; icd11_chapters_mapped: number };
      entities: Array<{ id: string; status: string }>;
    };
    assert.ok(noso.entities.length >= 1200);
    assert.equal(noso.summary.icd11_chapters_mapped, 26);
    assert.equal(noso.summary.l4_verified_count, Object.keys(DS).length);

    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.equal(mfRaw.nosology_coverage?.l4_verified_count, Object.keys(DS).length);
    assert.equal(mfRaw.nosology_coverage?.total_target_entities, noso.entities.length);

    // Zero-code Enfermedad Actual parsing on all 5 brand-new Ola 2A diseases!
    const pAortic = parseClinicalNarrative(
      "Varón de 64 años con dolor torácico desgarrante súbito interescapular, asimetría de pulsos, flap intimal en angioTC; toma apixabán.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pAortic.concept_findings.abrupt_tearing_chest_back_pain, "present");
    assert.equal(pAortic.concept_findings.pulse_or_sbp_differential_gt20, "present");
    assert.equal(pAortic.concept_tests.cta_aorta_dissection, "positive");
    assert.deepEqual(pAortic.baseline_drug_ids, ["apixaban"]);

    const pBiliary = parseClinicalNarrative(
      "Mujer de 56 años con dolor en hipocondrio derecho, signo de Murphy positivo, ictericia y pared vesicular engrosada.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pBiliary.concept_findings.murphy_sign_ruq_tenderness, "present");
    assert.equal(pBiliary.concept_findings.jaundice_cholestasis_charcot, "present");
    assert.equal(pBiliary.concept_tests.ruq_biliary_ultrasound, "positive");

    const pPeri = parseClinicalNarrative(
      "Varón de 34 años con dolor que mejora al inclinarse hacia adelante, frote pericárdico, elevación difusa del ST; toma claritromicina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pPeri.concept_findings.positional_pleuritic_chest_pain, "present");
    assert.equal(pPeri.concept_findings.pericardial_friction_rub, "present");
    assert.equal(pPeri.concept_tests.ecg_diffuse_st_elevation_pr_depression, "positive");

    const pSbo = parseClinicalNarrative(
      "Mujer de 68 años con cirugía abdominal previa, distensión abdominal, vómitos fecaloideos y punto de transición en TC.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pSbo.concept_findings.prior_abdominal_surgery_or_hernia, "present");
    assert.equal(pSbo.concept_findings.abdominal_distension_sbo, "present");
    assert.equal(pSbo.concept_findings.bilious_or_feculent_vomiting_obstipation, "present");
    assert.equal(pSbo.concept_tests.ct_abdomen_contrast_sbo, "positive");
  });

  it("A79: Ola 2B OB/GYN Closure (v3.2) — >=35 L4, Cap. 18 shard, Preeclampsia ACEI block, Ectopic MTX+NSAID Tier-2, PPH E-MOTIVE STAT & Ovarian Torsion normal Doppler safety", () => {
    assert.ok(Object.keys(DS).length >= 35);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok("18" in mfRaw.chapters);

    const ectMtx = compileTreatmentLineForPascalRx(
      DS.ectopic_pregnancy,
      "ectopic_pregnancy_acog_2018",
      "ectopic_1L_methotrexate_im_unruptured",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "ibuprofen",
            daily_dose_mg: 1200,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "new_start",
            days_on_therapy: 1,
            loading_dose_given: false,
            indication: "Pelvic pain",
            indication_criticality: 30,
            relapse_daily_hazard: 0.005,
          },
        ],
      },
    );
    assert.ok(ectMtx.disease_drug_alerts.some((a) => a.id === "GR_CLASS_MTX_NSAID_TOXICITY" && a.resolution_tier === "atc_class_fallback"));

    const exPph = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { pph_excessive_bleeding_ge_500_1000ml: "present", uterine_atony_boggy_uterus: "present" },
      conceptTests: { quantitative_blood_loss_calibrated_drape: "positive" },
    });
    assert.ok(exPph.mandatory_stat_actions.some((sa) => sa.id === "pph_stat_emotive_bundle_oxytocin_txa"));

    const torNormDoppler = evaluateHypothesisV2(
      DS.ovarian_torsion,
      "emergency",
      { ovarian_color_doppler_flow: "negative", pelvic_tvus_whirlpool_enlarged_ovary: "positive" },
      { findingResults: { sudden_severe_unilateral_adnexal_pain: "present", known_ovarian_cyst_ge_5cm_or_palpable_mass: "present" } },
    );
    assert.notEqual(torNormDoppler.decision, "RULED_OUT_EXCLUDE");
  });

  it("A80: Ola 2C Global/ID Closure (v3.3) — >=40 L4, IE ETE>ETT & TB Xpert>AFB (0.0 drift), TB Rifampin+Apixaban Tier-1 & SBP PMN >=250 gate", () => {
    assert.ok(Object.keys(DS).length >= 40);
    const tbSup = evaluateHypothesisV2(
      DS.pulmonary_tuberculosis,
      "outpatient",
      { sputum_afb_smear_zn: "negative", xpert_mtb_rif_ultra: "positive" },
      { findingResults: { tb_chronic_cough_ge_2_3_weeks: "present" } },
    );
    const tbXpertOnly = evaluateHypothesisV2(
      DS.pulmonary_tuberculosis,
      "outpatient",
      { xpert_mtb_rif_ultra: "positive" },
      { findingResults: { tb_chronic_cough_ge_2_3_weeks: "present" } },
    );
    assert.ok(Math.abs(tbSup.posterior_mid - tbXpertOnly.posterior_mid) < 1e-12);

    const tbDoac = estimateDiseaseRxCoupling(DS.pulmonary_tuberculosis, "outpatient", ["apixaban"], [], { cube: DEFAULT_CUBE_V2 });
    assert.ok(tbDoac.alerts.some((a) => a.id === "GR_RIFAMPIN_DOAC"));

    const exSbp = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: { cirrhosis_ascites_decompensation: "present", sbp_hepatic_encephalopathy_or_aki_shock: "present" },
      conceptTests: { ascitic_fluid_pmn_count: 580 },
      baselineDrugIds: ["ibuprofen"],
    });
    const sbpRow = exSbp.active_hypotheses.find((h) => h.disease_id === "spontaneous_bacterial_peritonitis");
    assert.equal(sbpRow?.decision, "RULED_IN_TREAT");
    assert.ok(sbpRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_SBP_NSAIDS_AMINOGLYCOSIDES_HRS_CONTRAINDICATED"));
  });

  it("A81: Ola 2D Endocrine/Anaphylaxis/Tox Closure (v3.4) — >=46 L4, Cap. 04 & 22 shards, Anaphylaxis BB/Glucagon, APAP 340 NAC, Adrenal Crisis + Rifampin, Hypo 38 & Narrative E2E", () => {
    assert.ok(Object.keys(DS).length >= 46);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok("04" in mfRaw.chapters);
    assert.ok("22" in mfRaw.chapters);

    const anaphBb = compileTreatmentLineForPascalRx(
      DS.anaphylaxis_acute,
      "anaphylaxis_wao_2020_protocol",
      "anaph_1L_im_epinephrine_and_crystalloid",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "propranolol",
            atc: ["C07AA05"],
            daily_dose_mg: 80,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "chronic",
            days_on_therapy: 90,
            loading_dose_given: false,
            indication: "HTN",
            indication_criticality: 50,
            relapse_daily_hazard: 0.01,
          },
        ],
      },
    );
    assert.ok(anaphBb.disease_drug_alerts.some((a) => a.id === "DXGR_ANAPHYLAXIS_BETA_BLOCKER_GLUCAGON_PATHWAY"));

    const exApap = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { apap_toxic_ingestion_history_ge_10g: "present" },
      conceptTests: { acetaminophen_4h_level_mcg_ml: 340 },
      baselineDrugIds: ["acetaminophen"],
    });
    const apapRow = exApap.active_hypotheses.find((h) => h.disease_id === "acetaminophen_overdose");
    assert.equal(apapRow?.decision, "RULED_IN_TREAT");
    assert.ok(apapRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_APAP_DUPLICATE_ACETAMINOPHEN_CONTRAINDICATED"));

    const pAnaph = parseClinicalNarrative(
      "Mujer de 28 años tras picadura de avispa con urticaria generalizada y angioedema, estridor laríngeo y shock anafiláctico.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pAnaph.concept_findings.anaphylaxis_mucocutaneous_urticaria_angioedema, "present");
    assert.equal(pAnaph.concept_findings.anaphylaxis_airway_stridor_bronchospasm_hypoxemia, "present");
    assert.equal(pAnaph.concept_findings.anaphylaxis_distributive_shock_syncope, "present");

    const pApap = parseClinicalNarrative(
      "Joven de 22 años con sobredosis de paracetamol y paracetamol a las 4 horas de 240.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pApap.concept_findings.apap_toxic_ingestion_history_ge_10g, "present");
    assert.equal(pApap.concept_tests.acetaminophen_4h_level_mcg_ml, 240);
  });

  it("A82: Ola 2E-1 Cardio/Neumo/GI Closure — >=55 L4, AMI CTA>Lactate & PPU CT>CXR (0.0 drift), VT Verapamil block & ARDS PaFi 110", () => {
    assert.ok(Object.keys(DS).length >= 55);
    const amiSup = evaluateHypothesisV2(
      DS.mesenteric_ischemia_acute,
      "emergency",
      { ami_lactate_ddimer_screen: "negative", cta_abdomen_triphasic_mesenteric: "positive" },
      { findingResults: { ami_pain_out_of_proportion_to_exam: "present" } },
    );
    const amiCta = evaluateHypothesisV2(
      DS.mesenteric_ischemia_acute,
      "emergency",
      { cta_abdomen_triphasic_mesenteric: "positive" },
      { findingResults: { ami_pain_out_of_proportion_to_exam: "present" } },
    );
    assert.ok(Math.abs(amiSup.posterior_mid - amiCta.posterior_mid) < 1e-12);

    const ppuSup = evaluateHypothesisV2(
      DS.peptic_ulcer_perforation,
      "emergency",
      { upright_chest_xray_free_air: "negative", ct_abdomen_pneumoperitoneum_ppu: "positive" },
      { findingResults: { ppu_board_like_abdominal_rigidity_peritonitis: "present" } },
    );
    const ppuCt = evaluateHypothesisV2(
      DS.peptic_ulcer_perforation,
      "emergency",
      { ct_abdomen_pneumoperitoneum_ppu: "positive" },
      { findingResults: { ppu_board_like_abdominal_rigidity_peritonitis: "present" } },
    );
    assert.ok(Math.abs(ppuSup.posterior_mid - ppuCt.posterior_mid) < 1e-12);

    const vtVerap = compileTreatmentLineForPascalRx(
      DS.ventricular_tachycardia_storm,
      "vt_storm_esc_2022",
      "vt_1L_amiodarone_iv_plus_propranolol",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "verapamil",
            atc: ["C08DA01"],
            daily_dose_mg: 240,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "chronic",
            days_on_therapy: 60,
            loading_dose_given: false,
            indication: "HTN",
            indication_criticality: 50,
            relapse_daily_hazard: 0.01,
          },
        ],
      },
    );
    assert.ok(vtVerap.disease_drug_alerts.some((a) => a.id === "DXGR_VT_NON_DHP_CCB_VERAPAMIL_CONTRAINDICATED"));
  });

  it("A83: Ola 2E-2 Closure — Cap. 15 shard (Septic Arthritis WBC 120k + Steroid block), FN RAN 80 STAT, SAH Phenytoin/Apixaban & Organophosphate STAT", () => {
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok("15" in mfRaw.chapters);

    const saSteroid = compileTreatmentLineForPascalRx(
      DS.septic_arthritis,
      "septic_arthritis_empiric_iv_and_drainage",
      "sa_1L_vancomycin_plus_ceftriaxone_and_drainage",
      {
        cube: DEFAULT_CUBE_V2,
        baselineOrders: [
          {
            drug_id: "prednisone",
            atc: ["H02AB07"],
            daily_dose_mg: 40,
            route: "oral",
            infusion_mode: "bolus",
            therapy_status: "new_start",
            days_on_therapy: 1,
            loading_dose_given: false,
            indication: "Joint pain",
            indication_criticality: 20,
            relapse_daily_hazard: 0.01,
          },
        ],
      },
    );
    assert.ok(saSteroid.disease_drug_alerts.some((a) => a.id === "DXGR_SA_CORTICOSTEROIDS_DESTRUCTION_CONTRAINDICATED"));

    const exSah = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_thunderclap_headache: "present", sah_neck_stiffness_photophobia_vomiting: "present" },
      conceptTests: { ct_head_noncontrast_sah_6h: "positive" },
      baselineDrugIds: ["phenytoin", "apixaban"],
    });
    const sahRow = exSah.active_hypotheses.find((h) => h.disease_id === "subarachnoid_hemorrhage");
    assert.ok(sahRow && (sahRow.decision === "RULED_IN_TREAT" || sahRow.decision === "EMPIRIC_TREAT_AND_TEST"));
    assert.ok(sahRow.rx_coupling.alerts.some((a) => a.id === "DXGR_SAH_PHENYTOIN_CYP3A4_NIMODIPINE_CONTRAINDICATED"));
    assert.ok(sahRow.rx_coupling.alerts.some((a) => a.id === "DXGR_SAH_ANTICOAGULANTS_THROMBOLYTICS_CONTRAINDICATED"));
  });

  it("A84: FULL OLA 2 CLOSURE (v3.5) — >=63 L4, >=189 vignettes, >=13 ICD-11 shards, <40% core & Zero-Code Enfermedad Actual E2E across Ola 2E", () => {
    assert.ok(Object.keys(DS).length >= 63);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 189);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(Object.keys(mfRaw.chapters).length >= 13);
    assert.ok(mfRaw.compression_ratio < 0.4);
    assert.equal(mfRaw.nosology_coverage?.l4_verified_count, Object.keys(DS).length);

    const pSah = parseClinicalNarrative(
      "Mujer de 51 años con cefalea en trueno súbita, rigidez de nuca y sangre en cisternas basales en TC; toma apixabán y fenitoína.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pSah.concept_findings.concept_thunderclap_headache, "present");
    assert.equal(pSah.concept_tests.ct_head_noncontrast_sah_6h, "positive");
    assert.deepEqual(pSah.baseline_drug_ids, ["apixaban", "phenytoin"]);

    const pFn = parseClinicalNarrative(
      "Varón de 60 años en quimioterapia hace 10 días con fiebre 38.9 °C y RAN de 120.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pFn.concept_findings.fn_recent_cytotoxic_chemo_or_hematologic_malignancy, "present");
    assert.equal(pFn.concept_tests.neutrophil_count_anc_per_ul, 120);

    const pSa = parseClinicalNarrative(
      "Paciente con artritis séptica, rodilla hinchada caliente y muy dolorosa, y leucocitos sinoviales de 110000.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pSa.concept_findings.sa_acute_monoarticular_pain_swelling_warmth, "present");
    assert.equal(pSa.concept_tests.synovial_fluid_wbc_count_per_ul, 110000);

    const pOp = parseClinicalNarrative(
      "Trabajador rural con intoxicación por organofosforados, broncorrea profusa y bradicardia, sialorrea diaforesis y miosis puntiforme.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pOp.concept_findings.op_killer_bs_bronchorrhea_bronchospasm_bradycardia, "present");
    assert.equal(pOp.concept_findings.op_dumbels_miosis_salivation_diaphoresis_diarrhea, "present");
  });

  it("A85: Specialty Catalog v1 — 16 clinical specialties mapped in catalog & manifest_v3 (100% L4 specialty + P0/P1 tier parity)", () => {
    const scPath = path.join(ROOT, "data", "catalog", "specialty_catalog_v1.json");
    assert.ok(fs.existsSync(scPath), "specialty_catalog_v1.json must exist");
    const sc = JSON.parse(fs.readFileSync(scPath, "utf-8"));
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.equal(sc.total_specialties, 16);
    assert.equal(mfRaw.specialty_catalog?.length, 16);
    const liveIds = Object.keys(DS);
    assert.equal(Object.keys(mfRaw.disease_to_specialty ?? {}).length, liveIds.length);
    assert.equal(Object.keys(mfRaw.disease_to_priority ?? {}).length, liveIds.length);
    for (const did of liveIds) {
      assert.ok(mfRaw.disease_to_specialty[did], `${did} must have a specialty_track`);
      assert.ok(mfRaw.disease_to_priority[did], `${did} must have a priority_tier`);
    }
    const sumL4 = (mfRaw.specialty_catalog as Array<{ l4_verified: number }>).reduce((acc, s) => acc + s.l4_verified, 0);
    assert.equal(sumL4, liveIds.length);
    assert.ok((mfRaw.nosology_coverage?.p0_p1_total ?? 0) >= 750);
  });

  it("A86: Ola 3A Cardio+Endocrino P0/P1 — >=73 L4, >=219 vignettes, P1 HTA ABPM gate, DM2 HbA1c 8.4, HyperK 7.1 STAT & Zero-Code Narrative", () => {
    assert.ok(Object.keys(DS).length >= 73);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 219);

    const exHtn = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: { htn_repeated_office_bp_ge_140_90: "present" },
      baselineDrugIds: ["ibuprofen"],
    });
    const htnRow = exHtn.active_hypotheses.find((h) => h.disease_id === "essential_hypertension");
    assert.equal(htnRow?.decision, "TEST_TO_VALIDATE");
    assert.ok(htnRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_HTN_NSAIDS_BLUNT_ANTIHYPERTENSIVES_AVOID"));

    const pDm2 = parseClinicalNarrative("Paciente con poliuria y polidipsia cronica y HbA1c de 8.4%; toma ciprofloxacina.", DEFAULT_CUBE_V2);
    assert.equal(pDm2.concept_tests.hba1c_percent_t2d, 8.4);
    assert.deepEqual(pDm2.baseline_drug_ids, ["ciprofloxacin"]);

    const pHk = parseClinicalNarrative("Paciente con ondas t picudas en ecg y potasio serico de 7.1; toma espironolactona e ibuprofeno.", DEFAULT_CUBE_V2);
    assert.equal(pHk.concept_tests.serum_potassium_meq_l, 7.1);
    const exHk = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pHk.concept_findings,
      conceptTests: pHk.concept_tests,
      baselineDrugIds: pHk.baseline_drug_ids,
    });
    const hkRow = exHk.active_hypotheses.find((h) => h.disease_id === "severe_hyperkalemia");
    assert.ok(hkRow && (hkRow.decision === "RULED_IN_TREAT" || hkRow.decision === "EMPIRIC_TREAT_AND_TEST"));
    assert.ok(exHk.mandatory_stat_actions.some((sa) => sa.id === "hyperk_stat_calcium_gluconate_insulin_dextrose_ecg"));
    assert.ok(hkRow.rx_coupling.alerts.some((a) => a.id === "DXGR_HYPERK_SPIRONOLACTONE_MRA_CONTRAINDICATED"));
  });

  it("A87: Ola 3B Neumo+Gastro+Nefro P0/P1 — >=83 L4, >=249 vignettes, Empyema POCUS>CXR (0.0 drift), CKD eGFR 34, Rhabdo CK 24k STAT & HE Valproate block", () => {
    assert.ok(Object.keys(DS).length >= 83);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 249);

    const empBoth = evaluateHypothesisV2(
      DS.pleural_effusion_empyema, "ward",
      { pleural_pocus_ultrasound_effusion_septations: "positive", pleural_chest_xray_blunting: "negative" },
      { findingResults: { pleural_dullness_absent_breath_sounds_decreased_fremitus: "present" } },
    );
    const empPocus = evaluateHypothesisV2(
      DS.pleural_effusion_empyema, "ward",
      { pleural_pocus_ultrasound_effusion_septations: "positive" },
      { findingResults: { pleural_dullness_absent_breath_sounds_decreased_fremitus: "present" } },
    );
    assert.ok(Math.abs(empBoth.posterior_mid - empPocus.posterior_mid) < 1e-12);

    const pRhab = parseClinicalNarrative(
      "Paciente con mialgias intensas con orina oscura color coca cola y CK de 24000; toma simvastatina y claritromicina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pRhab.concept_tests.serum_creatine_kinase_ck_u_l, 24000);
    const exRhab = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pRhab.concept_findings,
      conceptTests: pRhab.concept_tests,
      baselineDrugIds: pRhab.baseline_drug_ids,
    });
    const rhabRow = exRhab.active_hypotheses.find((h) => h.disease_id === "rhabdomyolysis");
    assert.ok(rhabRow && (rhabRow.decision === "RULED_IN_TREAT" || rhabRow.decision === "EMPIRIC_TREAT_AND_TEST"));
    assert.ok(exRhab.mandatory_stat_actions.some((sa) => sa.id === "rhabdo_stat_isotonic_iv_fluids_and_ecg_potassium"));
    assert.ok(rhabRow.rx_coupling.alerts.some((a) => a.id === "DXGR_RHABDO_STATINS_CLARITHROMYCIN_MYOTOXIC_CONTRAINDICATED"));

    const pCkd = parseClinicalNarrative("Paciente con enfermedad renal cronica y TFG de 34; toma ibuprofeno.", DEFAULT_CUBE_V2);
    assert.equal(pCkd.concept_tests.egfr_ml_min_ckd_epi, 34);
  });

  it("A88: Ola 3C Neuro+Psiq+Reuma+Infecto P0/P1 — >=95 L4, >=285 vignettes, DT CIWA 24 STAT Thiamine+BZD, GCA STAT steroids, Gout Claritro block, HSV Acyclovir & HIV CD4 140", () => {
    assert.ok(Object.keys(DS).length >= 95);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 285);

    const pAw = parseClinicalNarrative(
      "Paciente con temblor diaforesis y taquicardia por abstinencia, alucinaciones con delirium tremens y CIWA-Ar de 24; toma fenitoina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pAw.concept_tests.ciwa_ar_alcohol_withdrawal_score, 24);
    const exAw = evaluateExplorerPool(DEFAULT_CUBE_V2, "icu", {
      conceptFindings: pAw.concept_findings,
      conceptTests: pAw.concept_tests,
      baselineDrugIds: pAw.baseline_drug_ids,
    });
    const awRow = exAw.active_hypotheses.find((h) => h.disease_id === "alcohol_withdrawal_delirium_tremens");
    assert.ok(awRow && awRow.decision === "RULED_IN_TREAT");
    assert.ok(exAw.mandatory_stat_actions.some((sa) => sa.id === "aw_stat_thiamine_before_dextrose_and_iv_benzodiazepines"));
    assert.ok(awRow.rx_coupling.alerts.some((a) => a.id === "DXGR_AW_PHENYTOIN_INEFFECTIVE_SEIZURES_AVOID"));

    const exGca = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        gca_new_headache_age_ge_50_scalp_temporal_tenderness: "present",
        gca_jaw_claudication_or_pmr_shoulder_girdle_stiffness: "present",
        gca_visual_loss_amaurosis_fugax_diplopia_emergency: "present",
      },
    });
    const gcaRow = exGca.active_hypotheses.find((h) => h.disease_id === "giant_cell_arteritis");
    assert.equal(gcaRow?.decision, "EMPIRIC_TREAT_AND_TEST");
    assert.ok(exGca.mandatory_stat_actions.some((sa) => sa.id === "gca_stat_high_dose_steroids_before_biopsy_vision_saving"));

    const pHiv = parseClinicalNarrative(
      "Paciente con candidiasis oral muguet con perdida de peso, VIH positivo confirmado y CD4 de 140; toma rifampicina y carbonato de calcio.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pHiv.concept_tests.cd4_t_cell_count_per_ul, 140);
    const exHiv = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pHiv.concept_findings,
      conceptTests: pHiv.concept_tests,
      baselineDrugIds: pHiv.baseline_drug_ids,
    });
    const hivRow = exHiv.active_hypotheses.find((h) => h.disease_id === "hiv_aids_antiretroviral_core");
    assert.equal(hivRow?.decision, "RULED_IN_TREAT");
    assert.ok(hivRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_HIV_RIFAMPIN_PHENYTOIN_INSTI_FAILURE_AVOID"));
    assert.ok(hivRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_HIV_CALCIUM_CATIONS_INSTI_CHELATION_CAUTION"));
  });

  it("A89: Ola 3D Hemato/Peds/Derm/Oftalmo/Gine/Tox/Geriatría — Caps. 03/09/10/14 live, TTP PLASMIC 7, Glaucoma PIO 62, COHb 32, Geriatric Falls TUG 22 & Zero-Code Narrative", () => {
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    for (const ch of ["03", "09", "10", "14"]) {
      assert.ok(mfRaw.chapters[ch], `Chapter ${ch} shard must be active`);
    }

    const pGlauc = parseClinicalNarrative(
      "Mujer de 66 anos con dolor ocular intenso con halos y vomitos, pupila midriatica fija y cornea opaca y PIO de 62; toma paroxetina y quetiapina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pGlauc.concept_tests.intraocular_pressure_iop_mmhg, 62);
    const exGlauc = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pGlauc.concept_findings,
      conceptTests: pGlauc.concept_tests,
      baselineDrugIds: pGlauc.baseline_drug_ids,
    });
    const glaucRow = exGlauc.active_hypotheses.find((h) => h.disease_id === "acute_angle_closure_glaucoma");
    assert.equal(glaucRow?.decision, "RULED_IN_TREAT");
    assert.ok(exGlauc.mandatory_stat_actions.some((sa) => sa.id === "aacg_stat_acetazolamide_timolol_pilocarpine_and_laser_iridotomy"));
    assert.ok(glaucRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_AACG_ANTICHOLINERGICS_TCAS_MYDRIATICS_BLINDNESS_CONTRAINDICATED"));

    const pTtp = parseClinicalNarrative(
      "Mujer de 42 anos con esquistocitos con plaquetas muy bajas y coombs negativo, trombocitopenia con confusion y esquistocitos y score PLASMIC de 7; toma ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pTtp.concept_tests.plasmic_score_ttp, 7);
    const exTtp = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pTtp.concept_findings,
      conceptTests: pTtp.concept_tests,
      baselineDrugIds: pTtp.baseline_drug_ids,
    });
    const ttpRow = exTtp.active_hypotheses.find((h) => h.disease_id === "ttp_hus_microangiopathy");
    assert.ok(ttpRow && (ttpRow.decision === "RULED_IN_TREAT" || ttpRow.decision === "EMPIRIC_TREAT_AND_TEST"));
    assert.ok(exTtp.mandatory_stat_actions.some((sa) => sa.id === "ttp_stat_urgent_plasma_exchange_steroids_and_avoid_platelets"));
    assert.ok(ttpRow.rx_coupling.alerts.some((a) => a.id === "DXGR_TTP_NSAIDS_ANTIPLATELETS_SEVERE_THROMBOCYTOPENIA_CONTRAINDICATED"));

    const pFalls = parseClinicalNarrative(
      "Varon de 79 anos con caidas recurrentes en adulto mayor, polifarmacia con benzodiazepinas y caidas y TUG de 22; toma quetiapina, fentanilo y furosemida.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pFalls.concept_tests.timed_up_and_go_tug_seconds, 22);
    const exFalls = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pFalls.concept_findings,
      conceptTests: pFalls.concept_tests,
      baselineDrugIds: pFalls.baseline_drug_ids,
    });
    const fallsRow = exFalls.active_hypotheses.find((h) => h.disease_id === "geriatric_falls_frailty");
    assert.equal(fallsRow?.decision, "RULED_IN_TREAT");
    assert.ok(fallsRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_FALLS_FRIDS_BEERS_ANTICHOLINERGICS_OPIOIDS_BZD_AVOID"));
    assert.ok(fallsRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_FALLS_LOOP_DIURETICS_ORTHOSTATISM_CAUTION"));
  });

  it("A90: FULL OLA 3 CLOSURE (v4.0) — >=108 L4 (D3-E1-Rx2), >=324 vignettes, >=17 ICD-11 shards, ALL 16/16 clinical specialties active & <40% core", () => {
    assert.ok(Object.keys(DS).length >= 108);
    const vFile = JSON.parse(fs.readFileSync(VIGNETTES_PATH, "utf-8")) as { vignettes: Array<Record<string, unknown>> };
    assert.ok(vFile.vignettes.length >= 324);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(Object.keys(mfRaw.chapters).length >= 17);
    const activeSpecs = (mfRaw.specialty_catalog as Array<{ l4_verified: number }>).filter((s) => s.l4_verified >= 1).length;
    assert.equal(activeSpecs, 16, "ALL 16/16 clinical specialties must have >=1 L4 disease");
    assert.ok((mfRaw.nosology_coverage?.p0_verified ?? 0) >= 84);
    assert.ok((mfRaw.nosology_coverage?.p1_verified ?? 0) >= 24);
    assert.ok(mfRaw.compression_ratio < 0.40);
  });

  it("A91: Ola 4A Med.Interna >=55% & Psiquiatría >=50% — >=121 L4, Cap.24 live, Catatonia BFCRS 7/no-AP, Suicide C-SSRS 5, OUD COWS 16 & Zero-Code Narrative", () => {
    assert.ok(Object.keys(DS).length >= 121);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["24"], "Chapter 24 shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("medicina_interna_gral")?.p0_p1_coverage_pct ?? 0) >= 55.0);
    assert.ok((bySpec.get("psiquiatria")?.p0_p1_coverage_pct ?? 0) >= 50.0);

    const pCat = parseClinicalNarrative(
      "Paciente con mutismo estupor y flexibilidad cerea, catatonia maligna con fiebre y rigidez y Bush Francis de 7; toma quetiapina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pCat.concept_tests.bush_francis_catatonia_screening_score, 7);
    const exCat = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pCat.concept_findings,
      conceptTests: pCat.concept_tests,
      baselineDrugIds: pCat.baseline_drug_ids,
    });
    const catRow = exCat.active_hypotheses.find((h) => h.disease_id === "catatonia_acute");
    assert.ok(catRow && (catRow.decision === "RULED_IN_TREAT" || catRow.decision === "EMPIRIC_TREAT_AND_TEST"));
    assert.ok(catRow.rx_coupling.alerts.some((a) => a.id === "DXGR_CATATONIA_ANTIPSYCHOTICS_PRECIPITATE_MALIGNANT_NMS_CONTRAINDICATED"));

    const pOud = parseClinicalNarrative(
      "Paciente con piloereccion midriasis y diarrea por opioides, trastorno por consumo de opioides y COWS de 16; toma rifampicina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pOud.concept_tests.cows_clinical_opiate_withdrawal_scale, 16);
    const exOud = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pOud.concept_findings,
      conceptTests: pOud.concept_tests,
      baselineDrugIds: pOud.baseline_drug_ids,
    });
    const oudRow = exOud.active_hypotheses.find((h) => h.disease_id === "opioid_use_disorder_withdrawal");
    assert.equal(oudRow?.decision, "RULED_IN_TREAT");
    assert.ok(oudRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_OUD_QT_AND_CYP_INDUCER_METHADONE_BZD_CAUTION"));
  });

  it("A92: Ola 4B Cardio >=50% & Neumo/Cap.07 Sueño — >=135 L4, Cap.07 live, PVT Apixaban CONTRAINDICATED, OSA STOP-BANG 6/AHI 36 Fentanyl block & PAD ABI 0.62", () => {
    assert.ok(Object.keys(DS).length >= 135);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["07"], "Chapter 07 Sleep shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("cardiologia")?.p0_p1_coverage_pct ?? 0) >= 50.0);

    const pPvt = parseClinicalNarrative(
      "Paciente con desaparicion del clic metalico valvula mecanica, inr subterapeutico con valvula mecanica y ete confirma trombosis de valvula protesica; toma apixaban.",
      DEFAULT_CUBE_V2,
    );
    const exPvt = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pPvt.concept_findings,
      conceptTests: pPvt.concept_tests,
      baselineDrugIds: pPvt.baseline_drug_ids,
    });
    const pvtRow = exPvt.active_hypotheses.find((h) => h.disease_id === "prosthetic_valve_thrombosis");
    assert.equal(pvtRow?.decision, "RULED_IN_TREAT");
    assert.ok(pvtRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_PVT_DOACS_MECHANICAL_VALVE_FATAL_THROMBOSIS_CONTRAINDICATED"));

    const pOsa = parseClinicalNarrative(
      "Varon de 56 anos con ronquido fuerte con pausas respiratorias presenciadas, somnolencia diurna excesiva y cefalea matutina, stop bang de 6 e iah de 36; toma fentanilo.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pOsa.concept_tests.stop_bang_osa_screening_score, 6);
    assert.equal(pOsa.concept_tests.ahi_apnea_hypopnea_index_events_hr, 36);
    const exOsa = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pOsa.concept_findings,
      conceptTests: pOsa.concept_tests,
      baselineDrugIds: pOsa.baseline_drug_ids,
    });
    const osaRow = exOsa.active_hypotheses.find((h) => h.disease_id === "obstructive_sleep_apnea");
    assert.equal(osaRow?.decision, "RULED_IN_TREAT");
    assert.ok(osaRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_OSA_OPIOIDS_BENZODIAZEPINES_FATAL_NOCTURNAL_APNEA_CONTRAINDICATED"));

    const pPad = parseClinicalNarrative(
      "Paciente fumador con claudicacion intermitente en pantorrillas, pulsos pedios ausentes y pies frios e itb de 0.62; toma omeprazol y claritromicina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pPad.concept_tests.abi_ankle_brachial_index, 0.62);
    const exPad = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pPad.concept_findings,
      conceptTests: pPad.concept_tests,
      baselineDrugIds: pPad.baseline_drug_ids,
    });
    const padRow = exPad.active_hypotheses.find((h) => h.disease_id === "peripheral_artery_disease");
    assert.equal(padRow?.decision, "RULED_IN_TREAT");
    assert.ok(padRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_PAD_OMEPRAZOLE_CLOPIDOGREL_AND_CLARITHROMYCIN_STATIN_DDI_AVOID"));
  });

  it("A93: Ola 4C Endocrino >=40% & Hemato-Onco/Cap.02 Neoplasias — >=148 L4, Cap.02 live, HIT 4Ts 7, HipoK 2.1, HiperCa 15.4 & Myeloma SLiM-CRAB NSAID block", () => {
    assert.ok(Object.keys(DS).length >= 148);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["02"], "Chapter 02 Neoplasms shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("endocrinologia")?.p0_p1_coverage_pct ?? 0) >= 40.0);

    const pHit = parseClinicalNarrative(
      "Paciente con caida de plaquetas mayor 50 por ciento tras heparina, trombosis nueva bajo tratamiento con heparina, score 4Ts de 7 y anti pf4 positivo confirma hit; toma ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pHit.concept_tests.hit_4ts_pretest_score, 7);
    const exHit = evaluateExplorerPool(DEFAULT_CUBE_V2, "icu", {
      conceptFindings: pHit.concept_findings,
      conceptTests: pHit.concept_tests,
      baselineDrugIds: pHit.baseline_drug_ids,
    });
    const hitRow = exHit.active_hypotheses.find((h) => h.disease_id === "heparin_induced_thrombocytopenia");
    assert.equal(hitRow?.decision, "RULED_IN_TREAT");
    assert.ok(hitRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_HIT_HEPARINS_LMWH_AND_ACUTE_WARFARIN_GANGRENE_CONTRAINDICATED"));

    const pHk = parseClinicalNarrative(
      "Paciente con debilidad muscular severa por hipopotasemia, ecg con ondas u prominentes y qt largo y potasio de 2.1; toma furosemida y ondansetron.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pHk.concept_tests.serum_potassium_hypok_meq_l, 2.1);
    const exHk = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pHk.concept_findings,
      conceptTests: pHk.concept_tests,
      baselineDrugIds: pHk.baseline_drug_ids,
    });
    const hkRow = exHk.active_hypotheses.find((h) => h.disease_id === "severe_hypokalemia");
    assert.equal(hkRow?.decision, "RULED_IN_TREAT");
    assert.ok(hkRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_HYPOK_LOOP_DIURETICS_QT_DRUGS_TORSADES_CONTRAINDICATED"));

    const pMm = parseClinicalNarrative(
      "Adulto de 68 anos con dolor oseo lumbar con lesiones osteoliticas, anemia normocitica con brecha proteica alta y rouleaux, hipercalcemia e insuficiencia renal por mieloma y medula osea mayor 10 por ciento celulas plasmaticas mieloma; toma ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    const exMm = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pMm.concept_findings,
      conceptTests: pMm.concept_tests,
      baselineDrugIds: pMm.baseline_drug_ids,
    });
    const mmRow = exMm.active_hypotheses.find((h) => h.disease_id === "multiple_myeloma");
    assert.equal(mmRow?.decision, "RULED_IN_TREAT");
    assert.ok(mmRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_MM_NSAIDS_CAST_NEPHROPATHY_AKI_CONTRAINDICATED"));
  });

  it("A94: Ola 4D Pediatría/Cap.19 + Derm + Oftalmo/ORL — >=162 L4, Cap.19 live, Croup Westley 9, Neonatal Jaundice TSB 26, DRESS RegiSCAR 7 & BPPV Dix-Hallpike Zero-Code E2E", () => {
    assert.ok(Object.keys(DS).length >= 162);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["19"], "Chapter 19 Perinatal/Neonatal shard must be live");

    const pCroup = parseClinicalNarrative(
      "Nino de 2 anos con tos perruna de foca con disfonia en nino, estridor inspiratorio en reposo y tiraje supraesternal y score Westley de 9; toma claritromicina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pCroup.concept_tests.westley_croup_severity_score, 9);
    const exCroup = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pCroup.concept_findings,
      conceptTests: pCroup.concept_tests,
      baselineDrugIds: pCroup.baseline_drug_ids,
    });
    const croupRow = exCroup.active_hypotheses.find((h) => h.disease_id === "pediatric_croup_laryngotracheitis");
    assert.equal(croupRow?.decision, "RULED_IN_TREAT");
    assert.ok(croupRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_CROUP_OPIOIDS_SEDATIVES_AND_UNNECESSARY_ANTIBIOTICS_AVOID"));

    const pNeoj = parseClinicalNarrative(
      "Recien nacido con ictericia neonatal en primeras 24 horas de vida, opistotonos y llanto agudo encefalopatia bilirubinica kernicterus y bilirrubina total de 26; toma ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pNeoj.concept_tests.neonatal_total_serum_bilirubin_mg_dl, 26);
    const exNeoj = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pNeoj.concept_findings,
      conceptTests: pNeoj.concept_tests,
      baselineDrugIds: pNeoj.baseline_drug_ids,
    });
    const neojRow = exNeoj.active_hypotheses.find((h) => h.disease_id === "neonatal_jaundice_hyperbilirubinemia");
    assert.equal(neojRow?.decision, "RULED_IN_TREAT");
    assert.ok(exNeoj.mandatory_stat_actions.some((s) => s.id === "neoj_stat_tsb_dat_intensive_led_phototherapy_and_exchange_if_abe_or_ge25"));

    const pDress = parseClinicalNarrative(
      "Paciente con rash y eosinofilia tras fenitoina, rash extenso con edema facial y adenopatias dress, hepatitis y lesion renal con rash y eosinofilia y score RegiSCAR de 7; toma fenitoina e ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pDress.concept_tests.regiscar_dress_validation_score, 7);
    const exDress = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pDress.concept_findings,
      conceptTests: pDress.concept_tests,
      baselineDrugIds: pDress.baseline_drug_ids,
    });
    const dressRow = exDress.active_hypotheses.find((h) => h.disease_id === "dress_syndrome");
    assert.equal(dressRow?.decision, "RULED_IN_TREAT");
    assert.ok(dressRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_DRESS_CULPRIT_AROMATIC_AEDS_ALLOPURINOL_REEXPOSURE_CONTRAINDICATED"));

    const pBppv = parseClinicalNarrative(
      "Adulto de 62 anos con vertigo rotatorio breve menor 1 minuto al girar en la cama, vertigo posicional con examen neurologico normal y marcha conservada y dix hallpike positivo con nistagmo torsional; toma quetiapina.",
      DEFAULT_CUBE_V2,
    );
    const exBppv = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pBppv.concept_findings,
      conceptTests: pBppv.concept_tests,
      baselineDrugIds: pBppv.baseline_drug_ids,
    });
    const bppvRow = exBppv.active_hypotheses.find((h) => h.disease_id === "bppv_benign_vertigo");
    assert.equal(bppvRow?.decision, "RULED_IN_TREAT");
    assert.ok(bppvRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_BPPV_VESTIBULAR_SUPPRESSANTS_BENZOS_ANTIHISTAMINES_STRONG_AGAINST"));
  });

  it("A95: FULL OLA 4 CLOSURE (v5.0 Option 1+2) — >=162 L4, >=21 ICD-11 chapters (02/07/19/24), 16/16 specialties, MI>=55%/Psiq>=50%/Cardio>=50%/Endo>=40% & <40% core ratio", () => {
    assert.ok(Object.keys(DS).length >= 162);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(Object.keys(mfRaw.chapters).length >= 21);
    for (const ch of ["02", "07", "19", "24"]) {
      assert.ok(mfRaw.chapters[ch], `Chapter ${ch} shard must be live`);
    }
    const specs = mfRaw.specialty_catalog as Array<{ specialty_id: string; l4_verified: number; p0_p1_coverage_pct: number }>;
    assert.ok(specs.filter((s) => s.l4_verified >= 1).length >= 16);
    const bySpec = new Map(specs.map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("medicina_interna_gral")?.p0_p1_coverage_pct ?? 0) >= 55.0);
    assert.ok((bySpec.get("psiquiatria")?.p0_p1_coverage_pct ?? 0) >= 50.0);
    assert.ok((bySpec.get("cardiologia")?.p0_p1_coverage_pct ?? 0) >= 50.0);
    assert.ok((bySpec.get("endocrinologia")?.p0_p1_coverage_pct ?? 0) >= 40.0);
    assert.ok((bySpec.get("pediatria")?.l4_verified ?? 0) >= 9);
    assert.ok((bySpec.get("hemato_oncologia")?.l4_verified ?? 0) >= 9);
    assert.ok((bySpec.get("dermatologia")?.l4_verified ?? 0) >= 6);
    assert.ok((bySpec.get("oftalmo_orl")?.l4_verified ?? 0) >= 6);
    assert.ok(mfRaw.compression_ratio < 0.4);
  });

  it("A96: Ola 5A Gastro>=30% + Infecto + Caps.20/25 — >=176 L4, Caps.20/25 live, Maddrey 48, DILI RUCAM 9, Malrotation & MIS-C Zero-Code E2E", () => {
    assert.ok(Object.keys(DS).length >= 176);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["20"], "Chapter 20 Developmental Anomalies shard must be live");
    assert.ok(mfRaw.chapters["25"], "Chapter 25 Special Purposes shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("gastro_cirugia")?.p0_p1_coverage_pct ?? 0) >= 30.0);

    const pSah = parseClinicalNarrative(
      "Paciente con ictericia rapida tras consumo intenso de alcohol, cociente ast alt mayor 2 menor 400 con neutrofilia y Maddrey DF de 48; toma paracetamol y valproato.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pSah.concept_tests.maddrey_df_alcoholic_hepatitis, 48);
    const exSah = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pSah.concept_findings,
      conceptTests: pSah.concept_tests,
      baselineDrugIds: pSah.baseline_drug_ids,
    });
    const sahRow = exSah.active_hypotheses.find((h) => h.disease_id === "alcoholic_hepatitis_severe");
    assert.equal(sahRow?.decision, "RULED_IN_TREAT");
    assert.ok(sahRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_SAH_ACETAMINOPHEN_NSAIDS_VALPROATE_HEPATOTOXIC_CONTRAINDICATED"));

    const pDili = parseClinicalNarrative(
      "Paciente con lesion hepatica tras amoxicilina clavulanico valproato o suplementos herbales, alt mayor 5 veces limite normal por hepatotoxicidad y score RUCAM de 9; toma valproato.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pDili.concept_tests.rucam_dili_causality_score, 9);
    const exDili = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pDili.concept_findings,
      conceptTests: pDili.concept_tests,
      baselineDrugIds: pDili.baseline_drug_ids,
    });
    const diliRow = exDili.active_hypotheses.find((h) => h.disease_id === "drug_induced_liver_injury_dili");
    assert.equal(diliRow?.decision, "RULED_IN_TREAT");
    assert.ok(diliRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_DILI_CULPRIT_VALPROATE_PHENYTOIN_RIFAMPIN_APAP_REEXPOSURE_CONTRAINDICATED"));

    const pMalr = parseClinicalNarrative(
      "Neonato con vomito bilioso verde en recien nacido sospecha volvulo intestino medio, neonato con vomito bilioso letargia y shock volvulo y transito gi signo del sacacorchos malrotacion volvulo; recibio ondansetron.",
      DEFAULT_CUBE_V2,
    );
    const exMalr = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pMalr.concept_findings,
      conceptTests: pMalr.concept_tests,
      baselineDrugIds: pMalr.baseline_drug_ids,
    });
    const malrRow = exMalr.active_hypotheses.find((h) => h.disease_id === "malrotation_midgut_volvulus");
    assert.equal(malrRow?.decision, "RULED_IN_TREAT");
    assert.ok(malrRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_MALR_CEFTRIAXONE_NEONATE_AND_ANTIEMETICS_MASKING_CONTRAINDICATED"));
  });

  it("A97: Ola 5B Infecto + Nefro-Uro>=30% + Cap.17 Salud Sexual — >=190 L4, Cap.17 live, ED IIEF-5 9, Priapism pH 7.10 & Crypto AMBITION Zero-Code E2E", () => {
    assert.ok(Object.keys(DS).length >= 190);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["17"], "Chapter 17 Sexual Health shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("nefro_urologia")?.p0_p1_coverage_pct ?? 0) >= 30.0);

    const pEd = parseClinicalNarrative(
      "Varon de 58 anos con dificultad persistente para lograr o mantener ereccion disfuncion erectil, perdida de erecciones matutinas disfuncion erectil organica y IIEF-5 de 9; toma claritromicina y paroxetina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pEd.concept_tests.iief5_shim_erectile_score, 9);
    const exEd = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pEd.concept_findings,
      conceptTests: pEd.concept_tests,
      baselineDrugIds: pEd.baseline_drug_ids,
    });
    const edRow = exEd.active_hypotheses.find((h) => h.disease_id === "erectile_dysfunction");
    assert.equal(edRow?.decision, "RULED_IN_TREAT");
    assert.ok(edRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_ED_NITRATES_CYP3A4_INH_AND_SSRI_MRA_IATROGENIC_CONTRAINDICATED"));

    const pPriap = parseClinicalNarrative(
      "Varon de 36 anos con ereccion dolorosa rigida mayor 4 horas priapismo isquemico, sangre oscura hipoxica en aspiracion cavernosa priapismo isquemico y pH cavernoso de 7.10; toma quetiapina.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pPriap.concept_tests.cavernosal_blood_gas_ph_priapism, 7.1);
    const exPriap = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pPriap.concept_findings,
      conceptTests: pPriap.concept_tests,
      baselineDrugIds: pPriap.baseline_drug_ids,
    });
    const priapRow = exPriap.active_hypotheses.find((h) => h.disease_id === "priapism_ischemic");
    assert.equal(priapRow?.decision, "RULED_IN_TREAT");
    assert.ok(exPriap.mandatory_stat_actions.some((s) => s.id === "priap_stat_dorsal_penile_block_cavernosal_abg_aspiration_and_phenylephrine_200mcg_q5m"));

    const pCryp = parseClinicalNarrative(
      "Paciente con vih cd4 menor 100 con cefalea subaguda progresiva criptococo, cefalea con papiledema diplopia y presion apertura alta criptococo y crag en lcr positivo meningitis criptococica; toma rifampicina.",
      DEFAULT_CUBE_V2,
    );
    const exCryp = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pCryp.concept_findings,
      conceptTests: pCryp.concept_tests,
      baselineDrugIds: pCryp.baseline_drug_ids,
    });
    const crypRow = exCryp.active_hypotheses.find((h) => h.disease_id === "cryptococcal_meningitis");
    assert.equal(crypRow?.decision, "RULED_IN_TREAT");
    assert.ok(crypRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_CRYP_RIFAMPIN_AMIODARONE_NSAIDS_QT_NEPHROTOX_CONTRAINDICATED"));
  });

  it("A98: Ola 5C Neurología>=30% + Nefro-Uro>=40% — >=204 L4, TIA ABCD2 6, Nephrotic 6.5g & Serotonin Hunter/Linezolid Zero-Code E2E", () => {
    assert.ok(Object.keys(DS).length >= 204);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("neurologia")?.p0_p1_coverage_pct ?? 0) >= 30.0);
    assert.ok((bySpec.get("nefro_urologia")?.p0_p1_coverage_pct ?? 0) >= 40.0);

    const pTia = parseClinicalNarrative(
      "Paciente mayor 60 anos hipertenso diabetico con ait, hemiparesia transitoria y afasia resuelta ait y ABCD2 de 6; toma omeprazol.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pTia.concept_tests.abcd2_tia_stroke_risk_score, 6);
    const exTia = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pTia.concept_findings,
      conceptTests: pTia.concept_tests,
      baselineDrugIds: pTia.baseline_drug_ids,
    });
    const tiaRow = exTia.active_hypotheses.find((h) => h.disease_id === "transient_ischemic_attack");
    assert.equal(tiaRow?.decision, "RULED_IN_TREAT");
    assert.ok(tiaRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_TIA_OMEPRAZOLE_CLOPIDOGREL_AND_NSAIDS_CONTRAINDICATED"));

    const pSero = parseClinicalNarrative(
      "Paciente con combinacion linezolid con venlafaxina o paroxetina, clonus espontaneo e hiperreflexia sindrome serotoninergico y criterios de hunter positivos sindrome serotoninergico; recibe linezolid y venlafaxina.",
      DEFAULT_CUBE_V2,
    );
    const exSero = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: pSero.concept_findings,
      conceptTests: pSero.concept_tests,
      baselineDrugIds: pSero.baseline_drug_ids,
    });
    const seroRow = exSero.active_hypotheses.find((h) => h.disease_id === "serotonin_syndrome");
    assert.equal(seroRow?.decision, "RULED_IN_TREAT");
    assert.ok(seroRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_SEROTONIN_LINEZOLID_VENLAFAXINE_PAROXETINE_FENTANYL_ONDANSETRON_CONTRAINDICATED"));

    const pNeph = parseClinicalNarrative(
      "Paciente con edema periorbitario anasarca y orina espumosa sindrome nefrotico, hipoalbuminemia menor 2.5 y colesterol alto sindrome nefrotico y proteinuria 24h de 6.5; toma ibuprofeno.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pNeph.concept_tests.urine_protein_24h_nephrotic_g_day, 6.5);
    const exNeph = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pNeph.concept_findings,
      conceptTests: pNeph.concept_tests,
      baselineDrugIds: pNeph.baseline_drug_ids,
    });
    const nephRow = exNeph.active_hypotheses.find((h) => h.disease_id === "nephrotic_syndrome");
    assert.equal(nephRow?.decision, "RULED_IN_TREAT");
    assert.ok(nephRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_NEPHROTIC_NSAIDS_CONTRAINDICATED_AKI_AND_EDEMA"));
  });

  it("A99: Ola 5D Gineco>=30% + Reuma + Caps.23/26 — >=218 L4, Caps.23 & 26 live, Hyperemesis PUQE 14, Cholestasis BA 110 & St. John's Wort Zero-Code E2E", () => {
    assert.ok(Object.keys(DS).length >= 218);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.ok(mfRaw.chapters["23"], "Chapter 23 External Causes shard must be live");
    assert.ok(mfRaw.chapters["26"], "Chapter 26 Traditional Medicine shard must be live");
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.ok((bySpec.get("gineco_obstetricia")?.p0_p1_coverage_pct ?? 0) >= 30.0);

    const pHg = parseClinicalNarrative(
      "Gestante con vomitos incoercibles embarazo perdida peso mayor 5 por ciento hiperemesis gravidica, embarazada deshidratada con cetonuria e hipokalemia hiperemesis gravidica y PUQE de 14; toma amiodarona.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pHg.concept_tests.puqe_hyperemesis_score, 14);
    const exHg = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pHg.concept_findings,
      conceptTests: pHg.concept_tests,
      baselineDrugIds: pHg.baseline_drug_ids,
    });
    const hgRow = exHg.active_hypotheses.find((h) => h.disease_id === "hyperemesis_gravidarum");
    assert.equal(hgRow?.decision, "RULED_IN_TREAT");
    assert.ok(exHg.mandatory_stat_actions.some((s) => s.id === "hg_stat_thiamine_100mg_iv_before_dextrose_saline_kcl_repletion_and_antiemetics"));

    const pIcp = parseClinicalNarrative(
      "Embarazada 34 semanas con prurito palmoplantar nocturno sin rash embarazo colestasis intrahepatica, embarazada con prurito y transaminasas elevadas colestasis obstetrica y ácidos biliares de 110.",
      DEFAULT_CUBE_V2,
    );
    assert.equal(pIcp.concept_tests.maternal_serum_bile_acids_umol_l, 110);
    const exIcp = evaluateExplorerPool(DEFAULT_CUBE_V2, "ward", {
      conceptFindings: pIcp.concept_findings,
      conceptTests: pIcp.concept_tests,
      baselineDrugIds: pIcp.baseline_drug_ids,
    });
    const icpRow = exIcp.active_hypotheses.find((h) => h.disease_id === "intrahepatic_cholestasis_pregnancy");
    assert.equal(icpRow?.decision, "RULED_IN_TREAT");

    const pSjw = parseClinicalNarrative(
      "Paciente que toma hierba de san juan hypericum perforatum con medicamentos, inr subterapeutico o trombosis bajo apixaban por hierba de san juan y conciliacion confirma interaccion grave por hierba de san juan; toma apixaban y venlafaxina.",
      DEFAULT_CUBE_V2,
    );
    const exSjw = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: pSjw.concept_findings,
      conceptTests: pSjw.concept_tests,
      baselineDrugIds: pSjw.baseline_drug_ids,
    });
    const sjwRow = exSjw.active_hypotheses.find((h) => h.disease_id === "herb_drug_st_johns_wort_toxicity");
    assert.equal(sjwRow?.decision, "RULED_IN_TREAT");
    assert.ok(sjwRow?.rx_coupling.alerts.some((a) => a.id === "DXGR_SJW_APIXABAN_VENLAFAXINE_PAROXETINE_LINEZOLID_SIMVASTATIN_TAMOXIFEN_CONTRAINDICATED"));
  });

  it("A100: FULL OLA 5 CLOSURE (v6.0) — >=218 L4, >=654 vignettes, ALL 26/26 OFFICIAL WHO ICD-11 CHAPTERS COMPLETE, 16/16 specialties & <40% core ratio", () => {
    assert.ok(Object.keys(DS).length >= 218);
    const vRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "vignettes", "pilot_vignettes_v2.json"), "utf-8"));
    assert.ok(vRaw.vignettes.length >= 654);
    const mfRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "manifest_v3.json"), "utf-8"));
    assert.equal(Object.keys(mfRaw.chapters).length, 26, "ALL 26/26 official WHO ICD-11 chapters must be live!");
    for (let ch = 1; ch <= 26; ch++) {
      const code = String(ch).padStart(2, "0");
      assert.ok(mfRaw.chapters[code], `WHO ICD-11 Chapter ${code} must be present in manifest_v3`);
    }
    assert.ok(mfRaw.compression_ratio < 0.40, `Engine core compression ratio ${mfRaw.compression_ratio} must stay <0.40`);
    const bySpec = new Map((mfRaw.specialty_catalog as Array<{ specialty_id: string; l4_verified: number; p0_p1_coverage_pct: number }>).map((s) => [s.specialty_id, s]));
    assert.equal(bySpec.size, 16);
    assert.ok((bySpec.get("gastro_cirugia")?.p0_p1_coverage_pct ?? 0) >= 30.0);
    assert.ok((bySpec.get("infectologia")?.p0_p1_coverage_pct ?? 0) >= 28.0);
    assert.ok((bySpec.get("neurologia")?.p0_p1_coverage_pct ?? 0) >= 30.0);
    assert.ok((bySpec.get("nefro_urologia")?.p0_p1_coverage_pct ?? 0) >= 40.0);
    assert.ok((bySpec.get("gineco_obstetricia")?.p0_p1_coverage_pct ?? 0) >= 30.0);
  });

  // ---------------------------------------------------------------------------
  // A101–A107: Clinical IntelliSense + Compositional Spanish NLP v3 + Coarse Subsumption + N=1,211 Scale Gate
  // ---------------------------------------------------------------------------
  it("A101: Real 80yo Clinician Vignette E2E — extracts all 7 entities, acute_on_chronic tempo, HFrEF/CAP>Frailty, CAP+HFrEF coex, Lung US+BNP & 0 Red/Blue/RF", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    const raw =
      "paciente de 80 años de edad con disnea progresiva tos esputo y fiebre limitacion para la marcha quien refiere empeoramiento subito y edema en ambos pies";
    const p = parseClinicalNarrative(raw, DEFAULT_CUBE_V2, { narrativeIndex: ni });

    assert.equal(p.demographics.age_years, 80);
    assert.equal(p.onset_tempo, "acute_on_chronic");
    assert.equal(p.concept_findings.concept_dyspnea_progressive, "present");
    assert.equal(p.concept_findings.concept_productive_cough, "present");
    assert.equal(p.concept_findings.concept_fever, "present");
    assert.equal(p.concept_findings.concept_gait_mobility_limitation, "present");
    assert.equal(p.concept_findings.concept_acute_worsening_dyspnea, "present");
    assert.equal(p.concept_findings.concept_bilateral_peripheral_edema, "present");
    assert.equal(p.concept_findings.concept_unilateral_leg_swelling, undefined);
    assert.ok(p.suggested_chief_complaint_ids.includes("cc_dyspnea_respiratory"));
    assert.ok(p.suggested_chief_complaint_ids.includes("cc_edema_congestion"));

    const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: p.concept_findings,
      conceptTests: p.concept_tests,
      bedsideVitals: p.bedside_vitals,
      demographics: p.demographics,
      patientModifiers: p.patient_modifiers,
      onsetTempo: p.onset_tempo ?? "unknown",
      baselineDrugIds: p.baseline_drug_ids,
      compiledIndex: ni.compiled_cube_index,
    });
    const byId = new Map(ex.active_hypotheses.map((h) => [h.disease_id, h]));
    for (const did of [
      "heart_failure_reduced_ef",
      "heart_failure_preserved_ef",
      "community_acquired_pneumonia",
      "copd_acute_exacerbation",
      "geriatric_falls_frailty",
      "pulmonary_embolism",
    ]) {
      assert.ok(byId.has(did), `Expected ${did} active in 80yo differential`);
    }
    assert.ok(byId.get("heart_failure_reduced_ef")!.posterior_mid > byId.get("geriatric_falls_frailty")!.posterior_mid);
    assert.ok(byId.get("community_acquired_pneumonia")!.posterior_mid > byId.get("geriatric_falls_frailty")!.posterior_mid);
    assert.ok(
      ex.coexistence_alerts.some(
        (al) => al.diseases.includes("community_acquired_pneumonia") && al.diseases.includes("heart_failure_reduced_ef"),
      ),
      "Expected CAP + HFrEF coexistence alert",
    );
    const recTestIds = new Set(ex.recommended_pool_tests.map((t) => t.concept_id));
    assert.ok(recTestIds.has("bundle_bedside_lung_ultrasound"));
    assert.ok(recTestIds.has("nt_probnp"));

    // Zero false Crimson Red, zero premature Blue, zero false Red Flags across all 218 diseases!
    assert.deepEqual(
      ex.active_hypotheses.filter((h) => h.decision === "EMPIRIC_TREAT_AND_TEST").map((h) => h.disease_id),
      [],
    );
    assert.deepEqual(
      ex.active_hypotheses.filter((h) => h.decision === "RULED_IN_TREAT").map((h) => h.disease_id),
      [],
    );
    const totalRf = ex.active_hypotheses.reduce((acc, h) => acc + h.pascal_badge.active_red_flags.length, 0);
    assert.equal(totalRf, 0);
  });

  it("A102: Outpatient & ER Anti-Alarm-Fatigue Guards + colloquial_synonyms_es Zero-Leakage (discoverable in IntelliSense, never auto-asserted)", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);

    const runCase = (txt: string, setting: "outpatient" | "emergency") => {
      const p = parseClinicalNarrative(txt, DEFAULT_CUBE_V2, { narrativeIndex: ni });
      const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, setting, {
        conceptFindings: p.concept_findings,
        conceptTests: p.concept_tests,
        bedsideVitals: p.bedside_vitals,
        demographics: p.demographics,
        patientModifiers: p.patient_modifiers,
        onsetTempo: p.onset_tempo ?? "unknown",
        baselineDrugIds: p.baseline_drug_ids,
        compiledIndex: ni.compiled_cube_index,
      });
      return { p, ex };
    };

    // 1. 34yo cough + fever (both outpatient and ER) -> 0 Red/Blue
    for (const st of ["outpatient", "emergency"] as const) {
      const { ex } = runCase("Paciente de 34 años con tos y fiebre hace 2 días", st);
      assert.equal(ex.active_hypotheses.filter((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT").length, 0);
    }

    // 2. 65yo bilateral foot edema -> HF Amber (<40% outpatient), DVT & AKI NOT active, 0 Red/Blue
    const edOp = runCase("Mujer de 65 años con edema en ambos pies", "outpatient");
    const hfOp = edOp.ex.active_hypotheses.find((h) => h.disease_id === "heart_failure_reduced_ef");
    assert.ok(hfOp && hfOp.posterior_mid < 0.40);
    assert.equal(edOp.ex.active_hypotheses.some((h) => h.disease_id === "deep_vein_thrombosis"), false);
    assert.equal(edOp.ex.active_hypotheses.some((h) => h.disease_id === "acute_kidney_injury"), false);
    assert.equal(edOp.ex.active_hypotheses.filter((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT").length, 0);

    // 3. 52yo bare "dolor torácico" -> cc_chest_pain + coarse concept, NOT substernal ACS, 0 Red/Blue
    const cpEr = runCase("Varón de 52 años con dolor torácico", "emergency");
    assert.equal(cpEr.p.concept_findings.concept_chest_pain_unspecified, "present");
    assert.equal(cpEr.p.concept_findings.substernal_pressure_chest_pain, undefined);
    assert.ok(cpEr.p.suggested_chief_complaint_ids.includes("cc_chest_pain"));
    assert.equal(cpEr.ex.active_hypotheses.filter((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT").length, 0);

    // 4. Bare "dolor lumbar" & "urticaria leve" -> 0 Pyelo / 0 Anaphylaxis Red
    const lumb = runCase("Mujer de 40 años con dolor lumbar", "outpatient");
    assert.equal(lumb.ex.active_hypotheses.some((h) => h.disease_id === "acute_pyelonephritis"), false);
    const urt = runCase("Varón de 29 años con urticaria leve en brazos", "emergency");
    assert.equal(urt.ex.active_hypotheses.some((h) => h.disease_id === "anaphylaxis_acute"), false);

    // 5. colloquial_synonyms_es & bare disease names Zero-Leakage in parseClinicalNarrative vs discovery in suggestClinicalTerms!
    const leak = parseClinicalNarrative(
      "malaria, pericarditis, diseccion, neumotorax, urticaria, dolor lumbar, migrana, epilepsia",
      DEFAULT_CUBE_V2,
      { narrativeIndex: ni },
    );
    assert.deepEqual(leak.concept_findings, {});

    // Yet IntelliSense STILL discovers them on clinician query without mutating state!
    const sPeri = suggestClinicalTerms("pericard", 8, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.ok(sPeri.suggestions.some((s) => s.id === "pericardial_friction_rub"));
    const sNeumo = suggestClinicalTerms("neumotor", 8, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.ok(sNeumo.suggestions.length >= 1);
  });

  it("A103: Exact Zero Double-Counting Invariant across ALL coarse->fine subsumption pairs (|p(coarse+fine)-p(fine)|<1e-12 & p_prior<p_coarse<=p_fine)", () => {
    const idx = compileCubeIndex(DEFAULT_CUBE_V2);
    const nativeToCid = new Map<string, string>();
    for (const c of idx.catalog) {
      if (c.kind !== "finding") continue;
      for (const [tDid, tNid] of Object.entries(c.disease_targets)) {
        nativeToCid.set(`${tDid}:${tNid}`, c.concept_id);
      }
    }
    const shared = DEFAULT_CUBE_V2.explorer_concepts?.shared_concepts ?? [];
    let pairsChecked = 0;

    for (const sc of shared) {
      const cet = sc.coarse_evidence_targets;
      if (!cet) continue;
      for (const [did, spec] of Object.entries(cet)) {
        const dObj = DS[did];
        const setting = "emergency" in dObj.pretest_priors_by_setting
          ? "emergency"
          : (Object.keys(dObj.pretest_priors_by_setting)[0] as "outpatient" | "emergency" | "ward" | "icu");
        const findPosterior = (res: ReturnType<typeof evaluateExplorerPool>) => {
          const all = [...res.active_hypotheses, ...res.ruled_out_hypotheses, ...res.background_hypotheses];
          return all.find((h) => h.disease_id === did)!.posterior_mid;
        };
        const pPrior = findPosterior(evaluateExplorerPool(DEFAULT_CUBE_V2, setting, { compiledIndex: idx }));
        const pCoarse = findPosterior(
          evaluateExplorerPool(DEFAULT_CUBE_V2, setting, {
            conceptFindings: { [sc.concept_id]: "present" },
            compiledIndex: idx,
          }),
        );
        for (const fineNativeId of spec.subsumed_by_native_findings) {
          pairsChecked++;
          const fineCid = nativeToCid.get(`${did}:${fineNativeId}`) ?? fineNativeId;
          const pFine = findPosterior(
            evaluateExplorerPool(DEFAULT_CUBE_V2, setting, {
              conceptFindings: { [fineCid]: "present" },
              compiledIndex: idx,
            }),
          );
          const pBoth = findPosterior(
            evaluateExplorerPool(DEFAULT_CUBE_V2, setting, {
              conceptFindings: { [sc.concept_id]: "present", [fineCid]: "present" },
              compiledIndex: idx,
            }),
          );
          assert.ok(
            Math.abs(pBoth - pFine) < 1e-12,
            `Double-counting detected for ${sc.concept_id} + ${fineCid} on ${did}: pBoth=${pBoth} vs pFine=${pFine}`,
          );
          assert.ok(
            pPrior < pCoarse && pCoarse <= pFine + 1e-12,
            `Monotonicity failed for ${sc.concept_id} -> ${fineCid} on ${did}: prior=${pPrior}, coarse=${pCoarse}, fine=${pFine}`,
          );
        }
      }
    }
    assert.ok(pairsChecked >= 20, `Expected >=20 coarse->fine pairs checked, got ${pairsChecked}`);
  });

  it("A104: Spanish ConText 4-Flag Scoping — intact 'sin tos con esputo', telegraphic 'no', pseudo-negation, comma-bleed, hypothetical, family & remote past", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);

    // 1. Intact negation across "con" inside NP + coordinated "ni"
    const p1 = parseClinicalNarrative("Sin tos con esputo ni fiebre.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(p1.concept_findings.concept_productive_cough, "absent");
    assert.equal(p1.concept_findings.concept_fever, "absent");

    // 2. Telegraphic Spanish "no <symptom>"
    const p2 = parseClinicalNarrative("no fiebre, no disnea, no hemoptisis", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(p2.concept_findings.concept_fever, "absent");
    assert.equal(p2.concept_findings.concept_dyspnea_progressive, "absent");
    assert.equal(p2.concept_findings.concept_hemoptysis, "absent");

    // 3. Pseudo-negation shield ("sin mejoria de la disnea" stays PRESENT!)
    const p3 = parseClinicalNarrative("Sin mejoría de la disnea progresiva tras broncodilatador.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(p3.concept_findings.concept_dyspnea_progressive, "present");

    // 4. Comma-bleed guard ("niega alergias, fiebre de 39" -> temp_c extracted, NOT negated!)
    const p4 = parseClinicalNarrative("Niega alergias, fiebre de 39 °C y crepitantes en base derecha.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(p4.bedside_vitals.temp_c, 39);
    assert.equal(p4.concept_findings.focal_crackles_or_consolidation, "present");

    // 5. Hypothetical / rule-out + family history -> emit NOTHING (unknown, neither present nor absent)
    const p5 = parseClinicalNarrative("A descartar TEP y disección aórtica; padre con angina de pecho.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.deepEqual(p5.concept_findings, {});

    // 6. Remote past shields acute finding while preserving current reason for visit
    const p6 = parseClinicalNarrative("Antecedente de pericarditis hace 5 años, consulta por tos leve.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(p6.concept_findings.pericardial_friction_rub, undefined);
    assert.equal(p6.concept_findings.concept_cough_unspecified, "present");

    // 7. "Sin disnea" does NOT multiply multiple child LR- terms inside HFrEF (modus_ponens_only!)
    const exNoDysp = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_dyspnea_progressive: "absent" },
      compiledIndex: ni.compiled_cube_index,
    });
    const hfRow = [...exNoDysp.active_hypotheses, ...exNoDysp.ruled_out_hypotheses, ...exNoDysp.background_hypotheses]
      .find((h) => h.disease_id === "heart_failure_reduced_ef")!;
    // Should apply at most 1 coarse lr_neg (NOT orthopnea + PND double-counted!)
    assert.equal(hfRow.applied_evidence.length, 1);
  });

  it("A105: 10-Vignette Naturalistic Spanish Clinical Calibration Stress Suite (mild/coarse Amber vs true emergencies Red/STAT)", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    const evalText = (txt: string, setting: "outpatient" | "emergency") => {
      const p = parseClinicalNarrative(txt, DEFAULT_CUBE_V2, { narrativeIndex: ni });
      const ex = evaluateExplorerPool(DEFAULT_CUBE_V2, setting, {
        conceptFindings: p.concept_findings,
        conceptTests: p.concept_tests,
        bedsideVitals: p.bedside_vitals,
        demographics: p.demographics,
        patientModifiers: p.patient_modifiers,
        onsetTempo: p.onset_tempo ?? "unknown",
        baselineDrugIds: p.baseline_drug_ids,
        compiledIndex: ni.compiled_cube_index,
      });
      return { p, ex };
    };

    // V1: 80yo multi-system ER -> HFrEF #1 Amber, 0 Red/Blue
    const v1 = evalText("paciente de 80 años de edad con disnea progresiva tos esputo y fiebre limitacion para la marcha quien refiere empeoramiento subito y edema en ambos pies", "emergency");
    assert.equal(v1.ex.active_hypotheses[0]?.disease_id, "heart_failure_reduced_ef");
    assert.equal(v1.ex.active_hypotheses.some((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT"), false);

    // V2: 34yo outpatient CAP -> CAP #1 Amber, 0 Red/Blue
    const v2 = evalText("Paciente de 34 años con tos con flema y fiebre hace 3 días", "outpatient");
    assert.equal(v2.ex.active_hypotheses[0]?.disease_id, "community_acquired_pneumonia");
    assert.equal(v2.ex.active_hypotheses.some((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT"), false);

    // V3: 68yo AECOPD ER -> AECOPD #1 Red (true emergency!)
    const v3 = evalText("Varón de 68 años con EPOC conocido, aumento de disnea basal y flema verde, sibilancias, SpO2 87%, FR 28", "emergency");
    assert.equal(v3.ex.active_hypotheses[0]?.disease_id, "copd_acute_exacerbation");
    assert.equal(v3.ex.active_hypotheses[0]?.decision, "EMPIRIC_TREAT_AND_TEST");

    // V4: 72yo ACS ER -> ACS #1 Red
    const v4 = evalText("Varón de 72 años con dolor torácico opresivo irradiado a ambos brazos con sudoración fría", "emergency");
    assert.equal(v4.ex.active_hypotheses[0]?.disease_id, "acute_coronary_syndrome");
    assert.equal(v4.ex.active_hypotheses[0]?.decision, "EMPIRIC_TREAT_AND_TEST");

    // V5: 61yo Aortic Dissection ER -> Dissection #1 Red
    const v5 = evalText("Varón de 61 años con dolor torácico desgarrante súbito interescapular y asimetría de pulsos", "emergency");
    assert.equal(v5.ex.active_hypotheses[0]?.disease_id, "acute_aortic_dissection");
    assert.equal(v5.ex.active_hypotheses[0]?.decision, "EMPIRIC_TREAT_AND_TEST");

    // V6: 58yo DVT + PE ER -> PE & DVT top 2, HF NOT triggered
    const v6 = evalText("Mujer de 58 años con pierna izquierda hinchada tras cirugía de rodilla, hoy disnea súbita y FC 118", "emergency");
    const v6Top2 = v6.ex.active_hypotheses.slice(0, 2).map((h) => h.disease_id);
    assert.ok(v6Top2.includes("pulmonary_embolism") && v6Top2.includes("deep_vein_thrombosis"));
    assert.equal(v6.p.concept_findings.concept_bilateral_peripheral_edema, undefined);

    // V7: 79yo Sepsis shock ER -> Sepsis #1 Red (proves true emergencies NEVER blunted!)
    const v7 = evalText("Varón de 79 años con fiebre 39.1, TA 82/50, confuso y piel moteada", "emergency");
    assert.equal(v7.ex.active_hypotheses[0]?.disease_id, "sepsis_septic_shock");
    assert.equal(v7.ex.active_hypotheses[0]?.decision, "EMPIRIC_TREAT_AND_TEST");

    // V8: 45yo Pericarditis ER -> Pericarditis #1
    const v8 = evalText("Varón de 45 años con dolor torácico que alivia al inclinarse hacia adelante y frote pericárdico", "emergency");
    assert.equal(v8.ex.active_hypotheses[0]?.disease_id, "acute_pericarditis_tamponade");

    // V9: 65yo Amlodipine foot edema outpatient -> HF damped (<30%), 0 DVT/AKI/Red/Blue
    const v9 = evalText("Mujer de 65 años con edema en ambos pies hace 2 semanas, toma amlodipino, sin disnea ni ortopnea", "outpatient");
    assert.ok(v9.p.baseline_drug_ids.includes("amlodipine"));
    const v9Hf = v9.ex.active_hypotheses.find((h) => h.disease_id === "heart_failure_reduced_ef");
    assert.ok(!v9Hf || v9Hf.posterior_mid < 0.30);
    assert.equal(v9.ex.active_hypotheses.some((h) => h.disease_id === "deep_vein_thrombosis" || h.disease_id === "acute_kidney_injury"), false);
    assert.equal(v9.ex.active_hypotheses.some((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT"), false);

    // V10: 76yo remote pericarditis + rule-out pneumonia/PE -> 0 pericarditis, 0 PE, 0 Red/Blue
    const v10 = evalText("Varón de 76 años con antecedente de pericarditis hace 3 años, tos seca, a descartar neumonía y TEP", "outpatient");
    assert.equal(v10.ex.active_hypotheses.some((h) => h.disease_id === "acute_pericarditis_tamponade" || h.disease_id === "pulmonary_embolism"), false);
    assert.equal(v10.ex.active_hypotheses.some((h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT"), false);
  });

  it("A106: iOS Safari Zero-Lookbehind Gate + NFD Dictation Span Parity + Negative Score + IPA Engine-Core Fix + Synthetic N=1,211 (<2 ms parse, <1 ms suggest)", () => {
    const isCi = Boolean(process.env.CI);

    // 1. Static zero-lookbehind gate across packages/core/src/, apps/pascal-clinico/, semiology_dictionary_v1.json & all prefix_re
    for (const dirRel of ["packages/core/src", "apps/pascal-clinico"]) {
      const absDir = path.join(ROOT, dirRel);
      for (const f of fs.readdirSync(absDir)) {
        if (!/\.(ts|js)$/.test(f)) continue;
        const raw = fs.readFileSync(path.join(absDir, f), "utf-8");
        const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
        assert.equal(/\(\?<[=!]/.test(stripped), false, `ES2018 lookbehind found in ${dirRel}/${f}`);
      }
    }
    const semDictRawText = fs.readFileSync(path.join(ROOT, "data", "concepts", "semiology_dictionary_v1.json"), "utf-8");
    assert.equal(/\(\?<[=!]/.test(semDictRawText), false, "ES2018 lookbehind found in semiology_dictionary_v1.json");
    for (const [did, d] of Object.entries(DS)) {
      for (const t of d.hypothesis_validation_tests ?? []) {
        for (const nr of t.narrative_numeric_prefixes ?? []) {
          assert.equal(/\(\?<[=!]/.test(nr.prefix_re), false, `Lookbehind in ${did}:${t.id}`);
          assert.doesNotThrow(() => new RegExp(nr.prefix_re, "i"));
        }
      }
    }
    const badLb = structuredClone(DS.community_acquired_pneumonia) as unknown as {
      hypothesis_validation_tests: Array<{ narrative_numeric_prefixes?: unknown[] }>;
    };
    badLb.hypothesis_validation_tests[0].narrative_numeric_prefixes = [
      { label_es: "Bad", unit: "", prefix_re: "(?<!no )test", min: 0, max: 10 },
    ];
    assert.ok(validateDiseaseEntryV2(badLb as unknown as DiseaseEntry, GMAP, PASCAL_RX_KB).some((e) => e.toLowerCase().includes("lookbehind")));

    // 2. NFD-decomposed iOS dictation span exactness + negative score (-2)
    const nfdInput = "Varo\u0301n con fiebre y disnea su\u0301bita; RegiSCAR -2.";
    const pNfd = parseClinicalNarrative(nfdInput, DEFAULT_CUBE_V2);
    assert.equal(pNfd.concept_tests.regiscar_dress_validation_score, -2);
    assert.ok(pNfd.matches.length >= 4);
    for (const mt of pNfd.matches) {
      assert.equal(nfdInput.slice(mt.start, mt.end), mt.matched_text, `NFD span drift on ${mt.id}`);
    }

    // 3. Engine Core v3 prior_spectrum_overrides regression fix (IPA immunocompetent ICU -> RULED_OUT_EXCLUDE)
    const ecV3 = buildEngineCoreFromCube(DEFAULT_CUBE_V2);
    const exFullIpa = evaluateExplorerPool(DEFAULT_CUBE_V2, "icu", {
      conceptFindings: { nonproductive_cough: "present", concept_hypoxemia: "present" },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const exCoreIpa = evaluateExplorerPool(ecV3, "icu", {
      conceptFindings: { nonproductive_cough: "present", concept_hypoxemia: "present" },
      patientModifiers: { host_immune_status: "immunocompetent" },
    });
    const ipaRow = [...exCoreIpa.active_hypotheses, ...exCoreIpa.ruled_out_hypotheses].find(
      (h) => h.disease_id === "invasive_pulmonary_aspergillosis",
    );
    assert.equal(ipaRow?.decision, "RULED_OUT_EXCLUDE");
    assert.equal(exCoreIpa.audit_envelope.output_sha256_prefix, exFullIpa.audit_envelope.output_sha256_prefix);

    // 4. Synthetic N=1,211 Scale Benchmark (<2.0 ms parse, <1.0 ms suggest, typo/negation/ENBS/determinism)
    const clone = structuredClone(DEFAULT_CUBE_V2) as unknown as { diseases: Record<string, Record<string, unknown>> };
    const baseIds = Object.keys(clone.diseases);
    let seq = 0;
    while (Object.keys(clone.diseases).length < 1211) {
      const src = clone.diseases[baseIds[seq % baseIds.length]];
      const id = `synth_dx_${String(seq).padStart(4, "0")}`;
      const copy = structuredClone(src);
      copy.id = id;
      copy.name_es = `${String(src.name_es)} Variante ${seq}`;
      const srcF = (copy.signs_and_symptoms as Array<Record<string, unknown>>) ?? [];
      copy.signs_and_symptoms = srcF.slice(0, 4).map((f, fi) => ({
        ...f,
        id: `${id}_f${fi}`,
        name: `Signo sintetico ${seq} tipo ${fi}`,
        narrative_phrases_es: [
          `hallazgo clinico sintetico ${seq} variante ${fi}`,
          `signo propedeutico ${seq} eje ${fi}`,
          `semiologia especifica ${seq} grado ${fi}`,
          `manifestacion clinica ${seq} forma ${fi}`,
        ],
      }));
      const srcT = (copy.hypothesis_validation_tests as Array<Record<string, unknown>>) ?? [];
      copy.hypothesis_validation_tests = srcT.slice(0, 1).map((t, ti) => ({
        ...t,
        id: `${id}_t${ti}`,
        name: `Biomarcador ${seq}`,
        narrative_numeric_prefixes: [{ label_es: `Bio${seq}`, unit: " U/L", prefix_re: `biomarcador\\s*${seq}|bio${seq}`, min: 0, max: 1000 }],
        narrative_qualitative_rules: [{ value: "positive", label_es: `Test ${seq} positivo`, phrases: [`prueba cualitativa sintetica ${seq} positiva`] }],
      }));
      clone.diseases[id] = copy;
      seq++;
    }
    const cube1211 = clone as unknown as DiseaseCubeV2;
    const ni1211 = compileNarrativeIndex(cube1211);
    const tCache0 = performance.now();
    const ni1211Again = compileNarrativeIndex(cube1211);
    const tCacheMs = performance.now() - tCache0;
    assert.equal(ni1211, ni1211Again);
    assert.ok(tCacheMs < (isCi ? 2.0 : 0.5), `WeakMap cache hit took ${tCacheMs.toFixed(3)} ms`);

    const hpi450 =
      "Paciente masculino de 80 años de edad con antecedente de fibrilación auricular y EPOC conocido en tratamiento con apixabán y furosemida. Consulta por disnea progresiva de 3 semanas con empeoramiento súbito en las últimas horas, tos con esputo verdoso, fiebre 38.7 °C, limitación para la marcha y edema en ambos pies; SpO2 88%, FR 28 rpm, FC 112 lpm, TA 110/68, NT-proBNP 2450, sin hemoptisis ni rigidez de nuca. A descartar TEP y disección aórtica.";
    const hpiNoDig =
      "Paciente masculino con antecedente de fibrilación auricular y EPOC conocido en tratamiento con apixabán y furosemida. Consulta por disnea progresiva con empeoramiento súbito, tos con esputo verdoso, fiebre alta, limitación para la marcha y edema en ambos pies, crepitantes bibasales, ortopnea e ingurgitación yugular, sin hemoptisis ni rigidez de nuca. A descartar TEP y disección aórtica.";

    for (let i = 0; i < 5; i++) {
      parseClinicalNarrative(hpi450, cube1211, { narrativeIndex: ni1211 });
      suggestClinicalTerms("Paciente con fiebre 38.9, crepitantes y ortop", 45, cube1211, { narrativeIndex: ni1211 });
    }

    const pTimes: number[] = [];
    for (let i = 0; i < 25; i++) {
      const t0 = performance.now();
      parseClinicalNarrative(hpi450, cube1211, { narrativeIndex: ni1211 });
      pTimes.push(performance.now() - t0);
    }
    pTimes.sort((a, b) => a - b);
    assert.ok(pTimes[12] < (isCi ? 6.0 : 2.0), `N=1,211 parse median ${pTimes[12].toFixed(3)} ms exceeded SLA`);

    const ndTimes: number[] = [];
    for (let i = 0; i < 25; i++) {
      const t0 = performance.now();
      parseClinicalNarrative(hpiNoDig, cube1211, { narrativeIndex: ni1211 });
      ndTimes.push(performance.now() - t0);
    }
    ndTimes.sort((a, b) => a - b);
    assert.ok(ndTimes[12] < (isCi ? 3.0 : 1.0), `N=1,211 zero-digit parse median ${ndTimes[12].toFixed(3)} ms exceeded SLA`);

    const sTimes: number[] = [];
    let sRef: ReturnType<typeof suggestClinicalTerms> | null = null;
    for (let i = 0; i < 50; i++) {
      const t0 = performance.now();
      const sr = suggestClinicalTerms("Paciente con fiebre 38.9, crepitantes y ortop", 45, cube1211, { narrativeIndex: ni1211 });
      sTimes.push(performance.now() - t0);
      if (i === 0) sRef = sr;
      else assert.deepEqual(sr.suggestions, sRef!.suggestions);
    }
    sTimes.sort((a, b) => a - b);
    assert.equal(sRef!.suggestions[0]?.id, "concept_orthopnea");
    assert.ok(sTimes[25] < (isCi ? 3.0 : 1.0), `N=1,211 suggest median ${sTimes[25].toFixed(3)} ms exceeded SLA`);

    // Typo tolerance, negation scope, ENBS boost & already-entered demotion at N=1,211
    const sFuzzy = suggestClinicalTerms("Paciente con hempot", 19, cube1211, { narrativeIndex: ni1211 });
    assert.ok(sFuzzy.suggestions.slice(0, 3).some((x) => x.id === "concept_hemoptysis"));

    const sNeg = suggestClinicalTerms("Paciente sin rig", 16, cube1211, { narrativeIndex: ni1211 });
    assert.equal(sNeg.in_negation_scope, true);
    assert.ok(sNeg.suggestions.slice(0, 3).some((x) => x.id === "nuchal_rigidity_meningismus"));

    const sEnbs = suggestClinicalTerms("cre", 3, cube1211, {
      narrativeIndex: ni1211,
      recommendedFindings: [{ concept_id: "concept_pulmonary_crackles", joint_enbs_clu: 6.5 }],
    });
    const sDemoted = suggestClinicalTerms("cre", 3, cube1211, {
      narrativeIndex: ni1211,
      recommendedFindings: [{ concept_id: "concept_pulmonary_crackles", joint_enbs_clu: 6.5 }],
      alreadyEnteredIds: new Set(["concept_pulmonary_crackles"]),
    });
    const rankEnbs = sEnbs.suggestions.findIndex((x) => x.id === "concept_pulmonary_crackles");
    const rankDemoted = sDemoted.suggestions.findIndex((x) => x.id === "concept_pulmonary_crackles");
    assert.ok(rankEnbs >= 0 && (rankDemoted === -1 || rankDemoted > rankEnbs));
  });

  it("A107: Exact Python <-> TypeScript <1e-9 & SHA-256 Parity on Coarse Evidence, Subsumption & Empiric-Red Cap (Full Cube & ENGINE_CORE_V3)", () => {
    const gv = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "golden_vectors_v2.json"), "utf-8")) as {
      gv11_coarse_subsumption_and_empiric_cap: Record<
        string,
        { audit_envelope: { output_sha256_prefix: string }; active_hypotheses: Array<{ disease_id: string; posterior_mid: number; decision: string; reason_code: string }> }
      >;
    };
    const ecV3 = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "engine_core_v3.json"), "utf-8")) as DiseaseCubeV2;

    const r80Full = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: {
        concept_dyspnea_progressive: "present",
        concept_acute_worsening_dyspnea: "present",
        concept_productive_cough: "present",
        concept_fever: "present",
        concept_bilateral_peripheral_edema: "present",
        concept_gait_mobility_limitation: "present",
      },
      demographics: { age_years: 80 },
      onsetTempo: "acute_on_chronic",
    });
    const r80Core = evaluateExplorerPool(ecV3, "emergency", {
      conceptFindings: {
        concept_dyspnea_progressive: "present",
        concept_acute_worsening_dyspnea: "present",
        concept_productive_cough: "present",
        concept_fever: "present",
        concept_bilateral_peripheral_edema: "present",
        concept_gait_mobility_limitation: "present",
      },
      demographics: { age_years: 80 },
      onsetTempo: "acute_on_chronic",
    });

    const py80 = gv.gv11_coarse_subsumption_and_empiric_cap.er_80yo_coarse_multisystem;
    assert.equal(r80Full.audit_envelope.output_sha256_prefix, py80.audit_envelope.output_sha256_prefix);
    assert.equal(r80Core.audit_envelope.output_sha256_prefix, py80.audit_envelope.output_sha256_prefix);
    assert.equal(r80Full.active_hypotheses.length, py80.active_hypotheses.length);
    for (let i = 0; i < py80.active_hypotheses.length; i++) {
      assert.equal(r80Full.active_hypotheses[i].disease_id, py80.active_hypotheses[i].disease_id);
      assert.equal(r80Full.active_hypotheses[i].decision, py80.active_hypotheses[i].decision);
      assert.ok(Math.abs(r80Full.active_hypotheses[i].posterior_mid - py80.active_hypotheses[i].posterior_mid) < 1e-9);
    }

    const rFev = evaluateExplorerPool(ecV3, "emergency", { conceptFindings: { concept_fever: "present" } });
    const pyFev = gv.gv11_coarse_subsumption_and_empiric_cap.er_isolated_fever_cap_no_red;
    assert.equal(rFev.audit_envelope.output_sha256_prefix, pyFev.audit_envelope.output_sha256_prefix);
    const sepRow = rFev.active_hypotheses.find((h) => h.disease_id === "sepsis_septic_shock");
    assert.equal(sepRow?.decision, "TEST_TO_VALIDATE");
    assert.equal(sepRow?.reason_code, "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR");
  });

  it("A108: Biological Eligibility Pre-Filter — 80yo male excludes neonatal/obstetric/gyn & 30yo female excludes male urology", () => {
    const ex80m = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_fever: "present" },
      demographics: { age_years: 80, sex: "male" },
      onsetTempo: "acute_on_chronic",
    });
    const all80m = new Set([...ex80m.active_hypotheses, ...ex80m.ruled_out_hypotheses, ...ex80m.background_hypotheses].map((h) => h.disease_id));
    assert.ok(!all80m.has("neonatal_sepsis"));
    assert.ok(!all80m.has("neonatal_jaundice_hyperbilirubinemia"));
    assert.ok(!all80m.has("ectopic_pregnancy"));
    assert.ok(!all80m.has("ovarian_torsion"));
    assert.ok(!ex80m.coexistence_alerts.some((al) => al.diseases.includes("neonatal_sepsis")));

    const ex30f = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_fever: "present" },
      demographics: { age_years: 30, sex: "female" },
    });
    const all30f = new Set([...ex30f.active_hypotheses, ...ex30f.ruled_out_hypotheses, ...ex30f.background_hypotheses].map((h) => h.disease_id));
    assert.ok(!all30f.has("testicular_torsion"));
    assert.ok(!all30f.has("acute_bacterial_prostatitis"));
    assert.ok(all30f.has("ectopic_pregnancy"));
  });

  it("A109: PALS Pediatric Vitals & Narrative age_days Parsing — healthy 3mo infant triggers 0 shock/tachy/qSOFA; neonate parses age_days", () => {
    const vitHealthy = compileBedsideVitals(
      { temp_c: 37.0, hr_bpm: 138, rr_bpm: 36, sbp_mmhg: 82, dbp_mmhg: 50, spo2_pct: 99 },
      null,
      { age_days: 90 },
    );
    assert.equal(vitHealthy.abcde_critical, false);
    assert.equal(vitHealthy.qsofa_interval, null);
    assert.equal(vitHealthy.news2_interval, null);
    assert.equal(vitHealthy.derived_concept_findings.concept_tachycardia, "absent");
    assert.equal(vitHealthy.derived_concept_findings.concept_tachypnea, "absent");
    assert.equal(vitHealthy.derived_concept_findings.concept_hypotension, "absent");

    const vitShock = compileBedsideVitals(
      { temp_c: 39.1, hr_bpm: 182, rr_bpm: 58, sbp_mmhg: 62, dbp_mmhg: 32, spo2_pct: 88 },
      null,
      { age_days: 90 },
    );
    assert.equal(vitShock.abcde_critical, true);
    assert.equal(vitShock.derived_concept_findings.concept_hypotension, "present");

    const pNeo = parseClinicalNarrative("Neonato de 14 días con ictericia y fiebre 38.6 C", DEFAULT_CUBE_V2);
    assert.equal(pNeo.demographics.age_days, 14);
    const pFeverDays = parseClinicalNarrative("Paciente de 55 años con fiebre hace 3 días", DEFAULT_CUBE_V2);
    assert.equal(pFeverDays.demographics.age_years, 55);
    assert.equal(pFeverDays.demographics.age_days, undefined);
  });

  it("A110: Tempo-Only Zero-Evidence Guard + Active-Only Coexistence + test_stratum Prefill + cc_headache_focal_neuro Hint", () => {
    const exTempo = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", { onsetTempo: "hyperacute_min" });
    const badDec = [...exTempo.active_hypotheses, ...exTempo.background_hypotheses].filter(
      (h) => h.decision === "EMPIRIC_TREAT_AND_TEST" || h.decision === "RULED_IN_TREAT",
    );
    assert.equal(badDec.length, 0);
    assert.equal(exTempo.coexistence_alerts.length, 0);

    const exNeoJ = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptTests: { neonatal_total_serum_bilirubin_mg_dl: 26 },
      demographics: { age_days: 4 },
    });
    const njRow = exNeoJ.active_hypotheses.find((h) => h.disease_id === "neonatal_jaundice_hyperbilirubinemia");
    assert.ok(njRow && njRow.criteria_summaries.length > 0);
    assert.ok(!njRow.criteria_summaries[0].missing_item_ids.includes("nj_c_tsb"));

    const pStroke = parseClinicalNarrative("Paciente de 68 años con hemiparesia derecha y disartria súbita", DEFAULT_CUBE_V2);
    assert.ok(pStroke.suggested_chief_complaint_ids.includes("cc_headache_focal_neuro"));
  });

  it("A111: Semiology Dictionary v1 (V17, 733/733 Round-Trip, Negated Qual Tests, Shared-Test Quarantine, Two-Tier CSR SLA & sw.js Sync)", () => {
    const isCi = Boolean(process.env.CI);

    // 1. V17 schema & referential integrity gate
    const v17Errs = validateSemiologyDictionaryV1(SEMIOLOGY_DICTIONARY_V1, DEFAULT_CUBE_V2);
    assert.deepEqual(v17Errs, [], `V17 errors: ${v17Errs.slice(0, 5).join("; ")}`);
    assert.ok(SEMIOLOGY_DICTIONARY_V1.entries.length >= 600);
    assert.ok(lookupSemiologyDoc("finding", "concept_fever")?.brief_def_es);

    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    assert.equal(ni._catalogIndex, null, "Tier 2 catalog index must remain lazy (null) at boot!");

    // 2. 100% round-trip across ALL 733 dictionary entries (affirmative, negated, vitals, modifiers, drugs, tests, zero-leak semiology)
    const INTRINSIC_ABSENT = new Set(["sem_vital_afebrile", "sem_vital_eupneic", "sem_vital_normotensive", "sem_lucido_orientado"]);
    const SAMPLE_VITAL: Record<string, string> = {
      spo2_pct: "92",
      sbp_mmhg: "110/70",
      temp_c: "38.5",
      rr_bpm: "24",
      hr_bpm: "108",
      gcs_total: "13",
      capillary_glucose_mg_dl: "240",
    };

    for (const e of SEMIOLOGY_DICTIONARY_V1.entries) {
      if (e.maps_to_kind === "semiology") {
        const p = parseClinicalNarrative(e.insert_text_es, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        assert.deepEqual(p.concept_findings, {}, `Semiology leak (finding) on ${e.id}: "${e.insert_text_es}"`);
        assert.deepEqual(p.concept_tests, {}, `Semiology leak (test) on ${e.id}: "${e.insert_text_es}"`);
        assert.deepEqual(p.baseline_drug_ids, [], `Semiology leak (drug) on ${e.id}: "${e.insert_text_es}"`);
      } else if (e.maps_to_kind === "finding") {
        const cid = e.maps_to_concept_id!;
        const p = parseClinicalNarrative(e.insert_text_es, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        const exp = INTRINSIC_ABSENT.has(e.id) ? "absent" : "present";
        assert.equal(p.concept_findings[cid], exp, `Finding positive round-trip failed for ${e.id} -> ${cid}`);
        if (e.negatable) {
          const negBase = e.insert_negated_es || e.insert_text_es;
          const pn = parseClinicalNarrative(`sin ${negBase}`, DEFAULT_CUBE_V2, { narrativeIndex: ni });
          assert.equal(pn.concept_findings[cid], "absent", `Finding negative round-trip failed for ${e.id} ("sin ${negBase}")`);
        }
      } else if (e.maps_to_kind === "drug") {
        const p = parseClinicalNarrative(e.insert_text_es, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        assert.ok(p.baseline_drug_ids.includes(e.maps_to_concept_id!), `Drug round-trip failed for ${e.id}`);
      } else if (e.maps_to_kind === "modifier") {
        const p = parseClinicalNarrative(e.insert_text_es, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        const [mk, mv] = e.maps_to_concept_id!.split(":");
        const actual = (p.patient_modifiers as Record<string, unknown>)[mk];
        assert.equal(actual, mv ?? true, `Modifier round-trip failed for ${e.id}`);
      } else if (e.maps_to_kind === "vital") {
        const cid = e.maps_to_concept_id!;
        const tpl = e.insert_template_es || `${e.insert_text_es} `;
        const off = e.cursor_offset ?? tpl.length;
        const probe = tpl.slice(0, off) + SAMPLE_VITAL[cid] + tpl.slice(off);
        const p = parseClinicalNarrative(probe, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        assert.notEqual((p.bedside_vitals as Record<string, unknown>)[cid], undefined, `Vital round-trip failed for ${e.id} ("${probe}")`);
      } else if (e.maps_to_kind === "test") {
        const cid = e.maps_to_concept_id!;
        let probe = e.insert_text_es;
        if (e.insert_template_es) {
          let sampleVal = "10";
          for (const arr of ni._numTestsByAnchor.values()) {
            const hit = arr.find((nt) => nt.testId === cid && Number.isFinite(nt.min) && Number.isFinite(nt.max));
            if (hit) {
              sampleVal = String(Math.round(((hit.min + hit.max) / 2) * 10) / 10);
              break;
            }
          }
          const off = e.cursor_offset ?? e.insert_template_es.length;
          probe = e.insert_template_es.slice(0, off) + sampleVal + e.insert_template_es.slice(off);
        }
        const p = parseClinicalNarrative(probe, DEFAULT_CUBE_V2, { narrativeIndex: ni });
        assert.ok(cid in p.concept_tests, `Test round-trip failed for ${e.id} ("${probe}")`);
      }
    }

    // 3. Negated qualitative tests MUST NEVER assert positive!
    const pNegTests = parseClinicalNarrative(
      "Sin supradesnivel del segmento ST ni líneas B en ecografía pulmonar; niega consolidación en eco.",
      DEFAULT_CUBE_V2,
      { narrativeIndex: ni },
    );
    assert.deepEqual(pNegTests.concept_tests, {});

    // 4. Live negation scope precision (pseudo-negation & terminators!)
    assert.equal(suggestClinicalTerms("Sin mejoría de la dis", 21, DEFAULT_CUBE_V2, { narrativeIndex: ni }).in_negation_scope, false);
    assert.equal(suggestClinicalTerms("Niega fiebre pero presenta ortop", 32, DEFAULT_CUBE_V2, { narrativeIndex: ni }).in_negation_scope, false);
    assert.equal(suggestClinicalTerms("Sin rig", 7, DEFAULT_CUBE_V2, { narrativeIndex: ni }).in_negation_scope, true);

    // 5. Clean basal-first ranking & shared-test quarantine ("fie", "ede", "hep", "dol") + 3-letter & stopword hygiene
    const sFie = suggestClinicalTerms("fie", 3, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(sFie.suggestions[0]?.id, "concept_fever");
    assert.equal(sFie.suggestions[0]?.insert_text_es, "fiebre");

    const sEde = suggestClinicalTerms("ede", 3, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(sEde.suggestions[0]?.id, "concept_bilateral_peripheral_edema");
    assert.ok(!sEde.suggestions[0]?.insert_text_es.includes("subio de peso"));

    const sHep = suggestClinicalTerms("hep", 3, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(sHep.suggestions[0]?.insert_text_es, "hepatograma");
    assert.ok(sHep.suggestions.every((s) => !s.insert_text_es.toLowerCase().includes("clif")));
    assert.ok(!getInsertPhraseForConcept(ni, "test", "test_shared_liver_panel_bilirubin").toLowerCase().includes("clif"));

    const sDol = suggestClinicalTerms("dol", 3, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(sDol.suggestions[0]?.id, "concept_chest_pain_unspecified");
    assert.ok(!sDol.suggestions[0]?.insert_text_es.toLowerCase().includes("glaucoma"));

    // 3-letter gate, pure numeric suppression, Spanish stopword suppression, trailing-space dismiss
    assert.equal(suggestClinicalTerms("fi", 2, DEFAULT_CUBE_V2, { narrativeIndex: ni, includeZeroQueryProactive: false }).suggestions.length, 0);
    assert.equal(suggestClinicalTerms("120", 3, DEFAULT_CUBE_V2, { narrativeIndex: ni, includeZeroQueryProactive: false }).suggestions.length, 0);
    assert.equal(suggestClinicalTerms("para", 4, DEFAULT_CUBE_V2, { narrativeIndex: ni, includeZeroQueryProactive: false }).suggestions.length, 0);
    assert.equal(suggestClinicalTerms("fiebre ", 7, DEFAULT_CUBE_V2, { narrativeIndex: ni, includeZeroQueryProactive: false }).suggestions.length, 0);
    // Omnibox minQueryLength=2 override still works
    assert.ok(suggestClinicalTerms("fi", 2, DEFAULT_CUBE_V2, { narrativeIndex: ni, minQueryLength: 2, includeZeroQueryProactive: false }).suggestions.length >= 1);

    // 6. Tier-1 latency SLA at real N=1,211 (without triggering Tier 2!)
    assert.equal(ni._catalogIndex, null, "Tier 1 queries must NOT build lazy Tier 2 index!");
    const tLat: number[] = [];
    const probes = ["fie", "ede", "hep", "dol", "ortop", "cre", "pericard"];
    for (let i = 0; i < 70; i++) {
      const q = probes[i % probes.length];
      const t0 = performance.now();
      suggestClinicalTerms(q, q.length, DEFAULT_CUBE_V2, { narrativeIndex: ni });
      tLat.push(performance.now() - t0);
    }
    tLat.sort((a, b) => a - b);
    assert.ok(tLat[35] < (isCi ? 1.5 : 0.6), `Tier-1 median latency ${tLat[35].toFixed(3)} ms exceeded SLA`);

    // 7. Service Worker PRECACHE_ASSETS disk-sync verification
    const swSrc = fs.readFileSync(path.join(ROOT, "apps", "pascal-clinico", "sw.js"), "utf-8");
    const mArr = /const\s+PRECACHE_ASSETS\s*=\s*\[([\s\S]*?)\];/.exec(swSrc);
    assert.ok(mArr, "PRECACHE_ASSETS not found in sw.js");
    const assets = Array.from(mArr[1].matchAll(/"([^"]+)"/g)).map((m) => m[1]);
    assert.ok(assets.includes("./core/semiology_dictionary.js"), "sw.js missing ./core/semiology_dictionary.js");
    assert.ok(assets.includes("./core/semiology_dictionary_v1.js"), "sw.js missing ./core/semiology_dictionary_v1.js");
    for (const a of assets) {
      if (a === "./") continue;
      const cleanRel = a.replace(/^\.\//, "").replace(/\?.*$/, "");
      const fullPath = path.join(ROOT, "apps", "pascal-clinico", cleanRel);
      assert.ok(fs.existsSync(fullPath), `sw.js PRECACHE_ASSETS missing on disk: ${cleanRel}`);
    }
  });

  it("A112: Clinician Real UTI Vignette E2E (Multi-Mention Highlighting, Opposite-Polarity Safety, Vital-Superseded Underline, #1 Pyelonephritis/#2 Cystitis, 0 Splenic Abscess & Clean ENBS)", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    const txt =
      "paciente con cuadro clinico consistente en disuria, dolor abdominal agudo, fiebre, urgencia miccional, con 48 horas de evolucion.";
    const parsed = parseClinicalNarrative(txt, DEFAULT_CUBE_V2, { narrativeIndex: ni });

    assert.equal(parsed.concept_findings.concept_dysuria_luts, "present");
    assert.equal(parsed.concept_findings.concept_abdominal_pain_acute, "present");
    assert.equal(parsed.concept_findings.concept_fever, "present");
    assert.equal(parsed.onset_tempo, "acute_hours_days");
    assert.ok(parsed.suggested_chief_complaint_ids.includes("cc_urinary_flank_pain"));
    assert.ok(parsed.suggested_chief_complaint_ids.includes("cc_abdominal_gi_pain"));

    // Multi-mention preservation without double-counting: BOTH "disuria" and "urgencia miccional" highlighted, 1 deduplicated finding match
    const lutsMatch = parsed.matches.find((m) => m.kind === "finding" && m.id === "concept_dysuria_luts");
    assert.ok(lutsMatch, "Missing deduplicated concept_dysuria_luts match");
    assert.equal(lutsMatch!.mentions?.length, 2, "Both 'disuria' and 'urgencia miccional' must be recorded in mentions");
    const lutsHighlights = parsed.highlight_spans.filter((h) => h.kind === "finding" && h.id === "concept_dysuria_luts");
    assert.equal(lutsHighlights.length, 2);
    assert.ok(lutsHighlights.some((h) => h.matched_text.toLowerCase() === "disuria"));
    assert.ok(lutsHighlights.some((h) => h.matched_text.toLowerCase() === "urgencia miccional"));

    // Opposite-polarity clinical safety: "sin urgencia miccional, pero con disuria" MUST resolve "present" with polarity_conflict=true!
    const pConflict = parseClinicalNarrative("paciente sin urgencia miccional, pero con disuria y fiebre", DEFAULT_CUBE_V2, {
      narrativeIndex: ni,
    });
    assert.equal(pConflict.concept_findings.concept_dysuria_luts, "present");
    assert.equal(
      pConflict.matches.find((m) => m.id === "concept_dysuria_luts")?.polarity_conflict,
      true,
    );

    // Vital-superseded highlight preservation: "fiebre" stays underlined even alongside "temperatura 39.2 °C", with zero double-counting!
    const pVital = parseClinicalNarrative("paciente con fiebre y temperatura 39.2 °C", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pVital.bedside_vitals.temp_c, 39.2);
    assert.equal(pVital.concept_findings.concept_fever, undefined);
    assert.ok(
      pVital.highlight_spans.some((h) => h.kind === "finding" && h.id === "concept_fever" && h.superseded_by_vital === true),
      "Vital-superseded symptom must remain underlined in highlight_spans",
    );

    // Full Explorer evaluation in Emergency & Outpatient
    const resEr = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: parsed.concept_findings,
      onsetTempo: parsed.onset_tempo,
    });
    const resOp = evaluateExplorerPool(DEFAULT_CUBE_V2, "outpatient", {
      conceptFindings: parsed.concept_findings,
      onsetTempo: parsed.onset_tempo,
    });
    assert.equal(resEr.active_hypotheses[0]?.disease_id, "acute_pyelonephritis");
    assert.ok(resEr.active_hypotheses.slice(0, 3).some((h) => h.disease_id === "uncomplicated_cystitis"));
    assert.equal(resOp.active_hypotheses[0]?.disease_id, "uncomplicated_cystitis");
    assert.ok(!resEr.active_hypotheses.some((h) => h.disease_id === "splenic_abscess"), "splenic_abscess must NOT activate on bare fever+UTI");
    assert.ok(!resOp.active_hypotheses.some((h) => h.disease_id === "splenic_abscess"));
    const top5Enbs = resEr.recommended_pool_findings.slice(0, 5).map((f) => f.concept_id);
    assert.ok(top5Enbs.some((c) => c.includes("dysuria") || c.startsWith("cys_")), `Expected urinary discriminator in top ENBS, got ${top5Enbs.join(",")}`);
    assert.ok(top5Enbs.every((c) => !c.includes("clozap") && !c.includes("delir")));
  });

  it("A113: Bare Fever Clinical Hygiene + V18 Ontology Gate + Coarse Layer Parity + 1L-Preferred Rx Guard + ENGINE_CORE_V3 SHA Parity", () => {
    const bareFev = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_fever: "present" },
    });
    const activeIds = new Set(bareFev.active_hypotheses.map((h) => h.disease_id));
    const forbiddenOnBareFever = [
      "patellofemoral_meniscal_tear",
      "substance_induced_psychosis",
      "acute_calcific_tendinitis",
      "acute_respiratory_alkalosis",
      "antipsychotic_extrapyramidal_akathisia",
      "clozapine_myocarditis_neutropenia",
      "hemorrhoidal_disease",
      "syncope_brugada_arrhythmic",
      "aorto_caval_fistula",
      "splenic_abscess",
    ];
    for (const bad of forbiddenOnBareFever) {
      assert.ok(!activeIds.has(bad), `Disease '${bad}' must NOT activate on bare fever`);
    }

    // V18: zero red-flag catalog concepts may carry coarse_evidence_targets, and mutating a refractory fever finding to concept_fever must fail V18
    const cat = buildExplorerConceptCatalog(DEFAULT_CUBE_V2);
    assert.deepEqual(
      cat.filter((c) => c.is_red_flag && c.coarse_evidence_targets && Object.keys(c.coarse_evidence_targets).length > 0),
      [],
    );
    const badCube = structuredClone(DEFAULT_CUBE_V2);
    const splF = badCube.diseases.splenic_abscess.signs_and_symptoms.find((f) => f.id === "splabs_fever_persistent_chills");
    assert.ok(splF);
    (splF as unknown as Record<string, unknown>).canonical_concept_id = "concept_fever";
    const v18Errs = validateCubeV2(badCube);
    assert.ok(v18Errs.some((e) => e.includes("V18")), `Expected V18 error on refractory fever bound to concept_fever, got: ${v18Errs.join("; ")}`);

    // Coarse layer attribution: coarse_symptom:concept_fever -> objective_vitals, coarse_symptom:concept_abdominal_pain_acute -> subjective_anamnesis
    const fevRow = bareFev.active_hypotheses.find((h) => h.applied_evidence.some((ae) => ae.id === "coarse_symptom:concept_fever"));
    assert.ok(fevRow);
    assert.ok(fevRow!.evidence_by_layer.objective_vitals >= 1);
    assert.equal(fevRow!.evidence_by_layer.objective_physical_exam, 0);

    const abdOnly = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: { concept_abdominal_pain_acute: "present" },
    });
    const abdRow = abdOnly.active_hypotheses.find((h) =>
      h.applied_evidence.some((ae) => ae.id === "coarse_symptom:concept_abdominal_pain_acute"),
    );
    assert.ok(abdRow);
    assert.ok(abdRow!.evidence_by_layer.subjective_anamnesis >= 1);
    assert.equal(abdRow!.evidence_by_layer.objective_physical_exam, 0);

    // 1L_preferred clean Rx guard: splenic_abscess 1L_preferred Meropenem+Vanco + Amiodarone must yield 0 harm delta
    const splRx = estimateDiseaseRxCoupling(DEFAULT_CUBE_V2.diseases.splenic_abscess, "emergency", ["amiodarone"], [], {
      cube: DEFAULT_CUBE_V2,
    });
    assert.equal(splRx.harm_delta_emp_clu, 0);
    assert.equal(splRx.harm_delta_full_clu, 0);

    // ENGINE_CORE_V3 exact SHA-256 parity on bare fever & UTI
    const ecV3 = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "engine_core_v3.json"), "utf-8"));
    const bareFevCore = evaluateExplorerPool(ecV3, "emergency", { conceptFindings: { concept_fever: "present" } });
    assert.equal(bareFevCore.active_hypotheses.length, bareFev.active_hypotheses.length);
    assert.equal(bareFevCore.audit_envelope.output_sha256_prefix, bareFev.audit_envelope.output_sha256_prefix);
  });

  it("A114: Pure Semiology Capture Mode Hygiene (Zero Test/Drug/Antecedent Leaks under allowedCategories) & Zero Lookbehind Audit", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    const pureCats = ["symptom", "physical_sign", "vital_sign", "syndrome"] as const;
    const pureSet = new Set<string>(pureCats);

    // 1. Prefix query with active high-ENBS diagnostic test must NOT leak any test, drug, or antecedent
    const sTac = suggestClinicalTerms("paciente con tac", 16, DEFAULT_CUBE_V2, {
      narrativeIndex: ni,
      allowedCategories: pureCats,
      recommendedTests: [{ concept_id: "ct_abdomen_pelvis_contrast", joint_enbs_clu: 9.2 }],
      recommendedFindings: [{ concept_id: "concept_dysuria_flank_pain", joint_enbs_clu: 3.1 }],
    });
    assert.ok(sTac.suggestions.length >= 1);
    assert.ok(
      sTac.suggestions.every((s) => s.category && pureSet.has(s.category)),
      `Leaked non-semiology categories: ${sTac.suggestions.map((s) => `${s.category}:${s.id}`).join(", ")}`,
    );

    // 2. "dis" ranks Disuria #1 cleanly in pure mode
    const sDis = suggestClinicalTerms("paciente con dis", 16, DEFAULT_CUBE_V2, {
      narrativeIndex: ni,
      allowedCategories: pureCats,
    });
    assert.equal(sDis.suggestions[0]?.id, "concept_dysuria_luts");
    assert.ok(sDis.suggestions.every((s) => s.category && pureSet.has(s.category)));

    // 3. Proactive zero-query ENBS after ", " filters out diagnostic tests cleanly
    const sPro = suggestClinicalTerms("paciente con fiebre, ", 21, DEFAULT_CUBE_V2, {
      narrativeIndex: ni,
      allowedCategories: pureCats,
      includeZeroQueryProactive: true,
      recommendedTests: [{ concept_id: "ct_abdomen_pelvis_contrast", joint_enbs_clu: 9.2 }],
      recommendedFindings: [{ concept_id: "concept_dysuria_flank_pain", joint_enbs_clu: 3.1 }],
    });
    assert.ok(sPro.suggestions.some((s) => s.id === "concept_dysuria_flank_pain"));
    assert.ok(sPro.suggestions.every((s) => s.kind !== "test" && s.category && pureSet.has(s.category)));

    // 4. iOS Safari zero-lookbehind safety audit on narrative.ts and app.js
    const appSrc = fs.readFileSync(path.join(ROOT, "apps", "pascal-clinico", "app.js"), "utf-8");
    const narSrc = fs.readFileSync(path.join(ROOT, "packages", "core", "src", "narrative.ts"), "utf-8");
    assert.ok(!/\(\?<[=!]/.test(appSrc), "Forbidden ES2018 lookbehind in apps/pascal-clinico/app.js");
    // narrative.ts itself holds a lookbehind detector regex literal for V11, so check non-detector lines only
    const narNonDetector = narSrc.replace(/LOOKBEHIND_DETECT_RE\s*=\s*\/[^/]+\//g, "");
    assert.ok(!/\(\?<[=!]/.test(narNonDetector), "Forbidden ES2018 lookbehind in packages/core/src/narrative.ts");
  });

  it("A115: Real Oncology Case #3 E2E (Palbociclib + 'cancer de ceno metastasico' + Diarrea Aguda + Signos de Deshidratación) & ENGINE_CORE_V3 SHA Parity", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    const hpi =
      "paciente con diarrea aguda, en tratamiento con palbociclib para tratamiento de cancer de ceno metastasico, en el momento se evidencia signos de deshidratación,";
    const parsed = parseClinicalNarrative(hpi, DEFAULT_CUBE_V2, { narrativeIndex: ni });

    assert.equal(parsed.concept_findings.concept_diarrhea_acute, "present");
    assert.equal(parsed.concept_findings.concept_dehydration_signs, "present");
    assert.equal(parsed.patient_modifiers.active_cancer, true);
    assert.equal(parsed.patient_modifiers.metastatic_cancer, true);
    assert.equal(parsed.patient_modifiers.antineoplastic_therapy, "cdk4_6_inhibitor");
    assert.equal(parsed.onset_tempo, "acute_hours_days");
    assert.ok(parsed.baseline_external_drugs.some((d) => d.drug_id === "palbociclib" && d.atc?.includes("L01EF01")));

    const exFull = evaluateExplorerPool(DEFAULT_CUBE_V2, "emergency", {
      conceptFindings: parsed.concept_findings,
      patientModifiers: parsed.patient_modifiers,
      baselineDrugIds: parsed.baseline_drug_ids,
      baselineExternalDrugs: parsed.baseline_external_drugs,
      onsetTempo: parsed.onset_tempo ?? "unknown",
    });
    assert.equal(exFull.active_hypotheses[0]?.disease_id, "antineoplastic_induced_diarrhea");
    assert.equal(exFull.active_hypotheses[0]?.decision, "TEST_TO_VALIDATE");
    assert.ok(exFull.active_hypotheses.slice(0, 5).some((h) => h.disease_id === "adult_dehydration_volume_depletion"));
    assert.ok(!exFull.active_hypotheses.some((h) => h.disease_id === "opioid_overdose_naloxone_buprenorphine"));
    assert.equal(exFull.active_hypotheses.filter((h) => h.decision === "EMPIRIC_TREAT_AND_TEST").length, 0);
    assert.ok(exFull.mandatory_stat_actions.some((s) => s.id === "stat_oncology_myelosuppressive_workup"));
    assert.equal(exFull.semiology_coverage.active_antecedents_count, 4);

    // Zero leaky disease-guardrail false positives on 4 previously leaky diseases with palbociclib L01EF01,
    // while helicobacter_malt_lymphoma (proposes clarithromycin!) legitimately triggers TRUE GR_CLASS_CDK46_STRONG_3A4_INH!
    const leakyIds = new Set([
      "DXGR_STI_DOXYCYCLINE_RETINOID_PSEUDOTUMOR",
      "DXGR_PV_AZOLE_SIMVASTATIN_RHABDO",
      "DXGR_MALT_CLARITHRO_SIMVASTATIN_CYP3A4_RHABDO",
      "DXGR_GILB_IRINOTECAN_UGT1A1_TOX",
    ]);
    for (const did of ["gonorrhea_chlamydia_sti", "pityriasis_versicolor", "helicobacter_malt_lymphoma", "gilbert_crigler_najjar"]) {
      const rc = estimateDiseaseRxCoupling(DEFAULT_CUBE_V2.diseases[did], "emergency", [], [], {
        baselineExternalDrugs: parsed.baseline_external_drugs,
        cube: DEFAULT_CUBE_V2,
      });
      const bad = rc.alerts.filter((a) => leakyIds.has(a.id));
      assert.equal(bad.length, 0, `Unexpected leaky alert on ${did}: ${bad.map((a) => a.id).join(", ")}`);
      if (did === "helicobacter_malt_lymphoma") {
        assert.ok(rc.alerts.some((a) => a.id === "GR_CLASS_CDK46_STRONG_3A4_INH" && a.severity === "CONTRAINDICATED"));
      }
    }

    // Exact ENGINE_CORE_V3 SHA-256 parity
    const ecV3 = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", "engine_core_v3.json"), "utf-8"));
    const exCore = evaluateExplorerPool(ecV3, "emergency", {
      conceptFindings: parsed.concept_findings,
      patientModifiers: parsed.patient_modifiers,
      baselineDrugIds: parsed.baseline_drug_ids,
      baselineExternalDrugs: parsed.baseline_external_drugs,
      onsetTempo: parsed.onset_tempo ?? "unknown",
    });
    assert.equal(exCore.audit_envelope.output_sha256_prefix, exFull.audit_envelope.output_sha256_prefix);
  });

  it("A116: Layer 3 Guided Semiology Pulls (`signos + <dominio>`) — V19 Gate, 17 Clusters, Zero Tier-2 Build, Eponym Non-Hijack & <0.5 ms", () => {
    const v19Errs = validateSemiologyPullClustersV1(SEMIOLOGY_DICTIONARY_V1);
    assert.deepEqual(v19Errs, [], `V19 errors: ${v19Errs.join("; ")}`);
    assert.equal(SEMIOLOGY_PULL_CLUSTERS_V1.length, 17);

    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    assert.equal(ni._catalogIndex, null);

    // 1. Cluster picker on bare "signos " and "signos de "
    const pPicker = suggestClinicalTerms("paciente con signos ", 20, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pPicker.pull_mode, "cluster_picker");
    assert.equal(pPicker.pull_clusters?.length, 17);

    // 2. Domain pulls on "signos + cefalea", "signos de deshid", "signos de alarma"
    const t0 = performance.now();
    const pCef = suggestClinicalTerms("signos + cefalea", 16, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const pDesh = suggestClinicalTerms("paciente con signos de deshid", 29, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const pAlarm = suggestClinicalTerms("signos de alarma", 16, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const pullMs = performance.now() - t0;

    assert.equal(pCef.pull_mode, "domain_pull");
    assert.equal(pCef.active_pull_cluster?.cluster_id, "pull_cefalea");
    assert.ok(pCef.suggestions.some((s) => s.dictionary_id === "sem_rigidez_nuca"));

    assert.equal(pDesh.pull_mode, "domain_pull");
    assert.equal(pDesh.active_pull_cluster?.cluster_id, "pull_deshidratacion");
    assert.equal(pDesh.suggestions[0]?.dictionary_id, "sem_mucosas_secas");

    assert.equal(pAlarm.pull_mode, "domain_pull");
    assert.equal(pAlarm.active_pull_cluster?.cluster_id, "pull_alarma_general");
    assert.equal(pAlarm.pull_red_flags_only, true);

    // Must remain strictly Tier-1 (never build lazy Tier-2 catalog!)
    assert.equal(ni._catalogIndex, null);

    // 3. Eponym non-hijack: singular "signo de Murphy" must NOT enter pull mode!
    const pMurphy = suggestClinicalTerms("signo de Murphy", 15, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pMurphy.pull_mode ?? null, null);
    assert.equal(pMurphy.suggestions[0]?.dictionary_id, "sem_signo_de_murphy");

    // 4. Direct cluster lookup honors allowedCategories
    const direct = getPullSuggestionsForCluster("pull_deshidratacion", DEFAULT_CUBE_V2, {
      narrativeIndex: ni,
      allowedCategories: ["physical_sign"],
    });
    assert.ok(direct.suggestions.length >= 5);
    assert.ok(direct.suggestions.every((s) => s.category === "physical_sign"));
    assert.ok(pullMs < 15, `3 pull queries took ${pullMs.toFixed(2)} ms`);
  });

  it("A117: Layer 2 Offline Confirmable `scanNarrativeSecondLook` — Phonetic ES, SymSpell DL=1, Colloquial, ConText, Polarity Firewall & Zero Auto-Mutation", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);
    assert.equal(spanishClinicalMetaphone("desidratacion"), spanishClinicalMetaphone("deshidratacion"));
    assert.equal(spanishClinicalMetaphone("palbosiclib"), spanishClinicalMetaphone("palbociclib"));

    // 1. Typo & colloquial recovery (non-auto-applied!)
    const hpi = "paciente con diarea, en tratamiento con palbosiclib y desidratacion, le falta el aire y canser de mama";
    const parsed = parseClinicalNarrative(hpi, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const findingsBefore = JSON.stringify(parsed.concept_findings);

    const t0 = performance.now();
    const sl = scanNarrativeSecondLook(hpi, parsed, DEFAULT_CUBE_V2, { narrativeIndex: ni, maxSuggestions: 8 });
    const slMs = performance.now() - t0;

    // Must NEVER mutate Layer-1 parseResult!
    assert.equal(JSON.stringify(parsed.concept_findings), findingsBefore);
    assert.ok(sl.some((s) => s.target_kind === "external_drug" && s.target_id === "palbociclib"));
    assert.ok(sl.some((s) => s.target_kind === "finding" && s.target_id === "concept_diarrhea_acute"));
    assert.ok(sl.some((s) => s.target_kind === "finding" && s.target_id === "concept_dehydration_signs"));
    assert.ok(sl.some((s) => s.target_kind === "finding" && s.target_id === "concept_dyspnea_progressive"));
    assert.ok(sl.some((s) => s.target_kind === "modifier" && s.target_id === "active_cancer"));
    assert.ok(slMs < 50, `scanNarrativeSecondLook cold+scan took ${slMs.toFixed(2)} ms`);

    // 2. ConText safety: negation polarity inheritance + family/hypothetical drop
    const pNeg = parseClinicalNarrative("niega desidratacion; madre con canser de mama; descartar palbosiclib", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const slNeg = scanNarrativeSecondLook("niega desidratacion; madre con canser de mama; descartar palbosiclib", pNeg, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const dehydNeg = slNeg.find((s) => s.target_id === "concept_dehydration_signs");
    assert.equal(dehydNeg?.polarity, "absent");
    assert.ok(!slNeg.some((s) => s.target_id === "active_cancer"), "Family history leaked into Second Look!");
    assert.ok(!slNeg.some((s) => s.target_id === "palbociclib"), "Hypothetical drug leaked into Second Look!");

    // 3. Polarity Firewall: 0 dangerous flips across opposite medical roots
    const traps = [
      ["hipoglucemia", "hiperglucemia"],
      ["bradicardia", "taquicardia"],
      ["oliguria", "poliuria"],
      ["hematuria", "hematemesis"],
      ["disfagia", "disfasia"],
    ];
    for (const [a, b] of traps) {
      const pTrap = parseClinicalNarrative(`paciente con ${a}`, DEFAULT_CUBE_V2, { narrativeIndex: ni });
      const slTrap = scanNarrativeSecondLook(`paciente con ${a}`, pTrap, DEFAULT_CUBE_V2, { narrativeIndex: ni });
      assert.ok(
        !slTrap.some((s) => s.insert_text_es.toLowerCase().includes(b) || s.suggested_label_es.toLowerCase().includes(b)),
        `Polarity flip leaked: ${a} -> ${b}`,
      );
    }

    // 4. Zero everyday Spanish prose collisions
    const prose = "El paciente estuvo en casa toda la semana, ceno temprano anoche y vino a control medico esta manana tranquilo.";
    const pProse = parseClinicalNarrative(prose, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    const slProse = scanNarrativeSecondLook(prose, pProse, DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(slProse.length, 0, `Unexpected prose collisions: ${slProse.map((s) => `${s.raw_span}->${s.target_id}`).join(", ")}`);
  });

  it("A118: Latent Parser Fixes (AGE_RE remote-past, Stroke-Window Neuro Guard, Oncology Remission Shield) & Full v10.3 Zero-Lookbehind Audit", () => {
    const ni = compileNarrativeIndex(DEFAULT_CUBE_V2);

    // 1. AGE_RE must NOT capture "hace 10 años" as patient age!
    const pAge = parseClinicalNarrative("Paciente tuvo apendicitis hace 10 años y consulta por diarrea aguda.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pAge.demographics.age_years, undefined);
    const pAgeReal = parseClinicalNarrative("Mujer de 58 años que tuvo apendicitis hace 10 años.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pAgeReal.demographics.age_years, 58);

    // 2. Stroke-window "hace 1 hora" must NOT fire on chest pain, MUST fire on hemiparesia!
    const pChest = parseClinicalNarrative("Varón de 60 años con dolor torácico opresivo hace 1 hora y diaforesis.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pChest.concept_findings.known_onset_or_last_known_well_lt_4_5h, undefined);
    const pStroke = parseClinicalNarrative("Varón de 68 años con hemiparesia derecha y afasia hace 1 hora.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pStroke.concept_findings.known_onset_or_last_known_well_lt_4_5h, "present");

    // 3. Oncology remission shield: cured remote cancer must NOT set active_cancer!
    const pRem = parseClinicalNarrative("Mujer de 62 años con cáncer de mama en remisión completa hace 8 años.", DEFAULT_CUBE_V2, { narrativeIndex: ni });
    assert.equal(pRem.patient_modifiers.active_cancer, undefined);

    // 4. Full zero-lookbehind audit across all new v10.3 browser modules
    for (const relPath of [
      "packages/core/src/external_rx_lexicon.ts",
      "packages/core/src/semiology_pulls.ts",
      "apps/pascal-clinico/app.js",
      "apps/pascal-clinico/sw.js",
    ]) {
      const src = fs.readFileSync(path.join(ROOT, relPath), "utf-8");
      const cleaned = src.replace(/lbRe\s*=\s*\/[^/]+\//g, "");
      assert.ok(!/\(\?<[=!]/.test(cleaned), `Forbidden ES2018 lookbehind in ${relPath}`);
    }
  });
});
