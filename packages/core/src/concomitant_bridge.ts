/**
 * PASCAL-Dx v2.0.0 — Bridge Compiler to PASCAL Concomitant (@pascal-rx/core v2.1.0)
 * Compiles any disease treatment line into canonical MedicationOrder[] payloads,
 * merges baseline concomitant therapies, exposes coverage gaps transparently,
 * and evaluates disease-drug & PASCAL-Rx hard guardrails.
 */

import { CUBE_VERSION, PASCAL_RX_CONTRACT_VERSION, PASCAL_RX_DRUG_CATALOG } from "./constants.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  ConcomitantEvaluationPackage,
  DiseaseDrugAlert,
  DiseaseEntry,
  PascalRxKbSubset,
  PascalRxLabField,
  PascalRxMedicationOrder,
  UnlinkedDrugSummary,
} from "./types.ts";

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export interface CompileBridgeOptions {
  readonly baselineOrders?: readonly PascalRxMedicationOrder[];
  readonly patientWeightKg?: number | null;
  readonly cubeVersion?: string;
}

export function compileTreatmentLineForPascalRx(
  disease: DiseaseEntry,
  scenarioId: string,
  lineId: string,
  options: CompileBridgeOptions = {},
): ConcomitantEvaluationPackage {
  const scenario = (disease.treatment_schemes ?? []).find((s) => s.scenario_id === scenarioId);
  if (!scenario) {
    throw new Error(`Unknown scenario_id '${scenarioId}' for disease '${disease.id}'`);
  }
  const line = scenario.lines.find((ln) => ln.line_id === lineId);
  if (!line) {
    throw new Error(`Unknown line_id '${lineId}' in scenario '${scenarioId}'`);
  }

  const wt = options.patientWeightKg;
  if (wt !== undefined && wt !== null && wt <= 0) {
    throw new Error("patientWeightKg must be > 0");
  }

  const baseOrders = (options.baselineOrders ?? []).map((o) => ({ ...o }));
  const baseIds = new Set(baseOrders.map((o) => o.drug_id));

  const proposedOrders: PascalRxMedicationOrder[] = [];
  const unlinkedDrugs: UnlinkedDrugSummary[] = [];
  const duplicateIds: string[] = [];
  const proposedAtcs: Array<{ name: string; atc: readonly string[] }> = [];

  for (const dr of line.regimen_drugs) {
    const link = dr.pascal_concomitant_link;
    const tpl = link.medication_order_template;
    proposedAtcs.push({ name: dr.drug_name_es, atc: dr.atc });

    if (link.link_status === "linked_verified" && link.pascal_rx_drug_id) {
      const rxId = link.pascal_rx_drug_id;
      let dose = tpl.daily_dose_mg;
      if (wt !== undefined && wt !== null && tpl.dose_mg_per_kg_day !== undefined && tpl.dose_mg_per_kg_day !== null) {
        dose = Math.round(Number(tpl.dose_mg_per_kg_day) * Number(wt) * 100) / 100;
      }
      const order: PascalRxMedicationOrder = {
        drug_id: rxId,
        daily_dose_mg: dose !== null ? Number(dose) : null,
        route: tpl.route,
        infusion_mode: tpl.infusion_mode,
        therapy_status: tpl.therapy_status,
        days_on_therapy: Number(tpl.days_on_therapy),
        loading_dose_given: Boolean(tpl.loading_dose_given),
        indication: tpl.indication,
        indication_criticality: Number(tpl.indication_criticality),
        relapse_daily_hazard: Number(tpl.relapse_daily_hazard),
      };
      proposedOrders.push(order);
      if (baseIds.has(rxId)) {
        duplicateIds.push(rxId);
      }
    } else {
      unlinkedDrugs.push({
        drug_name_es: dr.drug_name_es,
        inn_en: dr.inn_en,
        rxcui: dr.rxcui,
        atc: [...dr.atc],
        reason: "Monografía PK/PD pendiente en PASCAL-Rx v2.1.0-seed (revisar interacciones manualmente).",
      });
    }
  }

  const combinedOrders: PascalRxMedicationOrder[] = [...baseOrders];
  for (const po of proposedOrders) {
    if (!baseIds.has(po.drug_id)) {
      combinedOrders.push(po);
    }
  }

  const totalDrugs = line.regimen_drugs.length;
  const rxCoverageRatio = totalDrugs > 0 ? proposedOrders.length / totalDrugs : 1.0;

  const allRxIds = new Set(combinedOrders.map((o) => o.drug_id));
  const proposedIds = new Set(proposedOrders.map((o) => o.drug_id));
  const baselineAtcs: Array<{ name: string; atc: readonly string[] }> = baseOrders
    .filter((o) => PASCAL_RX_DRUG_CATALOG[o.drug_id])
    .map((o) => ({ name: o.drug_id, atc: PASCAL_RX_DRUG_CATALOG[o.drug_id].atc }));
  const allAtcs = [...proposedAtcs, ...baselineAtcs];

  const alerts: DiseaseDrugAlert[] = [];
  for (const gr of disease.drug_disease_guardrails ?? []) {
    const reqProp = gr.requires_proposed_drug_ids ?? [];
    if (reqProp.length > 0 && !reqProp.some((r) => proposedIds.has(r))) {
      continue;
    }
    const matched = new Set<string>();
    for (const trigId of gr.trigger_drug_ids) {
      if (allRxIds.has(trigId)) matched.add(trigId);
    }
    for (const p of allAtcs) {
      for (const pref of gr.trigger_atc_prefixes) {
        if (p.atc.some((code) => code.startsWith(pref))) {
          matched.add(p.name);
        }
      }
    }
    if (matched.size > 0) {
      alerts.push({
        id: gr.id,
        severity: gr.severity,
        matched_drugs: Array.from(matched).sort(cmpAscii),
        message: gr.message,
        guideline_ref: gr.guideline_ref ?? null,
      });
    }
  }

  if (unlinkedDrugs.length > 0) {
    alerts.push({
      id: "COVERAGE_GAP_UNLINKED_DRUGS",
      severity: "COVERAGE_GAP",
      matched_drugs: unlinkedDrugs.map((u) => u.inn_en),
      message: `${unlinkedDrugs.length} de ${totalDrugs} fármaco(s) de esta línea aún no tienen monografía PK en PASCAL-Rx v2.1.0-seed; no asumir ausencia de interacciones.`,
    });
  }

  const labs = new Set<PascalRxLabField>();
  for (const t of disease.hypothesis_validation_tests ?? []) {
    for (const lab of t.feeds_pascal_rx_labs ?? []) {
      labs.add(lab);
    }
  }
  const suggestedLabs = Array.from(labs).sort(cmpAscii);

  const audit = computeAuditEnvelope(
    {
      kind: "concomitant_bridge",
      disease_id: disease.id,
      scenario_id: scenarioId,
      line_id: lineId,
      proposed: proposedOrders.map((o) => o.drug_id),
      combined: combinedOrders.map((o) => o.drug_id),
      coverage: fmt6(rxCoverageRatio),
      alerts: alerts.map((a) => a.id),
    },
    options.cubeVersion ?? CUBE_VERSION,
  );

  return {
    disease_id: disease.id,
    scenario_id: scenarioId,
    line_id: lineId,
    line_label: line.line_label,
    pascal_rx_contract_version: PASCAL_RX_CONTRACT_VERSION,
    proposed_orders: proposedOrders,
    combined_regimen_orders: combinedOrders,
    duplicate_drug_ids: Array.from(new Set(duplicateIds)).sort(cmpAscii),
    unlinked_drugs: unlinkedDrugs,
    rx_coverage_ratio: rxCoverageRatio,
    disease_drug_alerts: alerts,
    suggested_rx_labs_from_dx: suggestedLabs,
    guideline_recommendations: line.guideline_recommendations,
    audit_envelope: audit,
  };
}

/**
 * Lightweight pre-screen against a PASCAL-Rx v2.1.0 KnowledgeBase's hard_guardrails
 * before invoking the full PK/PD causal-credal solver in @pascal-rx/core.
 */
export function screenPascalRxHardGuardrails(
  orders: readonly PascalRxMedicationOrder[],
  pascalRxKb: PascalRxKbSubset,
): Array<{ readonly id: string; readonly severity: string; readonly message: string }> {
  const presentTags = new Set<string>();
  for (const o of orders) {
    const drug = pascalRxKb.drugs[o.drug_id];
    if (!drug) continue;
    for (const tag of drug.tags ?? []) {
      presentTags.add(tag);
    }
  }
  const fired: Array<{ readonly id: string; readonly severity: string; readonly message: string }> = [];
  for (const gr of pascalRxKb.hard_guardrails ?? []) {
    if (gr.required_tags.every((tag) => presentTags.has(tag))) {
      fired.push({ id: gr.id, severity: gr.severity, message: gr.message });
    }
  }
  return fired;
}
