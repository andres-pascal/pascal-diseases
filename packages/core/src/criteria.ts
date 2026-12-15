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

function ruleSatisfied(
  rule: CriteriaRule,
  items: readonly DiagnosticCriteriaItem[],
  boolMap: ReadonlyMap<string, boolean>,
): boolean {
  for (const reqId of rule.required_item_ids ?? []) {
    if (!boolMap.get(reqId)) return false;
  }
  for (const greq of rule.group_requirements ?? []) {
    let cnt = 0;
    for (const it of items) {
      if (it.group === greq.group && boolMap.get(it.id)) cnt += 1;
    }
    if (cnt < greq.min_count) return false;
  }
  if (rule.min_score !== undefined || rule.max_score !== undefined) {
    let score = 0.0;
    for (const it of items) {
      if (boolMap.get(it.id)) score += Number(it.points ?? 0.0);
    }
    if (rule.min_score !== undefined && score < rule.min_score) return false;
    if (rule.max_score !== undefined && score > rule.max_score) return false;
  }
  return true;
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
      maxScore += pts;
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
      const inPess = ruleSatisfied(rule, items, pessMap);
      const inOpt = ruleSatisfied(rule, items, optMap);
      if (inPess && inOpt) {
        matched.push(rule.classification);
        possible.push(rule.classification);
        actions.push(rule.clinical_action);
      } else if (inOpt) {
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
