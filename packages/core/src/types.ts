/**
 * PASCAL-Dx v2.0.0 — Canonical TypeScript Types
 * Strictly aligned 1:1 with docs/02_esquema_datos_v2.json, scripts/verify_cube_v2.py,
 * and @pascal-rx/core v2.1.0.
 */

export interface Interval {
  readonly low: number;
  readonly high: number;
}

export type EvidenceGrade = "A" | "B" | "C" | "D";
export type EvidenceOrigin =
  | "meta_analysis_dta"
  | "cohort_study_dta"
  | "guideline_derived"
  | "expert_calibrated";

export type DiagnosticParadigm =
  | "bayesian_probabilistic"
  | "criteria_driven"
  | "definitional_gold_standard"
  | "clinical_pattern_recognition";

export type AxisCorrelationTier =
  | "independent"
  | "same_organ_system"
  | "same_pathophysiology"
  | "same_analyte_or_target";

export type MaturityTier =
  | "L0_TAXONOMY"
  | "L1_CLINICAL_CORE"
  | "L2_DIAGNOSTIC_EVOLUTION"
  | "L3_THERAPEUTIC_GUIDELINE"
  | "L4_PASCAL_CLINICO_VERIFIED";

export type CareSettingDx = "outpatient" | "emergency" | "ward" | "icu";

export type TemporalPattern =
  | "hyperacute"
  | "acute"
  | "subacute"
  | "chronic"
  | "relapsing_remitting"
  | "episodic_recurrent"
  | "acute_on_chronic";

export type EtiologyCategory =
  | "infectious"
  | "neoplastic"
  | "autoimmune_inflammatory"
  | "cardiovascular_vascular"
  | "metabolic_endocrine"
  | "neurological_degenerative"
  | "psychiatric_behavioral"
  | "genetic_congenital"
  | "toxic_iatrogenic"
  | "traumatic_mechanical"
  | "nutritional_deficiency"
  | "multifactorial_idiopathic";

/** Exact mirrors of @pascal-rx/core v2.1.0 enums */
export type RouteId =
  | "oral"
  | "enteral_tube"
  | "iv"
  | "sc"
  | "im"
  | "transdermal"
  | "inhaled"
  | "sublingual";
export type InfusionMode = "bolus" | "extended" | "continuous";
export type TherapyStatus = "chronic" | "new_start" | "days_known";

export type PascalRxLabField =
  | "gfr_ml_min"
  | "crp_mg_l"
  | "albumin_g_dl"
  | "qtc_ms"
  | "potassium_meq_l"
  | "magnesium_mg_dl"
  | "sodium_meq_l"
  | "platelets_k"
  | "heart_rate_bpm";

export type FindingKind = "symptom" | "sign" | "vital_sign" | "syndrome";
export type FindingFrequency = "pathognomonic" | "very_common" | "common" | "occasional" | "rare";
export type ClinicalPhase = "prodromal" | "early" | "established" | "severe_complicated" | "atypical_elderly";
export type FindingObservationState = "present" | "absent" | "unknown";

export type TestCategory =
  | "bedside_physical"
  | "laboratory"
  | "microbiology"
  | "imaging"
  | "electrophysiology"
  | "histopathology"
  | "functional"
  | "genetic_molecular"
  | "therapeutic_trial";

export type TestRole =
  | "screening_rule_out"
  | "confirmatory_rule_in"
  | "severity_stratification"
  | "etiology_identification"
  | "treatment_monitoring"
  | "baseline_before_rx";

export type TestInvasiveness = "non_invasive" | "minimally_invasive" | "invasive";
export type TestResultMode = "binary" | "ordinal_strata" | "continuous_cutoffs" | "dynamic_delta";

export interface DynamicDeltaObservation {
  readonly t0: number;
  readonly t1?: number | null;
  readonly delta_hours?: number | null;
}

export type TestResultInput =
  | "positive"
  | "negative"
  | "indeterminate"
  | "not_done"
  | string
  | number
  | DynamicDeltaObservation;

export type DiagnosticDecisionEnum =
  | "RULED_IN_TREAT"
  | "RULED_OUT_EXCLUDE"
  | "EMPIRIC_TREAT_AND_TEST"
  | "TEST_TO_VALIDATE";

export type DiagnosticReasonCodeV2 =
  | "CLU_STRICT_INTERVAL_DOMINANCE"
  | "CLU_MIN_PASCALIAN_LOSS"
  | "CLU_AMBIGUITY_VOI_TIE_VALIDATE"
  | "ZERO_EVIDENCE_INITIAL_WORKUP"
  | "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR"
  | "AWAITING_DEFINITIONAL_CRITERION"
  | "DEFINITIONAL_EXCLUSION"
  | "DEFINITIONAL_GOLD_STANDARD_CONFIRMED";

export type PascalClinicalLevelId =
  | "PASCAL_BAJA_SOSPECHA"
  | "PASCAL_RASTREADOR"
  | "PASCAL_CONFIRMADO"
  | "PASCAL_GUARDIAN_CLINICO";

export type PascalBandanaColor = "mint_green" | "amber" | "clinical_blue" | "crimson_red";
export type PascalPostureId = "relaxed_sit" | "tracking_alert" | "pointer_firm" | "guardian_urgent";

export type CriteriaType =
  | "categorical_rules"
  | "point_score"
  | "composite_gold_standard"
  | "classification_staging";
export type CriteriaItemAnswer = "true" | "false" | "unknown";

export type TreatmentLineKind =
  | "1L_preferred"
  | "1L_alternative"
  | "2L_salvage"
  | "3L_refractory"
  | "adjunctive"
  | "decongestion_symptomatic"
  | "maintenance"
  | "prophylaxis"
  | "deescalation";

export type ConcomitantLinkStatus = "linked_verified" | "pending_rx_monograph";

export type AntineoplasticTherapyClass =
  | "none"
  | "cytotoxic_chemo"
  | "cdk4_6_inhibitor"
  | "checkpoint_inhibitor"
  | "targeted_tki_her2_vegf"
  | "endocrine_only"
  | "other_antineoplastic"
  | "unknown";

export interface PatientModifiers {
  readonly age_ge_75_or_frail?: boolean;
  readonly obesity_bmi_ge_30?: boolean;
  readonly host_immune_status?:
    | "immunocompetent"
    | "non_neutropenic_ic"
    | "severe_neutropenia_hsct"
    | "neutropenic_prolonged"
    | "icu_viral_ards"
    | "unknown";
  readonly prior_antimicrobial_or_antifungal?: boolean;
  readonly ckd_gfr_lt_30?: boolean;
  readonly atrial_fibrillation?: boolean;
  readonly pregnancy?: boolean;
  readonly active_cancer?: boolean;
  readonly metastatic_cancer?: boolean;
  readonly antineoplastic_therapy?: AntineoplasticTherapyClass;
  readonly [key: string]: boolean | string | undefined;
}

