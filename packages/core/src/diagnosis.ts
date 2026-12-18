/**
 * PASCAL-Dx v2.0.0 — Unified Statistical Clinical Engine
 *   - Capa 1: H-CCLR v2.0 (SSLR + Subsumption + Spectrum Overrides + SKJ + Kish L_p + L2/L1)
 *   - Capa 2: 4-Action CLU Decision Theorem unified with @pascal-rx/core v2.1 (J_Pascal + Minimax Regret)
 *   - Capa 3: Blackwell Credal EVSI / ENBS (1-step exact multi-stratum + 2-step Bellman) for Signs & Tests
 *   - Capa 4: Multi-Hypothesis Differential Syndrome Engine (Joint ENBS across all candidate diagnoses)
 *
 * Strictly 1:1 with scripts/verify_cube_v2.py (< 1e-9 parity + exact SHA-256).
 */

import {
  AXIS_CORRELATION_MAP,
  BASE_PROCEDURAL_CLU,
  CUBE_VERSION,
  ENGINE_VERSION,
  GRADE_CAT_WEIGHT,
  GRADE_EPIST_ETA,
  KAPPA_LAMBDA_CLU,
  LOG_ODDS_CLAMP,
  PASCAL_BADGE_MAP,
  PASCAL_RX_CONTRACT_VERSION,
  SCHEMA_VERSION,
  SKJ_BETA_GOLD,
  SKJ_BETA_SEMIOLOGY,
  SKJ_BETA_TEST,
  VALID_CARE_SETTINGS,
  VOI_AMBIGUITY_GAP_CLU,
  VOI_REGRET_THRESHOLD_CLU,
} from "./constants.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  ActionEvaluationV2,
  AppliedEvidenceV2,
  AxisCorrelationTier,
  CandidateVoiRecommendation,
  CareSettingDx,
  ClinicalFinding,
  CluCutsSummary,
  CriteriaItemAnswer,
  CutoffPolicySpec,
  DeltaRuleSpec,
  DiagnosticDecisionEnum,
  DiagnosticReasonCodeV2,
  DifferentialEvaluationResponseV2,
  DiseaseCubeV2,
  DiseaseEntry,
  DynamicDeltaObservation,
  EvidenceGrade,
  FindingObservationState,
  HypothesisEvaluationResponseV2,
  HypothesisTestSpec,
  InformantReliability,
  Interval,
  MandatoryStatActionSpec,
  PascalClinicalBadgeV2,
  PatientModifiers,
  SpectrumOverrideSpec,
  TestInvasiveness,
  TestResultInput,
  TestStratumSpec,
} from "./types.ts";

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function round1HalfUp(x: number): number {
  return Math.floor(x * 10.0 + 0.5) / 10.0;
}

function logit(p: number): number {
  const pc = Math.min(1.0 - 1e-12, Math.max(1e-12, p));
  return Math.log(pc / (1.0 - pc));
}

function sigmoid(x: number): number {
  const xc = Math.max(-LOG_ODDS_CLAMP, Math.min(LOG_ODDS_CLAMP, x));
  return 1.0 / (1.0 + Math.exp(-xc));
}

function modifierMatches(modifiers: PatientModifiers, ov: SpectrumOverrideSpec): boolean {
  const val = modifiers[ov.modifier_key];
  if (val === undefined || val === null || val === "unknown") return false;
  return val === ov.modifier_value;
}

export function kishLpExponent(rG: number): number {
  if (rG <= 1e-9) return 1.0;
  const rc = Math.min(0.95, rG);
  return 1.0 / (1.0 - Math.log2(1.0 + rc));
}

export function lpNormAndEulerWeights(vals: readonly number[], pG: number): { norm: number; weights: number[] } {
  if (vals.length === 0) return { norm: 0.0, weights: [] };
  if (vals.length === 1) return { norm: vals[0], weights: [1.0] };
  if (pG <= 1.0 + 1e-9) {
    return { norm: vals.reduce((a, b) => a + b, 0.0), weights: vals.map(() => 1.0) };
  }
  let vMax = 0.0;
  for (const v of vals) if (v > vMax) vMax = v;
  if (vMax <= 1e-15) return { norm: 0.0, weights: vals.map(() => 0.0) };
  let sumPow = 0.0;
  for (const v of vals) sumPow += (v / vMax) ** pG;
  const norm = vMax * sumPow ** (1.0 / pG);
  const weights = vals.map((v) => (v / norm) ** (pG - 1.0));
  return { norm, weights };
}

function kishMarginalLogLr(currMag: number, candMag: number, pG: number): number {
  if (candMag <= 1e-15) return 0.0;
  if (currMag <= 1e-15 || pG <= 1.0 + 1e-9) return candMag;
  const vMax = Math.max(currMag, candMag);
  const combined = vMax * ((currMag / vMax) ** pG + (candMag / vMax) ** pG) ** (1.0 / pG);
  return Math.max(0.0, combined - currMag);
}

function resolvePrior(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  modifiers: PatientModifiers,
  pretestOverride?: Interval | null,
): { pretest: Interval; overrides: string[] } {
  const overrides: string[] = [];
  if (pretestOverride != null) {
    if (!(pretestOverride.low > 0 && pretestOverride.low <= pretestOverride.high && pretestOverride.high < 1)) {
      throw new Error("pretestOverride must satisfy 0 < low <= high < 1");
    }
    return { pretest: { low: Number(pretestOverride.low), high: Number(pretestOverride.high) }, overrides };
  }
  for (const ov of disease.prior_spectrum_overrides ?? []) {
    if (modifierMatches(modifiers, ov) && ov.override_prior) {
      overrides.push(`prior:${ov.modifier_key}=${String(ov.modifier_value)}`);
      return { pretest: { low: Number(ov.override_prior.low), high: Number(ov.override_prior.high) }, overrides };
    }
  }
  const iv = disease.pretest_priors_by_setting?.[setting];
  if (!iv) throw new Error(`Disease '${disease.id}' has no prior for setting '${setting}'`);
  return { pretest: { low: Number(iv.low), high: Number(iv.high) }, overrides };
}

function resolveCutoffPolicyStratum(
  policy: CutoffPolicySpec,
  strata: readonly TestStratumSpec[],
  valNum: number,
  setting?: CareSettingDx,
  ageYears?: number | null,
): TestStratumSpec | undefined {
  if (policy.kind === "setting_age_strata") {
    const roMap = policy.rule_out_by_setting ?? {};
    const defaultRo = Number(roMap.emergency ?? 300.0);
    const ruleOut = setting && roMap[setting] !== undefined ? Number(roMap[setting]) : defaultRo;
    let ageCut = Number(policy.default_age_cutoff ?? 900.0);
    if (ageYears !== undefined && ageYears !== null) {
      for (const band of policy.age_bands ?? []) {
        if (band.max_age_exclusive === null || band.max_age_exclusive === undefined || ageYears < band.max_age_exclusive) {
          ageCut = Number(band.cutoff);
          break;
        }
      }
    }
    const highCut = Number(policy.high_cutoff ?? 5000.0);
    const sids = policy.stratum_ids;
    const sidTarget =
      valNum < ruleOut
        ? sids.below_rule_out
        : valNum < ageCut
          ? sids.gray_zone
          : valNum < highCut
            ? sids.above_age_cutoff
            : sids.very_high;
    return strata.find((s) => s.stratum_id === sidTarget) ?? strata[strata.length - 1];
  }
  if (policy.kind === "age_linear_floor") {
    const floor = Number(policy.floor);
    const slope = Number(policy.slope_per_year);
    const minAge = Number(policy.min_age_for_linear ?? 50.0);
    const effCut = ageYears !== undefined && ageYears !== null && ageYears >= minAge ? Math.max(floor, ageYears * slope) : floor;
    const highCut = policy.high_cutoff;
    const sids = policy.stratum_ids;
    const sidTarget =
      valNum < effCut
        ? sids.below_cutoff
        : highCut !== undefined && highCut !== null && valNum >= highCut
          ? (sids.very_high ?? sids.above_cutoff)
          : sids.above_cutoff;
    return strata.find((s) => s.stratum_id === sidTarget) ?? strata[strata.length - 1];
  }
  return undefined;
}

function matchDeltaRule(rule: DeltaRuleSpec, t0: number, t1: number | null, absDelta: number | null): boolean {
  if (rule.require_t1 && t1 === null) return false;
  if (rule.lt_t0 !== undefined && !(t0 < rule.lt_t0)) return false;
  if (rule.max_t0 !== undefined && !(t0 <= rule.max_t0)) return false;
  if (rule.min_t0 !== undefined && !(t0 >= rule.min_t0)) return false;
  if (rule.gt_t0 !== undefined && !(t0 > rule.gt_t0)) return false;
  if (rule.lt_abs_delta !== undefined && (absDelta === null || !(absDelta < rule.lt_abs_delta))) return false;
  if (rule.max_abs_delta !== undefined && (absDelta === null || !(absDelta <= rule.max_abs_delta))) return false;
  if (rule.min_abs_delta !== undefined && (absDelta === null || !(absDelta >= rule.min_abs_delta))) return false;
  if (rule.gt_abs_delta !== undefined && (absDelta === null || !(absDelta > rule.gt_abs_delta))) return false;
  return true;
}

