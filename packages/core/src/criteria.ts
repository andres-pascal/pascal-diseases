/**
 * PASCAL-Dx v2.0.0 — Deterministic Diagnostic Criteria & Clinical Score Evaluator
 * Strictly enforces the No-Imputation Axiom for `unknown` items.
 */

import { CUBE_VERSION } from "./constants.ts";
import { computeAuditEnvelope } from "./sha256.ts";
import type {
  CriteriaEvaluationResponse,
  CriteriaItemAnswer,
  CriteriaRule,
  DiagnosticCriteriaItem,
  DiseaseEntry,
} from "./types.ts";

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function evalCategoricalRuleBounds(
  rule: CriteriaRule,
  items: readonly DiagnosticCriteriaItem[],
  pessMap: ReadonlyMap<string, boolean>,
  optMap: ReadonlyMap<string, boolean>,
  minScore: number,
  maxScore: number,
): { guaranteed: boolean; possible: boolean } {
  const reqIds = new Set(rule.required_item_ids ?? []);
  const exclIds = new Set(rule.excluded_item_ids ?? []);
  for (const rid of reqIds) {
    if (exclIds.has(rid)) return { guaranteed: false, possible: false };
  }

  let guaranteed = true;
  let possible = true;

  for (const reqId of reqIds) {
    if (!pessMap.get(reqId)) guaranteed = false;
    if (!optMap.get(reqId)) possible = false;
  }
  for (const exId of exclIds) {
    if (optMap.get(exId)) guaranteed = false;
    if (pessMap.get(exId)) possible = false;
  }
  for (const greq of rule.group_requirements ?? []) {
    let cntPess = 0;
    let cntOpt = 0;
    for (const it of items) {
      if (it.group === greq.group) {
        if (pessMap.get(it.id)) cntPess += 1;
        if (optMap.get(it.id)) cntOpt += 1;
      }
    }
    if (cntPess < greq.min_count) guaranteed = false;
    if (cntOpt < greq.min_count) possible = false;
  }
  if (rule.min_score !== undefined) {
    if (minScore < rule.min_score) guaranteed = false;
    if (maxScore < rule.min_score) possible = false;
  }
  if (rule.max_score !== undefined) {
    if (maxScore > rule.max_score) guaranteed = false;
    if (minScore > rule.max_score) possible = false;
  }
  return { guaranteed, possible };
}

export function evaluateDiagnosticCriteria(
  disease: DiseaseEntry,
  criteriaId: string,
  answers: Readonly<Record<string, CriteriaItemAnswer>>,
  cubeVersion: string = CUBE_VERSION,
): CriteriaEvaluationResponse {
  const crit = (disease.diagnostic_criteria ?? []).find((c) => c.id === criteriaId);
  if (!crit) {
    throw new Error(`Unknown criteria_id '${criteriaId}' for disease '${disease.id}'`);
  }

  const items = crit.items;
  const validIds = new Set(items.map((it) => it.id));
  for (const [k, v] of Object.entries(answers)) {
    if (!validIds.has(k)) {
      throw new Error(`Unknown criteria item '${k}' in '${criteriaId}'`);
    }
    if (v !== "true" && v !== "false" && v !== "unknown") {
      throw new Error(`Invalid answer '${v}' for criteria item '${k}'`);
    }
  }

  const missing: string[] = [];
  const pessMap = new Map<string, boolean>();
  const optMap = new Map<string, boolean>();
  const hasPoints = items.some((it) => it.points !== undefined);
  let minScore = 0.0;
  let maxScore = 0.0;

  for (const it of items) {
    const ans: CriteriaItemAnswer = answers[it.id] ?? "unknown";
    const pts = Number(it.points ?? 0.0);
    if (ans === "true") {
      pessMap.set(it.id, true);
      optMap.set(it.id, true);
      minScore += pts;
      maxScore += pts;
    } else if (ans === "false") {
      pessMap.set(it.id, false);
      optMap.set(it.id, false);
    } else {
      pessMap.set(it.id, false);
      optMap.set(it.id, true);
      if (pts >= 0.0) maxScore += pts;
      else minScore += pts;
      missing.push(it.id);
    }
  }

  const scoreInterval = hasPoints ? { low: minScore, high: maxScore } : null;
  const matched: string[] = [];
  const possible: string[] = [];
  const actions: string[] = [];

  let status: "DETERMINATE" | "INDETERMINATE_MISSING_ITEMS" | "NOT_MET";

  if (crit.criteria_type === "point_score") {
    for (const rule of crit.evaluation_rules) {
      const rLo = rule.min_score ?? -1e9;
      const rHi = rule.max_score ?? 1e9;
      if (minScore >= rLo && maxScore <= rHi) {
        matched.push(rule.classification);
        possible.push(rule.classification);
        actions.push(rule.clinical_action);
      } else if (maxScore >= rLo && minScore <= rHi) {
        possible.push(rule.classification);
      }
    }
    const sameList =
      matched.length === possible.length && matched.every((v, idx) => v === possible[idx]);
    if (matched.length >= 1 && sameList) status = "DETERMINATE";
    else if (possible.length >= 1) status = "INDETERMINATE_MISSING_ITEMS";
    else status = "NOT_MET";
  } else {
    for (const rule of crit.evaluation_rules) {
      const { guaranteed, possible: poss } = evalCategoricalRuleBounds(rule, items, pessMap, optMap, minScore, maxScore);
      if (guaranteed && poss) {
        matched.push(rule.classification);
        possible.push(rule.classification);
        actions.push(rule.clinical_action);
      } else if (poss) {
        possible.push(rule.classification);
      }
    }
    if (matched.length >= 1 && matched.length === possible.length) {
      status = "DETERMINATE";
    } else if (possible.length > matched.length) {
      status = "INDETERMINATE_MISSING_ITEMS";
    } else if (matched.length >= 1) {
      status = "DETERMINATE";
    } else {
      status = "NOT_MET";
    }
  }

  const missingSorted = missing.slice().sort(cmpAscii);
  const audit = computeAuditEnvelope(
    {
      kind: "criteria",
      disease_id: disease.id,
      criteria_id: criteriaId,
      status,
      matched,
      possible,
      missing: missingSorted,
    },
    cubeVersion,
  );

  return {
    disease_id: disease.id,
    criteria_id: criteriaId,
    criteria_name: crit.name,
    criteria_type: crit.criteria_type,
    status,
    score_interval: scoreInterval,
    matched_classifications: matched,
    possible_classifications: possible,
    missing_item_ids: missingSorted,
    recommended_actions: actions,
    audit_envelope: audit,
  };
}