export interface SpectrumOverrideSpec {
  readonly modifier_key: string;
  readonly modifier_value: boolean | string;
  readonly override_lr_pos?: Interval;
  readonly override_lr_neg?: Interval;
  readonly override_prior?: Interval;
  readonly kappa_reliability?: number;
  readonly epistemic_margin?: number;
  readonly rationale: string;
}

export interface TestStratumSpec {
  readonly stratum_id: string;
  readonly label: string;
  readonly numeric_min?: number | null;
  readonly numeric_max?: number | null;
  readonly sslr: Interval;
  readonly p_given_disease: number;
  readonly p_given_no_disease: number;
  readonly spectrum_overrides?: readonly SpectrumOverrideSpec[];
}

export interface ClinicalLossProfile {
  readonly l_fn_clu_by_setting: Readonly<Partial<Record<CareSettingDx, number>>>;
  readonly fn_catastrophic_k: number;
  readonly fp_catastrophic_k?: number;
  readonly delay_rate_per_hour_by_setting: Readonly<Partial<Record<CareSettingDx, number>>>;
  readonly acute_instability_delay_rate_per_hour?: number;
  readonly acute_instability_red_flag_ids?: readonly string[];
  readonly l_anchor_full_clu: number;
  readonly l_anchor_emp_clu: number;
  readonly default_tx_harm_full_clu: number;
  readonly default_tx_harm_emp_clu: number;
  readonly gamma_stop?: number;
}

export interface DefinitionalGateSpec {
  readonly criteria_id: string;
  readonly required_item_ids: readonly string[];
  readonly gold_standard_item_ids?: readonly string[];
  readonly blocking_message_es: string;
}

export interface MandatoryStatActionSpec {
  readonly id: string;
  readonly name: string;
  readonly category: "mimic_ruleout" | "stabilization" | "rx_safety_baseline" | "life_saving_stat";
  readonly trigger_red_flag_ids?: readonly string[];
  readonly trigger_min_posterior?: number;
  readonly reason_es: string;
  readonly turnaround_hours: number;
  readonly feeds_pascal_rx_labs?: readonly PascalRxLabField[];
}

export interface GuidelineEntry {
  readonly guideline_id: string;
  readonly title: string;
  readonly organization: string;
  readonly year: number;
  readonly region_scope: "international" | "europe" | "north_america" | "latam" | "argentina" | "spain" | "who";
  readonly document_type?: string;
  readonly clinical_domains?: readonly string[];
  readonly evidence_system: string;
  readonly status: "active" | "partially_updated" | "superseded" | "withdrawn";
  readonly review_cycle_months?: number;
  readonly next_review_due?: string;
  readonly superseded_by?: string | null;
  readonly doi?: string | null;
  readonly url_or_doi: string;
  readonly last_verified_date: string;
  readonly notes?: string;
}

export interface GuidelinesRegistryV1 {
  readonly registry_version: string;
  readonly last_updated: string;
  readonly guidelines: Readonly<Record<string, GuidelineEntry>>;
}

export interface CitationEntry {
  readonly citation_id: string;
  readonly authors: string;
  readonly title: string;
  readonly journal: string;
  readonly year: number;
  readonly study_design: string;
  readonly doi?: string | null;
  readonly pmid?: string | null;
  readonly verified_via?: string;
  readonly extracted_metrics_note?: string;
}

export interface CitationsRegistryV1 {
  readonly registry_version: string;
  readonly last_updated: string;
  readonly description_es?: string;
  readonly citations: Readonly<Record<string, CitationEntry>>;
}

export interface AtcTagRuleSpec {
  readonly rule_id: string;
  readonly atc_prefix: string;
  readonly exclude_atc_codes?: readonly string[];
  readonly inferred_tags: readonly string[];
  readonly safety_scope?: string;
  readonly provenance_ref?: string;
}

export interface AtcClassGuardrailSpec {
  readonly id: string;
  readonly severity: "CONTRAINDICATED" | "AVOID" | "CAUTION_MONITOR";
  readonly required_tags: readonly string[];
  readonly message: string;
  readonly guideline_ref?: string | null;
}

export interface AtcClassSafetyMatrixV1 {
  readonly matrix_version: string;
  readonly last_updated: string;
  readonly description_es?: string;
  readonly atc_tag_rules: readonly AtcTagRuleSpec[];
  readonly class_guardrails: readonly AtcClassGuardrailSpec[];
}

export interface RxContractSnapshotDrug {
  readonly name_es: string;
  readonly rxcui?: string;
  readonly atc: readonly string[];
  readonly tags: readonly string[];
  readonly available_routes?: readonly RouteId[];
  readonly route: RouteId;
  readonly daily_dose_mg: number;
}

export interface RxContractSnapshotV21 {
  readonly contract_version: string;
  readonly source_kb_version: string;
  readonly source_last_reviewed_at: string;
  readonly drug_count: number;
  readonly snapshot_sha256: string;
  readonly drugs: Readonly<Record<string, RxContractSnapshotDrug>>;
  readonly hard_guardrails: readonly {
    readonly id: string;
    readonly severity: "CONTRAINDICATED" | "AVOID" | "CAUTION_MONITOR";
    readonly required_tags: readonly string[];
    readonly message: string;
  }[];
}

export interface RegionalOverlayOverride {
  readonly override_id: string;
  readonly disease_id: string;
  readonly scope: string;
  readonly target_id: string;
  readonly amr_alert?: {
    readonly pathogen: string;
    readonly antimicrobial_atc_prefix: string;
    readonly resistance_threshold_pct: number;
    readonly local_reported_pct: number;
    readonly source: string;
  };
  readonly guideline_ref?: string;
  readonly rationale_es: string;
}

export interface RegionalOverlaySpec {
  readonly overlay_version: string;
  readonly region_id: string;
  readonly region_label_es: string;
  readonly inherits_from?: readonly string[];
  readonly last_updated: string;
  readonly overrides: readonly RegionalOverlayOverride[];
}

export interface TaxonomyBlock {
  readonly icd11: {
    readonly code: string;
    readonly title_es: string;
    readonly title_en?: string;
    readonly chapter_code: string;
    readonly chapter_name_es: string;
    readonly foundation_uri?: string;
  };
  readonly cross_maps: {
    readonly icd10: readonly string[];
    readonly snomed_ct: readonly string[];
    readonly mondo?: readonly string[];
    readonly orpha?: readonly string[];
    readonly mesh?: readonly string[];
    readonly dsm5_tr?: readonly string[];
  };
  readonly synonyms_es?: readonly string[];
  readonly synonyms_en?: readonly string[];
  readonly specialties: readonly string[];
  readonly organ_systems: readonly string[];
  readonly etiology_category: EtiologyCategory;
  readonly temporal_pattern: TemporalPattern;
  readonly is_rare_disease: boolean;
}

