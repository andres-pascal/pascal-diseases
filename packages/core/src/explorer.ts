/**
 * PASCAL-Dx v2.0.0 — Global Semiology-First Open-Pool Explorer Engine (Modo Explorador)
 *
 * Mirrors the clinical propedeutic method 1:1 with PASCAL-Dx v2.0 statistics:
 *   1. Antecedents / Patient Terrain -> Prior & Spectrum Overrides
 *   2. Chief Complaint -> Focused Initial Questioning (Zero Tunnel-Vision Guardrail)
 *   3. Subjective Anamnesis (Symptoms) & 4. Objective Exam (Vitals + Physical Signs)
 *      -> H-CCLR v2.0 checkpoint (`after_semiology_probability`) + Bedside VoI (`ENBS`)
 *   5. Statistically Deployed Tests -> Blackwell Credal EVSI/ENBS (1- & 2-step Bellman + Bundles)
 *
 * Zero runtime dependencies; exact numerical (< 1e-9) and SHA-256 parity with verify_cube_v2.py.
 */

import { VALID_CARE_SETTINGS } from "./constants.ts";
import { evaluateHypothesisV2, runHcclr } from "./diagnosis.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  CareSettingDx,
  ChiefComplaintSpec,
  ClinicalFinding,
  CriteriaItemAnswer,
  DiagnosticDecisionEnum,
  DiseaseCubeV2,
  EvidenceByLayerCounts,
  ExplorerConceptCatalogEntry,
  ExplorerConceptStratumSummary,
  ExplorerHypothesisEntry,
  ExplorerPoolActionRec,
  ExplorerPoolResponseV2,
  ExplorerPoolStatus,
  FindingObservationState,
  HypothesisEvaluationResponseV2,
  HypothesisTestSpec,
  MandatoryStatActionSpec,
  PatientModifiers,
  SemiologyLayer,
  TestResultInput,
} from "./types.ts";

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

const CHAPTER_DOMAIN_MAP: Readonly<Record<string, string>> = {
  "01": "infeccioso",
  "06": "psiquiatrico",
  "08": "neurologico",
  "11": "cardiovascular",
  "12": "respiratorio",
};

function inferTestDomain(test: HypothesisTestSpec): string {
  const ttype = String(test.test_type ?? "").toLowerCase();
  const tid = String(test.id ?? "").toLowerCase();
  if (
    ttype === "imaging" ||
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
    ttype === "clinical_scale" ||
    ttype === "structured_interview" ||
    ttype === "neurophysiology" ||
    tid.includes("phq9") ||
    tid.includes("interview") ||
    tid.includes("eeg")
  ) {
    return "escalas_y_neurofisiologia";
  }
  return "laboratorio_y_biomarcadores";
}

function findingSemiologyLayer(finding: ClinicalFinding): SemiologyLayer {
  const k = finding.kind ?? "sign";
  if (k === "symptom") return "subjective_anamnesis";
  if (k === "vital_sign") return "objective_vitals";
  return "objective_physical_exam";
}

export function buildExplorerConceptCatalog(cube: DiseaseCubeV2): ExplorerConceptCatalogEntry[] {
  const diseases = cube.diseases ?? {};
  const sharedConcepts = cube.explorer_concepts?.shared_concepts ?? [];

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
    const defaultLayer: SemiologyLayer = sc.kind === "finding" ? "objective_physical_exam" : "diagnostic_test";
    catalog.push({
      concept_id: sc.concept_id,
      label_es: sc.label_es,
      kind: sc.kind,
      semiology_layer: sc.semiology_layer ?? defaultLayer,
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
      catalog.push({
        concept_id: cid,
        label_es: f.name,
        kind: "finding",
        semiology_layer: findingSemiologyLayer(f),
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

export interface EvaluateExplorerPoolOptions {
  readonly conceptFindings?: Readonly<Record<string, FindingObservationState>>;
  readonly conceptTests?: Readonly<Record<string, TestResultInput>>;
  readonly patientModifiers?: PatientModifiers;
  readonly perDiseaseCriteria?: Readonly<Record<string, Readonly<Record<string, CriteriaItemAnswer>>>>;
  readonly diseaseFilterIds?: readonly string[] | null;
  readonly chiefComplaintId?: string | null;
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

  const catalog = buildExplorerConceptCatalog(cube);
  const catById = new Map<string, ExplorerConceptCatalogEntry>(catalog.map((c) => [c.concept_id, c]));

  const cFindings = options.conceptFindings ?? {};
  const cTests = options.conceptTests ?? {};
  const pdf: Record<string, Record<string, FindingObservationState>> = {};
  const pdt: Record<string, Record<string, TestResultInput>> = {};

  // 1. Fan-out findings: shared concepts first, then specific concepts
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
    for (const [did, nativeId] of Object.entries(entry.disease_targets)) {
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

  // 3. Evaluate all compatible diseases in pool (+ semiology-only H-CCLR checkpoint)
  const diseases = cube.diseases;
  const allowedSet = options.diseaseFilterIds ? new Set(options.diseaseFilterIds) : null;
  const evals = new Map<string, HypothesisEvaluationResponseV2>();
  const semOnlyEvals = new Map<string, ReturnType<typeof runHcclr>>();

  for (const did of Object.keys(diseases).sort(cmpAscii)) {
    if (allowedSet && !allowedSet.has(did)) continue;
    const d = diseases[did];
    if (!d.pretest_priors_by_setting?.[setting]) continue;
    evals.set(
      did,
      evaluateHypothesisV2(d, setting, pdt[did] ?? {}, {
        findingResults: pdf[did],
        patientModifiers: options.patientModifiers,
        criteriaAnswers: options.perDiseaseCriteria?.[did],
        cubeVersion: cube.cube_version,
      }),
    );
    semOnlyEvals.set(did, runHcclr(d, setting, {}, pdf[did], options.patientModifiers));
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
      applied_evidence: ev.applied_evidence,
      subsumed_evidence: ev.subsumed_evidence,
      applied_spectrum_overrides: ev.applied_spectrum_overrides,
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
  let targetIds: string[];
  if (activeHypotheses.length > 0) {
    targetIds = activeHypotheses.map((h) => h.disease_id);
  } else if (activeCc && activeCc.focus_disease_ids.length > 0) {
    const ccTargets = activeCc.focus_disease_ids.filter((did) => evals.has(did));
    targetIds = ccTargets.length > 0 ? ccTargets : Array.from(evals.keys());
  } else {
    targetIds = Array.from(evals.keys());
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
  const mods = options.patientModifiers ?? {};
  let activeAntecedents = 0;
  for (const val of Object.values(mods)) {
    if ((typeof val === "boolean" && val) || (typeof val === "string" && val !== "" && val !== "unknown" && val !== "immunocompetent")) {
      activeAntecedents += 1;
    }
  }
  let subjEntered = 0;
  let vitEntered = 0;
  let physEntered = 0;
  for (const cid of doneFindingCids) {
    const lay = catById.get(cid)?.semiology_layer;
    if (lay === "subjective_anamnesis") subjEntered += 1;
    else if (lay === "objective_vitals") vitEntered += 1;
    else if (lay === "objective_physical_exam") physEntered += 1;
  }

  // 7. Unique mandatory STAT actions across active hypotheses
  const seenStat = new Set<string>();
  const statActions: MandatoryStatActionSpec[] = [];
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
    evaluated_pool_size: evals.size,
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