export function resolveTestObservation(
  test: HypothesisTestSpec,
  rawVal: TestResultInput | null | undefined,
  modifiers: PatientModifiers,
  setting?: CareSettingDx,
  ageYears?: number | null,
): { lrIv: Interval | null; eSpec: number; stateLabel: string; overrides: string[] } {
  const overrides: string[] = [];
  if (rawVal === "not_done" || rawVal === "unknown" || rawVal === null || rawVal === undefined) {
    return { lrIv: null, eSpec: 0.0, stateLabel: String(rawVal ?? "not_done"), overrides };
  }

  const mode = test.result_mode ?? "binary";
  let lrIv: Interval;
  let stateLabel = String(rawVal);
  let matchedStratum: TestStratumSpec | undefined;
  let isNegBranch = false;

  if (
    (mode === "ordinal_strata" || mode === "continuous_cutoffs" || mode === "dynamic_delta") &&
    test.strata &&
    test.strata.length > 0
  ) {
    const strata = test.strata;
    if (mode === "dynamic_delta" && typeof rawVal === "object" && rawVal !== null) {
      const obs = rawVal as DynamicDeltaObservation;
      if (obs.t0 === undefined || obs.t0 === null) {
        return { lrIv: null, eSpec: 0.0, stateLabel: "indeterminate", overrides };
      }
      const t0 = Number(obs.t0);
      const t1 = obs.t1 !== undefined && obs.t1 !== null ? Number(obs.t1) : null;
      const absDelta = t1 !== null ? Math.abs(t1 - t0) : null;
      const matchedRule = (test.delta_rules ?? []).find((r) => matchDeltaRule(r, t0, t1, absDelta));
      if (!matchedRule) {
        return { lrIv: null, eSpec: 0.0, stateLabel: "indeterminate", overrides };
      }
      matchedStratum = strata.find((s) => s.stratum_id === matchedRule.stratum_id);
      if (!matchedStratum) throw new Error(`Unknown delta stratum '${matchedRule.stratum_id}' for test '${test.id}'`);
      const t1Str = t1 !== null ? `,t1=${obs.t1}` : "";
      stateLabel = `${matchedStratum.stratum_id}(t0=${obs.t0}${t1Str})`;
    } else if (typeof rawVal === "number") {
      if (test.cutoff_policy) {
        matchedStratum = resolveCutoffPolicyStratum(test.cutoff_policy, strata, rawVal, setting, ageYears);
      }
      if (!matchedStratum) {
        for (let idx = 0; idx < strata.length; idx++) {
          const st = strata[idx];
          const inLo = st.numeric_min === undefined || st.numeric_min === null || rawVal >= st.numeric_min;
          const inHi =
            st.numeric_max === undefined ||
            st.numeric_max === null ||
            rawVal < st.numeric_max ||
            (idx === strata.length - 1 && rawVal <= st.numeric_max);
          if (inLo && inHi) {
            matchedStratum = st;
            break;
          }
        }
        if (!matchedStratum) {
          const lastMin = strata[strata.length - 1].numeric_min ?? 0;
          matchedStratum = rawVal >= lastMin ? strata[strata.length - 1] : strata[0];
        }
      }
      stateLabel = `${matchedStratum.stratum_id}(${rawVal})`;
    } else if (rawVal === "indeterminate") {
      return { lrIv: null, eSpec: 0.0, stateLabel: "indeterminate", overrides };
    } else if (rawVal === "positive") {
      matchedStratum = strata.find((s) => s.stratum_id === test.default_positive_stratum) ?? strata[strata.length - 1];
      stateLabel = matchedStratum.stratum_id;
    } else if (rawVal === "negative") {
      matchedStratum = strata.find((s) => s.stratum_id === test.default_negative_stratum) ?? strata[0];
      stateLabel = matchedStratum.stratum_id;
    } else {
      matchedStratum = strata.find((s) => s.stratum_id === rawVal);
      if (!matchedStratum) throw new Error(`Unknown stratum '${String(rawVal)}' for test '${test.id}'`);
      stateLabel = matchedStratum.stratum_id;
    }
    lrIv = { low: Number(matchedStratum.sslr.low), high: Number(matchedStratum.sslr.high) };
    isNegBranch = lrIv.high < 1.0;
  } else {
    if (rawVal === "indeterminate") {
      return { lrIv: null, eSpec: 0.0, stateLabel: "indeterminate", overrides };
    }
    if (rawVal === "positive") {
      lrIv = { low: Number(test.lr_pos.low), high: Number(test.lr_pos.high) };
      isNegBranch = false;
    } else if (rawVal === "negative") {
      lrIv = { low: Number(test.lr_neg.low), high: Number(test.lr_neg.high) };
      isNegBranch = true;
    } else {
      throw new Error(`Invalid binary test value '${String(rawVal)}' for '${test.id}'`);
    }
  }

  let eSpec = 0.0;
  const ovList: SpectrumOverrideSpec[] = [
    ...(matchedStratum?.spectrum_overrides ?? []),
    ...(test.spectrum_overrides ?? []),
  ];
  for (const ov of ovList) {
    if (!modifierMatches(modifiers, ov)) continue;
    if (isNegBranch && ov.override_lr_neg) {
      lrIv = { low: Number(ov.override_lr_neg.low), high: Number(ov.override_lr_neg.high) };
      overrides.push(`test:${test.id}:${ov.modifier_key}=${String(ov.modifier_value)}`);
    } else if (!isNegBranch && ov.override_lr_pos) {
      lrIv = { low: Number(ov.override_lr_pos.low), high: Number(ov.override_lr_pos.high) };
      overrides.push(`test:${test.id}:${ov.modifier_key}=${String(ov.modifier_value)}`);
    } else if (ov.kappa_reliability !== undefined || ov.epistemic_margin !== undefined) {
      const kappa = ov.kappa_reliability ?? 1.0;
      const mu = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high)) * kappa;
      const s = 0.5 * (Math.log(lrIv.high) - Math.log(lrIv.low)) * kappa;
      lrIv = { low: Math.exp(mu - s), high: Math.exp(mu + s) };
      eSpec += ov.epistemic_margin ?? 0.0;
      overrides.push(`test:${test.id}:${ov.modifier_key}=${String(ov.modifier_value)}`);
    }
  }

  return { lrIv, eSpec, stateLabel, overrides };
}

export interface HcclrResult {
  readonly pretest_probability: Interval;
  readonly posterior_probability: Interval;
  readonly posterior_mid: number;
  readonly effective_bayes_factor: number;
  readonly l_mid: number;
  readonly h_total: number;
  readonly applied_evidence: readonly AppliedEvidenceV2[];
  readonly subsumed_evidence: readonly { readonly id: string; readonly source_kind: string; readonly subsumed_by: string }[];
  readonly ignored: readonly string[];
  readonly active_red_flags: readonly string[];
  readonly applied_spectrum_overrides: readonly string[];
  readonly axis_state: ReadonlyMap<string, readonly [number, number, number]>;
}

export interface ExtraEvidenceItem {
  readonly id: string;
  readonly source_kind?: "finding" | "test";
  readonly state: string;
  readonly axis?: string;
  readonly r_g?: number;
  readonly lr_used: Interval;
  readonly beta?: number;
  readonly eta?: number;
  readonly e_spec?: number;
}

export interface RunHcclrExtraOptions {
  readonly ageYears?: number | null;
  readonly informantReliability?: InformantReliability;
  readonly extraEvidenceItems?: readonly ExtraEvidenceItem[];
}

