/**
 * PASCAL-Dx v2.0.0 — Vectorial Maturity Auditor (D x E x Rx)
 * Decouples Diagnostic paradigm rigor from Therapeutics so rare/definitional
 * ICD-11 diseases never have to invent fake LRs to reach full maturity.
 */

import { ATC_CLASS_SAFETY_MATRIX, VALID_EVIDENCE_ORIGINS, inferTagsFromAtc } from "./constants.ts";
import { validateDiseaseEntryV2 } from "./validator.ts";
import type {
  AtcClassSafetyMatrixV1,
  CitationEntry,
  DiseaseEntry,
  GuidelineEntry,
  MaturityTier,
  PascalRxKbSubset,
  VectorialMaturityReport,
} from "./types.ts";

export function auditDiseaseMaturityV2(
  disease: DiseaseEntry,
  guidelinesMap: Readonly<Record<string, GuidelineEntry>>,
  pascalRxKb?: PascalRxKbSubset | null,
  hasGoldenParity: boolean = true,
  citationsMap?: Readonly<Record<string, CitationEntry>> | null,
  atcMatrix: AtcClassSafetyMatrixV1 = ATC_CLASS_SAFETY_MATRIX,
): VectorialMaturityReport {
  const valErrors = validateDiseaseEntryV2(disease, guidelinesMap, pascalRxKb, citationsMap);
  const paradigm = disease.diagnostic_paradigm ?? "bayesian_probabilistic";

  const hasL0 = Boolean(disease.id && disease.taxonomy?.icd11?.code);
  const ov = disease.clinical_overview;
  const findings = disease.signs_and_symptoms ?? [];
  const tests = disease.hypothesis_validation_tests ?? [];
  const criteria = disease.diagnostic_criteria ?? [];

  const hasD1 = hasL0 && Boolean(ov?.resumen_clinico) && findings.length >= 4;
  const hasD2 =
    hasD1 &&
    ((paradigm === "bayesian_probabilistic" && tests.length >= 3 && Boolean(disease.clinical_loss_profile)) ||
      (paradigm === "criteria_driven" && criteria.length >= 1 && Boolean(disease.clinical_loss_profile)) ||
      ((paradigm === "definitional_gold_standard" || paradigm === "clinical_pattern_recognition") && tests.length >= 1));
  const hasD3 =
    hasD2 &&
    valErrors.length === 0 &&
    tests.every((t) => Boolean(t.evidence_origin && VALID_EVIDENCE_ORIGINS.has(t.evidence_origin)));
  const dLevel = hasD3 ? "D3" : hasD2 ? "D2" : hasD1 ? "D1" : "D0";

  const evo = disease.evolution;
  const hasE1 = Boolean(
    evo?.natural_history_untreated &&
      evo?.expected_course_treated &&
      evo.response_milestones.length >= 2 &&
      evo.complications.length >= 2,
  );
  const eLevel = hasE1 ? "E1" : "E0";

  const schemes = disease.treatment_schemes ?? [];
  const allDrugs = schemes.flatMap((sc) => sc.lines.flatMap((ln) => ln.regimen_drugs));
  const linkedDrugs = allDrugs.filter((dr) => dr.pascal_concomitant_link.link_status === "linked_verified");
  const tier2CoveredDrugs = allDrugs.filter(
    (dr) =>
      dr.pascal_concomitant_link.link_status === "linked_verified" || inferTagsFromAtc(dr.atc, atcMatrix).size > 0,
  );
  const totalLines = schemes.reduce((acc, sc) => acc + sc.lines.length, 0);
  const hasNonPharmModality = schemes.some((sc) => Boolean((sc as unknown as Record<string, unknown>).non_pharmacologic_modality));
  const hasRx1 = schemes.length >= 1 && totalLines >= 2 && (allDrugs.length >= 1 || hasNonPharmModality);
  const hasRx2 =
    hasRx1 &&
    (linkedDrugs.length >= 1 || tier2CoveredDrugs.length >= 1 || hasNonPharmModality) &&
    (disease.drug_disease_guardrails?.length ?? 0) >= 1;
  const rxLevel = hasRx2 ? "Rx2" : hasRx1 ? "Rx1" : "Rx0";

  let tier: MaturityTier;
  if (dLevel === "D3" && eLevel === "E1" && rxLevel === "Rx2" && hasGoldenParity) {
    tier = "L4_PASCAL_CLINICO_VERIFIED";
  } else if ((dLevel === "D2" || dLevel === "D3") && eLevel === "E1" && (rxLevel === "Rx1" || rxLevel === "Rx2")) {
    tier = "L3_THERAPEUTIC_GUIDELINE";
  } else if ((dLevel === "D2" || dLevel === "D3") && eLevel === "E1") {
    tier = "L2_DIAGNOSTIC_EVOLUTION";
  } else if (dLevel === "D1" || dLevel === "D2" || dLevel === "D3") {
    tier = "L1_CLINICAL_CORE";
  } else {
    tier = "L0_TAXONOMY";
  }

  return {
    disease_id: disease.id,
    diagnostic_paradigm: paradigm,
    vector_maturity: `${dLevel}-${eLevel}-${rxLevel}`,
    d_level: dLevel,
    e_level: eLevel,
    rx_level: rxLevel,
    declared_tier: disease.declared_maturity_tier,
    computed_tier: tier,
    tier_matches_declared: tier === disease.declared_maturity_tier,
    validation_error_count: valErrors.length,
    rx_linked_drug_count: linkedDrugs.length,
    rx_tier2_covered_drug_count: tier2CoveredDrugs.length,
    rx_total_drug_count: allDrugs.length,
  };
}
