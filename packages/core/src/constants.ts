/**
 * PASCAL-Dx v2.0.0 — Canonical Constants & Validation Sets
 * Strictly aligned 1:1 with scripts/verify_cube_v2.py and @pascal-rx/core v2.1.0.
 */

import type {
  AxisCorrelationTier,
  DiagnosticDecisionEnum,
  EvidenceGrade,
  PascalBandanaColor,
  PascalClinicalLevelId,
  PascalPostureId,
} from "./types.ts";

export const ENGINE_VERSION = "2.0.0";
export const SCHEMA_VERSION = "2.0.0" as const;
export const CUBE_VERSION = "2.0.0-seed";
export const PASCAL_RX_CONTRACT_VERSION = "2.1.0" as const;

export const LOG_ODDS_CLAMP = 20.0;
export const KAPPA_LAMBDA_CLU = 1.0;
export const VOI_AMBIGUITY_GAP_CLU = 0.5;
export const VOI_REGRET_THRESHOLD_CLU = 0.8;

export const SKJ_BETA_SEMIOLOGY = 0.7;
export const SKJ_BETA_TEST = 0.95;
export const SKJ_BETA_GOLD = 1.0;

export const AXIS_CORRELATION_MAP: Readonly<Record<AxisCorrelationTier, number>> = {
  independent: 0.0,
  same_organ_system: 0.35,
  same_pathophysiology: 0.55,
  same_analyte_or_target: 0.75,
};

export const GRADE_EPIST_ETA: Readonly<Record<EvidenceGrade, number>> = {
  A: 0.0,
  B: 0.08,
  C: 0.16,
  D: 0.25,
};

export const GRADE_CAT_WEIGHT: Readonly<Record<EvidenceGrade, number>> = {
  A: 0.15,
  B: 0.25,
  C: 0.35,
  D: 0.45,
};

export const BASE_PROCEDURAL_CLU: Readonly<Record<string, number>> = {
  bedside_sign: 0.01,
  non_invasive: 0.05,
  minimally_invasive: 0.1,
  invasive: 1.2,
};

export interface PascalBadgeVisualSpec {
  readonly level_id: PascalClinicalLevelId;
  readonly title_es: string;
  readonly subtitle_es: string;
  readonly bandana_color: PascalBandanaColor;
  readonly color_hex: string;
  readonly bg_tint_hex: string;
  readonly posture_id: PascalPostureId;
  readonly asset_key: string;
}

export const PASCAL_BADGE_MAP: Readonly<Record<DiagnosticDecisionEnum, PascalBadgeVisualSpec>> = {
  RULED_OUT_EXCLUDE: {
    level_id: "PASCAL_BAJA_SOSPECHA",
    title_es: "Pascal · Baja sospecha",
    subtitle_es: "Poco probable con los datos actuales",
    bandana_color: "mint_green",
    color_hex: "#0F766E",
    bg_tint_hex: "#F0FDFA",
    posture_id: "relaxed_sit",
    asset_key: "pascal_clinical_mint",
  },
  TEST_TO_VALIDATE: {
    level_id: "PASCAL_RASTREADOR",
    title_es: "Pascal · Rastreador",
    subtitle_es: "Hipótesis abierta — validar con próximo estudio",
    bandana_color: "amber",
    color_hex: "#D97706",
    bg_tint_hex: "#FFFBEB",
    posture_id: "tracking_alert",
    asset_key: "pascal_clinical_amber",
  },
  RULED_IN_TREAT: {
    level_id: "PASCAL_CONFIRMADO",
    title_es: "Pascal · Confirmado",
    subtitle_es: "Hipótesis sustentada — pasar a esquema terapéutico",
    bandana_color: "clinical_blue",
    color_hex: "#1D4ED8",
    bg_tint_hex: "#EFF6FF",
    posture_id: "pointer_firm",
    asset_key: "pascal_clinical_blue",
  },
  EMPIRIC_TREAT_AND_TEST: {
    level_id: "PASCAL_GUARDIAN_CLINICO",
    title_es: "Pascal · Guardián Clínico",
    subtitle_es: "Asimetría de Pascal: actuar hoy y confirmar",
    bandana_color: "crimson_red",
    color_hex: "#DC2626",
    bg_tint_hex: "#FEF2F2",
    posture_id: "guardian_urgent",
    asset_key: "pascal_clinical_crimson",
  },
};

export const VALID_ICD11_CHAPTERS: ReadonlySet<string> = new Set(
  Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(2, "0")),
);
export const VALID_CARE_SETTINGS: ReadonlySet<string> = new Set(["outpatient", "emergency", "ward", "icu"]);
export const VALID_ROUTES_RX: ReadonlySet<string> = new Set([
  "oral", "enteral_tube", "iv", "sc", "im", "transdermal", "inhaled", "sublingual",
]);
export const VALID_EVIDENCE_GRADES: ReadonlySet<string> = new Set(["A", "B", "C", "D"]);
export const VALID_EVIDENCE_ORIGINS: ReadonlySet<string> = new Set([
  "meta_analysis_dta", "cohort_study_dta", "guideline_derived", "expert_calibrated",
]);
export const VALID_DIAGNOSTIC_PARADIGMS: ReadonlySet<string> = new Set([
  "bayesian_probabilistic", "criteria_driven", "definitional_gold_standard", "clinical_pattern_recognition",
]);
export const VALID_RX_LAB_FIELDS: ReadonlySet<string> = new Set([
  "gfr_ml_min", "crp_mg_l", "albumin_g_dl", "qtc_ms",
  "potassium_meq_l", "magnesium_mg_dl", "sodium_meq_l",
  "platelets_k", "heart_rate_bpm",
]);

export const PASCAL_RX_SEED_DRUGS_V21: ReadonlySet<string> = new Set([
  "tamoxifen", "paroxetine", "venlafaxine", "amlodipine", "rosuvastatin",
  "atorvastatin", "simvastatin", "voriconazole", "isavuconazole", "amiodarone",
  "fentanyl", "apixaban", "ciprofloxacin", "levofloxacin", "clarithromycin",
  "doxycycline", "furosemide", "spironolactone", "quetiapine", "ondansetron",
  "ibuprofen", "acetaminophen", "calcium_carbonate", "omeprazole",
  "posaconazole_susp", "phenytoin", "rifampin", "meropenem", "valproate", "linezolid",
]);
