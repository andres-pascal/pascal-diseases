/**
 * Pascal Clínico v2.1.0 — Offline-First Mobile/Web App (Semiology-First Explorer + Clinical Cube)
 * Direct consumer of @pascal-dx/core v2.1.0 pure ES Modules (zero external dependencies).
 *
 * 2 coupled modes on the same verified statistical engine (H-CCLR + 4-Action CLU + Blackwell ENBS):
 *   1. Modo Explorador Semiológico (Antecedentes/Demografía/ALICIA/Fármacos/Alergias + Motivo ->
 *      Subjetiva -> Objetiva [ABCDE + Signos Vitales Continuos + Ex. Físico por Sistemas] ->
 *      Tests desplegados dinámicamente por ENBS + Criterios y PASCAL-Rx acoplados)
 *   2. Modo Biblioteca / Ficha Clínica (Nivel Pascal Clínico + Guías y Evidencia con DOIs +
 *      Criterios sincronizados + Evolución completa + Puente Concomitant Pascal)
 */

import {
  ALLERGY_ATC_PREFIX_MAP,
  EXTERNAL_RX_LEXICON_V1,
  PASCAL_RX_DRUG_CATALOG,
  SEMIOLOGY_CATEGORY_LABELS_ES,
  compileCubeIndex,
  compileNarrativeIndex,
  compileTreatmentLineForPascalRx,
  createShardedCubeStore,
  evaluateDiagnosticCriteria,
  evaluateExplorerPool,
  getExternalRxById,
  getInsertPhraseForConcept,
  getPullSuggestionsForCluster,
  getSemiologyPullClusterById,
  getSemiologyPullClusterForConcept,
  listAllPullClusterSummaries,
  lookupSemiologyDoc,
  parseClinicalNarrative,
  scanNarrativeSecondLook,
  suggestClinicalTerms,
  toExternalBaselineDrugSpec,
} from "./core/runtime.js";
import ENGINE_CORE_V3 from "./core/engine_core_v3.js";
import MANIFEST_V3 from "./core/manifest_v3.js";
import { renderPascalMascotSvg } from "./pascal_mascot.js";

const ENGINE_CUBE = ENGINE_CORE_V3;
const SHARD_STORE = createShardedCubeStore({
  engineCore: ENGINE_CORE_V3,
  manifest: MANIFEST_V3,
  fallbackFullCube: null,
  shardBaseUrl: "./data/shards",
});
const LIBRARY_INDEX_BY_ID = new Map((MANIFEST_V3?.library_index ?? []).map((it) => [it.id, it]));
const COMPILED_INDEX = compileCubeIndex(ENGINE_CUBE);
const NARRATIVE_INDEX = compileNarrativeIndex(ENGINE_CUBE, { compiledCubeIndex: COMPILED_INDEX });
const CATALOG = COMPILED_INDEX.catalog;
const CATALOG_BY_ID = COMPILED_INDEX.catById;
const CHIEF_COMPLAINTS = ENGINE_CUBE.explorer_concepts?.chief_complaints ?? [];
const ONSET_TEMPOS = ENGINE_CUBE.explorer_concepts?.onset_tempo_strata ?? [];
const MODALITY_BUNDLES = ENGINE_CUBE.explorer_concepts?.modality_bundles ?? [];
const BUNDLE_BY_ID = new Map(MODALITY_BUNDLES.map((b) => [b.bundle_id, b]));
const GMAP = {};
const CMAP = {};
function syncRegistriesFromShardStore() {
  Object.assign(GMAP, SHARD_STORE.getGuidelinesMap());
  Object.assign(CMAP, SHARD_STORE.getCitationsMap());
}
const REGIONAL_OVERLAYS = ENGINE_CUBE.regional_overlays ?? {};

const CONCOMITANT_PASCAL_BASE_URL = "https://drugsconcomitant.com/";
const CURRENT_REFERENCE_YEAR = 2026;

const SETTING_LABELS = {
  outpatient: "Consultorio / APS",
  emergency: "Guardia / Urgencias",
  ward: "Sala de Internación",
  icu: "Terapia Intensiva (UCI)",
};

const PARADIGM_LABELS = {
  bayesian_probabilistic: "Bayesiano-Probabilístico",
  criteria_driven: "Basado en Criterios",
  definitional_gold_standard: "Estándar Definitorio",
  clinical_pattern_recognition: "Patrón Clínico",
};

const LAYER_LABELS = {
  subjective_anamnesis: "Subjetiva (Anamnesis)",
  objective_vitals: "Objetiva (Vitales)",
  objective_physical_exam: "Objetiva (Ex. Físico)",
  diagnostic_test: "Test Diagnóstico",
};

const EXAM_SYSTEM_LABELS = {
  abcde_general: "General / ABCDE",
  respiratory: "Respiratorio",
  cardiovascular: "Cardiovascular",
  neurological: "Neurológico",
  perfusion_abdomen_skin: "Perfusión / Abdomen / Piel",
  mental_status: "Estado Mental / Psiquiátrico",
  history: "Anamnesis",
  diagnostic_test: "Estudios",
};

const EXAM_SYSTEM_ORDER = [
  "respiratory",
  "cardiovascular",
  "neurological",
  "perfusion_abdomen_skin",
  "mental_status",
  "abcde_general",
];

const EXAM_TECHNIQUE_LABELS = {
  vital_measurement: "Signo vital",
  inspection: "Inspección",
  palpation: "Palpación",
  percussion: "Percusión",
  auscultation: "Auscultación",
  bedside_maneuver: "Maniobra bedside",
  neuro_focal: "Focalidad neuro",
  mental_status_exam: "Examen mental",
  interview: "Interrogatorio",
  diagnostic_test: "Test",
};

const ANTECEDENT_FLAGS = [
  {
    key: "age_ge_75_or_frail",
    label: "Edad ≥75 años / fragilidad",
    statEffect: "Neutraliza LR− de ausencia de fiebre en NAC (anciano afebril).",
  },
  {
    key: "obesity_bmi_ge_30",
    label: "Obesidad (IMC ≥30)",
    statEffect: "Recalibra SSLR de NT-proBNP <300 en IC-FEr (evita falso descarte).",
  },
  {
    key: "ckd_gfr_lt_30",
    label: "ERC avanzada (TFG <30)",
    statEffect: "Modula interpretación de NT-proBNP y seguridad terapéutica.",
  },
  {
    key: "prior_antimicrobial_or_antifungal",
    label: "Antimicrobiano / antifúngico previo",
    statEffect: "Atenúa sensibilidad de pruebas microbiológicas / galactomanano.",
  },
  {
    key: "atrial_fibrillation",
    label: "Fibrilación auricular crónica",
    statEffect: "Contexto hemodinámico de péptidos natriuréticos y riesgo tromboembólico.",
  },
  {
    key: "pregnancy",
    label: "Embarazo",
    statEffect: "Restringe fármacos teratogénicos y ajusta decisiones diagnósticas.",
  },
  {
    key: "active_cancer",
    label: "Cáncer activo",
    statEffect: "Eleva pre-test de toxicidad antineoplásica, hipercalcemia, tiflitis y TEP/TVP (Wells +1).",
  },
  {
    key: "metastatic_cancer",
    label: "Enfermedad metastásica (Estadio IV)",
    statEffect: "Recalibra espectro pre-test de hipercalcemia maligna, compresión medular, metástasis SNC y TEP.",
  },
];

const ANTINEOPLASTIC_THERAPY_LABELS = {
  unknown: "No documentado / Desconocido",
  none: "Sin terapia antineoplásica",
  cdk4_6_inhibitor: "Inhibidor CDK4/6 (palbociclib / ribociclib / abemaciclib)",
  cytotoxic_chemo: "Quimioterapia citotóxica (5-FU / capecitabina / taxanos / platinos)",
  checkpoint_inhibitor: "Inmunoterapia checkpoint (anti-PD-1 / PD-L1 / CTLA-4)",
  targeted_tki_her2_vegf: "Terapia dirigida (anti-HER2 / TKI / anti-VEGF)",
  endocrine_only: "Hormonoterapia / terapia endocrina exclusiva",
  other_antineoplastic: "Otra terapia antineoplásica / hemato-oncológica",
};

const QUICK_BASELINE_DRUG_IDS = [
  "apixaban",
  "meropenem",
  "ibuprofen",
  "amiodarone",
  "simvastatin",
  "rifampin",
  "phenytoin",
  "tamoxifen",
  "linezolid",
  "omeprazole",
  "valproate",
  "venlafaxine",
  "fentanyl",
  "calcium_carbonate",
];

const BASELINE_ORDER_META = {
  apixaban: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 90, indication: "Fibrilación auricular", indication_criticality: 88, relapse_daily_hazard: 0.015 },
  meropenem: { infusion_mode: "extended", therapy_status: "days_known", days_on_therapy: 3, indication: "Sepsis nosocomial", indication_criticality: 90, relapse_daily_hazard: 0.08 },
  ibuprofen: { infusion_mode: "bolus", therapy_status: "new_start", days_on_therapy: 2, indication: "Dolor musculoesquelético", indication_criticality: 30, relapse_daily_hazard: 0.01 },
  amiodarone: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 90, indication: "Fibrilación auricular", indication_criticality: 75, relapse_daily_hazard: 0.04 },
  simvastatin: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 180, indication: "Dislipidemia", indication_criticality: 40, relapse_daily_hazard: 0.01 },
  rifampin: { infusion_mode: "bolus", therapy_status: "days_known", days_on_therapy: 14, indication: "Terapia antimicobacteriana / biopelícula", indication_criticality: 85, relapse_daily_hazard: 0.06 },
  phenytoin: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 120, indication: "Epilepsia focal", indication_criticality: 85, relapse_daily_hazard: 0.05 },
  tamoxifen: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 180, indication: "Cáncer de mama RE+", indication_criticality: 85, relapse_daily_hazard: 0.02 },
  linezolid: { infusion_mode: "bolus", therapy_status: "days_known", days_on_therapy: 4, indication: "Infección SAMR", indication_criticality: 85, relapse_daily_hazard: 0.06 },
  omeprazole: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 90, indication: "ERGE / gastroprotección", indication_criticality: 35, relapse_daily_hazard: 0.01 },
  valproate: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 180, indication: "Epilepsia generalizada", indication_criticality: 85, relapse_daily_hazard: 0.05 },
  venlafaxine: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 45, indication: "Episodio depresivo previo", indication_criticality: 45, relapse_daily_hazard: 0.004 },
  fentanyl: { infusion_mode: "continuous", therapy_status: "new_start", days_on_therapy: 1, indication: "Analgesia aguda", indication_criticality: 40, relapse_daily_hazard: 0.01 },
  calcium_carbonate: { infusion_mode: "bolus", therapy_status: "chronic", days_on_therapy: 120, indication: "Osteopenia", indication_criticality: 20, relapse_daily_hazard: 0.001 },
};

const EXPLORER_PRESETS = [
  {
    id: "mixed_dyspnea",
    label: "Demo: Disnea mixta",
    setting: "emergency",
    chiefComplaintId: "cc_dyspnea_respiratory",
    onsetTempo: "acute_on_chronic",
    step: "objective",
    demographics: { age_years: 72, sex: "male", weight_kg: 82, height_cm: 172 },
    bedsideVitals: { temp_c: 38.4, hr_bpm: 108, rr_bpm: 26, sbp_mmhg: 118, dbp_mmhg: 72, spo2_pct: 89 },
    abcdeFlags: {},
    findings: {
      focal_crackles_or_consolidation: "present",
      concept_orthopnea: "present",
      concept_elevated_jvp: "present",
    },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["ibuprofen"],
    allergies: [],
    criteria: {},
  },
  {
    id: "ipa_rifampin",
    label: "Demo: API + Rifampicina",
    setting: "ward",
    chiefComplaintId: "cc_fever_infection",
    onsetTempo: "subacute_weeks",
    step: "tests",
    demographics: { age_years: 58, sex: "female", weight_kg: 66, height_cm: 165 },
    bedsideVitals: { temp_c: 38.9, hr_bpm: 104, rr_bpm: 22, sbp_mmhg: 112, dbp_mmhg: 68, spo2_pct: 93 },
    abcdeFlags: {},
    findings: { concept_fever_refractory: "present" },
    tests: { hrct_chest: "positive" },
    modifiers: { host_immune_status: "severe_neutropenia_hsct" },
    baselineDrugIds: ["rifampin"],
    allergies: [],
    criteria: {},
  },
  {
    id: "cse_hypoglycemia",
    label: "Demo: Convulsión + Glucemia 52",
    setting: "emergency",
    chiefComplaintId: "cc_seizure_altered_mental",
    onsetTempo: "hyperacute_min",
    step: "objective",
    demographics: { age_years: 64, sex: "male", weight_kg: 76, height_cm: 174 },
    bedsideVitals: { hr_bpm: 122, rr_bpm: 24, sbp_mmhg: 145, dbp_mmhg: 88, spo2_pct: 92, gcs_total: 8, capillary_glucose_mg_dl: 52 },
    abcdeFlags: { disability_acute_altered_mental: true },
    findings: { continuous_gtc_ge_5min: "present" },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["meropenem"],
    allergies: [],
    criteria: {},
  },
  {
    id: "mdd_phq9",
    label: "Demo: Depresión + Riesgo suicida",
    setting: "outpatient",
    chiefComplaintId: "cc_mood_suicidal",
    onsetTempo: "subacute_weeks",
    step: "tests",
    demographics: { age_years: 36, sex: "female", weight_kg: 64, height_cm: 164 },
    bedsideVitals: {},
    abcdeFlags: {},
    findings: { concept_depressed_mood: "present", concept_suicidal_ideation: "present" },
    tests: { phq9_screen: 14 },
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["tamoxifen"],
    allergies: [],
    criteria: {},
  },
  {
    id: "pe_76_ddimer",
    label: "Demo: TEP 76a + Dímero-D 680",
    setting: "emergency",
    chiefComplaintId: "cc_chest_pain",
    onsetTempo: "hyperacute_min",
    step: "tests",
    demographics: { age_years: 76, sex: "female", weight_kg: 70, height_cm: 162 },
    bedsideVitals: { hr_bpm: 96, rr_bpm: 20, sbp_mmhg: 128, dbp_mmhg: 76, spo2_pct: 95 },
    abcdeFlags: {},
    findings: { concept_pleuritic_chest_pain: "present" },
    tests: { ddimer_age_adjusted: 680 },
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["rifampin"],
    allergies: [],
    criteria: {},
  },
  {
    id: "acs_hscnt_0h1h",
    label: "Demo: SCA hs-cTn 0h/1h + Omeprazol",
    setting: "emergency",
    chiefComplaintId: "cc_chest_pain",
    onsetTempo: "hyperacute_min",
    step: "tests",
    demographics: { age_years: 63, sex: "male", weight_kg: 84, height_cm: 175 },
    bedsideVitals: { hr_bpm: 92, rr_bpm: 20, sbp_mmhg: 138, dbp_mmhg: 84, spo2_pct: 96 },
    abcdeFlags: {},
    findings: { substernal_pressure_chest_pain: "present", radiating_chest_pain_both_arms: "present" },
    tests: { ecg_12lead_ischemic_st_t: "st_depression_or_t_inversion", hs_ctn_0h_1h: { t0: 18, t1: 31, delta_hours: 1 } },
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["omeprazole"],
    allergies: [],
    criteria: {},
  },
  {
    id: "dka_420_stat",
    label: "Demo: CAD Glucemia 420 + K+ STAT",
    setting: "emergency",
    chiefComplaintId: "cc_seizure_altered_mental",
    onsetTempo: "acute_hours_days",
    step: "tests",
    demographics: { age_years: 29, sex: "female", weight_kg: 62, height_cm: 165 },
    bedsideVitals: { temp_c: 37.2, hr_bpm: 122, rr_bpm: 32, sbp_mmhg: 86, dbp_mmhg: 54, spo2_pct: 98, capillary_glucose_mg_dl: 420 },
    abcdeFlags: { circulation_shock_or_hypoperfusion: true },
    findings: { polyuria_polydipsia_dehydration: "present", nausea_vomiting_abdominal_pain_dka: "present" },
    tests: { capillary_beta_hydroxybutyrate: 4.6 },
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["furosemide"],
    allergies: [],
    criteria: {},
  },
  {
    id: "code_stroke_doac",
    label: "Demo: Código ACV + TC / Apixabán",
    setting: "emergency",
    chiefComplaintId: "cc_headache_focal_neuro",
    onsetTempo: "hyperacute_min",
    step: "tests",
    demographics: { age_years: 71, sex: "male", weight_kg: 78, height_cm: 173 },
    bedsideVitals: { hr_bpm: 88, rr_bpm: 18, sbp_mmhg: 176, dbp_mmhg: 96, spo2_pct: 97, gcs_total: 14, capillary_glucose_mg_dl: 118 },
    abcdeFlags: {},
    findings: {
      concept_focal_neuro_weakness: "present",
      concept_facial_droop: "present",
      concept_speech_deficit: "present",
      known_onset_or_last_known_well_lt_4_5h: "present",
    },
    tests: {},
    modifiers: { host_immune_status: "immunocompetent", atrial_fibrillation: true },
    baselineDrugIds: ["apixaban"],
    allergies: [],
    criteria: {},
  },
  {
    id: "bipolar_vs_mdd_lithium",
    label: "Demo: Bipolar vs TDM + AINE/IRSN",
    setting: "outpatient",
    chiefComplaintId: "cc_mood_suicidal",
    onsetTempo: "subacute_weeks",
    step: "tests",
    demographics: { age_years: 32, sex: "female", weight_kg: 65, height_cm: 166 },
    bedsideVitals: {},
    abcdeFlags: {},
    findings: {
      concept_depressed_mood: "present",
      concept_suicidal_ideation: "present",
      prior_or_current_mania_hypomania: "present",
      decreased_need_for_sleep_grandiosity: "present",
    },
    tests: { mdq_bipolar_screen: "positive_ge_7_concurrent_impairment" },
    modifiers: { host_immune_status: "immunocompetent" },
    baselineDrugIds: ["venlafaxine", "ibuprofen"],
    allergies: [],
    criteria: {},
  },
];

const NARRATIVE_EXAMPLES = {
  stroke: {
    label: "Ej: Código ACV",
    setting: "emergency",
    text: "Varón de 71 años con fibrilación auricular en tratamiento con apixabán. Inicio súbito hace 2 horas de hemiparesia derecha, boca torcida y afasia; TA 178/96, glucemia 114, GCS 14, sin fiebre ni rigidez de nuca.",
  },
  dyspnea: {
    label: "Ej: Disnea / NAC + IC",
    setting: "emergency",
    text: "Hombre de 74 años, obeso, con disnea aguda hace 2 días, fiebre 38.8 °C, SpO2 89%, FR 31, crepitantes en base derecha, ortopnea e ingurgitación yugular; sin hemoptisis. Toma ibuprofeno y furosemida. NT-proBNP 2200.",
  },
  bipolar: {
    label: "Ej: Depresión vs Bipolar",
    setting: "outpatient",
    text: "Mujer de 31 años con ánimo deprimido hace 3 semanas, anhedonia e ideación suicida. Refiere antecedente de manía con disminución de la necesidad de sueño y verborrea. MDQ positivo. Toma venlafaxina e ibuprofeno.",
  },
  sepsis: {
    label: "Ej: Sepsis / Meningitis",
    setting: "emergency",
    text: "Varón de 58 años con fiebre 39.3 °C, cefalea intensa con fotofobia, rigidez de nuca, confusión aguda, piel moteada, TA 82/48, FC 122, FR 32 y lactato 4.4. Toma ácido valproico.",
  },
  pancreatitis: {
    label: "Ej: Pancreatitis (Lipasa 1240)",
    setting: "emergency",
    text: "Mujer de 54 años con litiasis vesicular, dolor en cinturón e intenso dolor epigástrico irradiado a dorso, vómitos biliosos y lipasa 1240. Toma ácido valproico e ibuprofeno.",
  },
  ugib: {
    label: "Ej: Hemorragia Digestiva Alta",
    setting: "emergency",
    text: "Hombre de 68 años con consumo crónico de AINEs y apixabán, consulta por hematemesis y melena, TA 86/52, FC 118 y hemoglobina de 6.",
  },
  aortic: {
    label: "Ej: Disección Aórtica",
    setting: "emergency",
    text: "Varón de 64 años con dolor torácico desgarrante súbito interescapular, asimetría de pulsos y diferencial de presión entre brazos; toma apixabán. Flap intimal en angioTC.",
  },
  pericarditis: {
    label: "Ej: Pericarditis + Claritro",
    setting: "emergency",
    text: "Varón de 34 años con cuadro viral reciente, dolor que mejora al inclinarse hacia adelante, frote pericárdico y elevación difusa del ST; toma claritromicina.",
  },
  anaphylaxis: {
    label: "Ej: Anafilaxia Aguda",
    setting: "emergency",
    text: "Mujer de 28 años tras picadura de avispa con urticaria generalizada y angioedema, estridor laríngeo y shock anafiláctico; toma ibuprofeno.",
  },
  sah: {
    label: "Ej: HSA Cefalea en Trueno",
    setting: "emergency",
    text: "Mujer de 51 años con cefalea durante esfuerzo físico, fotofobia y vómitos con cefalea en trueno, parálisis del tercer par con cefalea y sangre en cisternas basales en TC; toma apixabán y fenitoína.",
  },
  febrileNeutropenia: {
    label: "Ej: Neutropenia Febril (RAN 120)",
    setting: "emergency",
    text: "Varón de 60 años con quimioterapia hace 10 días, fiebre tras quimioterapia de 38.9 °C y RAN de 120; toma ibuprofeno.",
  },
  glaucoma: {
    label: "Ej: Glaucoma Agudo (PIO 62)",
    setting: "emergency",
    text: "Mujer de 66 años con dolor ocular intenso con halos y vómitos, pupila midriática fija y córnea opaca y PIO de 62; toma paroxetina y quetiapina.",
  },
  ttp: {
    label: "Ej: PTT Hemato (PLASMIC 7)",
    setting: "emergency",
    text: "Mujer de 42 años con esquistocitos con plaquetas muy bajas y Coombs negativo, trombocitopenia con confusión y esquistocitos y score PLASMIC de 7; toma ibuprofeno.",
  },
  geriatricFalls: {
    label: "Ej: Caídas / Beers (TUG 22 s)",
    setting: "outpatient",
    text: "Varón de 79 años con caídas recurrentes en adulto mayor, hipotensión ortostática en adulto mayor, polifarmacia con benzodiazepinas y caídas y TUG de 22; toma quetiapina, paroxetina y furosemida.",
  },
  prostheticValve: {
    label: "Ej: Prótesis Valvular (Apixabán)",
    setting: "emergency",
    text: "Mujer de 61 años portadora de prótesis mitral mecánica con disnea progresiva, desaparición del clic metálico válvula mecánica, paciente con válvula mecánica tomando apixabán y ETE confirma trombosis de válvula protésica.",
  },
  hitThrombosis: {
    label: "Ej: HIT Hemato (4Ts 7)",
    setting: "icu",
    text: "Varón de 64 años en postoperatorio de cirugía cardíaca con caída de plaquetas mayor 50 por ciento tras heparina, trombosis nueva bajo tratamiento con heparina, score 4Ts de 7 y anti PF4 positivo confirma HIT; toma ibuprofeno.",
  },
  dressSyndrome: {
    label: "Ej: DRESS (RegiSCAR 7)",
    setting: "emergency",
    text: "Varón de 48 años en tratamiento con fenitoína hace 4 semanas presenta rash y eosinofilia tras fenitoína, rash extenso con edema facial y adenopatías DRESS, hepatitis y lesión renal con rash y eosinofilia y score RegiSCAR de 7; toma fenitoína e ibuprofeno.",
  },
  maddreyHep: {
    label: "Ej: Hepatitis Alcohólica (Maddrey 48)",
    setting: "ward",
    text: "Varón de 52 años con etilismo crónico presenta ictericia aguda fiebre y hepatomegalia dolorosa hepatitis alcoholica, ast mayor que alt relacion 2 a 1 con bilirrubina alta y Maddrey de 48; toma paracetamol y valproato.",
  },
  serotoninHunter: {
    label: "Ej: Serotoninérgico (Linezolid + Venla)",
    setting: "emergency",
    text: "Mujer de 56 años con combinación linezolid con venlafaxina o paroxetina presenta clonus espontáneo e hiperreflexia síndrome serotoninérgico y criterios de Hunter positivos síndrome serotoninérgico; recibe linezolid y venlafaxina.",
  },
  hyperemesisThiamine: {
    label: "Ej: Hiperémesis (PUQE 14 · Tiamina)",
    setting: "ward",
    text: "Gestante de 10 semanas con vómitos incoercibles embarazo pérdida peso mayor 5 por ciento hiperémesis gravídica, embarazada deshidratada con cetonuria e hipokalemia hiperémesis gravídica y PUQE de 14; toma amiodarona.",
  },
  oncologyPalbo: {
    label: "Ej: Oncología (Palbociclib + Diarrea)",
    setting: "emergency",
    text: "Paciente con diarrea aguda, en tratamiento con palbociclib para cáncer de seno metastásico, en el momento se evidencia signos de deshidratación, mucosas orales secas e hipotensión ortostática.",
  },
};

const FEATURED_NARRATIVE_EXAMPLE_KEYS = ["dyspnea", "stroke", "sepsis", "oncologyPalbo"];

function createEmptyNarrativeOwned() {
  return {
    findings: new Set(),
    tests: new Set(),
    vitals: new Set(),
    demo: new Set(),
    modifiers: new Set(),
    drugs: new Set(),
    externalDrugs: new Set(),
    tempoOwned: false,
  };
}

function createEmptyPatientState() {
  return {
    setting: "emergency",
    chiefComplaintId: "cc_open_pool",
    explorerStep: "antecedents",
    omniboxSearch: "",
    conceptSearch: "",
    narrativeText: "",
    narrativeMatches: [],
    narrativeHighlightSpans: [],
    narrativeGlossaryTerms: [],
    narrativeDismissed: new Set(),
    narrativeLastParsedKeys: new Set(),
    narrativeSuggestedCcs: [],
    narrativeAppendRefinements: true,
    narrativeOwned: createEmptyNarrativeOwned(),
    secondLookSuggestions: [],
    secondLookDismissed: new Set(),
    onsetTempo: "unknown",
    informantReliability: "reliable",
    demographics: {},
    bedsideVitals: {},
    abcdeFlags: {},
    conceptFindings: {},
    conceptTests: {},
    numericInputs: {},
    patientModifiers: { host_immune_status: "unknown" },
    perDiseaseCriteria: {},
    baselineDrugIds: new Set(),
    baselineExternalDrugs: new Map(),
    allergies: new Set(),
  };
}

const PURE_SEMIOLOGY_CATEGORIES = ["symptom", "physical_sign", "vital_sign", "syndrome"];

const SEMIO_CONTEXT_REFINEMENTS = {
  concept_fever: [
    { label: "+ con escalofríos", text: "escalofríos febriles" },
    { label: "+ >72h refractaria", text: "fiebre persistente refractaria" },
    { label: "+ rigidez de nuca", text: "rigidez de nuca" },
    { label: "+ puñopercusión (+)", text: "puñopercusión lumbar positiva" },
  ],
  concept_abdominal_pain_acute: [
    { label: "+ en flanco / puñopercusión", text: "puñopercusión lumbar positiva" },
    { label: "+ en FID (McBurney)", text: "dolor en fosa ilíaca derecha" },
    { label: "+ rebote / defensa", text: "signo de Blumberg positivo" },
    { label: "+ en hipocondrio der.", text: "signo de Murphy positivo" },
  ],
  concept_dysuria_luts: [
    { label: "+ puñopercusión (+)", text: "puñopercusión lumbar positiva" },
    { label: "+ hematuria", text: "hematuria macroscópica" },
    { label: "+ sin fiebre ni flanco", text: "sin fiebre ni dolor lumbar" },
  ],
  concept_chest_pain_unspecified: [
    { label: "+ opresivo retroesternal", text: "dolor torácico opresivo" },
    { label: "+ pleurítico", text: "dolor torácico pleurítico" },
    { label: "+ irradiado a brazo", text: "irradiado a brazo izquierdo" },
    { label: "+ reproducible palpación", text: "dolor reproducible a la palpación" },
  ],
  concept_dyspnea_progressive: [
    { label: "+ ortopnea", text: "ortopnea" },
    { label: "+ crepitantes focales", text: "crepitantes focales" },
    { label: "+ sibilancias", text: "sibilancias espiratorias" },
  ],
  concept_acute_worsening_dyspnea: [
    { label: "+ ortopnea", text: "ortopnea" },
    { label: "+ crepitantes bilaterales", text: "crepitantes bilaterales" },
    { label: "+ ingurgitación yugular", text: "ingurgitación yugular" },
  ],
  concept_bilateral_peripheral_edema: [
    { label: "+ ingurgitación yugular", text: "ingurgitación yugular" },
    { label: "+ ortopnea", text: "ortopnea" },
    { label: "+ galope S3", text: "galope S3" },
  ],
  concept_productive_cough: [
    { label: "+ esputo purulento", text: "esputo purulento" },
    { label: "+ hemoptisis", text: "hemoptisis" },
    { label: "+ crepitantes focales", text: "crepitantes focales" },
  ],
  concept_dehydration_signs: [
    { label: "+ mucosas secas", text: "mucosas orales secas" },
    { label: "+ signo del pliegue", text: "signo del pliegue positivo" },
    { label: "+ ortostatismo", text: "hipotensión ortostática" },
    { label: "+ oliguria", text: "oliguria" },
  ],
  concept_diarrhea_acute: [
    { label: "+ mucosas secas", text: "mucosas orales secas" },
    { label: "+ ortostatismo", text: "hipotensión ortostática" },
    { label: "+ hematoquecia", text: "hematoquecia" },
    { label: "+ fiebre", text: "fiebre" },
  ],
};

// Transient UI state for Clinical Co-Pilot 3-Layer Editor (never persisted into patient clinical state)
const intellisense = {
  open: false,
  activeEditorOverlay: "none", // "none" | "intellisense" | "semio_pull" | "second_look"
  pullSession: null, // { clusterId, anchorStart, anchorEnd, insertedCount, redFlagsOnly }
  suppressedUntilDelimiter: false,
  mobileNegate: false,
  userNavigated: false,
  activeIdx: 0,
  previewIdx: 0,
  mobilePreviewIdx: null,
  isComposing: false,
  scopeMode: "symptoms_signs", // "symptoms_signs" | "all_dict" | "all_catalog"
  inspectedChip: null, // { kind, id, label, matchedText }
  hoverSpanIdx: null,
  hoverRect: null,
  hoverOpenTimer: null,
  hoverCloseTimer: null,
  hoverPinnedByPointer: false,
  response: null,
  lastPoolRes: null,
  touchStartX: 0,
  touchStartY: 0,
  touchMoved: false,
};

let narrativeDebounceTimer = null;
let narrativeBackdropObserver = null;

/**
 * Revokes narrative ownership whenever the clinician edits a field manually in the Explorer.
 * Prevents future textarea typing from clobbering manual clinical decisions, and suppresses
 * bounce-back if the clinician intentionally cleared a narrative-extracted term to "unknown".
 */
function claimManualOwnership(bucket, id, cleared = false) {
  const owned = state.narrativeOwned;
  const kindMap = {
    findings: "finding",
    tests: "test",
    vitals: "vital",
    demo: "demographic",
    modifiers: "modifier",
    drugs: "drug",
    externalDrugs: "external_drug",
    tempo: "tempo",
  };
  if (bucket === "tempo") {
    owned.tempoOwned = false;
  } else if (owned[bucket] instanceof Set) {
    owned[bucket].delete(id);
  }
  const kind = kindMap[bucket];
  if (kind) {
    const key = `${kind}:${id}`;
    if (cleared) state.narrativeDismissed.add(key);
    else state.narrativeDismissed.delete(key);
  }
}