export interface ClinicalOverview {
  readonly resumen_clinico: string;
  readonly fisiopatologia_esencial: string;
  readonly epidemiologia_clave: string;
  readonly factores_de_riesgo?: readonly string[];
  readonly contextos_atencion: readonly CareSettingDx[];
  readonly perlas_clinicas: readonly string[];
  readonly trampas_diagnosticas: readonly string[];
  readonly diagnosticos_diferenciales: readonly {
    readonly disease_id?: string | null;
    readonly icd11_code?: string | null;
    readonly name_es: string;
    readonly distinguishing_clue: string;
  }[];
}

export interface ClinicalFinding {
  readonly id: string;
  readonly name: string;
  readonly kind: FindingKind;
  readonly frequency: FindingFrequency;
  readonly phase: ClinicalPhase;
  readonly is_red_flag: boolean;
  readonly canonical_concept_id?: string | null;
  readonly hpo_id?: string | null;
  readonly snomed_ct?: string | null;
  readonly loinc_code?: string | null;
  readonly lr_pos?: Interval | null;
  readonly lr_neg?: Interval | null;
  readonly independence_group?: string;
  readonly axis_correlation_tier?: AxisCorrelationTier;
  readonly evidence_grade?: EvidenceGrade;
  readonly evidence_origin?: EvidenceOrigin;
  readonly source_ref?: string;
  readonly spectrum_overrides?: readonly SpectrumOverrideSpec[];
  readonly coarse_parent_ids?: readonly string[];
  readonly narrative_phrases_es?: readonly string[];
  readonly narrative_intrinsic_absent_es?: readonly string[];
  readonly clinical_pearl?: string;
}

export interface SettingAgeCutoffPolicy {
  readonly kind: "setting_age_strata";
  readonly rule_out_by_setting?: Readonly<Partial<Record<CareSettingDx, number>>>;
  readonly age_bands?: readonly { readonly max_age_exclusive: number | null; readonly cutoff: number }[];
  readonly default_age_cutoff?: number;
  readonly high_cutoff?: number;
  readonly stratum_ids: {
    readonly below_rule_out: string;
    readonly gray_zone: string;
    readonly above_age_cutoff: string;
    readonly very_high: string;
  };
}

export interface AgeLinearFloorCutoffPolicy {
  readonly kind: "age_linear_floor";
  readonly floor: number;
  readonly slope_per_year: number;
  readonly min_age_for_linear?: number;
  readonly high_cutoff?: number | null;
  readonly stratum_ids: {
    readonly below_cutoff: string;
    readonly above_cutoff: string;
    readonly very_high?: string;
  };
}

export type CutoffPolicySpec = SettingAgeCutoffPolicy | AgeLinearFloorCutoffPolicy;

export interface DeltaRuleSpec {
  readonly stratum_id: string;
  readonly require_t1?: boolean;
  readonly lt_t0?: number;
  readonly max_t0?: number;
  readonly min_t0?: number;
  readonly gt_t0?: number;
  readonly lt_abs_delta?: number;
  readonly max_abs_delta?: number;
  readonly min_abs_delta?: number;
  readonly gt_abs_delta?: number;
}

export interface DiagnosticThresholds {
  readonly test_threshold: number;
  readonly treat_threshold: number;
  readonly is_time_critical_empiric: boolean;
  readonly rationale: string;
}

export interface HypothesisTestSpec {
  readonly id: string;
  readonly name: string;
  readonly category: TestCategory;
  readonly role: TestRole;
  readonly hypothesis_purpose: string;
  readonly expected_findings: string;
  readonly sensitivity?: Interval | null;
  readonly specificity?: Interval | null;
  readonly lr_pos: Interval;
  readonly lr_neg: Interval;
  readonly result_mode?: TestResultMode;
  readonly default_positive_stratum?: string;
  readonly default_negative_stratum?: string;
  readonly strata?: readonly TestStratumSpec[];
  readonly cutoff_policy?: CutoffPolicySpec;
  readonly delta_rules?: readonly DeltaRuleSpec[];
  readonly canonical_concept_id?: string | null;
  readonly hpo_id?: string | null;
  readonly snomed_ct?: string | null;
  readonly loinc_code?: string | null;
  readonly is_gold_standard?: boolean;
  readonly subsumes_ids?: readonly string[];
  readonly superior_modality_supersedes?: readonly string[];
  readonly spectrum_overrides?: readonly SpectrumOverrideSpec[];
  readonly evidence_grade: EvidenceGrade;
  readonly evidence_origin?: EvidenceOrigin;
  readonly source_ref?: string;
  readonly turnaround_hours: number;
  readonly invasiveness: TestInvasiveness;
  readonly procedural_harm_clu?: number;
  readonly care_settings: readonly CareSettingDx[];
  readonly independence_group: string;
  readonly axis_correlation_tier?: AxisCorrelationTier;
  readonly limitations_and_pitfalls?: string;
  readonly guideline_refs?: readonly string[];
  readonly feeds_pascal_rx_labs?: readonly PascalRxLabField[];
  readonly narrative_numeric_prefixes?: readonly {
    readonly label_es: string;
    readonly unit?: string;
    readonly prefix_re: string;
    readonly min: number;
    readonly max: number;
  }[];
  readonly narrative_qualitative_rules?: readonly {
    readonly value: string;
    readonly label_es: string;
    readonly phrases: readonly string[];
  }[];
}

export type NumCompareOp = "<" | "<=" | ">" | ">=" | "==";

export interface PrefillExpr {
  readonly op:
    | "any_of"
    | "all_of"
    | "finding"
    | "test_state"
    | "test_stratum"
    | "test_numeric_setting_cutoff"
    | "vital"
    | "vital_absent_or"
    | "demographic"
    | "modifier_bool"
    | "modifier_in";
  readonly rules?: readonly PrefillExpr[];
  readonly id?: string;
  readonly state?: FindingObservationState;
  readonly values?: readonly (string | number | boolean)[];
  readonly strata?: readonly string[];
  readonly compare?: NumCompareOp;
  readonly default_cutoff?: number;
  readonly by_setting?: Readonly<Partial<Record<CareSettingDx, number>>>;
  readonly field?: string;
  readonly value?: number | boolean;
  readonly key?: string;
}

export interface PrefillRuleSpec {
  readonly true_when?: PrefillExpr;
  readonly false_when?: PrefillExpr;
}

export interface DiagnosticCriteriaItem {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly points?: number;
  readonly required?: boolean;
  readonly prefill_rule?: PrefillRuleSpec;
}

export interface CriteriaRule {
  readonly classification: string;
  readonly label: string;
  readonly min_score?: number;
  readonly max_score?: number;
  readonly required_item_ids?: readonly string[];
  readonly excluded_item_ids?: readonly string[];
  readonly group_requirements?: readonly { readonly group: string; readonly min_count: number }[];
  readonly clinical_action: string;
}