export function runHcclr(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  testResults: Readonly<Record<string, TestResultInput>>,
  findingResults?: Readonly<Record<string, FindingObservationState>>,
  patientModifiers?: PatientModifiers,
  pretestOverride?: Interval | null,
  extraOpts?: RunHcclrExtraOptions,
): HcclrResult {
  if (!VALID_CARE_SETTINGS.has(setting)) throw new Error(`Invalid setting '${setting}'`);

  const modifiers: PatientModifiers = { ...(patientModifiers ?? {}) };
  const ageYears = extraOpts?.ageYears ?? null;
  const informantReliability: InformantReliability = extraOpts?.informantReliability ?? "unknown";
  const { pretest, overrides: appliedOverrides } = resolvePrior(disease, setting, modifiers, pretestOverride);
  const l0Mid = 0.5 * (logit(pretest.low) + logit(pretest.high));
  const h0Stat = 0.5 * (logit(pretest.high) - logit(pretest.low));
  const h0Epist = 0.0;

  const findingsById = new Map((disease.signs_and_symptoms ?? []).map((f) => [f.id, f]));
  const testsById = new Map((disease.hypothesis_validation_tests ?? []).map((t) => [t.id, t]));

  const resolvedTests = new Map<string, { lrIv: Interval; eSpec: number; stateLabel: string; overrides: string[] }>();
  const ignored: string[] = [];

  for (const tid of Object.keys(testResults).sort(cmpAscii)) {
    const t = testsById.get(tid);
    if (!t) throw new Error(`Unknown test_id '${tid}' for '${disease.id}'`);
    const obs = resolveTestObservation(t, testResults[tid], modifiers, setting, ageYears);
    if (!obs.lrIv) {
      ignored.push(`test:${tid}:${obs.stateLabel}`);
      continue;
    }
    if (Math.abs(obs.lrIv.low - 1.0) < 1e-9 && Math.abs(obs.lrIv.high - 1.0) < 1e-9) {
      ignored.push(`test:${tid}:neutral_lr`);
      continue;
    }
    resolvedTests.set(tid, { lrIv: obs.lrIv, eSpec: obs.eSpec, stateLabel: obs.stateLabel, overrides: obs.overrides });
  }

  const subsumedBy = new Map<string, string>();
  for (const tid of Array.from(resolvedTests.keys()).sort(cmpAscii)) {
    const t = testsById.get(tid)!;
    const lrIv = resolvedTests.get(tid)!.lrIv;
    const muT = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high));
    for (const childId of t.subsumes_ids ?? []) {
      if (!subsumedBy.has(childId)) subsumedBy.set(childId, tid);
    }
    if (muT > 0.0) {
      for (const infId of t.superior_modality_supersedes ?? []) {
        const infObs = resolvedTests.get(infId);
        if (infObs) {
          const infMu = 0.5 * (Math.log(infObs.lrIv.low) + Math.log(infObs.lrIv.high));
          if (infMu < 0.0) subsumedBy.set(infId, tid);
        }
      }
    }
  }

  interface RawAxisItem {
    source_kind: "finding" | "test";
    id: string;
    state: string;
    axis: string;
    r_g: number;
    mu_tilde: number;
    s_prime: number;
    eta: number;
    e_spec: number;
    lr_used: Interval;
    beta: number;
  }

  const activeRedFlags: string[] = [];
  const rawItems: RawAxisItem[] = [];
  const subsumedLog: Array<{ id: string; source_kind: string; subsumed_by: string }> = [];

  if (findingResults) {
    for (const fid of Object.keys(findingResults).sort(cmpAscii)) {
      const f = findingsById.get(fid);
      if (!f) throw new Error(`Unknown finding_id '${fid}' for '${disease.id}'`);
      const st = findingResults[fid];
      if (st === "unknown") {
        ignored.push(`finding:${fid}:unknown`);
        continue;
      }
      if (st !== "present" && st !== "absent") {
        throw new Error(`Invalid finding state '${st}' for '${fid}'`);
      }
      if (st === "present" && f.is_red_flag) activeRedFlags.push(fid);
      const subParent = subsumedBy.get(fid);
      if (subParent) {
        subsumedLog.push({ id: fid, source_kind: "finding", subsumed_by: subParent });
        continue;
      }
      const lrRaw = st === "present" ? f.lr_pos : f.lr_neg;
      if (!lrRaw) {
        ignored.push(`finding:${fid}:no_lr`);
        continue;
      }
      let lrIv: Interval = { low: Number(lrRaw.low), high: Number(lrRaw.high) };
      let eSpec = 0.0;
      for (const ov of f.spectrum_overrides ?? []) {
        if (!modifierMatches(modifiers, ov)) continue;
        if (st === "absent" && ov.override_lr_neg) {
          lrIv = { low: Number(ov.override_lr_neg.low), high: Number(ov.override_lr_neg.high) };
          appliedOverrides.push(`finding:${fid}:${ov.modifier_key}=${String(ov.modifier_value)}`);
        } else if (st === "present" && ov.override_lr_pos) {
          lrIv = { low: Number(ov.override_lr_pos.low), high: Number(ov.override_lr_pos.high) };
          appliedOverrides.push(`finding:${fid}:${ov.modifier_key}=${String(ov.modifier_value)}`);
        } else if (ov.kappa_reliability !== undefined || ov.epistemic_margin !== undefined) {
          const kappa = ov.kappa_reliability ?? 1.0;
          const muO = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high)) * kappa;
          const sO = 0.5 * (Math.log(lrIv.high) - Math.log(lrIv.low)) * kappa;
          lrIv = { low: Math.exp(muO - sO), high: Math.exp(muO + sO) };
          eSpec += ov.epistemic_margin ?? 0.0;
          appliedOverrides.push(`finding:${fid}:${ov.modifier_key}=${String(ov.modifier_value)}`);
        }
      }

      if (informantReliability === "limited_altered_sensorium" && f.kind === "symptom" && st === "absent") {
        const kappaInf = 0.45;
        const muI = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high)) * kappaInf;
        const sI = 0.5 * (Math.log(lrIv.high) - Math.log(lrIv.low)) * kappaInf;
        lrIv = { low: Math.exp(muI - sI), high: Math.exp(muI + sI) };
        eSpec += 0.20;
        appliedOverrides.push(`finding:${fid}:informant_reliability=limited_altered_sensorium`);
      }

      const mu = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high));
      const s = 0.5 * (Math.log(lrIv.high) - Math.log(lrIv.low));
      const beta = SKJ_BETA_SEMIOLOGY;
      const grade: EvidenceGrade = f.evidence_grade ?? "B";
      const origin = f.evidence_origin ?? "cohort_study_dta";
      let eta = GRADE_EPIST_ETA[grade];
      if (origin === "expert_calibrated") eta = Math.max(eta, GRADE_EPIST_ETA.C);
      const tier: AxisCorrelationTier = f.axis_correlation_tier ?? "same_pathophysiology";
      rawItems.push({
        source_kind: "finding",
        id: fid,
        state: st,
        axis: f.independence_group ?? "semiology",
        r_g: AXIS_CORRELATION_MAP[tier] ?? 0.55,
        mu_tilde: beta * mu,
        s_prime: beta * s,
        eta,
        e_spec: eSpec,
        lr_used: lrIv,
        beta,
      });
    }
  }

  for (const tid of Array.from(resolvedTests.keys()).sort(cmpAscii)) {
    const subParent = subsumedBy.get(tid);
    if (subParent) {
      subsumedLog.push({ id: tid, source_kind: "test", subsumed_by: subParent });
      continue;
    }
    const t = testsById.get(tid)!;
    const obs = resolvedTests.get(tid)!;
    appliedOverrides.push(...obs.overrides);
    const mu = 0.5 * (Math.log(obs.lrIv.low) + Math.log(obs.lrIv.high));
    const s = 0.5 * (Math.log(obs.lrIv.high) - Math.log(obs.lrIv.low));
    const beta = t.is_gold_standard ? SKJ_BETA_GOLD : SKJ_BETA_TEST;
    const grade: EvidenceGrade = t.evidence_grade ?? "B";
    const origin = t.evidence_origin ?? "cohort_study_dta";
    let eta = GRADE_EPIST_ETA[grade];
    if (origin === "expert_calibrated") eta = Math.max(eta, GRADE_EPIST_ETA.C);
    const tier: AxisCorrelationTier = t.axis_correlation_tier ?? "same_pathophysiology";
    rawItems.push({
      source_kind: "test",
      id: tid,
      state: obs.stateLabel,
      axis: t.independence_group ?? tid,
      r_g: AXIS_CORRELATION_MAP[tier] ?? 0.55,
      mu_tilde: beta * mu,
      s_prime: beta * s,
      eta,
      e_spec: obs.eSpec,
      lr_used: obs.lrIv,
      beta,
    });
  }

  for (const exItem of extraOpts?.extraEvidenceItems ?? []) {
    const lrIv: Interval = { low: Number(exItem.lr_used.low), high: Number(exItem.lr_used.high) };
    const mu = 0.5 * (Math.log(lrIv.low) + Math.log(lrIv.high));
    const s = 0.5 * (Math.log(lrIv.high) - Math.log(lrIv.low));
    const beta = Number(exItem.beta ?? SKJ_BETA_SEMIOLOGY);
    const eta = Number(exItem.eta ?? GRADE_EPIST_ETA.B);
    rawItems.push({
      source_kind: exItem.source_kind ?? "finding",
      id: exItem.id,
      state: exItem.state,
      axis: exItem.axis ?? "temporal_course",
      r_g: Number(exItem.r_g ?? 0.0),
      mu_tilde: beta * mu,
      s_prime: beta * s,
      eta,
      e_spec: Number(exItem.e_spec ?? 0.0),
      lr_used: lrIv,
      beta,
    });
  }

  const byAxis = new Map<string, RawAxisItem[]>();
  for (const it of rawItems) {
    const arr = byAxis.get(it.axis);
    if (arr) arr.push(it);
    else byAxis.set(it.axis, [it]);
  }

  let deltaLMid = 0.0;
  let sumSgSq = 0.0;
  let sumEpist = 0.0;
  const appliedEvidence: AppliedEvidenceV2[] = [];
  const axisState = new Map<string, readonly [number, number, number]>();

  for (const axis of Array.from(byAxis.keys()).sort(cmpAscii)) {
    const gItems = byAxis.get(axis)!.slice().sort((a, b) => {
      const sk = cmpAscii(a.source_kind, b.source_kind);
      return sk !== 0 ? sk : cmpAscii(a.id, b.id);
    });
    const rG = Math.max(...gItems.map((it) => it.r_g));
    const pG = kishLpExponent(rG);

    const posIdx: number[] = [];
    const negIdx: number[] = [];
    for (let i = 0; i < gItems.length; i++) {
      if (gItems[i].mu_tilde > 0.0) posIdx.push(i);
      else if (gItems[i].mu_tilde < 0.0) negIdx.push(i);
    }

    const posRes = lpNormAndEulerWeights(posIdx.map((i) => gItems[i].mu_tilde), pG);
    const negRes = lpNormAndEulerWeights(negIdx.map((i) => Math.abs(gItems[i].mu_tilde)), pG);
    axisState.set(axis, [posRes.norm, negRes.norm, rG]);

    const wEffs = gItems.map(() => 1.0);
    posIdx.forEach((idx, k) => {
      wEffs[idx] = posRes.weights[k];
    });
    negIdx.forEach((idx, k) => {
      wEffs[idx] = negRes.weights[k];
    });

    const mG = posRes.norm - negRes.norm;
    const eConfG = rG * Math.min(posRes.norm, negRes.norm);

    const ws = gItems.map((it, i) => wEffs[i] * it.s_prime);
    let varG = ws.reduce((acc, x) => acc + x * x, 0.0);
    for (let i = 0; i < ws.length; i++) {
      for (let j = 0; j < ws.length; j++) {
        if (i !== j) varG += rG * ws[i] * ws[j];
      }
    }
    sumSgSq += Math.max(0.0, varG);

    let eGradeG = 0.0;
    let eSpecG = 0.0;
    for (let i = 0; i < gItems.length; i++) {
      eGradeG += gItems[i].eta * wEffs[i] * Math.abs(gItems[i].mu_tilde);
      eSpecG += wEffs[i] * gItems[i].e_spec;
    }
    sumEpist += eConfG + eGradeG + eSpecG;
    deltaLMid += mG;

    for (let i = 0; i < gItems.length; i++) {
      appliedEvidence.push({
        source_kind: gItems[i].source_kind,
        id: gItems[i].id,
        state: gItems[i].state,
        independence_group: axis,
        r_g: rG,
        beta_skj: gItems[i].beta,
        weight_euler: wEffs[i],
        lr_used: gItems[i].lr_used,
      });
    }
  }

  const lMid = l0Mid + deltaLMid;
  const hTotal = Math.sqrt(h0Stat * h0Stat + sumSgSq) + h0Epist + sumEpist;
  const postLo = sigmoid(lMid - hTotal);
  const postHi = sigmoid(lMid + hTotal);
  const postMid = sigmoid(lMid);
  const effBf = Math.exp(Math.max(-LOG_ODDS_CLAMP, Math.min(LOG_ODDS_CLAMP, deltaLMid)));

  return {
    pretest_probability: pretest,
    posterior_probability: { low: postLo, high: postHi },
    posterior_mid: postMid,
    effective_bayes_factor: effBf,
    l_mid: lMid,
    h_total: hTotal,
    applied_evidence: appliedEvidence,
    subsumed_evidence: subsumedLog,
    ignored: ignored.slice().sort(cmpAscii),
    active_red_flags: Array.from(new Set(activeRedFlags)).sort(cmpAscii),
    applied_spectrum_overrides: Array.from(new Set(appliedOverrides)).sort(cmpAscii),
    axis_state: axisState,
  };
}

function invertLrToSeSp(lrPos: number, lrNeg: number): readonly [number, number] | null {
  if (!(lrPos > 1.0 + 1e-9 && lrNeg < 1.0 - 1e-9)) return null;
  const denom = lrPos - lrNeg;
  const sp = (lrPos - 1.0) / denom;
  const se = (lrPos * (1.0 - lrNeg)) / denom;
  return [se, sp];
}