function syncNarrativeToState(rawText) {
  state.narrativeText = rawText;
  const parsed = parseClinicalNarrative(rawText, ENGINE_CUBE, { narrativeIndex: NARRATIVE_INDEX });
  const owned = state.narrativeOwned;
  const dismissed = state.narrativeDismissed;

  // Auto-expire narrativeDismissed entries once removed from text so re-typing them works cleanly
  const currentParsedKeys = new Set(parsed.matches.map((mt) => `${mt.kind}:${mt.id}`));
  for (const oldKey of Array.from(dismissed)) {
    if (state.narrativeLastParsedKeys.has(oldKey) && !currentParsedKeys.has(oldKey)) {
      dismissed.delete(oldKey);
    }
  }
  state.narrativeLastParsedKeys = currentParsedKeys;
  state.narrativeSuggestedCcs = parsed.suggested_chief_complaint_ids ?? [];

  // 1. Remove previously narrative-owned items that vanished or were dismissed (AND unconditionally purge dismissed ghost findings!)
  for (const dKey of Array.from(dismissed)) {
    if (dKey.startsWith("finding:")) {
      const fid = dKey.slice(8);
      delete state.conceptFindings[fid];
      owned.findings.delete(fid);
    } else if (dKey.startsWith("test:")) {
      const tid = dKey.slice(5);
      delete state.conceptTests[tid];
      delete state.numericInputs[tid];
      owned.tests.delete(tid);
    } else if (dKey.startsWith("drug:")) {
      const did = dKey.slice(5);
      state.baselineDrugIds.delete(did);
      owned.drugs.delete(did);
    } else if (dKey.startsWith("external_drug:")) {
      const edid = dKey.slice(14);
      state.baselineExternalDrugs.delete(edid);
      owned.externalDrugs.delete(edid);
    } else if (dKey.startsWith("modifier:")) {
      const mkRaw = dKey.slice(9);
      const mk = mkRaw.includes(":") ? mkRaw.split(":")[0] : mkRaw;
      if (mk === "host_immune_status") state.patientModifiers.host_immune_status = "unknown";
      else delete state.patientModifiers[mk];
      owned.modifiers.delete(mk);
    } else if (dKey.startsWith("tempo:")) {
      state.onsetTempo = "unknown";
      owned.tempoOwned = false;
    }
  }
  for (const fid of Array.from(owned.findings)) {
    if (!(fid in parsed.concept_findings) || dismissed.has(`finding:${fid}`)) {
      delete state.conceptFindings[fid];
      owned.findings.delete(fid);
    }
  }
  for (const tid of Array.from(owned.tests)) {
    if (!(tid in parsed.concept_tests) || dismissed.has(`test:${tid}`)) {
      delete state.conceptTests[tid];
      delete state.numericInputs[tid];
      owned.tests.delete(tid);
    }
  }
  for (const vk of Array.from(owned.vitals)) {
    if (!(vk in parsed.bedside_vitals) || dismissed.has(`vital:${vk}`)) {
      delete state.bedsideVitals[vk];
      if (vk === "sbp_mmhg") delete state.bedsideVitals.dbp_mmhg;
      owned.vitals.delete(vk);
    }
  }
  for (const dk of Array.from(owned.demo)) {
    if (!(dk in parsed.demographics) || dismissed.has(`demographic:${dk}`)) {
      delete state.demographics[dk];
      owned.demo.delete(dk);
    }
  }
  for (const mk of Array.from(owned.modifiers)) {
    const dismissModKey = mk === "antineoplastic_therapy"
      ? `modifier:${mk}:${String(state.patientModifiers[mk] ?? "")}`
      : `modifier:${mk}`;
    if (!(mk in parsed.patient_modifiers) || dismissed.has(`modifier:${mk}`) || dismissed.has(dismissModKey)) {
      if (mk === "host_immune_status") state.patientModifiers.host_immune_status = "unknown";
      else delete state.patientModifiers[mk];
      owned.modifiers.delete(mk);
    }
  }
  const parsedDrugSet = new Set(parsed.baseline_drug_ids);
  for (const did of Array.from(owned.drugs)) {
    if (!parsedDrugSet.has(did) || dismissed.has(`drug:${did}`)) {
      state.baselineDrugIds.delete(did);
      owned.drugs.delete(did);
    }
  }
  const parsedExtMap = new Map((parsed.baseline_external_drugs ?? []).map((x) => [x.drug_id, x]));
  for (const edid of Array.from(owned.externalDrugs)) {
    if (!parsedExtMap.has(edid) || dismissed.has(`external_drug:${edid}`)) {
      state.baselineExternalDrugs.delete(edid);
      owned.externalDrugs.delete(edid);
    }
  }
  if (owned.tempoOwned && (!parsed.onset_tempo || dismissed.has(`tempo:${parsed.onset_tempo}`))) {
    state.onsetTempo = "unknown";
    owned.tempoOwned = false;
  }

  // 2. Apply newly extracted entities without clobbering manual overrides
  for (const [fid, val] of Object.entries(parsed.concept_findings)) {
    if (dismissed.has(`finding:${fid}`)) continue;
    if (!(fid in state.conceptFindings) || owned.findings.has(fid)) {
      state.conceptFindings[fid] = val;
      owned.findings.add(fid);
    }
  }
  for (const [tid, val] of Object.entries(parsed.concept_tests)) {
    if (dismissed.has(`test:${tid}`)) continue;
    if (!(tid in state.conceptTests) || owned.tests.has(tid)) {
      state.conceptTests[tid] = val;
      if (typeof val === "number") state.numericInputs[tid] = String(val);
      owned.tests.add(tid);
    }
  }
  for (const [vk, val] of Object.entries(parsed.bedside_vitals)) {
    if (dismissed.has(`vital:${vk}`) || (vk === "dbp_mmhg" && dismissed.has("vital:sbp_mmhg"))) continue;
    if (!(vk in state.bedsideVitals) || owned.vitals.has(vk)) {
      state.bedsideVitals[vk] = val;
      owned.vitals.add(vk);
    }
  }
  for (const [dk, val] of Object.entries(parsed.demographics)) {
    if (dismissed.has(`demographic:${dk}`)) continue;
    if (!(dk in state.demographics) || owned.demo.has(dk)) {
      state.demographics[dk] = val;
      if (dk === "weight_kg" && typeof val === "number" && val >= 20 && val <= 250) state.patientWeightKg = val;
      owned.demo.add(dk);
    }
  }
  for (const [mk, val] of Object.entries(parsed.patient_modifiers)) {
    if (dismissed.has(`modifier:${mk}`) || dismissed.has(`modifier:${mk}:${String(val)}`)) continue;
    const isUnset =
      mk === "host_immune_status"
        ? state.patientModifiers.host_immune_status === "unknown"
        : !(mk in state.patientModifiers) || state.patientModifiers[mk] === "unknown";
    if (isUnset || owned.modifiers.has(mk)) {
      state.patientModifiers[mk] = val;
      owned.modifiers.add(mk);
    }
  }
  for (const did of parsed.baseline_drug_ids) {
    if (dismissed.has(`drug:${did}`)) continue;
    if (!state.baselineDrugIds.has(did) || owned.drugs.has(did)) {
      state.baselineDrugIds.add(did);
      owned.drugs.add(did);
    }
  }
  for (const [edid, spec] of parsedExtMap.entries()) {
    if (dismissed.has(`external_drug:${edid}`)) continue;
    if (!state.baselineExternalDrugs.has(edid) || owned.externalDrugs.has(edid)) {
      state.baselineExternalDrugs.set(edid, spec);
      owned.externalDrugs.add(edid);
    }
  }
  if (parsed.onset_tempo && !dismissed.has(`tempo:${parsed.onset_tempo}`)) {
    if (state.onsetTempo === "unknown" || owned.tempoOwned) {
      state.onsetTempo = parsed.onset_tempo;
      owned.tempoOwned = true;
    }
  }

  state.narrativeMatches = parsed.matches.filter((mt) => {
    if (dismissed.has(`${mt.kind}:${mt.id}`)) return false;
    if (mt.kind === "finding" && !(mt.id in state.conceptFindings)) return false;
    if (mt.kind === "external_drug" && !state.baselineExternalDrugs.has(mt.id)) return false;
    return true;
  });
  state.narrativeGlossaryTerms = parsed.recorded_glossary_terms ?? [];
  state.narrativeHighlightSpans = (parsed.highlight_spans ?? []).filter((sp) => {
    if (sp.kind === "semiology_glossary") return true;
    if (dismissed.has(`${sp.kind}:${sp.id}`)) return false;
    if (sp.kind === "finding" && !sp.superseded_by_vital && !(sp.id in state.conceptFindings)) return false;
    if (sp.kind === "external_drug" && !state.baselineExternalDrugs.has(sp.id)) return false;
    return true;
  });

  // Layer 2: Confirmable Offline "Second Look" (strictly non-auto-applied — NEVER mutates H-CCLR!)
  state.secondLookSuggestions = scanNarrativeSecondLook(rawText, parsed, ENGINE_CUBE, {
    narrativeIndex: NARRATIVE_INDEX,
    dismissedIds: state.secondLookDismissed,
    maxSuggestions: 5,
  });
}

// Global reactive state (clean start — zero fabricated clinical data!)
const state = {
  tab: "explorer", // "explorer" | "library"
  ...createEmptyPatientState(),
  // Library state
  librarySearch: "",
  libraryChapter: "all",
  librarySpecialty: "all",
  libraryPriority: "all", // "all" | "P0_CRITICAL_ER" | "P1_CORE_HOSPITAL_APS"
  libraryPageLimit: 36,
  selectedDiseaseId: null,
  shardLoadError: null,
  diseaseSection: "overview",
  selectedScenarioIdx: 0,
  selectedLineIdx: 0,
  patientWeightKg: 70,
  lastDerivedCriteria: {},
};

function resetPatientSession() {
  const fresh = createEmptyPatientState();
  Object.assign(state, fresh);
  state.patientWeightKg = 70;
  state.lastDerivedCriteria = {};
}

function normalizeSearch(s) {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtPct(p) {
  return `${(Number(p) * 100).toFixed(1)}%`;
}

function fmtIntervalPct(iv) {
  return `${fmtPct(iv.low)}–${fmtPct(iv.high)}`;
}

function fmtIntervalLr(iv) {
  if (!iv) return "—";
  return `${Number(iv.low).toFixed(2)}–${Number(iv.high).toFixed(2)}`;
}

function fmtClu(v) {
  const num = Number(v);
  return `${num >= 0 ? "+" : ""}${num.toFixed(2)} CLU`;
}

function formatGuidelineHref(urlOrDoi) {
  const raw = String(urlOrDoi ?? "").trim();
  if (!raw) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("10.")) return `https://doi.org/${raw}`;
  return null;
}

function buildBaselineOrder(drugId) {
  const cat = PASCAL_RX_DRUG_CATALOG[drugId];
  if (!cat) return null;
  const meta = BASELINE_ORDER_META[drugId] ?? {
    infusion_mode: "bolus",
    therapy_status: "chronic",
    days_on_therapy: 30,
    indication: "Medicación basal del paciente",
    indication_criticality: 55,
    relapse_daily_hazard: 0.02,
  };
  return {
    drug_id: drugId,
    daily_dose_mg: cat.daily_dose_mg,
    route: cat.route,
    infusion_mode: meta.infusion_mode,
    therapy_status: meta.therapy_status,
    days_on_therapy: meta.days_on_therapy,
    loading_dose_given: false,
    indication: meta.indication,
    indication_criticality: meta.indication_criticality,
    relapse_daily_hazard: meta.relapse_daily_hazard,
  };
}

function encodeBase64UrlJson(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function buildConcomitantDeepLink(disease, pkg) {
  const effWeight = state.demographics.weight_kg ?? state.patientWeightKg;
  const payload = {
    contract_version: pkg.pascal_rx_contract_version,
    source: "pascal-dx",
    disease_id: disease.id,
    icd11_code: disease.taxonomy.icd11.code,
    scenario_id: pkg.scenario_id,
    line_id: pkg.line_id,
    patient_state: {
      setting: state.setting,
      weight_kg: effWeight,
      age_years: state.demographics.age_years ?? null,
      sex: state.demographics.sex ?? "unknown",
      allergies: Array.from(state.allergies),
      modifiers: state.patientModifiers,
      external_baseline_drugs: Array.from(state.baselineExternalDrugs.values()),
    },
    orders: pkg.combined_regimen_orders,
  };
  return `${CONCOMITANT_PASCAL_BASE_URL}#pascal_dx_orders=${encodeBase64UrlJson(payload)}`;
}

function switchTab(nextTab) {
  state.tab = nextTab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === nextTab);
  });
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openDiseaseSheet(diseaseId, section = "overview") {
  state.selectedDiseaseId = diseaseId;
  state.diseaseSection = section;
  state.shardLoadError = null;
  const d = SHARD_STORE.getDiseaseImmediate(diseaseId);
  const schemes = d?.treatment_schemes ?? [];
  const matchingIdx = schemes.findIndex((s) => (s.care_settings ?? []).includes(state.setting));
  state.selectedScenarioIdx = matchingIdx >= 0 ? matchingIdx : 0;
  state.selectedLineIdx = 0;
  if (state.demographics.weight_kg && state.demographics.weight_kg >= 20) {
    state.patientWeightKg = state.demographics.weight_kg;
  }
  // Hydrate full ICD-11 chapter prose + guidelines/citations shard lazily (offline-safe)
  SHARD_STORE.getFullDisease(diseaseId)
    .then((hydrated) => {
      syncRegistriesFromShardStore();
      if (hydrated && state.tab === "library" && state.selectedDiseaseId === diseaseId) {
        if (!d?.evolution && hydrated.evolution) {
          render();
        }
      }
    })
    .catch(() => {
      if (state.tab === "library" && state.selectedDiseaseId === diseaseId) {
        state.shardLoadError = "No se pudo cargar el capítulo CIE-11 completo sin conexión. Conectate una vez para guardarlo en caché local.";
        render();
      }
    });
  switchTab("library");
}

function isConceptInChiefComplaint(concept, ccObj) {
  if (!ccObj || !ccObj.focus_disease_ids || ccObj.focus_disease_ids.length === 0) return false;
  const focusSet = new Set(ccObj.focus_disease_ids);
  return Object.keys(concept.disease_targets).some((did) => focusSet.has(did));
}

function matchesConceptQuery(c, normQ) {
  if (!normQ) return true;
  const hay = normalizeSearch(`${c.label_es} ${c.concept_id} ${(c.synonyms_es ?? []).join(" ")}`);
  return hay.includes(normQ);
}

function resolveMatchedStratumId(c, val) {
  if (val === undefined || val === null || val === "not_done") return null;
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && typeof val.t0 === "number" && c.result_mode === "dynamic_delta") {
    const t0 = val.t0;
    const t1 = typeof val.t1 === "number" ? val.t1 : null;
    const absDelta = t1 !== null ? Math.abs(t1 - t0) : null;
    if (t0 < 5.0 || (t1 !== null && t0 < 12.0 && absDelta < 3.0)) return "rule_out_0h1h";
    if (t0 >= 52.0 || (t1 !== null && absDelta >= 5.0)) return "rule_in_0h1h";
    return "observe_zone";
  }
  if (typeof val === "number" && c.strata && c.strata.length > 0) {
    if (c.concept_id === "nt_probnp" && (state.setting === "outpatient" || state.demographics.age_years != null)) {
      const ruleOut = state.setting === "outpatient" ? 125.0 : 300.0;
      const age = state.demographics.age_years;
      const ageCut = age != null ? (age < 50 ? 450.0 : age > 75 ? 1800.0 : 900.0) : 900.0;
      if (val < ruleOut) return "lt_300";
      if (val < ageCut) return "300_to_age_cutoff";
      if (val < 5000.0) return "age_cutoff_to_5000";
      return "gt_5000";
    }
    if (c.concept_id === "ddimer_age_adjusted") {
      const age = state.demographics.age_years;
      const effCut = age != null && age >= 50 ? Math.max(500.0, age * 10.0) : 500.0;
      if (val < effCut) return "below_age_cutoff";
      if (val >= 2000.0) return "ge_2000";
      return "above_age_cutoff";
    }
    for (let i = 0; i < c.strata.length; i++) {
      const st = c.strata[i];
      const inLo = st.numeric_min === null || st.numeric_min === undefined || val >= st.numeric_min;
      const inHi =
        st.numeric_max === null ||
        st.numeric_max === undefined ||
        val < st.numeric_max ||
        (i === c.strata.length - 1 && val <= st.numeric_max);
      if (inLo && inHi) return st.stratum_id;
    }
    const lastMin = c.strata[c.strata.length - 1].numeric_min ?? 0;
    return val >= lastMin ? c.strata[c.strata.length - 1].stratum_id : c.strata[0].stratum_id;
  }
  return null;
}

function collectDiseaseGuidelines(disease) {
  const map = new Map();
  const touch = (gid, phase) => {
    if (!gid) return;
    if (!map.has(gid)) {
      map.set(gid, {
        guideline_id: gid,
        entry: GMAP[gid] ?? null,
        phases: { tests: 0, criteria: 0, treatment: 0, guardrails: 0, provenance: false },
      });
    }
    const row = map.get(gid);
    if (phase === "provenance") row.phases.provenance = true;
    else row.phases[phase] += 1;
  };
  for (const t of disease.hypothesis_validation_tests ?? []) {
    for (const g of t.guideline_refs ?? []) touch(g, "tests");
  }
  for (const c of disease.diagnostic_criteria ?? []) {
    if (c.source_guideline_ref) touch(c.source_guideline_ref, "criteria");
  }
  for (const sc of disease.treatment_schemes ?? []) {
    for (const ln of sc.lines ?? []) {
      for (const gr of ln.guideline_recommendations ?? []) touch(gr.guideline_id, "treatment");
    }
  }
  for (const dg of disease.drug_disease_guardrails ?? []) {
    if (dg.guideline_ref) touch(dg.guideline_ref, "guardrails");
  }
  for (const pr of disease.provenance ?? []) {
    if (GMAP[pr.id]) touch(pr.id, "provenance");
  }
  return Array.from(map.values()).sort((a, b) => {
    const ya = a.entry?.year ?? 0;
    const yb = b.entry?.year ?? 0;
    if (yb !== ya) return yb - ya;
    return a.guideline_id.localeCompare(b.guideline_id);
  });
}

function renderGuidelinePill(gid, extraText = "") {
  const g = GMAP[gid];
  const label = g ? `${g.organization} ${g.year}` : gid;
  const href = g ? formatGuidelineHref(g.url_or_doi) : null;
  const content = `${esc(label)}${extraText ? ` · ${esc(extraText)}` : ""}`;
  if (href) {
    return `<a class="pill pill-blue" style="text-decoration:none;" href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(g.title)}">${content} ↗</a>`;
  }
  return `<span class="pill pill-blue">${content}</span>`;
}

function renderFindingRow(c, isFocus, derivedVitalsMap = {}) {
  const manualVal = state.conceptFindings[c.concept_id];
  const derivedVal = derivedVitalsMap[c.concept_id];
  const val = manualVal ?? derivedVal ?? "unknown";
  const isFromVital = manualVal === undefined && derivedVal !== undefined;
  const isSet = val === "present" || val === "absent";
  const targetsCount = Object.keys(c.disease_targets).length;
  const techLabel = EXAM_TECHNIQUE_LABELS[c.exam_technique];
  const lrHint =
    c.lr_pos && c.lr_neg
      ? `<div class="small muted mono" style="margin-top:2px;">LR+ ${fmtIntervalLr(c.lr_pos)} · LR− ${fmtIntervalLr(c.lr_neg)}</div>`
      : `<div class="small muted" style="margin-top:2px;">Concepto transversal (${targetsCount} diagnósticos)</div>`;

  return `
    <div class="concept-item ${isSet ? "has-value" : ""}">
      <div class="concept-header">
        <div class="concept-name">
          ${esc(c.label_es)}
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;">
            ${c.is_red_flag ? `<span class="pill pill-red">Bandera roja</span>` : ""}
            ${isFocus ? `<span class="pill pill-teal">Motivo actual</span>` : ""}
            ${techLabel && c.semiology_layer === "objective_physical_exam" ? `<span class="pill pill-slate">${esc(techLabel)}</span>` : ""}
            ${isFromVital ? `<span class="pill pill-teal">auto desde Vitales</span>` : ""}
            ${targetsCount > 1 ? `<span class="pill pill-blue">${targetsCount} dx</span>` : ""}
          </div>
          ${lrHint}
        </div>
        <div class="tri-toggle">
          <button class="tri-btn ${val === "present" ? "on-pos" : ""}" data-finding="${esc(c.concept_id)}" data-val="present">Sí</button>
          <button class="tri-btn ${val === "absent" ? "on-neg" : ""}" data-finding="${esc(c.concept_id)}" data-val="absent">No</button>
          <button class="tri-btn ${val === "unknown" ? "on-unk" : ""}" data-finding="${esc(c.concept_id)}" data-val="unknown">—</button>
        </div>
      </div>
    </div>
  `;
}

