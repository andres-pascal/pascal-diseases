import { PASCAL_RX_DRUG_CATALOG } from "./constants.js";
import { buildExplorerConceptCatalog } from "./explorer.js";
export function normalizeNarrativeEs(raw) {
    return raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isWordChar(ch) {
    return ch !== undefined && /[a-z0-9]/.test(ch);
}
const PRE_NEGATION_RE = /\b(?:sin(?:\s+antecedentes?\s+de|\s+evidencia\s+de|\s+signos?\s+de|\s+historia\s+de)?|niega|negando|suspendio|no\s+(?:presenta|refiere|tiene|muestra|evidencia|se\s+evidencia|se\s+observa|impresiona|reporta|registra|cursa\s+con|hay|toma|recibe|usa|consume)|ausencia\s+de|libre\s+de|negativ[oa]\s+para|descarta(?:do|da)?|excluid[oa]|ni)\b/g;
const NEGATION_TERMINATOR_RE = /\b(?:pero|aunque|sin\s+embargo|no\s+obstante|salvo|excepto|mientras\s+que|con\s+(?:presencia\s+de|hallazgo\s+de)?|presenta|refiere|evidencia|muestra|asociad[oa]\s+a|acompanad[oa]\s+de|ademas|cursa\s+con|toma|recibe|usa|en\s+tratamiento\s+con)\b/g;
const POST_NEGATION_RE = /^\s*(?:es\s+|esta\s+|son\s+)?(?:ausente|ausentes|negativ[oa]s?|descartad[oa]s?|normal|normales|no\s+presente|no\s+evidenciad[oa])\b/;
const CLAUSE_BREAK_RE = /[.;:\n!?]/;
const NARRATIVE_FINDING_RULES = [
    {
        conceptId: "concept_fever",
        phrases: [
            "afebril",
            "apiretico",
            "apiretica",
            "normotermico",
            "normotermica"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_hypotension",
        phrases: [
            "normotenso",
            "normotensa"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_tachycardia",
        phrases: [
            "normocardico",
            "normocardica"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_tachypnea",
        phrases: [
            "eupneico",
            "eupneica"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_acute_confusion",
        phrases: [
            "lucido",
            "lucida",
            "vigil y orientado",
            "orientado en tiempo y espacio",
            "orientada en tiempo y espacio",
            "sensorio conservado"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_focal_neuro_weakness",
        phrases: [
            "sin foco motor",
            "sin foco neurologico",
            "sin deficit focal"
        ],
        intrinsicPolarity: "absent",
        allowNegation: false
    },
    {
        conceptId: "concept_fever_refractory",
        phrases: [
            "fiebre persistente",
            "fiebre refractaria",
            "fiebre neutropenica",
            "no responde a antibioticos",
            "fiebre >72",
            "fiebre de 4 dias pese a antibioticos"
        ]
    },
    {
        conceptId: "concept_fever",
        phrases: [
            "fiebre alta",
            "fiebre",
            "picos febriles",
            "febril",
            "hipertermia",
            "chuchos de frio",
            "escalofrios febriles"
        ]
    },
    {
        conceptId: "concept_hypothermia",
        phrases: [
            "hipotermia",
            "temperatura baja",
            "sepsis fria"
        ]
    },
    {
        conceptId: "concept_hypoxemia",
        phrases: [
            "hipoxemia",
            "desaturacion",
            "desaturando",
            "baja saturacion",
            "cianosis central",
            "cianosis",
            "falta de oxigeno"
        ]
    },
    {
        conceptId: "concept_tachypnea",
        phrases: [
            "taquipnea severa",
            "taquipnea",
            "polipnea",
            "respiracion rapida",
            "respiracion agitada",
            "respiracion de kussmaul",
            "kussmaul"
        ]
    },
    {
        conceptId: "concept_hypotension",
        phrases: [
            "hipotension arterial",
            "hipotension",
            "presion baja",
            "hipotenso",
            "hipotensa",
            "estado de shock",
            "en shock",
            "shock septico",
            "shock cardiogenico"
        ]
    },
    {
        conceptId: "concept_tachycardia",
        phrases: [
            "taquicardia sinusal",
            "taquicardia",
            "pulso rapido",
            "palpitaciones rapidas"
        ]
    },
    {
        conceptId: "concept_acute_confusion",
        phrases: [
            "confusion aguda",
            "confusion",
            "confuso",
            "confusa",
            "delirium",
            "desorientado",
            "desorientada",
            "obnubilado",
            "obnubilada",
            "sensorio alterado",
            "alteracion del sensorio",
            "deterioro del sensorio",
            "encefalopatia aguda",
            "somnoliento",
            "somnolienta",
            "estupor"
        ]
    },
    {
        conceptId: "concept_hyperglycemia_ge_200",
        phrases: [
            "hiperglucemia",
            "glucemia alta",
            "glicemia alta",
            "azucar muy alto",
            "azucar alto",
            "hgt alto"
        ]
    },
    {
        conceptId: "concept_pleuritic_chest_pain",
        phrases: [
            "dolor toracico pleuritico",
            "dolor pleuritico",
            "puntada de costado",
            "dolor al respirar",
            "dolor en puntada"
        ]
    },
    {
        conceptId: "concept_hemoptysis",
        phrases: [
            "hemoptisis",
            "tos con sangre",
            "esputo hemoptoico",
            "expectoracion con sangre",
            "expectoracion hemoptoica"
        ]
    },
    {
        conceptId: "focal_crackles_or_consolidation",
        phrases: [
            "crepitantes en base derecha",
            "crepitantes en base izquierda",
            "crepitantes focales",
            "crepitantes localizados",
            "rales focales",
            "rales en base",
            "soplo tubario",
            "sindrome de condensacion",
            "condensacion pulmonar",
            "matidez a la percusion",
            "egofonia"
        ]
    },
    {
        conceptId: "productive_cough_dyspnea",
        phrases: [
            "tos productiva",
            "tos con flema",
            "tos con esputo",
            "tos con moco",
            "expectoracion mucopurulenta",
            "catarro purulento"
        ]
    },
    {
        conceptId: "nonproductive_cough",
        phrases: [
            "tos seca",
            "tos no productiva",
            "tos irritativa"
        ]
    },
    {
        conceptId: "known_copd_or_smoking_biomass_history",
        phrases: [
            "antecedente de epoc",
            "epoc conocido",
            "epoc conocida",
            "epoc",
            "enfisema",
            "bronquitis cronica",
            "tabaquista pesado",
            "extabaquista",
            "fumador cronico",
            "fumadora cronica",
            "exposicion a humo de lena",
            "exposicion a biomasa",
            "humo de lena"
        ]
    },
    {
        conceptId: "worsening_dyspnea_and_sputum_purulence",
        phrases: [
            "esputo purulento",
            "flema verde",
            "flema purulenta",
            "aumento de esputo",
            "aumento de la disnea basal",
            "epoc exacerbado",
            "epoc reagudizado",
            "exacerbacion de epoc"
        ]
    },
    {
        conceptId: "diffuse_expiratory_wheezing_prolonged_exp",
        phrases: [
            "sibilancias espiratorias",
            "sibilancias difusas",
            "sibilancias bilaterales",
            "sibilancias",
            "espiracion prolongada",
            "silbido en el pecho",
            "broncoespasmo"
        ]
    },
    {
        conceptId: "accessory_muscle_use_or_hypercapnic_drowsiness",
        phrases: [
            "uso de musculatura accesoria",
            "musculos accesorios",
            "tiraje intercostal",
            "tiraje supraclavicular",
            "flapping",
            "asterixis",
            "somnolencia hipercapnica",
            "fatiga respiratoria"
        ]
    },
    {
        conceptId: "concept_orthopnea",
        phrases: [
            "ortopnea",
            "ahogo al acostarse",
            "disnea en decubito",
            "duerme con almohadas",
            "duerme semisentado",
            "duerme semisentada"
        ]
    },
    {
        conceptId: "concept_paroxysmal_nocturnal_dyspnea",
        phrases: [
            "disnea paroxistica nocturna",
            "ahogo nocturno",
            "se despierta ahogado",
            "se despierta ahogada",
            "dpn"
        ]
    },
    {
        conceptId: "concept_elevated_jvp",
        phrases: [
            "ingurgitacion yugular",
            "reflujo hepatoyugular",
            "pvy elevada",
            "yugulares ingurgitadas"
        ]
    },
    {
        conceptId: "s3_gallop",
        phrases: [
            "galope s3",
            "tercer ruido",
            "ritmo de galope",
            "ruido s3",
            "r3"
        ]
    },
    {
        conceptId: "concept_pulmonary_crackles",
        phrases: [
            "crepitantes bilaterales",
            "crepitantes bibasales",
            "estertores crepitantes bilaterales",
            "estertores bibasales",
            "rales bilaterales",
            "rales bibasales",
            "edema agudo de pulmon",
            "edema pulmonar",
            "encharcado"
        ]
    },
    {
        conceptId: "concept_peripheral_edema",
        phrases: [
            "edema bimaleolar",
            "edema en miembros inferiores",
            "edemas perifericos",
            "edema con fovea",
            "tobillos hinchados",
            "piernas hinchadas",
            "aumento de peso rapido",
            "subio de peso"
        ]
    },
    {
        conceptId: "atrial_fibrillation_or_cardiometabolic_phenotype",
        phrases: [
            "fibrilacion auricular",
            "arritmia completa por fa",
            "pulso irregularmente irregular",
            "hipertension de dificil control"
        ]
    },
    {
        conceptId: "substernal_pressure_chest_pain",
        phrases: [
            "dolor toracico opresivo",
            "dolor precordial opresivo",
            "opresion precordial",
            "opresion toracica",
            "dolor opresivo en el pecho",
            "opresion en el pecho",
            "dolor retroesternal",
            "dolor precordial",
            "dolor toracico",
            "dolor de pecho",
            "angina de pecho",
            "angina"
        ]
    },
    {
        conceptId: "radiating_chest_pain_both_arms",
        phrases: [
            "irradiado a ambos brazos",
            "irradia a ambos brazos",
            "irradiado a brazo izquierdo",
            "irradia a brazo",
            "irradiado a mandibula",
            "irradia a mandibula",
            "irradiado a hombro",
            "irradiado al cuello"
        ]
    },
    {
        conceptId: "diaphoresis_autonomic",
        phrases: [
            "sudoracion fria",
            "diaforesis profusa",
            "diaforesis",
            "sudoracion profusa",
            "transpiracion fria"
        ]
    },
    {
        conceptId: "exertional_angina_or_crescendo",
        phrases: [
            "angina en crescendo",
            "angina progresiva",
            "angina de esfuerzo",
            "dolor con esfuerzos"
        ]
    },
    {
        conceptId: "nausea_vomiting_ischemic",
        phrases: [
            "nauseas con dolor toracico",
            "vomitos asociados al dolor precordial"
        ]
    },
    {
        conceptId: "chest_wall_reproducible_tenderness",
        phrases: [
            "dolor reproducible a la palpacion",
            "dolor a la palpacion toracica",
            "palpacion costal dolorosa",
            "osteocondritis"
        ]
    },
    {
        conceptId: "unilateral_leg_swelling_dvt_signs",
        phrases: [
            "edema asimetrico de pierna",
            "pierna izquierda hinchada",
            "pierna derecha hinchada",
            "edema unilateral de miembro inferior",
            "pantorrilla hinchada",
            "signo de homans",
            "trombosis venosa profunda",
            "tvp"
        ]
    },
    {
        conceptId: "sudden_unexplained_dyspnea",
        phrases: [
            "disnea subita",
            "disnea brusca",
            "falta de aire subita",
            "falta de aire brusca",
            "ahogo subito"
        ]
    },
    {
        conceptId: "syncope_or_rv_shock",
        phrases: [
            "sincope",
            "desmayo brusco",
            "perdida transitoria de conciencia",
            "colapso hemodinamico"
        ]
    },
    {
        conceptId: "suspected_or_documented_infection_focus",
        phrases: [
            "foco infeccioso",
            "sospecha de infeccion",
            "infeccion urinaria",
            "celulitis",
            "absceso",
            "colangitis",
            "peritonitis",
            "sospecha de sepsis",
            "infeccion respiratoria"
        ]
    },
    {
        conceptId: "mottled_skin_cap_refill_gt_3s",
        phrases: [
            "piel moteada",
            "livideces",
            "relleno capilar prolongado",
            "relleno capilar >3",
            "relleno capilar lento",
            "hipoperfusion periferica",
            "extremidades frias"
        ]
    },
    {
        conceptId: "nuchal_rigidity_meningismus",
        phrases: [
            "rigidez de nuca",
            "rigidez nucal",
            "cuello duro",
            "signos meningeos",
            "meningismo"
        ]
    },
    {
        conceptId: "severe_acute_headache_photophobia",
        phrases: [
            "cefalea con fotofobia",
            "fotofobia",
            "cefalea intensa",
            "dolor de cabeza intenso",
            "cefalea holocraneana"
        ]
    },
    {
        conceptId: "petechial_purpuric_rash",
        phrases: [
            "petequias",
            "rash purpurico",
            "lesiones purpuricas",
            "purpura",
            "manchas petequiales"
        ]
    },
    {
        conceptId: "kernig_or_brudzinski_sign",
        phrases: [
            "signo de kernig",
            "signo de brudzinski",
            "kernig positivo",
            "brudzinski positivo",
            "kernig",
            "brudzinski"
        ]
    },
    {
        conceptId: "focal_neuro_deficit_or_new_seizure",
        phrases: [
            "crisis convulsiva nueva",
            "convulsion de inicio reciente",
            "deficit focal febril"
        ]
    },
    {
        conceptId: "polyuria_polydipsia_dehydration",
        phrases: [
            "poliuria y polidipsia",
            "poliuria",
            "polidipsia",
            "mucha sed",
            "orina mucho",
            "deshidratacion severa",
            "mucosas secas",
            "deshidratacion"
        ]
    },
    {
        conceptId: "nausea_vomiting_abdominal_pain_dka",
        phrases: [
            "dolor abdominal y vomitos",
            "nauseas y vomitos",
            "dolor abdominal difuso",
            "aliento cetonico",
            "aliento frutado"
        ]
    },
    {
        conceptId: "concept_focal_neuro_weakness",
        phrases: [
            "hemiparesia derecha",
            "hemiparesia izquierda",
            "hemiparesia",
            "hemiplejia",
            "plejia braquiocrural",
            "caida del brazo",
            "debilidad unilateral",
            "debilidad de brazo",
            "debilidad en mitad del cuerpo",
            "perdida de fuerza en brazo",
            "paralisis de brazo"
        ]
    },
    {
        conceptId: "concept_facial_droop",
        phrases: [
            "asimetria facial",
            "paresia facial",
            "paralisis facial central",
            "boca torcida",
            "desviacion de la comisura labial",
            "comisura labial desviada"
        ]
    },
    {
        conceptId: "concept_speech_deficit",
        phrases: [
            "afasia de expresion",
            "afasia global",
            "afasia",
            "disartria",
            "habla arrastrada",
            "dificultad para hablar",
            "no puede hablar",
            "lenguaje incoherente"
        ]
    },
    {
        conceptId: "sudden_visual_field_cut_or_ataxia",
        phrases: [
            "hemianopsia",
            "perdida visual subita",
            "ataxia subita",
            "diplopia subita",
            "vertigo central"
        ]
    },
    {
        conceptId: "known_onset_or_last_known_well_lt_4_5h",
        phrases: [
            "ventana trombolitica",
            "hace menos de 4 horas",
            "hace 1 hora",
            "hace 2 horas",
            "hace 3 horas",
            "hace 30 minutos",
            "hace 45 minutos",
            "ultima vez visto normal hace"
        ]
    },
    {
        conceptId: "severe_thunderclap_headache_vomiting_ich",
        phrases: [
            "cefalea en trueno",
            "cefalea explosiva",
            "peor dolor de cabeza de su vida",
            "cefalea subita con vomitos",
            "vomitos en proyectil",
            "cefalea subita intensa"
        ]
    },
    {
        conceptId: "severe_hypertension_sbp_gt_220",
        phrases: [
            "crisis hipertensiva severa",
            "emergencia hipertensiva",
            "hipertension severa",
            "pas mayor a 220",
            "pas >220"
        ]
    },
    {
        conceptId: "continuous_gtc_ge_5min",
        phrases: [
            "convulsion continua",
            "convulsionando hace",
            "convulsion tonico clonica",
            "crisis tonico clonica",
            "estatus epileptico",
            "status epileptico",
            "convulsiones repetidas",
            "convulsion"
        ]
    },
    {
        conceptId: "unresponsive_coma_post_motor",
        phrases: [
            "en coma",
            "coma profundo",
            "no despierta",
            "sin respuesta a estimulos",
            "estado postictal prolongado"
        ]
    },
    {
        conceptId: "lateral_tongue_biting_cyanosis",
        phrases: [
            "mordedura lateral de lengua",
            "mordedura de lengua",
            "se mordio la lengua"
        ]
    },
    {
        conceptId: "airway_hypoxia_autonomic_instability",
        phrases: [
            "compromiso de via aerea",
            "via aerea no protegida",
            "inestabilidad autonomica"
        ]
    },
    {
        conceptId: "concept_depressed_mood",
        phrases: [
            "animo deprimido",
            "estado de animo deprimido",
            "tristeza persistente",
            "tristeza profunda",
            "tristeza",
            "animo bajo",
            "llanto facil",
            "se siente deprimido",
            "se siente deprimida",
            "episodio depresivo",
            "depresion"
        ]
    },
    {
        conceptId: "anhedonia_2w",
        phrases: [
            "anhedonia",
            "perdida de interes",
            "perdida de placer",
            "no disfruta",
            "sin ganas de nada",
            "apatia marcada"
        ]
    },
    {
        conceptId: "concept_suicidal_ideation",
        phrases: [
            "ideacion suicida",
            "ideas suicidas",
            "plan suicida",
            "intento de suicidio",
            "intento autolitico",
            "ideas de muerte",
            "quiere matarse",
            "autolesion",
            "riesgo suicida"
        ]
    },
    {
        conceptId: "sleep_appetite_energy_disturbance",
        phrases: [
            "insomnio de conciliacion",
            "insomnio",
            "hipersomnia",
            "fatiga cronica",
            "perdida de apetito",
            "bajo de peso",
            "astenia marcada"
        ]
    },
    {
        conceptId: "concept_psychotic_features",
        phrases: [
            "delirios megalomaniacos",
            "delirios de culpa",
            "delirios",
            "alucinaciones auditivas",
            "alucinaciones",
            "sintomas psicoticos",
            "psicosis",
            "catatonia",
            "mutismo"
        ]
    },
    {
        conceptId: "prior_or_current_mania_hypomania",
        phrases: [
            "antecedente de mania",
            "antecedente de hipomania",
            "episodio previo de mania",
            "episodio de mania",
            "episodio maniaco",
            "hipomania",
            "mania",
            "euforia anormal",
            "animo expansivo",
            "antecedente bipolar"
        ]
    },
    {
        conceptId: "decreased_need_for_sleep_grandiosity",
        phrases: [
            "disminucion de la necesidad de sueno",
            "menor necesidad de sueno",
            "duerme 2 horas",
            "duerme 3 horas",
            "no necesita dormir",
            "no duerme y tiene energia",
            "grandiosidad",
            "ideas de grandeza"
        ]
    },
    {
        conceptId: "pressured_speech_racing_thoughts_impulsivity",
        phrases: [
            "verborrea",
            "habla apresurada",
            "habla muy rapido",
            "fuga de ideas",
            "taquipsiquia",
            "gastos impulsivos",
            "conductas impulsivas",
            "desinhibicion"
        ]
    }
];
const TEMPO_PATTERNS = [
    {
        tempoId: "acute_on_chronic",
        labelEs: "Crónico reagudizado",
        re: /\b(?:reagudizad[oa]|descompensad[oa]|exacerbacion|empeoramiento\s+agudo\s+de\s+su|sobre\s+su\s+(?:epoc|ic|insuficiencia)\s+basal)\b/i
    },
    {
        tempoId: "hyperacute_min",
        labelEs: "Hiperagudo (minutos)",
        re: /\b(?:inicio\s+subito|instalacion\s+subita|subitamente|bruscamente|de\s+golpe|hace\s+\d+\s*(?:min|minutos?|segundos?)|hace\s+[1234]\s*horas?)\b/i
    },
    {
        tempoId: "acute_hours_days",
        labelEs: "Agudo (horas a <7 días)",
        re: /\b(?:hace\s+[1-6]\s*dias?|desde\s+ayer|48\s*horas?|72\s*horas?|cuadro\s+agudo|evolucion\s+aguda)\b/i
    },
    {
        tempoId: "subacute_weeks",
        labelEs: "Subagudo (1–8 semanas)",
        re: /\b(?:hace\s+[1-8]\s*semanas?|desde\s+hace\s+(?:un|1|dos|2)\s*mes(?:es)?|evolucion\s+subaguda|hace\s+varias\s+semanas)\b/i
    },
    {
        tempoId: "chronic_months",
        labelEs: "Crónico (>2–3 meses)",
        re: /\b(?:hace\s+(?:[3-9]|\d{2})\s*meses|hace\s+\d+\s*anos?|de\s+larga\s+data|evolucion\s+cronica)\b/i
    }
];
function buildDrugLexicon() {
    const extraSpanishAliases = {
        acetaminophen: [
            "paracetamol",
            "acetaminofen"
        ],
        apixaban: [
            "apixaban",
            "eliquis"
        ],
        ibuprofen: [
            "ibuprofeno",
            "aines",
            "aine"
        ],
        valproate: [
            "acido valproico",
            "valproato",
            "divalproato",
            "depakote"
        ],
        phenytoin: [
            "fenitoina",
            "difenilhidantoina"
        ],
        calcium_carbonate: [
            "carbonato de calcio",
            "calcio oral",
            "suplemento de calcio"
        ],
        fentanyl: [
            "fentanilo",
            "fentanyl"
        ],
        rifampin: [
            "rifampicina",
            "rifampin"
        ],
        omeprazole: [
            "omeprazol"
        ],
        venlafaxine: [
            "venlafaxina"
        ],
        paroxetine: [
            "paroxetina"
        ],
        quetiapine: [
            "quetiapina"
        ],
        furosemide: [
            "furosemida"
        ],
        spironolactone: [
            "espironolactona"
        ],
        meropenem: [
            "meropenem"
        ],
        linezolid: [
            "linezolid"
        ],
        amiodarone: [
            "amiodarona"
        ],
        simvastatin: [
            "simvastatina"
        ],
        atorvastatin: [
            "atorvastatina"
        ],
        rosuvastatin: [
            "rosuvastatina"
        ],
        tamoxifen: [
            "tamoxifeno"
        ],
        clarithromycin: [
            "claritromicina"
        ],
        doxycycline: [
            "doxiciclina"
        ],
        levofloxacin: [
            "levofloxacino",
            "levofloxacina"
        ],
        ciprofloxacin: [
            "ciprofloxacino",
            "ciprofloxacina"
        ],
        voriconazole: [
            "voriconazol"
        ],
        isavuconazole: [
            "isavuconazol"
        ],
        posaconazole_susp: [
            "posaconazol"
        ],
        ondansetron: [
            "ondansetron"
        ],
        amlodipine: [
            "amlodipino",
            "amlodipina"
        ]
    };
    return Object.entries(PASCAL_RX_DRUG_CATALOG).map(([drugId, info])=>{
        const terms = new Set([
            normalizeNarrativeEs(info.name_es),
            normalizeNarrativeEs(drugId.replace(/_/g, " ")),
            ...extraSpanishAliases[drugId] ?? []
        ]);
        return {
            drugId,
            nameEs: info.name_es,
            terms: Array.from(terms).filter((t)=>t.length >= 4)
        };
    });
}
const DRUG_LEXICON = buildDrugLexicon();
function isSpanNegated(normText, start, end) {
    let clauseStart = 0;
    for(let i = start - 1; i >= 0; i--){
        if (CLAUSE_BREAK_RE.test(normText[i])) {
            clauseStart = i + 1;
            break;
        }
    }
    const before = normText.slice(clauseStart, start);
    let lastNegIdx = -1;
    PRE_NEGATION_RE.lastIndex = 0;
    let m;
    while((m = PRE_NEGATION_RE.exec(before)) !== null){
        lastNegIdx = m.index + m[0].length;
    }
    let lastTermIdx = -1;
    NEGATION_TERMINATOR_RE.lastIndex = 0;
    while((m = NEGATION_TERMINATOR_RE.exec(before)) !== null){
        const token = m[0];
        if ((token === "toma" || token === "recibe" || token === "usa") && m.index >= 3 && before.slice(m.index - 3, m.index) === "no ") {
            continue;
        }
        lastTermIdx = m.index + token.length;
    }
    if (lastNegIdx > lastTermIdx && start - (clauseStart + lastNegIdx) <= 75) {
        return true;
    }
    let clauseEnd = normText.length;
    for(let i = end; i < normText.length; i++){
        if (CLAUSE_BREAK_RE.test(normText[i])) {
            clauseEnd = i;
            break;
        }
    }
    const after = normText.slice(end, Math.min(clauseEnd, end + 28));
    if (POST_NEGATION_RE.test(after)) {
        return true;
    }
    return false;
}
function parseLocaleFloat(s) {
    return Number(s.replace(",", "."));
}
const NARRATIVE_LEXICON_CACHE = new WeakMap();
const AMBIGUOUS_OMNIBOX_TOKENS = new Set([
    "temperatura",
    "spo2",
    "frio",
    "cuello",
    "hombro",
    "mandibula",
    "presion",
    "dolor toracico",
    "dolor pecho",
    "infarto",
    "stroke",
    "cincinnati",
    "epoc",
    "mania",
    "bipolar",
    "coma",
    "shock"
]);
function compileNarrativeLexicon(cube, catalog) {
    const diseases = cube.diseases ?? {};
    const dCount = Object.keys(diseases).length;
    const cached = NARRATIVE_LEXICON_CACHE.get(cube);
    if (cached && cached.diseaseCount === dCount) return cached;
    const nativeFindingToCid = new Map();
    const nativeTestToCid = new Map();
    for (const c of catalog){
        for (const [did, nid] of Object.entries(c.disease_targets)){
            if (c.kind === "finding") nativeFindingToCid.set(`${did}:${nid}`, c.concept_id);
            else nativeTestToCid.set(`${did}:${nid}`, c.concept_id);
        }
    }
    const extraPresentByCid = new Map();
    const extraAbsentByCid = new Map();
    const addPhrase = (map, cid, rawPhrase)=>{
        const p = normalizeNarrativeEs(rawPhrase).trim();
        if (p.length < 4) return;
        let s = map.get(cid);
        if (!s) {
            s = new Set();
            map.set(cid, s);
        }
        s.add(p);
    };
    const ec = cube.explorer_concepts;
    for (const sc of ec?.shared_concepts ?? []){
        for (const p of sc.narrative_phrases_es ?? [])addPhrase(extraPresentByCid, sc.concept_id, p);
        for (const p of sc.narrative_intrinsic_absent_es ?? [])addPhrase(extraAbsentByCid, sc.concept_id, p);
    }
    const dynamicNumTests = [];
    const dynamicQualTests = [];
    for (const did of Object.keys(diseases).sort()){
        const d = diseases[did];
        for (const f of d.signs_and_symptoms ?? []){
            const cid = nativeFindingToCid.get(`${did}:${f.id}`) ?? f.id;
            for (const p of f.narrative_phrases_es ?? [])addPhrase(extraPresentByCid, cid, p);
            for (const p of f.narrative_intrinsic_absent_es ?? [])addPhrase(extraAbsentByCid, cid, p);
        }
        for (const t of d.hypothesis_validation_tests ?? []){
            const cid = nativeTestToCid.get(`${did}:${t.id}`) ?? t.id;
            for (const nr of t.narrative_numeric_prefixes ?? []){
                try {
                    dynamicNumTests.push({
                        testId: cid,
                        labelPrefix: nr.label_es,
                        unit: nr.unit ?? "",
                        re: new RegExp(`\\b(?:${nr.prefix_re})\\s*(?:de|:|=|en)?\\s*(\\d+(?:[.,]\\d+)?)\\b`, "i"),
                        min: nr.min,
                        max: nr.max
                    });
                } catch  {}
            }
            for (const qr of t.narrative_qualitative_rules ?? []){
                const cleanPhrases = (qr.phrases ?? []).map((p)=>normalizeNarrativeEs(p).trim()).filter((p)=>p.length >= 4);
                if (cleanPhrases.length > 0) {
                    dynamicQualTests.push({
                        testId: cid,
                        value: qr.value,
                        label: qr.label_es,
                        re: new RegExp(`\\b(?:${cleanPhrases.map(escapeRegex).join("|")})\\b`, "i")
                    });
                }
            }
        }
    }
    const baseCoveredCids = new Set(NARRATIVE_FINDING_RULES.map((r)=>r.conceptId));
    for (const c of catalog){
        if (c.kind !== "finding" || baseCoveredCids.has(c.concept_id)) continue;
        for (const syn of c.synonyms_es ?? []){
            const p = normalizeNarrativeEs(syn).trim();
            if (p.length >= 6 && !AMBIGUOUS_OMNIBOX_TOKENS.has(p)) {
                addPhrase(extraPresentByCid, c.concept_id, p);
            }
        }
    }
    const mergedRules = [
        ...NARRATIVE_FINDING_RULES.map((r)=>({
                ...r,
                phrases: r.phrases.map((p)=>normalizeNarrativeEs(p).trim()).filter(Boolean)
            }))
    ];
    for (const [cid, pset] of extraPresentByCid.entries()){
        mergedRules.push({
            conceptId: cid,
            phrases: Array.from(pset)
        });
    }
    for (const [cid, aset] of extraAbsentByCid.entries()){
        mergedRules.push({
            conceptId: cid,
            phrases: Array.from(aset),
            intrinsicPolarity: "absent",
            allowNegation: false
        });
    }
    const compiled = {
        diseaseCount: dCount,
        findingRules: mergedRules,
        dynamicNumTests,
        dynamicQualTests
    };
    NARRATIVE_LEXICON_CACHE.set(cube, compiled);
    return compiled;
}
export function parseClinicalNarrative(rawText, cube, compiledIndex) {
    const text = String(rawText ?? "");
    const norm = normalizeNarrativeEs(text);
    const catalog = compiledIndex ? compiledIndex.catalog : buildExplorerConceptCatalog(cube);
    const catById = compiledIndex ? compiledIndex.catById : new Map(catalog.map((c)=>[
            c.concept_id,
            c
        ]));
    const lexicon = compileNarrativeLexicon(cube, catalog);
    const conceptFindings = {};
    const conceptTests = {};
    const bedsideVitals = {};
    const demographics = {};
    const patientModifiers = {};
    const baselineDrugIds = [];
    let onsetTempo = null;
    const matches = [];
    const occupied = [];
    const overlaps = (s, e)=>occupied.some(([os, oe])=>s < oe && e > os);
    const markSpan = (s, e)=>{
        occupied.push([
            s,
            e
        ]);
    };
    if (norm.trim().length < 2) {
        return {
            raw_text: text,
            concept_findings: {},
            concept_tests: {},
            bedside_vitals: {},
            demographics: {},
            patient_modifiers: {},
            baseline_drug_ids: [],
            onset_tempo: null,
            matches: []
        };
    }
    const ageRe = /\b(?:de\s+)?(\d{1,3})\s*(?:anos|a\b|yo\b)/g;
    let m;
    if ((m = ageRe.exec(norm)) !== null) {
        const age = Number(m[1]);
        if (age >= 1 && age <= 120) {
            demographics.age_years = age;
            matches.push({
                kind: "demographic",
                id: "age_years",
                label_es: `Edad: ${age} años`,
                value: age,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const femRe = /\b(?:mujer|femenin[oa]|paciente\s+femenina|senora|embarazada|gestante)\b/g;
    const maleRe = /\b(?:varon|hombre|masculin[oa]|paciente\s+masculino|senor)\b/g;
    if ((m = femRe.exec(norm)) !== null) {
        demographics.sex = "female";
        matches.push({
            kind: "demographic",
            id: "sex",
            label_es: "Sexo: Femenino",
            value: "female",
            matched_text: text.slice(m.index, m.index + m[0].length),
            start: m.index,
            end: m.index + m[0].length
        });
    } else if ((m = maleRe.exec(norm)) !== null) {
        demographics.sex = "male";
        matches.push({
            kind: "demographic",
            id: "sex",
            label_es: "Sexo: Masculino",
            value: "male",
            matched_text: text.slice(m.index, m.index + m[0].length),
            start: m.index,
            end: m.index + m[0].length
        });
    }
    const wtRe = /\b(?:peso\s*(?:de|:)?\s*)?(\d{2,3}(?:[.,]\d)?)\s*kg\b/g;
    if ((m = wtRe.exec(norm)) !== null) {
        const kg = parseLocaleFloat(m[1]);
        if (kg >= 20 && kg <= 260) {
            demographics.weight_kg = kg;
            matches.push({
                kind: "demographic",
                id: "weight_kg",
                label_es: `Peso: ${kg} kg`,
                value: kg,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const htRe = /\b(?:talla\s*(?:de|:)?\s*)?(1\d{2}|2[0-3]\d)\s*cm\b/g;
    if ((m = htRe.exec(norm)) !== null) {
        const cm = Number(m[1]);
        if (cm >= 100 && cm <= 240) {
            demographics.height_cm = cm;
            matches.push({
                kind: "demographic",
                id: "height_cm",
                label_es: `Talla: ${cm} cm`,
                value: cm,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const tempRe = /\b(?:temp(?:eratura)?|t[°º]?|fiebre\s+de)\s*(?:de|:|=)?\s*(3[2-9]|4[0-3])(?:[.,](\d))?\s*(?:°?\s*c\b)?/g;
    if ((m = tempRe.exec(norm)) !== null) {
        const val = Number(`${m[1]}.${m[2] ?? "0"}`);
        if (val >= 32.0 && val <= 43.0) {
            bedsideVitals.temp_c = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "temp_c",
                label_es: `Temp: ${val} °C`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const spo2Re = /\b(?:spo2|sat(?:uracion)?(?:\s*o2)?)\s*(?:de|:|=|en)?\s*(\d{2,3})\s*%?/g;
    if ((m = spo2Re.exec(norm)) !== null) {
        const val = Number(m[1]);
        if (val >= 40 && val <= 100) {
            bedsideVitals.spo2_pct = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "spo2_pct",
                label_es: `SpO2: ${val}%`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const rrRe = /\b(?:(?:fr|frecuencia\s+respiratoria)\s*(?:de|:|=)?\s*(\d{1,2})\s*(?:rpm)?|(\d{1,2})\s*rpm)\b/g;
    if ((m = rrRe.exec(norm)) !== null) {
        const val = Number(m[1] ?? m[2]);
        if (val >= 4 && val <= 70) {
            bedsideVitals.rr_bpm = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "rr_bpm",
                label_es: `FR: ${val} rpm`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const hrRe = /\b(?:(?:fc|frecuencia\s+cardiaca|pulso)\s*(?:de|:|=)?\s*(\d{2,3})\s*(?:lpm)?|(\d{2,3})\s*lpm)\b/g;
    if ((m = hrRe.exec(norm)) !== null) {
        const val = Number(m[1] ?? m[2]);
        if (val >= 25 && val <= 250) {
            bedsideVitals.hr_bpm = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "hr_bpm",
                label_es: `FC: ${val} lpm`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const bpRe = /\b(?:ta|pa|tension\s+arterial|presion\s+arterial|hta)\s*(?:de|:|=)?\s*(\d{2,3})\s*\/\s*(\d{2,3})\b/g;
    const sbpOnlyRe = /\b(?:pas|sistolica)\s*(?:de|:|=)?\s*(\d{2,3})\b/g;
    if ((m = bpRe.exec(norm)) !== null) {
        const sbp = Number(m[1]);
        const dbp = Number(m[2]);
        if (sbp >= 45 && sbp <= 290 && dbp >= 20 && dbp <= 180) {
            bedsideVitals.sbp_mmhg = sbp;
            bedsideVitals.dbp_mmhg = dbp;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "sbp_mmhg",
                label_es: `TA: ${sbp}/${dbp} mmHg`,
                value: `${sbp}/${dbp}`,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
            if (sbp >= 220 && catById.has("severe_hypertension_sbp_gt_220")) {
                conceptFindings.severe_hypertension_sbp_gt_220 = "present";
            }
        }
    } else if ((m = sbpOnlyRe.exec(norm)) !== null) {
        const sbp = Number(m[1]);
        if (sbp >= 45 && sbp <= 290) {
            bedsideVitals.sbp_mmhg = sbp;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "sbp_mmhg",
                label_es: `PAS: ${sbp} mmHg`,
                value: sbp,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
            if (sbp >= 220 && catById.has("severe_hypertension_sbp_gt_220")) {
                conceptFindings.severe_hypertension_sbp_gt_220 = "present";
            }
        }
    }
    const gcsRe = /\b(?:gcs|glasgow)\s*(?:de|:|=)?\s*(\d{1,2})(?:\s*\/\s*15)?\b/g;
    if ((m = gcsRe.exec(norm)) !== null) {
        const val = Number(m[1]);
        if (val >= 3 && val <= 15) {
            bedsideVitals.gcs_total = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "gcs_total",
                label_es: `GCS: ${val}/15`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    const gluRe = /\b(?:glucemia|glicemia|hgt|glucosa\s+capilar|glucemia\s+capilar)\s*(?:de|:|=|en)?\s*(\d{2,4})\s*(?:mg\/?dl)?\b/g;
    if ((m = gluRe.exec(norm)) !== null) {
        const val = Number(m[1]);
        if (val >= 15 && val <= 1500) {
            bedsideVitals.capillary_glucose_mg_dl = val;
            markSpan(m.index, m.index + m[0].length);
            matches.push({
                kind: "vital",
                id: "capillary_glucose_mg_dl",
                label_es: `Glucemia: ${val} mg/dL`,
                value: val,
                matched_text: text.slice(m.index, m.index + m[0].length),
                start: m.index,
                end: m.index + m[0].length
            });
        }
    }
    for (const tp of TEMPO_PATTERNS){
        const tm = tp.re.exec(norm);
        if (tm) {
            onsetTempo = tp.tempoId;
            matches.push({
                kind: "tempo",
                id: tp.tempoId,
                label_es: `Curso: ${tp.labelEs}`,
                value: tp.tempoId,
                matched_text: text.slice(tm.index, tm.index + tm[0].length),
                start: tm.index,
                end: tm.index + tm[0].length
            });
            break;
        }
    }
    const modChecks = [
        {
            key: "obesity_bmi_ge_30",
            val: true,
            label: "Obesidad (IMC ≥30)",
            re: /\b(?:obes[oa]|obesidad|imc\s*(?:de|:|=|>=|>)?\s*(?:3\d|4\d|5\d))\b/i
        },
        {
            key: "pregnancy",
            val: true,
            label: "Embarazo",
            re: /\b(?:embarazada|embarazo|gestante|gestacion)\b/i
        },
        {
            key: "ckd_gfr_lt_30",
            val: true,
            label: "ERC avanzada (TFG <30)",
            re: /\b(?:erc\s+avanzada|insuficiencia\s+renal\s+cronica|en\s+dialisis|hemodialisis|tfg\s*<\s*30)\b/i
        },
        {
            key: "atrial_fibrillation",
            val: true,
            label: "Fibrilación auricular",
            re: /\b(?:fibrilacion\s+auricular|fa\s+cronica|fa\s+paroxistica|fa\s+persistente)\b/i
        },
        {
            key: "prior_antimicrobial_or_antifungal",
            val: true,
            label: "Antimicrobiano previo",
            re: /\b(?:antibiotico\s+previo|antibioticos\s+previos|recibio\s+antibiotico|tratamiento\s+antibiotico\s+previo)\b/i
        },
        {
            key: "host_immune_status",
            val: "severe_neutropenia_hsct",
            label: "Neutropenia / HSCT",
            re: /\b(?:neutropenia|neutropenic[oa]|trasplante\s+de\s+medula|hsct|leucemia\s+aguda|quimioterapia\s+intensiva)\b/i
        },
        {
            key: "host_immune_status",
            val: "non_neutropenic_ic",
            label: "Inmunocomprometido",
            re: /\b(?:inmunocomprometid[oa]|inmunodeprimid[oa]|trasplantad[oa]\s+renal|corticoides\s+cronicos)\b/i
        },
        {
            key: "host_immune_status",
            val: "immunocompetent",
            label: "Inmunocompetente",
            re: /\b(?:inmunocompetente)\b/i
        }
    ];
    for (const mc of modChecks){
        const mm = mc.re.exec(norm);
        if (mm && !isSpanNegated(norm, mm.index, mm.index + mm[0].length)) {
            if (!(mc.key in patientModifiers)) {
                patientModifiers[mc.key] = mc.val;
                matches.push({
                    kind: "modifier",
                    id: mc.key,
                    label_es: mc.label,
                    value: mc.val,
                    matched_text: text.slice(mm.index, mm.index + mm[0].length),
                    start: mm.index,
                    end: mm.index + mm[0].length
                });
            }
        }
    }
    const numTestExtractors = [
        {
            testId: "nt_probnp",
            labelPrefix: "NT-proBNP",
            unit: " pg/mL",
            re: /\b(?:nt[\s-]?pro[\s-]?bnp|probnp)\s*(?:de|:|=|en)?\s*(\d+(?:[.,]\d+)?)\b/i,
            min: 1,
            max: 100000
        },
        {
            testId: "serum_lactate_mmol",
            labelPrefix: "Lactato",
            unit: " mmol/L",
            re: /\b(?:lactato|acido\s+lactico)\s*(?:de|:|=|en)?\s*(\d+(?:[.,]\d+)?)\b/i,
            min: 0.2,
            max: 35
        },
        {
            testId: "ddimer_age_adjusted",
            labelPrefix: "Dímero-D",
            unit: " ng/mL",
            re: /\b(?:dimero[\s-]?d|d[\s-]?dimer)\s*(?:de|:|=|en)?\s*(\d+(?:[.,]\d+)?)\b/i,
            min: 10,
            max: 50000
        },
        {
            testId: "phq9_screen",
            labelPrefix: "PHQ-9",
            unit: " pts",
            re: /\bphq[\s-]?9\s*(?:de|:|=|en)?\s*(\d{1,2})\b/i,
            min: 0,
            max: 27
        },
        {
            testId: "capillary_beta_hydroxybutyrate",
            labelPrefix: "β-hidroxibutirato",
            unit: " mmol/L",
            re: /\b(?:beta[\s-]?hidroxibutirato|beta[\s-]?ohb|cetonemia)\s*(?:de|:|=|en)?\s*(\d+(?:[.,]\d+)?)\b/i,
            min: 0,
            max: 20
        },
        {
            testId: "crp_or_procalcitonin",
            labelPrefix: "PCR",
            unit: " mg/L",
            re: /\b(?:pcr|proteina\s+c\s+reactiva)\s*(?:de|:|=|en)?\s*(\d+(?:[.,]\d+)?)\b/i,
            min: 0,
            max: 1000
        }
    ];
    for (const nt of [
        ...numTestExtractors,
        ...lexicon.dynamicNumTests
    ]){
        if (!catById.has(nt.testId) || nt.testId in conceptTests) continue;
        const nm = nt.re.exec(norm);
        if (nm) {
            const val = parseLocaleFloat(nm[1]);
            if (Number.isFinite(val) && val >= nt.min && val <= nt.max) {
                conceptTests[nt.testId] = val;
                markSpan(nm.index, nm.index + nm[0].length);
                matches.push({
                    kind: "test",
                    id: nt.testId,
                    label_es: `${nt.labelPrefix}: ${val}${nt.unit}`,
                    value: val,
                    matched_text: text.slice(nm.index, nm.index + nm[0].length),
                    start: nm.index,
                    end: nm.index + nm[0].length
                });
            }
        }
    }
    const qualTestRules = [
        {
            testId: "ecg_12lead_ischemic_st_t",
            value: "st_elevation_or_new_lbbb",
            label: "ECG: Supradesnivel ST / BRIHH nuevo",
            re: /\b(?:supradesnivel\s+(?:del\s+)?st|elevacion\s+(?:del\s+)?st|iamcest|scacest)\b/i
        },
        {
            testId: "ecg_12lead_ischemic_st_t",
            value: "st_depression_or_t_inversion",
            label: "ECG: Infradesnivel ST / T invertida",
            re: /\b(?:infradesnivel\s+(?:del\s+)?st|depresion\s+(?:del\s+)?st|inversion\s+(?:de\s+)?(?:onda\s+)?t)\b/i
        },
        {
            testId: "ct_head_noncontrast_ich",
            value: "positive",
            label: "TC craneal: Hemorragia parenquimatosa",
            re: /\b(?:tc\s+(?:muestra|con)\s+(?:hemorragia|hematoma|sangrado)|hematoma\s+intraparenquimatoso|hemorragia\s+intraparenquimatosa|sangrado\s+intraparenquimatoso)\b/i,
            alsoSet: [
                [
                    "ct_head_noncontrast_stroke",
                    "intracerebral_hemorrhage_detected"
                ]
            ]
        },
        {
            testId: "ct_head_noncontrast_stroke",
            value: "hyperdense_mca_or_early_ischemia",
            label: "TC craneal: Sin sangrado + signo ACM hiperdensa",
            re: /\b(?:acm\s+hiperdensa|arteria\s+cerebral\s+media\s+hiperdensa)\b/i,
            alsoSet: [
                [
                    "ct_head_noncontrast_ich",
                    "negative"
                ]
            ]
        },
        {
            testId: "ct_head_noncontrast_stroke",
            value: "normal_early_or_hypodense_no_bleed",
            label: "TC craneal: Sin hemorragia aguda",
            re: /\b(?:tc\s+(?:craneal\s+|cerebral\s+)?sin\s+(?:hemorragia|sangrado|sangre)|tac\s+sin\s+(?:hemorragia|sangrado|sangre)|descarta\s+hemorragia\s+en\s+tc)\b/i,
            alsoSet: [
                [
                    "ct_head_noncontrast_ich",
                    "negative"
                ]
            ]
        },
        {
            testId: "lung_ultrasound_b_lines",
            value: "positive",
            label: "Eco pulmonar: Líneas B bilaterales",
            re: /\b(?:lineas\s+b\s+bilaterales|patron\s+intersticial\s+bilateral)\b/i,
            alsoSet: [
                [
                    "lung_ultrasound_b_lines_hfpef",
                    "positive"
                ]
            ]
        },
        {
            testId: "lung_ultrasound_consolidation",
            value: "positive",
            label: "Eco pulmonar: Consolidación",
            re: /\b(?:consolidacion\s+en\s+eco|hepatizacion\s+pulmonar|broncograma\s+aereo\s+dinamico)\b/i
        },
        {
            testId: "chest_xray_pa_lat",
            value: "positive",
            label: "Rx tórax: Consolidación / infiltrado",
            re: /\b(?:rx\s+(?:de\s+)?torax\s+con\s+(?:infiltrado|consolidacion)|infiltrado\s+alveolar|consolidacion\s+lobar)\b/i
        },
        {
            testId: "mdq_bipolar_screen",
            value: "positive_ge_7_concurrent_impairment",
            label: "MDQ bipolar positivo",
            re: /\b(?:mdq\s+positivo|tamizaje\s+bipolar\s+positivo)\b/i
        },
        {
            testId: "ctpa_pulmonary_angiography",
            value: "positive",
            label: "Angio-TC pulmonar: Positiva para TEP",
            re: /\b(?:angio[\s-]?tc\s+(?:pulmonar\s+)?positiva|defecto\s+de\s+relleno\s+en\s+arteria\s+pulmonar)\b/i
        }
    ];
    for (const qt of [
        ...qualTestRules,
        ...lexicon.dynamicQualTests
    ]){
        if (!catById.has(qt.testId) || qt.testId in conceptTests) continue;
        const qm = qt.re.exec(norm);
        if (qm) {
            conceptTests[qt.testId] = qt.value;
            for (const [k, v] of qt.alsoSet ?? []){
                if (catById.has(k) && !(k in conceptTests)) conceptTests[k] = v;
            }
            markSpan(qm.index, qm.index + qm[0].length);
            matches.push({
                kind: "test",
                id: qt.testId,
                label_es: qt.label,
                value: qt.value,
                matched_text: text.slice(qm.index, qm.index + qm[0].length),
                start: qm.index,
                end: qm.index + qm[0].length
            });
        }
    }
    const lvefRe = /\bfevi\s*(?:de|:|=|en)?\s*(\d{2})\s*%?/i;
    const lvefM = lvefRe.exec(norm);
    if (lvefM) {
        const ef = Number(lvefM[1]);
        if (ef >= 10 && ef <= 40 && catById.has("transthoracic_echocardiogram")) {
            conceptTests.transthoracic_echocardiogram = "positive";
            markSpan(lvefM.index, lvefM.index + lvefM[0].length);
            matches.push({
                kind: "test",
                id: "transthoracic_echocardiogram",
                label_es: `Ecocardiograma: FEVI ${ef}% (≤40%)`,
                value: "positive",
                matched_text: text.slice(lvefM.index, lvefM.index + lvefM[0].length),
                start: lvefM.index,
                end: lvefM.index + lvefM[0].length
            });
        } else if (ef >= 50 && ef <= 85 && catById.has("transthoracic_echocardiogram_hfpef")) {
            conceptTests.transthoracic_echocardiogram_hfpef = "positive";
            markSpan(lvefM.index, lvefM.index + lvefM[0].length);
            matches.push({
                kind: "test",
                id: "transthoracic_echocardiogram_hfpef",
                label_es: `Ecocardiograma: FEVI ${ef}% (≥50%)`,
                value: "positive",
                matched_text: text.slice(lvefM.index, lvefM.index + lvefM[0].length),
                start: lvefM.index,
                end: lvefM.index + lvefM[0].length
            });
        }
    }
    const phM = /\bph\s*(?:de|:|=)?\s*(6\.\d{1,2}|7\.\d{1,2})\b/i.exec(norm);
    const paco2M = /\bpaco2\s*(?:de|:|=)?\s*(\d{2,3})\b/i.exec(norm);
    if (phM && paco2M && catById.has("abg_hypercapnia_respiratory_acidosis")) {
        const ph = parseLocaleFloat(phM[1]);
        const pco2 = Number(paco2M[1]);
        if (ph <= 7.35 && pco2 >= 45) {
            conceptTests.abg_hypercapnia_respiratory_acidosis = "acute_respiratory_acidosis_ph_le_7_35";
            matches.push({
                kind: "test",
                id: "abg_hypercapnia_respiratory_acidosis",
                label_es: `EAG: Acidosis hipercápnica (pH ${ph}, PaCO2 ${pco2})`,
                value: "acute_respiratory_acidosis_ph_le_7_35",
                matched_text: `${phM[0]} / ${paco2M[0]}`,
                start: Math.min(phM.index, paco2M.index),
                end: Math.max(phM.index + phM[0].length, paco2M.index + paco2M[0].length)
            });
        } else if (ph > 7.35 && pco2 > 45) {
            conceptTests.abg_hypercapnia_respiratory_acidosis = "compensated_hypercapnia_gt_45";
            matches.push({
                kind: "test",
                id: "abg_hypercapnia_respiratory_acidosis",
                label_es: `EAG: Hipercapnia compensada (pH ${ph}, PaCO2 ${pco2})`,
                value: "compensated_hypercapnia_gt_45",
                matched_text: `${phM[0]} / ${paco2M[0]}`,
                start: Math.min(phM.index, paco2M.index),
                end: Math.max(phM.index + phM[0].length, paco2M.index + paco2M[0].length)
            });
        }
    }
    const candidates = [];
    for (const rule of lexicon.findingRules){
        if (!catById.has(rule.conceptId)) continue;
        for (const pNorm of rule.phrases){
            if (!pNorm) continue;
            let pos = 0;
            while((pos = norm.indexOf(pNorm, pos)) !== -1){
                const s = pos;
                const e = s + pNorm.length;
                pos = s + 1;
                if (isWordChar(norm[s - 1]) || isWordChar(norm[e])) continue;
                if (overlaps(s, e)) continue;
                let polarity = rule.intrinsicPolarity ?? "present";
                if (rule.allowNegation !== false && isSpanNegated(norm, s, e)) {
                    polarity = polarity === "present" ? "absent" : "present";
                }
                candidates.push({
                    conceptId: rule.conceptId,
                    start: s,
                    end: e,
                    length: e - s,
                    polarity
                });
            }
        }
    }
    candidates.sort((a, b)=>b.length - a.length || a.start - b.start);
    const vitalLockedConcept = new Set();
    if (bedsideVitals.temp_c !== undefined) {
        vitalLockedConcept.add("concept_fever");
        vitalLockedConcept.add("concept_hypothermia");
    }
    if (bedsideVitals.spo2_pct !== undefined) vitalLockedConcept.add("concept_hypoxemia");
    if (bedsideVitals.rr_bpm !== undefined) vitalLockedConcept.add("concept_tachypnea");
    if (bedsideVitals.hr_bpm !== undefined) vitalLockedConcept.add("concept_tachycardia");
    if (bedsideVitals.sbp_mmhg !== undefined) vitalLockedConcept.add("concept_hypotension");
    if (bedsideVitals.capillary_glucose_mg_dl !== undefined) vitalLockedConcept.add("concept_hyperglycemia_ge_200");
    for (const c of candidates){
        if (overlaps(c.start, c.end)) continue;
        if (vitalLockedConcept.has(c.conceptId)) continue;
        if (c.conceptId in conceptFindings) continue;
        markSpan(c.start, c.end);
        conceptFindings[c.conceptId] = c.polarity;
        const catEntry = catById.get(c.conceptId);
        matches.push({
            kind: "finding",
            id: c.conceptId,
            label_es: catEntry?.label_es ?? c.conceptId,
            value: c.polarity,
            polarity: c.polarity === "absent" ? "absent" : "present",
            matched_text: text.slice(c.start, c.end),
            start: c.start,
            end: c.end
        });
    }
    const seenDrugs = new Set();
    for (const entry of DRUG_LEXICON){
        for (const term of entry.terms){
            const re = new RegExp(escapeRegex(term), "g");
            let dm;
            while((dm = re.exec(norm)) !== null){
                const s = dm.index;
                const e = s + dm[0].length;
                if (isWordChar(norm[s - 1]) || isWordChar(norm[e])) continue;
                if (isSpanNegated(norm, s, e)) continue;
                if (seenDrugs.has(entry.drugId)) continue;
                seenDrugs.add(entry.drugId);
                baselineDrugIds.push(entry.drugId);
                matches.push({
                    kind: "drug",
                    id: entry.drugId,
                    label_es: `Rx basal: ${entry.nameEs}`,
                    value: entry.drugId,
                    matched_text: text.slice(s, e),
                    start: s,
                    end: e
                });
                break;
            }
            if (seenDrugs.has(entry.drugId)) break;
        }
    }
    baselineDrugIds.sort();
    matches.sort((a, b)=>a.start - b.start);
    return {
        raw_text: text,
        concept_findings: conceptFindings,
        concept_tests: conceptTests,
        bedside_vitals: bedsideVitals,
        demographics: demographics,
        patient_modifiers: patientModifiers,
        baseline_drug_ids: baselineDrugIds,
        onset_tempo: onsetTempo,
        matches
    };
}


//# sourceURL=narrative.ts