interface ExtractedChannels {
  stPess: Array<readonly [number, number]>;
  stOpt: Array<readonly [number, number]>;
  seP: number;
  spP: number;
  seO: number;
  spO: number;
}

function extractTestChannels(
  item: ClinicalFinding | HypothesisTestSpec,
  sourceKind: "finding" | "test",
  axisState: ReadonlyMap<string, readonly [number, number, number]>,
  modifiers: PatientModifiers,
): ExtractedChannels | null {
  const isTest = sourceKind === "test";
  const tItem = isTest ? (item as HypothesisTestSpec) : null;
  const beta = isTest ? (tItem!.is_gold_standard ? SKJ_BETA_GOLD : SKJ_BETA_TEST) : SKJ_BETA_SEMIOLOGY;
  const axis = item.independence_group ?? (isTest ? item.id : "semiology");
  const tier: AxisCorrelationTier = item.axis_correlation_tier ?? "same_pathophysiology";
  const rItem = AXIS_CORRELATION_MAP[tier] ?? 0.55;
  const prev = axisState.get(axis);
  const mPosCurr = prev ? prev[0] : 0.0;
  const mNegCurr = prev ? prev[1] : 0.0;
  const rG = prev ? Math.max(rItem, prev[2]) : rItem;
  const pG = kishLpExponent(rG);

  if (
    isTest &&
    (tItem!.result_mode === "ordinal_strata" ||
      tItem!.result_mode === "continuous_cutoffs" ||
      tItem!.result_mode === "dynamic_delta") &&
    tItem!.strata &&
    tItem!.strata.length > 0
  ) {
    const rawPess: Array<[number, number]> = [];
    const rawOpt: Array<[number, number]> = [];
    for (const st of tItem!.strata) {
      const p1 = Number(st.p_given_disease);
      const p0 = Number(st.p_given_no_disease);
      let lo = Number(st.sslr.low);
      let hi = Number(st.sslr.high);
      const rNom = p1 / Math.max(1e-9, p0);
      const isNegSt = hi < 1.0 || rNom < 1.0;
      const ovList: SpectrumOverrideSpec[] = [
        ...(st.spectrum_overrides ?? []),
        ...(tItem!.spectrum_overrides ?? []),
      ];
      for (const ov of ovList) {
        if (!modifierMatches(modifiers, ov)) continue;
        if (isNegSt && ov.override_lr_neg) {
          lo = Number(ov.override_lr_neg.low);
          hi = Number(ov.override_lr_neg.high);
        } else if (!isNegSt && ov.override_lr_pos) {
          lo = Number(ov.override_lr_pos.low);
          hi = Number(ov.override_lr_pos.high);
        } else if (ov.kappa_reliability !== undefined) {
          const kp = Number(ov.kappa_reliability);
          const muS = 0.5 * (Math.log(lo) + Math.log(hi)) * kp;
          const sdS = 0.5 * (Math.log(hi) - Math.log(lo)) * kp;
          lo = Math.exp(muS - sdS);
          hi = Math.exp(muS + sdS);
        }
      }
      let rPess: number;
      let rOpt: number;
      if (rNom >= 1.0) {
        const dP = kishMarginalLogLr(mPosCurr, beta * Math.max(0.0, Math.log(lo)), pG);
        const dO = kishMarginalLogLr(mPosCurr, beta * Math.max(0.0, Math.log(hi)), pG);
        rPess = Math.exp(dP);
        rOpt = Math.exp(dO);
      } else {
        const dP = kishMarginalLogLr(mNegCurr, beta * Math.max(0.0, -Math.log(hi)), pG);
        const dO = kishMarginalLogLr(mNegCurr, beta * Math.max(0.0, -Math.log(lo)), pG);
        rPess = Math.exp(-dP);
        rOpt = Math.exp(-dO);
      }
      rawPess.push([p0 * rPess, p0]);
      rawOpt.push([p0 * rOpt, p0]);
    }
    const s1P = rawPess.reduce((acc, x) => acc + x[0], 0.0);
    const s1O = rawOpt.reduce((acc, x) => acc + x[0], 0.0);
    if (s1P <= 1e-12 || s1O <= 1e-12) return null;
    const stPess = rawPess.map(([a, b]) => [a / s1P, b] as const);
    const stOpt = rawOpt.map(([a, b]) => [a / s1O, b] as const);
    const seP = stPess.reduce((acc, [a, b]) => acc + (a >= b ? a : 0), 0.0);
    const spP = stPess.reduce((acc, [a, b]) => acc + (a < b ? b : 0), 0.0);
    const seO = stOpt.reduce((acc, [a, b]) => acc + (a >= b ? a : 0), 0.0);
    const spO = stOpt.reduce((acc, [a, b]) => acc + (a < b ? b : 0), 0.0);
    if (seP + spP <= 1.0 + 1e-6) return null;
    return { stPess, stOpt, seP, spP, seO, spO };
  }

  if (!item.lr_pos || !item.lr_neg) return null;
  let lrPLo = Number(item.lr_pos.low);
  let lrPHi = Number(item.lr_pos.high);
  let lrNLo = Number(item.lr_neg.low);
  let lrNHi = Number(item.lr_neg.high);
  for (const ov of item.spectrum_overrides ?? []) {
    if (!modifierMatches(modifiers, ov)) continue;
    if (ov.override_lr_neg) {
      lrNLo = Number(ov.override_lr_neg.low);
      lrNHi = Number(ov.override_lr_neg.high);
    }
    if (ov.override_lr_pos) {
      lrPLo = Number(ov.override_lr_pos.low);
      lrPHi = Number(ov.override_lr_pos.high);
    }
    if (ov.kappa_reliability !== undefined) {
      const kp = Number(ov.kappa_reliability);
      const mp = 0.5 * (Math.log(lrPLo) + Math.log(lrPHi)) * kp;
      const spL = 0.5 * (Math.log(lrPHi) - Math.log(lrPLo)) * kp;
      const mn = 0.5 * (Math.log(lrNLo) + Math.log(lrNHi)) * kp;
      const snL = 0.5 * (Math.log(lrNHi) - Math.log(lrNLo)) * kp;
      lrPLo = Math.exp(mp - spL);
      lrPHi = Math.exp(mp + spL);
      lrNLo = Math.exp(mn - snL);
      lrNHi = Math.exp(mn + snL);
    }
  }

  if (lrPHi < 1.0 && lrNLo > 1.0) {
    const [oPLo, oPHi] = [lrPLo, lrPHi];
    lrPLo = lrNLo;
    lrPHi = lrNHi;
    lrNLo = oPLo;
    lrNHi = oPHi;
  }

  const rPPess = Math.exp(kishMarginalLogLr(mPosCurr, beta * Math.max(0.0, Math.log(lrPLo)), pG));
  const rPOpt = Math.exp(kishMarginalLogLr(mPosCurr, beta * Math.max(0.0, Math.log(lrPHi)), pG));
  const rNPess = Math.exp(-kishMarginalLogLr(mNegCurr, beta * Math.max(0.0, -Math.log(lrNHi)), pG));
  const rNOpt = Math.exp(-kishMarginalLogLr(mNegCurr, beta * Math.max(0.0, -Math.log(lrNLo)), pG));

  let chP = invertLrToSeSp(rPPess, rNPess);
  let chO = invertLrToSeSp(rPOpt, rNOpt);
  if (!chP && !chO) return null;
  if (!chP) chP = chO!;
  if (!chO) chO = chP;
  const [seP, spP] = chP;
  const [seO, spO] = chO;
  return {
    stPess: [[seP, 1.0 - spP], [1.0 - seP, spP]],
    stOpt: [[seO, 1.0 - spO], [1.0 - seO, spO]],
    seP,
    spP,
    seO,
    spO,
  };
}

function evsiMultistratumPoint(
  p: number,
  strata: readonly (readonly [number, number])[],
  lFn: number,
  lFp: number,
): number {
  const rNoTest = Math.min(p * lFn, (1.0 - p) * lFp);
  let rWithTest = 0.0;
  for (const [p1, p0] of strata) {
    rWithTest += Math.min(p * p1 * lFn, (1.0 - p) * p0 * lFp);
  }
  const diff = rNoTest - rWithTest;
  return diff <= 1e-12 ? 0.0 : diff;
}

function evsiMultistratumCredalIntegral(
  pLo: number,
  pHi: number,
  strata: readonly (readonly [number, number])[],
  lFn: number,
  lFp: number,
): number {
  if (pHi - pLo < 1e-12) return evsiMultistratumPoint(pLo, strata, lFn, lFp);
  const bps: number[] = [pLo, pHi];
  const pStar = lFp / (lFn + lFp);
  if (pLo < pStar && pStar < pHi) bps.push(pStar);
  for (const [p1, p0] of strata) {
    const denom = p1 * lFn + p0 * lFp;
    if (denom > 1e-15) {
      const pj = (p0 * lFp) / denom;
      if (pLo < pj && pj < pHi) bps.push(pj);
    }
  }
  bps.sort((a, b) => a - b);
  let area = 0.0;
  for (let i = 0; i < bps.length - 1; i++) {
    const a = bps[i];
    const b = bps[i + 1];
    if (b - a <= 1e-15) continue;
    area += 0.5 * (b - a) * (evsiMultistratumPoint(a, strata, lFn, lFp) + evsiMultistratumPoint(b, strata, lFn, lFp));
  }
  return area / (pHi - pLo);
}

interface StakesResolved {
  l_fn: number;
  l_fp_full: number;
  l_fp_emp: number;
  p_star: number;
  delay_rate_per_hour: number;
  fn_k: number;
  fp_k: number;
  gamma_stop: number;
  horizon_hours: number;
  has_acute_instability: boolean;
}

