export const ENGINE_VERSION = "2.0.0";
export const SCHEMA_VERSION = "2.0.0";
export const CUBE_VERSION = "2.0.0-seed";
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
export const PASCAL_RX_DRUG_CATALOG = {
    acetaminophen: {
        name_es: "Paracetamol",
        atc: [
            "N02BE01"
        ],
        tags: [
            "ANALGESIC_NON_NSAID"
        ],
        route: "oral",
        daily_dose_mg: 3000
    },
    amiodarone: {
        name_es: "Amiodarona",
        atc: [
            "C01BD01"
        ],
        tags: [
            "ANTIARRHYTHMIC_III",
            "QT_KNOWN",
            "CYP3A4_MOD_INH",
            "PGP_INH"
        ],
        route: "oral",
        daily_dose_mg: 400
    },
    amlodipine: {
        name_es: "Amlodipino",
        atc: [
            "C08CA01"
        ],
        tags: [
            "CCB_DHP",
            "ANTIHYPERTENSIVE"
        ],
        route: "oral",
        daily_dose_mg: 10
    },
    apixaban: {
        name_es: "Apixabán",
        atc: [
            "B01AF02"
        ],
        tags: [
            "DOAC",
            "ANTICOAGULANT",
            "CYP3A4_PGP_DUAL_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 10
    },
    atorvastatin: {
        name_es: "Atorvastatina",
        atc: [
            "C10AA05"
        ],
        tags: [
            "STATIN",
            "CYP3A4_SUBSTRATE",
            "OATP1B1_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 40
    },
    calcium_carbonate: {
        name_es: "Carbonato de calcio",
        atc: [
            "A12AA04"
        ],
        tags: [
            "POLYVALENT_CATION"
        ],
        route: "oral",
        daily_dose_mg: 1500
    },
    ciprofloxacin: {
        name_es: "Ciprofloxacino",
        atc: [
            "J01MA02"
        ],
        tags: [
            "FLUOROQUINOLONE",
            "QT_KNOWN",
            "CHELATABLE_CATION",
            "CYP1A2_STRONG_INH",
            "ANTIMICROBIAL"
        ],
        route: "oral",
        daily_dose_mg: 1000
    },
    clarithromycin: {
        name_es: "Claritromicina",
        atc: [
            "J01FA09"
        ],
        tags: [
            "MACROLIDE",
            "QT_KNOWN",
            "CYP3A4_STRONG_INH",
            "CYP3A4_STRONG_MBI",
            "PGP_INH",
            "OATP1B1_INH",
            "ANTIMICROBIAL"
        ],
        route: "oral",
        daily_dose_mg: 1000
    },
    doxycycline: {
        name_es: "Doxiciclina",
        atc: [
            "J01AA02"
        ],
        tags: [
            "TETRACYCLINE",
            "CHELATABLE_CATION",
            "ANTIMICROBIAL"
        ],
        route: "oral",
        daily_dose_mg: 200
    },
    fentanyl: {
        name_es: "Fentanilo",
        atc: [
            "N01AH01"
        ],
        tags: [
            "OPIOID",
            "SEROTONERGIC",
            "CYP3A4_SUBSTRATE",
            "HIGH_EH"
        ],
        route: "iv",
        daily_dose_mg: 0.5
    },
    furosemide: {
        name_es: "Furosemida",
        atc: [
            "C03CA01"
        ],
        tags: [
            "LOOP_DIURETIC",
            "K_DEPLETING",
            "OAT1_3_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 40
    },
    ibuprofen: {
        name_es: "Ibuprofeno",
        atc: [
            "M01AE01"
        ],
        tags: [
            "NSAID",
            "NEPHROTOXIC",
            "BLEED_GI"
        ],
        route: "oral",
        daily_dose_mg: 1800
    },
    isavuconazole: {
        name_es: "Isavuconazol",
        atc: [
            "J02AC05"
        ],
        tags: [
            "ANTIFUNGAL_AZOLE",
            "QT_SHORTENING",
            "CYP3A4_MOD_INH"
        ],
        route: "oral",
        daily_dose_mg: 200
    },
    levofloxacin: {
        name_es: "Levofloxacino",
        atc: [
            "J01MA12"
        ],
        tags: [
            "FLUOROQUINOLONE",
            "QT_KNOWN",
            "CHELATABLE_CATION",
            "ANTIMICROBIAL"
        ],
        route: "oral",
        daily_dose_mg: 750
    },
    linezolid: {
        name_es: "Linezolid",
        atc: [
            "J01XX08"
        ],
        tags: [
            "OXAZOLIDINONE",
            "MAOI_REVERSIBLE",
            "ANTIMICROBIAL",
            "MYELOSUPPRESSIVE"
        ],
        route: "iv",
        daily_dose_mg: 1200
    },
    meropenem: {
        name_es: "Meropenem",
        atc: [
            "J01DH02"
        ],
        tags: [
            "CARBAPENEM",
            "ANTIMICROBIAL",
            "BETA_LACTAM_HYDROPHILIC"
        ],
        route: "iv",
        daily_dose_mg: 3000
    },
    omeprazole: {
        name_es: "Omeprazol",
        atc: [
            "A02BC01"
        ],
        tags: [
            "PPI",
            "CYP2C19_MBI"
        ],
        route: "oral",
        daily_dose_mg: 20
    },
    ondansetron: {
        name_es: "Ondansetrón",
        atc: [
            "A04AA01"
        ],
        tags: [
            "ANTIEMETIC_5HT3",
            "QT_KNOWN",
            "SEROTONERGIC"
        ],
        route: "iv",
        daily_dose_mg: 12
    },
    paroxetine: {
        name_es: "Paroxetina",
        atc: [
            "N06AB05"
        ],
        tags: [
            "SSRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "CYP2D6_STRONG_MBI",
            "ANTIDEPRESSANT"
        ],
        route: "oral",
        daily_dose_mg: 20
    },
    phenytoin: {
        name_es: "Fenitoína",
        atc: [
            "N03AB02"
        ],
        tags: [
            "ANTICONVULSANT",
            "NTI_TDM",
            "CYP3A4_STRONG_IND",
            "NONLINEAR_MM"
        ],
        route: "oral",
        daily_dose_mg: 300
    },
    posaconazole_susp: {
        name_es: "Posaconazol suspensión oral",
        atc: [
            "J02AC04"
        ],
        tags: [
            "ANTIFUNGAL_AZOLE",
            "PH_DEPENDENT_ABSORPTION",
            "CYP3A4_STRONG_INH",
            "QT_CONDITIONAL"
        ],
        route: "oral",
        daily_dose_mg: 600
    },
    quetiapine: {
        name_es: "Quetiapina",
        atc: [
            "N05AH04"
        ],
        tags: [
            "ANTIPSYCHOTIC_ATYPICAL",
            "QT_CONDITIONAL",
            "ANTICHOLINERGIC",
            "SEDATIVE_FRID",
            "CYP3A4_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 100
    },
    rifampin: {
        name_es: "Rifampicina",
        atc: [
            "J04AB02"
        ],
        tags: [
            "ANTIMICROBIAL",
            "CYP3A4_STRONG_IND",
            "OATP1B1_INH"
        ],
        route: "oral",
        daily_dose_mg: 600
    },
    rosuvastatin: {
        name_es: "Rosuvastatina",
        atc: [
            "C10AA07"
        ],
        tags: [
            "STATIN",
            "OATP1B1_SUBSTRATE",
            "BCRP_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 20
    },
    simvastatin: {
        name_es: "Simvastatina",
        atc: [
            "C10AA01"
        ],
        tags: [
            "STATIN",
            "SIMVASTATIN_SENSITIVE_3A4",
            "CYP3A4_SUBSTRATE",
            "OATP1B1_SUBSTRATE"
        ],
        route: "oral",
        daily_dose_mg: 40
    },
    spironolactone: {
        name_es: "Espironolactona",
        atc: [
            "C03DA01"
        ],
        tags: [
            "K_SPARING_DIURETIC",
            "HYPERKALEMIC"
        ],
        route: "oral",
        daily_dose_mg: 25
    },
    tamoxifen: {
        name_es: "Tamoxifeno",
        atc: [
            "L02BA01"
        ],
        tags: [
            "PRODRUG_CYP2D6",
            "ONCOLOGY_ENDOCRINE"
        ],
        route: "oral",
        daily_dose_mg: 20
    },
    valproate: {
        name_es: "Ácido valproico",
        atc: [
            "N03AG01"
        ],
        tags: [
            "ANTICONVULSANT",
            "VALPROATE",
            "NTI_TDM"
        ],
        route: "oral",
        daily_dose_mg: 1000
    },
    venlafaxine: {
        name_es: "Venlafaxina",
        atc: [
            "N06AX16"
        ],
        tags: [
            "SNRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "ANTIDEPRESSANT"
        ],
        route: "oral",
        daily_dose_mg: 150
    },
    voriconazole: {
        name_es: "Voriconazol",
        atc: [
            "J02AC03"
        ],
        tags: [
            "ANTIFUNGAL_AZOLE",
            "QT_KNOWN",
            "CYP3A4_STRONG_INH",
            "NTI_TDM"
        ],
        route: "oral",
        daily_dose_mg: 400
    }
};
export const PASCAL_RX_HARD_GUARDRAILS_EMBEDDED = [
    {
        id: "GR_SIMVASTATIN_STRONG_3A4",
        severity: "CONTRAINDICATED",
        required_tags: [
            "SIMVASTATIN_SENSITIVE_3A4",
            "CYP3A4_STRONG_INH"
        ],
        message: "Simvastatina + inhibidor potente CYP3A4: riesgo severo de rabdomiólisis (suspender simvastatina o cambiar esquema)."
    },
    {
        id: "GR_CARBAPENEM_VALPROATE",
        severity: "CONTRAINDICATED",
        required_tags: [
            "CARBAPENEM",
            "VALPROATE"
        ],
        message: "Carbapenémico + ácido valproico: caída rápida de niveles de valproato >60–90% con pérdida de control convulsivo."
    },
    {
        id: "GR_LINEZOLID_SSRI",
        severity: "CONTRAINDICATED",
        required_tags: [
            "MAOI_REVERSIBLE",
            "SSRI_OR_SNRI"
        ],
        message: "Linezolid + ISRS/IRSN: riesgo grave de síndrome serotoninérgico."
    },
    {
        id: "GR_RIFAMPIN_DOAC",
        severity: "CONTRAINDICATED",
        required_tags: [
            "CYP3A4_STRONG_IND",
            "DOAC"
        ],
        message: "Inductor potente CYP3A4 + DOAC: pérdida de eficacia anticoagulante."
    }
];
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


//# sourceURL=constants.ts