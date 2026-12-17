/**
 * PASCAL-Dx v2.0.0 — Bridge Compiler to PASCAL Concomitant (@pascal-rx/core v2.1.0)
 * Compiles any disease treatment line into canonical MedicationOrder[] payloads,
 * merges baseline concomitant therapies, exposes coverage gaps transparently,
 * and evaluates disease-drug & PASCAL-Rx hard guardrails.
 */

import {
  ATC_CLASS_SAFETY_MATRIX,
  CUBE_VERSION,
  PASCAL_RX_CONTRACT_VERSION,
  PASCAL_RX_DRUG_CATALOG,
  PASCAL_RX_HARD_GUARDRAILS_EMBEDDED,
  VALID_INFUSION_MODES_RX,
  VALID_ROUTES_RX,
  VALID_THERAPY_STATUS_RX,
  inferTagsFromAtc,
} from "./constants.ts";
import { computeAuditEnvelope, fmt6 } from "./sha256.ts";
import type {
  AlertResolutionTier,
  ConcomitantEvaluationPackage,
  DiseaseCubeV2,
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
  readonly cube?: DiseaseCubeV2;
}

export function compileTreatmentLineForPascalRx(
  disease: DiseaseEntry,
  scenarioId: string,
  lineId: string,
  options: CompileBridgeOptions = {},
): ConcomitantEvaluationPackage {
  const rxCatalog = options.cube?.rx_contract?.snapshot.drugs ?? PASCAL_RX_DRUG_CATALOG;
  const hardGuardrails = options.cube?.rx_contract?.snapshot.hard_guardrails ?? PASCAL_RX_HARD_GUARDRAILS_EMBEDDED;
  const atcMatrix = options.cube?.rx_contract?.atc_class_matrix ?? ATC_CLASS_SAFETY_MATRIX;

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
  for (const bo of baseOrders) {
    if (!VALID_ROUTES_RX.has(bo.route)) {
      throw new Error(`Invalid baseline route '${bo.route}' for '${bo.drug_id}'`);
    }
    if (!VALID_INFUSION_MODES_RX.has(bo.infusion_mode)) {
      throw new Error(`Invalid baseline infusion_mode '${bo.infusion_mode}' for '${bo.drug_id}'`);
    }
    if (!VALID_THERAPY_STATUS_RX.has(bo.therapy_status)) {
      throw new Error(`Invalid baseline therapy_status '${bo.therapy_status}' for '${bo.drug_id}'`);
    }
    if (typeof bo.indication_criticality !== "number" || bo.indication_criticality < 0 || bo.indication_criticality > 100) {
      throw new Error(`indication_criticality out of [0, 100] for '${bo.drug_id}': ${bo.indication_criticality}`);
    }
  }
  const baseIds = new Set(baseOrders.map((o) => o.drug_id));

  const proposedOrders: PascalRxMedicationOrder[] = [];
  const unlinkedDrugs: UnlinkedDrugSummary[] = [];
  const duplicateIds: string[] = [];
  const proposedAtcs: Array<{ name: string; atc: readonly string[] }> = [];
  const propTagsTier1 = new Set<string>();
  const propTagsTier2 = new Set<string>();
  const propTagSources = new Map<string, string[]>();
  const addTagSrc = (m: Map<string, string[]>, tag: string, src: string) => {
    const arr = m.get(tag);
    if (arr) arr.push(src);
    else m.set(tag, [src]);
  };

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
      const catEntry = rxCatalog[rxId];
      if (catEntry) {
        for (const t of catEntry.tags) {
          propTagsTier1.add(t);
          addTagSrc(propTagSources, t, rxId);
        }
        for (const t of inferTagsFromAtc(dr.atc, atcMatrix)) {
          if (!catEntry.tags.includes(t)) {
            propTagsTier2.add(t);
            addTagSrc(propTagSources, t, rxId);
          }
        }
      }
    } else {
      unlinkedDrugs.push({
        drug_name_es: dr.drug_name_es,
        inn_en: dr.inn_en,
        rxcui: dr.rxcui,
        atc: [...dr.atc],
        reason:
          "Monografía PK/PD pendiente en PASCAL-Rx v2.1.0-seed (cubierto parcialmente por Matriz Tier-2 de clase ATC; confirmar PK manualmente).",
      });
      const lbl = dr.inn_en || dr.drug_name_es;
      for (const t of inferTagsFromAtc(dr.atc, atcMatrix)) {
        propTagsTier2.add(t);
        addTagSrc(propTagSources, t, lbl);
      }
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
  const baseTagsTier1 = new Set<string>();
  const baseTagsTier2 = new Set<string>();
  const baseTagSources = new Map<string, string[]>();
  const baselineAtcs: Array<{ name: string; atc: readonly string[] }> = [];

  for (const bo of baseOrders) {
    const info = rxCatalog[bo.drug_id];
    if (info) {
      baselineAtcs.push({ name: bo.drug_id, atc: info.atc });
      for (const t of info.tags) {
        baseTagsTier1.add(t);
        addTagSrc(baseTagSources, t, bo.drug_id);
      }
      for (const t of inferTagsFromAtc(info.atc, atcMatrix)) {
        if (!info.tags.includes(t)) {
          baseTagsTier2.add(t);
          addTagSrc(baseTagSources, t, bo.drug_id);
        }
      }
    } else if (bo.atc && bo.atc.length > 0) {
      baselineAtcs.push({ name: bo.drug_id, atc: bo.atc });
      for (const t of inferTagsFromAtc(bo.atc, atcMatrix)) {
        baseTagsTier2.add(t);
        addTagSrc(baseTagSources, t, bo.drug_id);
      }
    }
  }

  const allAtcs = [...proposedAtcs, ...baselineAtcs];
  const propTags = new Set([...propTagsTier1, ...propTagsTier2]);
  const baseTags = new Set([...baseTagsTier1, ...baseTagsTier2]);
  const combinedTags = new Set([...propTags, ...baseTags]);
  const allTagSources = new Map<string, string[]>();
  for (const srcMap of [propTagSources, baseTagSources]) {
    for (const [k, vals] of srcMap.entries()) {
      const existing = allTagSources.get(k) ?? [];
      existing.push(...vals);
      allTagSources.set(k, existing);
    }
  }

  const alerts: DiseaseDrugAlert[] = [];
  const seenIds = new Set<string>();
  const pushAlert = (
    id: string,
    severity: DiseaseDrugAlert["severity"],
    matched: readonly string[],
    message: string,
    guidelineRef: string | null = null,
    resolutionTier: AlertResolutionTier = "disease_guardrail",
  ) => {
    if (seenIds.has(id)) return;
    seenIds.add(id);
    alerts.push({
      id,
      severity,
      matched_drugs: Array.from(new Set(matched)).sort(cmpAscii),
      message,
      guideline_ref: guidelineRef,
      resolution_tier: resolutionTier,
    });
  };

  // 1. Disease-specific guardrails (trigger_drug_ids, trigger_atc_prefixes, trigger_rx_tags)
  for (const gr of disease.drug_disease_guardrails ?? []) {
    const reqProp = gr.requires_proposed_drug_ids ?? [];
    if (reqProp.length > 0 && !reqProp.some((r) => proposedIds.has(r))) {
      continue;
    }
    const matched = new Set<string>();
    let usedTier2 = false;
    for (const trigId of gr.trigger_drug_ids ?? []) {
      if (allRxIds.has(trigId)) matched.add(trigId);
    }
    for (const p of allAtcs) {
      for (const pref of gr.trigger_atc_prefixes ?? []) {
        if (p.atc.some((code) => code.startsWith(pref))) {
          matched.add(p.name);
        }
      }
    }
    for (const rtag of gr.trigger_rx_tags ?? []) {
      if (combinedTags.has(rtag)) {
        for (const d of allTagSources.get(rtag) ?? []) matched.add(d);
        if (!propTagsTier1.has(rtag) && !baseTagsTier1.has(rtag)) usedTier2 = true;
      }
    }
    if (matched.size > 0) {
      pushAlert(
        gr.id,
        gr.severity,
        Array.from(matched),
        gr.message,
        gr.guideline_ref ?? null,
        usedTier2 ? "atc_class_fallback" : "disease_guardrail",
      );
    }
  }

  // 2. Tier-1 PASCAL-Rx Hard Guardrails (also protects unlinked pending_rx_monograph via Tier-2 ATC!)
  for (const hgr of hardGuardrails) {
    const reqT = hgr.required_tags;
    if (
      reqT.every((t) => combinedTags.has(t)) &&
      reqT.some((t) => propTags.has(t)) &&
      reqT.some((t) => baseTags.has(t))
    ) {
      const allT1 = reqT.every((t) => propTagsTier1.has(t) || baseTagsTier1.has(t));
      const involved = reqT.flatMap((t) => allTagSources.get(t) ?? []);
      pushAlert(
        hgr.id,
        hgr.severity,
        involved,
        hgr.message,
        null,
        allT1 ? "tier1_monograph" : "atc_class_fallback",
      );
    }
  }

  // 3. Tier-2 ATC Class Guardrails (crossing baseline <-> proposed)
  for (const cgr of atcMatrix.class_guardrails ?? []) {
    const reqT = cgr.required_tags;
    if (
      reqT.every((t) => combinedTags.has(t)) &&
      reqT.some((t) => propTags.has(t)) &&
      reqT.some((t) => baseTags.has(t))
    ) {
      const involved = reqT.flatMap((t) => allTagSources.get(t) ?? []);
      pushAlert(
        cgr.id,
        cgr.severity,
        involved,
        cgr.message,
        cgr.guideline_ref ?? null,
        "atc_class_fallback",
      );
    }
  }

  if (unlinkedDrugs.length > 0) {
    alerts.push({
      id: "COVERAGE_GAP_UNLINKED_DRUGS",
      severity: "COVERAGE_GAP",
      matched_drugs: unlinkedDrugs.map((u) => u.inn_en),
      message: `${unlinkedDrugs.length} de ${totalDrugs} fármaco(s) de esta línea aún no tienen monografía PK en PASCAL-Rx v2.1.0-seed; protegidos por Matriz Tier-2 ATC pero confirmar PK manualmente.`,
      guideline_ref: null,
      resolution_tier: "atc_class_fallback",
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