function resolveLossStakes(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  activeRedFlags: readonly string[],
  rxLineHarmFullClu?: number | null,
  rxLineHarmEmpClu?: number | null,
  abcdeCritical: boolean = false,
): StakesResolved {
  const clp = disease.clinical_loss_profile;
  if (!clp) throw new Error(`Disease '${disease.id}' missing clinical_loss_profile`);

  const lFnVals = Object.values(clp.l_fn_clu_by_setting);
  const lFn = Number(clp.l_fn_clu_by_setting[setting] ?? lFnVals[0]);

  const delayVals = Object.values(clp.delay_rate_per_hour_by_setting);
  let delayRate = Number(clp.delay_rate_per_hour_by_setting[setting] ?? delayVals[0]);
  const acuteSet = new Set(clp.acute_instability_red_flag_ids ?? []);
  const hasAcute =
    activeRedFlags.some((f) => acuteSet.has(f)) ||
    (abcdeCritical && clp.acute_instability_delay_rate_per_hour !== undefined && Number(clp.acute_instability_delay_rate_per_hour) > 0.0);
  if (hasAcute && clp.acute_instability_delay_rate_per_hour !== undefined) {
    delayRate = Math.max(delayRate, Number(clp.acute_instability_delay_rate_per_hour));
  }

  const txFull = rxLineHarmFullClu != null ? Number(rxLineHarmFullClu) : Number(clp.default_tx_harm_full_clu);
  const txEmp = rxLineHarmEmpClu != null ? Number(rxLineHarmEmpClu) : Number(clp.default_tx_harm_emp_clu);
  const lFpFull = Math.max(0.2, txFull + Number(clp.l_anchor_full_clu));
  const lFpEmp = Math.max(0.05, Math.min(lFpFull * 0.85, txEmp + Number(clp.l_anchor_emp_clu)));
  const gammaStop = Number(clp.gamma_stop ?? 1.0);

  const scen =
    (disease.treatment_schemes ?? []).find((s) => s.care_settings.includes(setting)) ??
    disease.treatment_schemes?.[0];
  const horizonHours = scen ? 24.0 * Number(scen.default_horizon_days) : 168.0;

  return {
    l_fn: lFn,
    l_fp_full: lFpFull,
    l_fp_emp: lFpEmp,
    p_star: lFpFull / (lFn + lFpFull),
    delay_rate_per_hour: delayRate,
    fn_k: Number(clp.fn_catastrophic_k ?? 70.0),
    fp_k: Number(clp.fp_catastrophic_k ?? 45.0),
    gamma_stop: gammaStop,
    horizon_hours: horizonHours,
    has_acute_instability: hasAcute,
  };
}

function hurwiczPascal(lLow: number, lHigh: number, kStar: number): { jPascal: number; lambda: number } {
  const delta = Math.max(0.0, lHigh - lLow);
  const lam = 0.5 + 0.45 * Math.min(1.0, kStar / 100.0) * (delta / (delta + KAPPA_LAMBDA_CLU));
  return { jPascal: lLow + lam * delta, lambda: lam };
}

export function compute4ActionCutsNominal(
  se: number,
  sp: number,
  lTest: number,
  tauHours: number,
  stakes: StakesResolved,
): Omit<CluCutsSummary, "anchor_test_id"> {
  const { l_fn: lFn, l_fp_full: lFp, l_fp_emp: lFpEmp, gamma_stop: gamma, p_star: pStar } = stakes;
  const lDelay = lFn * (1.0 - Math.exp(-stakes.delay_rate_per_hour * tauHours));

  const denTw = se * (lFn - lDelay) + (1.0 - sp) * lFp;
  const tTestWait = denTw > 1e-12 ? ((1.0 - sp) * lFp + lTest) / denTw : 1.0;

  const denEmp = se * lDelay + (1.0 - se) * (1.0 - gamma) * lFn + sp * lFpEmp;
  const tEmpRaw = denEmp > 1e-12 ? (sp * lFpEmp) / denEmp : 1.0;

  const denConf = sp * (lFp - lFpEmp) + (1.0 - se) * gamma * lFn;
  const tConfEmp = denConf > 1e-12 ? (sp * (lFp - lFpEmp) - lTest) / denConf : 0.0;

  const denTrw = sp * lFp + (1.0 - se) * lFn + se * lDelay;
  const tTreatWait = denTrw > 1e-12 ? (sp * lFp - lTest) / denTrw : 0.0;

  const denTe = se * lFn + (1.0 - sp) * lFp + sp * lFpEmp;
  const tTestEmp = denTe > 1e-12 ? ((1.0 - sp) * lFp + sp * lFpEmp + lTest) / denTe : 1.0;

  const clamp01 = (x: number) => Math.max(0.0, Math.min(1.0, x));

  if (tTestWait >= tTreatWait && tTestEmp >= tConfEmp) {
    return { regime: "NO_TEST_BINARY_CUT", p_star: pStar, t_test: pStar, t_emp: null, t_conf: pStar, l_delay_clu: lDelay };
  }
  if (tEmpRaw >= tTreatWait) {
    return {
      regime: "NON_TIME_CRITICAL_3_ZONES",
      p_star: pStar,
      t_test: clamp01(tTestWait),
      t_emp: null,
      t_conf: clamp01(tTreatWait),
      l_delay_clu: lDelay,
    };
  }
  if (tEmpRaw <= tTestWait) {
    return {
      regime: "HYPERACUTE_DIRECT_EMPIRIC",
      p_star: pStar,
      t_test: clamp01(tTestEmp),
      t_emp: clamp01(tTestEmp),
      t_conf: clamp01(tConfEmp),
      l_delay_clu: lDelay,
    };
  }
  return {
    regime: "FULL_4_ZONES",
    p_star: pStar,
    t_test: clamp01(tTestWait),
    t_emp: clamp01(tEmpRaw),
    t_conf: clamp01(tConfEmp),
    l_delay_clu: lDelay,
  };
}

interface InternalVoiRec extends CandidateVoiRecommendation {
  enbs_2step_clu: number;
}

function computeCandidateVoi1Step(
  posterior: Interval,
  treatingNow: boolean,
  item: ClinicalFinding | HypothesisTestSpec,
  sourceKind: "finding" | "test",
  axisState: ReadonlyMap<string, readonly [number, number, number]>,
  modifiers: PatientModifiers,
  stakes: StakesResolved,
): InternalVoiRec | null {
  const ch = extractTestChannels(item, sourceKind, axisState, modifiers);
  if (!ch) return null;
  const { stPess, stOpt, seP, spP, seO, spO } = ch;
  const { l_fn: lFn, l_fp_full: lFp } = stakes;

  let vLo = evsiMultistratumCredalIntegral(posterior.low, posterior.high, stPess, lFn, lFp);
  let vHi = evsiMultistratumCredalIntegral(posterior.low, posterior.high, stOpt, lFn, lFp);
  if (vLo > vHi) {
    const tmp = vLo;
    vLo = vHi;
    vHi = tmp;
  }
  const deltaV = Math.max(0.0, vHi - vLo);
  const grade: EvidenceGrade = item.evidence_grade ?? "B";
  const lamT = 0.5 + GRADE_CAT_WEIGHT[grade] * (deltaV / (deltaV + KAPPA_LAMBDA_CLU));
  const evsiPascal = lamT * vLo + (1.0 - lamT) * vHi;

  let tauH: number;
  let cProc: number;
  let invasiveness: TestInvasiveness;
  if (sourceKind === "finding") {
    tauH = 0.02;
    cProc = BASE_PROCEDURAL_CLU.bedside_sign;
    invasiveness = "non_invasive";
  } else {
    const tItem = item as HypothesisTestSpec;
    tauH = Number(tItem.turnaround_hours ?? 1.0);
    invasiveness = tItem.invasiveness ?? "non_invasive";
    cProc = Number(tItem.procedural_harm_clu ?? BASE_PROCEDURAL_CLU[invasiveness]);
  }

  const pBar = 0.5 * (posterior.low + posterior.high);
  let enbsLo: number;
  let enbsHi: number;
  let enbsPascal: number;
  let burdenClu: number;

  if (treatingNow) {
    const delayFrac = Math.min(1.0, Math.max(0.0, tauH / Math.max(1.0, stakes.horizon_hours)));
    const eff = 1.0 - delayFrac;
    enbsLo = vLo * eff - cProc;
    enbsHi = vHi * eff - cProc;
    enbsPascal = evsiPascal * eff - cProc;
    burdenClu = cProc + evsiPascal * delayFrac;
  } else {
    const cDelay = pBar * lFn * (1.0 - Math.exp(-stakes.delay_rate_per_hour * tauH));
    burdenClu = cProc + cDelay;
    enbsLo = vLo - burdenClu;
    enbsHi = vHi - burdenClu;
    enbsPascal = evsiPascal - burdenClu;
  }

  const seMid = 0.5 * (seP + seO);
  const spMid = 0.5 * (spP + spO);
  const qPos = pBar * seMid + (1.0 - pBar) * (1.0 - spMid);

  return {
    source_kind: sourceKind,
    id: item.id,
    name: item.name,
    turnaround_hours: tauH,
    invasiveness,
    evsi_interval_clu: { low: vLo, high: vHi },
    evsi_pascal_clu: evsiPascal,
    test_burden_clu: burdenClu,
    enbs_interval_clu: { low: enbsLo, high: enbsHi },
    enbs_1step_clu: enbsPascal,
    enbs_2step_clu: enbsPascal,
    enbs_per_hour_clu: enbsPascal / Math.max(0.02, tauH),
    delta_net_benefit: evsiPascal / Math.max(1e-6, lFn),
    predicted_p_pos: qPos,
    is_actionable: enbsPascal > 0.0,
  };
}

export interface EvaluateHypothesisV2Options {
  readonly findingResults?: Readonly<Record<string, FindingObservationState>>;
  readonly patientModifiers?: PatientModifiers;
  readonly criteriaAnswers?: Readonly<Record<string, CriteriaItemAnswer>>;
  readonly pretestOverride?: Interval | null;
  readonly rxLineHarmFullClu?: number | null;
  readonly rxLineHarmEmpClu?: number | null;
  readonly cubeVersion?: string;
  readonly ageYears?: number | null;
  readonly informantReliability?: InformantReliability;
  readonly abcdeCritical?: boolean;
  readonly extraEvidenceItems?: readonly ExtraEvidenceItem[];
  readonly skipVoi?: boolean;
  readonly skipAudit?: boolean;
}