export interface DiagnosticCriteriaSpec {
  readonly id: string;
  readonly name: string;
  readonly source_guideline_ref: string;
  readonly criteria_type: CriteriaType;
  readonly summary: string;
  readonly items: readonly DiagnosticCriteriaItem[];
  readonly evaluation_rules: readonly CriteriaRule[];
}

export interface EvolutionBlock {
  readonly natural_history_untreated: string;
  readonly expected_course_treated: string;
  readonly response_milestones: readonly {
    readonly timeframe: string;
    readonly expected_markers: string;
    readonly action_if_no_response: string;
  }[];
  readonly stages_or_phenotypes: readonly string[];
  readonly complications: readonly {
    readonly name: string;
    readonly timing: "acute" | "subacute" | "chronic" | "any";
    readonly severity: "moderate" | "severe" | "life_threatening";
    readonly clinical_clue: string;
  }[];
  readonly prognosis: string;
  readonly escalation_or_hospitalization_criteria: readonly string[];
  readonly follow_up_and_monitoring: string;
}

export interface GuidelineRecommendationRef {
  readonly guideline_id: string;
  readonly recommendation_class: string;
  readonly evidence_level: string;
  readonly section_or_note?: string;
}

export interface MedicationOrderTemplate {
  readonly daily_dose_mg: number | null;
  readonly dose_mg_per_kg_day?: number | null;
  readonly route: RouteId;
  readonly infusion_mode: InfusionMode;
  readonly therapy_status: TherapyStatus;
  readonly days_on_therapy: number;
  readonly loading_dose_given: boolean;
  readonly indication: string;
  readonly indication_criticality: number;
  readonly relapse_daily_hazard: number;
}

/** Exact 1:1 mirror of @pascal-rx/core v2.1.0 MedicationOrder */
export interface PascalRxMedicationOrder {
  readonly drug_id: string;
  readonly daily_dose_mg: number | null;
  readonly route: RouteId;
  readonly infusion_mode: InfusionMode;
  readonly therapy_status: TherapyStatus;
  readonly days_on_therapy: number;
  readonly loading_dose_given: boolean;
  readonly indication: string;
  readonly indication_criticality: number;
  readonly relapse_daily_hazard: number;
  readonly atc?: readonly string[];
}

export interface RegimenDrug {
  readonly drug_name_es: string;
  readonly inn_en: string;
  readonly drug_class: string;
  readonly rxcui: string;
  readonly atc: readonly string[];
  readonly role_in_regimen: "primary" | "combination_partner" | "adjunctive" | "rescue";
  readonly posology: {
    readonly loading_dose: string | null;
    readonly maintenance_dose: string;
    readonly route: RouteId;
    readonly frequency_label: string;
    readonly dosing_interval_days: number;
    readonly max_daily_dose_text?: string;
    readonly duration: {
      readonly min_days?: number | null;
      readonly max_days?: number | null;
      readonly label: string;
    };
    readonly titration_schedule?: string | null;
    readonly adjustments: {
      readonly renal: string;
      readonly hepatic: string;
      readonly elderly_frail: string;
      readonly pregnancy_lactation: string;
      readonly weight_or_pgx?: string;
    };
    readonly administration_notes?: string;
    readonly tdm_target?: string | null;
    readonly monitoring_parameters: readonly string[];
  };
  readonly pascal_concomitant_link: {
    readonly link_status: ConcomitantLinkStatus;
    readonly pascal_rx_drug_id: string | null;
    readonly medication_order_template: MedicationOrderTemplate;
    readonly interaction_watch_notes?: string;
  };
}

export interface TreatmentLine {
  readonly line_id: string;
  readonly line_kind: TreatmentLineKind;
  readonly line_rank: number;
  readonly line_label: string;
  readonly selection_criteria: string;
  readonly non_pharmacological_measures?: readonly string[];
  readonly guideline_recommendations: readonly GuidelineRecommendationRef[];
  readonly regimen_drugs: readonly RegimenDrug[];
  readonly clinical_notes?: string;
}

export interface TreatmentScenario {
  readonly scenario_id: string;
  readonly scenario_label: string;
  readonly care_settings: readonly CareSettingDx[];
  readonly patient_population: string;
  readonly default_horizon_days: number;
  readonly has_applicable_guidelines: boolean;
  readonly non_pharmacologic_modality?: boolean;
  readonly lines: readonly TreatmentLine[];
}

export interface DrugDiseaseGuardrail {
  readonly id: string;
  readonly severity: "CONTRAINDICATED" | "AVOID" | "CAUTION_MONITOR";
  readonly trigger_drug_ids: readonly string[];
  readonly trigger_atc_prefixes: readonly string[];
  readonly requires_proposed_drug_ids?: readonly string[];
  readonly trigger_rx_tags?: readonly string[];
  readonly message: string;
  readonly guideline_ref?: string;
}

export interface EditorialGovernanceSpec {
  readonly status: string;
  readonly ai_assisted_draft?: boolean;
  readonly clinical_payload_sha256: string;
  readonly last_verified_at: string;
  readonly next_review_due?: string;
  readonly reviewers?: readonly { readonly role: string; readonly status: string; readonly date: string }[];
}

export interface BiologicalEligibility {
  readonly age_days_min?: number | null;
  readonly age_days_max?: number | null;
  readonly sex?: "female" | "male" | "any";
  readonly pregnancy?: "required" | "postpartum_or_pregnant" | "excluded" | "any";
}

export interface DiseaseEntry {
  readonly id: string;
  readonly name_es: string;
  readonly name_en: string;
  readonly declared_maturity_tier: MaturityTier;
  readonly diagnostic_paradigm: DiagnosticParadigm;
  readonly last_reviewed_at: string;
  readonly eligibility?: BiologicalEligibility;
  readonly taxonomy: TaxonomyBlock;
  readonly clinical_overview?: ClinicalOverview;
  readonly signs_and_symptoms?: readonly ClinicalFinding[];
  readonly diagnostic_thresholds?: DiagnosticThresholds;
  readonly pretest_priors_by_setting?: Readonly<Partial<Record<CareSettingDx, Interval>>>;
  readonly prior_spectrum_overrides?: readonly SpectrumOverrideSpec[];
  readonly onset_tempo_overrides?: Readonly<Partial<Record<Exclude<OnsetTempoId, "unknown">, Interval>>>;
  readonly clinical_loss_profile?: ClinicalLossProfile;
  readonly definitional_gate?: DefinitionalGateSpec;
  readonly mandatory_stat_actions?: readonly MandatoryStatActionSpec[];
  readonly hypothesis_validation_tests?: readonly HypothesisTestSpec[];
  readonly diagnostic_criteria?: readonly DiagnosticCriteriaSpec[];
  readonly evolution?: EvolutionBlock;
  readonly treatment_schemes?: readonly TreatmentScenario[];
  readonly drug_disease_guardrails?: readonly DrugDiseaseGuardrail[];
  readonly provenance?: readonly { readonly type: string; readonly id: string; readonly note?: string }[];
  readonly editorial_governance?: EditorialGovernanceSpec;
}

