/**
 * PASCAL-Dx v2.2.0 — Global Semiology-First Open-Pool Explorer Engine (Modo Explorador — Exact 2-Stage)
 *
 * Mirrors the clinical propedeutic method 1:1 with PASCAL-Dx v2.2 statistics:
 *   1. Antecedents / Demographics / Meds & Allergies -> Prior, Spectrum Overrides & Tier-1/Tier-2 ATC Rx Coupling
 *   2. Chief Complaint & ALICIA Onset Tempo (`taxonomy.temporal_pattern` SSLR, zero active-match flood)
 *   3. Subjective Anamnesis (Symptoms + Informant Reliability)
 *   4. Objective Exam (ABCDE Primary Survey + Continuous Bedside Vitals -> Canonical HPO/SNOMED/LOINC Concepts)
 *      -> Formal DAG `concept_relations.implies` (Modus Ponens & Tollens) + 100% Declarative Criteria Prefill
 *   5. CompiledCubeIndex O(1) Untouched Baseline + Stage-2 Blackwell Credal EVSI/ENBS & Deduplicated Shared Tests
 *
 * Zero runtime dependencies; exact numerical (< 1e-9) and SHA-256 parity with scripts/verify_cube_v2.py.
 */

import {
  ALLERGY_ATC_PREFIX_MAP,
  ATC_CLASS_SAFETY_MATRIX,
  GRADE_EPIST_ETA,
  PASCAL_RX_DRUG_CATALOG,
  PASCAL_RX_HARD_GUARDRAILS_EMBEDDED,
  SKJ_BETA_SEMIOLOGY,
  VALID_CARE_SETTINGS,
  inferTagsFromAtc,
} from "./constants.ts";
import { evaluateDiagnosticCriteria } from "./criteria.ts";
import { evaluateHypothesisV2, resolveTestObservation, runHcclr, type ExtraEvidenceItem } from "./diagnosis.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  AbcdePrimaryFlags,
  AlertResolutionTier,
  AllergyId,
  AtcClassSafetyMatrixV1,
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
  ExternalBaselineDrugSpec,
  FindingObservationState,
  HypothesisEvaluationResponseV2,
  HypothesisTestSpec,
  InformantReliability,
  Interval,
  MandatoryStatActionSpec,
  NumCompareOp,
  OnsetTempoId,
  OnsetTempoSpec,
  PatientDemographics,
  PatientModifiers,
  PrefillExpr,
  RxContractSnapshotDrug,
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

