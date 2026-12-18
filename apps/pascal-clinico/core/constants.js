import rxContractRaw from "./rx_contract_v21.js";
export const ENGINE_VERSION = "2.2.0";
export const SCHEMA_VERSION = "2.0.0";
export const CUBE_VERSION = "10.3.0-copilot-3layer-oncology-pulls";
export const PASCAL_RX_CONTRACT_VERSION = "2.1.0";
export const LOG_ODDS_CLAMP = 20.0;
export const KAPPA_LAMBDA_CLU = 1.0;
export const VOI_AMBIGUITY_GAP_CLU = 0.5;
export const VOI_REGRET_THRESHOLD_CLU = 0.8;
export const SKJ_BETA_SEMIOLOGY = 0.7;
export const SKJ_BETA_TEST = 0.95;
export const SKJ_BETA_GOLD = 1.0;
export const AXIS_CORRELATION_MAP = {
    independent: 0.0,
    same_organ_system: 0.35,
    same_pathophysiology: 0.55,
    same_analyte_or_target: 0.75
};
export const GRADE_EPIST_ETA = {
    A: 0.0,
    B: 0.08,
    C: 0.16,
    D: 0.25
};
export const GRADE_CAT_WEIGHT = {
    A: 0.15,
    B: 0.25,
    C: 0.35,
    D: 0.45
};
export const BASE_PROCEDURAL_CLU = {
    bedside_sign: 0.01,
    non_invasive: 0.05,
    minimally_invasive: 0.1,
    invasive: 1.2
};
export const PASCAL_BADGE_MAP = {
    RULED_OUT_EXCLUDE: {
        level_id: "PASCAL_BAJA_SOSPECHA",
        title_es: "Pascal · Baja sospecha",
        subtitle_es: "Poco probable con los datos actuales",
        bandana_color: "mint_green",
        color_hex: "#0F766E",
        bg_tint_hex: "#F0FDFA",
        posture_id: "relaxed_sit",
        asset_key: "pascal_clinical_mint"
    },
    TEST_TO_VALIDATE: {
        level_id: "PASCAL_RASTREADOR",
        title_es: "Pascal · Rastreador",
        subtitle_es: "Hipótesis abierta — validar con próximo estudio",
        bandana_color: "amber",
        color_hex: "#D97706",
        bg_tint_hex: "#FFFBEB",
        posture_id: "tracking_alert",
        asset_key: "pascal_clinical_amber"
    },
    RULED_IN_TREAT: {
        level_id: "PASCAL_CONFIRMADO",
        title_es: "Pascal · Confirmado",
        subtitle_es: "Hipótesis sustentada — pasar a esquema terapéutico",
        bandana_color: "clinical_blue",
        color_hex: "#1D4ED8",
        bg_tint_hex: "#EFF6FF",
        posture_id: "pointer_firm",
        asset_key: "pascal_clinical_blue"
    },
    EMPIRIC_TREAT_AND_TEST: {
        level_id: "PASCAL_GUARDIAN_CLINICO",
        title_es: "Pascal · Guardián Clínico",
        subtitle_es: "Asimetría de Pascal: actuar hoy y confirmar",
        bandana_color: "crimson_red",
        color_hex: "#DC2626",
        bg_tint_hex: "#FEF2F2",
        posture_id: "guardian_urgent",
        asset_key: "pascal_clinical_crimson"
    }
};
export const VALID_ICD11_CHAPTERS = new Set(Array.from({
    length: 26
}, (_, i)=>String(i + 1).padStart(2, "0")));
export const VALID_CARE_SETTINGS = new Set([
    "outpatient",
    "emergency",
    "ward",
    "icu"
]);
export const VALID_ROUTES_RX = new Set([
    "oral",
    "enteral_tube",
    "iv",
    "sc",
    "im",
    "transdermal",
    "inhaled",
    "sublingual"
]);
export const VALID_INFUSION_MODES_RX = new Set([
    "bolus",
    "extended",
    "continuous"
]);
export const VALID_THERAPY_STATUS_RX = new Set([
    "chronic",
    "new_start",
    "days_known"
]);
export const VALID_EVIDENCE_GRADES = new Set([
    "A",
    "B",
    "C",
    "D"
]);
export const VALID_EVIDENCE_ORIGINS = new Set([
    "meta_analysis_dta",
    "cohort_study_dta",
    "guideline_derived",
    "expert_calibrated"
]);
export const VALID_DIAGNOSTIC_PARADIGMS = new Set([
    "bayesian_probabilistic",
    "criteria_driven",
    "definitional_gold_standard",
    "clinical_pattern_recognition"
]);
export const VALID_RX_LAB_FIELDS = new Set([
    "gfr_ml_min",
    "crp_mg_l",
    "albumin_g_dl",
    "qtc_ms",
    "potassium_meq_l",
    "magnesium_mg_dl",
    "sodium_meq_l",
    "platelets_k",
    "heart_rate_bpm"
]);
export const VALID_TEMPORAL_PATTERNS = new Set([
    "hyperacute",
    "acute",
    "subacute",
    "chronic",
    "relapsing_remitting",
    "episodic_recurrent",
    "acute_on_chronic"
]);
export const VALID_GUARDRAIL_SEVERITIES = new Set([
    "CONTRAINDICATED",
    "AVOID",
    "CAUTION_MONITOR"
]);
const BUNDLED_RX_CONTRACT = rxContractRaw;
export const RX_CONTRACT_SNAPSHOT = BUNDLED_RX_CONTRACT.snapshot;
export const ATC_CLASS_SAFETY_MATRIX = BUNDLED_RX_CONTRACT.atc_class_matrix;
export const PASCAL_RX_DRUG_CATALOG = RX_CONTRACT_SNAPSHOT.drugs;
export const PASCAL_RX_HARD_GUARDRAILS_EMBEDDED = RX_CONTRACT_SNAPSHOT.hard_guardrails;
export const ALLERGY_ATC_PREFIX_MAP = {
    betalactam: {
        label_es: "Alergia a betalactámicos",
        atc_prefixes: [
            "J01C",
            "J01D"
        ]
    },
    macrolide: {
        label_es: "Alergia a macrólidos",
        atc_prefixes: [
            "J01FA"
        ]
    },
    fluoroquinolone: {
        label_es: "Alergia a fluoroquinolonas",
        atc_prefixes: [
            "J01MA"
        ]
    },
    azole: {
        label_es: "Alergia / hepatotoxicidad severa a azoles",
        atc_prefixes: [
            "J02AC"
        ]
    },
    acei_angioedema: {
        label_es: "Antecedente de angioedema por IECA/ARNI",
        atc_prefixes: [
            "C09A",
            "C09D"
        ]
    },
    nsaid: {
        label_es: "Alergia / hipersensibilidad a AINEs",
        atc_prefixes: [
            "M01A"
        ]
    },
    ssri_snri: {
        label_es: "Intolerancia severa a ISRS/IRSN",
        atc_prefixes: [
            "N06AB",
            "N06AX"
        ]
    }
};
export const PASCAL_RX_SEED_DRUGS_V21 = new Set(Object.keys(PASCAL_RX_DRUG_CATALOG));
export const VALID_RX_TAGS = (()=>{
    const s = new Set();
    for (const dr of Object.values(PASCAL_RX_DRUG_CATALOG)){
        for (const t of dr.tags ?? [])s.add(t);
    }
    for (const r of ATC_CLASS_SAFETY_MATRIX.atc_tag_rules ?? []){
        for (const t of r.inferred_tags ?? [])s.add(t);
    }
    return s;
})();
export function inferTagsFromAtc(atcs, atcMatrix = ATC_CLASS_SAFETY_MATRIX) {
    const tags = new Set();
    if (!atcs || atcs.length === 0) return tags;
    for (const rule of atcMatrix.atc_tag_rules ?? []){
        const pref = rule.atc_prefix;
        const excl = new Set(rule.exclude_atc_codes ?? []);
        if (atcs.some((code)=>code.startsWith(pref) && !excl.has(code))) {
            for (const t of rule.inferred_tags ?? [])tags.add(t);
        }
    }
    return tags;
}


//# sourceURL=constants.ts