export function evaluateHypothesisV2(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  testResults: Readonly<Record<string, TestResultInput>>,
  options: EvaluateHypothesisV2Options = {},
): HypothesisEvaluationResponseV2 {
  const modifiers: PatientModifiers = { ...(options.patientModifiers ?? {}) };
  const hcExtra: RunHcclrExtraOptions = {
    ageYears: options.ageYears,
    informantReliability: options.informantReliability,
    extraEvidenceItems: options.extraEvidenceItems,
  };
  const hc = runHcclr(disease, setting, testResults, options.findingResults, modifiers, options.pretestOverride, hcExtra);
  let posterior: Interval = hc.posterior_probability;
  const activeRedFlags = hc.active_red_flags;
  const stakes = resolveLossStakes(
    disease,
    setting,
    activeRedFlags,
    options.rxLineHarmFullClu,
    options.rxLineHarmEmpClu,
    Boolean(options.abcdeCritical),
  );

  const dgate = disease.definitional_gate;
  const cAns = options.criteriaAnswers ?? {};
  let goldConfirmed = false;
  let definitionalExcluded = false;
  const missingDefinitional: string[] = [];

  if (dgate) {
    for (const gid of dgate.gold_standard_item_ids ?? []) {
      if (cAns[gid] === "true") goldConfirmed = true;
    }
    if (!goldConfirmed) {
      for (const reqId of dgate.required_item_ids) {
        const ans = cAns[reqId] ?? "unknown";
        if (ans === "false") definitionalExcluded = true;
        else if (ans !== "true") missingDefinitional.push(reqId);
      }
    }
  }

  if (goldConfirmed) {
    posterior = { low: Math.max(posterior.low, 0.95), high: Math.max(posterior.high, 0.99) };
  }

  const testsById = new Map((disease.hypothesis_validation_tests ?? []).map((t) => [t.id, t]));
  const doneTests = new Set(
    Object.entries(testResults)
      .filter(([, v]) => v !== "not_done" && v !== "unknown" && v !== "indeterminate" && v !== null && v !== undefined)
      .map(([k]) => k),
  );
  const doneFindings = new Set(
    Object.entries(options.findingResults ?? {})
      .filter(([, v]) => v === "present" || v === "absent")
      .map(([k]) => k),
  );
  const subsumedByDone = new Set<string>();
  for (const tid of doneTests) {
    for (const sid of testsById.get(tid)?.subsumes_ids ?? []) {
      subsumedByDone.add(sid);
    }
  }

  const availTests = (disease.hypothesis_validation_tests ?? []).filter(
    (t) =>
      !doneTests.has(t.id) &&
      !subsumedByDone.has(t.id) &&
      t.care_settings.includes(setting) &&
      !(t.lr_pos.high <= 1.0001 && t.lr_neg.low >= 0.9999),
  );

  interface InternalAction extends ActionEvaluationV2 {
    minimax_regret: number;
    _vertices: readonly [number, number, number, number];
  }

  const actionSpecs: InternalAction[] = [];
  const addAction = (
    aid: string,
    kind: ActionEvaluationV2["kind"],
    decisionMap: DiagnosticDecisionEnum,
    testId: string | null,
    verts: readonly [number, number, number, number],
    kStar: number,
  ) => {
    const loV = Math.min(...verts);
    const hiV = Math.max(...verts);
    const { jPascal, lambda } = hurwiczPascal(loV, hiV, kStar);
    actionSpecs.push({
      action_id: aid,
      kind,
      decision: decisionMap,
      test_id: testId,
      L_low: loV,
      L_high: hiV,
      lambda,
      J_pascal: jPascal,
      minimax_regret: 0.0,
      _vertices: verts,
    });
  };

  const { low: pLo, high: pHi } = posterior;
  const { l_fn: lFn, l_fp_full: lFp, l_fp_emp: lFpEmp, gamma_stop: gamma, fn_k: fnK, fp_k: fpK } = stakes;

  addAction("a0_exclude", "EXCLUDE", "RULED_OUT_EXCLUDE", null, [pLo * lFn, pLo * lFn, pHi * lFn, pHi * lFn], fnK);
  addAction(
    "a1_confirm",
    "CONFIRM",
    "RULED_IN_TREAT",
    null,
    [(1 - pLo) * lFp, (1 - pLo) * lFp, (1 - pHi) * lFp, (1 - pHi) * lFp],
    fpK,
  );

  const testChannelCache = new Map<string, readonly [number, number, number, number, number, number]>();
  for (const t of availTests) {
    const ch = extractTestChannels(t, "test", hc.axis_state, modifiers);
    if (!ch) continue;
    const { seP, spP, seO, spO } = ch;
    const tauH = Number(t.turnaround_hours);
    const lTest = Number(t.procedural_harm_clu ?? BASE_PROCEDURAL_CLU[t.invasiveness]);
    const lDelay = lFn * (1.0 - Math.exp(-stakes.delay_rate_per_hour * tauH));
    testChannelCache.set(t.id, [seP, spP, seO, spO, lTest, tauH]);

    const pairs: Array<readonly [number, number, number]> = [
      [pLo, seP, spP],
      [pLo, seO, spO],
      [pHi, seP, spP],
      [pHi, seO, spO],
    ];
    const vWait = pairs.map(
      ([pV, seV, spV]) => lTest + pV * ((1 - seV) * lFn + seV * lDelay) + (1 - pV) * (1 - spV) * lFp,
    ) as unknown as readonly [number, number, number, number];
    const vEmp = pairs.map(
      ([pV, seV, spV]) => lTest + pV * (1 - seV) * gamma * lFn + (1 - pV) * ((1 - spV) * lFp + spV * lFpEmp),
    ) as unknown as readonly [number, number, number, number];

    addAction(`a_wait:${t.id}`, "WAIT_AND_TEST", "TEST_TO_VALIDATE", t.id, vWait, Math.max(fnK, fpK));
    if (lDelay > 1e-6) {
      addAction(`a_emp:${t.id}`, "EMPIRIC_AND_TEST", "EMPIRIC_TREAT_AND_TEST", t.id, vEmp, Math.max(fnK, fpK));
    }
  }

  for (const a of actionSpecs) {
    let mr = 0.0;
    for (const b of actionSpecs) {
      if (a.action_id === b.action_id) continue;
      for (let idx = 0; idx < 4; idx++) {
        const diff = a._vertices[idx] - b._vertices[idx];
        if (diff > mr) mr = diff;
      }
    }
    a.minimax_regret = mr;
  }

  actionSpecs.sort((a, b) => {
    if (a.J_pascal !== b.J_pascal) return a.J_pascal - b.J_pascal;
    if (a.minimax_regret !== b.minimax_regret) return a.minimax_regret - b.minimax_regret;
    return cmpAscii(a.action_id, b.action_id);
  });

  let best = actionSpecs[0];
  const strictDom = actionSpecs.length > 1 && actionSpecs.slice(1).every((o) => best.L_high < o.L_low);
  let reasonCode: DiagnosticReasonCodeV2 = strictDom ? "CLU_STRICT_INTERVAL_DOMINANCE" : "CLU_MIN_PASCALIAN_LOSS";

  if ((best.kind === "EXCLUDE" || best.kind === "CONFIRM") && best.minimax_regret > VOI_REGRET_THRESHOLD_CLU) {
    const testActs = actionSpecs.filter((a) => a.kind === "WAIT_AND_TEST" || a.kind === "EMPIRIC_AND_TEST");
    if (testActs.length > 0 && testActs[0].J_pascal - best.J_pascal < VOI_AMBIGUITY_GAP_CLU) {
      best = testActs[0];
      reasonCode = "CLU_AMBIGUITY_VOI_TIE_VALIDATE";
    }
  }

  let decision: DiagnosticDecisionEnum = best.decision;
  const nonTemporalApplied = hc.applied_evidence.filter((ae) => !ae.id.startsWith("hpi_temporal_course:"));
  const isZeroEvidence = nonTemporalApplied.length === 0 && !goldConfirmed && !definitionalExcluded;

  if (goldConfirmed) {
    decision = "RULED_IN_TREAT";
    reasonCode = "DEFINITIONAL_GOLD_STANDARD_CONFIRMED";
  } else if (definitionalExcluded) {
    decision = "RULED_OUT_EXCLUDE";
    reasonCode = "DEFINITIONAL_EXCLUSION";
  } else if (isZeroEvidence) {
    decision = "TEST_TO_VALIDATE";
    reasonCode = "ZERO_EVIDENCE_INITIAL_WORKUP";
  } else if (decision === "RULED_IN_TREAT" && missingDefinitional.length > 0) {
    const empActs = actionSpecs.filter((a) => a.kind === "EMPIRIC_AND_TEST");
    const waitActs = actionSpecs.filter((a) => a.kind === "WAIT_AND_TEST");
    if (empActs.length > 0 && (waitActs.length === 0 || empActs[0].J_pascal < waitActs[0].J_pascal)) {
      decision = "EMPIRIC_TREAT_AND_TEST";
    } else {
      decision = "TEST_TO_VALIDATE";
    }
    reasonCode = "AWAITING_DEFINITIONAL_CRITERION";
  }

  // Capa 0B: Coarse-Evidence & Weak Non-Red-Flag Empiric-Red Specificity Gate (anti-alarm-fatigue)
  if (
    !goldConfirmed &&
    !definitionalExcluded &&
    !isZeroEvidence &&
    decision === "EMPIRIC_TREAT_AND_TEST" &&
    activeRedFlags.length === 0 &&
    !options.abcdeCritical &&
    doneTests.size === 0
  ) {
    const allCoarseOnly =
      nonTemporalApplied.length > 0 && nonTemporalApplied.every((ae) => ae.id.startsWith("coarse_symptom:"));
    let weakSingleNonRedFlag = false;
    let nonTemporalLogBf = 0.0;
    let allCoarseOrWeak = nonTemporalApplied.length > 0;
    for (const ae of nonTemporalApplied) {
      const aeLogBf = ae.beta_skj * ae.weight_euler * 0.5 * (Math.log(ae.lr_used.low) + Math.log(ae.lr_used.high));
      nonTemporalLogBf += aeLogBf;
      if (!ae.id.startsWith("coarse_symptom:") && Math.exp(aeLogBf) >= 1.8) {
        allCoarseOrWeak = false;
      }
    }
    const nonTemporalBf = Math.exp(nonTemporalLogBf);
    if (nonTemporalApplied.length === 1) {
      weakSingleNonRedFlag = nonTemporalBf < 2.0;
    }
    const multiWeakNonRedFlag = allCoarseOrWeak && nonTemporalBf < 2.5;
    const empAnchorTid = best.test_id ?? actionSpecs.find((a) => a.kind === "EMPIRIC_AND_TEST")?.test_id ?? null;
    let empAnchorTEmp: number | null = null;
    if (empAnchorTid && testChannelCache.has(empAnchorTid)) {
      const [seP, spP, seO, spO, lTest, tauH] = testChannelCache.get(empAnchorTid)!;
      empAnchorTEmp = compute4ActionCutsNominal(0.5 * (seP + seO), 0.5 * (spP + spO), lTest, tauH, stakes).t_emp;
    }
    const epistemicWidthOnlyRed = empAnchorTEmp !== null && hc.posterior_mid < empAnchorTEmp && nonTemporalBf < 3.0;
    if (allCoarseOnly || weakSingleNonRedFlag || multiWeakNonRedFlag || epistemicWidthOnlyRed) {
      decision = "TEST_TO_VALIDATE";
      reasonCode = "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR";
    }
  }

  const treatingNow = decision === "RULED_IN_TREAT" || decision === "EMPIRIC_TREAT_AND_TEST";

  const nextTestsRaw: InternalVoiRec[] = [];
  const nextFindingsRaw: InternalVoiRec[] = [];
  if (!options.skipVoi) {
    for (const t of availTests) {
      const v1 = computeCandidateVoi1Step(posterior, treatingNow, t, "test", hc.axis_state, modifiers, stakes);
      if (v1) nextTestsRaw.push(v1);
    }

    if (nextTestsRaw.length >= 2) {
      for (const v1 of nextTestsRaw) {
        const tid = v1.id;
        const hcPos = runHcclr(disease, setting, { ...testResults, [tid]: "positive" }, options.findingResults, modifiers, options.pretestOverride, hcExtra);
        const hcNeg = runHcclr(disease, setting, { ...testResults, [tid]: "negative" }, options.findingResults, modifiers, options.pretestOverride, hcExtra);
        let bestAfterPos = 0.0;
        let bestAfterNeg = 0.0;
        for (const other of availTests) {
          if (other.id === tid) continue;
          const vp = computeCandidateVoi1Step(hcPos.posterior_probability, treatingNow, other, "test", hcPos.axis_state, modifiers, stakes);
          const vn = computeCandidateVoi1Step(hcNeg.posterior_probability, treatingNow, other, "test", hcNeg.axis_state, modifiers, stakes);
          if (vp && vp.enbs_1step_clu > bestAfterPos) bestAfterPos = vp.enbs_1step_clu;
          if (vn && vn.enbs_1step_clu > bestAfterNeg) bestAfterNeg = vn.enbs_1step_clu;
        }
        const qPos = v1.predicted_p_pos;
        v1.enbs_2step_clu = v1.enbs_1step_clu + qPos * bestAfterPos + (1.0 - qPos) * bestAfterNeg;
      }
    }

    nextTestsRaw.sort((a, b) => {
      if (b.enbs_2step_clu !== a.enbs_2step_clu) return b.enbs_2step_clu - a.enbs_2step_clu;
      if (b.enbs_1step_clu !== a.enbs_1step_clu) return b.enbs_1step_clu - a.enbs_1step_clu;
      return cmpAscii(a.id, b.id);
    });

    for (const f of disease.signs_and_symptoms ?? []) {
      if (doneFindings.has(f.id) || subsumedByDone.has(f.id)) continue;
      const v1 = computeCandidateVoi1Step(posterior, treatingNow, f, "finding", hc.axis_state, modifiers, stakes);
      if (v1) nextFindingsRaw.push(v1);
    }
    nextFindingsRaw.sort((a, b) => {
      if (b.enbs_1step_clu !== a.enbs_1step_clu) return b.enbs_1step_clu - a.enbs_1step_clu;
      return cmpAscii(a.id, b.id);
    });
  }

  const anchorTid =
    best.test_id ??
    (nextTestsRaw.length > 0 ? nextTestsRaw[0].id : options.skipVoi && availTests.length > 0 ? availTests[0].id : null);
  let cluCuts: CluCutsSummary;
  if (anchorTid && testChannelCache.has(anchorTid)) {
    const [seP, spP, seO, spO, lTest, tauH] = testChannelCache.get(anchorTid)!;
    cluCuts = {
      ...compute4ActionCutsNominal(0.5 * (seP + seO), 0.5 * (spP + spO), lTest, tauH, stakes),
      anchor_test_id: anchorTid,
    };
  } else {
    cluCuts = {
      regime: "NO_TEST_BINARY_CUT",
      p_star: stakes.p_star,
      t_test: stakes.p_star,
      t_emp: null,
      t_conf: stakes.p_star,
      l_delay_clu: 0.0,
      anchor_test_id: null,
    };
  }

  const spec = PASCAL_BADGE_MAP[decision];
  const pLoPct = round1HalfUp(posterior.low * 100.0);
  const pHiPct = round1HalfUp(posterior.high * 100.0);
  const tTestPct = round1HalfUp(cluCuts.t_test * 100.0);
  const tEmpPct = cluCuts.t_emp !== null ? round1HalfUp(cluCuts.t_emp * 100.0) : null;
  const tConfPct = round1HalfUp(cluCuts.t_conf * 100.0);
  const widthPct = round1HalfUp(Math.max(0.0, pHiPct - pLoPct));
  const isUrgentConfirmed =
    decision === "RULED_IN_TREAT" && (stakes.delay_rate_per_hour >= 0.05 || stakes.has_acute_instability);

  const topNext =
    nextTestsRaw.length > 0
      ? nextTestsRaw[0].name
      : nextFindingsRaw.length > 0
        ? nextFindingsRaw[0].name
        : null;

  const defCritId = disease.definitional_gate?.criteria_id;
  const defLabelById = new Map<string, string>();
  for (const cSpec of disease.diagnostic_criteria ?? []) {
    if (cSpec.id === defCritId) {
      for (const it of cSpec.items ?? []) {
        if (it.id && it.label) defLabelById.set(it.id, it.label);
      }
    }
  }
  const missingDefSorted = missingDefinitional.slice().sort(cmpAscii);
  const missingDefLabels = missingDefSorted.map((mid) => defLabelById.get(mid) ?? mid);

  let actionSummary: string;
  if (reasonCode === "ZERO_EVIDENCE_INITIAL_WORKUP") {
    actionSummary = `Ingresá signos o estudios iniciales (próximo paso sugerido: ${topNext ?? "examen clínico"}).`;
  } else if (reasonCode === "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR") {
    actionSummary = `Evidencia clínica basal [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%]: caracterizar signos discriminadores o solicitar ${topNext ?? "evaluación clínica"} antes de escalar a empírico.`;
  } else if (reasonCode === "AWAITING_DEFINITIONAL_CRITERION") {
    const extraNext = topNext ? ` · Estudio sugerido: ${topNext}` : "";
    actionSummary = `Alta sospecha [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%], pero requiere confirmar criterio(s) definitorio(s): ${missingDefLabels.join("; ")}${extraNext}.`;
  } else if (decision === "RULED_OUT_EXCLUDE") {
    actionSummary = `Probabilidad [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%] bajo corte CLU (${tTestPct.toFixed(1)}%): explorar diferenciales.`;
  } else if (decision === "RULED_IN_TREAT") {
    const urgTxt = isUrgentConfirmed ? " [URGENTE]" : "";
    actionSummary = `Diagnóstico sustentado${urgTxt} [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%] (> ${tConfPct.toFixed(1)}%): pasar a líneas terapéuticas y Concomitant Pascal.`;
  } else if (decision === "EMPIRIC_TREAT_AND_TEST") {
    actionSummary = `Asimetría de Pascal [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%]: iniciar empírico hoy y confirmar con ${topNext ?? "estudio confirmatorio"}.`;
  } else {
    actionSummary = `Zona de validación [${pLoPct.toFixed(1)}%-${pHiPct.toFixed(1)}%] (meta confirmación >= ${tConfPct.toFixed(1)}%): próximo paso de mayor impacto -> ${topNext ?? "reevaluación clínica"}.`;
  }

  const pascalBadge: PascalClinicalBadgeV2 = {
    level_id: spec.level_id,
    title_es: spec.title_es,
    subtitle_es: spec.subtitle_es,
    action_summary_es: actionSummary,
    bandana_color: spec.bandana_color,
    color_hex: spec.color_hex,
    bg_tint_hex: spec.bg_tint_hex,
    posture_id: spec.posture_id,
    asset_key: spec.asset_key,
    probability_interval_pct: { low: pLoPct, high: pHiPct },
    threshold_markers_pct: { test: tTestPct, emp: tEmpPct, conf: tConfPct },
    certainty_width_pct: widthPct,
    active_red_flags: activeRedFlags,
    has_red_flag_alert: activeRedFlags.length > 0,
    is_urgent_confirmed: isUrgentConfirmed,
    is_zero_evidence: isZeroEvidence,
    missing_definitional_items: missingDefinitional.slice().sort(cmpAscii),
  };

  const actionEvalsClean: ActionEvaluationV2[] = actionSpecs.map(({ _vertices: _, ...rest }) => rest);

  const audit = options.skipAudit
    ? {
        engine_version: ENGINE_VERSION,
        cube_version: options.cubeVersion ?? CUBE_VERSION,
        schema_version: SCHEMA_VERSION,
        pascal_rx_contract_version: PASCAL_RX_CONTRACT_VERSION,
        output_sha256_prefix: "skipped_stage1",
      }
    : computeAuditEnvelope(
        {
          kind: "hypothesis_v2",
          disease_id: disease.id,
          setting,
          decision,
          reason: reasonCode,
          badge: pascalBadge.level_id,
          p_lo: fmt6(posterior.low),
          p_mid: fmt6(hc.posterior_mid),
          p_hi: fmt6(posterior.high),
          t_test: fmt6(cluCuts.t_test),
          t_emp: cluCuts.t_emp !== null ? fmt6(cluCuts.t_emp) : "null",
          t_conf: fmt6(cluCuts.t_conf),
          top_test: nextTestsRaw.length > 0 ? nextTestsRaw[0].id : "none",
          top_enbs2: nextTestsRaw.length > 0 ? fmt6(nextTestsRaw[0].enbs_2step_clu) : "0.000000",
        },
        options.cubeVersion ?? CUBE_VERSION,
      );

  const activeRfSet = new Set(activeRedFlags);
  const statFiltered = isZeroEvidence
    ? []
    : (disease.mandatory_stat_actions ?? []).filter((sa) => {
        if (sa.trigger_red_flag_ids && sa.trigger_red_flag_ids.length > 0) {
          return sa.trigger_red_flag_ids.some((rf) => activeRfSet.has(rf));
        }
        if (typeof sa.trigger_min_posterior === "number") {
          return hc.posterior_mid >= sa.trigger_min_posterior;
        }
        return true;
      });

  return {
    disease_id: disease.id,
    setting,
    diagnostic_paradigm: disease.diagnostic_paradigm,
    pretest_probability: hc.pretest_probability,
    posterior_probability: posterior,
    posterior_mid: hc.posterior_mid,
    effective_bayes_factor: hc.effective_bayes_factor,
    stakes_clu: {
      l_fn_clu: stakes.l_fn,
      l_fp_full_clu: stakes.l_fp_full,
      l_fp_emp_clu: stakes.l_fp_emp,
      p_star: stakes.p_star,
      delay_rate_per_hour: stakes.delay_rate_per_hour,
    },
    clu_cuts: cluCuts,
    action_evaluations: actionEvalsClean,
    decision,
    reason_code: reasonCode,
    pascal_badge: pascalBadge,
    applied_evidence: hc.applied_evidence,
    subsumed_evidence: hc.subsumed_evidence,
    ignored_unknown_or_indeterminate: hc.ignored,
    applied_spectrum_overrides: hc.applied_spectrum_overrides,
    mandatory_stat_actions: statFiltered,
    recommended_next_findings: nextFindingsRaw,
    recommended_next_tests: nextTestsRaw,
    audit_envelope: audit,
  };
}

