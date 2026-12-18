export const EXTERNAL_RX_LEXICON_V1 = [
    {
        drug_id: "palbociclib",
        name_es: "Palbociclib",
        inn_en: "palbociclib",
        atc: [
            "L01EF01"
        ],
        drug_class_es: "Inhibidor CDK4/6 (antineoplásico oral)",
        aliases_es: [
            "palbociclib",
            "ibrance"
        ],
        implied_antineoplastic_therapy: "cdk4_6_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresor (verificar hemograma/RAN) + sustrato CYP3A4 (evitar inhibidores/inductores potentes CYP3A4); sin señal QT_KNOWN propia."
    },
    {
        drug_id: "ribociclib",
        name_es: "Ribociclib",
        inn_en: "ribociclib",
        atc: [
            "L01EF02"
        ],
        drug_class_es: "Inhibidor CDK4/6 (antineoplásico oral · QT_KNOWN)",
        aliases_es: [
            "ribociclib",
            "kisqali"
        ],
        implied_antineoplastic_therapy: "cdk4_6_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Prolongación QTc conocida (QT_KNOWN), hepatotoxicidad, mielosupresión y sustrato CYP3A4: solicitar ECG, K+/Mg2+ y RAN."
    },
    {
        drug_id: "abemaciclib",
        name_es: "Abemaciclib",
        inn_en: "abemaciclib",
        atc: [
            "L01EF03"
        ],
        drug_class_es: "Inhibidor CDK4/6 (antineoplásico oral)",
        aliases_es: [
            "abemaciclib",
            "verzenio",
            "verzenios"
        ],
        implied_antineoplastic_therapy: "cdk4_6_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Muy alta incidencia de diarrea secretora (~80%), mielosupresión y sustrato CYP3A4; vigilar deshidratación, RAN y trombosis."
    },
    {
        drug_id: "pembrolizumab",
        name_es: "Pembrolizumab",
        inn_en: "pembrolizumab",
        atc: [
            "L01FF02"
        ],
        drug_class_es: "Inhibidor checkpoint anti-PD-1 (inmunoterapia)",
        aliases_es: [
            "pembrolizumab",
            "keytruda"
        ],
        implied_antineoplastic_therapy: "checkpoint_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de toxicidades inmunomediadas (colitis ICI, neumonitis, miocarditis, hepatitis, endocrinopatías)."
    },
    {
        drug_id: "nivolumab",
        name_es: "Nivolumab",
        inn_en: "nivolumab",
        atc: [
            "L01FF01"
        ],
        drug_class_es: "Inhibidor checkpoint anti-PD-1 (inmunoterapia)",
        aliases_es: [
            "nivolumab",
            "opdivo"
        ],
        implied_antineoplastic_therapy: "checkpoint_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de eventos adversos inmunomediados (colitis, neumonitis, hepatitis, hipofisitis, miocarditis)."
    },
    {
        drug_id: "atezolizumab",
        name_es: "Atezolizumab",
        inn_en: "atezolizumab",
        atc: [
            "L01FF05"
        ],
        drug_class_es: "Inhibidor checkpoint anti-PD-L1 (inmunoterapia)",
        aliases_es: [
            "atezolizumab",
            "tecentriq"
        ],
        implied_antineoplastic_therapy: "checkpoint_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de colitis, neumonitis, hepatitis y endocrinopatías inmunomediadas."
    },
    {
        drug_id: "durvalumab",
        name_es: "Durvalumab",
        inn_en: "durvalumab",
        atc: [
            "L01FF03"
        ],
        drug_class_es: "Inhibidor checkpoint anti-PD-L1 (inmunoterapia)",
        aliases_es: [
            "durvalumab",
            "imfinzi"
        ],
        implied_antineoplastic_therapy: "checkpoint_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de toxicidad inmunomediada (neumonitis, colitis, tiroiditis, insuficiencia suprarrenal)."
    },
    {
        drug_id: "ipilimumab",
        name_es: "Ipilimumab",
        inn_en: "ipilimumab",
        atc: [
            "L01FX04"
        ],
        drug_class_es: "Inhibidor checkpoint anti-CTLA-4 (inmunoterapia)",
        aliases_es: [
            "ipilimumab",
            "yervoy"
        ],
        implied_antineoplastic_therapy: "checkpoint_inhibitor",
        implies_active_cancer: true,
        clinical_watch_es: "Alto riesgo de colitis inmunomediada grave e hipofisitis; vigilar perforación y deshidratación."
    },
    {
        drug_id: "capecitabina",
        name_es: "Capecitabina",
        inn_en: "capecitabine",
        atc: [
            "L01BC06"
        ],
        drug_class_es: "Fluoropirimidina oral (citotóxico)",
        aliases_es: [
            "capecitabina",
            "capecitabine",
            "xeloda"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de diarrea severa, mucositis, síndrome mano-pie y toxicidad grave por déficit de DPD; interacción mayor con warfarina."
    },
    {
        drug_id: "fluorouracilo",
        name_es: "5-Fluorouracilo (5-FU)",
        inn_en: "fluorouracil",
        atc: [
            "L01BC02"
        ],
        drug_class_es: "Fluoropirimidina IV (citotóxico)",
        aliases_es: [
            "fluorouracilo",
            "5-fluorouracilo",
            "5-fu",
            "5fu",
            "folfox",
            "folfiri"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de diarrea grado 3-4, mucositis, neutropenia febril, vasoespasmo coronario y toxicidad DPD."
    },
    {
        drug_id: "irinotecan",
        name_es: "Irinotecán",
        inn_en: "irinotecan",
        atc: [
            "L01CE02"
        ],
        drug_class_es: "Inhibidor topoisomerasa I (citotóxico)",
        aliases_es: [
            "irinotecan",
            "camptosar"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Diarrea colinérgica precoz y diarrea tardía grave potencialmente mortal; riesgo elevado en síndrome de Gilbert (UGT1A1*28)."
    },
    {
        drug_id: "oxaliplatino",
        name_es: "Oxaliplatino",
        inn_en: "oxaliplatin",
        atc: [
            "L01XA03"
        ],
        drug_class_es: "Platino antineoplásico (citotóxico)",
        aliases_es: [
            "oxaliplatino",
            "oxaliplatin"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión, neuropatía periférica inducida por frío y toxicidad GI."
    },
    {
        drug_id: "cisplatino",
        name_es: "Cisplatino",
        inn_en: "cisplatin",
        atc: [
            "L01XA01"
        ],
        drug_class_es: "Platino antineoplásico (citotóxico nefrotóxico)",
        aliases_es: [
            "cisplatino",
            "cisplatin"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Alta nefrotoxicidad, hipomagnesemia, emetogenicidad severa y mielosupresión."
    },
    {
        drug_id: "carboplatino",
        name_es: "Carboplatino",
        inn_en: "carboplatin",
        atc: [
            "L01XA02"
        ],
        drug_class_es: "Platino antineoplásico (citotóxico)",
        aliases_es: [
            "carboplatino",
            "carboplatin"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión dosis-dependiente (trombocitopenia/neutropenia) ajustada a TFG."
    },
    {
        drug_id: "paclitaxel",
        name_es: "Paclitaxel",
        inn_en: "paclitaxel",
        atc: [
            "L01CD01"
        ],
        drug_class_es: "Taxano antineoplásico (citotóxico)",
        aliases_es: [
            "paclitaxel",
            "taxol",
            "nab-paclitaxel"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Neutropenia, neuropatía periférica y reacciones de hipersensibilidad."
    },
    {
        drug_id: "docetaxel",
        name_es: "Docetaxel",
        inn_en: "docetaxel",
        atc: [
            "L01CD02"
        ],
        drug_class_es: "Taxano antineoplásico (citotóxico)",
        aliases_es: [
            "docetaxel",
            "taxotere"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Alto riesgo de neutropenia febril, tiflitis/colitis neutropénica y retención hídrica."
    },
    {
        drug_id: "doxorrubicina",
        name_es: "Doxorrubicina",
        inn_en: "doxorubicin",
        atc: [
            "L01DB01"
        ],
        drug_class_es: "Antraciclina antineoplásica (citotóxico)",
        aliases_es: [
            "doxorrubicina",
            "doxorubicin",
            "adriamicina"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión severa, mucositis y cardiotoxicidad acumulativa (IC-FEr)."
    },
    {
        drug_id: "ciclofosfamida",
        name_es: "Ciclofosfamida",
        inn_en: "cyclophosphamide",
        atc: [
            "L01AA01"
        ],
        drug_class_es: "Agente alquilante citotóxico",
        aliases_es: [
            "ciclofosfamida",
            "cyclophosphamide"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión, cistitis hemorrágica, SIADH e inmunosupresión severa."
    },
    {
        drug_id: "metotrexato",
        name_es: "Metotrexato",
        inn_en: "methotrexate",
        atc: [
            "L01BA01"
        ],
        drug_class_es: "Antimetabolito antifolato (estrecho margen terapéutico)",
        aliases_es: [
            "metotrexato",
            "methotrexate",
            "metotrexate"
        ],
        implied_antineoplastic_therapy: "other_antineoplastic",
        implies_active_cancer: false,
        clinical_watch_es: "Estrecho margen terapéutico: toxicidad grave con AINEs, TMP-SMX, IBP o IRA (pancitopenia, mucositis, hepatotoxicidad)."
    },
    {
        drug_id: "gemcitabina",
        name_es: "Gemcitabina",
        inn_en: "gemcitabine",
        atc: [
            "L01BC05"
        ],
        drug_class_es: "Antimetabolito pirimidínico (citotóxico)",
        aliases_es: [
            "gemcitabina",
            "gemcitabine"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión y microangiopatía trombótica ocasional."
    },
    {
        drug_id: "etoposido",
        name_es: "Etopósido",
        inn_en: "etoposide",
        atc: [
            "L01CB01"
        ],
        drug_class_es: "Inhibidor topoisomerasa II (citotóxico)",
        aliases_es: [
            "etoposido",
            "etoposide"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Mielosupresión significativa y mucositis."
    },
    {
        drug_id: "temozolomida",
        name_es: "Temozolomida",
        inn_en: "temozolomide",
        atc: [
            "L01AX03"
        ],
        drug_class_es: "Alquilante oral (neuro-oncología)",
        aliases_es: [
            "temozolomida",
            "temozolomide",
            "temodal"
        ],
        implied_antineoplastic_therapy: "cytotoxic_chemo",
        implies_active_cancer: true,
        clinical_watch_es: "Trombocitopenia, linfopenia y riesgo de neumonía por Pneumocystis jirovecii."
    },
    {
        drug_id: "trastuzumab",
        name_es: "Trastuzumab",
        inn_en: "trastuzumab",
        atc: [
            "L01FD01"
        ],
        drug_class_es: "Anticuerpo monoclonal anti-HER2",
        aliases_es: [
            "trastuzumab",
            "herceptin",
            "trastuzumab deruxtecan",
            "enhertu",
            "t-dm1"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Vigilar cardiotoxicidad (FEVI) y neumonitis intersticial (especialmente con trastuzumab deruxtecán)."
    },
    {
        drug_id: "pertuzumab",
        name_es: "Pertuzumab",
        inn_en: "pertuzumab",
        atc: [
            "L01FD02"
        ],
        drug_class_es: "Anticuerpo monoclonal anti-HER2",
        aliases_es: [
            "pertuzumab",
            "perjeta"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Diarrea frecuente asociada a esquema anti-HER2 y vigilancia de FEVI."
    },
    {
        drug_id: "lapatinib",
        name_es: "Lapatinib",
        inn_en: "lapatinib",
        atc: [
            "L01EH01"
        ],
        drug_class_es: "Inhibidor tirosina quinasa anti-HER2/EGFR",
        aliases_es: [
            "lapatinib",
            "tykerb"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Alta incidencia de diarrea secretora, hepatotoxicidad y prolongación QTc."
    },
    {
        drug_id: "neratinib",
        name_es: "Neratinib",
        inn_en: "neratinib",
        atc: [
            "L01EH02"
        ],
        drug_class_es: "Inhibidor tirosina quinasa pan-HER",
        aliases_es: [
            "neratinib",
            "nerlynx"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Muy alta frecuencia de diarrea precoz (>80% sin profilaxis); vigilar deshidratación y electrolitos."
    },
    {
        drug_id: "tucatinib",
        name_es: "Tucatinib",
        inn_en: "tucatinib",
        atc: [
            "L01EH03"
        ],
        drug_class_es: "Inhibidor tirosina quinasa HER2 selectivo",
        aliases_es: [
            "tucatinib",
            "tukysa"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Diarrea severa y hepatotoxicidad, frecuentemente combinado con capecitabina y trastuzumab."
    },
    {
        drug_id: "imatinib",
        name_es: "Imatinib",
        inn_en: "imatinib",
        atc: [
            "L01EA01"
        ],
        drug_class_es: "Inhibidor BCR-ABL tirosina quinasa",
        aliases_es: [
            "imatinib",
            "glivec",
            "gleevec"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Sustrato/inhibidor CYP3A4, edemas, citopenias y diarrea."
    },
    {
        drug_id: "osimertinib",
        name_es: "Osimertinib",
        inn_en: "osimertinib",
        atc: [
            "L01EB04"
        ],
        drug_class_es: "Inhibidor EGFR de 3.ª generación",
        aliases_es: [
            "osimertinib",
            "tagrisso"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Diarrea, exantema, prolongación QTc y neumonitis intersticial."
    },
    {
        drug_id: "sunitinib",
        name_es: "Sunitinib",
        inn_en: "sunitinib",
        atc: [
            "L01EX01"
        ],
        drug_class_es: "Inhibidor multiquinasa anti-VEGF",
        aliases_es: [
            "sunitinib",
            "sutent"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Hipertensión, diarrea, hipotiroidismo, prolongación QTc y sangrado."
    },
    {
        drug_id: "sorafenib",
        name_es: "Sorafenib",
        inn_en: "sorafenib",
        atc: [
            "L01EX02"
        ],
        drug_class_es: "Inhibidor multiquinasa anti-VEGF",
        aliases_es: [
            "sorafenib",
            "nexavar"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Diarrea, síndrome mano-pie e hipertensión arterial."
    },
    {
        drug_id: "ibrutinib",
        name_es: "Ibrutinib",
        inn_en: "ibrutinib",
        atc: [
            "L01EL01"
        ],
        drug_class_es: "Inhibidor BTK (hemato-oncología)",
        aliases_es: [
            "ibrutinib",
            "imbruvica"
        ],
        implied_antineoplastic_therapy: "targeted_tki_her2_vegf",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de fibrilación auricular, sangrado (antiagregación plaquetaria) e infecciones oportunistas (Aspergillus)."
    },
    {
        drug_id: "venetoclax",
        name_es: "Venetoclax",
        inn_en: "venetoclax",
        atc: [
            "L01XX52"
        ],
        drug_class_es: "Inhibidor BCL-2 (hemato-oncología)",
        aliases_es: [
            "venetoclax",
            "venclexta",
            "venclyxto"
        ],
        implied_antineoplastic_therapy: "other_antineoplastic",
        implies_active_cancer: true,
        clinical_watch_es: "Riesgo de síndrome de lisis tumoral, neutropenia severa e interacción grave con inhibidores CYP3A4."
    },
    {
        drug_id: "lenalidomida",
        name_es: "Lenalidomida",
        inn_en: "lenalidomide",
        atc: [
            "L04AX04"
        ],
        drug_class_es: "Inmunomodulador hemato-oncológico (IMiD)",
        aliases_es: [
            "lenalidomida",
            "lenalidomide",
            "revlimid"
        ],
        implied_antineoplastic_therapy: "other_antineoplastic",
        implies_active_cancer: true,
        clinical_watch_es: "Alto riesgo de tromboembolismo venoso (TVP/TEP), neutropenia, diarrea por malabsorción biliar y teratogenicidad."
    },
    {
        drug_id: "bortezomib",
        name_es: "Bortezomib",
        inn_en: "bortezomib",
        atc: [
            "L01XG01"
        ],
        drug_class_es: "Inhibidor del proteasoma (mieloma múltiple)",
        aliases_es: [
            "bortezomib",
            "velcade"
        ],
        implied_antineoplastic_therapy: "other_antineoplastic",
        implies_active_cancer: true,
        clinical_watch_es: "Neuropatía periférica, reactivación de herpes zóster y trombocitopenia."
    },
    {
        drug_id: "letrozol",
        name_es: "Letrozol",
        inn_en: "letrozole",
        atc: [
            "L02BG04"
        ],
        drug_class_es: "Inhibidor de aromatasa (terapia endocrina)",
        aliases_es: [
            "letrozol",
            "letrozole",
            "femara"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Frecuentemente combinado con CDK4/6i en cáncer de mama HR+; vigilar osteoporosis y artralgias."
    },
    {
        drug_id: "anastrozol",
        name_es: "Anastrozol",
        inn_en: "anastrozole",
        atc: [
            "L02BG03"
        ],
        drug_class_es: "Inhibidor de aromatasa (terapia endocrina)",
        aliases_es: [
            "anastrozol",
            "anastrozole",
            "arimidex"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Terapia hormonal de cáncer de mama HR+."
    },
    {
        drug_id: "exemestano",
        name_es: "Exemestano",
        inn_en: "exemestane",
        atc: [
            "L02BG06"
        ],
        drug_class_es: "Inhibidor de aromatasa esteroideo",
        aliases_es: [
            "exemestano",
            "exemestane",
            "aromasin"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Terapia hormonal en cáncer de mama HR+."
    },
    {
        drug_id: "fulvestrant",
        name_es: "Fulvestrant",
        inn_en: "fulvestrant",
        atc: [
            "L02BA03"
        ],
        drug_class_es: "Degradador selectivo del receptor estrogénico (SERD)",
        aliases_es: [
            "fulvestrant",
            "faslodex"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Usado solo o en combinación con palbociclib/ribociclib/abemaciclib en cáncer de mama metastásico."
    },
    {
        drug_id: "enzalutamida",
        name_es: "Enzalutamida",
        inn_en: "enzalutamide",
        atc: [
            "L02BB04"
        ],
        drug_class_es: "Antiandrógeno de nueva generación (inductor CYP3A4 potente)",
        aliases_es: [
            "enzalutamida",
            "enzalutamide",
            "xtandi"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Inductor potente de CYP3A4 (reduce niveles de DOACs/warfarina) y reduce umbral convulsivo."
    },
    {
        drug_id: "abiraterona",
        name_es: "Abiraterona",
        inn_en: "abiraterone",
        atc: [
            "L02BX03"
        ],
        drug_class_es: "Inhibidor CYP17 (cáncer de próstata)",
        aliases_es: [
            "abiraterona",
            "abiraterone",
            "zytiga"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Causa exceso mineralocorticoide (hipertensión, hipopotasemia, retención hídrica); siempre con prednisona."
    },
    {
        drug_id: "leuprolida",
        name_es: "Leuprolida / Goserelina (análogo GnRH)",
        inn_en: "leuprorelin",
        atc: [
            "L02AE02"
        ],
        drug_class_es: "Análogo GnRH (deprivación hormonal)",
        aliases_es: [
            "leuprolida",
            "leuprorelina",
            "goserelina",
            "zoladex",
            "lupron"
        ],
        implied_antineoplastic_therapy: "endocrine_only",
        implies_active_cancer: true,
        clinical_watch_es: "Terapia de deprivación androgénica/estrogénica."
    },
    {
        drug_id: "tacrolimus",
        name_es: "Tacrolimus",
        inn_en: "tacrolimus",
        atc: [
            "L04AD02"
        ],
        drug_class_es: "Inhibidor de calcineurina (inmunosupresor NTI)",
        aliases_es: [
            "tacrolimus",
            "prograf"
        ],
        clinical_watch_es: "Estrecho margen terapéutico (CYP3A4): nefrotoxicidad, hiperkalemia, neurotoxicidad; interacciones graves con azoles y macrólidos."
    },
    {
        drug_id: "ciclosporina",
        name_es: "Ciclosporina",
        inn_en: "ciclosporin",
        atc: [
            "L04AD01"
        ],
        drug_class_es: "Inhibidor de calcineurina (inmunosupresor NTI)",
        aliases_es: [
            "ciclosporina",
            "cyclosporine",
            "sandimmun"
        ],
        clinical_watch_es: "Nefrotoxicidad, hipertensión e interacciones mayores CYP3A4/P-gp."
    },
    {
        drug_id: "micofenolato",
        name_es: "Micofenolato mofetilo",
        inn_en: "mycophenolic_acid",
        atc: [
            "L04AA06"
        ],
        drug_class_es: "Inmunosupresor antimetabolito",
        aliases_es: [
            "micofenolato",
            "mycophenolate",
            "cellcept"
        ],
        clinical_watch_es: "Causa frecuente de diarrea crónica/colitis por micofenolato, leucopenia y teratogenicidad grave."
    },
    {
        drug_id: "azatioprina",
        name_es: "Azatioprina",
        inn_en: "azathioprine",
        atc: [
            "L04AX01"
        ],
        drug_class_es: "Inmunosupresor tiopurínico",
        aliases_es: [
            "azatioprina",
            "azathioprine",
            "imuran"
        ],
        clinical_watch_es: "Interacción grave con alopurinol (pancitopenia severa); riesgo de pancreatitis y hepatotoxicidad."
    },
    {
        drug_id: "rituximab",
        name_es: "Rituximab",
        inn_en: "rituximab",
        atc: [
            "L01FA01"
        ],
        drug_class_es: "Anticuerpo monoclonal anti-CD20",
        aliases_es: [
            "rituximab",
            "mabthera"
        ],
        clinical_watch_es: "Riesgo de reactivación de VHB, hipogammaglobulinemia y neutropenia tardía."
    },
    {
        drug_id: "infliximab",
        name_es: "Infliximab / Adalimumab (anti-TNF)",
        inn_en: "infliximab",
        atc: [
            "L04AB02"
        ],
        drug_class_es: "Biológico anti-TNF alfa",
        aliases_es: [
            "infliximab",
            "adalimumab",
            "humira",
            "remicade"
        ],
        clinical_watch_es: "Riesgo de reactivación de tuberculosis, micosis endémicas e infecciones oportunistas."
    },
    {
        drug_id: "prednisona",
        name_es: "Prednisona / Prednisolona",
        inn_en: "prednisone",
        atc: [
            "H02AB07"
        ],
        drug_class_es: "Corticoide sistémico",
        aliases_es: [
            "prednisona",
            "prednisolona",
            "meprednisona",
            "deltisona"
        ],
        clinical_watch_es: "Hiperglucemia, inmunosupresión, riesgo de insuficiencia suprarrenal al retiro brusco y hemorragia digestiva con AINEs."
    },
    {
        drug_id: "dexametasona",
        name_es: "Dexametasona",
        inn_en: "dexamethasone",
        atc: [
            "H02AB02"
        ],
        drug_class_es: "Corticoide sistémico de alta potencia",
        aliases_es: [
            "dexametasona",
            "dexamethasone"
        ],
        clinical_watch_es: "Hiperglucemia, supresión eje HHA, inductor CYP3A4 moderado y riesgo GI."
    },
    {
        drug_id: "metilprednisolona",
        name_es: "Metilprednisolona",
        inn_en: "methylprednisolone",
        atc: [
            "H02AB04"
        ],
        drug_class_es: "Corticoide sistémico IV/VO",
        aliases_es: [
            "metilprednisolona",
            "solumedrol"
        ],
        clinical_watch_es: "Inmunosupresión, hiperglucemia e hipertensión."
    },
    {
        drug_id: "amoxicilina_clavulanico",
        name_es: "Amoxicilina / Ácido clavulánico",
        inn_en: "amoxicillin_clavulanate",
        atc: [
            "J01CR02"
        ],
        drug_class_es: "Betalactámico con inhibidor de betalactamasa",
        aliases_es: [
            "amoxicilina clavulanico",
            "amoxicilina con clavulanico",
            "amoxi clav",
            "augmentin",
            "optamox"
        ],
        clinical_watch_es: "Desencadenante frecuente de diarrea asociada a antibióticos, C. difficile y colestasis medicamentosa."
    },
    {
        drug_id: "clindamicina",
        name_es: "Clindamicina",
        inn_en: "clindamycin",
        atc: [
            "J01FF01"
        ],
        drug_class_es: "Lincosamida antibiótica",
        aliases_es: [
            "clindamicina",
            "clindamycin"
        ],
        clinical_watch_es: "Uno de los mayores factores de riesgo de colitis por Clostridioides difficile."
    },
    {
        drug_id: "ceftriaxona",
        name_es: "Ceftriaxona",
        inn_en: "ceftriaxone",
        atc: [
            "J01DD04"
        ],
        drug_class_es: "Cefalosporina de 3.ª generación",
        aliases_es: [
            "ceftriaxona",
            "ceftriaxone"
        ],
        clinical_watch_es: "Riesgo de colitis por C. difficile y precipitación con calcio IV en neonatos."
    },
    {
        drug_id: "cefepime",
        name_es: "Cefepime",
        inn_en: "cefepime",
        atc: [
            "J01DE01"
        ],
        drug_class_es: "Cefalosporina antipseudomónica de 4.ª generación",
        aliases_es: [
            "cefepime",
            "cefepima"
        ],
        clinical_watch_es: "Riesgo de encefalopatía neurotóxica si no se ajusta a TFG en IRA/ERC."
    },
    {
        drug_id: "piperacilina_tazobactam",
        name_es: "Piperacilina / Tazobactam",
        inn_en: "piperacillin_tazobactam",
        atc: [
            "J01CR05"
        ],
        drug_class_es: "Penicilina antipseudomónica",
        aliases_es: [
            "piperacilina tazobactam",
            "piperacilina",
            "pip tazo",
            "tazocin"
        ],
        clinical_watch_es: "Vigilar nefrotoxicidad aumentada si se combina con vancomicina."
    },
    {
        drug_id: "azitromicina",
        name_es: "Azitromicina",
        inn_en: "azithromycin",
        atc: [
            "J01FA10"
        ],
        drug_class_es: "Macrólido azálido (sin inhibición potente CYP3A4)",
        aliases_es: [
            "azitromicina",
            "azithromycin"
        ],
        clinical_watch_es: "Preferida frente a claritromicina en pacientes con sustratos CYP3A4 (CDK4/6i/estatinas), pero vigilar QTc."
    },
    {
        drug_id: "metronidazol",
        name_es: "Metronidazol",
        inn_en: "metronidazole",
        atc: [
            "J01XD01"
        ],
        drug_class_es: "Nitroimidazol antianaerobio/antiparasitario",
        aliases_es: [
            "metronidazol",
            "metronidazole",
            "flagyl"
        ],
        clinical_watch_es: "Efecto disulfiram con alcohol y potenciación de warfarina."
    },
    {
        drug_id: "vancomicina",
        name_es: "Vancomicina",
        inn_en: "vancomycin",
        atc: [
            "J01XA01"
        ],
        drug_class_es: "Glucopéptido anti-MRSA",
        aliases_es: [
            "vancomicina",
            "vancomycin"
        ],
        clinical_watch_es: "Nefrotoxicidad (especialmente con piperacilina-tazobactam o aminoglucósidos) y monitoreo AUC/valle."
    },
    {
        drug_id: "trimetoprima_sulfametoxazol",
        name_es: "Trimetoprima / Sulfametoxazol (TMP-SMX)",
        inn_en: "sulfamethoxazole_trimethoprim",
        atc: [
            "J01EE01"
        ],
        drug_class_es: "Sulfonamida antibacteriana / profilaxis PJP",
        aliases_es: [
            "trimetoprima sulfametoxazol",
            "cotrimoxazol",
            "bactrim",
            "tmp-smx",
            "tms"
        ],
        clinical_watch_es: "Riesgo de hiperkalemia (especialmente con IECA/espironolactona), elevación de creatinina, mielotoxicidad con metotrexato y DRESS/SJS."
    },
    {
        drug_id: "fluconazol",
        name_es: "Fluconazol",
        inn_en: "fluconazole",
        atc: [
            "J02AC01"
        ],
        drug_class_es: "Antifúngico triazol (inhibidor CYP2C9/CYP3A4 moderado)",
        aliases_es: [
            "fluconazol",
            "fluconazole"
        ],
        clinical_watch_es: "Prolongación QTc e inhibición de CYP2C9/3A4 (eleva warfarina, fenitoína y sustratos CYP3A4)."
    },
    {
        drug_id: "aciclovir",
        name_es: "Aciclovir / Valaciclovir",
        inn_en: "aciclovir",
        atc: [
            "J05AB01"
        ],
        drug_class_es: "Antiviral antiherpético",
        aliases_es: [
            "aciclovir",
            "valaciclovir",
            "acyclovir"
        ],
        clinical_watch_es: "Riesgo de nefropatía por cristales en pacientes deshidratados y neurotoxicidad en IRA/ERC."
    },
    {
        drug_id: "loperamida",
        name_es: "Loperamida",
        inn_en: "loperamide",
        atc: [
            "A07DA03"
        ],
        drug_class_es: "Antidiarreico inhibidor de motilidad",
        aliases_es: [
            "loperamida",
            "loperamide",
            "imodium"
        ],
        clinical_watch_es: "Evitar en diarrea febril, disentérica (sangre), colitis por C. difficile o neutropenia por riesgo de megacolon tóxico."
    },
    {
        drug_id: "metoclopramida",
        name_es: "Metoclopramida",
        inn_en: "metoclopramide",
        atc: [
            "A03FA01"
        ],
        drug_class_es: "Procinético / antiemético antagonista D2",
        aliases_es: [
            "metoclopramida",
            "reliveran",
            "primperan"
        ],
        clinical_watch_es: "Riesgo de distonía aguda, parkinsonismo y prolongación QTc."
    },
    {
        drug_id: "pantoprazol",
        name_es: "Pantoprazol",
        inn_en: "pantoprazole",
        atc: [
            "A02BC02"
        ],
        drug_class_es: "Inhibidor de bomba de protones (IBP)",
        aliases_es: [
            "pantoprazol",
            "pantoprazole"
        ],
        clinical_watch_es: "Menor inhibición CYP2C19 que omeprazol; uso prolongado se asocia a hipomagnesemia y mayor riesgo de C. difficile."
    },
    {
        drug_id: "naproxeno",
        name_es: "Naproxeno / Diclofenaco / Ketorolac (AINE)",
        inn_en: "naproxen",
        atc: [
            "M01AE02"
        ],
        drug_class_es: "Antiinflamatorio no esteroideo (AINE)",
        aliases_es: [
            "naproxeno",
            "diclofenaco",
            "diclofenac",
            "ketorolac",
            "ketorolaco",
            "meloxicam",
            "celecoxib"
        ],
        clinical_watch_es: "Evitar en deshidratación, IRA/ERC, hemorragia digestiva o anticoagulación (triple whammy con IECA + diurético)."
    },
    {
        drug_id: "aspirina",
        name_es: "Ácido acetilsalicílico (Aspirina)",
        inn_en: "acetylsalicylic_acid",
        atc: [
            "B01AC06"
        ],
        drug_class_es: "Antiagregante plaquetario",
        aliases_es: [
            "aspirina",
            "acido acetilsalicilico",
            "aas"
        ],
        clinical_watch_es: "Riesgo de sangrado gastrointestinal y aditivo con anticoagulantes/AINEs."
    },
    {
        drug_id: "clopidogrel",
        name_es: "Clopidogrel",
        inn_en: "clopidogrel",
        atc: [
            "B01AC04"
        ],
        drug_class_es: "Antiagregante inhibidor P2Y12 (profármaco CYP2C19)",
        aliases_es: [
            "clopidogrel",
            "plavix"
        ],
        clinical_watch_es: "Requiere activación por CYP2C19 (evitar omeprazol/esomeprazol); riesgo hemorrágico."
    },
    {
        drug_id: "rivaroxaban",
        name_es: "Rivaroxabán",
        inn_en: "rivaroxaban",
        atc: [
            "B01AF01"
        ],
        drug_class_es: "Anticoagulante oral directo (DOAC anti-Xa)",
        aliases_es: [
            "rivaroxaban",
            "xarelto"
        ],
        clinical_watch_es: "Sustrato CYP3A4/P-gp; riesgo hemorrágico y ajuste obligatorio por TFG."
    },
    {
        drug_id: "dabigatran",
        name_es: "Dabigatrán",
        inn_en: "dabigatran",
        atc: [
            "B01AE07"
        ],
        drug_class_es: "Anticoagulante oral directo (DOAC anti-IIa)",
        aliases_es: [
            "dabigatran",
            "pradaxa"
        ],
        clinical_watch_es: "80% eliminación renal: alto riesgo de sangrado en deshidratación/IRA."
    },
    {
        drug_id: "warfarina",
        name_es: "Warfarina / Acenocumarol",
        inn_en: "warfarin",
        atc: [
            "B01AA03"
        ],
        drug_class_es: "Anticoagulante antagonista de vitamina K (AVK)",
        aliases_es: [
            "warfarina",
            "acenocumarol",
            "sintrom",
            "coumadin"
        ],
        clinical_watch_es: "Múltiples interacciones CYP2C9 (capecitabina, fluconazol, metronidazol, amiodarona); monitorizar RIN."
    },
    {
        drug_id: "enoxaparina",
        name_es: "Enoxaparina (HBPM)",
        inn_en: "enoxaparin",
        atc: [
            "B01AB05"
        ],
        drug_class_es: "Heparina de bajo peso molecular",
        aliases_es: [
            "enoxaparina",
            "clexane",
            "hbpm"
        ],
        clinical_watch_es: "Acumulación en TFG <30 mL/min y riesgo de trombocitopenia inducida por heparina (HIT)."
    },
    {
        drug_id: "metformina",
        name_es: "Metformina",
        inn_en: "metformin",
        atc: [
            "A10BA02"
        ],
        drug_class_es: "Biguanida antidiabética",
        aliases_es: [
            "metformina",
            "metformin",
            "glucophage"
        ],
        clinical_watch_es: "Suspender temporalmente en deshidratación severa, IRA, hipoxia o sepsis por riesgo de acidosis láctica."
    },
    {
        drug_id: "empagliflozina",
        name_es: "Empagliflozina / Dapagliflozina (iSGLT2)",
        inn_en: "empagliflozin",
        atc: [
            "A10BK03"
        ],
        drug_class_es: "Inhibidor SGLT2",
        aliases_es: [
            "empagliflozina",
            "dapagliflozina",
            "canagliflozina",
            "jardiance",
            "forxiga"
        ],
        clinical_watch_es: "Regla de días de enfermedad: suspender en diarrea/deshidratación/ayuno por riesgo de cetoacidosis diabética euglucémica e IRA."
    },
    {
        drug_id: "insulina",
        name_es: "Insulina (basal / rápida)",
        inn_en: "insulin",
        atc: [
            "A10AE04"
        ],
        drug_class_es: "Insulina parenteral",
        aliases_es: [
            "insulina",
            "insulina glargina",
            "insulina nph",
            "insulina rapida",
            "lantus"
        ],
        clinical_watch_es: "Riesgo de hipoglucemia grave ante baja ingesta oral o IRA; no suspender basal completamente en DM1 (riesgo de CAD)."
    },
    {
        drug_id: "enalapril",
        name_es: "Enalapril / Ramipril / Lisinopril (IECA)",
        inn_en: "enalapril",
        atc: [
            "C09AA02"
        ],
        drug_class_es: "Inhibidor de la ECA (IECA)",
        aliases_es: [
            "enalapril",
            "ramipril",
            "lisinopril",
            "perindopril"
        ],
        clinical_watch_es: "Regla de días de enfermedad: pausa transitoria en deshidratación/diarrea por riesgo de IRA prerrenal e hiperkalemia."
    },
    {
        drug_id: "losartan",
        name_es: "Losartán / Valsartán / Candesartán (ARA-II)",
        inn_en: "losartan",
        atc: [
            "C09CA01"
        ],
        drug_class_es: "Antagonista receptor angiotensina II (ARA-II)",
        aliases_es: [
            "losartan",
            "valsartan",
            "candesartan",
            "telmisartan",
            "irbesartan"
        ],
        clinical_watch_es: "Regla de días de enfermedad: pausa transitoria durante hipovolemia aguda para prevenir IRA prerrenal."
    },
    {
        drug_id: "hidroclorotiazida",
        name_es: "Hidroclorotiazida / Clortalidona (tiazida)",
        inn_en: "hydrochlorothiazide",
        atc: [
            "C03AA03"
        ],
        drug_class_es: "Diurético tiazídico",
        aliases_es: [
            "hidroclorotiazida",
            "clortalidona",
            "indapamida"
        ],
        clinical_watch_es: "Agrava hipovolemia, hipopotasemia e hiponatremia durante diarrea/vómitos."
    },
    {
        drug_id: "metoprolol",
        name_es: "Metoprolol / Bisoprolol / Carvedilol (betabloqueante)",
        inn_en: "metoprolol",
        atc: [
            "C07AB02"
        ],
        drug_class_es: "Betabloqueante adrenérgico",
        aliases_es: [
            "metoprolol",
            "bisoprolol",
            "carvedilol",
            "atenolol",
            "propranolol"
        ],
        clinical_watch_es: "Puede enmascarar taquicardia compensatoria en hipovolemia/sepsis y agravar bradicardia/bloqueo AV."
    },
    {
        drug_id: "digoxina",
        name_es: "Digoxina",
        inn_en: "digoxin",
        atc: [
            "C01AA05"
        ],
        drug_class_es: "Glucósido digitálico (NTI)",
        aliases_es: [
            "digoxina",
            "digoxin"
        ],
        clinical_watch_es: "La hipopotasemia e IRA por diarrea/deshidratación precipitan intoxicación digitálica grave."
    },
    {
        drug_id: "litio",
        name_es: "Carbonato de litio",
        inn_en: "lithium",
        atc: [
            "N05AN01"
        ],
        drug_class_es: "Estabilizador del ánimo (NTI renal)",
        aliases_es: [
            "litio",
            "carbonato de litio"
        ],
        clinical_watch_es: "Deshidratación, diarrea, AINEs o IECA precipitan intoxicación aguda por litio (neurológica/renal)."
    },
    {
        drug_id: "morfina",
        name_es: "Morfina / Oxicodona / Tramadol (opioide)",
        inn_en: "morphine",
        atc: [
            "N02AA01"
        ],
        drug_class_es: "Analgésico opioide",
        aliases_es: [
            "morfina",
            "oxicodona",
            "tramadol",
            "codeina",
            "metadona"
        ],
        clinical_watch_es: "Acumulación de metabolitos activos en IRA (sedación/depresión respiratoria); precaución con benzodiacepinas."
    },
    {
        drug_id: "clozapina",
        name_es: "Clozapina",
        inn_en: "clozapine",
        atc: [
            "N05AH02"
        ],
        drug_class_es: "Antipsicótico atípico (riesgo agranulocitosis)",
        aliases_es: [
            "clozapina",
            "clozapine"
        ],
        clinical_watch_es: "Riesgo de agranulocitosis (verificar hemograma ante fiebre/infección), miocarditis e íleo paralítico."
    },
    {
        drug_id: "carbamazepina",
        name_es: "Carbamazepina",
        inn_en: "carbamazepine",
        atc: [
            "N03AF01"
        ],
        drug_class_es: "Anticonvulsivante inductor CYP3A4 potente",
        aliases_es: [
            "carbamazepina",
            "carbamazepine",
            "tegretol"
        ],
        clinical_watch_es: "Inductor potente de CYP3A4 (reduce eficacia de CDK4/6i y DOACs), riesgo de hiponatremia/SIADH y DRESS/SJS."
    },
    {
        drug_id: "colchicina",
        name_es: "Colchicina",
        inn_en: "colchicine",
        atc: [
            "M04AC01"
        ],
        drug_class_es: "Antigotoso antimitótico (NTI CYP3A4/P-gp)",
        aliases_es: [
            "colchicina",
            "colchicine"
        ],
        clinical_watch_es: "Causa frecuente de diarrea tóxica; interacción potencialmente fatal con claritromicina/inhibidores CYP3A4-P-gp o IRA."
    },
    {
        drug_id: "alopurinol",
        name_es: "Alopurinol",
        inn_en: "allopurinol",
        atc: [
            "M04AA01"
        ],
        drug_class_es: "Inhibidor de xantina oxidasa",
        aliases_es: [
            "alopurinol",
            "allopurinol"
        ],
        clinical_watch_es: "Causa frecuente de DRESS/SJS-NET; interacción severa con azatioprina."
    }
];
function foldRxKey(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}
const BY_ID = new Map(EXTERNAL_RX_LEXICON_V1.map((e)=>[
        e.drug_id,
        e
    ]));
const BY_ALIAS = (()=>{
    const m = new Map();
    for (const e of EXTERNAL_RX_LEXICON_V1){
        m.set(foldRxKey(e.drug_id), e);
        m.set(foldRxKey(e.name_es), e);
        m.set(foldRxKey(e.inn_en), e);
        for (const a of e.aliases_es){
            const fa = foldRxKey(a);
            if (fa && !m.has(fa)) m.set(fa, e);
        }
    }
    return m;
})();
export function getExternalRxById(drugId) {
    return BY_ID.get(drugId) ?? null;
}
export function lookupExternalRxDrug(query) {
    const fq = foldRxKey(query);
    if (!fq) return null;
    return BY_ALIAS.get(fq) ?? null;
}
export function toExternalBaselineDrugSpec(entry) {
    return {
        drug_id: entry.drug_id,
        name_es: entry.name_es,
        atc: entry.atc,
        ...entry.extra_tags && entry.extra_tags.length > 0 ? {
            tags: entry.extra_tags
        } : {}
    };
}


//# sourceURL=external_rx_lexicon.ts