export interface SyndromePanelSpec {
  readonly syndrome_id: string;
  readonly name_es: string;
  readonly description_es?: string;
  readonly care_settings: readonly CareSettingDx[];
  readonly candidate_disease_ids: readonly string[];
  readonly cant_miss_disease_ids?: readonly string[];
  readonly other_causes_prior_weight?: number;
  readonly mutually_exclusive_clusters: readonly (readonly string[])[];
  readonly coexistence_pairs: readonly {
    readonly diseases: readonly [string, string];
    readonly clinical_note_es: string;
  }[];
  readonly shared_concept_mappings: readonly {
    readonly concept_id: string;
    readonly label_es: string;
    readonly kind: "finding" | "test";
    readonly disease_targets: Readonly<Record<string, string>>;
  }[];
}

export type SemiologyLayer =
  | "subjective_anamnesis"
  | "objective_vitals"
  | "objective_physical_exam"
  | "diagnostic_test";

export type ExamSystem =
  | "abcde_general"
  | "respiratory"
  | "cardiovascular"
  | "neurological"
  | "perfusion_abdomen_skin"
  | "mental_status"
  | "history"
  | "diagnostic_test";

export type ExamTechnique =
  | "vital_measurement"
  | "inspection"
  | "palpation"
  | "percussion"
  | "auscultation"
  | "bedside_maneuver"
  | "neuro_focal"
  | "mental_status_exam"
  | "interview"
  | "diagnostic_test";

export type OnsetTempoId =
  | "unknown"
  | "hyperacute_min"
  | "acute_hours_days"
  | "subacute_weeks"
  | "chronic_months"
  | "acute_on_chronic";

export type InformantReliability = "reliable" | "limited_altered_sensorium" | "unknown";

export type AllergyId =
  | "betalactam"
  | "macrolide"
  | "fluoroquinolone"
  | "azole"
  | "acei_angioedema"
  | "nsaid"
  | "ssri_snri";

export interface PatientDemographics {
  readonly age_years?: number | null;
  readonly age_days?: number | null;
  readonly sex?: "female" | "male" | "other" | "unknown";
  readonly weight_kg?: number | null;
  readonly height_cm?: number | null;
}

export interface BedsideVitalsInput {
  readonly temp_c?: number | null;
  readonly hr_bpm?: number | null;
  readonly rr_bpm?: number | null;
  readonly sbp_mmhg?: number | null;
  readonly dbp_mmhg?: number | null;
  readonly spo2_pct?: number | null;
  readonly fio2_pct?: number | null;
  readonly on_supplemental_o2?: boolean | null;
  readonly gcs_total?: number | null;
  readonly avpu?: "A" | "V" | "P" | "U" | null;
  readonly capillary_glucose_mg_dl?: number | null;
}

export interface AbcdePrimaryFlags {
  readonly airway_compromised?: boolean;
  readonly breathing_distress?: boolean;
  readonly circulation_shock_or_hypoperfusion?: boolean;
  readonly disability_acute_altered_mental?: boolean;
}

export interface CompiledVitalsSummary {
  readonly vitals_entered_count: number;
  readonly bmi: number | null;
  readonly map_mmhg: number | null;
  readonly pulse_pressure_pct: number | null;
  readonly shock_index: number | null;
  readonly sf_ratio: number | null;
  readonly qsofa_interval: Interval | null;
  readonly news2_interval: { readonly low: number; readonly high: number; readonly entered_params: number } | null;
  readonly abcde_critical: boolean;
  readonly abcde_triggered_axes: readonly string[];
  readonly derived_concept_findings: Readonly<Record<string, FindingObservationState>>;
  readonly derived_modifiers: PatientModifiers;
  readonly stat_vital_alerts: readonly MandatoryStatActionSpec[];
}

export interface DiseaseRxCouplingSummary {
  readonly effective_rx_line_harm_full_clu: number;
  readonly effective_rx_line_harm_emp_clu: number;
  readonly harm_delta_full_clu: number;
  readonly harm_delta_emp_clu: number;
  readonly alerts: readonly DiseaseDrugAlert[];
  readonly safe_alternative_line_label_es: string | null;
  readonly all_1l_blocked: boolean;
}

export interface ExternalBaselineDrugSpec {
  readonly drug_id: string;
  readonly name_es?: string;
  readonly atc?: readonly string[];
  readonly tags?: readonly string[];
}

export interface OnsetTempoSpec {
  readonly tempo_id: Exclude<OnsetTempoId, "unknown">;
  readonly label_es: string;
  readonly hint_es: string;
  readonly temporal_pattern_sslr?: Readonly<Partial<Record<TemporalPattern, Interval>>>;
  readonly disease_sslr?: Readonly<Record<string, Interval>>;
}

export interface ChiefComplaintSpec {
  readonly complaint_id: string;
  readonly label_es: string;
  readonly subtitle_es: string;
  readonly focus_disease_ids: readonly string[];
  readonly focus_domains: readonly string[];
}

export interface CoarseEvidenceTargetSpec {
  readonly lr_pos: Interval;
  readonly lr_neg?: Interval;
  readonly axis: string;
  readonly r_g: number;
  readonly evidence_grade?: EvidenceGrade;
  readonly subsumed_by_native_findings?: readonly string[];
}

export interface SharedExplorerConceptSpec {
  readonly concept_id: string;
  readonly label_es: string;
  readonly kind: "finding" | "test";
  readonly granularity?: "coarse_symptom" | "atomic_finding";
  readonly semiology_layer?: SemiologyLayer;
  readonly exam_system?: ExamSystem;
  readonly exam_technique?: ExamTechnique;
  readonly domain: string;
  readonly is_red_flag?: boolean;
  readonly hpo_id?: string | null;
  readonly snomed_ct?: string | null;
  readonly loinc_code?: string | null;
  readonly matches_native_finding_ids?: readonly string[];
  readonly matches_native_test_ids?: readonly string[];
  readonly replaces_native_keys?: readonly string[];
  readonly disease_targets: Readonly<Record<string, string>>;
  readonly target_propagation?: Readonly<Record<string, "bidirectional" | "present_only">>;
  readonly coarse_evidence_targets?: Readonly<Record<string, CoarseEvidenceTargetSpec>>;
  readonly narrative_phrases_es?: readonly string[];
  readonly narrative_intrinsic_absent_es?: readonly string[];
}

export interface ConceptRelationsSpec {
  readonly implies?: readonly {
    readonly from: string;
    readonly to: string;
    readonly propagation?: "bidirectional" | "modus_ponens_only";
    readonly rationale?: string;
  }[];
  readonly mutually_exclusive?: readonly (readonly string[])[];
}