function renderTestControlBlock(c) {
  const val = state.conceptTests[c.concept_id];
  const isSet = val !== undefined && val !== null && val !== "not_done";
  if (c.result_mode === "binary") {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
        <span class="small muted mono">${c.lr_pos ? `LR+ ${fmtIntervalLr(c.lr_pos)} · LR− ${fmtIntervalLr(c.lr_neg)}` : ""}</span>
        <div class="tri-toggle">
          <button class="tri-btn ${val === "positive" ? "on-pos" : ""}" data-test="${esc(c.concept_id)}" data-val="positive">Positivo</button>
          <button class="tri-btn ${val === "negative" ? "on-neg" : ""}" data-test="${esc(c.concept_id)}" data-val="negative">Negativo</button>
          <button class="tri-btn ${!isSet ? "on-unk" : ""}" data-test="${esc(c.concept_id)}" data-val="not_done">—</button>
        </div>
      </div>
    `;
  }

  const rawNum = state.numericInputs[c.concept_id] ?? (typeof val === "number" ? String(val) : "");
  const matchedStratum = resolveMatchedStratumId(c, val);
  const ageNote =
    c.concept_id === "nt_probnp"
      ? `<span class="small muted">Corte descarte: ${state.setting === "outpatient" ? "<125" : "<300"} · Corte edad: ${
          state.demographics.age_years != null
            ? state.demographics.age_years < 50
              ? "450 (<50a)"
              : state.demographics.age_years > 75
                ? "1800 (>75a)"
                : "900 (50–75a)"
            : "900 (sin edad)"
        }</span>`
      : c.concept_id === "ddimer_age_adjusted"
        ? `<span class="small muted">Corte ajustado por edad (ADJUST-PE): ${
            state.demographics.age_years != null && state.demographics.age_years >= 50
              ? `<${Math.round(Math.max(500, state.demographics.age_years * 10))} ng/mL (${state.demographics.age_years}a × 10)`
              : "<500 ng/mL (<=50a o sin edad)"
          }</span>`
        : "";

  if (c.result_mode === "dynamic_delta") {
    const t0Val = typeof val === "object" && val !== null && val.t0 != null ? String(val.t0) : "";
    const t1Val = typeof val === "object" && val !== null && val.t1 != null ? String(val.t1) : "";
    return `
      <div style="margin-top:7px;display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <input type="number" inputmode="decimal" step="any" class="num-input" style="max-width:105px;padding:7px 9px;font-size:0.84rem;" placeholder="t0 (ng/L)" value="${esc(t0Val)}" data-delta-t0="${esc(c.concept_id)}" />
          <input type="number" inputmode="decimal" step="any" class="num-input" style="max-width:105px;padding:7px 9px;font-size:0.84rem;" placeholder="t1 1h (ng/L)" value="${esc(t1Val)}" data-delta-t1="${esc(c.concept_id)}" />
          <button class="btn btn-sm btn-primary" data-apply-delta-test="${esc(c.concept_id)}">Aplicar 0h/1h</button>
          <span class="pill pill-blue">Delta 0h/1h</span>
          ${isSet ? `<button class="btn btn-sm" data-test="${esc(c.concept_id)}" data-val="not_done">Limpiar</button>` : ""}
        </div>
        <div class="stratum-row">
          ${c.strata
            .map(
              (st) =>
                `<button class="stratum-btn ${matchedStratum === st.stratum_id ? "active" : ""}" data-test="${esc(c.concept_id)}" data-val="${esc(st.stratum_id)}">${esc(st.label)}</button>`,
            )
            .join("")}
        </div>
      </div>
    `;
  }

  return `
    <div style="margin-top:7px;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        <input
          type="number"
          inputmode="decimal"
          step="any"
          class="num-input"
          style="max-width:138px;padding:7px 9px;font-size:0.84rem;"
          placeholder="Valor numérico..."
          value="${esc(rawNum)}"
          data-num-test="${esc(c.concept_id)}"
        />
        <button class="btn btn-sm btn-primary" data-apply-num-test="${esc(c.concept_id)}">Aplicar</button>
        <span class="pill pill-blue">SSLR</span>
        ${isSet ? `<button class="btn btn-sm" data-test="${esc(c.concept_id)}" data-val="not_done">Limpiar</button>` : ""}
      </div>
      ${ageNote}
      <div class="stratum-row">
        ${c.strata
          .map(
            (st) =>
              `<button class="stratum-btn ${matchedStratum === st.stratum_id ? "active" : ""}" data-test="${esc(c.concept_id)}" data-val="${esc(st.stratum_id)}">${esc(st.label)}</button>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderCredalBar(hyp) {
  const b = hyp.pascal_badge;
  const lo = Math.max(0, Math.min(100, b.probability_interval_pct.low));
  const hi = Math.max(lo, Math.min(100, b.probability_interval_pct.high));
  const width = Math.max(1.5, hi - lo);
  const cuts = b.threshold_markers_pct;
  const tTest = cuts.test;
  const tEmp = cuts.emp;
  const tConf = cuts.conf;

  const markers = [
    `<span class="cut-marker" style="left:${tTest}%;background:#0F766E;" title="Corte T_test (${tTest}%)"></span>`,
    tEmp !== null
      ? `<span class="cut-marker" style="left:${tEmp}%;background:#DC2626;" title="Corte T_emp (${tEmp}%)"></span>`
      : "",
    `<span class="cut-marker" style="left:${tConf}%;background:#1D4ED8;" title="Corte T_conf (${tConf}%)"></span>`,
  ].join("");

  return `
    <div class="credal-wrap">
      <div class="credal-labels">
        <span>Posterior credal: <strong>${lo.toFixed(1)}% – ${hi.toFixed(1)}%</strong></span>
        <span>EVPI: ${hyp.evpi_clu.toFixed(2)} CLU</span>
      </div>
      <div class="credal-track">
        <div class="credal-interval" style="left:${lo}%;width:${width}%;background:${b.color_hex};"></div>
        ${markers}
      </div>
      <div class="cut-legend">
        <span><strong style="color:#0F766E;">|</strong> T<sub>test</sub>: ${tTest.toFixed(1)}%</span>
        ${tEmp !== null ? `<span><strong style="color:#DC2626;">|</strong> T<sub>emp</sub>: ${tEmp.toFixed(1)}%</span>` : `<span class="muted">T<sub>emp</sub>: inactivo</span>`}
        <span><strong style="color:#1D4ED8;">|</strong> T<sub>conf</sub>: ${tConf.toFixed(1)}%</span>
      </div>
    </div>
  `;
}

function renderHypothesisCard(hyp, idx, isCompact = false, poolRes = null) {
  const b = hyp.pascal_badge;
  const ebl = hyp.evidence_by_layer;
  const dObj = ENGINE_CUBE.diseases[hyp.disease_id];
  const fLayerById = new Map(
    (dObj?.signs_and_symptoms ?? []).map((f) => [
      f.id,
      f.kind === "symptom" ? "Subjetiva" : f.kind === "vital_sign" ? "Vitales" : "Ex. Físico",
    ]),
  );
  const evNameById = new Map();
  for (const f of dObj?.signs_and_symptoms ?? []) evNameById.set(f.id, f.name);
  for (const t of dObj?.hypothesis_validation_tests ?? []) evNameById.set(t.id, t.name);

  const defItemById = new Map();
  for (const crit of dObj?.diagnostic_criteria ?? []) {
    for (const it of crit.items ?? []) {
      defItemById.set(it.id, {
        label: it.label,
        criteriaName: crit.name,
        guidelineRef: crit.source_guideline_ref ?? null,
      });
    }
  }

  const urgentTag = b.is_urgent_confirmed ? `<span class="pill pill-red">URGENTE · ACTUAR YA</span>` : "";
  const rfTag =
    b.active_red_flags.length > 0 ? `<span class="pill pill-red">Bandera roja (${b.active_red_flags.length})</span>` : "";
  const defTag =
    b.missing_definitional_items.length > 0
      ? `<span class="pill pill-amber">Faltan ${b.missing_definitional_items.length} criterio(s) definitorio(s)</span>`
      : "";

  const hasTests = ebl.diagnostic_test > 0;
  const trajectoryHtml = `
    <div class="trajectory-bar">
      <div class="traj-node">
        <span class="muted" style="font-size:0.67rem;font-weight:700;">1. PRE-TEST (Terreno)</span>
        <strong class="mono">${fmtIntervalPct(hyp.pretest_probability)}</strong>
      </div>
      <span class="traj-arrow">→</span>
      <div class="traj-node ${!hasTests ? "highlight" : ""}">
        <span class="muted" style="font-size:0.67rem;font-weight:700;">2. SOLO SEMIOLOGÍA</span>
        <strong class="mono">${fmtIntervalPct(hyp.after_semiology_probability)}</strong>
        <span class="muted" style="font-size:0.66rem;">ΔlogBF ${hyp.semiology_log_bayes_factor >= 0 ? "+" : ""}${hyp.semiology_log_bayes_factor.toFixed(2)}</span>
      </div>
      ${
        hasTests
          ? `<span class="traj-arrow">→</span>
             <div class="traj-node highlight">
               <span style="font-size:0.67rem;font-weight:700;color:#0f766e;">3. + TESTS (${ebl.diagnostic_test})</span>
               <strong class="mono">${fmtIntervalPct(hyp.posterior_probability)}</strong>
               <span class="muted" style="font-size:0.66rem;">ΔlogBF total ${hyp.log_bayes_factor >= 0 ? "+" : ""}${hyp.log_bayes_factor.toFixed(2)}</span>
             </div>`
          : ""
      }
    </div>
  `;

  // Live Criteria Summaries (CURB-65, EORTC, Universal HFrEF, DSM-5-TR, ILAE)
  const critBadgesHtml = (hyp.criteria_summaries ?? [])
    .map((cs) => {
      const scoreTxt = cs.score_interval
        ? ` [${cs.score_interval.low}–${cs.score_interval.high}]`
        : cs.matched_classifications.length > 0
          ? `: ${cs.matched_classifications[0]}`
          : ` (${cs.missing_item_ids.length} pend.)`;
      const pCls = cs.status === "DETERMINATE" ? "pill-teal" : cs.status === "INDETERMINATE_MISSING_ITEMS" ? "pill-amber" : "pill-slate";
      return `<span class="pill ${pCls}" title="${esc(cs.criteria_name)}">${esc(cs.criteria_name.split("(")[0].trim())}${esc(scoreTxt)}</span>`;
    })
    .join("");

  // Live PASCAL-Rx Coupling Banner (baseline drugs / allergies affecting CLU cuts!)
  const rxC = hyp.rx_coupling;
  const rxBannerHtml =
    rxC && rxC.alerts && rxC.alerts.length > 0
      ? `<div class="alert-box ${rxC.all_1l_blocked ? "alert-stat" : "alert-coexist"}" style="margin:8px 0;padding:8px 10px;">
          <div style="font-weight:800;font-size:0.79rem;">
            💊 Acoplamiento Concomitant Pascal (${rxC.alerts.length} alerta(s)${rxC.harm_delta_full_clu > 0 ? ` · Δdaño +${rxC.harm_delta_full_clu.toFixed(1)} CLU → eleva T_conf` : ""})
          </div>
          <ul style="margin:4px 0 0 16px;padding:0;font-size:0.77rem;">
            ${rxC.alerts
              .slice(0, 3)
              .map(
                (a) =>
                  `<li><strong>${esc(a.severity)}</strong>${
                    a.resolution_tier === "atc_class_fallback"
                      ? ` <span class="pill pill-amber" style="font-size:0.68rem;">Tier-2 Clase ATC</span>`
                      : ""
                  }: ${esc(a.message)}</li>`,
              )
              .join("")}
          </ul>
          ${
            rxC.safe_alternative_line_label_es
              ? `<div class="small" style="margin-top:4px;color:#0f766e;font-weight:700;">✓ Alternativa segura en ficha: ${esc(rxC.safe_alternative_line_label_es)}</div>`
              : ""
          }
        </div>`
      : "";

  const layerChips = `
    <div class="chip-row" style="margin-bottom:6px;">
      ${ebl.antecedents_overrides > 0 ? `<span class="pill pill-teal">Antec/Override: ${ebl.antecedents_overrides}</span>` : ""}
      ${ebl.subjective_anamnesis > 0 ? `<span class="pill pill-blue">Subjetiva: ${ebl.subjective_anamnesis}</span>` : ""}
      ${ebl.objective_vitals > 0 ? `<span class="pill pill-amber">Vitales: ${ebl.objective_vitals}</span>` : ""}
      ${ebl.objective_physical_exam > 0 ? `<span class="pill pill-amber">Ex. Físico: ${ebl.objective_physical_exam}</span>` : ""}
      ${ebl.diagnostic_test > 0 ? `<span class="pill pill-teal">Tests: ${ebl.diagnostic_test}</span>` : ""}
      ${critBadgesHtml}
    </div>
  `;

  const resolveEvidenceDisplay = (evId, evSourceKind, evState) => {
    if (evId.startsWith("hpi_temporal_course:")) {
      return {
        layerTxt: "ALICIA",
        displayName: `Curso temporal (${evId.split(":")[1] ?? evState ?? ""})`,
        isCoarse: false,
      };
    }
    if (evId.startsWith("coarse_symptom:")) {
      const cid = evId.slice("coarse_symptom:".length);
      const cat = CATALOG_BY_ID.get(cid);
      const layerTxt =
        cat?.semiology_layer === "objective_vitals"
          ? "Vitales"
          : cat?.semiology_layer === "objective_physical_exam"
            ? "Ex. Físico"
            : "Subjetiva";
      return {
        layerTxt,
        displayName: cat?.label_es ?? cid.replace(/^concept_/, "").replace(/_/g, " "),
        isCoarse: true,
      };
    }
    const layerTxt = evSourceKind === "test" ? "Test" : fLayerById.get(evId) ?? "Signo";
    return {
      layerTxt,
      displayName: evNameById.get(evId) ?? CATALOG_BY_ID.get(evId)?.label_es ?? evId,
      isCoarse: false,
    };
  };

  const evidenceRows = hyp.applied_evidence
    .map((ev) => {
      const disp = resolveEvidenceDisplay(ev.id, ev.source_kind, ev.state);
      const stateLabel =
        ev.state === "present"
          ? "Presente"
          : ev.state === "absent"
            ? "Ausente"
            : ev.state === "positive"
              ? "Positivo"
              : ev.state === "negative"
                ? "Negativo"
                : ev.state;
      const coarseTag = disp.isCoarse
        ? ` <span class="pill pill-amber" style="font-size:0.65rem;vertical-align:middle;">Síntoma basal</span>`
        : "";
      return `
      <tr>
        <td><span class="pill pill-slate">${esc(disp.layerTxt)}</span></td>
        <td><strong>${esc(disp.displayName)}</strong>${coarseTag} <span class="small muted">(${esc(stateLabel)})</span></td>
        <td>${esc(ev.independence_group)}</td>
        <td class="mono">${fmtIntervalLr(ev.lr_used)}</td>
        <td class="mono">${ev.weight_euler.toFixed(2)}</td>
      </tr>`;
    })
    .join("");

  const subsumedNote =
    hyp.subsumed_evidence.length > 0
      ? `<p class="small muted" style="margin:6px 0 0;">Subsumidos sin doble conteo: ${hyp.subsumed_evidence
          .map(
            (s) =>
              `<strong>${esc(resolveEvidenceDisplay(s.id, "finding", "").displayName)}</strong> ← <strong>${esc(resolveEvidenceDisplay(s.subsumed_by, "finding", "").displayName)}</strong>`,
          )
          .join(", ")}</p>`
      : "";

  const overrideNote =
    hyp.applied_spectrum_overrides.length > 0
      ? `<p class="small" style="margin:6px 0 0;color:#0f766e;"><strong>Overrides por antecedentes / fiabilidad:</strong> ${hyp.applied_spectrum_overrides
          .map((o) => `<code>${esc(o)}</code>`)
          .join(", ")}</p>`
      : "";

  // Clear clinical roadmap: "Qué se requiere para elevar la sospecha o confirmar"
  let requirementsPanelHtml = "";
  if (!isCompact && hyp.decision !== "RULED_OUT_EXCLUDE") {
    const pMidPct = Number((hyp.posterior_mid * 100).toFixed(1));
    const tConfPct = b.threshold_markers_pct.conf;
    const tEmpPct = b.threshold_markers_pct.emp;
    const gapToConf = Math.max(0, Number((tConfPct - pMidPct).toFixed(1)));
    const hasMissingDef = b.missing_definitional_items.length > 0;

    // 1. Distance to confirmation / empiric cut in plain Spanish
    let gapSummaryHtml = "";
    if (hyp.decision === "RULED_IN_TREAT") {
      gapSummaryHtml = `Diagnóstico confirmado (<strong>${pMidPct.toFixed(1)}%</strong> &ge; corte <strong>${tConfPct.toFixed(1)}%</strong>). Revisá batería basal de seguridad y pasá a esquemas terapéuticos.`;
    } else if (hasMissingDef && pMidPct >= tConfPct) {
      gapSummaryHtml = `La probabilidad actual (<strong>${pMidPct.toFixed(1)}%</strong>) <strong>ya supera</strong> el corte de confirmación (<strong>&ge; ${tConfPct.toFixed(1)}%</strong>), pero el motor exige validar el criterio definitorio obligatorio antes de confirmar.`;
    } else if (hyp.decision === "EMPIRIC_TREAT_AND_TEST") {
      if (tEmpPct !== null && pMidPct < tEmpPct) {
        gapSummaryHtml = `Intervalo de sospecha <strong>${fmtIntervalPct(hyp.posterior_probability)}</strong> (punto medio <strong>${pMidPct.toFixed(1)}%</strong>; la cota superior supera el corte empírico <strong>&ge; ${tEmpPct.toFixed(1)}%</strong> por asimetría de Pascal): iniciar conducta empírica hoy y completar el estudio confirmatorio (meta <strong>&ge; ${tConfPct.toFixed(1)}%</strong>${hasMissingDef ? " + criterio definitorio" : ""}).`;
      } else {
        gapSummaryHtml = `Sospecha actual <strong>${pMidPct.toFixed(1)}%</strong> supera el corte empírico (${tEmpPct !== null ? `&ge; ${tEmpPct.toFixed(1)}%` : "activo"}): iniciar conducta empírica hoy y completar el estudio confirmatorio (meta <strong>&ge; ${tConfPct.toFixed(1)}%</strong>${hasMissingDef ? " + criterio definitorio" : ""}).`;
      }
    } else {
      const empChunk = tEmpPct !== null && pMidPct < tEmpPct ? ` · corte empírico: <strong>&ge; ${tEmpPct.toFixed(1)}%</strong>` : "";
      gapSummaryHtml = `Sospecha actual <strong>${pMidPct.toFixed(1)}%</strong> · meta de confirmación: <strong>&ge; ${tConfPct.toFixed(1)}%</strong>${gapToConf > 0 ? ` (faltan <strong>+${gapToConf.toFixed(1)} pts</strong>)` : ""}${empChunk}.`;
    }

    // 2. Missing definitional criteria (full clinical Spanish labels + 1-tap confirm buttons)
    const defItemsHtml = hasMissingDef
      ? `<div class="req-block">
          <div class="req-block-title">1. Criterio(s) definitorio(s) obligatorio(s) (${esc(defItemById.get(b.missing_definitional_items[0])?.criteriaName ?? "Criterio guía")})</div>
          ${b.missing_definitional_items
            .map((itemId) => {
              const info = defItemById.get(itemId);
              const labelEs = info?.label ?? itemId;
              return `
                <div class="req-item-row">
                  <div class="req-item-text">
                    <strong>${esc(labelEs)}</strong>
                  </div>
                  <div class="req-item-actions">
                    <button class="btn btn-sm btn-primary" data-def-disease="${esc(hyp.disease_id)}" data-def-item="${esc(itemId)}" data-def-val="true">✓ Sí, cumple</button>
                    <button class="btn btn-sm" data-def-disease="${esc(hyp.disease_id)}" data-def-item="${esc(itemId)}" data-def-val="false">✗ No cumple</button>
                  </div>
                </div>`;
            })
            .join("")}
        </div>`
      : "";

    // 3. Highest-impact diagnostic test(s) or battery for THIS disease
    const testSpecById = new Map((dObj?.hypothesis_validation_tests ?? []).map((t) => [t.id, t]));
    const appliedIds = new Set(hyp.applied_evidence.map((e) => e.id));
    const subsumedIds = new Set(hyp.subsumed_evidence.map((e) => e.id));
    let recTestsForDisease = (poolRes?.recommended_pool_tests ?? [])
      .filter((t) => (t.diseases_informed ?? []).includes(hyp.disease_id))
      .slice(0, 2);

    // Fallback: if VoI list didn't include undone confirmatory tests (e.g., awaiting definitional gate), surface top undone diagnostic test directly
    if (recTestsForDisease.length === 0 && hyp.decision !== "RULED_IN_TREAT") {
      const undone = (dObj?.hypothesis_validation_tests ?? [])
        .filter((t) => t.role !== "baseline_before_rx" && !appliedIds.has(t.id) && !subsumedIds.has(t.id))
        .sort((a, z) => (z.is_gold_standard ? 1 : 0) - (a.is_gold_standard ? 1 : 0))
        .slice(0, 2);
      recTestsForDisease = undone.map((t) => ({
        concept_id: t.id,
        label_es: t.name,
        joint_enbs_clu: 0,
        is_modality_bundle: false,
        turnaround_hours: t.turnaround_hours,
        _nativeTestId: t.id,
      }));
    }

    const recTestsHtml =
      hyp.decision !== "RULED_IN_TREAT" && recTestsForDisease.length > 0
        ? `<div class="req-block">
            <div class="req-block-title">${hasMissingDef ? "2." : "1."} Examen o batería diagnóstica que más eleva / confirma la sospecha</div>
            ${recTestsForDisease
              .map((rt) => {
                const catEntry = CATALOG_BY_ID.get(rt.concept_id);
                const nativeTid = rt._nativeTestId ?? catEntry?.disease_targets?.[hyp.disease_id] ?? rt.concept_id;
                const tSpec = testSpecById.get(nativeTid);
                const jumpCid = rt.is_modality_bundle
                  ? Object.values(BUNDLE_BY_ID.get(rt.concept_id)?.disease_targets ?? {})[0] ?? rt.concept_id
                  : rt.concept_id;
                const purpose = tSpec?.hypothesis_purpose
                  ? `<div class="small muted" style="margin-top:2px;">${esc(tSpec.hypothesis_purpose)}</div>`
                  : "";
                const badges = [
                  tSpec?.is_gold_standard ? `<span class="pill pill-blue">Estándar de oro</span>` : "",
                  rt.is_modality_bundle ? `<span class="pill pill-teal">Batería compartida</span>` : "",
                  tSpec?.turnaround_hours != null ? `<span class="pill pill-slate">~${tSpec.turnaround_hours} h</span>` : "",
                  rt.joint_enbs_clu > 0 ? `<span class="pill pill-teal">Impacto +${rt.joint_enbs_clu.toFixed(1)}</span>` : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return `
                  <div class="req-item-row">
                    <div class="req-item-text">
                      <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:2px;">
                        <strong>${esc(rt.label_es)}</strong> ${badges}
                      </div>
                      ${purpose}
                    </div>
                    <div class="req-item-actions">
                      <button class="btn btn-sm btn-primary" data-jump-test="${esc(jumpCid)}">Registrar resultado →</button>
                    </div>
                  </div>`;
              })
              .join("")}
          </div>`
        : "";

    // 4. Highest-impact pending semiology findings (anamnesis / exam / vitals) with 1-tap buttons
    const recFindingsForDisease =
      hyp.decision !== "RULED_IN_TREAT"
        ? (poolRes?.recommended_pool_findings ?? [])
            .filter((f) => (f.diseases_informed ?? []).includes(hyp.disease_id))
            .slice(0, 2)
        : [];
    const recFindingsHtml =
      recFindingsForDisease.length > 0
        ? `<div class="req-block">
            <div class="req-block-title">${(hasMissingDef ? 1 : 0) + (recTestsForDisease.length > 0 ? 1 : 0) + 1}. Semiología pendiente que más aporta (responder aquí)</div>
            ${recFindingsForDisease
              .map((rf) => {
                const layerName =
                  rf.semiology_layer === "subjective_anamnesis"
                    ? "Anamnesis"
                    : rf.semiology_layer === "objective_vitals"
                      ? "Vitales"
                      : "Ex. Físico";
                return `
                  <div class="req-item-row">
                    <div class="req-item-text">
                      <span class="pill pill-slate" style="margin-right:4px;">${esc(layerName)}</span>
                      <strong>${esc(rf.label_es)}</strong>
                    </div>
                    <div class="req-item-actions">
                      <button class="btn btn-sm" data-finding="${esc(rf.concept_id)}" data-val="present">+ Sí</button>
                      <button class="btn btn-sm" data-finding="${esc(rf.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>`;
              })
              .join("")}
          </div>`
        : "";

    // 5. Baseline safety / STAT battery (feeds Concomitant Pascal)
    const baselineLabs = (dObj?.hypothesis_validation_tests ?? []).filter((t) => t.role === "baseline_before_rx");
    const baselineHtml =
      baselineLabs.length > 0
        ? `<div class="req-block req-block-baseline">
            <div class="req-block-title">🧪 Batería basal de seguridad antes de tratar (Concomitant Pascal)</div>
            ${baselineLabs
              .map((bl) => `<div class="small"><strong>${esc(bl.name)}</strong>${bl.hypothesis_purpose ? ` — ${esc(bl.hypothesis_purpose)}` : ""}</div>`)
              .join("")}
          </div>`
        : "";

    if (defItemsHtml || recTestsHtml || recFindingsHtml || baselineHtml) {
      requirementsPanelHtml = `
        <div class="req-panel ${hyp.decision === "RULED_IN_TREAT" ? "req-panel-confirmed" : ""}">
          <div class="req-panel-head">
            <span>${hyp.decision === "RULED_IN_TREAT" ? "✓ Requisitos cumplidos · Batería de seguridad" : "🎯 Qué se requiere para elevar la sospecha o confirmar"}</span>
          </div>
          <div class="req-gap-note">${gapSummaryHtml}</div>
          ${defItemsHtml}
          ${recTestsHtml}
          ${recFindingsHtml}
          ${baselineHtml}
        </div>`;
    }
  }

  return `
    <article class="hyp-card" style="border-color:${b.color_hex}44;">
      <div class="hyp-top">
        <div>${renderPascalMascotSvg(b.bandana_color, isCompact ? 46 : 58, b.is_urgent_confirmed)}</div>
        <div class="hyp-head-info">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:3px;">
            ${idx !== null ? `<span class="pill pill-slate">#${idx + 1}</span>` : ""}
            <span class="pill pill-teal mono">${esc(hyp.icd11_code)}</span>
            ${urgentTag}
            ${rfTag}
            ${defTag}
          </div>
          <h3 class="hyp-name">${esc(hyp.name_es)}</h3>
          <div class="hyp-badge-title" style="color:${b.color_hex};">${esc(b.title_es)} · <span style="font-weight:600;color:var(--text-muted);">${esc(b.subtitle_es)}</span></div>
        </div>
      </div>

      <div class="hyp-summary" style="background:${b.bg_tint_hex};border:1px solid ${b.color_hex}33;">
        ${esc(b.action_summary_es)}
      </div>

      ${layerChips}
      ${trajectoryHtml}
      ${rxBannerHtml}
      ${requirementsPanelHtml}
      ${renderCredalBar(hyp)}

      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
        <button class="btn btn-sm btn-primary" data-open-disease="${esc(hyp.disease_id)}" data-open-section="overview">Abrir Ficha Clínica</button>
        <button class="btn btn-sm" data-open-disease="${esc(hyp.disease_id)}" data-open-section="treatment">Tratamientos → Concomitant</button>
        <button class="btn btn-sm" data-open-disease="${esc(hyp.disease_id)}" data-open-section="criteria">Criterios</button>
        <button class="btn btn-sm" data-open-disease="${esc(hyp.disease_id)}" data-open-section="guidelines">Guías</button>
      </div>

      ${
        hyp.applied_evidence.length > 0 || hyp.applied_spectrum_overrides.length > 0
          ? `<details>
              <summary>Trazabilidad matemática H-CCLR por capa (${hyp.applied_evidence.length} evidencia(s) · ${esc(hyp.reason_code)})</summary>
              ${
                hyp.applied_evidence.length > 0
                  ? `<div style="overflow-x:auto;margin-top:8px;">
                      <table class="data-table">
                        <thead><tr><th>Capa</th><th>Dato</th><th>Eje</th><th>LR</th><th>Euler</th></tr></thead>
                        <tbody>${evidenceRows}</tbody>
                      </table>
                    </div>`
                  : ""
              }
              ${subsumedNote}
              ${overrideNote}
            </details>`
          : ""
      }
    </article>
  `;
}

function renderTriGateRow(title, subtitle, diseaseId, itemId, invertMeaning = false) {
  const raw = state.perDiseaseCriteria[diseaseId]?.[itemId] ?? "unknown";
  // When invertMeaning is true (e.g. "Antecedente maníaco/bipolar" -> maps to no_prior_mania_or_organic="false")
  const uiState = invertMeaning
    ? raw === "false"
      ? "yes"
      : raw === "true"
        ? "no"
        : "unk"
    : raw === "true"
      ? "yes"
      : raw === "false"
        ? "no"
        : "unk";
  const yesVal = invertMeaning ? "false" : "true";
  const noVal = invertMeaning ? "true" : "false";
  return `
    <div class="concept-item ${uiState !== "unk" ? "has-value" : ""}" style="padding:8px 10px;">
      <div class="concept-header">
        <div>
          <div class="concept-name">${esc(title)}</div>
          <div class="small muted">${esc(subtitle)}</div>
        </div>
        <div class="tri-toggle">
          <button class="tri-btn ${uiState === "yes" ? "on-pos" : ""}" data-def-disease="${esc(diseaseId)}" data-def-item="${esc(itemId)}" data-def-val="${yesVal}">Sí</button>
          <button class="tri-btn ${uiState === "no" ? "on-neg" : ""}" data-def-disease="${esc(diseaseId)}" data-def-item="${esc(itemId)}" data-def-val="${noVal}">No</button>
          <button class="tri-btn ${uiState === "unk" ? "on-unk" : ""}" data-def-disease="${esc(diseaseId)}" data-def-item="${esc(itemId)}" data-def-val="unknown">—</button>
        </div>
      </div>
    </div>`;
}

function renderExplorerStepPanel(res) {
  const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === state.chiefComplaintId) ?? null;
  const normQ = normalizeSearch(state.conceptSearch.trim());
  const vs = res.vitals_summary;
  const derivedVitals = vs.derived_concept_findings ?? {};

  // Step 1: Antecedents + Demographics + ALICIA Tempo + Baseline Meds/Allergies + Setting + Chief Complaint
  if (state.explorerStep === "antecedents") {
    const demo = state.demographics;
    const allDrugEntries = Object.entries(PASCAL_RX_DRUG_CATALOG).sort((a, b) => a[1].name_es.localeCompare(b[1].name_es));
    const otherDrugEntries = allDrugEntries.filter(([id]) => !QUICK_BASELINE_DRUG_IDS.includes(id));

    return `
      <div>
        <p class="section-label">1A · Contexto asistencial (Pre-test y tasa de deterioro λ)</p>
        <div class="chip-row" style="margin-bottom:14px;">
          ${Object.entries(SETTING_LABELS)
            .map(([k, lbl]) => `<button class="chip ${state.setting === k ? "active" : ""}" data-setting="${k}">${esc(lbl)}</button>`)
            .join("")}
        </div>

        <p class="section-label">1B · Motivo de consulta (enfoca semiología sin visión de túnel)</p>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;">
          ${CHIEF_COMPLAINTS.map(
            (cc) => `
            <button class="cc-card ${state.chiefComplaintId === cc.complaint_id ? "active" : ""}" data-cc="${esc(cc.complaint_id)}">
              <div style="font-weight:800;font-size:0.85rem;color:var(--text);">${esc(cc.label_es)}</div>
              <div class="small muted" style="margin-top:2px;">${esc(cc.subtitle_es)}</div>
            </button>`,
          ).join("")}
        </div>

        <p class="section-label">1C · Demografía, Curso Temporal (ALICIA) y Fiabilidad</p>
        <div class="vitals-grid" style="margin-bottom:8px;">
          <div class="vital-field">
            <label for="inp-age">Edad (años)</label>
            <input id="inp-age" type="number" inputmode="decimal" min="0" max="120" placeholder="Ej. 68" value="${demo.age_years ?? ""}" data-demo-field="age_years" />
          </div>
          <div class="vital-field">
            <label for="sel-sex">Sexo</label>
            <select id="sel-sex" data-demo-field="sex">
              <option value="unknown" ${(demo.sex ?? "unknown") === "unknown" ? "selected" : ""}>—</option>
              <option value="female" ${demo.sex === "female" ? "selected" : ""}>Femenino</option>
              <option value="male" ${demo.sex === "male" ? "selected" : ""}>Masculino</option>
              <option value="other" ${demo.sex === "other" ? "selected" : ""}>Otro</option>
            </select>
          </div>
          <div class="vital-field">
            <label for="inp-wt">Peso (kg)</label>
            <input id="inp-wt" type="number" inputmode="decimal" min="15" max="280" placeholder="Ej. 74" value="${demo.weight_kg ?? ""}" data-demo-field="weight_kg" />
          </div>
          <div class="vital-field">
            <label for="inp-ht">Talla (cm)</label>
            <input id="inp-ht" type="number" inputmode="decimal" min="80" max="240" placeholder="Ej. 170" value="${demo.height_cm ?? ""}" data-demo-field="height_cm" />
          </div>
          <div class="vital-field" style="grid-column:span 2;">
            <label for="sel-informant">Fiabilidad del informante (MI-9)</label>
            <select id="sel-informant">
              <option value="reliable" ${state.informantReliability === "reliable" ? "selected" : ""}>Confiable (anamnesis plena)</option>
              <option value="limited_altered_sensorium" ${state.informantReliability === "limited_altered_sensorium" ? "selected" : ""}>Limitada / sensorio alterado (atenúa LR− subjetivo)</option>
            </select>
          </div>
        </div>
        ${
          vs.bmi !== null
            ? `<div class="small" style="margin-bottom:8px;color:#0f766e;"><strong>IMC calculado:</strong> ${vs.bmi.toFixed(1)} kg/m² ${vs.bmi >= 30 ? "(≥30 · activa override obesidad en NT-proBNP)" : ""}</div>`
            : ""
        }

        <div style="margin-bottom:12px;">
          <div class="small" style="font-weight:700;margin-bottom:5px;">Curso temporal de los síntomas (ALICIA):</div>
          <div class="chip-row">
            <button class="chip ${state.onsetTempo === "unknown" ? "active" : ""}" data-onset-tempo="unknown">— Sin especificar</button>
            ${ONSET_TEMPOS.map(
              (t) => `<button class="chip ${state.onsetTempo === t.tempo_id ? "active" : ""}" data-onset-tempo="${esc(t.tempo_id)}" title="${esc(t.hint_es)}">${esc(t.label_es)}</button>`,
            ).join("")}
          </div>
        </div>

        <p class="section-label">1D · Medicación Habitual (PASCAL-Rx) y Alergias (acoplados a cortes CLU)</p>
        <div class="chip-row" style="margin-bottom:8px;">
          ${QUICK_BASELINE_DRUG_IDS.map((id) => {
            const info = PASCAL_RX_DRUG_CATALOG[id];
            return `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${esc(id)}">${state.baselineDrugIds.has(id) ? "✓ " : ""}${esc(info.name_es)}</button>`;
          }).join("")}
        </div>
        <details style="margin-bottom:10px;">
          <summary>Más medicamentos habituales del catálogo PASCAL-Rx (${otherDrugEntries.length} más · ${state.baselineDrugIds.size} activos)</summary>
          <div class="chip-row" style="margin-top:8px;">
            ${otherDrugEntries
              .map(
                ([id, info]) =>
                  `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${esc(id)}">${state.baselineDrugIds.has(id) ? "✓ " : ""}${esc(info.name_es)}</button>`,
              )
              .join("")}
          </div>
        </details>

        <div style="margin-bottom:14px;">
          <div class="small" style="font-weight:700;margin-bottom:5px;">Alergias medicamentosas documentadas:</div>
          <div class="chip-row">
            ${Object.entries(ALLERGY_ATC_PREFIX_MAP)
              .map(
                ([aid, info]) =>
                  `<button class="chip ${state.allergies.has(aid) ? "active" : ""}" data-allergy="${esc(aid)}">${state.allergies.has(aid) ? "⚠ " : ""}${esc(info.label_es.replace("Alergia a ", "").replace("Antecedente de ", ""))}</button>`,
              )
              .join("")}
          </div>
        </div>

        <p class="section-label">1E · Antecedentes y Terreno (Tri-estado No-Imputación)</p>
        <div style="margin-bottom:10px;">
          <label class="small" style="display:block;font-weight:700;margin-bottom:4px;">Estado inmunitario del huésped:</label>
          <select id="sel-immune" class="select-input" style="font-size:0.84rem;padding:8px 10px;">
            <option value="unknown" ${state.patientModifiers.host_immune_status === "unknown" ? "selected" : ""}>No documentado / Desconocido (sin supuesto)</option>
            <option value="immunocompetent" ${state.patientModifiers.host_immune_status === "immunocompetent" ? "selected" : ""}>Inmunocompetente (pre-test API &lt;0.5%)</option>
            <option value="severe_neutropenia_hsct" ${state.patientModifiers.host_immune_status === "severe_neutropenia_hsct" ? "selected" : ""}>Neutropenia prolongada / HSCT (habilita factor huésped EORTC)</option>
            <option value="non_neutropenic_ic" ${state.patientModifiers.host_immune_status === "non_neutropenic_ic" ? "selected" : ""}>Inmunocomprometido no neutropénico (ajusta GM sérico)</option>
            <option value="icu_viral_ards" ${state.patientModifiers.host_immune_status === "icu_viral_ards" ? "selected" : ""}>UCI / SDRA viral (IAPA / CAPA)</option>
          </select>
        </div>

        <div style="margin-bottom:10px;">
          <label class="small" style="display:block;font-weight:700;margin-bottom:4px;">Terapia antineoplásica activa (terreno oncológico):</label>
          <select id="sel-onco-therapy" class="select-input" style="font-size:0.84rem;padding:8px 10px;">
            ${Object.entries(ANTINEOPLASTIC_THERAPY_LABELS)
              .map(([k, lbl]) => {
                const cur = state.patientModifiers.antineoplastic_therapy ?? "unknown";
                return `<option value="${esc(k)}" ${cur === k ? "selected" : ""}>${esc(lbl)}</option>`;
              })
              .join("")}
          </select>
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;">
          ${ANTECEDENT_FLAGS.map((af) => {
            const rawV = state.patientModifiers[af.key];
            const st = rawV === true ? "yes" : rawV === false ? "no" : "unk";
            return `
            <div class="concept-item ${st !== "unk" ? "has-value" : ""}" style="padding:8px 10px;">
              <div class="concept-header">
                <div>
                  <div class="concept-name">${esc(af.label)}</div>
                  <div class="small muted">${esc(af.statEffect)}</div>
                </div>
                <div class="tri-toggle">
                  <button class="tri-btn ${st === "yes" ? "on-pos" : ""}" data-mod-tri="${esc(af.key)}" data-mod-val="true">Sí</button>
                  <button class="tri-btn ${st === "no" ? "on-neg" : ""}" data-mod-tri="${esc(af.key)}" data-mod-val="false">No</button>
                  <button class="tri-btn ${st === "unk" ? "on-unk" : ""}" data-mod-tri="${esc(af.key)}" data-mod-val="unknown">—</button>
                </div>
              </div>
            </div>`;
          }).join("")}
        </div>

        <p class="section-label">1F · Antecedentes Definitorios / Excluyentes (Capa 0 · Tri-estado)</p>
        <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
          ${renderTriGateRow("Antecedente de episodio maníaco / bipolar", "Sí excluye determinísticamente TDM unipolar (DSM-5-TR).", "major_depressive_disorder", "no_prior_mania_or_organic", true)}
          ${renderTriGateRow("Síntomas depresivos ≥2 semanas con deterioro funcional", "Requisito temporal DSM-5-TR para confirmar episodio depresivo mayor.", "major_depressive_disorder", "duration_2w_and_impairment", false)}
          ${renderTriGateRow("Factor de huésped EORTC/MSGERC confirmado", "Habilita confirmación diagnóstica de API.", "invasive_pulmonary_aspergillosis", "host_factor_present", false)}
          ${renderTriGateRow("Ecocardiograma documentado con FEVI ≤40%", "Cumple criterio definitorio para confirmar IC-FEr.", "heart_failure_reduced_ef", "lvef_le_40", false)}
        </div>

        <button class="btn btn-primary" style="width:100%;" data-explorer-step="subjective">Continuar → 2. Exploración Subjetiva (Anamnesis)</button>
      </div>
    `;
  }

  // Step 2: Subjective Anamnesis (Symptoms)
  if (state.explorerStep === "subjective") {
    const topSubj = res.recommended_pool_subjective.slice(0, 2);
    const symptoms = CATALOG.filter(
      (c) =>
        c.semiology_layer === "subjective_anamnesis" &&
        c.care_settings.includes(state.setting) &&
        matchesConceptQuery(c, normQ),
    ).sort((a, b) => {
      const fa = isConceptInChiefComplaint(a, activeCc) ? 0 : 1;
      const fb = isConceptInChiefComplaint(b, activeCc) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.concept_id.localeCompare(b.concept_id);
    });

    return `
      <div>
        ${
          topSubj.length > 0
            ? `<div class="voi-focus-banner">
                <p class="section-label" style="color:#0f766e;margin-bottom:6px;">Próxima pregunta de anamnesis con mayor ENBS (CLU)</p>
                ${topSubj
                  .map(
                    (f) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:170px;">
                      <div style="font-size:0.83rem;font-weight:700;">${esc(f.label_es)}</div>
                      <span class="voi-enbs">${fmtClu(f.joint_enbs_clu)} · ${f.diseases_informed.map((d) => esc(ENGINE_CUBE.diseases[d]?.taxonomy.icd11.code ?? d)).join(", ")}</span>
                    </div>
                    <div class="tri-toggle">
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="present">+ Sí</button>
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>`
            : ""
        }

        <input id="explorer-search" class="search-input" style="margin-bottom:10px;" type="search" placeholder="Filtrar síntomas (ej. ahogo, puntada, tristeza, flema)..." value="${esc(state.conceptSearch)}" />

        <div class="concept-list">
          ${symptoms.map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc), derivedVitals)).join("") || `<p class="small muted">Sin síntomas para este filtro.</p>`}
        </div>

        <button class="btn btn-primary" style="width:100%;margin-top:12px;" data-explorer-step="objective">Continuar → 3. Exploración Objetiva (ABCDE, Vitales y Ex. Físico)</button>
      </div>
    `;
  }

  // Step 3: Objective Examination (3A ABCDE + 3B Continuous Vitals & Telemetry + 3C Physical Exam by Systems)
  if (state.explorerStep === "objective") {
    const topObj = res.recommended_pool_objective.slice(0, 2);
    const sortByFocus = (a, b) => {
      const fa = isConceptInChiefComplaint(a, activeCc) ? 0 : 1;
      const fb = isConceptInChiefComplaint(b, activeCc) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.concept_id.localeCompare(b.concept_id);
    };

    const vitalsList = CATALOG.filter(
      (c) =>
        c.semiology_layer === "objective_vitals" &&
        c.care_settings.includes(state.setting) &&
        matchesConceptQuery(c, normQ),
    ).sort(sortByFocus);

    const physicalList = CATALOG.filter(
      (c) =>
        c.semiology_layer === "objective_physical_exam" &&
        c.care_settings.includes(state.setting) &&
        matchesConceptQuery(c, normQ),
    ).sort(sortByFocus);

    const physicalBySystem = new Map();
    for (const c of physicalList) {
      const sys = c.exam_system || "abcde_general";
      if (!physicalBySystem.has(sys)) physicalBySystem.set(sys, []);
      physicalBySystem.get(sys).push(c);
    }

    const bv = state.bedsideVitals;
    const ab = state.abcdeFlags;

    const telemetryChips = [];
    if (vs.abcde_critical) telemetryChips.push(`<span class="pill pill-red">🚨 ABCDE CRÍTICO (${vs.abcde_triggered_axes.join("/")})</span>`);
    if (vs.map_mmhg !== null) telemetryChips.push(`<span class="pill ${vs.map_mmhg < 65 ? "pill-red" : "pill-teal"} mono">PAM ${vs.map_mmhg.toFixed(0)} mmHg</span>`);
    if (vs.shock_index !== null) telemetryChips.push(`<span class="pill ${vs.shock_index >= 1.0 ? "pill-red" : vs.shock_index >= 0.9 ? "pill-amber" : "pill-slate"} mono">IS ${vs.shock_index.toFixed(2)}</span>`);
    if (vs.pulse_pressure_pct !== null) telemetryChips.push(`<span class="pill ${vs.pulse_pressure_pct < 25 ? "pill-amber" : "pill-slate"} mono">PP ${vs.pulse_pressure_pct.toFixed(0)}%</span>`);
    if (vs.sf_ratio !== null) telemetryChips.push(`<span class="pill ${vs.sf_ratio < 315 ? "pill-red" : vs.sf_ratio < 438 ? "pill-amber" : "pill-teal"} mono">S/F ${vs.sf_ratio.toFixed(0)}</span>`);
    if (vs.qsofa_interval) telemetryChips.push(`<span class="pill ${vs.qsofa_interval.low >= 2 ? "pill-red" : "pill-blue"} mono">qSOFA [${vs.qsofa_interval.low}–${vs.qsofa_interval.high}]</span>`);
    if (vs.news2_interval) telemetryChips.push(`<span class="pill ${vs.news2_interval.low >= 7 ? "pill-red" : vs.news2_interval.low >= 5 ? "pill-amber" : "pill-slate"} mono">NEWS2 [${vs.news2_interval.low}–${vs.news2_interval.high}] (${vs.news2_interval.entered_params}/7)</span>`);

    return `
      <div>
        <p class="section-label">3A · Encuesta Primaria ABCDE (eleva tasa aguda de demora)</p>
        <div class="abcde-grid">
          <button class="abcde-btn ${ab.airway_compromised ? "active" : ""}" data-abcde="airway_compromised">A · Vía aérea comprometida</button>
          <button class="abcde-btn ${ab.breathing_distress ? "active" : ""}" data-abcde="breathing_distress">B · Distrés respiratorio</button>
          <button class="abcde-btn ${ab.circulation_shock_or_hypoperfusion ? "active" : ""}" data-abcde="circulation_shock_or_hypoperfusion">C · Shock / hipoperfusión</button>
          <button class="abcde-btn ${ab.disability_acute_altered_mental ? "active" : ""}" data-abcde="disability_acute_altered_mental">D · Sensorio agudo alterado</button>
        </div>

        <p class="section-label">3B · Signos Vitales Continuos (sin zona gris falsa ni conflicto térmico)</p>
        <div class="vitals-grid">
          <div class="vital-field">
            <label for="v-temp">T° (°C)</label>
            <input id="v-temp" type="number" inputmode="decimal" step="0.1" placeholder="36.8" value="${bv.temp_c ?? ""}" data-vital-num="temp_c" />
          </div>
          <div class="vital-field">
            <label for="v-hr">FC (lpm)</label>
            <input id="v-hr" type="number" inputmode="decimal" step="1" placeholder="88" value="${bv.hr_bpm ?? ""}" data-vital-num="hr_bpm" />
          </div>
          <div class="vital-field">
            <label for="v-rr">FR (rpm)</label>
            <input id="v-rr" type="number" inputmode="decimal" step="1" placeholder="18" value="${bv.rr_bpm ?? ""}" data-vital-num="rr_bpm" />
          </div>
          <div class="vital-field">
            <label for="v-sbp">PAS (mmHg)</label>
            <input id="v-sbp" type="number" inputmode="decimal" step="1" placeholder="120" value="${bv.sbp_mmhg ?? ""}" data-vital-num="sbp_mmhg" />
          </div>
          <div class="vital-field">
            <label for="v-dbp">PAD (mmHg)</label>
            <input id="v-dbp" type="number" inputmode="decimal" step="1" placeholder="75" value="${bv.dbp_mmhg ?? ""}" data-vital-num="dbp_mmhg" />
          </div>
          <div class="vital-field">
            <label for="v-spo2">SpO2 (%)</label>
            <input id="v-spo2" type="number" inputmode="decimal" step="1" placeholder="97" value="${bv.spo2_pct ?? ""}" data-vital-num="spo2_pct" />
          </div>
          <div class="vital-field">
            <label for="v-fio2">FiO2 (%)</label>
            <input id="v-fio2" type="number" inputmode="decimal" step="1" placeholder="21" value="${bv.fio2_pct ?? ""}" data-vital-num="fio2_pct" />
          </div>
          <div class="vital-field">
            <label for="v-gcs">GCS (3–15)</label>
            <input id="v-gcs" type="number" inputmode="numeric" min="3" max="15" step="1" placeholder="15" value="${bv.gcs_total ?? ""}" data-vital-num="gcs_total" />
          </div>
          <div class="vital-field">
            <label for="v-glu">Glucemia (mg/dL)</label>
            <input id="v-glu" type="number" inputmode="decimal" step="1" placeholder="105" value="${bv.capillary_glucose_mg_dl ?? ""}" data-vital-num="capillary_glucose_mg_dl" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;">
          <button class="chip ${bv.on_supplemental_o2 ? "active" : ""}" id="btn-toggle-o2">${bv.on_supplemental_o2 ? "✓ Con O2 suplementario" : "+ O2 suplementario"}</button>
          <span class="small muted">AVPU:</span>
          ${["A", "V", "P", "U"]
            .map((lvl) => `<button class="chip ${bv.avpu === lvl ? "active" : ""}" data-vital-avpu="${lvl}">${lvl}</button>`)
            .join("")}
        </div>

        ${
          telemetryChips.length > 0
            ? `<div class="telemetry-strip ${vs.abcde_critical ? "critical" : ""}">${telemetryChips.join("")}</div>`
            : ""
        }

        ${
          topObj.length > 0
            ? `<div class="voi-focus-banner">
                <p class="section-label" style="color:#0f766e;margin-bottom:6px;">Próximo signo objetivo a buscar (Máximo ENBS en CLU)</p>
                ${topObj
                  .map(
                    (f) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:170px;">
                      <div style="font-size:0.83rem;font-weight:700;">${esc(f.label_es)}</div>
                      <span class="voi-enbs">${fmtClu(f.joint_enbs_clu)} · ${esc(EXAM_SYSTEM_LABELS[f.exam_system] ?? LAYER_LABELS[f.semiology_layer])}</span>
                    </div>
                    <div class="tri-toggle">
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="present">+ Sí</button>
                      <button class="tri-btn" data-finding="${esc(f.concept_id)}" data-val="absent">− No</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>`
            : ""
        }

        <input id="explorer-search" class="search-input" style="margin-bottom:10px;" type="search" placeholder="Filtrar signos (ej. rales, pvy, r3, tobillos, convulsion)..." value="${esc(state.conceptSearch)}" />

        <div class="concept-list">
          ${EXAM_SYSTEM_ORDER.filter((sys) => (physicalBySystem.get(sys)?.length ?? 0) > 0)
            .map(
              (sys) => `
            <p class="section-label" style="margin:6px 0 3px;">${esc(EXAM_SYSTEM_LABELS[sys])} (${physicalBySystem.get(sys).length})</p>
            ${physicalBySystem.get(sys).map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc), derivedVitals)).join("")}
          `,
            )
            .join("")}

          <details style="margin-top:6px;">
            <summary>Signos vitales dicotómicos rápidos / override manual (${vitalsList.length})</summary>
            <div style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">
              ${vitalsList.map((c) => renderFindingRow(c, isConceptInChiefComplaint(c, activeCc), derivedVitals)).join("")}
            </div>
          </details>
        </div>

        <button class="btn btn-primary" style="width:100%;margin-top:12px;" data-explorer-step="tests">Continuar → 4. Tests Desplegados por Estadística (ENBS)</button>
      </div>
    `;
  }

  // Step 4: Statistically Deployed Tests (ENBS-Driven Progressive Disclosure + Bundle Deduplication!)
  const enteredTests = CATALOG.filter(
    (c) =>
      c.kind === "test" &&
      c.care_settings.includes(state.setting) &&
      state.conceptTests[c.concept_id] !== undefined &&
      state.conceptTests[c.concept_id] !== "not_done",
  );

  const bundleCoveredTestIds = new Set();
  for (const rec of res.recommended_pool_tests) {
    if (rec.is_bundle) {
      const b = BUNDLE_BY_ID.get(rec.concept_id);
      if (b) {
        for (const tid of Object.values(b.disease_targets)) bundleCoveredTestIds.add(tid);
      }
    }
  }

  const recommendedIds = new Set();
  let visibleRank = 0;
  const deployedCardsHtml = res.recommended_pool_tests
    .map((rec) => {
      if (rec.is_bundle) {
        visibleRank += 1;
        const bundle = BUNDLE_BY_ID.get(rec.concept_id);
        const subControls = bundle
          ? Object.entries(bundle.disease_targets)
              .map(([did, tid]) => {
                const subC = CATALOG_BY_ID.get(tid);
                if (!subC) return "";
                recommendedIds.add(tid);
                return `
                  <div style="border-top:1px solid var(--border);padding-top:7px;margin-top:7px;">
                    <div class="small" style="font-weight:700;">${esc(subC.label_es)} <span class="pill pill-slate mono">${esc(ENGINE_CUBE.diseases[did]?.taxonomy.icd11.code ?? did)}</span></div>
                    ${renderTestControlBlock(subC)}
                  </div>`;
              })
              .join("")
          : "";

        return `
          <div class="enbs-test-card bundle-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;flex-wrap:wrap;">
              <div>
                <span class="pill pill-blue">#${visibleRank} · Estudio Conjunto</span>
                <span class="pill pill-teal">${fmtClu(rec.joint_enbs_clu)}</span>
                <span class="pill pill-slate">${rec.turnaround_hours} h</span>
              </div>
            </div>
            <div style="font-weight:800;font-size:0.9rem;margin-top:6px;">${esc(rec.label_es)}</div>
            <div class="small muted">Informa simultáneamente: ${rec.diseases_informed.map((d) => esc(ENGINE_CUBE.diseases[d]?.name_es ?? d)).join(" + ")} (una sola carga procedural).</div>
            ${subControls}
          </div>
        `;
      }

      // UX-10: Skip standalone sub-tests already rendered inside an active modality bundle!
      if (bundleCoveredTestIds.has(rec.concept_id)) {
        recommendedIds.add(rec.concept_id);
        return "";
      }

      const c = CATALOG_BY_ID.get(rec.concept_id);
      if (!c) return "";
      visibleRank += 1;
      recommendedIds.add(c.concept_id);
      const isTop = visibleRank === 1 && rec.is_actionable;
      return `
        <div class="enbs-test-card ${isTop ? "top-rec" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <div class="chip-row">
              <span class="pill ${rec.is_actionable ? "pill-teal" : "pill-slate"}">#${visibleRank} · ${fmtClu(rec.joint_enbs_clu)}</span>
              <span class="pill pill-slate">${rec.turnaround_hours} h · ${esc(rec.invasiveness)}</span>
            </div>
            <span class="small mono muted">${rec.diseases_informed.map((d) => esc(ENGINE_CUBE.diseases[d]?.taxonomy.icd11.code ?? d)).join(", ")}</span>
          </div>
          <div style="font-weight:800;font-size:0.87rem;margin-top:6px;">${esc(c.label_es)}</div>
          <div class="small muted">EVSI: ${rec.joint_evsi_clu.toFixed(2)} CLU · Carga/demora: ${rec.shared_burden_clu.toFixed(2)} CLU ${rec.is_actionable ? "· Accionable" : "· Baja ganancia actual"}</div>
          ${renderTestControlBlock(c)}
        </div>
      `;
    })
    .join("");

  const otherTests = CATALOG.filter(
    (c) =>
      c.kind === "test" &&
      c.care_settings.includes(state.setting) &&
      !recommendedIds.has(c.concept_id) &&
      state.conceptTests[c.concept_id] === undefined,
  );

  return `
    <div>
      ${
        enteredTests.length > 0
          ? `<div style="margin-bottom:12px;">
              <p class="section-label" style="color:#0f766e;">Tests cargados en este paciente (${enteredTests.length})</p>
              ${enteredTests
                .map(
                  (c) => `
                <div class="concept-item has-value" style="margin-bottom:7px;">
                  <div class="concept-name">${esc(c.label_es)}</div>
                  ${renderTestControlBlock(c)}
                </div>`,
                )
                .join("")}
            </div>`
          : ""
      }

      <p class="section-label">Tests desplegados según tu semiología actual (ordenados por ENBS Bellman 1–2 pasos)</p>
      <div class="concept-list">
        ${deployedCardsHtml || `<p class="small muted">No hay estudios pendientes con ganancia informativa para las hipótesis activas.</p>`}
      </div>

      ${
        otherTests.length > 0
          ? `<details style="margin-top:10px;">
              <summary>Otros estudios disponibles en ${esc(SETTING_LABELS[state.setting])} (${otherTests.length})</summary>
              <div style="margin-top:8px;display:flex;flex-direction:column;gap:8px;">
                ${otherTests
                  .map(
                    (c) => `
                  <div class="concept-item">
                    <div class="concept-name">${esc(c.label_es)}</div>
                    ${renderTestControlBlock(c)}
                  </div>`,
                  )
                  .join("")}
              </div>
            </details>`
          : ""
      }
    </div>
  `;
}

function isMobileIntelliSenseMode() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(max-width: 919px), (hover: none) and (pointer: coarse)").matches;
}

function getAlreadyEnteredIdSet() {
  const s = new Set();
  for (const k of Object.keys(state.conceptFindings)) s.add(k);
  for (const k of Object.keys(state.conceptTests)) s.add(k);
  for (const k of Object.keys(state.bedsideVitals)) s.add(k);
  for (const k of Object.keys(state.patientModifiers)) {
    if (k === "host_immune_status") {
      if (state.patientModifiers[k] && state.patientModifiers[k] !== "unknown") {
        s.add(`${k}:${state.patientModifiers[k]}`);
      }
    } else {
      s.add(k);
    }
  }
  for (const d of state.baselineDrugIds) s.add(d);
  return s;
}

function buildIntelliSenseContext(forceProactive = false, overrides = {}) {
  const res = intellisense.lastPoolRes;
  const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === state.chiefComplaintId);
  return {
    setting: state.setting,
    activeDiseaseIds: res ? res.active_hypotheses.slice(0, 12).map((h) => h.disease_id) : [],
    chiefComplaintDiseaseIds: activeCc?.focus_disease_ids ?? [],
    recommendedFindings: res ? res.recommended_pool_findings.slice(0, 14) : [],
    recommendedTests: res ? res.recommended_pool_tests.slice(0, 10) : [],
    alreadyEnteredIds: getAlreadyEnteredIdSet(),
    maxResults: isMobileIntelliSenseMode() ? 6 : 8,
    includeZeroQueryProactive: Boolean(forceProactive),
    includeSpecificCatalog: intellisense.scopeMode === "all_catalog",
    allowedCategories: intellisense.scopeMode === "symptoms_signs" ? PURE_SEMIOLOGY_CATEGORIES : undefined,
    minQueryLength: 3,
    narrativeIndex: NARRATIVE_INDEX,
    compiledIndex: COMPILED_INDEX,
    ...overrides,
  };
}

function highlightQueryInLabel(label, query) {
  const cleanLabel = String(label ?? "");
  const normQ = normalizeSearch(query).trim();
  if (!normQ) return esc(cleanLabel);
  const tokens = normQ.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) return esc(cleanLabel);

  const normLbl = normalizeSearch(cleanLabel);
  const hitMask = new Uint8Array(cleanLabel.length);
  for (const tk of tokens) {
    let pos = 0;
    while ((pos = normLbl.indexOf(tk, pos)) !== -1) {
      const end = Math.min(cleanLabel.length, pos + tk.length);
      for (let i = pos; i < end; i++) hitMask[i] = 1;
      pos = pos + tk.length;
    }
  }
  let html = "";
  let inMark = false;
  for (let i = 0; i < cleanLabel.length; i++) {
    const bit = hitMask[i] === 1;
    if (bit && !inMark) {
      html += "<mark>";
      inMark = true;
    } else if (!bit && inMark) {
      html += "</mark>";
      inMark = false;
    }
    html += esc(cleanLabel[i]);
  }
  if (inMark) html += "</mark>";
  return html;
}

function suggestionKindMeta(s) {
  const cat = s.category;
  if (cat && SEMIOLOGY_CATEGORY_LABELS_ES[cat]) {
    const clsMap = {
      symptom: "is-kind-subj",
      physical_sign: "is-kind-obj",
      syndrome: "is-kind-syn",
      diagnostic_test: "is-kind-test",
      vital_sign: "is-kind-vital",
      antecedent: "is-kind-mod",
      drug: "is-kind-drug",
    };
    return { cls: clsMap[cat] ?? "is-kind-subj", label: SEMIOLOGY_CATEGORY_LABELS_ES[cat] };
  }
  if (s.kind === "vital") return { cls: "is-kind-vital", label: "Vital" };
  if (s.kind === "test") return { cls: "is-kind-test", label: "Examen" };
  if (s.kind === "drug") return { cls: "is-kind-drug", label: "Fármaco" };
  if (s.kind === "modifier") return { cls: "is-kind-mod", label: "Antec." };
  if (s.semiology_layer === "objective_physical_exam" || s.semiology_layer === "objective_exam") {
    return { cls: "is-kind-obj", label: "Signo" };
  }
  if (s.semiology_layer === "objective_vitals") return { cls: "is-kind-vital", label: "Vital" };
  return { cls: "is-kind-subj", label: "Síntoma" };
}

function formatSuggestionInsertPreview(s, effectiveNeg) {
  if (s.insert_template_es) {
    const off = typeof s.cursor_offset === "number" ? s.cursor_offset : s.insert_template_es.length;
    return `${s.insert_template_es.slice(0, off)}|${s.insert_template_es.slice(off)}`;
  }
  const base = (effectiveNeg && s.negatable !== false && s.insert_negated_es) ? s.insert_negated_es : s.insert_text_es;
  const clean = String(base ?? s.label_es ?? "").trim();
  if (effectiveNeg && s.negatable !== false && (s.kind === "finding" || s.kind === "semiology")) {
    return `sin ${clean}`;
  }
  return clean;
}

/**
 * Shared VS Code-style Semiological Quick-Doc card.
 * Used both inside the Desktop Split Doc Pane (#is-doc-pane) and the Post-Insertion Inspector (#narrative-term-inspector).
 */
function renderSemiologyDocCard(s, effectiveNeg = false, opts = {}) {
  if (!s) {
    return `<div class="is-doc-empty">Seleccioná o pasá el cursor sobre un término para ver su explicación semiológica.</div>`;
  }
  const km = suggestionKindMeta(s);
  const docFallback = (!s.brief_def_es && s.id) ? lookupSemiologyDoc(s.kind, s.id) : null;
  const defText = s.brief_def_es ?? docFallback?.brief_def_es ?? null;
  const cueText = s.exam_cue_es ?? docFallback?.exam_cue_es ?? null;
  const rfNote = s.red_flag_note_es ?? docFallback?.red_flag_note_es ?? null;
  const specialty = s.specialty ?? docFallback?.specialty ?? s.domain ?? null;
  const engineLinked = s.engine_linked !== undefined ? s.engine_linked : (s.kind !== "semiology");
  const insertPreview = formatSuggestionInsertPreview(s, effectiveNeg);

  return `
    <div class="is-doc-card">
      <div class="is-doc-top">
        <div class="is-doc-badges">
          <span class="is-kind-pill ${km.cls}">${esc(km.label)}</span>
          ${
            engineLinked
              ? `<span class="is-doc-link-badge linked" title="Al insertarlo actualiza automáticamente las probabilidades H-CCLR">⚡ Motor Dx</span>`
              : `<span class="is-doc-link-badge glossary" title="Referencia semiológica de glosario (no fuerza diagnóstico automáticamente)">📖 Glosario</span>`
          }
          ${specialty ? `<span class="is-doc-spec">${esc(String(specialty).replace(/_/g, " "))}</span>` : ""}
        </div>
        ${opts.closable ? `<button type="button" class="is-doc-close" id="btn-close-term-inspector" aria-label="Cerrar ficha semiológica">×</button>` : ""}
      </div>
      <div class="is-doc-title">${esc(s.label_es ?? s.term_es ?? "")}</div>
      ${
        defText
          ? `<div class="is-doc-section">
               <div class="is-doc-label">Definición semiológica</div>
               <p class="is-doc-text">${esc(defText)}</p>
             </div>`
          : `<div class="is-doc-section">
               <div class="is-doc-label">Hallazgo del catálogo clínico</div>
               <p class="is-doc-text">Concepto específico de ficha clínica del cubo PASCAL-Dx (${esc(s.domain ?? "medicina interna")}).</p>
             </div>`
      }
      ${
        cueText
          ? `<div class="is-doc-section">
               <div class="is-doc-label">Clínica / Maniobra / Corte</div>
               <p class="is-doc-text">${esc(cueText)}</p>
             </div>`
          : ""
      }
      ${
        rfNote
          ? `<div class="is-doc-rf"><strong>🔴 Bandera roja:</strong> ${esc(rfNote)}</div>`
          : ""
      }
      <div class="is-doc-insert-line">
        <span>Inserta en texto:</span>
        <code>${esc(insertPreview)}</code>
      </div>
      ${
        opts.matchedText
          ? `<div class="is-doc-meta-foot">Reconocido en tu relato como “${esc(opts.matchedText)}”</div>`
          : ""
      }
    </div>
  `;
}

function renderNarrativeTermInspector() {
  const host = document.getElementById("narrative-term-inspector");
  if (!host) return;
  const ic = intellisense.inspectedChip;
  if (!ic) {
    host.innerHTML = "";
    return;
  }
  const doc = lookupSemiologyDoc(ic.kind, ic.id);
  const payload = doc
    ? {
        kind: doc.maps_to_kind,
        id: doc.maps_to_concept_id ?? doc.id,
        label_es: doc.term_es,
        insert_text_es: doc.insert_text_es,
        insert_negated_es: doc.insert_negated_es,
        insert_template_es: doc.insert_template_es,
        cursor_offset: doc.cursor_offset,
        negatable: doc.negatable,
        category: doc.category,
        specialty: doc.specialty,
        brief_def_es: doc.brief_def_es,
        exam_cue_es: doc.exam_cue_es,
        red_flag_note_es: doc.red_flag_note_es,
        engine_linked: doc.engine_linked,
      }
    : {
        kind: ic.kind,
        id: ic.id,
        label_es: ic.label,
        insert_text_es: ic.matchedText || ic.label,
        domain: CATALOG_BY_ID.get(ic.id)?.domain,
        semiology_layer: CATALOG_BY_ID.get(ic.id)?.semiology_layer,
        engine_linked: true,
      };
  host.innerHTML = `<div class="term-inspector-shell">${renderSemiologyDocCard(payload, false, { closable: true, matchedText: ic.matchedText })}</div>`;
  const closeBtn = host.querySelector("#btn-close-term-inspector");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      intellisense.inspectedChip = null;
      renderNarrativeTermInspector();
    });
  }
}

// Cached 3-TextNode mirror for sub-millisecond (<0.15 ms) VS Code caret-anchored cloud coordinates
let _mirrorNodeCache = null;

function ensureCaretMirrorNodes(el) {
  const mirror = document.getElementById("narrative-caret-mirror");
  if (!mirror || !el) return null;
  if (!_mirrorNodeCache || _mirrorNodeCache.mirror !== mirror) {
    mirror.textContent = "";
    const beforeNode = document.createTextNode("");
    const markerSpan = document.createElement("span");
    markerSpan.className = "caret-mirror-marker";
    const afterNode = document.createTextNode("");
    mirror.appendChild(beforeNode);
    mirror.appendChild(markerSpan);
    mirror.appendChild(afterNode);
    _mirrorNodeCache = { mirror, beforeNode, markerSpan, afterNode, lastWidth: -1 };
  }
  const cw = el.clientWidth;
  if (_mirrorNodeCache.lastWidth !== cw) {
    const cs = window.getComputedStyle(el);
    const mStyle = mirror.style;
    mStyle.width = `${cw}px`;
    mStyle.font = cs.font;
    mStyle.fontFamily = cs.fontFamily;
    mStyle.fontSize = cs.fontSize;
    mStyle.fontWeight = cs.fontWeight;
    mStyle.lineHeight = cs.lineHeight;
    mStyle.letterSpacing = cs.letterSpacing;
    mStyle.paddingTop = cs.paddingTop;
    mStyle.paddingRight = cs.paddingRight;
    mStyle.paddingBottom = cs.paddingBottom;
    mStyle.paddingLeft = cs.paddingLeft;
    mStyle.borderWidth = "0px";
    _mirrorNodeCache.lastWidth = cw;
  }
  return _mirrorNodeCache;
}

function measureTextareaRangeCoords(el, startIdx, endIdx) {
  const cache = ensureCaretMirrorNodes(el);
  if (!cache) return null;
  const val = el.value ?? "";
  const s = Math.max(0, Math.min(val.length, startIdx));
  const e = Math.max(s, Math.min(val.length, endIdx));
  cache.beforeNode.nodeValue = val.slice(0, s);
  cache.markerSpan.textContent = e > s ? val.slice(s, e) : "\u200b";
  cache.afterNode.nodeValue = val.slice(e) + (val.endsWith("\n") ? " " : "");
  const mRect = cache.markerSpan.getBoundingClientRect();
  const mirrorRect = cache.mirror.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const relLeft = mRect.left - mirrorRect.left - el.scrollLeft;
  const relTop = mRect.top - mirrorRect.top - el.scrollTop;
  const height = Math.max(18, mRect.height || 22);
  const width = Math.max(6, mRect.width || 6);
  return {
    left: elRect.left + relLeft,
    right: elRect.left + relLeft + width,
    top: elRect.top + relTop,
    bottom: elRect.top + relTop + height,
    width,
    height,
  };
}

function positionFloatingCloud(cloudEl, frameEl, anchorRect, opts = {}) {
  if (!cloudEl || !frameEl || !anchorRect) return;
  const frameRect = frameEl.getBoundingClientRect();
  const appHeader = document.querySelector(".app-header");
  const headerBottom = appHeader ? appHeader.getBoundingClientRect().bottom + 6 : 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxCloudW = Math.min(opts.maxWidth ?? 660, Math.max(320, frameRect.width), vw - 24);
  cloudEl.style.width = `${Math.round(maxCloudW)}px`;

  const desiredLeft = anchorRect.left - frameRect.left;
  const minLeft = Math.max(0, 12 - frameRect.left);
  const maxLeft = Math.min(frameRect.width - maxCloudW, vw - 12 - frameRect.left - maxCloudW);
  const clampedLeft = Math.max(minLeft, Math.min(Math.max(minLeft, maxLeft), desiredLeft));
  cloudEl.style.left = `${Math.round(clampedLeft)}px`;

  const arrowX = Math.max(16, Math.min(maxCloudW - 18, anchorRect.left - (frameRect.left + clampedLeft) + Math.min(18, anchorRect.width * 0.4)));
  cloudEl.style.setProperty("--cloud-arrow-x", `${Math.round(arrowX)}px`);

  const spaceBelow = vh - anchorRect.bottom - 14;
  const spaceAbove = anchorRect.top - headerBottom - 10;
  const minWanted = opts.minHeight ?? 250;
  const flipAbove = spaceBelow < minWanted && spaceAbove > spaceBelow;
  cloudEl.classList.toggle("flip-above", flipAbove);

  const availH = Math.max(160, Math.min(opts.maxBodyHeight ?? 320, (flipAbove ? spaceAbove : spaceBelow) - 70));
  cloudEl.style.setProperty("--is-body-max-h", `${Math.round(availH)}px`);

  if (flipAbove) {
    cloudEl.style.top = "auto";
    const bottomOffset = frameRect.bottom - anchorRect.top + 8;
    cloudEl.style.bottom = `${Math.round(bottomOffset)}px`;
  } else {
    cloudEl.style.bottom = "auto";
    const topOffset = anchorRect.bottom - frameRect.top + 8;
    cloudEl.style.top = `${Math.round(topOffset)}px`;
  }
}

function clearHoverCloudTimers() {
  if (intellisense.hoverOpenTimer) {
    clearTimeout(intellisense.hoverOpenTimer);
    intellisense.hoverOpenTimer = null;
  }
  if (intellisense.hoverCloseTimer) {
    clearTimeout(intellisense.hoverCloseTimer);
    intellisense.hoverCloseTimer = null;
  }
}

function closeHoverCloud() {
  clearHoverCloudTimers();
  intellisense.hoverSpanIdx = null;
  intellisense.hoverRect = null;
  intellisense.hoverPinnedByPointer = false;
  const host = document.getElementById("semio-hover-cloud-host");
  if (host) host.innerHTML = "";
}

function scheduleCloseHoverCloud(delayMs = 240) {
  if (intellisense.hoverCloseTimer) clearTimeout(intellisense.hoverCloseTimer);
  intellisense.hoverCloseTimer = setTimeout(() => {
    intellisense.hoverCloseTimer = null;
    if (!intellisense.hoverPinnedByPointer) closeHoverCloud();
  }, delayMs);
}

function appendPhraseToNarrativeEditor(phrase) {
  const el = document.getElementById("clinical-narrative-input");
  const clean = String(phrase ?? "").trim();
  if (!clean || !el) return;
  const cur = el.value.trimEnd();
  const sep = cur.length === 0 ? "" : /[,;:.]\s*$/.test(cur) ? " " : ", ";
  el.value = cur + sep + clean;
  closeHoverCloud();
  closeIntelliSense(false);
  syncNarrativeToState(el.value);
  renderExplorerDynamicZones();
  el.focus();
}

function renderHoverCloud(spanIdx, anchorRect) {
  const host = document.getElementById("semio-hover-cloud-host");
  const frame = document.getElementById("narrative-editor-frame");
  if (!host || !frame || isMobileIntelliSenseMode() || intellisense.open) {
    closeHoverCloud();
    return;
  }
  const sp = state.narrativeHighlightSpans[spanIdx];
  if (!sp) {
    closeHoverCloud();
    return;
  }
  intellisense.hoverSpanIdx = spanIdx;
  intellisense.hoverRect = anchorRect;

  const doc = sp.kind === "semiology_glossary"
    ? lookupSemiologyDoc("semiology", sp.dictionary_id || sp.id)
    : lookupSemiologyDoc(sp.kind, sp.id);
  const cat = CATALOG_BY_ID.get(sp.id);
  const curVal = sp.kind === "finding" ? state.conceptFindings[sp.id] : null;
  const isGlossary = sp.kind === "semiology_glossary";
  const isSuperseded = Boolean(sp.superseded_by_vital);
  const isCoarse = sp.kind === "finding" && sp.granularity === "coarse_symptom";

  const statusBadge = isGlossary
    ? `<span class="is-doc-link-badge glossary">📖 Glosario semiológico</span>`
    : isSuperseded
      ? `<span class="is-doc-link-badge linked">🩺 Cubierto por signo vital</span>`
      : isCoarse
        ? `<span class="is-coarse-badge">⚡ Motor Dx · Síntoma basal</span>`
        : `<span class="is-doc-link-badge linked">⚡ Motor Dx · Específico</span>`;

  const km = suggestionKindMeta({
    kind: isGlossary ? "semiology" : sp.kind,
    category: doc?.category,
    semiology_layer: cat?.semiology_layer,
  });

  const refinements = !isGlossary && sp.kind === "finding" && curVal !== "absent"
    ? (SEMIO_CONTEXT_REFINEMENTS[sp.id] ?? [])
    : [];

  const titleEs = doc?.term_es ?? sp.label_es;
  const defEs = doc?.brief_def_es ?? (cat ? `Hallazgo clínico vinculado al motor H-CCLR (${cat.domain}).` : null);
  const cueEs = doc?.exam_cue_es ?? null;
  const rfNote = doc?.red_flag_note_es ?? null;

  host.innerHTML = `
    <div class="semio-hover-cloud" role="dialog" aria-label="Nube semiológica de ${esc(titleEs)}">
      <div class="shc-head">
        <div class="is-doc-badges">
          <span class="is-kind-pill ${km.cls}">${esc(km.label)}</span>
          ${statusBadge}
        </div>
        <button type="button" class="is-doc-close" id="btn-close-hover-cloud" tabindex="-1" aria-label="Cerrar nube">×</button>
      </div>
      <div class="shc-title">${esc(titleEs)} <span class="shc-quote">“${esc(sp.matched_text)}”</span></div>
      ${defEs ? `<p class="shc-def">${esc(defEs)}</p>` : ""}
      ${cueEs ? `<div class="shc-cue"><strong>Clínica / Maniobra:</strong> ${esc(cueEs)}</div>` : ""}
      ${rfNote ? `<div class="is-doc-rf" style="margin-top:4px;"><strong>🔴 Bandera roja:</strong> ${esc(rfNote)}</div>` : ""}
      ${
        refinements.length > 0 || (sp.kind === "finding" && getSemiologyPullClusterForConcept(sp.id))
          ? `<div class="shc-refine">
               <div class="shc-refine-lbl">Precisar en el relato (1 clic):</div>
               <div class="shc-refine-row">
                 ${refinements
                   .map((r) => `<button type="button" class="shc-refine-btn" data-shc-append="${esc(r.text)}" tabindex="-1">${esc(r.label)}</button>`)
                   .join("")}
                 ${
                   sp.kind === "finding" && getSemiologyPullClusterForConcept(sp.id)
                     ? `<button type="button" class="shc-refine-btn shc-pull-launch" data-shc-open-pull="${esc(getSemiologyPullClusterForConcept(sp.id).cluster_id)}" data-shc-span-start="${sp.start}" data-shc-span-end="${sp.end}" tabindex="-1">🩺 Pull de signos (${getSemiologyPullClusterForConcept(sp.id).items.length})</button>`
                     : ""
                 }
               </div>
             </div>`
          : ""
      }
      ${
        !isGlossary && !isSuperseded
          ? `<div class="shc-actions">
               ${
                 sp.kind === "finding"
                   ? `<button type="button" class="shc-act-btn" data-shc-flip="${esc(sp.id)}" tabindex="-1">${curVal === "absent" ? "+ Marcar presente" : "− Marcar ausente"}</button>`
                   : ""
               }
               <button type="button" class="shc-act-btn danger" data-shc-dismiss="${esc(`${sp.kind}:${sp.id}`)}" tabindex="-1">× Quitar del análisis</button>
             </div>`
          : ""
      }
    </div>
  `;

  const cloudEl = host.querySelector(".semio-hover-cloud");
  if (cloudEl) {
    positionFloatingCloud(cloudEl, frame, anchorRect, { maxWidth: 420, minHeight: 190, maxBodyHeight: 260 });
    cloudEl.addEventListener("pointerenter", () => {
      intellisense.hoverPinnedByPointer = true;
      clearHoverCloudTimers();
    });
    cloudEl.addEventListener("pointerleave", () => {
      intellisense.hoverPinnedByPointer = false;
      scheduleCloseHoverCloud(220);
    });
    cloudEl.querySelectorAll("button").forEach((b) => {
      b.addEventListener("mousedown", (e) => e.preventDefault());
    });
    cloudEl.querySelector("#btn-close-hover-cloud")?.addEventListener("click", () => closeHoverCloud());
    cloudEl.querySelectorAll("[data-shc-append]").forEach((btn) => {
      btn.addEventListener("click", () => appendPhraseToNarrativeEditor(btn.dataset.shcAppend));
    });
    cloudEl.querySelectorAll("[data-shc-open-pull]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.shcOpenPull;
        const sStart = Number(btn.dataset.shcSpanStart);
        const sEnd = Number(btn.dataset.shcSpanEnd);
        closeHoverCloud();
        openSemiologyPullForCluster(cid, {
          replaceStart: Number.isFinite(sStart) ? sStart : null,
          replaceEnd: Number.isFinite(sEnd) ? sEnd : null,
        });
      });
    });
    cloudEl.querySelectorAll("[data-shc-flip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fid = btn.dataset.shcFlip;
        if (!fid) return;
        const cur = state.conceptFindings[fid] ?? "present";
        state.conceptFindings[fid] = cur === "present" ? "absent" : "present";
        claimManualOwnership("findings", fid, false);
        closeHoverCloud();
        renderExplorerDynamicZones();
      });
    });
    cloudEl.querySelectorAll("[data-shc-dismiss]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.shcDismiss;
        if (!key) return;
        state.narrativeDismissed.add(key);
        closeHoverCloud();
        syncNarrativeToState(state.narrativeText);
        renderExplorerDynamicZones();
      });
    });
  }
}

function hitTestHighlightSpanAtPoint(clientX, clientY) {
  const backdrop = document.getElementById("narrative-backdrop");
  if (!backdrop) return null;
  const nodes = backdrop.querySelectorAll(".nhl[data-span-idx]");
  for (let i = 0; i < nodes.length; i++) {
    const rects = nodes[i].getClientRects();
    for (let r = 0; r < rects.length; r++) {
      const rc = rects[r];
      if (clientX >= rc.left - 2 && clientX <= rc.right + 2 && clientY >= rc.top - 2 && clientY <= rc.bottom + 2) {
        return { spanIdx: Number(nodes[i].dataset.spanIdx), rect: rc };
      }
    }
  }
  return null;
}

function maybeOpenCaretHoverCloud(el) {
  if (!el || isMobileIntelliSenseMode() || intellisense.open) return;
  const s = el.selectionStart;
  const e = el.selectionEnd;
  if (s !== e) return;
  const spans = state.narrativeHighlightSpans ?? [];
  for (let i = 0; i < spans.length; i++) {
    const sp = spans[i];
    if (s > sp.start && s <= sp.end) {
      const rect = measureTextareaRangeCoords(el, sp.start, sp.end);
      if (rect) renderHoverCloud(i, rect);
      return;
    }
  }
  if (!intellisense.hoverPinnedByPointer) closeHoverCloud();
}

function applyNarrativeTextEdit(el, start, end, replacement, opts = {}) {
  if (!el) return;
  const curVal = el.value;
  const s = Math.max(0, Math.min(curVal.length, start));
  const e = Math.max(s, Math.min(curVal.length, end));
  const savedScroll = el.scrollTop;
  const prevCaret = el.selectionStart ?? curVal.length;
  const delta = replacement.length - (e - s);

  if (typeof el.setRangeText === "function") {
    el.setRangeText(replacement, s, e, opts.focusEnd ? "end" : "preserve");
  } else {
    el.value = curVal.slice(0, s) + replacement + curVal.slice(e);
    const nextCaret = opts.focusEnd ? s + replacement.length : prevCaret >= e ? prevCaret + delta : prevCaret;
    if (typeof el.setSelectionRange === "function") {
      el.setSelectionRange(nextCaret, nextCaret);
    }
  }
  el.scrollTop = savedScroll;
  state.narrativeText = el.value;
}

function openSemiologyPullForCluster(clusterId, opts = {}) {
  const el = document.getElementById("clinical-narrative-input");
  if (!el) return;
  closeHoverCloud();
  const ctx = buildIntelliSenseContext(false, { maxResults: 14 });
  const resp = clusterId
    ? getPullSuggestionsForCluster(clusterId, ENGINE_CUBE, ctx)
    : {
        query: "signos +",
        replace_start: el.selectionStart ?? el.value.length,
        replace_end: el.selectionEnd ?? el.value.length,
        in_negation_scope: false,
        scope_used: "semiology_dict",
        pull_mode: "cluster_picker",
        active_pull_cluster: null,
        pull_clusters: listAllPullClusterSummaries(),
        pull_red_flags_only: false,
        suggestions: [],
      };
  const liveCaret = el.selectionStart ?? el.value.length;
  const repStart = typeof opts.replaceStart === "number" ? opts.replaceStart : liveCaret;
  const repEnd = typeof opts.replaceEnd === "number" ? opts.replaceEnd : liveCaret;
  intellisense.response = {
    ...resp,
    replace_start: repStart,
    replace_end: repEnd,
  };
  intellisense.open = true;
  intellisense.activeEditorOverlay = "semio_pull";
  intellisense.pullSession = clusterId
    ? {
        clusterId,
        anchorStart: repStart,
        anchorEnd: repEnd,
        insertedCount: 0,
        redFlagsOnly: Boolean(resp.pull_red_flags_only),
      }
    : null;
  intellisense.userNavigated = false;
  intellisense.activeIdx = 0;
  intellisense.previewIdx = 0;
  intellisense.mobilePreviewIdx = null;
  renderIntelliSenseHost();
  renderSecondLookStrip();
}

function renderSecondLookStrip() {
  const host = document.getElementById("narrative-second-look-host");
  if (!host) return;
  const items = state.secondLookSuggestions ?? [];
  // Single Active Assist Surface: hide Second Look whenever IntelliSense or Semiology Pull is open!
  if (intellisense.open || items.length === 0) {
    host.innerHTML = "";
    if (!intellisense.open) intellisense.activeEditorOverlay = "none";
    return;
  }
  intellisense.activeEditorOverlay = "second_look";
  const maxVisible = isMobileIntelliSenseMode() ? 2 : 3;
  const visible = items.slice(0, maxVisible);
  const moreCount = Math.max(0, items.length - visible.length);

  host.innerHTML = `
    <div class="second-look-strip" role="region" aria-label="Segunda mirada offline (sugerencias por confirmar)">
      <div class="sl-head">
        <span class="sl-title">💡 Segunda mirada <span class="sl-sub">(sin sumar aún — 1 clic para confirmar)</span></span>
        ${moreCount > 0 ? `<span class="sl-more">+${moreCount} más</span>` : ""}
      </div>
      <div class="sl-items">
        ${visible
          .map((s, idx) => {
            const kindIcon =
              s.target_kind === "external_drug" || s.target_kind === "drug"
                ? "💊"
                : s.target_kind === "modifier"
                  ? "👤"
                  : s.polarity === "absent"
                    ? "−No"
                    : "🩺";
            const polTag = s.polarity === "absent" ? " (negado)" : "";
            return `
              <span class="sl-chip" title="${esc(s.explanation_es)}">
                <span class="sl-raw">“${esc(s.raw_span)}”</span>
                <span class="sl-arrow">→</span>
                <strong class="sl-target">${kindIcon} ${esc(s.suggested_label_es)}${polTag}</strong>
                <button type="button" class="sl-btn-accept" data-sl-accept="${idx}" tabindex="-1">+ Usar</button>
                <button type="button" class="sl-btn-dismiss" data-sl-dismiss="${idx}" tabindex="-1" aria-label="Descartar sugerencia para ${esc(s.raw_span)}">×</button>
              </span>`;
          })
          .join("")}
      </div>
    </div>
  `;

  // Prevent textarea blur on Android/iOS/Desktop!
  host.querySelectorAll("button").forEach((b) => {
    b.addEventListener("mousedown", (e) => e.preventDefault());
  });
  host.querySelectorAll("[data-sl-accept]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(btn.dataset.slAccept);
      const sug = visible[idx];
      if (!sug) return;
      acceptSecondLookSuggestion(sug);
    });
  });
  host.querySelectorAll("[data-sl-dismiss]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(btn.dataset.slDismiss);
      const sug = visible[idx];
      if (!sug) return;
      state.secondLookDismissed.add(sug.id);
      state.secondLookDismissed.add(`${sug.target_kind}:${sug.target_id}`);
      state.secondLookSuggestions = state.secondLookSuggestions.filter(
        (x) => x.id !== sug.id && `${x.target_kind}:${x.target_id}` !== `${sug.target_kind}:${sug.target_id}`,
      );
      renderSecondLookStrip();
      syncNarrativeBackdrop();
    });
  });
}

function acceptSecondLookSuggestion(sug) {
  const el = document.getElementById("clinical-narrative-input");
  if (!el || !sug) return;
  const curVal = el.value;
  // Verify span still matches raw_span (in case user kept typing); fall back to indexOf near span_start
  let repStart = sug.span_start;
  let repEnd = sug.span_end;
  if (curVal.slice(repStart, repEnd).toLowerCase() !== sug.raw_span.toLowerCase()) {
    const found = curVal.toLowerCase().indexOf(sug.raw_span.toLowerCase(), Math.max(0, repStart - 20));
    if (found >= 0) {
      repStart = found;
      repEnd = found + sug.raw_span.length;
    } else {
      // Safe end-append fallback
      const trimmed = curVal.trimEnd();
      const sep = trimmed.length === 0 ? "" : /[,;:.]\s*$/.test(trimmed) ? " " : ", ";
      repStart = trimmed.length;
      repEnd = curVal.length;
      applyNarrativeTextEdit(el, repStart, repEnd, sep + sug.insert_text_es, { focusEnd: false });
      state.narrativeDismissed.delete(`${sug.target_kind}:${sug.target_id}`);
      syncNarrativeToState(el.value);
      renderExplorerDynamicZones();
      return;
    }
  }
  const repText = sug.insert_text_es;
  applyNarrativeTextEdit(el, repStart, repEnd, repText, { focusEnd: false });
  state.narrativeDismissed.delete(`${sug.target_kind}:${sug.target_id}`);
  if (sug.modifier_patch) {
    for (const [mk, mv] of Object.entries(sug.modifier_patch)) {
      state.patientModifiers[mk] = mv;
      state.narrativeOwned.modifiers.add(mk);
    }
  }
  if (sug.external_drug) {
    state.baselineExternalDrugs.set(sug.external_drug.drug_id, sug.external_drug);
    state.narrativeOwned.externalDrugs.add(sug.external_drug.drug_id);
  }
  syncNarrativeToState(el.value);
  renderExplorerDynamicZones();
}

function closeIntelliSense(suppressUntilDelimiter = false) {
  intellisense.open = false;
  intellisense.activeEditorOverlay = "none";
  intellisense.pullSession = null;
  intellisense.response = null;
  intellisense.userNavigated = false;
  intellisense.activeIdx = 0;
  intellisense.previewIdx = 0;
  intellisense.mobilePreviewIdx = null;
  if (suppressUntilDelimiter) intellisense.suppressedUntilDelimiter = true;
  const host = document.getElementById("narrative-intellisense-host");
  if (host) host.innerHTML = "";
  const el = document.getElementById("clinical-narrative-input");
  if (el) {
    el.setAttribute("aria-expanded", "false");
    el.removeAttribute("aria-activedescendant");
    el.removeAttribute("aria-controls");
  }
  renderSecondLookStrip();
}

function updateDesktopIntelliSenseSelection(scrollIntoView = false) {
  const host = document.getElementById("narrative-intellisense-host");
  const el = document.getElementById("clinical-narrative-input");
  const resp = intellisense.response;
  if (!host || !el || !resp || !resp.suggestions?.length) return;

  const list = resp.suggestions;
  const effectiveNeg = Boolean(resp.in_negation_scope);
  const rows = host.querySelectorAll(".is-row[data-is-idx]");
  rows.forEach((row) => {
    const idx = Number(row.dataset.isIdx);
    const isArmed = intellisense.userNavigated && idx === intellisense.activeIdx;
    const isPreview = idx === intellisense.previewIdx;
    row.classList.toggle("active", isPreview);
    row.classList.toggle("armed", isArmed);
    row.setAttribute("aria-selected", isArmed ? "true" : "false");
    const kbdEl = row.querySelector(".is-row-kbd-hint");
    if (kbdEl) {
      kbdEl.textContent = isArmed ? "↵ / Tab" : isPreview ? "Tab" : "";
      kbdEl.style.display = isArmed || isPreview ? "inline-block" : "none";
    }
    if (scrollIntoView && isPreview && typeof row.scrollIntoView === "function") {
      row.scrollIntoView({ block: "nearest" });
    }
  });

  if (intellisense.userNavigated) {
    el.setAttribute("aria-activedescendant", `is-opt-${intellisense.activeIdx}`);
  } else {
    el.removeAttribute("aria-activedescendant");
  }

  const docPane = host.querySelector("#is-doc-pane");
  if (docPane) {
    docPane.innerHTML = renderSemiologyDocCard(list[intellisense.previewIdx] ?? list[0], effectiveNeg);
  }
}

function renderIntelliSenseHost() {
  const host = document.getElementById("narrative-intellisense-host");
  const el = document.getElementById("clinical-narrative-input");
  if (!host || !el) return;
  const resp = intellisense.response;
  const isClusterPicker = resp?.pull_mode === "cluster_picker" && (resp.pull_clusters?.length ?? 0) > 0;
  const isDomainPull = resp?.pull_mode === "domain_pull" && Boolean(resp.active_pull_cluster);
  if (!intellisense.open || !resp || (!isClusterPicker && (!resp.suggestions || resp.suggestions.length === 0))) {
    host.innerHTML = "";
    el.setAttribute("aria-expanded", "false");
    el.removeAttribute("aria-activedescendant");
    el.removeAttribute("aria-controls");
    return;
  }

  // Layer 3 Mode A: Semiology Pull Cluster Picker (`signos `, `signos + `, or 🩺 Signos + button)
  if (isClusterPicker) {
    closeHoverCloud();
    el.setAttribute("aria-expanded", "true");
    const clusters = resp.pull_clusters ?? [];
    host.innerHTML = `
      <div class="semio-pull-panel" role="region" aria-label="Selector de Pull Semiológico por dominio">
        <div class="sp-head">
          <div class="sp-title">🩺 <strong>Signos + dominio</strong> <span class="sp-sub">Elegí el dominio para desplegar signos objetivos de cabecera</span></div>
          <button type="button" class="sp-done-btn" id="btn-sp-close" tabindex="-1">× Cerrar</button>
        </div>
        <div class="sp-cluster-grid">
          ${clusters
            .map(
              (c) => `
                <button type="button" class="sp-cluster-chip" data-sp-pick-cluster="${esc(c.cluster_id)}" tabindex="-1" title="${esc(c.description_es)}">
                  <span>${esc(c.icon)} ${esc(c.short_label_es)}</span>
                  <span class="sp-cluster-cnt">${c.item_count}</span>
                </button>`,
            )
            .join("")}
        </div>
      </div>
    `;
    bindIntelliSenseHostEvents(host, el);
    return;
  }

  // Layer 3 Mode B: Active Domain Pull (`signos + cefalea`, `signos de deshidratacion`, etc.) with rapid multi-insert session!
  if (isDomainPull) {
    closeHoverCloud();
    el.setAttribute("aria-expanded", "true");
    const cluster = resp.active_pull_cluster;
    const list = resp.suggestions;
    const altClusters = (resp.pull_clusters ?? []).slice(0, 6);
    const effectiveNeg = Boolean(resp.in_negation_scope);
    const insertedCount = intellisense.pullSession?.insertedCount ?? 0;
    host.innerHTML = `
      <div class="semio-pull-panel" role="region" aria-label="Pull de signos objetivos: ${esc(cluster.label_es)}">
        <div class="sp-head">
          <div class="sp-title">
            <span>${esc(cluster.icon)} <strong>${esc(cluster.label_es)}</strong></span>
            ${effectiveNeg ? `<span class="is-neg-badge">ámbito negado (−No)</span>` : ""}
            ${insertedCount > 0 ? `<span class="pill pill-teal">${insertedCount} insertado(s)</span>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" class="sp-switch-btn" id="btn-sp-all-clusters" tabindex="-1">Todos los dominios</button>
            <button type="button" class="sp-done-btn primary" id="btn-sp-done" tabindex="-1">✓ Listo</button>
          </div>
        </div>
        ${
          altClusters.length > 1
            ? `<div class="sp-alt-row">
                 ${altClusters
                   .map(
                     (c) =>
                       `<button type="button" class="sp-alt-pill ${c.cluster_id === cluster.cluster_id ? "active" : ""}" data-sp-pick-cluster="${esc(c.cluster_id)}" tabindex="-1">${esc(c.icon)} ${esc(c.short_label_es)}</button>`,
                   )
                   .join("")}
               </div>`
            : ""
        }
        <div class="sp-items-grid" id="is-listbox" role="listbox">
          ${list
            .map((s, idx) => {
              const canNeg = s.negatable !== false && (s.kind === "finding" || s.kind === "semiology");
              return `
                <div class="sp-item-card ${s.is_red_flag ? "rf" : ""} ${s.already_entered ? "entered" : ""}">
                  <div class="sp-item-main">
                    <div class="sp-item-name">
                      ${s.is_red_flag ? `<span class="is-rf-badge">Alarma</span> ` : ""}
                      <strong>${esc(s.label_es)}</strong>
                      ${s.already_entered ? `<span class="is-neg-badge">✓</span>` : ""}
                    </div>
                    ${s.brief_def_es ? `<div class="sp-item-def">${esc(s.brief_def_es)}</div>` : ""}
                  </div>
                  <div class="sp-item-btns">
                    <button type="button" class="sp-act yes" data-sp-insert="${idx}" data-sp-neg="0" tabindex="-1" title="Insertar positivo (+Sí)">+Sí</button>
                    ${canNeg ? `<button type="button" class="sp-act no" data-sp-insert="${idx}" data-sp-neg="1" tabindex="-1" title="Insertar negado (−No)">−No</button>` : ""}
                  </div>
                </div>`;
            })
            .join("")}
        </div>
      </div>
    `;
    bindIntelliSenseHostEvents(host, el);
    return;
  }

  const list = resp.suggestions;
  if (intellisense.activeIdx >= list.length) intellisense.activeIdx = 0;
  if (intellisense.previewIdx >= list.length) intellisense.previewIdx = 0;
  if (intellisense.mobilePreviewIdx !== null && intellisense.mobilePreviewIdx >= list.length) {
    intellisense.mobilePreviewIdx = null;
  }
  const mobile = isMobileIntelliSenseMode();
  const effectiveNeg = Boolean(resp.in_negation_scope || (mobile && intellisense.mobileNegate));

  el.setAttribute("aria-expanded", "true");
  el.setAttribute("aria-controls", "is-listbox");

  if (mobile) {
    const previewItem = intellisense.mobilePreviewIdx !== null ? list[intellisense.mobilePreviewIdx] : null;
    const topItem = list[0];
    const topDoc = topItem?.brief_def_es ? topItem : (topItem ? lookupSemiologyDoc(topItem.kind, topItem.id) : null);
    const mobilePeekHtml = !previewItem && topItem && topDoc?.brief_def_es
      ? `<div class="is-mobile-cloud-peek" role="status" aria-live="polite" tabindex="-1">
           <span class="is-kind-pill ${suggestionKindMeta(topItem).cls}">${esc(suggestionKindMeta(topItem).label)}</span>
           <span class="is-mcp-text"><strong>${esc(topItem.label_es)}:</strong> ${esc(topDoc.brief_def_es)}</span>
         </div>`
      : "";
    const previewHtml = previewItem
      ? `<div class="is-mobile-preview" role="region" aria-label="Explicación semiológica" tabindex="-1">
           <div class="is-mp-head">
             <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
               <span class="is-kind-pill ${suggestionKindMeta(previewItem).cls}">${esc(suggestionKindMeta(previewItem).label)}</span>
               <strong class="is-mp-title">${esc(previewItem.label_es)}</strong>
             </div>
             <button type="button" class="is-mp-insert" data-is-idx="${intellisense.mobilePreviewIdx}" tabindex="-1">Insertar</button>
             <button type="button" class="is-mp-close" id="btn-is-mp-close" tabindex="-1" aria-label="Cerrar explicación">×</button>
           </div>
           <div class="is-mp-body">
             ${previewItem.brief_def_es ? `<div>${esc(previewItem.brief_def_es)}</div>` : ""}
             ${previewItem.exam_cue_es ? `<div class="is-mp-cue"><strong>Clínica:</strong> ${esc(previewItem.exam_cue_es)}</div>` : ""}
             ${previewItem.red_flag_note_es ? `<div class="is-mp-rf">🔴 ${esc(previewItem.red_flag_note_es)}</div>` : ""}
           </div>
         </div>`
      : mobilePeekHtml;

    const mobScopeLabel =
      intellisense.scopeMode === "symptoms_signs"
        ? "🩺 Sínt/Sig"
        : intellisense.scopeMode === "all_dict"
          ? "+Ex/Rx"
          : "+Fichas";

    host.innerHTML = `
      ${previewHtml}
      <div class="intellisense-ribbon" role="toolbar" aria-label="Sugerencias semiológicas">
        <div class="is-ribbon-sticky">
          <button type="button" class="is-neg-toggle ${effectiveNeg ? "active" : ""}" id="btn-is-mobile-neg" tabindex="-1" aria-pressed="${effectiveNeg ? "true" : "false"}" title="Insertar negado (sin ...)">
            ${effectiveNeg ? "− Sin" : "± Sin"}
          </button>
          <button type="button" class="is-scope-mini ${intellisense.scopeMode !== "symptoms_signs" ? "active" : ""}" id="btn-is-mobile-scope" tabindex="-1" title="Cambiar filtro: Síntomas/Signos -> +Exámenes/Rx -> +Fichas">
            ${mobScopeLabel}
          </button>
        </div>
        <div class="is-ribbon-list" id="is-listbox" role="listbox" aria-label="Términos sugeridos">
          ${list
            .map((s, idx) => {
              const rawLbl = (s.label_es || s.insert_text_es).trim();
              const shortLbl = rawLbl.length > 24 ? `${rawLbl.slice(0, 22)}…` : rawLbl;
              const canNeg = effectiveNeg && s.negatable !== false && (s.kind === "finding" || s.kind === "semiology");
              const pillCls = `is-pill ${s.is_red_flag ? "rf" : ""} ${canNeg ? "neg" : ""}`;
              const enbsHtml = s.joint_enbs_clu && s.joint_enbs_clu > 0 ? ` <span class="is-pill-enbs">⚡+${s.joint_enbs_clu.toFixed(1)}</span>` : "";
              const prefix = canNeg ? "− " : s.is_red_flag ? "🔴 " : "";
              const infoOpen = intellisense.mobilePreviewIdx === idx;
              return `
                <span class="is-pill-group">
                  <button type="button" class="${pillCls}" role="option" tabindex="-1" data-is-idx="${idx}">${prefix}${esc(shortLbl)}${enbsHtml}</button>
                  <button type="button" class="is-pill-info ${infoOpen ? "active" : ""}" tabindex="-1" data-is-info="${idx}" aria-label="Ver definición de ${esc(rawLbl)}" aria-expanded="${infoOpen ? "true" : "false"}">ⓘ</button>
                </span>`;
            })
            .join("")}
        </div>
      </div>
    `;
    bindIntelliSenseHostEvents(host, el);
    return;
  }

  // Desktop VS Code Caret-Anchored Floating Cloud (anchored to replace_start -> zero horizontal jitter!)
  closeHoverCloud();
  const frame = document.getElementById("narrative-editor-frame");
  const anchorRect =
    measureTextareaRangeCoords(el, resp.replace_start ?? (el.selectionStart ?? 0), resp.replace_end ?? (el.selectionStart ?? 0)) ??
    el.getBoundingClientRect();

  if (intellisense.userNavigated) {
    el.setAttribute("aria-activedescendant", `is-opt-${intellisense.activeIdx}`);
  } else {
    el.removeAttribute("aria-activedescendant");
  }

  const headerTitle = resp.query
    ? `Semiología VS Code · “${esc(resp.query)}”${effectiveNeg ? " · ámbito negado (−No)" : ""}`
    : `🎯 Sugerencias proactivas ENBS${effectiveNeg ? " · ámbito negado (−No)" : ""}`;

  host.innerHTML = `
    <div class="intellisense-popover caret-cloud">
      <div class="is-header">
        <span class="is-header-title">${headerTitle}</span>
        <div class="is-scope-group" role="group" aria-label="Filtro de captura semiológica">
          <button type="button" class="is-scope-btn ${intellisense.scopeMode === "symptoms_signs" ? "active" : ""}" data-is-scope="symptoms_signs" tabindex="-1" aria-pressed="${intellisense.scopeMode === "symptoms_signs" ? "true" : "false"}">🩺 Síntomas y signos</button>
          <button type="button" class="is-scope-btn ${intellisense.scopeMode === "all_dict" ? "active" : ""}" data-is-scope="all_dict" tabindex="-1" aria-pressed="${intellisense.scopeMode === "all_dict" ? "true" : "false"}">+ Exámenes / Rx</button>
          <button type="button" class="is-scope-btn ${intellisense.scopeMode === "all_catalog" ? "active" : ""}" data-is-scope="all_catalog" tabindex="-1" aria-pressed="${intellisense.scopeMode === "all_catalog" ? "true" : "false"}">+ Fichas</button>
        </div>
      </div>
      <div class="is-split-body">
        <div class="is-list" id="is-listbox" role="listbox" aria-label="Diccionario de semiología clínica">
          ${list
            .map((s, idx) => {
              const isArmed = intellisense.userNavigated && idx === intellisense.activeIdx;
              const isPreview = idx === intellisense.previewIdx;
              const km = suggestionKindMeta(s);
              const showAlias = s.matched_alias && normalizeSearch(s.matched_alias) !== normalizeSearch(s.label_es);
              const insDisp = formatSuggestionInsertPreview(s, effectiveNeg);
              const subLine = showAlias
                ? `≈ “${esc(s.matched_alias)}” · <code>${esc(insDisp)}</code>`
                : `<code>${esc(insDisp)}</code>${s.specialty ? ` · ${esc(String(s.specialty).replace(/_/g, " "))}` : ""}`;
              return `
                <button
                  type="button"
                  id="is-opt-${idx}"
                  role="option"
                  tabindex="-1"
                  aria-selected="${isArmed ? "true" : "false"}"
                  class="is-row ${isPreview ? "active" : ""} ${isArmed ? "armed" : ""} ${s.already_entered ? "entered" : ""}"
                  data-is-idx="${idx}"
                >
                  <div class="is-row-left">
                    <span class="is-kind-pill ${km.cls}">${esc(km.label)}</span>
                    <div class="is-label-col">
                      <div class="is-label-main">${highlightQueryInLabel(s.label_es, resp.query)}</div>
                      <div class="is-label-sub">${subLine}</div>
                    </div>
                  </div>
                  <div class="is-row-right">
                    ${effectiveNeg && s.negatable !== false && (s.kind === "finding" || s.kind === "semiology") ? `<span class="is-neg-badge">−No</span>` : ""}
                    ${s.is_red_flag ? `<span class="is-rf-badge">Alarma</span>` : ""}
                    ${s.already_entered ? `<span class="is-neg-badge">✓ cargado</span>` : ""}
                    ${s.joint_enbs_clu && s.joint_enbs_clu > 0 ? `<span class="is-enbs-badge">⚡+${s.joint_enbs_clu.toFixed(1)}</span>` : ""}
                    <span class="is-kbd is-row-kbd-hint" style="${isArmed || isPreview ? "" : "display:none;"}">${isArmed ? "↵ / Tab" : "Tab"}</span>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>
        <aside id="is-doc-pane" class="is-doc-pane" role="region" aria-label="Explicación semiológica">
          ${renderSemiologyDocCard(list[intellisense.previewIdx] ?? list[0], effectiveNeg)}
        </aside>
      </div>
      <div class="is-footer">
        <span><span class="is-kbd">Tab</span> insertar · <span class="is-kbd">↑↓</span> elegir + <span class="is-kbd">↵</span> · <span class="is-kbd">↵</span> solo = salto de línea · <span class="is-kbd">Shift+Tab</span> negar</span>
        <span><span class="is-kbd">Ctrl+Espacio</span> ENBS · <span class="is-kbd">Esc</span> cerrar</span>
      </div>
    </div>
  `;
  const popEl = host.querySelector(".intellisense-popover");
  if (popEl && frame) {
    positionFloatingCloud(popEl, frame, anchorRect, { maxWidth: 680, minHeight: 260, maxBodyHeight: 310 });
  }
  bindIntelliSenseHostEvents(host, el);
}

function bindIntelliSenseHostEvents(host, el) {
  // Prevent any click inside popover/ribbon/pull from blurring <textarea> (preserves mobile keyboard & desktop focus!)
  host.querySelectorAll("button, .is-mobile-preview, .is-mobile-cloud-peek, .is-doc-pane, .semio-pull-panel").forEach((node) => {
    node.addEventListener("mousedown", (e) => {
      e.preventDefault();
    });
  });

  // Layer 3 Semiology Pull events (Cluster picker, domain switch, rapid multi-insert +Sí/−No, ✓ Listo)
  host.querySelector("#btn-sp-close")?.addEventListener("click", (e) => {
    e.preventDefault();
    closeIntelliSense(true);
  });
  host.querySelector("#btn-sp-done")?.addEventListener("click", (e) => {
    e.preventDefault();
    closeIntelliSense(false);
  });
  host.querySelector("#btn-sp-all-clusters")?.addEventListener("click", (e) => {
    e.preventDefault();
    const curResp = intellisense.response;
    openSemiologyPullForCluster(null, {
      replaceStart: curResp?.replace_start,
      replaceEnd: curResp?.replace_end,
    });
  });
  host.querySelectorAll("[data-sp-pick-cluster]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const cid = btn.dataset.spPickCluster;
      const curResp = intellisense.response;
      openSemiologyPullForCluster(cid, {
        replaceStart: curResp?.replace_start,
        replaceEnd: curResp?.replace_end,
      });
    });
  });
  host.querySelectorAll("[data-sp-insert]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(btn.dataset.spInsert);
      const forceNeg = btn.dataset.spNeg === "1";
      acceptIntelliSenseSuggestion(el, idx, forceNeg, true);
    });
  });

  const negBtn = host.querySelector("#btn-is-mobile-neg");
  if (negBtn) {
    negBtn.addEventListener("click", (e) => {
      e.preventDefault();
      intellisense.mobileNegate = !intellisense.mobileNegate;
      renderIntelliSenseHost();
    });
  }

  const mobScopeBtn = host.querySelector("#btn-is-mobile-scope");
  if (mobScopeBtn) {
    mobScopeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      intellisense.scopeMode =
        intellisense.scopeMode === "symptoms_signs"
          ? "all_dict"
          : intellisense.scopeMode === "all_dict"
            ? "all_catalog"
            : "symptoms_signs";
      intellisense.mobilePreviewIdx = null;
      updateIntelliSenseFromInput(el, false);
    });
  }

  const mpClose = host.querySelector("#btn-is-mp-close");
  if (mpClose) {
    mpClose.addEventListener("click", (e) => {
      e.preventDefault();
      intellisense.mobilePreviewIdx = null;
      renderIntelliSenseHost();
    });
  }

  host.querySelectorAll("[data-is-scope]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const nextScope = btn.dataset.isScope;
      if (nextScope && nextScope !== intellisense.scopeMode) {
        intellisense.scopeMode = nextScope;
        updateIntelliSenseFromInput(el, false);
      }
    });
  });

  host.querySelectorAll("[data-is-info]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(btn.dataset.isInfo);
      intellisense.mobilePreviewIdx = intellisense.mobilePreviewIdx === idx ? null : idx;
      renderIntelliSenseHost();
    });
  });

  host.querySelectorAll("[data-is-idx]").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      intellisense.touchStartX = e.clientX;
      intellisense.touchStartY = e.clientY;
      intellisense.touchMoved = false;
      if (e.pointerType === "mouse") {
        e.preventDefault();
      }
    });
    btn.addEventListener("pointermove", (e) => {
      if (
        Math.abs(e.clientX - intellisense.touchStartX) > 8 ||
        Math.abs(e.clientY - intellisense.touchStartY) > 8
      ) {
        intellisense.touchMoved = true;
      }
    });
    // Desktop hover previews the Doc Pane WITHOUT arming Enter (Monaco UX!)
    if (btn.classList.contains("is-row")) {
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        const idx = Number(btn.dataset.isIdx);
        if (Number.isFinite(idx) && idx !== intellisense.previewIdx) {
          intellisense.previewIdx = idx;
          updateDesktopIntelliSenseSelection(false);
        }
      });
    }
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (intellisense.touchMoved) return;
      const idx = Number(btn.dataset.isIdx);
      acceptIntelliSenseSuggestion(el, idx, false);
    });
  });
}

function updateIntelliSenseFromInput(el, forceProactive = false) {
  if (!el) return;
  const val = el.value;
  const start = el.selectionStart ?? val.length;
  const end = el.selectionEnd ?? val.length;

  // Don't auto-open on non-collapsed selection unless explicitly requested
  if (!forceProactive && start !== end) {
    closeIntelliSense(false);
    return;
  }
  // Don't auto-open mid-word unless Ctrl+Space
  const nextChar = val[start] ?? "";
  if (!forceProactive && /[a-z0-9áéíóúüñ]/i.test(nextChar)) {
    closeIntelliSense(false);
    return;
  }
  if (!forceProactive && intellisense.suppressedUntilDelimiter) {
    return;
  }

  const resp = suggestClinicalTerms(val, start, ENGINE_CUBE, buildIntelliSenseContext(forceProactive));
  const isPull =
    resp.pull_mode === "cluster_picker" ||
    (resp.pull_mode === "domain_pull" && resp.suggestions.length > 0);
  const shouldShow =
    isPull ||
    (resp.suggestions.length > 0 && (forceProactive || resp.query.length >= 3));

  if (!shouldShow) {
    closeIntelliSense(false);
    return;
  }
  intellisense.response = resp;
  intellisense.open = true;
  intellisense.activeEditorOverlay = isPull ? "semio_pull" : "intellisense";
  if (resp.pull_mode === "domain_pull" && resp.active_pull_cluster) {
    const prevSame = intellisense.pullSession?.clusterId === resp.active_pull_cluster.cluster_id;
    intellisense.pullSession = {
      clusterId: resp.active_pull_cluster.cluster_id,
      anchorStart: resp.replace_start,
      anchorEnd: resp.replace_end,
      insertedCount: prevSame ? intellisense.pullSession.insertedCount : 0,
      redFlagsOnly: Boolean(resp.pull_red_flags_only),
    };
  } else if (!isPull) {
    intellisense.pullSession = null;
  }
  intellisense.userNavigated = false;
  intellisense.activeIdx = 0;
  intellisense.previewIdx = 0;
  intellisense.mobilePreviewIdx = null;
  renderIntelliSenseHost();
  renderSecondLookStrip();
}

function acceptIntelliSenseSuggestion(el, idx, forceNegate = false, keepPullOpen = false) {
  const resp = intellisense.response;
  if (!el || !resp || !resp.suggestions[idx]) return;
  const s = resp.suggestions[idx];
  const curVal = el.value;
  const isPullInsert = Boolean(keepPullOpen && resp.pull_mode === "domain_pull" && intellisense.pullSession);

  // Gboard IME reconciliation: clamp replace bounds safely against live textarea value
  const liveCaret = el.selectionStart ?? curVal.length;
  const repStart =
    isPullInsert && intellisense.pullSession.insertedCount > 0
      ? liveCaret
      : Math.max(0, Math.min(curVal.length, resp.replace_start));
  const repEnd =
    isPullInsert && intellisense.pullSession.insertedCount > 0
      ? liveCaret
      : Math.max(repStart, Math.min(curVal.length, Math.max(resp.replace_end, liveCaret)));

  // Case 1: Numeric template with explicit cursor_offset (e.g. "SpO2 |" inside "SpO2 %", "Temp | °C")
  if (s.insert_template_es && typeof s.cursor_offset === "number") {
    const tpl = String(s.insert_template_es);
    const caretOffset = Math.max(0, Math.min(tpl.length, s.cursor_offset));
    applyNarrativeTextEdit(el, repStart, repEnd, tpl, { focusEnd: true });
    const targetCaret = repStart + caretOffset;
    if (typeof el.setSelectionRange === "function") {
      el.setSelectionRange(targetCaret, targetCaret);
    }
  } else {
    const rawInsert = String(s.insert_text_es ?? s.label_es);
    const isNumericSuffix = rawInsert.endsWith(" ");
    const canNegate = s.negatable !== false && (s.kind === "finding" || s.kind === "semiology");
    const shouldPrependSin =
      canNegate &&
      !resp.in_negation_scope &&
      (forceNegate || (isMobileIntelliSenseMode() && intellisense.mobileNegate));

    let phrase = (canNegate && (resp.in_negation_scope || shouldPrependSin) && s.insert_negated_es)
      ? String(s.insert_negated_es).trim()
      : rawInsert.trim();

    const prefixBefore = curVal.slice(0, repStart);
    const atSentenceStart = prefixBefore.trim().length === 0 || /[.!?\n]\s*$/.test(prefixBefore);

    if (shouldPrependSin) {
      if (!/^[A-Z]{2,}|^NT-|^SpO|^PHQ|^HbA|^PaO|^FiO|^PaCO/.test(phrase)) {
        phrase = phrase.charAt(0).toLowerCase() + phrase.slice(1);
      }
      phrase = `sin ${phrase}`;
    } else if (!isNumericSuffix && !atSentenceStart) {
      if (!/^[A-Z]{2,}|^NT-|^SpO|^PHQ|^HbA|^PaO|^FiO|^PaCO/.test(phrase)) {
        phrase = phrase.charAt(0).toLowerCase() + phrase.slice(1);
      }
    } else if (atSentenceStart && phrase.length > 0 && !/^[A-Z]/.test(phrase)) {
      phrase = phrase.charAt(0).toUpperCase() + phrase.slice(1);
    }

    // Natural Spanish joining inside rapid Pull session (comma or " ni " inside negation scope)
    let leadSep = "";
    if (isPullInsert && intellisense.pullSession.insertedCount > 0 && prefixBefore.length > 0 && !/[\s,;:(]$/.test(prefixBefore)) {
      leadSep = resp.in_negation_scope ? " ni " : ", ";
    } else if (isPullInsert && intellisense.pullSession.insertedCount === 0 && prefixBefore.length > 0 && !/[\s,;:(]$/.test(prefixBefore)) {
      leadSep = " ";
    }

    const afterChar = curVal[repEnd] ?? "";
    const hasFollowingPunct = /^[,;:.!?\n)]/.test(afterChar);
    const suffix = isNumericSuffix ? " " : hasFollowingPunct ? "" : ", ";
    const fullInsert = leadSep + phrase + suffix;

    applyNarrativeTextEdit(el, repStart, repEnd, fullInsert, { focusEnd: true });
  }

  // Clear any stale dismissal for this concept so it immediately activates
  if (s.kind !== "semiology") {
    state.narrativeDismissed.delete(`${s.kind}:${s.id}`);
  }
  intellisense.mobileNegate = false;
  intellisense.suppressedUntilDelimiter = false;

  // Immediate Tier 2 parse + dynamic zones update (zero textarea DOM destruction!)
  if (narrativeDebounceTimer) {
    clearTimeout(narrativeDebounceTimer);
    narrativeDebounceTimer = null;
  }
  syncNarrativeToState(el.value);
  renderExplorerDynamicZones();

  // Keep Semiology Pull open during rapid multi-insert session (updating already_entered checkmarks!)
  if (isPullInsert && intellisense.pullSession) {
    intellisense.pullSession.insertedCount += 1;
    const refreshed = getPullSuggestionsForCluster(
      intellisense.pullSession.clusterId,
      ENGINE_CUBE,
      buildIntelliSenseContext(false, { maxResults: 14 }),
    );
    const newCaret = el.selectionStart ?? el.value.length;
    intellisense.response = {
      ...refreshed,
      replace_start: newCaret,
      replace_end: newCaret,
      in_negation_scope: resp.in_negation_scope,
    };
    renderIntelliSenseHost();
  } else {
    closeIntelliSense(false);
  }
}

function syncNarrativeBackdropGeometry() {
  const backdrop = document.getElementById("narrative-backdrop");
  const el = document.getElementById("clinical-narrative-input");
  if (!backdrop || !el) return;
  if (isMobileIntelliSenseMode()) return;
  backdrop.style.width = `${el.clientWidth}px`;
  backdrop.style.height = `${el.clientHeight}px`;
  backdrop.scrollTop = el.scrollTop;
}

function syncNarrativeBackdrop() {
  const backdrop = document.getElementById("narrative-backdrop");
  const el = document.getElementById("clinical-narrative-input");
  if (!backdrop || !el) return;
  if (isMobileIntelliSenseMode()) {
    backdrop.innerHTML = "";
    return;
  }
  syncNarrativeBackdropGeometry();
  const text = el.value;
  if (!text) {
    backdrop.innerHTML = "";
    return;
  }
  const rawSpans = state.narrativeHighlightSpans.length > 0 ? state.narrativeHighlightSpans : state.narrativeMatches;
  const combinedSpans = rawSpans.map((sp, idx) => ({ sp, idx, isSecondLook: false }));
  for (const sl of state.secondLookSuggestions ?? []) {
    if (Number.isFinite(sl.span_start) && Number.isFinite(sl.span_end) && sl.span_end > sl.span_start && sl.span_end <= text.length) {
      combinedSpans.push({
        sp: { kind: "second_look", id: sl.id, start: sl.span_start, end: sl.span_end },
        idx: -1,
        isSecondLook: true,
      });
    }
  }
  const indexedSpans = combinedSpans
    .filter(({ sp }) => Number.isFinite(sp.start) && Number.isFinite(sp.end) && sp.end > sp.start && sp.end <= text.length)
    .sort((a, b) => a.sp.start - b.sp.start || (a.isSecondLook ? 1 : 0) - (b.isSecondLook ? 1 : 0) || b.sp.end - a.sp.end);

  let html = "";
  let pos = 0;
  for (const { sp, idx, isSecondLook } of indexedSpans) {
    if (sp.start < pos) continue;
    if (sp.start > pos) html += esc(text.slice(pos, sp.start));
    if (isSecondLook) {
      html += `<span class="nhl nhl-second-look">${esc(text.slice(sp.start, sp.end))}</span>`;
      pos = sp.end;
      continue;
    }
    const curVal = sp.kind === "finding" ? (state.conceptFindings[sp.id] ?? sp.polarity) : sp.value;
    const hlCls =
      sp.kind === "semiology_glossary"
        ? "nhl nhl-glossary"
        : sp.kind === "finding"
          ? curVal === "absent"
            ? "nhl nhl-absent"
            : sp.granularity === "coarse_symptom"
              ? "nhl nhl-coarse"
              : "nhl nhl-present"
          : sp.kind === "vital"
            ? "nhl nhl-vital"
            : sp.kind === "test"
              ? "nhl nhl-test"
              : sp.kind === "drug"
                ? "nhl nhl-drug"
                : sp.kind === "external_drug"
                  ? "nhl nhl-ext-drug"
                  : "nhl nhl-meta";
    html += `<span class="${hlCls}" data-span-idx="${idx}">${esc(text.slice(sp.start, sp.end))}</span>`;
    pos = sp.end;
  }
  if (pos < text.length) html += esc(text.slice(pos));
  if (text.endsWith("\n")) html += " ";
  backdrop.innerHTML = html;
  backdrop.scrollTop = el.scrollTop;
}

function appendRefinementToNarrative(conceptId, polarity) {
  const el = document.getElementById("clinical-narrative-input");
  const phraseRaw = getInsertPhraseForConcept(NARRATIVE_INDEX, "finding", conceptId);
  let phrase = phraseRaw;
  if (!/^[A-Z]{2,}|^NT-|^SpO|^PHQ/.test(phrase)) {
    phrase = phrase.charAt(0).toLowerCase() + phrase.slice(1);
  }
  const addition = polarity === "absent" ? `sin ${phrase}` : phrase;

  if (state.narrativeAppendRefinements && el) {
    const cur = el.value.trimEnd();
    const sep = cur.length === 0 ? "" : /[,;:.]\s*$/.test(cur) ? " " : ", ";
    const nextText = cur + sep + addition;
    el.value = nextText;
    state.narrativeDismissed.delete(`finding:${conceptId}`);
    syncNarrativeToState(nextText);
    // Guarantee exact clinician-chosen polarity even if a synonym parsed differently
    state.conceptFindings[conceptId] = polarity;
    claimManualOwnership("findings", conceptId, false);
  } else {
    state.conceptFindings[conceptId] = polarity;
    claimManualOwnership("findings", conceptId, false);
  }
  renderExplorerDynamicZones();
}

function renderNarrativeHeaderMeta(_res, totalEntered) {
  const featuredBtns = FEATURED_NARRATIVE_EXAMPLE_KEYS.map((ek) => {
    const ex = NARRATIVE_EXAMPLES[ek];
    return ex ? `<button type="button" class="chip chip-preset" data-narrative-example="${esc(ek)}">${esc(ex.label)}</button>` : "";
  }).join("");
  const otherEntries = Object.entries(NARRATIVE_EXAMPLES).filter(([ek]) => !FEATURED_NARRATIVE_EXAMPLE_KEYS.includes(ek));

  return `
    <div class="narrative-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:1rem;color:#0f172a;">✍️ Enfermedad Actual</strong>
          <span class="pill pill-teal">Co-Piloto 3 Capas · 743 términos</span>
          <button type="button" class="chip chip-pull-btn" id="btn-open-semio-pull" title="Abrir pull de signos objetivos por dominio (también escribiendo: signos + cefalea, signos de deshidratación)">🩺 Signos +</button>
        </div>
        <div class="small muted" style="margin-top:2px;">
          Escribí <strong>≥3 letras</strong> para el diccionario, <code>signos + cefalea</code> / <code>signos de deshidratación</code> para desplegar signos objetivos, o confirmá sugerencias en <strong>💡 Segunda mirada</strong>.
        </div>
      </div>
      <div class="examples-bar">
        ${featuredBtns}
        <details class="examples-more">
          <summary>Más ejemplos (${otherEntries.length}) ▾</summary>
          <div class="examples-more-grid">
            ${otherEntries
              .map(([ek, ex]) => `<button type="button" class="chip chip-preset" data-narrative-example="${esc(ek)}">${esc(ex.label)}</button>`)
              .join("")}
          </div>
        </details>
        ${state.narrativeText ? `<button type="button" class="chip" id="btn-clear-narrative">Limpiar relato</button>` : ""}
        <button type="button" class="chip" id="btn-clear-explorer">Nuevo paciente (${totalEntered})</button>
      </div>
    </div>
  `;
}

function renderNarrativeFeedbackTray(res) {
  const activeMatches = state.narrativeMatches.filter((mt) => {
    if (mt.kind === "finding" && !(mt.id in state.conceptFindings)) return false;
    if (mt.kind === "external_drug" && !state.baselineExternalDrugs.has(mt.id)) return false;
    return true;
  });

  const narrativeFindingIds = new Set(activeMatches.filter((m) => m.kind === "finding").map((m) => m.id));
  const manualFindings = Object.entries(state.conceptFindings)
    .filter(([fid]) => !narrativeFindingIds.has(fid))
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const narrativeDrugIds = new Set(activeMatches.filter((m) => m.kind === "drug").map((m) => m.id));
  const manualDrugs = Array.from(state.baselineDrugIds)
    .filter((d) => !narrativeDrugIds.has(d) && Boolean(PASCAL_RX_DRUG_CATALOG[d]))
    .sort();
  const narrativeExtDrugIds = new Set(activeMatches.filter((m) => m.kind === "external_drug").map((m) => m.id));
  const manualExtDrugs = Array.from(state.baselineExternalDrugs.values())
    .filter((x) => !narrativeExtDrugIds.has(x.drug_id))
    .sort((a, b) => (a.drug_id < b.drug_id ? -1 : 1));
  const narrativeModIds = new Set(
    activeMatches
      .filter((m) => m.kind === "modifier")
      .map((m) => (m.id.includes(":") ? m.id.split(":")[0] : m.id)),
  );
  const manualModifiers = Object.entries(state.patientModifiers)
    .filter(([mk, mv]) => {
      if (narrativeModIds.has(mk)) return false;
      if (typeof mv === "boolean") return mv === true;
      return typeof mv === "string" && mv !== "" && mv !== "unknown" && mv !== "none" && mv !== "immunocompetent";
    })
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const hasNarrativeTempo = activeMatches.some((m) => m.kind === "tempo");
  const manualTempo = !hasNarrativeTempo && state.onsetTempo && state.onsetTempo !== "unknown" ? state.onsetTempo : null;
  const manualAllergies = Array.from(state.allergies).sort();
  const totalChipCount =
    activeMatches.length +
    manualFindings.length +
    manualDrugs.length +
    manualExtDrugs.length +
    manualModifiers.length +
    (manualTempo ? 1 : 0) +
    manualAllergies.length;

  const liveSummaryPill =
    totalChipCount > 0
      ? `<span class="pill pill-blue" style="margin-left:6px;">${totalChipCount} dato(s) → ${res.active_hypotheses.length} dx posible(s)</span>`
      : "";

  const chipsHtml =
    totalChipCount > 0
      ? `<div class="narrative-chips-wrap">
          <div class="small muted" style="margin-bottom:5px;font-weight:700;display:flex;align-items:center;flex-wrap:wrap;gap:4px;">
            <span>Palabras clave reconocidas (${totalChipCount}) — clic en hallazgo para invertir +Sí/−No, ⓘ para definición o × para quitar:</span>
            ${liveSummaryPill}
          </div>
          <div class="narrative-chips">
            ${activeMatches
              .map((mt) => {
                const key = `${mt.kind}:${mt.id}`;
                const curVal = mt.kind === "finding" ? state.conceptFindings[mt.id] : mt.value;
                const isCoarse = mt.kind === "finding" && mt.granularity === "coarse_symptom" && curVal !== "absent";
                const cls =
                  mt.kind === "finding"
                    ? curVal === "absent"
                      ? "nchip nchip-absent"
                      : isCoarse
                        ? "nchip nchip-coarse"
                        : "nchip nchip-present"
                    : mt.kind === "vital"
                      ? "nchip nchip-vital"
                      : mt.kind === "test"
                        ? "nchip nchip-test"
                        : mt.kind === "drug"
                          ? "nchip nchip-drug"
                          : mt.kind === "external_drug"
                            ? "nchip nchip-ext-drug"
                            : "nchip nchip-meta";
                const icon =
                  mt.kind === "finding"
                    ? curVal === "absent"
                      ? "−No"
                      : isCoarse
                        ? "~Basal"
                        : "+Sí"
                    : mt.kind === "vital"
                      ? "🩺"
                      : mt.kind === "test"
                        ? "🧪"
                        : mt.kind === "drug" || mt.kind === "external_drug"
                          ? "💊"
                          : mt.kind === "tempo"
                            ? "⏱"
                            : "👤";
                const shortLbl = mt.label_es.length > 48 ? `${mt.label_es.slice(0, 46)}…` : mt.label_es;
                const uniqueMentions =
                  mt.mentions && mt.mentions.length > 1
                    ? Array.from(new Set(mt.mentions.map((mn) => mn.matched_text)))
                    : [mt.matched_text];
                const quoteText = uniqueMentions.map((q) => `“${esc(q)}”`).join(" · ");
                const conflictBadge = mt.polarity_conflict
                  ? ` <span class="nchip-conflict" title="Aparecieron menciones opuestas en el relato; por seguridad clínica prevalece Presente (+Sí)">⚠</span>`
                  : "";
                const flipAttr =
                  mt.kind === "finding"
                    ? `data-narrative-flip="${esc(mt.id)}" title="Clic para cambiar entre Presente (+Sí) y Ausente (−No) · Detectado en: &quot;${esc(uniqueMentions.join(", "))}&quot;"`
                    : `title="Detectado en: &quot;${esc(uniqueMentions.join(", "))}&quot;"`;
                const hasDoc = Boolean(lookupSemiologyDoc(mt.kind, mt.id) || mt.kind === "finding" || mt.kind === "test" || mt.kind === "drug");
                const isInspected = intellisense.inspectedChip?.kind === mt.kind && intellisense.inspectedChip?.id === mt.id;
                const infoBtn = hasDoc
                  ? `<button type="button" class="nchip-info ${isInspected ? "active" : ""}" data-inspect-kind="${esc(mt.kind)}" data-inspect-id="${esc(mt.id)}" data-inspect-label="${esc(mt.label_es)}" data-inspect-text="${esc(uniqueMentions.join(" · "))}" aria-label="Ver definición semiológica de ${esc(shortLbl)}" title="Ver explicación semiológica">ⓘ</button>`
                  : "";
                const pullCluster = isCoarse ? getSemiologyPullClusterForConcept(mt.id) : null;
                const pullQuickBtn = pullCluster
                  ? `<button type="button" class="nchip-pull" data-open-pull-cluster="${esc(pullCluster.cluster_id)}" data-pull-span-start="${mt.start}" data-pull-span-end="${mt.end}" title="Precisar con signos objetivos de ${esc(pullCluster.short_label_es)}">🩺 Precisar</button>`
                  : "";
                return `
                  <span class="${cls}">
                    <button type="button" class="nchip-main" ${flipAttr}>
                      <span class="nchip-tag">${icon}</span>
                      <span>${esc(shortLbl)}${conflictBadge}</span>
                      <span class="nchip-quote">${quoteText}</span>
                    </button>
                    ${pullQuickBtn}
                    ${infoBtn}
                    <button type="button" class="nchip-x" data-dismiss-narrative="${esc(key)}" aria-label="Quitar ${esc(shortLbl)}" title="Quitar de la evaluación">×</button>
                  </span>`;
              })
              .join("")}
            ${manualFindings
              .map(([fid, fval]) => {
                const lbl = CATALOG_BY_ID.get(fid)?.label_es ?? fid;
                const shortLbl = lbl.length > 42 ? `${lbl.slice(0, 40)}…` : lbl;
                const fCls = fval === "absent" ? "nchip nchip-absent" : "nchip nchip-present";
                return `
                  <span class="${fCls}" title="Hallazgo cargado manualmente en checklist">
                    <button type="button" class="nchip-main" data-narrative-flip="${esc(fid)}">
                      <span class="nchip-tag">${fval === "absent" ? "−No" : "+Sí"}</span>
                      <span>${esc(shortLbl)}</span>
                    </button>
                    <button type="button" class="nchip-x" data-remove-manual-finding="${esc(fid)}" aria-label="Quitar ${esc(shortLbl)}" title="Quitar hallazgo">×</button>
                  </span>`;
              })
              .join("")}
            ${manualExtDrugs
              .map((ext) => {
                const atcLbl = ext.atc?.[0] ? ` · ${ext.atc[0]}` : "";
                return `
                  <span class="nchip nchip-ext-drug" title="Fármaco basal externo Tier-2 ATC (acoplado a matriz ATC)">
                    <span class="nchip-main" style="cursor:default;">
                      <span class="nchip-tag">💊 ATC</span>
                      <span>${esc(ext.name_es || ext.drug_id)}${esc(atcLbl)}</span>
                    </span>
                    <button type="button" class="nchip-x" data-remove-ext-drug="${esc(ext.drug_id)}" aria-label="Quitar ${esc(ext.name_es || ext.drug_id)}" title="Quitar fármaco basal">×</button>
                  </span>`;
              })
              .join("")}
            ${manualModifiers
              .map(([mk, mv]) => {
                const mLbl =
                  mk === "antineoplastic_therapy"
                    ? `Terapia: ${ANTINEOPLASTIC_THERAPY_LABELS[mv] ?? mv}`
                    : mk === "active_cancer"
                      ? "Cáncer activo"
                      : mk === "metastatic_cancer"
                        ? "Enfermedad metastásica"
                        : ANTECEDENT_FLAGS.find((a) => a.key === mk)?.label ?? `${mk}: ${mv}`;
                return `
                  <span class="nchip nchip-meta" title="Antecedente / terreno activo en Paso 1">
                    <span class="nchip-main" style="cursor:default;">
                      <span class="nchip-tag">👤 Terreno</span>
                      <span>${esc(mLbl)}</span>
                    </span>
                    <button type="button" class="nchip-x" data-remove-manual-mod="${esc(mk)}" aria-label="Quitar ${esc(mLbl)}" title="Quitar antecedente">×</button>
                  </span>`;
              })
              .join("")}
            ${
              manualTempo
                ? `<span class="nchip nchip-meta" title="Curso temporal ALICIA activo">
                     <span class="nchip-main" style="cursor:default;">
                       <span class="nchip-tag">⏱ Curso</span>
                       <span>${esc(ONSET_TEMPOS.find((t) => t.tempo_id === manualTempo)?.label_es ?? manualTempo)}</span>
                     </span>
                     <button type="button" class="nchip-x" data-remove-manual-tempo="1" aria-label="Quitar curso temporal" title="Quitar curso temporal">×</button>
                   </span>`
                : ""
            }
            ${manualDrugs
              .map((did) => {
                const nameEs = PASCAL_RX_DRUG_CATALOG[did]?.name_es ?? did;
                return `
                  <span class="nchip nchip-drug" title="Fármaco basal seleccionado manualmente en Paso 1 (acoplado a Concomitant Pascal)">
                    <span class="nchip-main" style="cursor:default;">
                      <span class="nchip-tag">💊 Manual</span>
                      <span>${esc(nameEs)}</span>
                    </span>
                    <button type="button" class="nchip-x" data-remove-manual-drug="${esc(did)}" aria-label="Quitar fármaco basal ${esc(nameEs)}" title="Quitar fármaco basal">×</button>
                  </span>`;
              })
              .join("")}
            ${manualAllergies
              .map(
                (aid) => `
                  <span class="nchip nchip-drug" title="Alergia activa seleccionada manualmente en Paso 1">
                    <span class="nchip-main" style="cursor:default;">
                      <span class="nchip-tag">⚠ Alergia</span>
                      <span>${esc(aid.replace(/_/g, " "))}</span>
                    </span>
                    <button type="button" class="nchip-x" data-remove-manual-allergy="${esc(aid)}" aria-label="Quitar alergia ${esc(aid)}" title="Quitar alergia">×</button>
                  </span>`,
              )
              .join("")}
          </div>
        </div>`
      : state.narrativeText.trim().length >= 8
        ? `<div class="small muted" style="margin-top:6px;">Todavía sin términos semiológicos reconocidos — probá escribir ≥3 letras para abrir el diccionario (<span class="is-kbd">Ctrl+Espacio</span> para ENBS), signos vitales (<code>SpO2 89%</code>, <code>TA 85/50</code>, <code>38.8 °C</code>), tiempos o fármacos.</div>`
        : `<div class="small muted" style="margin-top:6px;">Diccionario semiológico estilo VS Code (733 términos en 16 especialidades) + reconocimiento offline de síntomas, <strong>negaciones</strong> (<em>“sin fiebre”</em>, <em>“niega rigidez de nuca”</em>), vitales, curso ALICIA, estudios y medicación para <strong>Concomitant Pascal</strong>.</div>`;

  // Suggested Chief Complaint quick-focus chip if narrative inferred one while in open pool
  const ccHintHtml =
    state.chiefComplaintId === "cc_open_pool" && state.narrativeSuggestedCcs.length > 0
      ? `<div class="small" style="margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
           <span class="muted"><strong>Motivo detectado:</strong></span>
           ${state.narrativeSuggestedCcs
             .slice(0, 3)
             .map((ccId) => {
               const cc = CHIEF_COMPLAINTS.find((c) => c.complaint_id === ccId);
               return cc
                 ? `<button type="button" class="chip" data-cc="${esc(ccId)}" title="Enfocar checklist en este motivo (sin visión de túnel)">🎯 ${esc(cc.label_es)}</button>`
                 : "";
             })
             .join("")}
         </div>`
      : "";

  // Progressive ENBS Semiology Refinement Strip (top 4 undone high-ENBS findings!)
  const refineItems =
    (activeMatches.length > 0 || res.active_hypotheses.length > 0)
      ? res.recommended_pool_findings
          .filter((f) => !(f.concept_id in state.conceptFindings) && f.joint_enbs_clu > 0)
          .slice(0, 4)
      : [];

  const enbsStripHtml =
    refineItems.length > 0
      ? `<div class="enbs-refine-strip">
          <div class="enbs-refine-head">
            <span>🎯 Refinar semiología de mayor valor diagnóstico (Blackwell ENBS)</span>
            <label class="enbs-refine-toggle">
              <input type="checkbox" id="chk-enbs-append-text" ${state.narrativeAppendRefinements ? "checked" : ""} />
              Redactar en texto
            </label>
          </div>
          <div class="enbs-refine-row">
            ${refineItems
              .map((rf) => {
                const shortLbl = rf.label_es.length > 34 ? `${rf.label_es.slice(0, 32)}…` : rf.label_es;
                return `
                  <span class="enbs-chip" title="${esc(rf.label_es)} (${fmtClu(rf.joint_enbs_clu)})">
                    <span>${esc(shortLbl)}</span>
                    <span class="voi-enbs" style="font-size:0.68rem;">+${rf.joint_enbs_clu.toFixed(1)}</span>
                    <button type="button" class="enbs-chip-btn yes" data-enbs-refine="${esc(rf.concept_id)}" data-enbs-val="present">+Sí</button>
                    <button type="button" class="enbs-chip-btn no" data-enbs-refine="${esc(rf.concept_id)}" data-enbs-val="absent">−No</button>
                  </span>`;
              })
              .join("")}
          </div>
        </div>`
      : "";

  return chipsHtml + ccHintHtml + enbsStripHtml;
}

function renderOmniboxResultsHtml(res, activeCc) {
  const rawQ = state.omniboxSearch.trim();
  const normOmni = normalizeSearch(rawQ);
  if (normOmni.length < 2) return "";

  const sugResp = suggestClinicalTerms(rawQ, rawQ.length, ENGINE_CUBE, {
    ...buildIntelliSenseContext(false, {
      maxResults: 8,
      includeZeroQueryProactive: false,
      includeSpecificCatalog: true,
      allowedCategories: undefined,
      minQueryLength: 2,
    }),
  });

  const matchedConcepts = [];
  const seen = new Set();
  for (const s of sugResp.suggestions) {
    if (s.kind !== "finding" && s.kind !== "test") continue;
    if (seen.has(s.id)) continue;
    const cat = CATALOG_BY_ID.get(s.id);
    if (!cat) continue;
    seen.add(s.id);
    matchedConcepts.push(cat);
    if (matchedConcepts.length >= 6) break;
  }

  if (matchedConcepts.length === 0) {
    return `<p class="small muted" style="margin:6px 0 0;">Sin hallazgos o tests que coincidan con "${esc(state.omniboxSearch)}" en ${esc(SETTING_LABELS[state.setting])}.</p>`;
  }

  return `<div class="omnibox-results">
    ${matchedConcepts
      .map((c) =>
        c.kind === "finding"
          ? renderFindingRow(c, isConceptInChiefComplaint(c, activeCc), res.vitals_summary.derived_concept_findings)
          : `<div class="concept-item">
               <div class="concept-name">${esc(c.label_es)} <span class="pill pill-blue">Test</span></div>
               ${renderTestControlBlock(c)}
             </div>`,
      )
      .join("")}
  </div>`;
}

function mountExplorerShell(root) {
  root.innerHTML = `
    <div id="explorer-shell-root">
      <div id="pulse-bar-host"></div>

      <section id="narrative-hero-shell" class="card narrative-hero-card" style="margin-bottom:14px;">
        <div id="narrative-header-meta"></div>
        <div class="narrative-editor-frame" id="narrative-editor-frame">
          <div class="narrative-editor-stack">
            <div class="caret-mirror-wrap" aria-hidden="true">
              <div id="narrative-caret-mirror" class="caret-mirror"></div>
            </div>
            <div id="narrative-backdrop" class="narrative-backdrop" aria-hidden="true"></div>
            <textarea
              id="clinical-narrative-input"
              class="narrative-textarea"
              rows="3"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded="false"
              autocomplete="off"
              autocorrect="off"
              spellcheck="false"
              placeholder="Escribí aquí la enfermedad actual... Ej: 'Paciente con disuria, dolor abdominal agudo, fiebre, urgencia miccional, con 48 horas de evolución.'"
            >${esc(state.narrativeText)}</textarea>
          </div>
          <div id="narrative-intellisense-host"></div>
          <div id="narrative-second-look-host"></div>
          <div id="semio-hover-cloud-host"></div>
        </div>
        <div id="narrative-feedback-tray"></div>
        <div id="narrative-term-inspector"></div>
      </section>

      <section class="card" style="margin-bottom:14px;">
        <div id="explorer-context-header"></div>
        <div style="margin-top:10px;">
          <input
            id="explorer-omnibox"
            class="search-input"
            type="search"
            autocomplete="off"
            placeholder="⚡ Entrada rápida (prefix + tolerancia a typos + ENBS): rales, pvy, ortop, bnp, phq9, hempot, convulsion..."
            value="${esc(state.omniboxSearch)}"
          />
          <div id="explorer-omnibox-results"></div>
        </div>
      </section>

      <div class="explorer-grid">
        <section class="card" id="explorer-step-host"></section>
        <div id="explorer-results-host"></div>
      </div>
    </div>
  `;

  bindPersistentExplorerInputEvents();
}

function renderExplorerDynamicZones() {
  const shell = document.getElementById("explorer-shell-root");
  if (!shell) return;

  const t0 = performance.now();
  const res = evaluateExplorerPool(ENGINE_CUBE, state.setting, {
    conceptFindings: state.conceptFindings,
    conceptTests: state.conceptTests,
    patientModifiers: state.patientModifiers,
    perDiseaseCriteria: state.perDiseaseCriteria,
    chiefComplaintId: state.chiefComplaintId,
    demographics: state.demographics,
    bedsideVitals: state.bedsideVitals,
    abcdeFlags: state.abcdeFlags,
    onsetTempo: state.onsetTempo,
    informantReliability: state.informantReliability,
    baselineDrugIds: Array.from(state.baselineDrugIds),
    baselineExternalDrugs: Array.from(state.baselineExternalDrugs.values()),
    allergies: Array.from(state.allergies),
    compiledIndex: COMPILED_INDEX,
    useFastIndex: true,
  });
  intellisense.lastPoolRes = res;
  state.lastDerivedCriteria = res.derived_criteria_prefill ?? {};
  const elapsedMs = (performance.now() - t0).toFixed(2);
  const cov = res.semiology_coverage;
  const objTotal = cov.objective_vitals_count + cov.objective_physical_count;
  const totalEntered = cov.active_antecedents_count + cov.subjective_count + objTotal + cov.tests_count;
  const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === res.chief_complaint_id);

  // Preserve step panel scroll & ANY focused dynamic input across re-renders (vitals, demographics, tests, search)
  const stepHost = document.getElementById("explorer-step-host");
  const prevList = stepHost?.querySelector(".concept-list");
  const savedScrollTop = prevList && lastStepRendered === state.explorerStep ? prevList.scrollTop : 0;
  const activeEl = document.activeElement;
  let savedFocusSelector = null;
  let savedSelStart = null;
  if (activeEl && activeEl !== document.body && activeEl.id !== "clinical-narrative-input" && activeEl.id !== "explorer-omnibox") {
    if (activeEl.id) savedFocusSelector = `#${CSS.escape(activeEl.id)}`;
    else if (activeEl.dataset?.vital) savedFocusSelector = `[data-vital="${CSS.escape(activeEl.dataset.vital)}"]`;
    else if (activeEl.dataset?.demo) savedFocusSelector = `[data-demo="${CSS.escape(activeEl.dataset.demo)}"]`;
    else if (activeEl.dataset?.numTest) savedFocusSelector = `[data-num-test="${CSS.escape(activeEl.dataset.numTest)}"]`;
    else if (activeEl.dataset?.deltaT0) savedFocusSelector = `[data-delta-t0="${CSS.escape(activeEl.dataset.deltaT0)}"]`;
    else if (activeEl.dataset?.deltaT1) savedFocusSelector = `[data-delta-t1="${CSS.escape(activeEl.dataset.deltaT1)}"]`;
    if (savedFocusSelector && typeof activeEl.selectionStart === "number") {
      savedSelStart = activeEl.selectionStart;
    }
  }
  lastStepRendered = state.explorerStep;

  // 1. Pulse bar
  const topHyp = res.active_hypotheses[0];
  const statCount = res.mandatory_stat_actions.length;
  const pulseHost = document.getElementById("pulse-bar-host");
  if (pulseHost) {
    pulseHost.innerHTML = `
      <div class="sticky-pulse-bar" role="status" aria-live="polite">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
          <span class="pulse-dot" style="background:${statCount > 0 ? "#dc2626" : topHyp ? topHyp.pascal_badge.color_hex : "#94a3b8"};"></span>
          <div style="min-width:0;">
            <div style="font-size:0.78rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${
                statCount > 0
                  ? `⚡ ${statCount} alerta(s) STAT · ${topHyp ? esc(topHyp.name_es) : "Ver protocolo"}`
                  : topHyp
                    ? `#1 ${esc(topHyp.name_es)} (${fmtIntervalPct(topHyp.posterior_probability)})`
                    : `0 hallazgos · ${res.evaluated_pool_size} dx en pool`
              }
            </div>
            <div class="small muted" style="font-size:0.7rem;">
              ${res.active_hypotheses.length} activa(s) · EVPI ${res.total_active_evpi_clu.toFixed(1)} CLU
            </div>
          </div>
        </div>
        <a href="#explorer-results" class="btn btn-sm btn-primary" style="text-decoration:none;white-space:nowrap;">Ver dx ↓</a>
      </div>
    `;
  }

  // 2. Narrative header meta & feedback tray (NEVER destroys <textarea>!)
  const metaHost = document.getElementById("narrative-header-meta");
  if (metaHost) metaHost.innerHTML = renderNarrativeHeaderMeta(res, totalEntered);

  const trayHost = document.getElementById("narrative-feedback-tray");
  if (trayHost) trayHost.innerHTML = renderNarrativeFeedbackTray(res);
  renderNarrativeTermInspector();

  syncNarrativeBackdrop();
  renderSecondLookStrip();

  // 3. Context header & Omnibox results (NEVER destroys #explorer-omnibox!)
  const ctxHost = document.getElementById("explorer-context-header");
  if (ctxHost) {
    ctxHost.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <p class="section-label" style="margin-bottom:3px;">Modo Explorador Semiológico · Pool Completo PASCAL-Dx v6.1</p>
          <div class="small muted">
            <strong>${esc(SETTING_LABELS[state.setting])}</strong> · Motivo: <strong>${esc(activeCc?.label_es ?? "Exploración abierta")}</strong>
            ${state.onsetTempo !== "unknown" ? ` · Curso: <strong>${esc(ONSET_TEMPOS.find((t) => t.tempo_id === state.onsetTempo)?.label_es ?? state.onsetTempo)}</strong>` : ""}
          </div>
        </div>
        <details>
          <summary style="font-size:0.8rem;">Casos Demo estructurados (${EXPLORER_PRESETS.length})</summary>
          <div class="chip-row" style="margin-top:8px;">
            ${EXPLORER_PRESETS.map((p) => `<button type="button" class="chip chip-preset" data-preset="${esc(p.id)}">${esc(p.label)}</button>`).join("")}
          </div>
        </details>
      </div>
    `;
  }

  const omniResultsHost = document.getElementById("explorer-omnibox-results");
  if (omniResultsHost) omniResultsHost.innerHTML = renderOmniboxResultsHtml(res, activeCc);

  // 4. Left column: Semiology-First Propedeutic Steps
  if (stepHost) {
    stepHost.innerHTML = `
      <div class="semio-steps" role="tablist" aria-label="Pasos de la Historia Clínica Semiológica">
        <button class="semio-step-btn ${state.explorerStep === "antecedents" ? "active" : ""}" data-explorer-step="antecedents">
          <span>1. Antec. y Motivo</span>
          <span class="step-cnt">${cov.active_antecedents_count} terreno/Rx</span>
        </button>
        <button class="semio-step-btn ${state.explorerStep === "subjective" ? "active" : ""}" data-explorer-step="subjective">
          <span>2. Subjetiva</span>
          <span class="step-cnt">${cov.subjective_count} dato(s)</span>
        </button>
        <button class="semio-step-btn ${state.explorerStep === "objective" ? "active" : ""}" data-explorer-step="objective">
          <span>3. Objetiva</span>
          <span class="step-cnt">${objTotal} vital/signo</span>
        </button>
        <button class="semio-step-btn ${state.explorerStep === "tests" ? "active" : ""}" data-explorer-step="tests">
          <span>4. Tests (ENBS)</span>
          <span class="step-cnt">${cov.tests_count} cargado(s)</span>
        </button>
      </div>
      ${renderExplorerStepPanel(res)}
    `;
  }

  // 5. Right column: Live Statistical Reasoning Output
  const statBanner =
    res.mandatory_stat_actions.length > 0
      ? `<div class="alert-box alert-stat">
          <strong>⚡ Carril STAT (Acciones obligatorias minuto 0 / seguridad basal):</strong>
          <ul style="margin:6px 0 0 18px;padding:0;">
            ${res.mandatory_stat_actions
              .map((sa) => `<li><strong>${esc(sa.name)}</strong> (${sa.turnaround_hours} h): ${esc(sa.reason_es)}</li>`)
              .join("")}
          </ul>
        </div>`
      : "";

  const coexistBanner =
    res.coexistence_alerts.length > 0
      ? res.coexistence_alerts
          .map(
            (al) => `
          <div class="alert-box alert-coexist">
            <strong>⚠ Posible coexistencia simultánea (${al.diseases.map((d) => esc(ENGINE_CUBE.diseases[d]?.name_es ?? d)).join(" + ")}):</strong><br/>
            ${esc(al.clinical_note_es)}
          </div>`,
          )
          .join("")
      : "";

  const topSubj = res.recommended_pool_subjective[0];
  const topObj = res.recommended_pool_objective[0];
  const topTest = res.recommended_pool_tests[0];

  const nextActionStrip = `
    <section class="card" style="margin-bottom:14px;border-color:#99f6e4;background:#fcfffe;">
      <div class="card-title">
        <span>Guía estadística en tiempo real (Máximo ENBS en CLU)</span>
        <span class="pill pill-teal">Incertidumbre EVPI: ${res.total_active_evpi_clu.toFixed(2)} CLU</span>
      </div>
      <div class="kv-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">PREGUNTAR (SUBJETIVA)</div>
          ${
            topSubj
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topSubj.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topSubj.joint_enbs_clu)}</span>
                   <div class="tri-toggle">
                     <button class="tri-btn" data-finding="${esc(topSubj.concept_id)}" data-val="present">+Sí</button>
                     <button class="tri-btn" data-finding="${esc(topSubj.concept_id)}" data-val="absent">−No</button>
                   </div>
                 </div>`
              : `<div class="small muted">Anamnesis cubierta</div>`
          }
        </div>
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">EXAMINAR (OBJETIVA)</div>
          ${
            topObj
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topObj.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topObj.joint_enbs_clu)}</span>
                   <div class="tri-toggle">
                     <button class="tri-btn" data-finding="${esc(topObj.concept_id)}" data-val="present">+Sí</button>
                     <button class="tri-btn" data-finding="${esc(topObj.concept_id)}" data-val="absent">−No</button>
                   </div>
                 </div>`
              : `<div class="small muted">Examen físico cubierto</div>`
          }
        </div>
        <div class="kv-box">
          <div class="small muted" style="font-weight:800;">ESTUDIO ÓPTIMO (TESTS)</div>
          ${
            topTest
              ? `<div style="font-weight:700;font-size:0.82rem;margin:3px 0;">${esc(topTest.label_es)}</div>
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                   <span class="voi-enbs">${fmtClu(topTest.joint_enbs_clu)} · ${topTest.turnaround_hours}h</span>
                   <button class="btn btn-sm" data-explorer-step="tests">Cargar →</button>
                 </div>`
              : `<div class="small muted">Sin estudios pendientes</div>`
          }
        </div>
      </div>
    </section>
  `;

  const resultsHost = document.getElementById("explorer-results-host");
  if (resultsHost) {
    resultsHost.innerHTML = `
      <div id="explorer-results">
        ${statBanner}
        ${coexistBanner}
        ${nextActionStrip}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <p class="section-label" style="margin:0;">
            Diagnósticos posibles del pool (${res.active_hypotheses.length} activos de ${res.evaluated_pool_size} · ${elapsedMs} ms)
          </p>
          <span class="small mono muted">SHA-256: ${esc(res.audit_envelope.output_sha256_prefix)}</span>
        </div>

        ${
          res.active_hypotheses.length === 0
            ? `<div class="alert-box alert-info">
                <strong>Inicio limpio · Zero-Evidence Guardrail activo (0 hallazgos ingresados):</strong><br/>
                Escribí la <strong>Enfermedad Actual</strong> arriba (con Clinical IntelliSense), elegí contexto en <strong>1. Antec. y Motivo</strong>, o probá un ejemplo rápido.
              </div>`
            : res.active_hypotheses.map((h, i) => renderHypothesisCard(h, i, false, res)).join("")
        }

        ${
          res.ruled_out_hypotheses.length > 0
            ? `<details open>
                <summary>Descartados por la evidencia ingresada (${res.ruled_out_hypotheses.length})</summary>
                <div style="margin-top:10px;">
                  ${res.ruled_out_hypotheses.map((h) => renderHypothesisCard(h, null, true, res)).join("")}
                </div>
              </details>`
            : ""
        }

        ${
          res.background_hypotheses.length > 0
            ? `<details>
                <summary>Resto del pool en ${esc(SETTING_LABELS[state.setting])} sin evidencia ingresada (${res.background_hypotheses.length})</summary>
                <div style="margin-top:10px;">
                  ${res.background_hypotheses
                    .slice(0, 25)
                    .map(
                      (h) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 4px;border-bottom:1px solid var(--border);gap:8px;flex-wrap:wrap;">
                      <div>
                        <span class="pill pill-slate mono">${esc(h.icd11_code)}</span>
                        <strong style="margin-left:6px;font-size:0.86rem;">${esc(h.name_es)}</strong>
                        <span class="small muted" style="margin-left:6px;">Pre-test ${fmtIntervalPct(h.pretest_probability)}</span>
                      </div>
                      <button class="btn btn-sm" data-open-disease="${esc(h.disease_id)}" data-open-section="overview">Ver Ficha</button>
                    </div>`,
                    )
                    .join("")}
                  ${
                    res.background_hypotheses.length > 25
                      ? `<div class="small muted" style="padding:10px 4px;">Mostrando las 25 prioridades basales principales de ${res.background_hypotheses.length}. Usá la Biblioteca para explorar el cubo completo.</div>`
                      : ""
                  }
                </div>
              </details>`
            : ""
        }
      </div>
    `;
  }

  // Bind events strictly inside dynamic zones (NEVER re-binding persistent textarea or omnibox!)
  bindDynamicExplorerEvents();

  const nextList = stepHost?.querySelector(".concept-list");
  if (nextList && savedScrollTop > 0) nextList.scrollTop = savedScrollTop;
  if (savedFocusSelector) {
    const nextFocused = shell.querySelector(savedFocusSelector);
    if (nextFocused && typeof nextFocused.focus === "function") {
      nextFocused.focus();
      if (savedSelStart !== null && typeof nextFocused.setSelectionRange === "function") {
        try {
          nextFocused.setSelectionRange(savedSelStart, savedSelStart);
        } catch {
          // number/select inputs don't support setSelectionRange
        }
      }
    }
  }
}

function renderDiseaseDetail(disease) {
  syncRegistriesFromShardStore();
  const idxMeta = LIBRARY_INDEX_BY_ID.get(disease.id);
  const vectorMatLabel = idxMeta?.vector_maturity ?? disease.declared_maturity_tier;
  if (!disease.evolution || !disease.clinical_overview?.resumen_clinico) {
    return `
      <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <button class="btn btn-sm" id="btn-back-library">← Volver a la Biblioteca</button>
        <button class="btn btn-sm btn-primary" id="btn-jump-explorer">Evaluar en Modo Explorador →</button>
      </div>
      <section class="card">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
          <span class="pill pill-teal mono">CIE-11 ${esc(disease.taxonomy.icd11.code)}</span>
          <span class="pill pill-slate">Cap. ${esc(disease.taxonomy.icd11.chapter_code)}</span>
          <span class="pill pill-teal">${esc(vectorMatLabel)}</span>
        </div>
        <h2 style="margin:0 0 8px;font-size:1.25rem;">${esc(disease.name_es)}</h2>
        ${
          state.shardLoadError
            ? `<div class="alert-box alert-coexist">${esc(state.shardLoadError)}</div>`
            : `<p class="small muted" style="margin:0;">Cargando ficha clínica completa del capítulo CIE-11 ${esc(disease.taxonomy.icd11.chapter_code)} (epidemiología, guías, criterios y posología)…</p>`
        }
      </section>
    `;
  }
  const ov = disease.clinical_overview;
  const evo = disease.evolution;
  const sec = state.diseaseSection;
  const diseaseGuidelines = collectDiseaseGuidelines(disease);

  let bodyHtml = "";

  if (sec === "overview") {
    bodyHtml = `
      <div class="card">
        <p class="section-label">Descripción clínica breve (Nivel Pascal Clínico)</p>
        <p style="margin:0 0 12px;line-height:1.55;font-size:0.93rem;">${esc(ov.resumen_clinico)}</p>
        <div class="kv-grid">
          <div class="kv-box">
            <p class="section-label">Epidemiología clave</p>
            ${esc(ov.epidemiologia_clave)}
          </div>
          <div class="kv-box">
            <p class="section-label">Fisiopatología esencial</p>
            ${esc(ov.fisiopatologia_esencial)}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="kv-grid">
          <div class="kv-box">
            <p class="section-label">Factores de riesgo</p>
            <ul style="margin:0;padding-left:18px;">${(ov.factores_de_riesgo ?? []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
          <div class="kv-box">
            <p class="section-label">Perlas clínicas</p>
            <ul style="margin:0;padding-left:18px;">${ov.perlas_clinicas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
          <div class="kv-box" style="background:#fffbeb;border-color:#fde68a;">
            <p class="section-label" style="color:#b45309;">Trampas diagnósticas</p>
            <ul style="margin:0;padding-left:18px;">${ov.trampas_diagnosticas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>

      <div class="card">
        <p class="section-label">Diagnósticos diferenciales clave</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ov.diagnosticos_diferenciales
            .map((df) => {
              const inCube = df.disease_id && ENGINE_CUBE.diseases[df.disease_id];
              return `
              <div class="kv-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <span class="pill pill-slate mono">${esc(df.icd11_code || "CIE-11")}</span>
                  <strong style="margin-left:6px;">${esc(df.name_es)}</strong>
                  <div class="small muted" style="margin-top:4px;">${esc(df.distinguishing_clue)}</div>
                </div>
                ${inCube ? `<button class="btn btn-sm" data-open-disease="${esc(df.disease_id)}" data-open-section="overview">Abrir ficha</button>` : ""}
              </div>`;
            })
            .join("")}
        </div>
      </div>
    `;
  } else if (sec === "findings") {
    bodyHtml = `
      <div class="card" style="overflow-x:auto;">
        <p class="section-label">Semiología cuantitativa (${disease.signs_and_symptoms.length} signos y síntomas)</p>
        <table class="data-table">
          <thead>
            <tr><th>Tipo / Signo o Síntoma</th><th>Fase / Frecuencia</th><th>LR+ (credal)</th><th>LR− (credal)</th><th>Grado / Perla</th></tr>
          </thead>
          <tbody>
            ${disease.signs_and_symptoms
              .map((f) => {
                const kindLabel =
                  f.kind === "symptom" ? "Subjetiva" : f.kind === "vital_sign" ? "Vitales" : "Ex. Físico";
                return `
              <tr>
                <td>
                  <span class="pill pill-blue" style="margin-bottom:4px;">${kindLabel}</span><br/>
                  <strong>${esc(f.name)}</strong>
                  ${f.is_red_flag ? `<div><span class="pill pill-red" style="margin-top:4px;">Bandera roja</span></div>` : ""}
                </td>
                <td>${esc(f.phase)}<br/><span class="muted">${esc(f.frequency)}</span></td>
                <td class="mono">${fmtIntervalLr(f.lr_pos)}</td>
                <td class="mono">${fmtIntervalLr(f.lr_neg)}</td>
                <td>
                  <span class="pill pill-slate">GRADE ${esc(f.evidence_grade)}</span>
                  <div class="small muted" style="margin-top:4px;">${esc(f.clinical_pearl || "")}</div>
                </td>
              </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } else if (sec === "tests") {
    bodyHtml = `
      ${disease.hypothesis_validation_tests
        .map(
          (t) => `
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:0.96rem;">${esc(t.name)}</h3>
          <div class="chip-row">
            <span class="pill pill-teal">${esc(t.role)}</span>
            <span class="pill pill-slate">${t.turnaround_hours} h</span>
            <span class="pill pill-slate">${esc(t.invasiveness)}</span>
            <span class="pill pill-blue">GRADE ${esc(t.evidence_grade)} · ${esc(t.evidence_origin)}</span>
            ${(t.guideline_refs ?? []).map((gid) => renderGuidelinePill(gid)).join("")}
          </div>
          <p class="small" style="margin:10px 0 8px;"><strong>Hallazgo esperado:</strong> ${esc(t.expected_findings)}</p>
          <div class="kv-grid">
            <div class="kv-box">
              <strong>LR+:</strong> <span class="mono">${fmtIntervalLr(t.lr_pos)}</span><br/>
              <strong>LR−:</strong> <span class="mono">${fmtIntervalLr(t.lr_neg)}</span>
            </div>
            <div class="kv-box">
              <strong>Sensibilidad:</strong> ${t.sensitivity ? `${fmtPct(t.sensitivity.low)}–${fmtPct(t.sensitivity.high)}` : "N/A (seguridad basal)"}<br/>
              <strong>Especificidad:</strong> ${t.specificity ? `${fmtPct(t.specificity.low)}–${fmtPct(t.specificity.high)}` : "N/A"}
            </div>
          </div>
          ${
            t.strata && t.strata.length > 0
              ? `<div style="overflow-x:auto;margin-top:10px;">
                  <table class="data-table">
                    <thead><tr><th>Estrato SSLR</th><th>SSLR credal</th><th>P(est|D+)</th><th>P(est|D−)</th></tr></thead>
                    <tbody>
                      ${t.strata
                        .map(
                          (st) => `
                        <tr>
                          <td><strong>${esc(st.label)}</strong></td>
                          <td class="mono">${fmtIntervalLr(st.sslr)}</td>
                          <td class="mono">${fmtPct(st.p_given_disease)}</td>
                          <td class="mono">${fmtPct(st.p_given_no_disease)}</td>
                        </tr>`,
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>`
              : ""
          }
          ${t.limitations_and_pitfalls ? `<p class="small muted" style="margin:8px 0 0;"><strong>Limitaciones:</strong> ${esc(t.limitations_and_pitfalls)}</p>` : ""}
          ${t.source_ref ? `<p class="small muted" style="margin:4px 0 0;"><strong>Fuente:</strong> ${esc(t.source_ref)}</p>` : ""}
        </div>`,
        )
        .join("")}
    `;
  } else if (sec === "criteria") {
    const crits = disease.diagnostic_criteria ?? [];
    // Unified Criteria State (UX-1): merge auto-derived answers from Explorer with manual overrides!
    const derivedForDisease = state.lastDerivedCriteria[disease.id] ?? {};
    const manualForDisease = state.perDiseaseCriteria[disease.id] ?? {};

    bodyHtml = crits
      .map((c) => {
        const validIds = new Set(c.items.map((it) => it.id));
        const ansMap = {};
        for (const it of c.items) {
          if (manualForDisease[it.id] !== undefined) ansMap[it.id] = manualForDisease[it.id];
          else if (derivedForDisease[it.id] !== undefined && validIds.has(it.id)) ansMap[it.id] = derivedForDisease[it.id];
        }
        const ev = evaluateDiagnosticCriteria(disease, c.id, ansMap);
        const statusClass =
          ev.status === "DETERMINATE"
            ? "pill-teal"
            : ev.status === "INDETERMINATE_MISSING_ITEMS"
              ? "pill-amber"
              : "pill-slate";
        return `
          <div class="card">
            <div class="card-title">
              <span>${esc(c.name)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${c.source_guideline_ref ? renderGuidelinePill(c.source_guideline_ref) : ""}
                <span class="pill ${statusClass}">${esc(ev.status)}</span>
              </div>
            </div>
            <p class="small muted" style="margin:0 0 10px;">${esc(c.summary)}</p>
            <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
              ${c.items
                .map((it) => {
                  const v = ansMap[it.id] ?? "unknown";
                  const isAutoFromExplorer = manualForDisease[it.id] === undefined && derivedForDisease[it.id] !== undefined;
                  return `
                  <div class="concept-item ${v !== "unknown" ? "has-value" : ""}">
                    <div class="concept-header">
                      <div class="concept-name">
                        ${esc(it.label)}
                        ${it.points !== undefined ? `<span class="pill pill-slate" style="margin-left:5px;">+${it.points} pt</span>` : ""}
                        ${isAutoFromExplorer ? `<span class="pill pill-teal" style="margin-left:5px;">desde Explorador</span>` : ""}
                      </div>
                      <div class="tri-toggle">
                        <button class="tri-btn ${v === "true" ? "on-pos" : ""}" data-def-disease="${esc(disease.id)}" data-def-item="${esc(it.id)}" data-def-val="true">Sí</button>
                        <button class="tri-btn ${v === "false" ? "on-neg" : ""}" data-def-disease="${esc(disease.id)}" data-def-item="${esc(it.id)}" data-def-val="false">No</button>
                        <button class="tri-btn ${v === "unknown" ? "on-unk" : ""}" data-def-disease="${esc(disease.id)}" data-def-item="${esc(it.id)}" data-def-val="unknown">Desc.</button>
                      </div>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>
            <div class="kv-box" style="background:#f0fdfa;border-color:#99f6e4;">
              ${ev.score_interval ? `<div><strong>Puntaje (No-Imputación):</strong> <span class="mono">[${ev.score_interval.low}, ${ev.score_interval.high}]</span></div>` : ""}
              <div><strong>Clasificaciones confirmadas:</strong> ${ev.matched_classifications.length ? esc(ev.matched_classifications.join(" · ")) : "Ninguna todavía"}</div>
              <div><strong>Clasificaciones posibles:</strong> ${ev.possible_classifications.length ? esc(ev.possible_classifications.join(" · ")) : "No cumple"}</div>
              ${ev.missing_item_ids.length ? `<div class="small muted" style="margin-top:4px;">Ítems desconocidos: ${ev.missing_item_ids.map((x) => `<code>${esc(x)}</code>`).join(", ")}</div>` : ""}
              ${ev.recommended_actions.length ? `<div style="margin-top:6px;"><strong>Conducta:</strong> ${esc(ev.recommended_actions.join(" | "))}</div>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  } else if (sec === "evolution") {
    bodyHtml = `
      <div class="card">
        <div class="kv-grid">
          <div class="kv-box" style="background:#fef2f2;border-color:#fecaca;">
            <p class="section-label" style="color:#991b1b;">Historia natural sin tratamiento</p>
            ${esc(evo.natural_history_untreated)}
          </div>
          <div class="kv-box" style="background:#f0fdfa;border-color:#99f6e4;">
            <p class="section-label" style="color:#0f766e;">Curso esperado con tratamiento</p>
            ${esc(evo.expected_course_treated)}
          </div>
        </div>
        <div class="kv-box" style="margin-top:10px;">
          <p class="section-label">Pronóstico</p>
          ${esc(evo.prognosis)}
        </div>
      </div>

      ${
        (evo.stages_or_phenotypes?.length ?? 0) > 0 || (evo.escalation_or_hospitalization_criteria?.length ?? 0) > 0
          ? `<div class="card">
              <div class="kv-grid">
                ${
                  (evo.stages_or_phenotypes?.length ?? 0) > 0
                    ? `<div class="kv-box">
                        <p class="section-label">Estadios / Fenotipos clínicos</p>
                        <ul style="margin:0;padding-left:18px;">${evo.stages_or_phenotypes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
                      </div>`
                    : ""
                }
                ${
                  (evo.escalation_or_hospitalization_criteria?.length ?? 0) > 0
                    ? `<div class="kv-box" style="background:#fffbeb;border-color:#fde68a;">
                        <p class="section-label" style="color:#b45309;">Criterios de escalamiento / internación / UCI</p>
                        <ul style="margin:0;padding-left:18px;">${evo.escalation_or_hospitalization_criteria.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
                      </div>`
                    : ""
                }
              </div>
              ${
                evo.follow_up_and_monitoring
                  ? `<div class="kv-box" style="margin-top:10px;">
                      <p class="section-label">Seguimiento y monitoreo clínico</p>
                      ${esc(evo.follow_up_and_monitoring)}
                    </div>`
                  : ""
              }
            </div>`
          : ""
      }

      <div class="card">
        <p class="section-label">Hitos temporales de respuesta</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${evo.response_milestones
            .map(
              (m) => `
            <div class="kv-box">
              <span class="pill pill-teal">${esc(m.timeframe)}</span>
              <div style="margin-top:6px;"><strong>Esperado:</strong> ${esc(m.expected_markers)}</div>
              <div class="small muted" style="margin-top:4px;"><strong>Si no responde:</strong> ${esc(m.action_if_no_response)}</div>
            </div>`,
            )
            .join("")}
        </div>
      </div>

      <div class="card">
        <p class="section-label">Complicaciones clave</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${evo.complications
            .map(
              (c) => `
            <div class="kv-box">
              <strong>${esc(c.name)}</strong>
              <span class="pill pill-amber" style="margin-left:6px;">${esc(c.timing)} · ${esc(c.severity)}</span>
              <div class="small muted" style="margin-top:4px;">${esc(c.clinical_clue)}</div>
            </div>`,
            )
            .join("")}
        </div>
      </div>
    `;
  } else if (sec === "treatment") {
    const schemes = disease.treatment_schemes ?? [];
    const scIdx = Math.min(state.selectedScenarioIdx, Math.max(0, schemes.length - 1));
    const scenario = schemes[scIdx];
    const lines = scenario?.lines ?? [];
    const lnIdx = Math.min(state.selectedLineIdx, Math.max(0, lines.length - 1));
    const line = lines[lnIdx];

    const baselineOrders = Array.from(state.baselineDrugIds)
      .map((id) => buildBaselineOrder(id))
      .filter(Boolean);

    const effWeight = state.demographics.weight_kg ?? state.patientWeightKg;
    const pkg =
      scenario && line
        ? compileTreatmentLineForPascalRx(disease, scenario.scenario_id, line.line_id, {
            baselineOrders,
            baselineExternalDrugs: Array.from(state.baselineExternalDrugs.values()),
            patientWeightKg: effWeight,
            cube: ENGINE_CUBE,
          })
        : null;

    const allDrugEntries = Object.entries(PASCAL_RX_DRUG_CATALOG).sort((a, b) => a[1].name_es.localeCompare(b[1].name_es));

    bodyHtml = `
      <div class="card">
        <p class="section-label">Escenario clínico</p>
        <div class="chip-row" style="margin-bottom:12px;">
          ${schemes
            .map((s, i) => `<button class="chip ${i === scIdx ? "active" : ""}" data-scen-idx="${i}">${esc(s.scenario_label)}</button>`)
            .join("")}
        </div>

        <p class="section-label">Líneas terapéuticas</p>
        <div class="chip-row" style="margin-bottom:12px;">
          ${lines
            .map((l, i) => `<button class="chip ${i === lnIdx ? "active" : ""}" data-line-idx="${i}">${esc(l.line_label)}</button>`)
            .join("")}
        </div>

        ${
          line
            ? `
          <div class="kv-box" style="margin-bottom:12px;">
            <div><strong>Criterio de selección:</strong> ${esc(line.selection_criteria)}</div>
            ${
              (line.non_pharmacological_measures?.length ?? 0) > 0
                ? `<div style="margin-top:6px;"><strong>Medidas no farmacológicas:</strong>
                    <ul style="margin:3px 0 0 18px;padding:0;">${line.non_pharmacological_measures.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
                  </div>`
                : ""
            }
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">
              ${line.guideline_recommendations
                .map((gr) => {
                  const classLvl = [gr.recommendation_class, gr.evidence_level ? `Evidencia ${gr.evidence_level}` : ""].filter(Boolean).join(" · ");
                  return `<div style="display:flex;flex-direction:column;gap:2px;">
                    ${renderGuidelinePill(gr.guideline_id, classLvl)}
                    ${gr.section_or_note ? `<span class="small muted" style="padding-left:4px;">${esc(gr.section_or_note)}</span>` : ""}
                  </div>`;
                })
                .join("")}
            </div>
          </div>

          ${line.regimen_drugs
            .map((dr) => {
              const linked = dr.pascal_concomitant_link.link_status === "linked_verified";
              const pos = dr.posology;
              return `
              <div class="kv-box" style="margin-bottom:10px;background:#ffffff;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <strong style="font-size:0.95rem;">${esc(dr.drug_name_es)}</strong>
                    <span class="small muted">(${esc(dr.drug_class)} · RxCUI ${esc(dr.rxcui)} · ATC ${esc(dr.atc.join(", "))})</span>
                  </div>
                  <span class="pill ${linked ? "pill-teal" : "pill-amber"}">
                    ${linked ? `✓ Enlazado PASCAL-Rx (${esc(dr.pascal_concomitant_link.pascal_rx_drug_id)})` : "Monografía PK pendiente"}
                  </span>
                </div>
                <div style="margin-top:8px;font-size:0.84rem;line-height:1.5;">
                  ${pos.loading_dose ? `<div><strong>Carga:</strong> ${esc(pos.loading_dose)}</div>` : ""}
                  <div><strong>Mantenimiento:</strong> ${esc(pos.maintenance_dose)} (${esc(pos.route.toUpperCase())} · ${esc(pos.frequency_label)})</div>
                  <div><strong>Duración:</strong> ${esc(pos.duration.label)}</div>
                  ${pos.titration_schedule ? `<div><strong>Titulación:</strong> ${esc(pos.titration_schedule)}</div>` : ""}
                  ${pos.tdm_target ? `<div style="color:#1d4ed8;"><strong>TDM objetivo:</strong> ${esc(pos.tdm_target)}</div>` : ""}
                  <div class="small muted" style="margin-top:5px;">
                    <strong>Renal:</strong> ${esc(pos.adjustments.renal)} · <strong>Hepático:</strong> ${esc(pos.adjustments.hepatic)}<br/>
                    <strong>Adulto mayor/frágil:</strong> ${esc(pos.adjustments.elderly_frail)} · <strong>Embarazo/lactancia:</strong> ${esc(pos.adjustments.pregnancy_lactation)}
                    ${pos.adjustments.weight_or_pgx ? `<br/><strong>Peso / Farmacogenética (PGx):</strong> ${esc(pos.adjustments.weight_or_pgx)}` : ""}
                  </div>
                </div>
              </div>`;
            })
            .join("")}
        `
            : ""
        }
      </div>

      ${
        pkg
          ? `
        <div class="card" style="border-color:#99f6e4;">
          <div class="card-title">
            <span>Puente en vivo → Concomitant Pascal (@pascal-rx/core v2.1.0)</span>
            <span class="pill pill-teal">Cobertura PK: ${(pkg.rx_coverage_ratio * 100).toFixed(0)}%</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px;">
            <label class="small"><strong>Peso (kg):</strong>
              <input id="inp-weight-kg" type="number" inputmode="decimal" min="20" max="250" value="${effWeight}" class="num-input" style="width:84px;display:inline-block;padding:5px 8px;margin-left:6px;" />
            </label>
            <div class="chip-row">
              <span class="small muted" style="align-self:center;">Fármacos basales (${state.baselineDrugIds.size}):</span>
              ${QUICK_BASELINE_DRUG_IDS.map((id) => {
                const info = PASCAL_RX_DRUG_CATALOG[id];
                return `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${esc(id)}">${esc(info.name_es)}</button>`;
              }).join("")}
            </div>
          </div>
          <details style="margin-bottom:10px;">
            <summary>Catálogo completo de 30 fármacos basales PASCAL-Rx v2.1</summary>
            <div class="chip-row" style="margin-top:8px;">
              ${allDrugEntries
                .map(([id, info]) => `<button class="chip ${state.baselineDrugIds.has(id) ? "active" : ""}" data-base-drug="${esc(id)}">${state.baselineDrugIds.has(id) ? "✓ " : ""}${esc(info.name_es)}</button>`)
                .join("")}
            </div>
          </details>

          ${
            pkg.suggested_rx_labs_from_dx.length > 0
              ? `<div class="small muted" style="margin-bottom:10px;"><strong>Laboratorios sugeridos para PASCAL-Rx:</strong> ${pkg.suggested_rx_labs_from_dx.map((l) => `<code>${esc(l)}</code>`).join(", ")}</div>`
              : ""
          }

          ${
            pkg.disease_drug_alerts.length > 0
              ? pkg.disease_drug_alerts
                  .map(
                    (al) => `
                  <div class="alert-box ${al.severity === "CONTRAINDICATED" ? "alert-stat" : "alert-coexist"}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                      <strong>${esc(al.severity)} · ${esc(al.id)}</strong>
                      <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
                        ${
                          al.resolution_tier === "atc_class_fallback"
                            ? `<span class="pill pill-amber">Tier-2 Clase ATC</span>`
                            : al.resolution_tier === "tier1_monograph"
                              ? `<span class="pill pill-teal">Tier-1 Monografía PK</span>`
                              : ""
                        }
                        ${al.guideline_ref ? renderGuidelinePill(al.guideline_ref) : ""}
                      </div>
                    </div>
                    <div class="small"><strong>Fármacos implicados:</strong> ${esc(al.matched_drugs.join(", "))}</div>
                    <div>${esc(al.message)}</div>
                  </div>`,
                  )
                  .join("")
              : `<div class="alert-box alert-info">Sin alertas enfermedad-fármaco para los ${state.baselineDrugIds.size} fármacos basales seleccionados.</div>`
          }

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;">
            <a
              href="${esc(buildConcomitantDeepLink(disease, pkg))}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary btn-sm"
              style="text-decoration:none;"
            >Abrir en Concomitant Pascal (drugsconcomitant.com) ↗</a>
            <button
              class="btn btn-sm"
              id="btn-copy-orders"
              data-orders-json="${esc(JSON.stringify(pkg.combined_regimen_orders, null, 2))}"
            >Copiar MedicationOrder[] JSON</button>
          </div>
          <p class="small muted" style="margin:0 0 8px;">El enlace transfiere el esquema y estado del paciente por fragmento <code>#</code> en cliente (cero PHI enviado a servidores).</p>

          <details>
            <summary>Ver payload compilado MedicationOrder[] (${pkg.combined_regimen_orders.length} orden(es) · SHA-256 ${esc(pkg.audit_envelope.output_sha256_prefix)})</summary>
            <pre class="code-block" style="margin-top:8px;">${esc(JSON.stringify(pkg.combined_regimen_orders, null, 2))}</pre>
          </details>
        </div>`
          : ""
      }
    `;
  } else if (sec === "guidelines") {
    const hasLatam = diseaseGuidelines.some((g) => g.entry && ["latam", "argentina", "spain", "who"].includes(g.entry.region_scope));
    const regionalAlerts = Object.values(REGIONAL_OVERLAYS).flatMap((ov) =>
      (ov.overrides ?? [])
        .filter((item) => item.disease_id === disease.id)
        .map((item) => ({ region: ov.region_label_es, ...item })),
    );
    const citedStudyIds = Array.from(
      new Set(
        [...(disease.signs_and_symptoms ?? []), ...(disease.hypothesis_validation_tests ?? [])]
          .map((x) => x.source_ref)
          .filter((sr) => sr && CMAP[sr]),
      ),
    ).sort();
    const eg = disease.editorial_governance;
    bodyHtml = `
      <div class="card">
        <div class="card-title">
          <span>Guías de Práctica Clínica que atienden esta enfermedad</span>
          <span class="pill pill-blue">${diseaseGuidelines.length} guía(s) trazadas</span>
        </div>
        <p class="small muted" style="margin:0 0 12px;">
          Registro trazable de las guías vinculadas a los tests diagnósticos, criterios computables, esquemas terapéuticos por línea y guardrails farmacológicos de <strong>${esc(disease.name_es)}</strong>.
        </p>

        ${
          regionalAlerts.length > 0
            ? regionalAlerts
                .map(
                  (ra) => `
              <div class="alert-box alert-coexist" style="margin-bottom:12px;">
                <div style="font-weight:800;font-size:0.84rem;margin-bottom:3px;">
                  🌎 Overlay Regional · ${esc(ra.region)}${
                    ra.amr_alert
                      ? ` · RAM ${esc(ra.amr_alert.pathogen)} ${esc(ra.amr_alert.local_reported_pct)}% (umbral ${esc(ra.amr_alert.resistance_threshold_pct)}%)`
                      : ""
                  }
                </div>
                <div class="small">${esc(ra.rationale_es)}</div>
              </div>`,
                )
                .join("")
            : !hasLatam
              ? `<div class="alert-box alert-coexist" style="margin-bottom:12px;">
                  <strong>Transparencia de cobertura regional:</strong> Esta ficha está respaldada por guías internacionales de referencia; aún no incluye una guía local/LATAM específica registrada (verificar disponibilidad y resistencia antimicrobiana institucional).
                </div>`
              : ""
        }

        ${diseaseGuidelines
          .map((item) => {
            const g = item.entry;
            if (!g) {
              return `<div class="guideline-card"><strong>${esc(item.guideline_id)}</strong></div>`;
            }
            const ageYears = CURRENT_REFERENCE_YEAR - Number(g.year);
            const isAging = ageYears > 5;
            const href = formatGuidelineHref(g.url_or_doi);
            const p = item.phases;
            return `
            <div class="guideline-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
                <div style="flex:1;min-width:220px;">
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px;">
                    <span class="pill pill-blue">${esc(g.organization)} · ${esc(g.year)}</span>
                    <span class="pill pill-slate">${esc(g.evidence_system)}</span>
                    <span class="pill pill-slate">${esc(g.region_scope)}</span>
                    <span class="pill ${isAging ? "pill-amber" : "pill-teal"}">
                      ${isAging ? `Revisar vigencia (${ageYears} años)` : `Vigente (${g.status})`}
                    </span>
                  </div>
                  <div style="font-weight:800;font-size:0.93rem;line-height:1.35;">${esc(g.title)}</div>
                </div>
                ${
                  href
                    ? `<a class="btn btn-sm btn-primary" style="text-decoration:none;white-space:nowrap;" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Ver DOI / Guía ↗</a>`
                    : ""
                }
              </div>

              <div class="chip-row" style="margin-top:8px;">
                <span class="small muted" style="align-self:center;font-weight:700;">Cobertura en ficha:</span>
                ${p.tests > 0 ? `<span class="pill pill-teal">✓ Tests (${p.tests})</span>` : `<span class="pill pill-slate">Tests (0)</span>`}
                ${p.criteria > 0 ? `<span class="pill pill-teal">✓ Criterios (${p.criteria})</span>` : `<span class="pill pill-slate">Criterios (0)</span>`}
                ${p.treatment > 0 ? `<span class="pill pill-teal">✓ Tratamiento (${p.treatment})</span>` : `<span class="pill pill-slate">Tratamiento (0)</span>`}
                ${p.guardrails > 0 ? `<span class="pill pill-teal">✓ Guardrails (${p.guardrails})</span>` : `<span class="pill pill-slate">Guardrails (0)</span>`}
              </div>

              ${g.notes ? `<p class="small muted" style="margin:7px 0 0;">${esc(g.notes)}</p>` : ""}
              <div class="small muted mono" style="margin-top:5px;">
                ID: ${esc(g.guideline_id)} · DOI/URL: ${esc(g.url_or_doi)} · Verificado: ${esc(g.last_verified_date)}
              </div>
            </div>`;
          })
          .join("")}
      </div>

      ${
        citedStudyIds.length > 0
          ? `<div class="card">
              <p class="section-label">Estudios DTA / ECAs primarios verificados (${citedStudyIds.length})</p>
              ${citedStudyIds
                .map((cid) => {
                  const st = CMAP[cid];
                  const href = st.doi ? `https://doi.org/${st.doi}` : null;
                  return `
                  <div class="guideline-card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
                      <div style="flex:1;min-width:200px;">
                        <span class="pill pill-teal">${esc(st.journal)} · ${esc(st.year)}</span>
                        <span class="pill pill-slate">${esc(st.study_design)}</span>
                        ${st.pmid ? `<span class="pill pill-slate mono">PMID ${esc(st.pmid)}</span>` : ""}
                        <div style="font-weight:700;margin-top:4px;font-size:0.88rem;">${esc(st.title)}</div>
                        <div class="small muted">${esc(st.authors)}</div>
                        ${st.extracted_metrics_note ? `<div class="small" style="margin-top:3px;">${esc(st.extracted_metrics_note)}</div>` : ""}
                      </div>
                      ${href ? `<a class="btn btn-sm" style="text-decoration:none;" href="${esc(href)}" target="_blank" rel="noopener noreferrer">DOI ↗</a>` : ""}
                    </div>
                  </div>`;
                })
                .join("")}
            </div>`
          : ""
      }

      ${
        eg
          ? `<div class="card">
              <div class="card-title">
                <span>Gobernanza Editorial y Sello Criptográfico (V10)</span>
                <span class="pill pill-teal mono">SHA-256 ${esc(eg.clinical_payload_sha256)}</span>
              </div>
              <div class="small muted">
                Estado: <strong>${esc(eg.status)}</strong> · Última verificación: <strong>${esc(eg.last_verified_at)}</strong>${
                  eg.next_review_due ? ` · Próxima revisión: <strong>${esc(eg.next_review_due)}</strong>` : ""
                }
              </div>
            </div>`
          : ""
      }

      ${
        (disease.provenance?.length ?? 0) > 0
          ? `<div class="card">
              <p class="section-label">Procedencia editorial completa de la ficha (${disease.provenance.length} fuente(s))</p>
              <table class="data-table">
                <thead><tr><th>Tipo</th><th>Referencia</th><th>Nota</th></tr></thead>
                <tbody>
                  ${disease.provenance
                    .map(
                      (pr) => `
                    <tr>
                      <td><span class="pill pill-slate">${esc(pr.type)}</span></td>
                      <td class="mono">${esc(pr.id)}</td>
                      <td>${esc(pr.note ?? "—")}</td>
                    </tr>`,
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
          : ""
      }
    `;
  }

  return `
    <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <button class="btn btn-sm" id="btn-back-library">← Volver a la Biblioteca</button>
      <button class="btn btn-sm btn-primary" id="btn-jump-explorer">Evaluar en Modo Explorador →</button>
    </div>

    <section class="card">
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
        <span class="pill pill-teal mono">CIE-11 ${esc(disease.taxonomy.icd11.code)}</span>
        <span class="pill pill-slate">Cap. ${esc(disease.taxonomy.icd11.chapter_code)}</span>
        <span class="pill pill-blue">${esc(PARADIGM_LABELS[disease.diagnostic_paradigm] ?? disease.diagnostic_paradigm)}</span>
        <span class="pill pill-teal">${esc(vectorMatLabel)} · ${esc(disease.declared_maturity_tier)} Verificado</span>
        <span class="pill pill-blue">${diseaseGuidelines.length} guía(s)</span>
      </div>
      <h2 style="margin:0 0 4px;font-size:1.25rem;">${esc(disease.name_es)}</h2>
      <div class="small muted">${esc(disease.name_en)} · CIE-10: ${esc((disease.taxonomy.cross_maps.icd10 ?? []).join(", "))} · SNOMED: ${esc((disease.taxonomy.cross_maps.snomed_ct ?? []).join(", ") || "—")}</div>

      <div class="subtabs">
        ${[
          ["overview", "Descripción y Epidemiología"],
          ["findings", "Signos y Síntomas"],
          ["tests", "Tests Diagnósticos"],
          ["criteria", "Criterios Interactivos"],
          ["evolution", "Evolución"],
          ["treatment", "Tratamientos & Concomitant"],
          ["guidelines", `Guías y Evidencia (${diseaseGuidelines.length})`],
        ]
          .map(([id, lbl]) => `<button class="subtab ${sec === id ? "active" : ""}" data-disease-sec="${id}">${esc(lbl)}</button>`)
          .join("")}
      </div>
    </section>

    <div style="margin-top:12px;">${bodyHtml}</div>
  `;
}

function renderLibraryView() {
  const selectedDisease = state.selectedDiseaseId ? SHARD_STORE.getDiseaseImmediate(state.selectedDiseaseId) : null;
  if (selectedDisease) {
    return renderDiseaseDetail(selectedDisease);
  }

  const specialtyCatalog = MANIFEST_V3?.specialty_catalog ?? [];
  const d2s = MANIFEST_V3?.disease_to_specialty ?? {};
  const d2p = MANIFEST_V3?.disease_to_priority ?? {};
  const specMetaById = new Map(specialtyCatalog.map((s) => [s.specialty_id, s]));

  let results = SHARD_STORE.searchLibraryIndex({
    chapterCode: state.libraryChapter === "all" ? undefined : state.libraryChapter,
    textQuery: state.librarySearch || undefined,
  });

  if (state.librarySpecialty !== "all") {
    results = results.filter((d) => d2s[d.id] === state.librarySpecialty);
  }
  if (state.libraryPriority !== "all") {
    results = results.filter((d) => d2p[d.id] === state.libraryPriority);
  }
  const visibleResults = results.slice(0, state.libraryPageLimit);
  const remainingCount = Math.max(0, results.length - visibleResults.length);

  const activeChaptersCount = Object.keys(MANIFEST_V3?.chapters ?? {}).length;
  const nosoCov = MANIFEST_V3?.nosology_coverage ?? null;
  const selectedSpecMeta = state.librarySpecialty !== "all" ? specMetaById.get(state.librarySpecialty) ?? null : null;

  const PRIORITY_LABELS = {
    P0_CRITICAL_ER: "P0 Urgencias",
    P1_CORE_HOSPITAL_APS: "P1 Hospital/APS",
    P2_SPECIALTY_CORE: "P2 Especialidad",
    P3_RARE_ACTIONABLE: "P3 Poco frecuente",
  };

  return `
    <section class="card">
      <div class="card-title">
        <span>Biblioteca Clínica · Catálogo por Especialidad y Cubo CIE-11</span>
        <span class="pill pill-teal">${Object.keys(ENGINE_CUBE.diseases).length} fichas L4 · ${activeChaptersCount}/26 cap. CIE-11 · Shards v3</span>
      </div>
      ${
        nosoCov
          ? `<div class="chip-row" style="margin:0 0 10px;">
              <span class="pill pill-blue">Índice Maestro CIE-11: ${nosoCov.l4_verified_count} / ${nosoCov.total_target_entities} (${nosoCov.coverage_pct}%)</span>
              <span class="pill pill-teal">P0 Urgencias: ${nosoCov.p0_verified} / ${nosoCov.p0_total} (${nosoCov.p0_coverage_pct}%)</span>
              ${
                nosoCov.p1_total != null
                  ? `<span class="pill pill-amber">P1 Hospital/APS: ${nosoCov.p1_verified} / ${nosoCov.p1_total} (${nosoCov.p1_coverage_pct}%)</span>`
                  : ""
              }
              <span class="pill pill-slate">${nosoCov.active_specialties_count ?? specialtyCatalog.filter((s) => s.l4_verified > 0).length}/${nosoCov.specialty_tracks_mapped} especialidades activas</span>
            </div>`
          : ""
      }
      <p class="small muted" style="margin:0 0 10px;">
        Explorá por <strong>especialidad médica</strong> (combinando Urgencias <strong>P0</strong> + Medicina Interna/APS <strong>P1</strong>), capítulo CIE-11 o búsqueda libre. Cada ficha L4 reúne epidemiología, semiología con LR, tests SSLR, criterios, evolución, guías con DOI y posología acoplada a Concomitant Pascal.
      </p>

      ${
        specialtyCatalog.length
          ? `<div style="margin:10px 0 12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                <span class="small" style="font-weight:700;color:var(--ink);">Catálogo por Especialidad (${specialtyCatalog.length} áreas clínicas · P0 + P1)</span>
                ${
                  state.librarySpecialty !== "all"
                    ? `<button class="btn btn-sm btn-ghost" data-lib-spec="all">Ver todas las especialidades</button>`
                    : `<span class="small muted">Tocá una especialidad para filtrar y ver su mapa P0+P1</span>`
                }
              </div>
              <div class="spec-grid">
                ${specialtyCatalog
                  .map((sp) => {
                    const isActive = state.librarySpecialty === sp.specialty_id;
                    const pct = Math.min(100, Math.max(0, Number(sp.p0_p1_coverage_pct ?? 0)));
                    return `
                    <button type="button" class="spec-card ${isActive ? "active" : ""} ${sp.l4_verified === 0 ? "spec-empty" : ""}" data-lib-spec="${esc(sp.specialty_id)}">
                      <div class="spec-card-top">
                        <span class="spec-name">${esc(sp.name_es)}</span>
                        <span class="spec-badge ${sp.l4_verified > 0 ? "live" : ""}">${sp.l4_verified} L4</span>
                      </div>
                      <div class="spec-counts">
                        <span>P0: <strong>${sp.p0_verified}/${sp.p0_total}</strong></span>
                        <span>P1: <strong>${sp.p1_verified}/${sp.p1_total}</strong></span>
                        <span class="mono">${pct.toFixed(0)}%</span>
                      </div>
                      <div class="spec-bar"><div class="spec-bar-fill" style="width:${pct}%;"></div></div>
                    </button>`;
                  })
                  .join("")}
              </div>
            </div>`
          : ""
      }

      <input id="library-search" class="search-input" type="search" placeholder="Buscar sin tildes por nombre, sinónimo, CIE-11 o CIE-10 (ej. neumonia, hipertension, diabetes)..." value="${esc(state.librarySearch)}" />

      <div class="chip-row" style="margin-top:10px;">
        <button class="chip ${state.libraryPriority === "all" ? "active" : ""}" data-lib-prio="all">Todos los niveles</button>
        <button class="chip ${state.libraryPriority === "P0_CRITICAL_ER" ? "active" : ""}" data-lib-prio="P0_CRITICAL_ER">P0 · Urgencias / Críticas</button>
        <button class="chip ${state.libraryPriority === "P1_CORE_HOSPITAL_APS" ? "active" : ""}" data-lib-prio="P1_CORE_HOSPITAL_APS">P1 · Hospital / APS Crónicas</button>
      </div>

      <div class="chip-row" style="margin-top:8px;">
        <button class="chip ${state.libraryChapter === "all" ? "active" : ""}" data-lib-ch="all">Todos los capítulos</button>
        ${Object.keys(MANIFEST_V3?.chapters ?? {})
          .sort()
          .map((ch) => `<button class="chip ${state.libraryChapter === ch ? "active" : ""}" data-lib-ch="${esc(ch)}">Cap. ${esc(ch)}</button>`)
          .join("")}
      </div>
    </section>

    ${
      selectedSpecMeta
        ? `<section class="card" style="border-left:4px solid var(--teal);">
            <div class="card-title">
              <span>${esc(selectedSpecMeta.name_es)} · Mapa de Especialidad (P0 + P1)</span>
              <span class="pill pill-teal">${selectedSpecMeta.l4_verified} / ${selectedSpecMeta.p0_p1_total} núcleo A+B (${selectedSpecMeta.p0_p1_coverage_pct}%)</span>
            </div>
            <p class="small muted" style="margin:0 0 8px;">${esc(selectedSpecMeta.focus_es)} · Capítulos CIE-11: ${selectedSpecMeta.icd11_chapters.map((c) => `Cap. ${c}`).join(", ")} · Universo total especialidad: ${selectedSpecMeta.total_entities} entidades.</p>
            <details>
              <summary class="small" style="cursor:pointer;font-weight:700;color:var(--teal-dark);">Ver próximas entidades planificadas de ${esc(selectedSpecMeta.short_es)} (P0 Urgencias: ${selectedSpecMeta.p0_total - selectedSpecMeta.p0_verified} · P1 Hospital/APS: ${selectedSpecMeta.p1_total - selectedSpecMeta.p1_verified})</summary>
              <div class="spec-roadmap-cols" style="margin-top:8px;">
                <div>
                  <div class="small" style="font-weight:700;margin-bottom:4px;">Próximas P0 Urgencias / Críticas</div>
                  <div class="chip-row">
                    ${
                      (selectedSpecMeta.next_p0_targets ?? []).length
                        ? selectedSpecMeta.next_p0_targets.map((t) => `<span class="pill pill-slate">${esc(t.name_es)}</span>`).join("")
                        : `<span class="small muted">Todas las P0 iniciales cubiertas.</span>`
                    }
                  </div>
                </div>
                <div>
                  <div class="small" style="font-weight:700;margin-bottom:4px;">Próximas P1 Hospital / APS Crónicas</div>
                  <div class="chip-row">
                    ${
                      (selectedSpecMeta.next_p1_targets ?? []).length
                        ? selectedSpecMeta.next_p1_targets.map((t) => `<span class="pill pill-slate">${esc(t.name_es)}</span>`).join("")
                        : `<span class="small muted">Todas las P1 iniciales cubiertas.</span>`
                    }
                  </div>
                </div>
              </div>
            </details>
          </section>`
        : ""
    }

    <div class="disease-grid">
      ${
        visibleResults.length
          ? visibleResults
              .map((d) => {
                const spId = d2s[d.id];
                const spLabel = spId ? specMetaById.get(spId)?.short_es ?? spId : null;
                const prio = d2p[d.id];
                const prioLabel = prio ? PRIORITY_LABELS[prio] ?? prio : null;
                const gBadges = d.guideline_badges ?? [];
                const vectorMat = d.vector_maturity ?? d.declared_maturity_tier;
                const sCnt = d.signs_count ?? (ENGINE_CUBE.diseases[d.id]?.signs_and_symptoms?.length ?? 0);
                const tCnt = d.tests_count ?? (ENGINE_CUBE.diseases[d.id]?.hypothesis_validation_tests?.length ?? 0);
                return `
          <article class="disease-card" data-open-disease="${esc(d.id)}" data-open-section="overview">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                <span class="pill pill-teal mono">${esc(d.icd11_code)}</span>
                ${spLabel ? `<span class="pill pill-blue">${esc(spLabel)}</span>` : ""}
                ${prioLabel ? `<span class="pill ${prio === "P0_CRITICAL_ER" ? "pill-red" : "pill-amber"}">${esc(prioLabel)}</span>` : ""}
              </div>
              <span class="pill pill-slate">${esc(vectorMat)}</span>
            </div>
            <h3 style="margin:2px 0;font-size:1.02rem;">${esc(d.name_es)}</h3>
            <p class="small muted" style="margin:0;line-height:1.45;">${esc((d.summary_es ?? "").slice(0, 145))}...</p>
            <div class="chip-row" style="margin-top:auto;padding-top:6px;">
              <span class="pill pill-blue">${esc(PARADIGM_LABELS[d.diagnostic_paradigm] ?? d.diagnostic_paradigm)}</span>
              <span class="pill pill-slate">${sCnt} signos · ${tCnt} tests</span>
              ${gBadges.map((gb) => `<span class="pill pill-teal">${esc(gb)}</span>`).join("")}
            </div>
          </article>`;
              })
              .join("")
          : `<section class="card" style="grid-column:1/-1;"><p class="small muted" style="margin:0;">Sin fichas coincidentes con este filtro todavía. Probá cambiar el nivel (P0/P1/P2/P3) o explorar el mapa de la especialidad arriba.</p></section>`
      }
    </div>
    ${
      remainingCount > 0
        ? `<div style="text-align:center;margin-top:14px;">
            <button type="button" class="btn btn-primary" id="btn-lib-load-more">Mostrar más (${Math.min(36, remainingCount)} más · quedan ${remainingCount} de ${results.length})</button>
          </div>`
        : ""
    }
  `;
}

function applyNumericTestInput(cid, rawStr) {
  const raw = String(rawStr ?? "").trim().replace(",", ".");
  if (!raw) {
    delete state.conceptTests[cid];
    delete state.numericInputs[cid];
    claimManualOwnership("tests", cid, true);
  } else {
    const num = Number(raw);
    if (Number.isFinite(num)) {
      state.numericInputs[cid] = raw;
      state.conceptTests[cid] = num;
      claimManualOwnership("tests", cid, false);
    }
  }
  render();
}

function setNarrativeTextareaProgrammatically(nextText) {
  const el = document.getElementById("clinical-narrative-input");
  if (el && el.value !== nextText) {
    el.value = nextText;
  }
  intellisense.inspectedChip = null;
  renderNarrativeTermInspector();
  closeIntelliSense(false);
}

/**
 * Bound ONCE when mounting the Persistent Explorer Shell.
 * Never re-bound or destroyed during typing -> 100% immune to iOS keyboard dismissal & Gboard IME drops!
 */
function bindPersistentExplorerInputEvents() {
  const narrativeInput = document.getElementById("clinical-narrative-input");
  if (narrativeInput) {
    if (narrativeBackdropObserver) {
      narrativeBackdropObserver.disconnect();
      narrativeBackdropObserver = null;
    }
    if (typeof ResizeObserver === "function") {
      narrativeBackdropObserver = new ResizeObserver(() => {
        syncNarrativeBackdropGeometry();
      });
      narrativeBackdropObserver.observe(narrativeInput);
    }

    narrativeInput.addEventListener("focus", () => {
      document.body.classList.add("narrative-focused");
    });

    narrativeInput.addEventListener("blur", () => {
      setTimeout(() => {
        const active = document.activeElement;
        const frame = document.getElementById("narrative-editor-frame");
        if (!frame || !active || !frame.contains(active)) {
          document.body.classList.remove("narrative-focused");
          closeIntelliSense(false);
          closeHoverCloud();
        }
      }, 120);
    });

    narrativeInput.addEventListener("compositionstart", () => {
      intellisense.isComposing = true;
    });

    narrativeInput.addEventListener("compositionend", () => {
      intellisense.isComposing = false;
      updateIntelliSenseFromInput(narrativeInput, false);
    });

    narrativeInput.addEventListener("scroll", () => {
      const backdrop = document.getElementById("narrative-backdrop");
      if (backdrop) backdrop.scrollTop = narrativeInput.scrollTop;
      closeHoverCloud();
      if (intellisense.open && !isMobileIntelliSenseMode()) {
        const frame = document.getElementById("narrative-editor-frame");
        const popEl = document.querySelector("#narrative-intellisense-host .intellisense-popover");
        const resp = intellisense.response;
        if (frame && popEl && resp) {
          const anchor = measureTextareaRangeCoords(narrativeInput, resp.replace_start ?? 0, resp.replace_end ?? 0);
          if (anchor) positionFloatingCloud(popEl, frame, anchor, { maxWidth: 680, minHeight: 260, maxBodyHeight: 310 });
        }
      }
    });

    narrativeInput.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || isMobileIntelliSenseMode() || intellisense.open) return;
      const hit = hitTestHighlightSpanAtPoint(e.clientX, e.clientY);
      if (!hit) {
        if (intellisense.hoverOpenTimer) {
          clearTimeout(intellisense.hoverOpenTimer);
          intellisense.hoverOpenTimer = null;
        }
        if (intellisense.hoverSpanIdx !== null && !intellisense.hoverPinnedByPointer) {
          scheduleCloseHoverCloud(240);
        }
        return;
      }
      if (intellisense.hoverCloseTimer) {
        clearTimeout(intellisense.hoverCloseTimer);
        intellisense.hoverCloseTimer = null;
      }
      if (intellisense.hoverSpanIdx === hit.spanIdx) return;
      if (intellisense.hoverOpenTimer) clearTimeout(intellisense.hoverOpenTimer);
      intellisense.hoverOpenTimer = setTimeout(() => {
        intellisense.hoverOpenTimer = null;
        if (!intellisense.open) renderHoverCloud(hit.spanIdx, hit.rect);
      }, 180);
    });

    narrativeInput.addEventListener("pointerleave", () => {
      if (intellisense.hoverOpenTimer) {
        clearTimeout(intellisense.hoverOpenTimer);
        intellisense.hoverOpenTimer = null;
      }
      if (intellisense.hoverSpanIdx !== null) scheduleCloseHoverCloud(240);
    });

    narrativeInput.addEventListener("keydown", (e) => {
      // Never intercept keys during active IME composition (Gboard, iOS accent picker, CJK/dead keys)
      if (e.isComposing || e.keyCode === 229 || intellisense.isComposing) return;

      // Ctrl+Space opens proactive ENBS Clinical IntelliSense even on empty query
      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        intellisense.suppressedUntilDelimiter = false;
        updateIntelliSenseFromInput(narrativeInput, true);
        return;
      }

      if (!intellisense.open || !intellisense.response || intellisense.response.suggestions.length === 0) {
        if (e.key === "Escape" && intellisense.hoverSpanIdx !== null) {
          e.preventDefault();
          closeHoverCloud();
        }
        return;
      }

      // Mobile touch keyboards: NEVER intercept Enter/Arrows so Return always inserts a newline cleanly
      if (isMobileIntelliSenseMode()) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeIntelliSense(true);
        }
        return;
      }

      const count = intellisense.response.suggestions.length;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!intellisense.userNavigated) {
          intellisense.userNavigated = true;
          intellisense.activeIdx = 0;
          intellisense.previewIdx = 0;
        } else {
          intellisense.activeIdx = (intellisense.activeIdx + 1) % count;
          intellisense.previewIdx = intellisense.activeIdx;
        }
        updateDesktopIntelliSenseSelection(true);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!intellisense.userNavigated) {
          intellisense.userNavigated = true;
          intellisense.activeIdx = count - 1;
          intellisense.previewIdx = intellisense.activeIdx;
        } else {
          intellisense.activeIdx = (intellisense.activeIdx - 1 + count) % count;
          intellisense.previewIdx = intellisense.activeIdx;
        }
        updateDesktopIntelliSenseSelection(true);
      } else if (e.key === "Tab") {
        e.preventDefault();
        const acceptIdx = intellisense.userNavigated ? intellisense.activeIdx : intellisense.previewIdx;
        acceptIntelliSenseSuggestion(narrativeInput, acceptIdx, e.shiftKey);
      } else if (e.key === "Enter" && !e.shiftKey) {
        if (intellisense.userNavigated) {
          e.preventDefault();
          acceptIntelliSenseSuggestion(narrativeInput, intellisense.activeIdx, false);
        } else {
          // Normal prose Enter: close popover cleanly and let native newline insert!
          closeIntelliSense(true);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeIntelliSense(true);
      }
    });

    // Two-Tier Offline Reactive Loop (handles Gboard IME + dictation + paste safely)
    narrativeInput.addEventListener("input", (e) => {
      closeHoverCloud();
      const val = narrativeInput.value;
      state.narrativeText = val;
      const caret = narrativeInput.selectionStart ?? val.length;
      const lastChar = caret > 0 ? val[caret - 1] : "";

      if (/[ ,.;:\n!?]/.test(lastChar)) {
        intellisense.suppressedUntilDelimiter = false;
      }

      const isPaste = e.inputType === "insertFromPaste";
      const isBulkOrReplace =
        isPaste ||
        e.inputType === "insertReplacementText" ||
        (typeof e.data === "string" && e.data.length > 4);

      if (isBulkOrReplace) {
        closeIntelliSense(false);
      } else {
        // Tier 1 (0 ms synchronous): Semiology Dictionary IntelliSense (<0.2 ms)
        updateIntelliSenseFromInput(narrativeInput, false);
      }

      // Tier 2: Narrative parse + Explorer H-CCLR/ENBS dynamic zones update
      if (narrativeDebounceTimer) clearTimeout(narrativeDebounceTimer);
      const runTier2 = () => {
        narrativeDebounceTimer = null;
        const curEl = document.getElementById("clinical-narrative-input");
        const freshVal = curEl ? curEl.value : state.narrativeText;
        syncNarrativeToState(freshVal);
        renderExplorerDynamicZones();
      };

      if (isPaste || /[.,;:\n!?]/.test(lastChar)) {
        runTier2();
      } else {
        narrativeDebounceTimer = setTimeout(runTier2, 120);
      }
    });

    narrativeInput.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
        updateIntelliSenseFromInput(narrativeInput, false);
        if (!intellisense.open) maybeOpenCaretHoverCloud(narrativeInput);
      }
    });

    narrativeInput.addEventListener("click", () => {
      updateIntelliSenseFromInput(narrativeInput, false);
      if (!intellisense.open) maybeOpenCaretHoverCloud(narrativeInput);
    });
  }

  // Persistent Global Omnibox (uses Clinical IntelliSense index + targeted DOM patching!)
  const omniInput = document.getElementById("explorer-omnibox");
  if (omniInput) {
    omniInput.addEventListener("input", (e) => {
      state.omniboxSearch = e.target.value;
      const omniHost = document.getElementById("explorer-omnibox-results");
      if (omniHost && intellisense.lastPoolRes) {
        const activeCc = CHIEF_COMPLAINTS.find((cc) => cc.complaint_id === intellisense.lastPoolRes.chief_complaint_id);
        omniHost.innerHTML = renderOmniboxResultsHtml(intellisense.lastPoolRes, activeCc);
        bindControlEventsInScope(omniHost);
      } else {
        renderExplorerDynamicZones();
      }
    });
  }
}

/**
 * Binds findings, tests, criteria, vitals, modifiers, and disease-open buttons inside a DOM scope.
 * Every manual edit invokes `claimManualOwnership` so narrative typing never clobbers manual decisions.
 */
function bindControlEventsInScope(scope) {
  if (!scope) return;

  // Finding toggles
  scope.querySelectorAll("[data-finding]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.finding;
      const val = btn.dataset.val;
      if (val === "unknown") {
        delete state.conceptFindings[cid];
        claimManualOwnership("findings", cid, true);
      } else {
        state.conceptFindings[cid] = val;
        claimManualOwnership("findings", cid, false);
      }
      render();
    });
  });

  // Test toggles & strata
  scope.querySelectorAll("[data-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.test;
      const val = btn.dataset.val;
      if (val === "not_done") {
        delete state.conceptTests[cid];
        delete state.numericInputs[cid];
        claimManualOwnership("tests", cid, true);
      } else {
        state.conceptTests[cid] = val;
        delete state.numericInputs[cid];
        claimManualOwnership("tests", cid, false);
      }
      render();
    });
  });

  // Numeric SSLR test input
  scope.querySelectorAll("[data-num-test]").forEach((inp) => {
    inp.addEventListener("change", (e) => applyNumericTestInput(inp.dataset.numTest, e.target.value));
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyNumericTestInput(inp.dataset.numTest, inp.value);
      }
    });
  });

  scope.querySelectorAll("[data-apply-num-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.applyNumTest;
      const inp = scope.querySelector(`[data-num-test="${cid}"]`);
      if (inp) applyNumericTestInput(cid, inp.value);
    });
  });

  // Dynamic delta (0h/1h hs-cTn) test input
  scope.querySelectorAll("[data-apply-delta-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.applyDeltaTest;
      const inp0 = scope.querySelector(`[data-delta-t0="${cid}"]`);
      const inp1 = scope.querySelector(`[data-delta-t1="${cid}"]`);
      const s0 = String(inp0?.value ?? "").trim().replace(",", ".");
      const s1 = String(inp1?.value ?? "").trim().replace(",", ".");
      if (!s0) {
        delete state.conceptTests[cid];
        claimManualOwnership("tests", cid, true);
      } else {
        const t0 = Number(s0);
        const t1 = s1 ? Number(s1) : null;
        if (Number.isFinite(t0)) {
          state.conceptTests[cid] =
            t1 !== null && Number.isFinite(t1) ? { t0, t1, delta_hours: 1.0 } : { t0 };
          claimManualOwnership("tests", cid, false);
        }
      }
      render();
    });
  });

  // Unified Definitional & Diagnostic Criteria buttons
  scope.querySelectorAll("[data-def-disease]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const did = btn.dataset.defDisease;
      const item = btn.dataset.defItem;
      const val = btn.dataset.defVal;
      const nextMap = { ...(state.perDiseaseCriteria[did] ?? {}) };
      if (val === "unknown") delete nextMap[item];
      else nextMap[item] = val;
      if (Object.keys(nextMap).length === 0) delete state.perDiseaseCriteria[did];
      else state.perDiseaseCriteria[did] = nextMap;
      render();
    });
  });

  // Open disease sheet
  scope.querySelectorAll("[data-open-disease]").forEach((el) => {
    el.addEventListener("click", () => {
      openDiseaseSheet(el.dataset.openDisease, el.dataset.openSection || "overview");
    });
  });
}

function bindDynamicExplorerEvents() {
  const dynamicContainers = [
    document.getElementById("narrative-header-meta"),
    document.getElementById("narrative-feedback-tray"),
    document.getElementById("explorer-context-header"),
    document.getElementById("explorer-omnibox-results"),
    document.getElementById("explorer-step-host"),
    document.getElementById("explorer-results-host"),
  ].filter(Boolean);

  for (const scope of dynamicContainers) {
    bindControlEventsInScope(scope);
  }

  const root = document.getElementById("explorer-shell-root");
  if (!root) return;

  // Presets & complete patient session reset
  root.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = EXPLORER_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      resetPatientSession();
      state.setting = p.setting;
      state.chiefComplaintId = p.chiefComplaintId;
      state.onsetTempo = p.onsetTempo ?? "unknown";
      state.explorerStep = p.step;
      state.demographics = { ...(p.demographics ?? {}) };
      state.bedsideVitals = { ...(p.bedsideVitals ?? {}) };
      state.abcdeFlags = { ...(p.abcdeFlags ?? {}) };
      state.conceptFindings = { ...(p.findings ?? {}) };
      state.conceptTests = { ...(p.tests ?? {}) };
      for (const [k, v] of Object.entries(p.tests ?? {})) {
        if (typeof v === "number") state.numericInputs[k] = String(v);
      }
      state.patientModifiers = { host_immune_status: "unknown", ...(p.modifiers ?? {}) };
      state.perDiseaseCriteria = structuredClone(p.criteria ?? {});
      state.baselineDrugIds = new Set(p.baselineDrugIds ?? []);
      state.allergies = new Set(p.allergies ?? []);
      if (state.demographics.weight_kg) state.patientWeightKg = state.demographics.weight_kg;
      setNarrativeTextareaProgrammatically("");
      const omni = document.getElementById("explorer-omnibox");
      if (omni) omni.value = "";
      render();
    });
  });

  const btnClear = document.getElementById("btn-clear-explorer");
  if (btnClear) {
    btnClear.addEventListener("click", () => {
      resetPatientSession();
      setNarrativeTextareaProgrammatically("");
      const omni = document.getElementById("explorer-omnibox");
      if (omni) omni.value = "";
      render();
    });
  }

  root.querySelectorAll("[data-narrative-example]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ex = NARRATIVE_EXAMPLES[btn.dataset.narrativeExample];
      if (!ex) return;
      resetPatientSession();
      state.setting = ex.setting;
      setNarrativeTextareaProgrammatically(ex.text);
      syncNarrativeToState(ex.text);
      render();
    });
  });

  const btnClearNarrative = document.getElementById("btn-clear-narrative");
  if (btnClearNarrative) {
    btnClearNarrative.addEventListener("click", () => {
      state.narrativeDismissed.clear();
      setNarrativeTextareaProgrammatically("");
      syncNarrativeToState("");
      render();
    });
  }

  const btnOpenPull = document.getElementById("btn-open-semio-pull");
  if (btnOpenPull) {
    btnOpenPull.addEventListener("mousedown", (e) => e.preventDefault());
    btnOpenPull.addEventListener("click", () => {
      openSemiologyPullForCluster(null);
    });
  }

  root.querySelectorAll("[data-open-pull-cluster]").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      const cid = btn.dataset.openPullCluster;
      const sStart = Number(btn.dataset.pullSpanStart);
      const sEnd = Number(btn.dataset.pullSpanEnd);
      openSemiologyPullForCluster(cid, {
        replaceStart: Number.isFinite(sStart) ? sStart : null,
        replaceEnd: Number.isFinite(sEnd) ? sEnd : null,
      });
    });
  });

  root.querySelectorAll("[data-remove-manual-finding]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fid = btn.dataset.removeManualFinding;
      if (!fid) return;
      delete state.conceptFindings[fid];
      claimManualOwnership("findings", fid, true);
      render();
    });
  });

  root.querySelectorAll("[data-remove-ext-drug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const edid = btn.dataset.removeExtDrug;
      if (!edid) return;
      state.baselineExternalDrugs.delete(edid);
      claimManualOwnership("externalDrugs", edid, true);
      render();
    });
  });

  root.querySelectorAll("[data-remove-manual-mod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mk = btn.dataset.removeManualMod;
      if (!mk) return;
      if (mk === "host_immune_status") state.patientModifiers.host_immune_status = "unknown";
      else delete state.patientModifiers[mk];
      claimManualOwnership("modifiers", mk, true);
      render();
    });
  });

  root.querySelectorAll("[data-remove-manual-tempo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.onsetTempo = "unknown";
      claimManualOwnership("tempo", "onset_tempo", true);
      render();
    });
  });

  root.querySelectorAll("[data-dismiss-narrative]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.dismissNarrative;
      if (!key) return;
      state.narrativeDismissed.add(key);
      syncNarrativeToState(state.narrativeText);
      render();
    });
  });

  root.querySelectorAll("[data-remove-manual-drug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const did = btn.dataset.removeManualDrug;
      if (!did) return;
      state.baselineDrugIds.delete(did);
      claimManualOwnership("drugs", did, true);
      render();
    });
  });

  root.querySelectorAll("[data-remove-manual-allergy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const aid = btn.dataset.removeManualAllergy;
      if (!aid) return;
      state.allergies.delete(aid);
      render();
    });
  });

  root.querySelectorAll("[data-narrative-flip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fid = btn.dataset.narrativeFlip;
      if (!fid) return;
      const cur = state.conceptFindings[fid] ?? "present";
      state.conceptFindings[fid] = cur === "present" ? "absent" : "present";
      claimManualOwnership("findings", fid, false);
      render();
    });
  });

  root.querySelectorAll("[data-inspect-kind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.inspectKind;
      const id = btn.dataset.inspectId;
      if (!kind || !id) return;
      if (intellisense.inspectedChip?.kind === kind && intellisense.inspectedChip?.id === id) {
        intellisense.inspectedChip = null;
      } else {
        intellisense.inspectedChip = {
          kind,
          id,
          label: btn.dataset.inspectLabel || id,
          matchedText: btn.dataset.inspectText || "",
        };
      }
      renderNarrativeTermInspector();
      root.querySelectorAll(".nchip-info").forEach((el) => {
        const match = el.dataset.inspectKind === intellisense.inspectedChip?.kind && el.dataset.inspectId === intellisense.inspectedChip?.id;
        el.classList.toggle("active", match);
      });
    });
  });

  // Progressive ENBS semiology refinement strip
  const chkAppend = document.getElementById("chk-enbs-append-text");
  if (chkAppend) {
    chkAppend.addEventListener("change", () => {
      state.narrativeAppendRefinements = chkAppend.checked;
    });
  }

  root.querySelectorAll("[data-enbs-refine]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.enbsRefine;
      const val = btn.dataset.enbsVal;
      if (!cid || !val) return;
      appendRefinementToNarrative(cid, val);
    });
  });

  // Semiology step switcher
  root.querySelectorAll("[data-explorer-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.explorerStep = btn.dataset.explorerStep;
      state.conceptSearch = "";
      render();
    });
  });

  // Setting, chief complaint, onset tempo & informant reliability
  root.querySelectorAll("[data-setting]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.setting = btn.dataset.setting;
      render();
    });
  });

  root.querySelectorAll("[data-cc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chiefComplaintId = btn.dataset.cc;
      render();
    });
  });

  root.querySelectorAll("[data-onset-tempo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextVal = btn.dataset.onsetTempo;
      state.onsetTempo = nextVal;
      claimManualOwnership("tempo", nextVal, nextVal === "unknown");
      render();
    });
  });

  const selInformant = document.getElementById("sel-informant");
  if (selInformant) {
    selInformant.addEventListener("change", () => {
      state.informantReliability = selInformant.value;
      render();
    });
  }

  // Demographics inputs
  root.querySelectorAll("[data-demo-field]").forEach((el) => {
    el.addEventListener("change", (e) => {
      const field = el.dataset.demoField;
      if (field === "sex") {
        state.demographics.sex = e.target.value;
        claimManualOwnership("demo", field, !e.target.value);
      } else {
        const raw = e.target.value.trim().replace(",", ".");
        if (!raw) {
          delete state.demographics[field];
          claimManualOwnership("demo", field, true);
        } else {
          const num = Number(raw);
          if (Number.isFinite(num) && num >= 0) {
            state.demographics[field] = num;
            if (field === "weight_kg" && num >= 20 && num <= 250) state.patientWeightKg = num;
            claimManualOwnership("demo", field, false);
          }
        }
      }
      render();
    });
  });

  // Allergies
  root.querySelectorAll("[data-allergy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = btn.dataset.allergy;
      if (state.allergies.has(a)) state.allergies.delete(a);
      else state.allergies.add(a);
      render();
    });
  });

  // Tri-state antecedent modifiers
  root.querySelectorAll("[data-mod-tri]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.modTri;
      const val = btn.dataset.modVal;
      if (val === "unknown") {
        delete state.patientModifiers[k];
        claimManualOwnership("modifiers", k, true);
      } else {
        state.patientModifiers[k] = val === "true";
        claimManualOwnership("modifiers", k, false);
      }
      render();
    });
  });

  const selImmune = document.getElementById("sel-immune");
  if (selImmune) {
    selImmune.addEventListener("change", () => {
      state.patientModifiers.host_immune_status = selImmune.value;
      claimManualOwnership("modifiers", "host_immune_status", selImmune.value === "unknown");
      render();
    });
  }

  const selOnco = document.getElementById("sel-onco-therapy");
  if (selOnco) {
    selOnco.addEventListener("change", () => {
      if (selOnco.value === "unknown") {
        delete state.patientModifiers.antineoplastic_therapy;
        claimManualOwnership("modifiers", "antineoplastic_therapy", true);
      } else {
        state.patientModifiers.antineoplastic_therapy = selOnco.value;
        claimManualOwnership("modifiers", "antineoplastic_therapy", false);
      }
      render();
    });
  }

  // ABCDE primary survey toggles
  root.querySelectorAll("[data-abcde]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.abcde;
      state.abcdeFlags[k] = !state.abcdeFlags[k];
      if (!state.abcdeFlags[k]) delete state.abcdeFlags[k];
      render();
    });
  });

  // Continuous bedside vitals inputs
  root.querySelectorAll("[data-vital-num]").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      const field = inp.dataset.vitalNum;
      const raw = e.target.value.trim().replace(",", ".");
      if (!raw) {
        delete state.bedsideVitals[field];
        claimManualOwnership("vitals", field, true);
      } else {
        const num = Number(raw);
        if (Number.isFinite(num)) {
          state.bedsideVitals[field] = num;
          claimManualOwnership("vitals", field, false);
        }
      }
      render();
    });
  });

  const btnO2 = document.getElementById("btn-toggle-o2");
  if (btnO2) {
    btnO2.addEventListener("click", () => {
      state.bedsideVitals.on_supplemental_o2 = !state.bedsideVitals.on_supplemental_o2;
      render();
    });
  }

  root.querySelectorAll("[data-vital-avpu]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvl = btn.dataset.vitalAvpu;
      if (state.bedsideVitals.avpu === lvl) delete state.bedsideVitals.avpu;
      else state.bedsideVitals.avpu = lvl;
      render();
    });
  });

  const expSearch = document.getElementById("explorer-search");
  if (expSearch) {
    expSearch.addEventListener("input", (e) => {
      state.conceptSearch = e.target.value;
      render();
    });
  }

  // Jump directly from a Hypothesis Card requirement row to Step 4 (Tests)
  root.querySelectorAll("[data-jump-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.jumpTest;
      state.explorerStep = "tests";
      state.conceptSearch = "";
      render();
      const targetEl =
        document.querySelector(`[data-test="${cid}"]`) ||
        document.querySelector(`[data-num-test="${cid}"]`) ||
        document.querySelector(`[data-delta-t0="${cid}"]`);
      const row = targetEl?.closest(".concept-row") ?? document.getElementById("explorer-step-host");
      if (row) {
        row.scrollIntoView({ behavior: "smooth", block: "center" });
        row.style.outline = "2.5px solid #0f766e";
        setTimeout(() => {
          row.style.outline = "";
        }, 1800);
      }
    });
  });

  // Baseline drugs inside Explorer step 1
  root.querySelectorAll("[data-base-drug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.baseDrug;
      if (state.baselineDrugIds.has(id)) {
        state.baselineDrugIds.delete(id);
        claimManualOwnership("drugs", id, true);
      } else {
        state.baselineDrugIds.add(id);
        claimManualOwnership("drugs", id, false);
      }
      render();
    });
  });
}

function bindLibraryEvents() {
  const root = document.getElementById("app-root");
  if (!root) return;
  bindControlEventsInScope(root);

  const libSearch = document.getElementById("library-search");
  if (libSearch) {
    libSearch.addEventListener("input", (e) => {
      state.librarySearch = e.target.value;
      state.libraryPageLimit = 36;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("library-search");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelectorAll("[data-lib-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.libraryChapter = btn.dataset.libCh;
      state.libraryPageLimit = 36;
      render();
    });
  });

  root.querySelectorAll("[data-lib-spec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.libSpec;
      state.librarySpecialty = state.librarySpecialty === target && target !== "all" ? "all" : target;
      state.libraryPageLimit = 36;
      render();
    });
  });

  root.querySelectorAll("[data-lib-prio]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.libraryPriority = btn.dataset.libPrio;
      state.libraryPageLimit = 36;
      render();
    });
  });

  const btnLibMore = document.getElementById("btn-lib-load-more");
  if (btnLibMore) {
    btnLibMore.addEventListener("click", () => {
      state.libraryPageLimit += 36;
      render();
    });
  }

  const btnBack = document.getElementById("btn-back-library");
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      state.selectedDiseaseId = null;
      render();
    });
  }

  const btnJumpExp = document.getElementById("btn-jump-explorer");
  if (btnJumpExp) {
    btnJumpExp.addEventListener("click", () => switchTab("explorer"));
  }

  root.querySelectorAll("[data-disease-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.diseaseSection = btn.dataset.diseaseSec;
      render();
    });
  });

  root.querySelectorAll("[data-scen-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedScenarioIdx = Number(btn.dataset.scenIdx);
      state.selectedLineIdx = 0;
      render();
    });
  });

  root.querySelectorAll("[data-line-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedLineIdx = Number(btn.dataset.lineIdx);
      render();
    });
  });

  const inpWeight = document.getElementById("inp-weight-kg");
  if (inpWeight) {
    inpWeight.addEventListener("change", (e) => {
      const w = Number(e.target.value.replace(",", "."));
      if (Number.isFinite(w) && w >= 20 && w <= 250) {
        state.patientWeightKg = w;
        state.demographics.weight_kg = w;
        claimManualOwnership("demo", "weight_kg", false);
        render();
      }
    });
  }

  root.querySelectorAll("[data-base-drug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.baseDrug;
      if (state.baselineDrugIds.has(id)) {
        state.baselineDrugIds.delete(id);
        claimManualOwnership("drugs", id, true);
      } else {
        state.baselineDrugIds.add(id);
        claimManualOwnership("drugs", id, false);
      }
      render();
    });
  });

  const btnCopyOrders = document.getElementById("btn-copy-orders");
  if (btnCopyOrders) {
    btnCopyOrders.addEventListener("click", async () => {
      const txt = btnCopyOrders.dataset.ordersJson || "[]";
      try {
        await navigator.clipboard.writeText(txt);
        btnCopyOrders.textContent = "✓ Copiado al portapapeles";
        setTimeout(() => {
          btnCopyOrders.textContent = "Copiar MedicationOrder[] JSON";
        }, 1800);
      } catch {
        btnCopyOrders.textContent = "Ver JSON desplegable abajo";
      }
    });
  }
}

let lastStepRendered = state.explorerStep;

function render() {
  const root = document.getElementById("app-root");
  if (!root) return;

  if (state.tab === "explorer") {
    if (!document.getElementById("explorer-shell-root")) {
      mountExplorerShell(root);
    }
    renderExplorerDynamicZones();
    return;
  }

  document.body.classList.remove("narrative-focused");
  closeIntelliSense(false);
  root.innerHTML = renderLibraryView();
  bindLibraryEvents();
}

// Register offline PWA Service Worker (with seamless auto-refresh on SW upgrade)
if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")
) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadedForSw = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloadedForSw) {
      reloadedForSw = true;
      window.location.reload();
    }
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}

// Request persistent offline storage quota cleanly when supported (prevents LRU eviction on mobile)
if (navigator.storage && typeof navigator.storage.persist === "function") {
  navigator.storage.persist().catch(() => {});
}

// Bootstrap
document.getElementById("header-mascot").innerHTML = renderPascalMascotSvg("mint_green", 40, false);
document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
render();