export interface EvaluateDifferentialOptions {
  readonly sharedConceptResults?: Readonly<Record<string, TestResultInput | FindingObservationState>>;
  readonly perDiseaseFindings?: Readonly<Record<string, Readonly<Record<string, FindingObservationState>>>>;
  readonly perDiseaseTests?: Readonly<Record<string, Readonly<Record<string, TestResultInput>>>>;
  readonly patientModifiers?: PatientModifiers;
  readonly perDiseaseCriteria?: Readonly<Record<string, Readonly<Record<string, CriteriaItemAnswer>>>>;
}

export function evaluateDifferentialPanel(
  cube: DiseaseCubeV2,
  syndromeId: string,
  setting: CareSettingDx,
  options: EvaluateDifferentialOptions = {},
): DifferentialEvaluationResponseV2 {
  const syn = cube.syndromes[syndromeId];
  if (!syn) throw new Error(`Unknown syndrome_id '${syndromeId}'`);
  if (!syn.care_settings.includes(setting)) {
    throw new Error(`Syndrome '${syndromeId}' does not support setting '${setting}'`);
  }

  const shared = options.sharedConceptResults ?? {};
  const pdf: Record<string, Record<string, FindingObservationState>> = {};
  const pdt: Record<string, Record<string, TestResultInput>> = {};
  for (const [k, v] of Object.entries(options.perDiseaseFindings ?? {})) pdf[k] = { ...v };
  for (const [k, v] of Object.entries(options.perDiseaseTests ?? {})) pdt[k] = { ...v };

  for (const cmap of syn.shared_concept_mappings) {
    if (!(cmap.concept_id in shared)) continue;
    const val = shared[cmap.concept_id];
    for (const [did, targetId] of Object.entries(cmap.disease_targets)) {
      if (cmap.kind === "finding") {
        pdf[did] = pdf[did] ?? {};
        pdf[did][targetId] = val as FindingObservationState;
      } else {
        pdt[did] = pdt[did] ?? {};
        pdt[did][targetId] = val as TestResultInput;
      }
    }
  }

  const evals = new Map<string, HypothesisEvaluationResponseV2>();
  for (const did of syn.candidate_disease_ids) {
    const d = cube.diseases[did];
    if (!d?.pretest_priors_by_setting?.[setting]) continue;
    evals.set(
      did,
      evaluateHypothesisV2(d, setting, pdt[did] ?? {}, {
        findingResults: pdf[did],
        patientModifiers: options.patientModifiers,
        criteriaAnswers: options.perDiseaseCriteria?.[did],
        cubeVersion: cube.cube_version,
      }),
    );
  }

  const compProbs = new Map<string, number>();
  const otherW = Number(syn.other_causes_prior_weight ?? 0.25);
  for (const cluster of syn.mutually_exclusive_clusters) {
    const activeC = cluster.filter((did) => evals.has(did));
    if (activeC.length < 2) continue;
    const rawScores = new Map<string, number>();
    let sumRaw = 0.0;
    for (const did of activeC) {
      const ev = evals.get(did)!;
      const p0 = 0.5 * (ev.pretest_probability.low + ev.pretest_probability.high);
      const sc = p0 * ev.effective_bayes_factor;
      rawScores.set(did, sc);
      sumRaw += sc;
    }
    const denom = sumRaw + otherW;
    for (const [did, sc] of rawScores.entries()) {
      compProbs.set(did, sc / Math.max(1e-12, denom));
    }
  }

  const coexistenceAlerts: Array<{ readonly diseases: readonly [string, string]; readonly clinical_note_es: string }> = [];
  for (const pair of syn.coexistence_pairs) {
    const [d1, d2] = pair.diseases;
    const e1 = evals.get(d1);
    const e2 = evals.get(d2);
    if (e1 && e2) {
      const a1 = e1.posterior_mid >= e1.stakes_clu.p_star || e1.decision === "RULED_IN_TREAT" || e1.decision === "EMPIRIC_TREAT_AND_TEST";
      const a2 = e2.posterior_mid >= e2.stakes_clu.p_star || e2.decision === "RULED_IN_TREAT" || e2.decision === "EMPIRIC_TREAT_AND_TEST";
      if (a1 && a2) {
        coexistenceAlerts.push({ diseases: [d1, d2], clinical_note_es: pair.clinical_note_es });
      }
    }
  }

  let totalEvpiClu = 0.0;
  for (const ev of evals.values()) {
    const pM = ev.posterior_mid;
    totalEvpiClu += Math.min(pM * ev.stakes_clu.l_fn_clu, (1.0 - pM) * ev.stakes_clu.l_fp_full_clu);
  }

  const jointActions: Array<{
    readonly concept_id: string;
    readonly label_es: string;
    readonly kind: "finding" | "test";
    readonly diseases_informed: readonly string[];
    readonly joint_evsi_clu: number;
    readonly shared_burden_clu: number;
    readonly joint_enbs_clu: number;
    readonly is_actionable: boolean;
  }> = [];

  for (const cmap of syn.shared_concept_mappings) {
    const sv = shared[cmap.concept_id];
    if (sv !== undefined && sv !== "not_done" && sv !== "unknown") continue;
    let sumEvsi = 0.0;
    let maxBurden = 0.0;
    const covered: string[] = [];
    for (const did of Object.keys(cmap.disease_targets).sort(cmpAscii)) {
      const ev = evals.get(did);
      if (!ev) continue;
      const targetId = cmap.disease_targets[did];
      const list = cmap.kind === "finding" ? ev.recommended_next_findings : ev.recommended_next_tests;
      const match = list.find((r) => r.id === targetId);
      if (match) {
        sumEvsi += match.evsi_pascal_clu;
        maxBurden = Math.max(maxBurden, match.test_burden_clu);
        covered.push(did);
      }
    }
    if (covered.length > 0) {
      const jointEnbs = sumEvsi - maxBurden;
      jointActions.push({
        concept_id: cmap.concept_id,
        label_es: cmap.label_es,
        kind: cmap.kind,
        diseases_informed: covered,
        joint_evsi_clu: sumEvsi,
        shared_burden_clu: maxBurden,
        joint_enbs_clu: jointEnbs,
        is_actionable: jointEnbs > 0.0,
      });
    }
  }
  jointActions.sort((a, b) => {
    if (b.joint_enbs_clu !== a.joint_enbs_clu) return b.joint_enbs_clu - a.joint_enbs_clu;
    return cmpAscii(a.concept_id, b.concept_id);
  });

  const seenStat = new Set<string>();
  const statActions: MandatoryStatActionSpec[] = [];
  for (const did of Array.from(evals.keys()).sort(cmpAscii)) {
    for (const sa of evals.get(did)!.mandatory_stat_actions) {
      if (!seenStat.has(sa.id)) {
        seenStat.add(sa.id);
        statActions.push(sa);
      }
    }
  }

  const cantMiss = new Set(syn.cant_miss_disease_ids ?? []);
  const decPrio: Record<DiagnosticDecisionEnum, number> = {
    EMPIRIC_TREAT_AND_TEST: 0,
    RULED_IN_TREAT: 1,
    TEST_TO_VALIDATE: 2,
    RULED_OUT_EXCLUDE: 3,
  };

  const rankedHypotheses = Array.from(evals.entries()).map(([did, ev]) => ({
    disease_id: did,
    name_es: cube.diseases[did].name_es,
    icd11_code: cube.diseases[did].taxonomy.icd11.code,
    is_cant_miss: cantMiss.has(did),
    posterior_probability: ev.posterior_probability,
    posterior_mid: ev.posterior_mid,
    competitive_probability: compProbs.get(did) ?? null,
    decision: ev.decision,
    reason_code: ev.reason_code,
    pascal_badge: ev.pascal_badge,
    clu_cuts: ev.clu_cuts,
  }));

  rankedHypotheses.sort((a, b) => {
    const pDiff = decPrio[a.decision] - decPrio[b.decision];
    if (pDiff !== 0) return pDiff;
    if (b.posterior_mid !== a.posterior_mid) return b.posterior_mid - a.posterior_mid;
    return cmpAscii(a.disease_id, b.disease_id);
  });

  const audit = computeAuditEnvelope(
    {
      kind: "differential_v2",
      syndrome_id: syndromeId,
      setting,
      ranked: rankedHypotheses.map((h) => [h.disease_id, h.decision, fmt6(h.posterior_mid)]),
      top_joint: jointActions.length > 0 ? jointActions[0].concept_id : "none",
      evpi: fmt6(totalEvpiClu),
    },
    cube.cube_version,
  );

  return {
    syndrome_id: syndromeId,
    syndrome_name_es: syn.name_es,
    setting,
    ranked_hypotheses: rankedHypotheses,
    coexistence_alerts: coexistenceAlerts,
    joint_next_actions: jointActions,
    mandatory_stat_actions: statActions,
    total_diagnostic_evpi_clu: totalEvpiClu,
    audit_envelope: audit,
  };
}