export interface ModalityBundleSpec {
  readonly bundle_id: string;
  readonly label_es: string;
  readonly domain: string;
  readonly turnaround_hours: number;
  readonly invasiveness: "non_invasive" | "minimally_invasive" | "invasive";
  readonly disease_targets: Readonly<Record<string, string>>;
}

export interface ExplorerConceptsConfig {
  readonly concepts_version: string;
  readonly last_updated: string;
  readonly description_es?: string;
  readonly chief_complaints?: readonly ChiefComplaintSpec[];
  readonly onset_tempo_strata?: readonly OnsetTempoSpec[];
  readonly shared_concepts: readonly SharedExplorerConceptSpec[];
  readonly concept_aliases?: Readonly<Record<string, string>>;
  readonly concept_relations?: ConceptRelationsSpec;
  readonly exam_system_overrides?: Readonly<Record<string, ExamSystem>>;
  readonly exam_technique_overrides?: Readonly<Record<string, ExamTechnique>>;
  readonly colloquial_synonyms_es?: Readonly<Record<string, readonly string[]>>;
  readonly modality_bundles: readonly ModalityBundleSpec[];
}

export interface ExplorerConceptStratumSummary {
  readonly stratum_id: string;
  readonly label: string;
  readonly numeric_min: number | null;
  readonly numeric_max: number | null;
}

export interface ExplorerConceptCatalogEntry {
  readonly concept_id: string;
  readonly label_es: string;
  readonly kind: "finding" | "test";
  readonly granularity?: "coarse_symptom" | "atomic_finding";
  readonly semiology_layer: SemiologyLayer;
  readonly exam_system: ExamSystem;
  readonly exam_technique: ExamTechnique;
  readonly domain: string;
  readonly is_red_flag: boolean;
  readonly hpo_id: string | null;
  readonly snomed_ct: string | null;
  readonly loinc_code: string | null;
  readonly lr_pos: Interval | null;
  readonly lr_neg: Interval | null;
  readonly result_mode: TestResultMode;
  readonly strata: readonly ExplorerConceptStratumSummary[];
  readonly turnaround_hours: number;
  readonly invasiveness: "non_invasive" | "minimally_invasive" | "invasive";
  readonly care_settings: readonly CareSettingDx[];
  readonly disease_targets: Readonly<Record<string, string>>;
  readonly target_propagation: Readonly<Record<string, "bidirectional" | "present_only">>;
  readonly coarse_evidence_targets?: Readonly<Record<string, CoarseEvidenceTargetSpec>>;
  readonly synonyms_es: readonly string[];
}

export type ExplorerPoolStatus = "ACTIVE_MATCH" | "RULED_OUT_BY_EVIDENCE" | "UNEXPLORED_BACKGROUND";

export interface EvidenceByLayerCounts {
  readonly antecedents_overrides: number;
  readonly subjective_anamnesis: number;
  readonly objective_vitals: number;
  readonly objective_physical_exam: number;
  readonly diagnostic_test: number;
}

export interface SemiologyCoverageSummary {
  readonly active_antecedents_count: number;
  readonly subjective_count: number;
  readonly objective_vitals_count: number;
  readonly objective_physical_count: number;
  readonly tests_count: number;
}

export interface ExplorerHypothesisEntry {
  readonly disease_id: string;
  readonly name_es: string;
  readonly icd11_code: string;
  readonly chapter_code: string;
  readonly diagnostic_paradigm: DiagnosticParadigm;
  readonly pool_status: ExplorerPoolStatus;
  readonly evidence_match_count: number;
  readonly evidence_by_layer: EvidenceByLayerCounts;
  readonly log_bayes_factor: number;
  readonly semiology_log_bayes_factor: number;
  readonly evpi_clu: number;
  readonly pretest_probability: Interval;
  readonly after_semiology_probability: Interval;
  readonly posterior_probability: Interval;
  readonly posterior_mid: number;
  readonly decision: DiagnosticDecisionEnum;
  readonly reason_code: DiagnosticReasonCodeV2;
  readonly pascal_badge: PascalClinicalBadgeV2;
  readonly clu_cuts: CluCutsSummary;
  readonly stakes_clu: {
    readonly l_fn_clu: number;
    readonly l_fp_full_clu: number;
    readonly l_fp_emp_clu: number;
    readonly p_star: number;
    readonly delay_rate_per_hour: number;
  };
  readonly applied_evidence: readonly AppliedEvidenceV2[];
  readonly subsumed_evidence: readonly { readonly id: string; readonly source_kind: string; readonly subsumed_by: string }[];
  readonly applied_spectrum_overrides: readonly string[];
  readonly criteria_summaries: readonly CriteriaEvaluationResponse[];
  readonly rx_coupling: DiseaseRxCouplingSummary;
}

export interface ExplorerPoolActionRec {
  readonly concept_id: string;
  readonly label_es: string;
  readonly kind: "finding" | "test";
  readonly semiology_layer: SemiologyLayer;
  readonly exam_system: ExamSystem;
  readonly exam_technique: ExamTechnique;
  readonly domain: string;
  readonly is_bundle: boolean;
  readonly diseases_informed: readonly string[];
  readonly joint_evsi_clu: number;
  readonly shared_burden_clu: number;
  readonly joint_enbs_clu: number;
  readonly turnaround_hours: number;
  readonly invasiveness: "non_invasive" | "minimally_invasive" | "invasive";
  readonly is_actionable: boolean;
}

export interface ExplorerPoolResponseV2 {
  readonly setting: CareSettingDx;
  readonly chief_complaint_id: string;
  readonly onset_tempo: OnsetTempoId;
  readonly informant_reliability: InformantReliability;
  readonly evaluated_pool_size: number;
  readonly vitals_summary: CompiledVitalsSummary;
  readonly derived_criteria_prefill: Readonly<Record<string, Readonly<Record<string, CriteriaItemAnswer>>>>;
  readonly semiology_coverage: SemiologyCoverageSummary;
  readonly active_hypotheses: readonly ExplorerHypothesisEntry[];
  readonly ruled_out_hypotheses: readonly ExplorerHypothesisEntry[];
  readonly background_hypotheses: readonly ExplorerHypothesisEntry[];
  readonly coexistence_alerts: readonly { readonly diseases: readonly [string, string]; readonly clinical_note_es: string }[];
  readonly recommended_pool_findings: readonly ExplorerPoolActionRec[];
  readonly recommended_pool_subjective: readonly ExplorerPoolActionRec[];
  readonly recommended_pool_objective: readonly ExplorerPoolActionRec[];
  readonly recommended_pool_tests: readonly ExplorerPoolActionRec[];
  readonly mandatory_stat_actions: readonly MandatoryStatActionSpec[];
  readonly total_active_evpi_clu: number;
  readonly total_pool_evpi_clu: number;
  readonly audit_envelope: AuditEnvelopeDx;
}