export const CHAPTER_DOMAIN_MAP: Readonly<Record<string, string>> = {
  "01": "infeccioso",
  "02": "oncologico",
  "03": "hematologico",
  "04": "inmunologico",
  "05": "endocrino_metabolico",
  "06": "psiquiatrico",
  "07": "sueno_vigilia",
  "08": "neurologico",
  "09": "oftalmologico",
  "10": "otorrinolaringologico",
  "11": "cardiovascular",
  "12": "respiratorio",
  "13": "digestivo",
  "14": "dermatologico",
  "15": "musculoesqueletico",
  "16": "genitourinario",
  "17": "salud_sexual",
  "18": "obstetrico",
  "19": "perinatal",
  "20": "congenito",
  "21": "sintomas_generales",
  "22": "trauma_toxicologia",
  "23": "causas_externas",
  "24": "factores_salud",
  "25": "codigos_especiales",
  "26": "medicina_tradicional",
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
  const sortedDids = Object.keys(diseases).sort(cmpAscii);

  // Anti-collision canonical auto-binding across ALL diseases in cube — O(S + D*(F+T)) inverted index
  const replacedKeys = new Set<string>();
  const resolvedSharedTargets: Array<Record<string, string>> = [];
  const resolvedCoarseTargets: Array<Record<string, NonNullable<ExplorerConceptCatalogEntry["coarse_evidence_targets"]>[string]>> = [];
  const findingIdToScIndices = new Map<string, number[]>();
  const testIdToScIndices = new Map<string, number[]>();
  const findingCanonToScIdx = new Map<string, number>();
  const testCanonToScIdx = new Map<string, number>();

  for (let i = 0; i < sharedConcepts.length; i++) {
    const sc = sharedConcepts[i];
    const cid = sc.concept_id;
    const targets: Record<string, string> = { ...sc.disease_targets };
    for (const rk of sc.replaces_native_keys ?? []) replacedKeys.add(rk);
    for (const [did, tid] of Object.entries(targets)) replacedKeys.add(`${did}:${tid}`);
    if (sc.kind === "finding") {
      findingCanonToScIdx.set(cid, i);
      for (const nid of sc.matches_native_finding_ids ?? []) {
        let arr = findingIdToScIndices.get(nid);
        if (!arr) {
          arr = [];
          findingIdToScIndices.set(nid, arr);
        }
        arr.push(i);
      }
    } else {
      testCanonToScIdx.set(cid, i);
      for (const nid of sc.matches_native_test_ids ?? []) {
        let arr = testIdToScIndices.get(nid);
        if (!arr) {
          arr = [];
          testIdToScIndices.set(nid, arr);
        }
        arr.push(i);
      }
    }
    resolvedSharedTargets.push(targets);
    const coarseCopy: Record<string, NonNullable<ExplorerConceptCatalogEntry["coarse_evidence_targets"]>[string]> = {};
    for (const [k, spec] of Object.entries(sc.coarse_evidence_targets ?? {})) {
      coarseCopy[k] = {
        ...spec,
        ...(spec.subsumed_by_native_findings ? { subsumed_by_native_findings: [...spec.subsumed_by_native_findings] } : {}),
      };
    }
    resolvedCoarseTargets.push(coarseCopy);
  }

  const isEligibleForDynamicCoarse = (
    sc: NonNullable<DiseaseCubeV2["explorer_concepts"]>["shared_concepts"][number],
    f: DiseaseEntry["signs_and_symptoms"][number],
  ): boolean => {
    // Enforce V12 dynamically: never synthesize coarse targets on red-flag shared concepts
    if (Boolean(sc.is_red_flag)) return false;
    // Never auto-promote disease-level red flags (complication/mimic alarms) into positive coarse triggers
    if (Boolean(f.is_red_flag)) return false;
    // Never auto-promote severe_complicated or rare findings into generic baseline screening triggers
    if (f.phase === "severe_complicated" || f.frequency === "rare") return false;
    const rLo = Number(f.lr_pos?.low ?? 1.0);
    const rHi = Number(f.lr_pos?.high ?? 1.0);
    if (rLo < 1.0 || rHi <= 1.08) return false;
    return true;
  };

  for (const did of sortedDids) {
    const d = diseases[did];
    for (const f of d.signs_and_symptoms ?? []) {
      const matched = findingIdToScIndices.get(f.id);
      if (matched) {
        for (const scIdx of matched) {
          if (!(did in resolvedSharedTargets[scIdx])) resolvedSharedTargets[scIdx][did] = f.id;
          replacedKeys.add(`${did}:${f.id}`);
        }
      }
      if (f.canonical_concept_id !== undefined) {
        const scIdx = findingCanonToScIdx.get(f.canonical_concept_id);
        if (scIdx !== undefined) {
          const sc = sharedConcepts[scIdx];
          const rawLo = Number(f.lr_pos?.low ?? 1.0);
          const rawHi = Number(f.lr_pos?.high ?? 1.0);
          const shouldDemoteToCoarse =
            sc.granularity === "coarse_symptom" ||
            (Boolean(f.is_red_flag) && !Boolean(sc.is_red_flag)) ||
            sc.concept_id === "concept_fever" ||
            sc.concept_id === "concept_tachycardia";
          if (shouldDemoteToCoarse) {
            if (!(did in resolvedSharedTargets[scIdx]) && f.lr_pos && isEligibleForDynamicCoarse(sc, f)) {
              const cmap = resolvedCoarseTargets[scIdx];
              if (!(did in cmap)) {
                const cLo = Math.floor(Math.min(rawLo, Math.min(1.25, Math.max(1.02, rawLo * 0.65))) * 100.0 + 0.5) / 100.0;
                const cHi = Math.floor(Math.min(rawHi, Math.min(1.8, Math.max(cLo + 0.05, rawHi * 0.65))) * 100.0 + 0.5) / 100.0;
                if (cLo * cHi > 1.001) {
                  cmap[did] = {
                    lr_pos: { low: cLo, high: cHi },
                    axis: f.independence_group ?? "semiology",
                    r_g: 0.55,
                    evidence_grade: f.evidence_grade ?? "C",
                    subsumed_by_native_findings: [f.id],
                  };
                }
              } else {
                const prev = cmap[did];
                const subs = [...(prev.subsumed_by_native_findings ?? [])];
                if (!subs.includes(f.id)) subs.push(f.id);
                cmap[did] = { ...prev, subsumed_by_native_findings: subs };
              }
            }
          } else {
            if (!(did in resolvedSharedTargets[scIdx])) resolvedSharedTargets[scIdx][did] = f.id;
            replacedKeys.add(`${did}:${f.id}`);
          }
        }
      }
      if (f.coarse_parent_ids && f.coarse_parent_ids.length > 0) {
        for (const parentCid of f.coarse_parent_ids) {
          const scIdx = findingCanonToScIdx.get(parentCid);
          if (scIdx === undefined) continue;
          if (did in resolvedSharedTargets[scIdx]) continue;
          const sc = sharedConcepts[scIdx];
          if (!isEligibleForDynamicCoarse(sc, f)) continue;
          const cmap = resolvedCoarseTargets[scIdx];
          if (!(did in cmap)) {
            const rawLo = Number(f.lr_pos?.low ?? 1.3);
            const rawHi = Number(f.lr_pos?.high ?? 1.8);
            const lrLo = Math.floor(Math.min(rawLo, Math.min(1.25, Math.max(1.02, rawLo * 0.65))) * 100.0 + 0.5) / 100.0;
            const lrHi = Math.floor(Math.min(rawHi, Math.min(1.8, Math.max(lrLo + 0.05, rawHi * 0.65))) * 100.0 + 0.5) / 100.0;
            if (lrLo * lrHi <= 1.001) continue;
            cmap[did] = {
              lr_pos: { low: lrLo, high: lrHi },
              axis: f.independence_group ?? "semiology",
              r_g: 0.55,
              evidence_grade: f.evidence_grade ?? "C",
              subsumed_by_native_findings: [f.id],
            };
          } else {
            const prev = cmap[did];
            const subs = [...(prev.subsumed_by_native_findings ?? [])];
            if (!subs.includes(f.id)) subs.push(f.id);
            cmap[did] = { ...prev, subsumed_by_native_findings: subs };
          }
        }
      }
    }
    for (const t of d.hypothesis_validation_tests ?? []) {
      const matched = testIdToScIndices.get(t.id);
      if (matched) {
        for (const scIdx of matched) {
          if (!(did in resolvedSharedTargets[scIdx])) resolvedSharedTargets[scIdx][did] = t.id;
          replacedKeys.add(`${did}:${t.id}`);
        }
      }
      if (t.canonical_concept_id !== undefined) {
        const scIdx = testCanonToScIdx.get(t.canonical_concept_id);
        if (scIdx !== undefined) {
          if (!(did in resolvedSharedTargets[scIdx])) resolvedSharedTargets[scIdx][did] = t.id;
          replacedKeys.add(`${did}:${t.id}`);
        }
      }
    }
  }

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
      if (replacedKeys.has(`${did}:${t.id}`)) continue;
      if (t.lr_pos.high <= 1.0001 && t.lr_neg.low >= 0.9999) continue;
      testIdCounts.set(t.id, (testIdCounts.get(t.id) ?? 0) + 1);
    }
  }

  const catalog: ExplorerConceptCatalogEntry[] = [];

  for (let i = 0; i < sharedConcepts.length; i++) {
    const sc = sharedConcepts[i];
    const targets = resolvedSharedTargets[i];
    const settingsUnion = new Set<CareSettingDx>();
    const sortedTargets: Record<string, string> = {};
    for (const did of Object.keys(targets).sort(cmpAscii)) {
      sortedTargets[did] = targets[did];
      const d = diseases[did];
      if (d?.pretest_priors_by_setting) {
        for (const s of Object.keys(d.pretest_priors_by_setting) as CareSettingDx[]) {
          settingsUnion.add(s);
        }
      }
    }
    const coarseTargets = resolvedCoarseTargets[i];
    for (const did of Object.keys(coarseTargets).sort(cmpAscii)) {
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
    let resMode: ExplorerConceptCatalogEntry["result_mode"] = "binary";
    const strataSummary: ExplorerConceptStratumSummary[] = [];
    let turnaroundHours = sc.kind === "finding" ? 0.02 : 1.0;
    let invasiveness: ExplorerConceptCatalogEntry["invasiveness"] = "non_invasive";
    if (sc.kind === "test") {
      const firstDid = Object.keys(sortedTargets)[0];
      const firstT = firstDid
        ? (diseases[firstDid]?.hypothesis_validation_tests ?? []).find((t) => t.id === sortedTargets[firstDid])
        : undefined;
      if (firstT) {
        resMode = firstT.result_mode ?? "binary";
        turnaroundHours = Number(firstT.turnaround_hours ?? 1.0);
        invasiveness = firstT.invasiveness ?? "non_invasive";
        if ((resMode === "ordinal_strata" || resMode === "continuous_cutoffs" || resMode === "dynamic_delta") && firstT.strata) {
          for (const st of firstT.strata) {
            strataSummary.push({
              stratum_id: st.stratum_id,
              label: st.label,
              numeric_min: st.numeric_min ?? null,
              numeric_max: st.numeric_max ?? null,
            });
          }
        }
      }
    }
    catalog.push({
      concept_id: cid,
      label_es: sc.label_es,
      kind: sc.kind,
      ...(sc.granularity ? { granularity: sc.granularity } : {}),
      semiology_layer: layer,
      exam_system: sc.exam_system ?? sysOverrides[cid] ?? defaultExamSystem(sc.domain, layer),
      exam_technique: sc.exam_technique ?? techOverrides[cid] ?? defaultExamTechnique(layer),
      domain: sc.domain,
      is_red_flag: Boolean(sc.is_red_flag),
      hpo_id: sc.hpo_id ?? null,
      snomed_ct: sc.snomed_ct ?? null,
      loinc_code: sc.loinc_code ?? null,
      lr_pos: null,
      lr_neg: null,
      result_mode: resMode,
      strata: strataSummary,
      turnaround_hours: turnaroundHours,
      invasiveness,
      care_settings: Array.from(settingsUnion).sort(cmpAscii),
      disease_targets: sortedTargets,
      target_propagation: sortedProp,
      ...(Object.keys(coarseTargets).length > 0 ? { coarse_evidence_targets: coarseTargets } : {}),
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
        hpo_id: f.hpo_id ?? null,
        snomed_ct: f.snomed_ct ?? null,
        loinc_code: f.loinc_code ?? null,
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
      if (replacedKeys.has(`${did}:${t.id}`)) continue;
      if (t.lr_pos.high <= 1.0001 && t.lr_neg.low >= 0.9999) continue;
      const cid = testIdCounts.get(t.id) === 1 ? t.id : `${did}:${t.id}`;
      const mode = t.result_mode ?? "binary";
      const strataSummary: ExplorerConceptStratumSummary[] = [];
      if ((mode === "ordinal_strata" || mode === "continuous_cutoffs" || mode === "dynamic_delta") && t.strata) {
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
        hpo_id: t.hpo_id ?? null,
        snomed_ct: t.snomed_ct ?? null,
        loinc_code: t.loinc_code ?? null,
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

interface PediatricVitalCutoffs {
  readonly hrHigh: number;
  readonly hrNormMax: number;
  readonly rrHigh: number;
  readonly rrNormMax: number;
  readonly rrCritHigh: number;
  readonly rrCritLow: number;
  readonly sbpHypo: number;
  readonly sbpNormMin: number;
  readonly dbpHypo: number;
  readonly mapHypo: number;
  readonly siCrit: number;
  readonly gluHypo: number;
}

function resolveEffectiveAgeDays(demo?: PatientDemographics | null): number | null {
  if (!demo) return null;
  const ageDays = cleanNum(demo.age_days);
  if (ageDays !== null && ageDays >= 0) return ageDays;
  const ageYears = cleanNum(demo.age_years);
  if (ageYears !== null && ageYears >= 0) return ageYears * 365.25;
  return null;
}

function getPediatricVitalCutoffs(effAgeDays: number | null): PediatricVitalCutoffs | null {
  if (effAgeDays === null || effAgeDays >= 18.0 * 365.25) return null;
  const ageY = effAgeDays / 365.25;
  if (effAgeDays < 28.0) {
    return { hrHigh: 180, hrNormMax: 160, rrHigh: 60, rrNormMax: 50, rrCritHigh: 65, rrCritLow: 25, sbpHypo: 60, sbpNormMin: 65, dbpHypo: 30, mapHypo: 35, siCrit: 2.2, gluHypo: 45 };
  }
  if (effAgeDays < 365.25) {
    return { hrHigh: 160, hrNormMax: 150, rrHigh: 50, rrNormMax: 40, rrCritHigh: 55, rrCritLow: 20, sbpHypo: 70, sbpNormMin: 75, dbpHypo: 35, mapHypo: 45, siCrit: 1.9, gluHypo: 60 };
  }
  if (effAgeDays < 3.0 * 365.25) {
    return { hrHigh: 150, hrNormMax: 135, rrHigh: 40, rrNormMax: 32, rrCritHigh: 45, rrCritLow: 16, sbpHypo: 70 + 2 * ageY, sbpNormMin: 80, dbpHypo: 40, mapHypo: 50, siCrit: 1.5, gluHypo: 60 };
  }
  if (effAgeDays < 6.0 * 365.25) {
    return { hrHigh: 140, hrNormMax: 125, rrHigh: 34, rrNormMax: 28, rrCritHigh: 38, rrCritLow: 14, sbpHypo: 70 + 2 * ageY, sbpNormMin: 85, dbpHypo: 45, mapHypo: 55, siCrit: 1.3, gluHypo: 60 };
  }
  if (effAgeDays < 12.0 * 365.25) {
    return { hrHigh: 120, hrNormMax: 110, rrHigh: 30, rrNormMax: 24, rrCritHigh: 32, rrCritLow: 12, sbpHypo: Math.min(90, 70 + 2 * ageY), sbpNormMin: 95, dbpHypo: 50, mapHypo: 60, siCrit: 1.15, gluHypo: 60 };
  }
  return { hrHigh: 110, hrNormMax: 100, rrHigh: 26, rrNormMax: 20, rrCritHigh: 30, rrCritLow: 10, sbpHypo: 90, sbpNormMin: 100, dbpHypo: 55, mapHypo: 65, siCrit: 1.0, gluHypo: 60 };
}

export function isDiseaseBiologicallyEligible(
  disease: DiseaseEntry,
  demographics?: PatientDemographics | null,
  modifiers?: PatientModifiers | null,
): boolean {
  const el = disease.eligibility;
  if (!el) return true;
  const effAgeDays = resolveEffectiveAgeDays(demographics);
  if (effAgeDays !== null) {
    if (el.age_days_min !== undefined && el.age_days_min !== null && effAgeDays < el.age_days_min) return false;
    if (el.age_days_max !== undefined && el.age_days_max !== null && effAgeDays > el.age_days_max) return false;
  }
  const sex = demographics?.sex;
  if (el.sex === "female" && sex === "male") return false;
  if (el.sex === "male" && sex === "female") return false;
  const pregMod = modifiers?.pregnancy;
  if (el.pregnancy === "required" || el.pregnancy === "postpartum_or_pregnant") {
    if (sex === "male") return false;
    if (effAgeDays !== null && (effAgeDays < 9.0 * 365.25 || effAgeDays > 60.0 * 365.25)) return false;
    if (pregMod === false) return false;
  } else if (el.pregnancy === "excluded" && pregMod === true) {
    return false;
  }
  return true;
}

function isEligibilityPriorScaled(disease: DiseaseEntry): boolean {
  const el = disease.eligibility;
  if (!el) return false;
  if (el.age_days_max !== undefined && el.age_days_max !== null && el.age_days_max <= 6600) return true;
  if (el.pregnancy === "required" || el.pregnancy === "postpartum_or_pregnant") return true;
  return false;
}

function resolveSubpopPriorOverride(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  demographics?: PatientDemographics | null,
  modifiers?: PatientModifiers | null,
): Interval | undefined {
  const el = disease.eligibility;
  if (!el) return undefined;
  const base = disease.pretest_priors_by_setting?.[setting];
  if (!base) return undefined;
  if (modifiers) {
    for (const ov of disease.prior_spectrum_overrides ?? []) {
      const mv = (modifiers as Record<string, unknown>)[ov.modifier_key];
      if (mv !== undefined && mv === ov.modifier_value && ov.override_prior) return undefined;
    }
  }
  let capHi = 1.0;
  const effAgeDays = resolveEffectiveAgeDays(demographics);
  if (effAgeDays === null && el.age_days_max !== undefined && el.age_days_max !== null) {
    if (el.age_days_max <= 35) capHi = Math.min(capHi, 0.015);
    else if (el.age_days_max <= 750) capHi = Math.min(capHi, 0.025);
    else if (el.age_days_max <= 6600) capHi = Math.min(capHi, 0.035);
  }
  const pregMod = modifiers?.pregnancy;
  if ((el.pregnancy === "required" || el.pregnancy === "postpartum_or_pregnant") && pregMod !== true) {
    capHi = Math.min(capHi, 0.025);
  }
  if (base.high <= capHi + 1e-9) return undefined;
  const factor = capHi / base.high;
  const lo = Math.max(0.0005, Math.min(base.low, base.low * factor));
  const hi = Math.max(lo + 0.0005, capHi);
  return { low: lo, high: hi };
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
  const effAgeDays = resolveEffectiveAgeDays(demo);
  const pals = getPediatricVitalCutoffs(effAgeDays);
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
  const qsofaInterval = pals === null && qKnown >= 1 ? { low: qLo, high: qHi } : null;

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
  if ((v.on_supplemental_o2 !== undefined && v.on_supplemental_o2 !== null) || fio2Pct !== null) {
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
  const news2Interval = pals === null && nEntered >= 1 ? { low: nLo, high: nHi, entered_params: nEntered } : null;

  // Emit canonical vital concepts (anti-conflict, gray-zone safe, PALS age-stratified for <18y!)
  const derivedFindings: Record<string, FindingObservationState> = {};
  if (tempC !== null) {
    if (tempC >= 38.0) derivedFindings.concept_fever = "present";
    else if (tempC < 36.0) derivedFindings.concept_hypothermia = "present";
    else derivedFindings.concept_fever = "absent";
  }
  const hrHigh = pals ? pals.hrHigh : 100.0;
  const hrNormMax = pals ? pals.hrNormMax : 90.0;
  if (hrBpm !== null) {
    if (hrBpm > hrHigh) derivedFindings.concept_tachycardia = "present";
    else if (hrBpm <= hrNormMax) derivedFindings.concept_tachycardia = "absent";
  }
  const rrHigh = pals ? pals.rrHigh : 30.0;
  const rrNormMax = pals ? pals.rrNormMax : 19.9999;
  if (rrBpm !== null) {
    if (rrBpm >= rrHigh) derivedFindings.concept_tachypnea = "present";
    else if (pals ? rrBpm <= rrNormMax : rrBpm < 20.0) derivedFindings.concept_tachypnea = "absent";
  }
  const sbpHypo = pals ? pals.sbpHypo : 90.0;
  const sbpNormMin = pals ? pals.sbpNormMin : 100.0;
  const dbpHypo = pals ? pals.dbpHypo : 60.0;
  const mapHypo = pals ? pals.mapHypo : 65.0;
  if (sbpMmhg !== null || dbpMmhg !== null) {
    const isHypo =
      (sbpMmhg !== null && sbpMmhg < sbpHypo) ||
      (dbpMmhg !== null && (pals ? dbpMmhg < dbpHypo : dbpMmhg <= 60.0)) ||
      (mapMmhg !== null && mapMmhg < mapHypo);
    if (isHypo) {
      derivedFindings.concept_hypotension = "present";
    } else if (sbpMmhg !== null && sbpMmhg >= sbpNormMin && (dbpMmhg === null || dbpMmhg > dbpHypo)) {
      derivedFindings.concept_hypotension = "absent";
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
  if (amsState === true) derivedFindings.concept_acute_confusion = "present";
  else if (amsState === false) derivedFindings.concept_acute_confusion = "absent";
  if (glucose !== null) {
    if (glucose >= 200.0) derivedFindings.concept_hyperglycemia_ge_200 = "present";
    else if (glucose < 140.0) derivedFindings.concept_hyperglycemia_ge_200 = "absent";
  }

  const derivedModifiers: Record<string, boolean | string | undefined> = {};
  if (ageYears !== null && ageYears >= 75.0 && mods.age_ge_75_or_frail === undefined) {
    derivedModifiers.age_ge_75_or_frail = true;
  }
  if (bmi !== null && bmi >= 30.0 && mods.obesity_bmi_ge_30 === undefined) {
    derivedModifiers.obesity_bmi_ge_30 = true;
  }

  const rrCritHigh = pals ? pals.rrCritHigh : 30.0;
  const rrCritLow = pals ? pals.rrCritLow : 8.0;
  const siCrit = pals ? pals.siCrit : 1.0;
  const gluHypo = pals ? pals.gluHypo : 70.0;
  const airwayCrit = Boolean(ab.airway_compromised) || (gcsTotal !== null && gcsTotal <= 8) || avpu === "U";
  const breathingCrit =
    Boolean(ab.breathing_distress) ||
    (spo2Pct !== null && spo2Pct < 90.0) ||
    (sfRatio !== null && sfRatio < 315.0) ||
    (rrBpm !== null && (rrBpm >= rrCritHigh || rrBpm <= rrCritLow));
  const circulationCrit =
    Boolean(ab.circulation_shock_or_hypoperfusion) ||
    (sbpMmhg !== null && sbpMmhg < sbpHypo) ||
    (mapMmhg !== null && mapMmhg < mapHypo) ||
    (shockIndex !== null && shockIndex >= siCrit);
  const disabilityCrit =
    Boolean(ab.disability_acute_altered_mental) ||
    (gcsTotal !== null && gcsTotal <= 12) ||
    avpu === "P" ||
    avpu === "U";
  const hypoglycemiaCrit = glucose !== null && glucose < gluHypo;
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
  if (glucose !== null && glucose >= 250.0) {
    statVitalAlerts.push({
      id: "stat_hyperglycemia_ketones_vbg",
      name: "Hiperglucemia crítica (>=250 mg/dL): medir cetonemia beta-OHB, gasometría venosa y K+ ANTES de insulina",
      category: "rx_safety_baseline",
      reason_es:
        "Glucemia capilar >=250 mg/dL: descartar cetoacidosis diabética (CAD) o estado hiperosmolar y verificar K+ sérico previo a iniciar insulina IV para evitar hipokalemia fatal.",
      turnaround_hours: 0.1,
      feeds_pascal_rx_labs: ["potassium_meq_l", "sodium_meq_l"],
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

function compareNum(actual: number, op: NumCompareOp, target: number): boolean {
  if (op === "<") return actual < target;
  if (op === "<=") return actual <= target;
  if (op === ">") return actual > target;
  if (op === ">=") return actual >= target;
  if (op === "==") return Math.abs(actual - target) <= 1e-12;
  return false;
}

function evalPrefillExpr(
  expr: PrefillExpr,
  setting: CareSettingDx,
  fmap: Readonly<Record<string, FindingObservationState>>,
  tmap: Readonly<Record<string, TestResultInput>>,
  modifiers: PatientModifiers,
  demo: PatientDemographics,
  vit: BedsideVitalsInput,
  disease?: DiseaseEntry,
): boolean {
  switch (expr.op) {
    case "any_of":
      return (expr.rules ?? []).some((sub) => evalPrefillExpr(sub, setting, fmap, tmap, modifiers, demo, vit, disease));
    case "all_of":
      return (expr.rules ?? []).every((sub) => evalPrefillExpr(sub, setting, fmap, tmap, modifiers, demo, vit, disease));
    case "finding":
      return expr.id !== undefined && fmap[expr.id] === expr.state;
    case "test_state": {
      const val = expr.id !== undefined ? tmap[expr.id] : undefined;
      return typeof val === "string" && (expr.values ?? []).includes(val);
    }
    case "test_stratum": {
      const rawVal = expr.id !== undefined ? tmap[expr.id] : undefined;
      if (rawVal === undefined || rawVal === null || rawVal === "not_done" || rawVal === "unknown") return false;
      const allowed = (expr.strata ?? expr.values ?? []).map(String);
      if (typeof rawVal === "string" && allowed.includes(rawVal)) return true;
      const tObj = disease?.hypothesis_validation_tests?.find((t) => t.id === expr.id);
      if (!tObj) return false;
      const obs = resolveTestObservation(tObj, rawVal, modifiers, setting, cleanNum(demo.age_years));
      const matchedId = obs.stateLabel.split("(")[0];
      return allowed.includes(matchedId);
    }
    case "test_numeric_setting_cutoff": {
      const val = expr.id !== undefined ? tmap[expr.id] : undefined;
      if (typeof val !== "number" || !Number.isFinite(val) || !expr.compare) return false;
      const cutoff =
        expr.by_setting && expr.by_setting[setting] !== undefined
          ? Number(expr.by_setting[setting])
          : Number(expr.default_cutoff ?? 0);
      return compareNum(val, expr.compare, cutoff);
    }
    case "vital": {
      if (!expr.field || !expr.compare || typeof expr.value !== "number") return false;
      const vNum = cleanNum((vit as Record<string, unknown>)[expr.field]);
      return vNum !== null && compareNum(vNum, expr.compare, expr.value);
    }
    case "vital_absent_or": {
      if (!expr.field || !expr.compare || typeof expr.value !== "number") return false;
      const vNum = cleanNum((vit as Record<string, unknown>)[expr.field]);
      return vNum === null || compareNum(vNum, expr.compare, expr.value);
    }
    case "demographic": {
      if (!expr.field || !expr.compare || typeof expr.value !== "number") return false;
      const dNum = cleanNum((demo as Record<string, unknown>)[expr.field]);
      return dNum !== null && compareNum(dNum, expr.compare, expr.value);
    }
    case "modifier_bool":
      return expr.key !== undefined && modifiers[expr.key] === Boolean(expr.value);
    case "modifier_in":
      return expr.key !== undefined && (expr.values ?? []).includes(modifiers[expr.key] as string | number | boolean);
    default:
      return false;
  }
}

export function deriveCriteriaPrefillForDisease(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  fmap: Readonly<Record<string, FindingObservationState>>,
  tmap: Readonly<Record<string, TestResultInput>>,
  modifiers: PatientModifiers,
  demographics?: PatientDemographics | null,
  bedsideVitals?: BedsideVitalsInput | null,
  manualAnswers?: Readonly<Record<string, CriteriaItemAnswer>>,
): Record<string, CriteriaItemAnswer> {
  const demo = demographics ?? {};
  const vit = bedsideVitals ?? {};
  const auto: Record<string, CriteriaItemAnswer> = {};
  for (const crit of disease.diagnostic_criteria ?? []) {
    for (const it of crit.items) {
      const rule = it.prefill_rule;
      if (!rule) continue;
      if (rule.true_when && evalPrefillExpr(rule.true_when, setting, fmap, tmap, modifiers, demo, vit, disease)) {
        auto[it.id] = "true";
      } else if (rule.false_when && evalPrefillExpr(rule.false_when, setting, fmap, tmap, modifiers, demo, vit, disease)) {
        auto[it.id] = "false";
      }
    }
  }
  const merged: Record<string, CriteriaItemAnswer> = { ...auto };
  for (const [k, v] of Object.entries(manualAnswers ?? {})) {
    merged[k] = v;
  }
  return merged;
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
  targetDiseaseIds?: readonly string[] | ReadonlySet<string> | null,
): Record<string, Record<string, CriteriaItemAnswer>> {
  const ids = targetDiseaseIds
    ? Array.from(targetDiseaseIds).sort(cmpAscii)
    : Object.keys(cube.diseases).sort(cmpAscii);
  const out: Record<string, Record<string, CriteriaItemAnswer>> = {};
  for (const did of ids) {
    const d = cube.diseases[did];
    if (!d) continue;
    const merged = deriveCriteriaPrefillForDisease(
      d,
      setting,
      pdf[did] ?? {},
      pdt[did] ?? {},
      modifiers,
      demographics,
      bedsideVitals,
      manualPerDiseaseCriteria?.[did],
    );
    if (Object.keys(merged).length > 0) out[did] = merged;
  }
  return out;
}

function resolveRxContract(cube?: DiseaseCubeV2 | null): {
  rxCatalog: Readonly<Record<string, RxContractSnapshotDrug>>;
  hardGuardrails: typeof PASCAL_RX_HARD_GUARDRAILS_EMBEDDED;
  atcMatrix: AtcClassSafetyMatrixV1;
} {
  return {
    rxCatalog: cube?.rx_contract?.snapshot.drugs ?? PASCAL_RX_DRUG_CATALOG,
    hardGuardrails: cube?.rx_contract?.snapshot.hard_guardrails ?? PASCAL_RX_HARD_GUARDRAILS_EMBEDDED,
    atcMatrix: cube?.rx_contract?.atc_class_matrix ?? ATC_CLASS_SAFETY_MATRIX,
  };
}

export interface EstimateRxCouplingOptions {
  readonly baselineExternalDrugs?: readonly ExternalBaselineDrugSpec[] | null;
  readonly cube?: DiseaseCubeV2 | null;
}

export function estimateDiseaseRxCoupling(
  disease: DiseaseEntry,
  setting: CareSettingDx,
  baselineDrugIds?: readonly string[] | null,
  allergies?: readonly (AllergyId | string)[] | null,
  options: EstimateRxCouplingOptions = {},
): DiseaseRxCouplingSummary {
  const { rxCatalog, hardGuardrails, atcMatrix } = resolveRxContract(options.cube);
  const lp = disease.clinical_loss_profile!;
  const baseFull = Number(lp.default_tx_harm_full_clu);
  const baseEmp = Number(lp.default_tx_harm_emp_clu);
  const bIds = Array.from(new Set((baselineDrugIds ?? []).filter((d) => Boolean(rxCatalog[d])))).sort(cmpAscii);
  const extDrugs = (options.baselineExternalDrugs ?? []).filter((x) => Boolean(x.drug_id || x.atc?.length));
  const aIds = Array.from(new Set((allergies ?? []).filter((a) => Boolean(ALLERGY_ATC_PREFIX_MAP[a])))).sort(cmpAscii);

  if (bIds.length === 0 && extDrugs.length === 0 && aIds.length === 0) {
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

  const bSet = new Set<string>(bIds);
  const bTagsTier1 = new Set<string>();
  const bTagsTier2 = new Set<string>();
  const bTagSources = new Map<string, string[]>();
  const bAtcs: Array<{ id: string; atc: readonly string[] }> = [];
  const addSrc = (m: Map<string, string[]>, tag: string, src: string) => {
    const arr = m.get(tag);
    if (arr) arr.push(src);
    else m.set(tag, [src]);
  };

  for (const bid of bIds) {
    const info = rxCatalog[bid];
    bAtcs.push({ id: bid, atc: info.atc });
    for (const tag of info.tags) {
      bTagsTier1.add(tag);
      addSrc(bTagSources, tag, bid);
    }
    for (const tag of inferTagsFromAtc(info.atc, atcMatrix)) {
      if (!info.tags.includes(tag)) {
        bTagsTier2.add(tag);
        addSrc(bTagSources, tag, bid);
      }
    }
  }
  for (const ex of extDrugs) {
    const eid = ex.drug_id || ex.name_es || "external_rx";
    const eAtcs = ex.atc ?? [];
    bSet.add(eid);
    bAtcs.push({ id: eid, atc: eAtcs });
    const inferred = new Set([...inferTagsFromAtc(eAtcs, atcMatrix), ...(ex.tags ?? [])]);
    for (const tag of inferred) {
      bTagsTier2.add(tag);
      addSrc(bTagSources, tag, eid);
    }
  }
  const bTags = new Set([...bTagsTier1, ...bTagsTier2]);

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
    resolutionTier: AlertResolutionTier = "tier1_monograph",
  ) => {
    if (seenAlertIds.has(id)) return;
    seenAlertIds.add(id);
    allAlerts.push({
      id,
      severity,
      matched_drugs: Array.from(new Set(drugs)).sort(cmpAscii),
      message,
      guideline_ref: guidelineRef,
      resolution_tier: resolutionTier,
    });
  };

  // 1. Disease-wide guardrails (trigger_drug_ids, trigger_atc_prefixes, trigger_rx_tags)
  for (const gr of disease.drug_disease_guardrails ?? []) {
    if ((gr.requires_proposed_drug_ids ?? []).length > 0) continue;
    const matched: string[] = [];
    let usedTier2 = false;
    for (const tid of gr.trigger_drug_ids ?? []) {
      if (bSet.has(tid)) matched.push(tid);
    }
    for (const ba of bAtcs) {
      for (const pref of gr.trigger_atc_prefixes ?? []) {
        if (ba.atc.some((c) => c.startsWith(pref))) matched.push(ba.id);
      }
    }
    for (const rtag of gr.trigger_rx_tags ?? []) {
      if (bTags.has(rtag)) {
        matched.push(...(bTagSources.get(rtag) ?? []));
        if (!bTagsTier1.has(rtag)) usedTier2 = true;
      }
    }
    if (matched.length > 0) {
      addAlert(
        gr.id,
        gr.severity,
        gr.message,
        matched,
        gr.guideline_ref ?? null,
        usedTier2 ? "atc_class_fallback" : "disease_guardrail",
      );
    }
  }

  // 2. Per-line evaluation (Tier-1 + Tier-2 ATC fallback on pending_rx_monograph!)
  const lineSevs: Array<{ line: (typeof lines)[number]; sev: "CLEAN" | "CAUTION" | "BLOCKED" }> = [];
  for (const ln of lines) {
    const propIds = new Set<string>();
    const propLabels: string[] = [];
    const propAtcs: Array<{ name: string; atc: readonly string[] }> = [];
    const propTagsTier1 = new Set<string>();
    const propTagsTier2 = new Set<string>();
    const propTagSources = new Map<string, string[]>();

    for (const dr of ln.regimen_drugs) {
      propAtcs.push({ name: dr.drug_name_es, atc: dr.atc });
      const link = dr.pascal_concomitant_link;
      const pid = link.pascal_rx_drug_id;
      if (link.link_status === "linked_verified" && pid && rxCatalog[pid]) {
        propIds.add(pid);
        propLabels.push(pid);
        for (const tag of rxCatalog[pid].tags) {
          propTagsTier1.add(tag);
          addSrc(propTagSources, tag, pid);
        }
        for (const tag of inferTagsFromAtc(dr.atc, atcMatrix)) {
          if (!rxCatalog[pid].tags.includes(tag)) {
            propTagsTier2.add(tag);
            addSrc(propTagSources, tag, pid);
          }
        }
      } else {
        const lbl = dr.inn_en || dr.drug_name_es;
        propLabels.push(lbl);
        for (const tag of inferTagsFromAtc(dr.atc, atcMatrix)) {
          propTagsTier2.add(tag);
          addSrc(propTagSources, tag, lbl);
        }
      }
    }

    const propTags = new Set([...propTagsTier1, ...propTagsTier2]);
    let lnSev: "CLEAN" | "CAUTION" | "BLOCKED" = "CLEAN";

    for (const gr of disease.drug_disease_guardrails ?? []) {
      const req = gr.requires_proposed_drug_ids ?? [];
      if (req.length === 0 || !req.some((r) => propIds.has(r))) continue;
      const matched: string[] = [];
      let usedTier2 = false;
      for (const tid of gr.trigger_drug_ids) {
        if (bSet.has(tid)) matched.push(tid);
      }
      for (const ba of bAtcs) {
        for (const pref of gr.trigger_atc_prefixes) {
          if (ba.atc.some((c) => c.startsWith(pref))) matched.push(ba.id);
        }
      }
      for (const rtag of gr.trigger_rx_tags ?? []) {
        if (bTags.has(rtag)) {
          matched.push(...(bTagSources.get(rtag) ?? []));
          if (!bTagsTier1.has(rtag)) usedTier2 = true;
        }
      }
      if (matched.length > 0) {
        const propMatched = req.filter((r) => propIds.has(r)).sort(cmpAscii);
        addAlert(
          gr.id,
          gr.severity,
          gr.message,
          [...matched, ...propMatched],
          gr.guideline_ref ?? null,
          usedTier2 ? "atc_class_fallback" : "disease_guardrail",
        );
        if (gr.severity === "CONTRAINDICATED" || gr.severity === "AVOID") lnSev = "BLOCKED";
        else if (lnSev === "CLEAN") lnSev = "CAUTION";
      }
    }

    const combinedTags = new Set([...bTags, ...propTags]);
    for (const hgr of hardGuardrails) {
      const reqT = hgr.required_tags;
      if (
        reqT.every((t) => combinedTags.has(t)) &&
        reqT.some((t) => propTags.has(t)) &&
        reqT.some((t) => bTags.has(t))
      ) {
        const allT1 = reqT.every((t) => bTagsTier1.has(t) || propTagsTier1.has(t));
        const involved = reqT.flatMap((t) => [...(propTagSources.get(t) ?? []), ...(bTagSources.get(t) ?? [])]);
        addAlert(
          hgr.id,
          hgr.severity,
          hgr.message,
          involved.length > 0 ? involved : [...propLabels, ...Array.from(bSet).sort(cmpAscii)],
          null,
          allT1 ? "tier1_monograph" : "atc_class_fallback",
        );
        lnSev = "BLOCKED";
      }
    }

    for (const cgr of atcMatrix.class_guardrails ?? []) {
      const reqT = cgr.required_tags;
      if (
        reqT.every((t) => combinedTags.has(t)) &&
        reqT.some((t) => propTags.has(t)) &&
        reqT.some((t) => bTags.has(t))
      ) {
        const involved = reqT.flatMap((t) => [...(propTagSources.get(t) ?? []), ...(bTagSources.get(t) ?? [])]);
        addAlert(
          cgr.id,
          cgr.severity,
          cgr.message,
          involved.length > 0 ? involved : [...propLabels, ...Array.from(bSet).sort(cmpAscii)],
          cgr.guideline_ref ?? null,
          "atc_class_fallback",
        );
        if (cgr.severity === "CONTRAINDICATED" || cgr.severity === "AVOID") lnSev = "BLOCKED";
        else if (lnSev === "CLEAN") lnSev = "CAUTION";
      }
    }

    if (propTags.has("QT_KNOWN") && bTags.has("QT_KNOWN")) {
      const qtBase = Array.from(new Set(bTagSources.get("QT_KNOWN") ?? [])).sort(cmpAscii);
      const qtProp = Array.from(new Set(propTagSources.get("QT_KNOWN") ?? [])).sort(cmpAscii);
      const qtTier: AlertResolutionTier =
        propTagsTier1.has("QT_KNOWN") && bTagsTier1.has("QT_KNOWN") ? "tier1_monograph" : "atc_class_fallback";
      addAlert(
        `RX_QT_STACKING_${ln.line_id}`,
        "CAUTION_MONITOR",
        `Suma de prolongación QTc en ${ln.line_label} (${qtProp.join(", ")} + ${qtBase.join(", ")}): monitorizar ECG/K+/Mg2+ o preferir alternativa sin efecto QTc.`,
        [...qtProp, ...qtBase],
        null,
        qtTier,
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
          "allergy_guardrail",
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

  const preferred1L = firstLines.filter(({ line }) => String(line.line_kind ?? "") === "1L_preferred");
  const preferred1LClean = preferred1L.length > 0 && preferred1L.every(({ sev }) => sev === "CLEAN");

  const all1lBlocked = firstLines.length > 0 && firstLines.every(({ sev }) => sev === "BLOCKED");
  const any1lBlocked = !preferred1LClean && firstLines.some(({ sev }) => sev === "BLOCKED");
  const any1lCaution = !preferred1LClean && firstLines.some(({ sev }) => sev === "CAUTION");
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

// =============================================================================
// CompiledCubeIndex + WeakMap Memoization (Exact 2-Stage O(1) Screening for N=1,000+)
// =============================================================================

interface ZeroBaselineEntry {
  readonly eval: HypothesisEvaluationResponseV2;
  readonly hasVoi: boolean;
  readonly semProb: Interval;
  readonly semEffBf: number;
  readonly criteriaSummaries: readonly CriteriaEvaluationResponse[];
  readonly rxCoupling: DiseaseRxCouplingSummary;
  readonly extraItems: ExtraEvidenceItem[] | undefined;
  readonly row: ExplorerHypothesisEntry;
}

export interface CompiledCubeIndex {
  readonly cube_version: string;
  readonly disease_count: number;
  readonly catalog: readonly ExplorerConceptCatalogEntry[];
  readonly catById: ReadonlyMap<string, ExplorerConceptCatalogEntry>;
  readonly diseaseToFindingConcepts: ReadonlyMap<string, readonly ExplorerConceptCatalogEntry[]>;
  readonly diseaseToTestConcepts: ReadonlyMap<string, readonly ExplorerConceptCatalogEntry[]>;
  readonly aliases: Readonly<Record<string, string>>;
  readonly impliesEdges: readonly (readonly [string, string, "bidirectional" | "modus_ponens_only"])[];
  readonly ccMap: ReadonlyMap<string, ChiefComplaintSpec>;
  readonly tempoMap: ReadonlyMap<string, OnsetTempoSpec>;
  readonly diseasesBySetting: Readonly<Record<CareSettingDx, readonly string[]>>;
  readonly modifierToDiseases: ReadonlyMap<string, ReadonlySet<string>>;
  readonly vitalPrefillDiseases: ReadonlySet<string>;
  readonly abcdeSensitiveDiseases: ReadonlySet<string>;
  readonly eligibilityScaledDiseases: ReadonlySet<string>;
  readonly coexistencePairsUnique: readonly (readonly [string, string, string])[];
  readonly zeroBaselineBySetting: Record<string, Map<string, ZeroBaselineEntry>>;
}

const CUBE_INDEX_WEAK_CACHE = new WeakMap<DiseaseCubeV2, CompiledCubeIndex>();

function collectPrefillDeps(expr: PrefillExpr | undefined, modKeys: Set<string>, hasVitalOrDemo: { flag: boolean }): void {
  if (!expr) return;
  if (expr.op === "any_of" || expr.op === "all_of") {
    for (const sub of expr.rules ?? []) collectPrefillDeps(sub, modKeys, hasVitalOrDemo);
  } else if ((expr.op === "modifier_bool" || expr.op === "modifier_in") && expr.key) {
    modKeys.add(expr.key);
  } else if (expr.op === "vital" || expr.op === "vital_absent_or" || expr.op === "demographic") {
    hasVitalOrDemo.flag = true;
  }
}

function resolveTempoSslrForDisease(disease: DiseaseEntry, activeTempo: OnsetTempoSpec): Interval | undefined {
  const ov = disease.onset_tempo_overrides?.[activeTempo.tempo_id];
  if (ov) return ov;
  const tp = disease.taxonomy?.temporal_pattern;
  if (tp && activeTempo.temporal_pattern_sslr?.[tp]) return activeTempo.temporal_pattern_sslr[tp];
  return activeTempo.disease_sslr?.[disease.id];
}

export function compileCubeIndex(cube: DiseaseCubeV2): CompiledCubeIndex {
  const ec = cube.explorer_concepts;
  const catalog = buildExplorerConceptCatalog(cube);
  const catById = new Map<string, ExplorerConceptCatalogEntry>(catalog.map((c) => [c.concept_id, c]));
  const diseaseToFindingConcepts = new Map<string, ExplorerConceptCatalogEntry[]>();
  const diseaseToTestConcepts = new Map<string, ExplorerConceptCatalogEntry[]>();
  for (const c of catalog) {
    const dest = c.kind === "finding" ? diseaseToFindingConcepts : diseaseToTestConcepts;
    for (const did of Object.keys(c.disease_targets)) {
      let arr = dest.get(did);
      if (!arr) {
        arr = [];
        dest.set(did, arr);
      }
      arr.push(c);
    }
  }
  const aliases: Record<string, string> = { ...(ec?.concept_aliases ?? {}) };
  const impliesEdges: Array<readonly [string, string, "bidirectional" | "modus_ponens_only"]> = (ec?.concept_relations?.implies ?? [])
    .filter((e) => Boolean(e.from && e.to))
    .map((e) => [e.from, e.to, e.propagation === "modus_ponens_only" ? "modus_ponens_only" : "bidirectional"] as const);
  const ccMap = new Map<string, ChiefComplaintSpec>((ec?.chief_complaints ?? []).map((cc) => [cc.complaint_id, cc]));
  const tempoMap = new Map<string, OnsetTempoSpec>((ec?.onset_tempo_strata ?? []).map((t) => [t.tempo_id, t]));

  const diseases = cube.diseases ?? {};
  const diseasesBySetting: Record<CareSettingDx, string[]> = {
    outpatient: [],
    emergency: [],
    ward: [],
    icu: [],
  };
  const modifierToDiseases = new Map<string, Set<string>>();
  const vitalPrefillDiseases = new Set<string>();
  const abcdeSensitiveDiseases = new Set<string>();
  const eligibilityScaledDiseases = new Set<string>();

  for (const did of Object.keys(diseases).sort(cmpAscii)) {
    const d = diseases[did];
    for (const s of Object.keys(d.pretest_priors_by_setting ?? {}) as CareSettingDx[]) {
      if (diseasesBySetting[s]) diseasesBySetting[s].push(did);
    }
    if (d.clinical_loss_profile?.acute_instability_delay_rate_per_hour && d.clinical_loss_profile.acute_instability_delay_rate_per_hour > 0) {
      abcdeSensitiveDiseases.add(did);
    }
    if (isEligibilityPriorScaled(d)) {
      eligibilityScaledDiseases.add(did);
    }

    const modKeys = new Set<string>();
    for (const ov of d.prior_spectrum_overrides ?? []) modKeys.add(ov.modifier_key);
    for (const f of d.signs_and_symptoms ?? []) {
      for (const ov of f.spectrum_overrides ?? []) modKeys.add(ov.modifier_key);
    }
    for (const t of d.hypothesis_validation_tests ?? []) {
      for (const ov of t.spectrum_overrides ?? []) modKeys.add(ov.modifier_key);
      for (const st of t.strata ?? []) {
        for (const ov of st.spectrum_overrides ?? []) modKeys.add(ov.modifier_key);
      }
    }
    const hasVd = { flag: false };
    for (const crit of d.diagnostic_criteria ?? []) {
      for (const it of crit.items) {
        if (it.prefill_rule) {
          collectPrefillDeps(it.prefill_rule.true_when, modKeys, hasVd);
          collectPrefillDeps(it.prefill_rule.false_when, modKeys, hasVd);
        }
      }
    }
    if (hasVd.flag) vitalPrefillDiseases.add(did);
    for (const mk of modKeys) {
      let s = modifierToDiseases.get(mk);
      if (!s) {
        s = new Set<string>();
        modifierToDiseases.set(mk, s);
      }
      s.add(did);
    }
  }

  const seenPairs = new Set<string>();
  const coexistencePairsUnique: Array<readonly [string, string, string]> = [];
  for (const sid of Object.keys(cube.syndromes ?? {}).sort(cmpAscii)) {
    for (const pair of cube.syndromes[sid].coexistence_pairs ?? []) {
      const [d1, d2] = pair.diseases;
      const key = cmpAscii(d1, d2) <= 0 ? `${d1}|${d2}` : `${d2}|${d1}`;
      if (!seenPairs.has(key)) {
        seenPairs.add(key);
        coexistencePairsUnique.push([d1, d2, pair.clinical_note_es]);
      }
    }
  }

  return {
    cube_version: cube.cube_version,
    disease_count: Object.keys(diseases).length,
    catalog,
    catById,
    diseaseToFindingConcepts,
    diseaseToTestConcepts,
    aliases,
    impliesEdges,
    ccMap,
    tempoMap,
    diseasesBySetting,
    modifierToDiseases,
    vitalPrefillDiseases,
    abcdeSensitiveDiseases,
    eligibilityScaledDiseases,
    coexistencePairsUnique,
    zeroBaselineBySetting: {},
  };
}

export function getOrCompileCubeIndex(cube: DiseaseCubeV2, provided?: CompiledCubeIndex | null): CompiledCubeIndex {
  if (provided) return provided;
  const cached = CUBE_INDEX_WEAK_CACHE.get(cube);
  if (cached && cached.disease_count === Object.keys(cube.diseases).length) return cached;
  const fresh = compileCubeIndex(cube);
  CUBE_INDEX_WEAK_CACHE.set(cube, fresh);
  return fresh;
}

function getZeroBaselineForSetting(
  cube: DiseaseCubeV2,
  idx: CompiledCubeIndex,
  setting: CareSettingDx,
  activeTempo: OnsetTempoSpec | null = null,
): Map<string, ZeroBaselineEntry> {
  const cacheKey = activeTempo ? `${setting}:${activeTempo.tempo_id}` : setting;
  const existing = idx.zeroBaselineBySetting[cacheKey];
  if (existing) return existing;
  const diseases = cube.diseases;
  const largePool = idx.disease_count > 50;
  const map = new Map<string, ZeroBaselineEntry>();
  for (const did of idx.diseasesBySetting[setting] ?? []) {
    const d = diseases[did];
    let extraItems: ExtraEvidenceItem[] | undefined;
    if (activeTempo) {
      const sslr = resolveTempoSslrForDisease(d, activeTempo);
      if (sslr) {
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
    }
    const ev = evaluateHypothesisV2(d, setting, {}, {
      pretestOverride: resolveSubpopPriorOverride(d, setting, null, null),
      cubeVersion: cube.cube_version,
      extraEvidenceItems: extraItems,
      skipVoi: largePool,
      skipAudit: largePool,
    });
    const csums = (d.diagnostic_criteria ?? []).map((crit) =>
      evaluateDiagnosticCriteria(d, crit.id, {}, cube.cube_version),
    );
    const lp = d.clinical_loss_profile!;
    const rxC: DiseaseRxCouplingSummary = {
      effective_rx_line_harm_full_clu: Number(lp.default_tx_harm_full_clu),
      effective_rx_line_harm_emp_clu: Number(lp.default_tx_harm_emp_clu),
      harm_delta_full_clu: 0.0,
      harm_delta_emp_clu: 0.0,
      alerts: [],
      safe_alternative_line_label_es: null,
      all_1l_blocked: false,
    };
    const row = buildExplorerRow(d, ev, ev.posterior_probability, ev.effective_bayes_factor, csums, rxC);
    map.set(did, {
      eval: ev,
      hasVoi: !largePool,
      semProb: ev.posterior_probability,
      semEffBf: ev.effective_bayes_factor,
      criteriaSummaries: csums,
      rxCoupling: rxC,
      extraItems,
      row,
    });
  }
  idx.zeroBaselineBySetting[cacheKey] = map;
  return map;
}

function buildExplorerRow(
  d: DiseaseEntry,
  ev: HypothesisEvaluationResponseV2,
  semProb: Interval,
  semEffBf: number,
  criteriaSummaries: readonly CriteriaEvaluationResponse[],
  rxCoupling: DiseaseRxCouplingSummary,
  catById?: ReadonlyMap<string, ExplorerConceptCatalogEntry>,
): ExplorerHypothesisEntry {
  const fLayerById = new Map<string, SemiologyLayer>(
    (d.signs_and_symptoms ?? []).map((f) => [f.id, findingSemiologyLayer(f)]),
  );

  let subjCnt = 0;
  let vitCnt = 0;
  let physCnt = 0;
  let testCnt = 0;
  let clinicalEvCount = ev.subsumed_evidence.length;
  for (const ae of ev.applied_evidence) {
    if (ae.source_kind === "test") {
      testCnt += 1;
      clinicalEvCount += 1;
    } else if (ae.id.startsWith("hpi_temporal_course:")) {
      subjCnt += 1;
    } else if (ae.id.startsWith("coarse_symptom:")) {
      const cid = ae.id.slice("coarse_symptom:".length);
      const lay = catById?.get(cid)?.semiology_layer ?? "subjective_anamnesis";
      if (lay === "subjective_anamnesis") subjCnt += 1;
      else if (lay === "objective_vitals") vitCnt += 1;
      else physCnt += 1;
      clinicalEvCount += 1;
    } else {
      const lay = fLayerById.get(ae.id) ?? "objective_physical_exam";
      if (lay === "subjective_anamnesis") subjCnt += 1;
      else if (lay === "objective_vitals") vitCnt += 1;
      else physCnt += 1;
      clinicalEvCount += 1;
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
    clinicalEvCount > 0 ||
    ev.pascal_badge.active_red_flags.length > 0 ||
    ev.reason_code === "DEFINITIONAL_GOLD_STANDARD_CONFIRMED" ||
    ev.reason_code === "DEFINITIONAL_EXCLUSION";
  const pM = ev.posterior_mid;
  const st = ev.stakes_clu;
  const evpiClu = Math.min(pM * st.l_fn_clu, (1.0 - pM) * st.l_fp_full_clu);
  const logBf = Math.log(Math.max(1e-12, ev.effective_bayes_factor));
  const semLogBf = Math.log(Math.max(1e-12, semEffBf));
  const status: ExplorerPoolStatus = !hasEvidence
    ? "UNEXPLORED_BACKGROUND"
    : ev.decision === "RULED_OUT_EXCLUDE"
      ? "RULED_OUT_BY_EVIDENCE"
      : "ACTIVE_MATCH";

  return {
    disease_id: d.id,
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
    after_semiology_probability: semProb,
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
    criteria_summaries: criteriaSummaries,
    rx_coupling: rxCoupling,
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
  readonly baselineExternalDrugs?: readonly ExternalBaselineDrugSpec[] | null;
  readonly allergies?: readonly (AllergyId | string)[] | null;
  readonly compiledIndex?: CompiledCubeIndex | null;
  readonly useFastIndex?: boolean;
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

  const useFastIndex = options.useFastIndex !== false;
  const ec = cube.explorer_concepts;
  let idx: CompiledCubeIndex | null = null;
  let catalog: readonly ExplorerConceptCatalogEntry[];
  let catById: ReadonlyMap<string, ExplorerConceptCatalogEntry>;
  let aliases: Readonly<Record<string, string>>;
  let impliesEdges: readonly (readonly [string, string])[];
  let ccMap: ReadonlyMap<string, ChiefComplaintSpec>;
  let tempoMap: ReadonlyMap<string, OnsetTempoSpec>;
  let coexistencePairs: readonly (readonly [string, string, string])[];

  if (useFastIndex) {
    idx = getOrCompileCubeIndex(cube, options.compiledIndex);
    catalog = idx.catalog;
    catById = idx.catById;
    aliases = idx.aliases;
    impliesEdges = idx.impliesEdges;
    ccMap = idx.ccMap;
    tempoMap = idx.tempoMap;
    coexistencePairs = idx.coexistencePairsUnique;
  } else {
    catalog = buildExplorerConceptCatalog(cube);
    catById = new Map(catalog.map((c) => [c.concept_id, c]));
    aliases = ec?.concept_aliases ?? {};
    impliesEdges = (ec?.concept_relations?.implies ?? [])
      .filter((e) => Boolean(e.from && e.to))
      .map((e) => [e.from, e.to] as const);
    ccMap = new Map((ec?.chief_complaints ?? []).map((cc) => [cc.complaint_id, cc]));
    tempoMap = new Map((ec?.onset_tempo_strata ?? []).map((t) => [t.tempo_id, t]));
    const seenP = new Set<string>();
    const pairs: Array<readonly [string, string, string]> = [];
    for (const sid of Object.keys(cube.syndromes ?? {}).sort(cmpAscii)) {
      for (const pair of cube.syndromes[sid].coexistence_pairs ?? []) {
        const [d1, d2] = pair.diseases;
        const pk = cmpAscii(d1, d2) <= 0 ? `${d1}|${d2}` : `${d2}|${d1}`;
        if (!seenP.has(pk)) {
          seenP.add(pk);
          pairs.push([d1, d2, pair.clinical_note_es]);
        }
      }
    }
    coexistencePairs = pairs;
  }

  let activeCc: ChiefComplaintSpec | null = null;
  if (options.chiefComplaintId && options.chiefComplaintId !== "cc_open_pool") {
    const found = ccMap.get(options.chiefComplaintId);
    if (!found) {
      throw new Error(`Unknown chief_complaint_id '${options.chiefComplaintId}'`);
    }
    activeCc = found;
  }
  const normalizedCcId = activeCc ? activeCc.complaint_id : "cc_open_pool";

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

  // Resolve concept_aliases and merge derived vital findings (explicit findings override vitals)
  const cFindings: Record<string, FindingObservationState> = {};
  for (const [k, v] of Object.entries(vitalsSummary.derived_concept_findings)) {
    const ck = aliases[k] ?? k;
    cFindings[ck] = v;
  }
  for (const [k, v] of Object.entries(options.conceptFindings ?? {})) {
    const ck = aliases[k] ?? k;
    if (v !== "unknown" && v !== null && v !== undefined) {
      cFindings[ck] = v;
    }
  }

  // 0B. Formal DAG concept_relations.implies expansion (Modus Ponens & optional Modus Tollens; asymmetric!)
  if (impliesEdges.length > 0) {
    for (let iter = 0; iter <= impliesEdges.length; iter++) {
      let changed = false;
      for (const [src, dst, propMode] of impliesEdges) {
        const sVal = cFindings[src];
        const dVal = cFindings[dst];
        if (sVal === "present" && dVal !== "present" && dVal !== "absent") {
          cFindings[dst] = "present";
          changed = true;
        } else if (propMode !== "modus_ponens_only" && dVal === "absent" && sVal !== "present" && sVal !== "absent") {
          cFindings[src] = "absent";
          changed = true;
        }
      }
      if (!changed) break;
    }
  }

  const cTests: Record<string, TestResultInput> = {};
  for (const [k, v] of Object.entries(options.conceptTests ?? {})) {
    const ck = aliases[k] ?? k;
    if (v !== "not_done" && v !== "unknown" && v !== null && v !== undefined) {
      cTests[ck] = v;
    }
  }
  const pdf: Record<string, Record<string, FindingObservationState>> = {};
  const pdt: Record<string, Record<string, TestResultInput>> = {};
  const coarseByDid: Record<string, Array<{ cid: string; val: "present" | "absent"; spec: NonNullable<ExplorerConceptCatalogEntry["coarse_evidence_targets"]>[string] }>> = {};

  // 1. Fan-out findings (atomic targets + declarative coarse_evidence_targets)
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
    if (entry.coarse_evidence_targets) {
      for (const did of Object.keys(entry.coarse_evidence_targets).sort(cmpAscii)) {
        const spec = entry.coarse_evidence_targets[did];
        if (val === "absent" && !spec.lr_neg) continue;
        coarseByDid[did] = coarseByDid[did] ?? [];
        coarseByDid[did].push({ cid, val, spec });
      }
    }
  }

  // 2. Fan-out tests (skip incompatible result_mode on mixed shared test concepts instead of crashing pool)
  for (const cid of Object.keys(cTests).sort(cmpAscii)) {
    const val = cTests[cid];
    if (val === "not_done" || val === "unknown" || val === null || val === undefined) continue;
    const entry = catById.get(cid);
    if (!entry || entry.kind !== "test") {
      throw new Error(`Unknown explorer test concept '${cid}'`);
    }
    for (const [did, nativeId] of Object.entries(entry.disease_targets)) {
      const targetTest = (cube.diseases[did]?.hypothesis_validation_tests ?? []).find((t) => t.id === nativeId);
      const tMode = targetTest?.result_mode ?? "binary";
      if (typeof val === "number" && tMode === "binary") continue;
      if (typeof val === "object" && val !== null && tMode !== "dynamic_delta") continue;
      if (
        typeof val === "string" &&
        val !== "positive" &&
        val !== "negative" &&
        val !== "indeterminate" &&
        (tMode === "binary" || !(targetTest?.strata ?? []).some((s) => s.stratum_id === val))
      ) {
        continue;
      }
      pdt[did] = pdt[did] ?? {};
      pdt[did][nativeId] = val;
    }
  }

  const ageYears = cleanNum(options.demographics?.age_years);
  const abcdeCritical = vitalsSummary.abcde_critical;
  const diseases = cube.diseases;
  const allowedSet = options.diseaseFilterIds ? new Set(options.diseaseFilterIds) : null;
  const hasRxInputs =
    (options.baselineDrugIds?.length ?? 0) > 0 ||
    (options.baselineExternalDrugs?.length ?? 0) > 0 ||
    (options.allergies?.length ?? 0) > 0;

  const baseCandidates = idx ? idx.diseasesBySetting[setting] ?? [] : Object.keys(diseases).sort(cmpAscii);
  const candidateIds = baseCandidates.filter(
    (did) =>
      (!allowedSet || allowedSet.has(did)) &&
      Boolean(diseases[did]?.pretest_priors_by_setting?.[setting]) &&
      isDiseaseBiologicallyEligible(diseases[did], options.demographics, effModifiers as PatientModifiers),
  );

  // 2B. Identify touched diseases & run declarative criteria prefill
  let touchedIds: Set<string>;
  let mergedCriteria: Record<string, Record<string, CriteriaItemAnswer>>;
  if (useFastIndex && idx) {
    touchedIds = new Set<string>([
      ...Object.keys(pdf),
      ...Object.keys(pdt),
      ...Object.keys(coarseByDid),
      ...Object.keys(options.perDiseaseCriteria ?? {}),
    ]);
    for (const [mk, mv] of Object.entries(effModifiers)) {
      if (mv !== undefined && mv !== null && mv !== "unknown") {
        for (const did of idx.modifierToDiseases.get(mk) ?? []) touchedIds.add(did);
      }
    }
    if (options.bedsideVitals || options.demographics) {
      for (const did of idx.vitalPrefillDiseases) touchedIds.add(did);
    }
    if (abcdeCritical) {
      for (const did of idx.abcdeSensitiveDiseases) touchedIds.add(did);
    }
    if (resolveEffectiveAgeDays(options.demographics) !== null || effModifiers.pregnancy === true) {
      for (const did of idx.eligibilityScaledDiseases) touchedIds.add(did);
    }
    const candSet = new Set(candidateIds);
    const prefillTargets = Array.from(touchedIds).filter((did) => candSet.has(did));
    mergedCriteria = deriveCriteriaPrefill(
      cube,
      setting,
      pdf,
      pdt,
      effModifiers as PatientModifiers,
      options.demographics,
      options.bedsideVitals,
      options.perDiseaseCriteria,
      prefillTargets,
    );
    for (const did of Object.keys(mergedCriteria)) touchedIds.add(did);
  } else {
    touchedIds = new Set(candidateIds);
    mergedCriteria = deriveCriteriaPrefill(
      cube,
      setting,
      pdf,
      pdt,
      effModifiers as PatientModifiers,
      options.demographics,
      options.bedsideVitals,
      options.perDiseaseCriteria,
    );
  }

  // 3. Stage 1: Exact screening across all candidate diseases (O(1) baseline reuse for untouched, incl. cached tempo & Rx-clean!)
  const zeroBase = useFastIndex && idx ? getZeroBaselineForSetting(cube, idx, setting, activeTempo) : null;
  const largePool = Object.keys(diseases).length > 50;
  const evals = new Map<string, HypothesisEvaluationResponseV2>();
  const evalHasVoi = new Map<string, boolean>();
  const semProbs = new Map<string, Interval>();
  const semBfs = new Map<string, number>();
  const rxCouplings = new Map<string, DiseaseRxCouplingSummary>();
  const criteriaSummariesByDid = new Map<string, readonly CriteriaEvaluationResponse[]>();
  const extraItemsByDid = new Map<string, ExtraEvidenceItem[] | undefined>();
  const rxArgsByDid = new Map<string, readonly [number | undefined, number | undefined]>();

  for (const did of candidateIds) {
    const d = diseases[did];
    const zb = zeroBase?.get(did);
    let precomputedRxC: DiseaseRxCouplingSummary | null = null;
    if (useFastIndex && !touchedIds.has(did) && zb) {
      if (!hasRxInputs) {
        evals.set(did, zb.eval);
        evalHasVoi.set(did, zb.hasVoi);
        semProbs.set(did, zb.semProb);
        semBfs.set(did, zb.semEffBf);
        criteriaSummariesByDid.set(did, zb.criteriaSummaries);
        rxCouplings.set(did, zb.rxCoupling);
        extraItemsByDid.set(did, zb.extraItems);
        rxArgsByDid.set(did, [undefined, undefined]);
        continue;
      }
      precomputedRxC = estimateDiseaseRxCoupling(d, setting, options.baselineDrugIds, options.allergies, {
        baselineExternalDrugs: options.baselineExternalDrugs,
        cube,
      });
      if (
        precomputedRxC.alerts.length === 0 &&
        precomputedRxC.harm_delta_full_clu === 0 &&
        precomputedRxC.harm_delta_emp_clu === 0 &&
        !precomputedRxC.all_1l_blocked &&
        precomputedRxC.safe_alternative_line_label_es === null
      ) {
        evals.set(did, zb.eval);
        evalHasVoi.set(did, zb.hasVoi);
        semProbs.set(did, zb.semProb);
        semBfs.set(did, zb.semEffBf);
        criteriaSummariesByDid.set(did, zb.criteriaSummaries);
        rxCouplings.set(did, zb.rxCoupling);
        extraItemsByDid.set(did, zb.extraItems);
        rxArgsByDid.set(did, [undefined, undefined]);
        continue;
      }
    }

    let extraItems: ExtraEvidenceItem[] | undefined;
    if (activeTempo) {
      const sslr = resolveTempoSslrForDisease(d, activeTempo);
      if (sslr) {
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
    }
    const dCoarse = coarseByDid[did];
    if (dCoarse && dCoarse.length > 0) {
      const dNativePresent = pdf[did] ?? {};
      for (const cItem of dCoarse) {
        if (
          cItem.val === "present" &&
          (cItem.spec.subsumed_by_native_findings ?? []).some((nf) => dNativePresent[nf] === "present")
        ) {
          continue;
        }
        const lrRaw = cItem.val === "present" ? cItem.spec.lr_pos : cItem.spec.lr_neg;
        if (!lrRaw) continue;
        extraItems = extraItems ?? [];
        extraItems.push({
          id: `coarse_symptom:${cItem.cid}`,
          source_kind: "finding",
          state: cItem.val,
          axis: cItem.spec.axis,
          r_g: Number(cItem.spec.r_g ?? 0.0),
          lr_used: { low: Number(lrRaw.low), high: Number(lrRaw.high) },
          beta: SKJ_BETA_SEMIOLOGY,
          eta: GRADE_EPIST_ETA[cItem.spec.evidence_grade ?? "B"],
          e_spec: 0.0,
        });
      }
    }
    extraItemsByDid.set(did, extraItems);

    let rxC: DiseaseRxCouplingSummary;
    let rxFull: number | undefined;
    let rxEmp: number | undefined;
    if (hasRxInputs) {
      rxC =
        precomputedRxC ??
        estimateDiseaseRxCoupling(d, setting, options.baselineDrugIds, options.allergies, {
          baselineExternalDrugs: options.baselineExternalDrugs,
          cube,
        });
      rxFull = rxC.effective_rx_line_harm_full_clu;
      rxEmp = rxC.effective_rx_line_harm_emp_clu;
    } else if (zb) {
      rxC = zb.rxCoupling;
    } else {
      const lp = d.clinical_loss_profile!;
      rxC = {
        effective_rx_line_harm_full_clu: Number(lp.default_tx_harm_full_clu),
        effective_rx_line_harm_emp_clu: Number(lp.default_tx_harm_emp_clu),
        harm_delta_full_clu: 0.0,
        harm_delta_emp_clu: 0.0,
        alerts: [],
        safe_alternative_line_label_es: null,
        all_1l_blocked: false,
      };
    }
    rxCouplings.set(did, rxC);
    rxArgsByDid.set(did, [rxFull, rxEmp]);

    const subpopPrior = resolveSubpopPriorOverride(d, setting, options.demographics, effModifiers as PatientModifiers);
    const stage1SkipVoi = useFastIndex && (largePool || touchedIds.size > 15);
    const ev = evaluateHypothesisV2(d, setting, pdt[did] ?? {}, {
      findingResults: pdf[did],
      patientModifiers: effModifiers as PatientModifiers,
      criteriaAnswers: mergedCriteria[did],
      pretestOverride: subpopPrior,
      rxLineHarmFullClu: rxFull,
      rxLineHarmEmpClu: rxEmp,
      cubeVersion: cube.cube_version,
      ageYears,
      informantReliability,
      abcdeCritical,
      extraEvidenceItems: extraItems,
      skipVoi: stage1SkipVoi,
      skipAudit: stage1SkipVoi,
    });
    evals.set(did, ev);
    evalHasVoi.set(did, !stage1SkipVoi);

    if (pdt[did] && Object.keys(pdt[did]).length > 0) {
      const semHc = runHcclr(d, setting, {}, pdf[did], effModifiers as PatientModifiers, subpopPrior, {
        ageYears,
        informantReliability,
        extraEvidenceItems: extraItems,
      });
      semProbs.set(did, semHc.posterior_probability);
      semBfs.set(did, semHc.effective_bayes_factor);
    } else {
      semProbs.set(did, ev.posterior_probability);
      semBfs.set(did, ev.effective_bayes_factor);
    }

    const dCritAns = mergedCriteria[did];
    if ((!dCritAns || Object.keys(dCritAns).length === 0) && zb) {
      criteriaSummariesByDid.set(did, zb.criteriaSummaries);
    } else {
      const csums: CriteriaEvaluationResponse[] = [];
      for (const crit of d.diagnostic_criteria ?? []) {
        const validCIds = new Set(crit.items.map((it) => it.id));
        const scoped: Record<string, CriteriaItemAnswer> = {};
        for (const [k, v] of Object.entries(dCritAns ?? {})) {
          if (validCIds.has(k)) scoped[k] = v;
        }
        csums.push(evaluateDiagnosticCriteria(d, crit.id, scoped, cube.cube_version));
      }
      criteriaSummariesByDid.set(did, csums);
    }
  }

  // 4. Preliminary partition to identify Stage-2 VoI targetSet
  const activeIdsPre: string[] = [];
  const ruledOutIdsPre = new Set<string>();
  const evpiByDid = new Map<string, number>();
  for (const did of candidateIds) {
    const ev = evals.get(did)!;
    let clinicalEvCount = ev.subsumed_evidence.length;
    for (const ae of ev.applied_evidence) {
      if (!ae.id.startsWith("hpi_temporal_course:")) clinicalEvCount += 1;
    }
    const hasEv =
      clinicalEvCount > 0 ||
      ev.pascal_badge.active_red_flags.length > 0 ||
      ev.reason_code === "DEFINITIONAL_GOLD_STANDARD_CONFIRMED" ||
      ev.reason_code === "DEFINITIONAL_EXCLUSION";
    const pM = ev.posterior_mid;
    const st = ev.stakes_clu;
    evpiByDid.set(did, Math.min(pM * st.l_fn_clu, (1.0 - pM) * st.l_fp_full_clu));
    if (hasEv) {
      if (ev.decision === "RULED_OUT_EXCLUDE") ruledOutIdsPre.add(did);
      else activeIdsPre.push(did);
    }
  }

  let targetIds: string[];
  if (activeCc && activeCc.focus_disease_ids.length > 0) {
    const ccOpen = activeCc.focus_disease_ids.filter((did) => evals.has(did) && !ruledOutIdsPre.has(did));
    const combined = Array.from(new Set([...activeIdsPre, ...ccOpen])).sort(cmpAscii);
    targetIds = combined.length > 0 ? combined : Array.from(evals.keys()).sort(cmpAscii);
  } else if (activeIdsPre.length > 0) {
    targetIds = Array.from(new Set(activeIdsPre)).sort(cmpAscii);
  } else {
    targetIds = Array.from(evals.keys()).sort(cmpAscii);
  }

  // Evidence-specificity tiering (Tier 0 = specific positive finding/test, red flag, strong clinicalLogBf >= 0.85,
  // active chief complaint, or RED/BLUE; Tier 1 = coarse-only hitchhiker) for clean ranking & relevance-weighted ENBS!
  const activeCcFocusSet = new Set<string>(
    activeCc && activeCc.complaint_id !== "cc_open_pool" ? (activeCc.focus_disease_ids ?? []) : [],
  );
  const evidenceTierByDid = new Map<string, number>();
  const clinicalLogBfByDid = new Map<string, number>();
  const activeIdsPreSet = new Set<string>(activeIdsPre);
  const nonSpecificSystemicIds = new Set<string>(["fever_gt_38", "tachycardia_gt_100", "fever_or_hypothermia"]);
  let tier0ActiveCount = 0;
  for (const did of candidateIds) {
    const ev = evals.get(did)!;
    let hasSpecificPos = ev.reason_code === "DEFINITIONAL_GOLD_STANDARD_CONFIRMED";
    let clinLogBf = 0.0;
    let posClinicalEvCount = 0;
    for (const ae of ev.applied_evidence) {
      if (ae.id.startsWith("hpi_temporal_course:")) continue;
      const aeLog = ae.beta_skj * ae.weight_euler * 0.5 * (Math.log(ae.lr_used.low) + Math.log(ae.lr_used.high));
      clinLogBf += aeLog;
      if (ae.lr_used.low * ae.lr_used.high > 1.01) {
        posClinicalEvCount += 1;
        if (!ae.id.startsWith("coarse_symptom:") && !nonSpecificSystemicIds.has(ae.id)) {
          hasSpecificPos = true;
        }
      }
    }
    const isTier0 =
      hasSpecificPos ||
      ev.pascal_badge.active_red_flags.length > 0 ||
      (posClinicalEvCount >= 2 && clinLogBf >= 0.60) ||
      clinLogBf >= 0.95 ||
      activeCcFocusSet.has(did) ||
      ev.decision === "EMPIRIC_TREAT_AND_TEST" ||
      ev.decision === "RULED_IN_TREAT";
    evidenceTierByDid.set(did, isTier0 ? 0 : 1);
    clinicalLogBfByDid.set(did, clinLogBf);
    if (isTier0 && activeIdsPreSet.has(did)) tier0ActiveCount += 1;
  }

  let maxTargetLogBf = 0.85;
  for (const did of targetIds) {
    const lb = clinicalLogBfByDid.get(did) ?? 0.0;
    if (lb > maxTargetLogBf) maxTargetLogBf = lb;
  }
  const relWeightByDid = new Map<string, number>();
  for (const did of targetIds) {
    if (tier0ActiveCount === 0 || evidenceTierByDid.get(did) === 0) {
      relWeightByDid.set(did, 1.0);
    } else {
      const lb = Math.max(0.0, clinicalLogBfByDid.get(did) ?? 0.0);
      relWeightByDid.set(did, 0.20 * Math.min(1.0, Math.max(0.05, lb) / maxTargetLogBf));
    }
  }

  // Stage 2: Exact VoI + 2-Step Bellman on Relevance-Weighted Top-8 Posterior U Top-12 EVPI (bounded <=20 targets even at N=1,211!)
  let voiTargetIds: string[];
  if (targetIds.length > 15 && largePool) {
    const topByPost = targetIds
      .slice()
      .sort((a, b) => {
        const wa = (evals.get(a)?.posterior_mid ?? 0) * (relWeightByDid.get(a) ?? 1.0);
        const wb = (evals.get(b)?.posterior_mid ?? 0) * (relWeightByDid.get(b) ?? 1.0);
        const diff = wb - wa;
        return diff !== 0 ? diff : cmpAscii(a, b);
      })
      .slice(0, 8);
    const topByEvpi = targetIds
      .slice()
      .sort((a, b) => {
        const wa = (evpiByDid.get(a) ?? 0) * (relWeightByDid.get(a) ?? 1.0);
        const wb = (evpiByDid.get(b) ?? 0) * (relWeightByDid.get(b) ?? 1.0);
        const diff = wb - wa;
        return diff !== 0 ? diff : cmpAscii(a, b);
      })
      .slice(0, 12);
    voiTargetIds = Array.from(new Set([...topByPost, ...topByEvpi])).sort(cmpAscii);
  } else {
    voiTargetIds = targetIds;
  }
  const targetSet = new Set<string>(voiTargetIds);

  if (useFastIndex) {
    for (const did of voiTargetIds) {
      if (!evalHasVoi.get(did)) {
        const [rxFull, rxEmp] = rxArgsByDid.get(did) ?? [undefined, undefined];
        evals.set(
          did,
          evaluateHypothesisV2(diseases[did], setting, pdt[did] ?? {}, {
            findingResults: pdf[did],
            patientModifiers: effModifiers as PatientModifiers,
            criteriaAnswers: mergedCriteria[did],
            pretestOverride: resolveSubpopPriorOverride(diseases[did], setting, options.demographics, effModifiers as PatientModifiers),
            rxLineHarmFullClu: rxFull,
            rxLineHarmEmpClu: rxEmp,
            cubeVersion: cube.cube_version,
            ageYears,
            informantReliability,
            abcdeCritical,
            extraEvidenceItems: extraItemsByDid.get(did),
            skipVoi: false,
            skipAudit: false,
          }),
        );
        evalHasVoi.set(did, true);
      }
    }
  }

  // 4B. Build final partitioned rows
  const activeHypotheses: ExplorerHypothesisEntry[] = [];
  const ruledOutHypotheses: ExplorerHypothesisEntry[] = [];
  const backgroundHypotheses: ExplorerHypothesisEntry[] = [];

  for (const did of candidateIds) {
    const zb = zeroBase?.get(did);
    const row =
      useFastIndex && !touchedIds.has(did) && !targetSet.has(did) && zb
        ? zb.row
        : buildExplorerRow(
            diseases[did],
            evals.get(did)!,
            semProbs.get(did)!,
            semBfs.get(did)!,
            criteriaSummariesByDid.get(did) ?? [],
            rxCouplings.get(did)!,
            catById,
          );
    if (row.pool_status === "ACTIVE_MATCH") activeHypotheses.push(row);
    else if (row.pool_status === "RULED_OUT_BY_EVIDENCE") ruledOutHypotheses.push(row);
    else backgroundHypotheses.push(row);
  }

  activeHypotheses.sort((a, b) => {
    const dp = DEC_PRIO[a.decision] - DEC_PRIO[b.decision];
    if (dp !== 0) return dp;
    const tp = (evidenceTierByDid.get(a.disease_id) ?? 1) - (evidenceTierByDid.get(b.disease_id) ?? 1);
    if (tp !== 0) return tp;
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

  // 5. Coexistence alerts across all syndromes (strictly active evidence-supported pairs only!)
  const activeById = new Map(activeHypotheses.map((h) => [h.disease_id, h]));
  const coexistenceAlerts: Array<{ readonly diseases: readonly [string, string]; readonly clinical_note_es: string }> = [];
  for (const [d1, d2, noteEs] of coexistencePairs) {
    const h1 = activeById.get(d1);
    const h2 = activeById.get(d2);
    const e1 = evals.get(d1);
    const e2 = evals.get(d2);
    if (h1 && h2 && e1 && e2 && h1.log_bayes_factor > 0.0 && h2.log_bayes_factor > 0.0) {
      const a1 =
        e1.posterior_mid >= e1.stakes_clu.p_star ||
        e1.decision === "RULED_IN_TREAT" ||
        e1.decision === "EMPIRIC_TREAT_AND_TEST";
      const a2 =
        e2.posterior_mid >= e2.stakes_clu.p_star ||
        e2.decision === "RULED_IN_TREAT" ||
        e2.decision === "EMPIRIC_TREAT_AND_TEST";
      if (a1 && a2) {
        coexistenceAlerts.push({ diseases: [d1, d2], clinical_note_es: noteEs });
      }
    }
  }

  // 6. Pool-Wide Joint ENBS for Next Discriminating Subjective, Objective & Test Actions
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

  const targetFindingVoi = new Map<string, Map<string, (typeof evals extends Map<string, infer V> ? V : never)["recommended_next_findings"][number]>>();
  const targetTestVoi = new Map<string, Map<string, (typeof evals extends Map<string, infer V> ? V : never)["recommended_next_tests"][number]>>();
  for (const did of targetSet) {
    const ev = evals.get(did)!;
    targetFindingVoi.set(did, new Map(ev.recommended_next_findings.map((r) => [r.id, r])));
    targetTestVoi.set(did, new Map(ev.recommended_next_tests.map((r) => [r.id, r])));
  }

  let findingCandidates: Iterable<ExplorerConceptCatalogEntry>;
  let testCandidates: Iterable<ExplorerConceptCatalogEntry>;
  if (useFastIndex && idx) {
    const fSet = new Set<ExplorerConceptCatalogEntry>();
    const tSet = new Set<ExplorerConceptCatalogEntry>();
    for (const did of targetSet) {
      for (const c of idx.diseaseToFindingConcepts.get(did) ?? []) fSet.add(c);
      for (const c of idx.diseaseToTestConcepts.get(did) ?? []) tSet.add(c);
    }
    findingCandidates = fSet;
    testCandidates = tSet;
  } else {
    findingCandidates = catalog;
    testCandidates = catalog;
  }

  const recommendedPoolFindings: ExplorerPoolActionRec[] = [];
  for (const c of findingCandidates) {
    if (c.kind !== "finding" || doneFindingCids.has(c.concept_id)) continue;
    let sumEvsi = 0.0;
    let maxBurden = 0.0;
    const covered: string[] = [];
    for (const did of Object.keys(c.disease_targets).sort(cmpAscii)) {
      if (!targetSet.has(did)) continue;
      const match = targetFindingVoi.get(did)?.get(c.disease_targets[did]);
      if (match) {
        const wRel = relWeightByDid.get(did) ?? 1.0;
        sumEvsi += wRel * match.evsi_pascal_clu;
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
      const match = targetTestVoi.get(did)?.get(b.disease_targets[did]);
      if (match) {
        const wRel = relWeightByDid.get(did) ?? 1.0;
        sumEvsi += wRel * match.evsi_pascal_clu;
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

  // Shared-test deduplication & joint ENBS aggregation (no duplicate concept_id!)
  for (const c of testCandidates) {
    if (c.kind !== "test" || doneTestCids.has(c.concept_id)) continue;
    let sumEvsi = 0.0;
    let maxBurden = 0.0;
    let sumEnbs2 = 0.0;
    const covered: string[] = [];
    let turnaroundH = c.turnaround_hours;
    let invasiveness = c.invasiveness;
    for (const did of Object.keys(c.disease_targets).sort(cmpAscii)) {
      if (!targetSet.has(did)) continue;
      const match = targetTestVoi.get(did)?.get(c.disease_targets[did]);
      if (match) {
        const wRel = relWeightByDid.get(did) ?? 1.0;
        sumEvsi += wRel * match.evsi_pascal_clu;
        maxBurden = Math.max(maxBurden, match.test_burden_clu);
        sumEnbs2 += wRel * match.enbs_2step_clu;
        covered.push(did);
        turnaroundH = match.turnaround_hours;
        invasiveness = match.invasiveness;
      }
    }
    if (covered.length > 0) {
      const jointEnbs = covered.length === 1 ? sumEnbs2 : sumEvsi - maxBurden;
      recommendedPoolTests.push({
        concept_id: c.concept_id,
        label_es: c.label_es,
        kind: "test",
        semiology_layer: "diagnostic_test",
        exam_system: "diagnostic_test",
        exam_technique: "diagnostic_test",
        domain: c.domain,
        is_bundle: covered.length >= 2,
        diseases_informed: covered,
        joint_evsi_clu: sumEvsi,
        shared_burden_clu: maxBurden,
        joint_enbs_clu: jointEnbs,
        turnaround_hours: turnaroundH,
        invasiveness,
        is_actionable: jointEnbs > 0.0,
      });
    }
  }
  recommendedPoolTests.sort((a, b) => {
    if (b.joint_enbs_clu !== a.joint_enbs_clu) return b.joint_enbs_clu - a.joint_enbs_clu;
    return cmpAscii(a.concept_id, b.concept_id);
  });

  // Semiology coverage summary
  const { rxCatalog, atcMatrix } = resolveRxContract(cube);
  let activeAntecedents = 0;
  for (const val of Object.values(effModifiers)) {
    if (
      (typeof val === "boolean" && val) ||
      (typeof val === "string" && val !== "" && val !== "none" && val !== "unknown" && val !== "immunocompetent")
    ) {
      activeAntecedents += 1;
    }
  }
  activeAntecedents += (options.baselineDrugIds ?? []).filter((d) => Boolean(rxCatalog[d])).length;
  activeAntecedents += (options.baselineExternalDrugs ?? []).length;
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

  // 7. Unique mandatory STAT actions across active hypotheses + vital/ABCDE STAT alerts + oncology rx_safety_baseline
  const seenStat = new Set<string>();
  const statActions: MandatoryStatActionSpec[] = [];
  for (const va of vitalsSummary.stat_vital_alerts) {
    if (!seenStat.has(va.id)) {
      seenStat.add(va.id);
      statActions.push(va);
    }
  }
  const hasMyeloTherapyMod =
    effModifiers.antineoplastic_therapy === "cdk4_6_inhibitor" ||
    effModifiers.antineoplastic_therapy === "cytotoxic_chemo" ||
    effModifiers.antineoplastic_therapy === "targeted_tki_her2_vegf" ||
    effModifiers.antineoplastic_therapy === "other_antineoplastic";
  let hasMyeloExternalRx = false;
  for (const ext of options.baselineExternalDrugs ?? []) {
    const inferred = inferTagsFromAtc(ext.atc, atcMatrix);
    if (
      inferred.has("MYELOSUPPRESSIVE") ||
      inferred.has("CDK4_6_INHIBITOR") ||
      (ext.tags ?? []).some((t) => t === "MYELOSUPPRESSIVE" || t === "CDK4_6_INHIBITOR")
    ) {
      hasMyeloExternalRx = true;
      break;
    }
  }
  const hasAcuteGiOrFeverTrigger =
    cFindings["concept_diarrhea_acute"] === "present" ||
    cFindings["concept_dehydration_signs"] === "present" ||
    cFindings["concept_fever"] === "present" ||
    cFindings["concept_fever_refractory"] === "present";
  if ((hasMyeloTherapyMod || hasMyeloExternalRx) && hasAcuteGiOrFeverTrigger) {
    const oncoStatId = "stat_oncology_myelosuppressive_workup";
    if (!seenStat.has(oncoStatId)) {
      seenStat.add(oncoStatId);
      statActions.push({
        id: oncoStatId,
        name: "Terapia antineoplásica mielosupresora: solicitar hemograma con RAN + creatinina/ionograma (K+/Mg2+)",
        category: "rx_safety_baseline",
        reason_es:
          "Paciente bajo tratamiento antineoplásico mielosupresor (ej. inhibidor CDK4/6 o citotóxico) con diarrea/deshidratación o fiebre: verificar recuento absoluto de neutrófilos (RAN) para descartar neutropenia, evaluar función renal/electrolitos y evitar inhibidores/inductores potentes de CYP3A4.",
        turnaround_hours: 0.5,
        feeds_pascal_rx_labs: ["gfr_ml_min", "potassium_meq_l", "magnesium_mg_dl", "platelets_k"],
      });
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