export interface DiseaseCubeV2 {
  readonly cube_version: string;
  readonly schema_version: "2.0.0";
  readonly pascal_rx_contract_version: "2.1.0";
  readonly last_reviewed_at: string;
  readonly language: "es";
  readonly disclaimer: string;
  readonly guidelines_registry: GuidelinesRegistryV1;
  readonly citations_registry?: CitationsRegistryV1;
  readonly rx_contract?: {
    readonly snapshot: RxContractSnapshotV21;
    readonly atc_class_matrix: AtcClassSafetyMatrixV1;
  };
  readonly regional_overlays?: Readonly<Record<string, RegionalOverlaySpec>>;
  readonly icd11_chapters_covered: readonly string[];
  readonly diseases: Readonly<Record<string, DiseaseEntry>>;
  readonly syndromes: Readonly<Record<string, SyndromePanelSpec>>;
  readonly explorer_concepts?: ExplorerConceptsConfig;
}

export interface AuditEnvelopeDx {
  readonly engine_version: string;
  readonly cube_version: string;
  readonly schema_version: "2.0.0";
  readonly pascal_rx_contract_version: "2.1.0";
  readonly output_sha256_prefix: string;
}

export interface PascalClinicalBadgeV2 {
  readonly level_id: PascalClinicalLevelId;
  readonly title_es: string;
  readonly subtitle_es: string;
  readonly action_summary_es: string;
  readonly bandana_color: PascalBandanaColor;
  readonly color_hex: string;
  readonly bg_tint_hex: string;
  readonly posture_id: PascalPostureId;
  readonly asset_key: string;
  readonly probability_interval_pct: Interval;
  readonly threshold_markers_pct: { readonly test: number; readonly emp: number | null; readonly conf: number };
  readonly certainty_width_pct: number;
  readonly active_red_flags: readonly string[];
  readonly has_red_flag_alert: boolean;
  readonly is_urgent_confirmed: boolean;
  readonly is_zero_evidence: boolean;
  readonly missing_definitional_items: readonly string[];
}

export interface CluCutsSummary {
  readonly regime: "NO_TEST_BINARY_CUT" | "NON_TIME_CRITICAL_3_ZONES" | "HYPERACUTE_DIRECT_EMPIRIC" | "FULL_4_ZONES";
  readonly p_star: number;
  readonly t_test: number;
  readonly t_emp: number | null;
  readonly t_conf: number;
  readonly l_delay_clu: number;
  readonly anchor_test_id: string | null;
}

export interface ActionEvaluationV2 {
  readonly action_id: string;
  readonly kind: "EXCLUDE" | "CONFIRM" | "WAIT_AND_TEST" | "EMPIRIC_AND_TEST";
  readonly decision: DiagnosticDecisionEnum;
  readonly test_id: string | null;
  readonly L_low: number;
  readonly L_high: number;
  readonly lambda: number;
  readonly J_pascal: number;
  readonly minimax_regret: number;
}

export interface CandidateVoiRecommendation {
  readonly source_kind: "finding" | "test";
  readonly id: string;
  readonly name: string;
  readonly turnaround_hours: number;
  readonly invasiveness: TestInvasiveness;
  readonly evsi_interval_clu: Interval;
  readonly evsi_pascal_clu: number;
  readonly test_burden_clu: number;
  readonly enbs_interval_clu: Interval;
  readonly enbs_1step_clu: number;
  readonly enbs_2step_clu: number;
  readonly enbs_per_hour_clu: number;
  readonly delta_net_benefit: number;
  readonly predicted_p_pos: number;
  readonly is_actionable: boolean;
}

export interface AppliedEvidenceV2 {
  readonly source_kind: "finding" | "test";
  readonly id: string;
  readonly state: string;
  readonly independence_group: string;
  readonly r_g: number;
  readonly beta_skj: number;
  readonly weight_euler: number;
  readonly lr_used: Interval;
}

export interface HypothesisEvaluationResponseV2 {
  readonly disease_id: string;
  readonly setting: CareSettingDx;
  readonly diagnostic_paradigm: DiagnosticParadigm;
  readonly pretest_probability: Interval;
  readonly posterior_probability: Interval;
  readonly posterior_mid: number;
  readonly effective_bayes_factor: number;
  readonly stakes_clu: {
    readonly l_fn_clu: number;
    readonly l_fp_full_clu: number;
    readonly l_fp_emp_clu: number;
    readonly p_star: number;
    readonly delay_rate_per_hour: number;
  };
  readonly clu_cuts: CluCutsSummary;
  readonly action_evaluations: readonly ActionEvaluationV2[];
  readonly decision: DiagnosticDecisionEnum;
  readonly reason_code: DiagnosticReasonCodeV2;
  readonly pascal_badge: PascalClinicalBadgeV2;
  readonly applied_evidence: readonly AppliedEvidenceV2[];
  readonly subsumed_evidence: readonly { readonly id: string; readonly source_kind: string; readonly subsumed_by: string }[];
  readonly ignored_unknown_or_indeterminate: readonly string[];
  readonly applied_spectrum_overrides: readonly string[];
  readonly mandatory_stat_actions: readonly MandatoryStatActionSpec[];
  readonly recommended_next_findings: readonly CandidateVoiRecommendation[];
  readonly recommended_next_tests: readonly CandidateVoiRecommendation[];
  readonly audit_envelope: AuditEnvelopeDx;
}

export interface DifferentialEvaluationResponseV2 {
  readonly syndrome_id: string;
  readonly syndrome_name_es: string;
  readonly setting: CareSettingDx;
  readonly ranked_hypotheses: readonly {
    readonly disease_id: string;
    readonly name_es: string;
    readonly icd11_code: string;
    readonly is_cant_miss: boolean;
    readonly posterior_probability: Interval;
    readonly posterior_mid: number;
    readonly competitive_probability: number | null;
    readonly decision: DiagnosticDecisionEnum;
    readonly reason_code: DiagnosticReasonCodeV2;
    readonly pascal_badge: PascalClinicalBadgeV2;
    readonly clu_cuts: CluCutsSummary;
  }[];
  readonly coexistence_alerts: readonly { readonly diseases: readonly [string, string]; readonly clinical_note_es: string }[];
  readonly joint_next_actions: readonly {
    readonly concept_id: string;
    readonly label_es: string;
    readonly kind: "finding" | "test";
    readonly diseases_informed: readonly string[];
    readonly joint_evsi_clu: number;
    readonly shared_burden_clu: number;
    readonly joint_enbs_clu: number;
    readonly is_actionable: boolean;
  }[];
  readonly mandatory_stat_actions: readonly MandatoryStatActionSpec[];
  readonly total_diagnostic_evpi_clu: number;
  readonly audit_envelope: AuditEnvelopeDx;
}

export interface CriteriaEvaluationResponse {
  readonly disease_id: string;
  readonly criteria_id: string;
  readonly criteria_name: string;
  readonly criteria_type: CriteriaType;
  readonly status: "DETERMINATE" | "INDETERMINATE_MISSING_ITEMS" | "NOT_MET";
  readonly score_interval: Interval | null;
  readonly matched_classifications: readonly string[];
  readonly possible_classifications: readonly string[];
  readonly missing_item_ids: readonly string[];
  readonly recommended_actions: readonly string[];
  readonly audit_envelope: AuditEnvelopeDx;
}

export interface UnlinkedDrugSummary {
  readonly drug_name_es: string;
  readonly inn_en: string;
  readonly rxcui: string;
  readonly atc: readonly string[];
  readonly reason: string;
}

export type AlertResolutionTier =
  | "tier1_monograph"
  | "atc_class_fallback"
  | "disease_guardrail"
  | "allergy_guardrail";

export interface DiseaseDrugAlert {
  readonly id: string;
  readonly severity: "CONTRAINDICATED" | "AVOID" | "CAUTION_MONITOR" | "COVERAGE_GAP";
  readonly matched_drugs: readonly string[];
  readonly message: string;
  readonly guideline_ref?: string | null;
  readonly resolution_tier?: AlertResolutionTier;
}

export interface ConcomitantEvaluationPackage {
  readonly disease_id: string;
  readonly scenario_id: string;
  readonly line_id: string;
  readonly line_label: string;
  readonly pascal_rx_contract_version: "2.1.0";
  readonly proposed_orders: readonly PascalRxMedicationOrder[];
  readonly combined_regimen_orders: readonly PascalRxMedicationOrder[];
  readonly duplicate_drug_ids: readonly string[];
  readonly unlinked_drugs: readonly UnlinkedDrugSummary[];
  readonly rx_coverage_ratio: number;
  readonly disease_drug_alerts: readonly DiseaseDrugAlert[];
  readonly suggested_rx_labs_from_dx: readonly PascalRxLabField[];
  readonly guideline_recommendations: readonly GuidelineRecommendationRef[];
  readonly audit_envelope: AuditEnvelopeDx;
}

export interface VectorialMaturityReport {
  readonly disease_id: string;
  readonly diagnostic_paradigm: DiagnosticParadigm;
  readonly vector_maturity: string;
  readonly d_level: "D0" | "D1" | "D2" | "D3";
  readonly e_level: "E0" | "E1";
  readonly rx_level: "Rx0" | "Rx1" | "Rx2";
  readonly declared_tier: MaturityTier;
  readonly computed_tier: MaturityTier;
  readonly tier_matches_declared: boolean;
  readonly validation_error_count: number;
  readonly rx_linked_drug_count: number;
  readonly rx_tier2_covered_drug_count?: number;
  readonly rx_total_drug_count: number;
}

export interface PascalRxKbSubset {
  readonly drugs: Readonly<
    Record<
      string,
      {
        readonly available_routes: readonly RouteId[];
        readonly tags?: readonly string[];
        readonly reference_daily_dose_mg?: number;
      }
    >
  >;
  readonly hard_guardrails?: readonly {
    readonly id: string;
    readonly required_tags: readonly string[];
    readonly severity: string;
    readonly message: string;
  }[];
}

export type SemiologyDictionaryCategory =
  | "symptom"
  | "physical_sign"
  | "syndrome"
  | "diagnostic_test"
  | "vital_sign"
  | "antecedent"
  | "drug";

export type SemiologyMapsToKind = "finding" | "test" | "vital" | "modifier" | "drug" | "semiology";

export interface SemiologyDictionaryEntry {
  readonly id: string;
  readonly term_es: string;
  readonly category: SemiologyDictionaryCategory;
  readonly semiology_layer: SemiologyLayer;
  readonly exam_system: ExamSystem;
  readonly exam_technique: ExamTechnique;
  readonly specialties: readonly string[];
  readonly insert_text_es: string;
  readonly insert_negated_es: string | null;
  readonly insert_template_es: string | null;
  readonly cursor_offset: number | null;
  readonly negatable: boolean;
  readonly brief_def_es: string;
  readonly exam_cue_es: string | null;
  readonly red_flag_note_es: string | null;
  readonly is_red_flag: boolean;
  readonly aliases_es: readonly string[];
  readonly maps_to_kind: SemiologyMapsToKind;
  readonly maps_to_concept_id: string | null;
  readonly engine_linked: boolean;
}

export interface SemiologyDictionaryV1 {
  readonly dictionary_version: string;
  readonly schema_version: string;
  readonly last_updated: string;
  readonly language: "es";
  readonly description_es: string;
  readonly entry_count: number;
  readonly entries: readonly SemiologyDictionaryEntry[];
}

export interface ExternalRxLexiconEntry {
  readonly drug_id: string;
  readonly name_es: string;
  readonly inn_en: string;
  readonly atc: readonly string[];
  readonly drug_class_es: string;
  readonly aliases_es: readonly string[];
  readonly implied_antineoplastic_therapy?: Exclude<AntineoplasticTherapyClass, "none" | "unknown">;
  readonly implies_active_cancer?: boolean;
  readonly extra_tags?: readonly string[];
  readonly clinical_watch_es: string;
}

export interface SemiologyPullItemSpec {
  readonly dictionary_id: string;
  readonly role: "core" | "red_flag" | "severity" | "mimic_ruleout";
  readonly priority: number;
}

export interface SemiologyPullCluster {
  readonly cluster_id: string;
  readonly label_es: string;
  readonly short_label_es: string;
  readonly icon: string;
  readonly clinical_domain: string;
  readonly trigger_aliases_es: readonly string[];
  readonly parent_concept_ids: readonly string[];
  readonly description_es: string;
  readonly items: readonly SemiologyPullItemSpec[];
}

export interface ClinicalPullClusterSummary {
  readonly cluster_id: string;
  readonly label_es: string;
  readonly short_label_es: string;
  readonly icon: string;
  readonly description_es: string;
  readonly item_count: number;
  readonly red_flag_count: number;
  readonly parent_concept_ids: readonly string[];
}

export type SecondLookMatchChannel =
  | "phonetic_es"
  | "symspell_dl1"
  | "compositional_frame"
  | "colloquial_es"
  | "rx_external_typo";

export type SecondLookTargetKind = "finding" | "test" | "modifier" | "drug" | "external_drug" | "semiology";

export interface SecondLookSuggestion {
  readonly id: string;
  readonly raw_span: string;
  readonly span_start: number;
  readonly span_end: number;
  readonly suggested_label_es: string;
  readonly insert_text_es: string;
  readonly target_kind: SecondLookTargetKind;
  readonly target_id: string;
  readonly dictionary_id?: string | null;
  readonly polarity: "present" | "absent";
  readonly confidence: number;
  readonly match_channel: SecondLookMatchChannel;
  readonly explanation_es: string;
  readonly external_drug?: ExternalBaselineDrugSpec | null;
  readonly modifier_patch?: Readonly<Record<string, boolean | string>> | null;
}
