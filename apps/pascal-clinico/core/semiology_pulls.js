export const SEMIOLOGY_PULL_CLUSTERS_V1 = [
    {
        cluster_id: "pull_deshidratacion",
        label_es: "Signos de deshidratación / depleción de volumen",
        short_label_es: "Deshidratación",
        icon: "💧",
        clinical_domain: "constitucional",
        trigger_aliases_es: [
            "deshidratacion",
            "deplecion de volumen",
            "hipovolemia",
            "volumen",
            "hidratacion",
            "deshid"
        ],
        parent_concept_ids: [
            "concept_dehydration_signs"
        ],
        description_es: "Signos objetivos de depleción hidroelectrolítica en adulto y pediatría (mucosas, turgencia, ortostatismo, diuresis y perfusión).",
        items: [
            {
                dictionary_id: "sem_mucosas_secas",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_signo_del_pliegue",
                role: "core",
                priority: 95
            },
            {
                dictionary_id: "sem_hipotension_ortostatica",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_sed_intensa",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_oliguria",
                role: "severity",
                priority: 84
            },
            {
                dictionary_id: "sem_vital_tachycardia",
                role: "severity",
                priority: 78
            },
            {
                dictionary_id: "sem_llanto_sin_lagrimas",
                role: "core",
                priority: 74
            },
            {
                dictionary_id: "sem_signo_pliegue_ojos_hundidos",
                role: "severity",
                priority: 72
            },
            {
                dictionary_id: "sem_card_mottled_skin_cap_refill",
                role: "red_flag",
                priority: 68
            },
            {
                dictionary_id: "sem_extremidades_frias",
                role: "red_flag",
                priority: 65
            },
            {
                dictionary_id: "sem_somnolencia_letargo",
                role: "red_flag",
                priority: 62
            },
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 60
            }
        ]
    },
    {
        cluster_id: "pull_cefalea",
        label_es: "Signos de alarma en cefalea (SNOOP10)",
        short_label_es: "Cefalea (alarma)",
        icon: "🧠",
        clinical_domain: "neurologico",
        trigger_aliases_es: [
            "cefalea",
            "dolor de cabeza",
            "migrana",
            "snoop",
            "cefalalgia"
        ],
        parent_concept_ids: [
            "concept_headache_acute"
        ],
        description_es: "Banderas rojas semiológicas en cefalea aguda: meningeos, focalidad, hipertensión endocraneana y arteritis temporal.",
        items: [
            {
                dictionary_id: "sem_cefalea_trueno",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_rigidez_nuca",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_fotofobia",
                role: "core",
                priority: 90
            },
            {
                dictionary_id: "sem_signo_kernig",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_signo_brudzinski",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_papiledema",
                role: "red_flag",
                priority: 82
            },
            {
                dictionary_id: "sem_debilidad_focal_miembro",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_diplopia",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_anisocoria",
                role: "red_flag",
                priority: 74
            },
            {
                dictionary_id: "sem_vomitos_en_proyectil",
                role: "red_flag",
                priority: 72
            },
            {
                dictionary_id: "sem_arteria_temporal_engrosada",
                role: "red_flag",
                priority: 70
            },
            {
                dictionary_id: "sem_hipertension_severa",
                role: "red_flag",
                priority: 66
            },
            {
                dictionary_id: "sem_vital_fever",
                role: "severity",
                priority: 64
            }
        ]
    },
    {
        cluster_id: "pull_dolor_toracico",
        label_es: "Signos en dolor torácico agudo",
        short_label_es: "Dolor torácico",
        icon: "🫀",
        clinical_domain: "cardiovascular",
        trigger_aliases_es: [
            "dolor toracico",
            "dolor de pecho",
            "toracico",
            "precordial",
            "angina",
            "coronario",
            "pecho"
        ],
        parent_concept_ids: [
            "concept_chest_pain"
        ],
        description_es: "Hallazgos de cabecera clave para diferenciar SCA, disección aórtica, pericarditis/taponamiento, TEP y neumotórax.",
        items: [
            {
                dictionary_id: "sem_const_diaphoresis",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_card_pulse_asymmetry",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_card_pericardial_rub",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_card_elevated_jvp",
                role: "red_flag",
                priority: 88
            },
            {
                dictionary_id: "sem_card_pulsus_paradoxus",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_resp_pleuritic_chest_pain",
                role: "core",
                priority: 82
            },
            {
                dictionary_id: "sem_resp_absent_breath_sounds",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_card_s3_gallop",
                role: "severity",
                priority: 76
            },
            {
                dictionary_id: "sem_resp_pulmonary_crackles",
                role: "severity",
                priority: 74
            },
            {
                dictionary_id: "sem_vital_hypoxemia",
                role: "red_flag",
                priority: 70
            },
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 68
            }
        ]
    },
    {
        cluster_id: "pull_disnea",
        label_es: "Signos de dificultad respiratoria / disnea",
        short_label_es: "Disnea / respiratorio",
        icon: "🫁",
        clinical_domain: "respiratorio",
        trigger_aliases_es: [
            "disnea",
            "dificultad respiratoria",
            "respiratorio",
            "insuficiencia respiratoria",
            "falta de aire",
            "pulmonar"
        ],
        parent_concept_ids: [
            "concept_dyspnea_progressive",
            "concept_acute_worsening_dyspnea"
        ],
        description_es: "Semiología respiratoria y cardiopulmonar a la cabecera: mecánica ventilatoria, auscultación, hipoxemia y congestión.",
        items: [
            {
                dictionary_id: "sem_resp_pulmonary_crackles",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_resp_wheezing",
                role: "core",
                priority: 96
            },
            {
                dictionary_id: "sem_resp_intercostal_retractions",
                role: "red_flag",
                priority: 92
            },
            {
                dictionary_id: "sem_vital_tachypnea",
                role: "red_flag",
                priority: 90
            },
            {
                dictionary_id: "sem_vital_hypoxemia",
                role: "red_flag",
                priority: 88
            },
            {
                dictionary_id: "sem_card_orthopnea",
                role: "core",
                priority: 84
            },
            {
                dictionary_id: "sem_resp_stridor",
                role: "red_flag",
                priority: 82
            },
            {
                dictionary_id: "sem_resp_absent_breath_sounds",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_card_central_cyanosis",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_card_elevated_jvp",
                role: "severity",
                priority: 72
            },
            {
                dictionary_id: "sem_card_bilateral_feet_edema",
                role: "core",
                priority: 68
            }
        ]
    },
    {
        cluster_id: "pull_abdomen_agudo",
        label_es: "Signos de abdomen agudo / peritoneales",
        short_label_es: "Abdomen agudo",
        icon: "🩺",
        clinical_domain: "gastrointestinal",
        trigger_aliases_es: [
            "abdomen",
            "abdomen agudo",
            "dolor abdominal",
            "peritoneal",
            "peritoneales",
            "irritacion peritoneal",
            "apendicitis"
        ],
        parent_concept_ids: [
            "concept_abdominal_pain_acute"
        ],
        description_es: "Maniobras peritoneales, biliares, obstructivas y signos de sangrado digestivo en el examen abdominal.",
        items: [
            {
                dictionary_id: "sem_defensa_peritoneal",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_signo_de_blumberg",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_signo_de_murphy",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_signo_de_rovsing",
                role: "core",
                priority: 88
            },
            {
                dictionary_id: "sem_signo_del_psoas",
                role: "core",
                priority: 84
            },
            {
                dictionary_id: "sem_distension_abdominal",
                role: "core",
                priority: 82
            },
            {
                dictionary_id: "sem_ruidos_hidroaereos_metalicos",
                role: "severity",
                priority: 78
            },
            {
                dictionary_id: "sem_ictericia",
                role: "core",
                priority: 74
            },
            {
                dictionary_id: "sem_ascitis_matidez_desplazable",
                role: "core",
                priority: 70
            },
            {
                dictionary_id: "sem_melena",
                role: "red_flag",
                priority: 68
            },
            {
                dictionary_id: "sem_hematoquecia",
                role: "red_flag",
                priority: 66
            }
        ]
    },
    {
        cluster_id: "pull_diarrea_gi",
        label_es: "Signos en diarrea aguda / colitis",
        short_label_es: "Diarrea / colitis",
        icon: "🦠",
        clinical_domain: "gastrointestinal",
        trigger_aliases_es: [
            "diarrea",
            "gastroenteritis",
            "colitis",
            "disenteria",
            "digestivo"
        ],
        parent_concept_ids: [
            "concept_diarrhea_acute"
        ],
        description_es: "Signos para estratificar hidratación, invasividad mucosa (disentería), peritonismo/tiflitis y severidad en diarrea aguda.",
        items: [
            {
                dictionary_id: "sem_mucosas_secas",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_hipotension_ortostatica",
                role: "core",
                priority: 96
            },
            {
                dictionary_id: "sem_signo_del_pliegue",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_hematoquecia",
                role: "red_flag",
                priority: 90
            },
            {
                dictionary_id: "sem_tenesmo_rectal",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_vital_fever",
                role: "severity",
                priority: 84
            },
            {
                dictionary_id: "sem_defensa_peritoneal",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_distension_abdominal",
                role: "severity",
                priority: 76
            },
            {
                dictionary_id: "sem_oliguria",
                role: "severity",
                priority: 74
            },
            {
                dictionary_id: "sem_card_mottled_skin_cap_refill",
                role: "red_flag",
                priority: 68
            }
        ]
    },
    {
        cluster_id: "pull_fiebre_sepsis",
        label_es: "Signos de sepsis / alarma en fiebre",
        short_label_es: "Sepsis / fiebre",
        icon: "🌡️",
        clinical_domain: "infeccioso",
        trigger_aliases_es: [
            "sepsis",
            "fiebre",
            "infeccion",
            "shock septico",
            "bacteriemia",
            "qsofa"
        ],
        parent_concept_ids: [
            "concept_fever"
        ],
        description_es: "Criterios clínicos de disfunción orgánica (qSOFA), hipoperfusión periférica y focos críticos en síndrome febril agudo.",
        items: [
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_vital_tachypnea",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_confusion_aguda",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_card_mottled_skin_cap_refill",
                role: "red_flag",
                priority: 90
            },
            {
                dictionary_id: "sem_extremidades_frias",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_petequias",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_rigidez_nuca",
                role: "red_flag",
                priority: 82
            },
            {
                dictionary_id: "sem_oliguria",
                role: "severity",
                priority: 80
            },
            {
                dictionary_id: "sem_escalofrios_intensos",
                role: "core",
                priority: 76
            },
            {
                dictionary_id: "sem_vital_tachycardia",
                role: "severity",
                priority: 72
            }
        ]
    },
    {
        cluster_id: "pull_neuro_acv",
        label_es: "Signos neurológicos focales / código ACV",
        short_label_es: "Focalidad / ACV",
        icon: "⚡",
        clinical_domain: "neurologico",
        trigger_aliases_es: [
            "acv",
            "ictus",
            "stroke",
            "neurologico",
            "neurologicos",
            "focalidad",
            "focal",
            "neuro"
        ],
        parent_concept_ids: [
            "concept_focal_neuro_weakness",
            "concept_speech_deficit"
        ],
        description_es: "Exploración neurológica rápida tipo FAST/BE-FAST y signos de tronco o hipertensión intracraneal.",
        items: [
            {
                dictionary_id: "sem_debilidad_focal_miembro",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_asimetria_facial",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_afasia_disartria",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_inestabilidad_ataxia",
                role: "core",
                priority: 88
            },
            {
                dictionary_id: "sem_diplopia",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_anisocoria",
                role: "red_flag",
                priority: 82
            },
            {
                dictionary_id: "sem_signo_babinski",
                role: "core",
                priority: 78
            },
            {
                dictionary_id: "sem_somnolencia_letargo",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_convulsion",
                role: "red_flag",
                priority: 72
            },
            {
                dictionary_id: "sem_hipertension_severa",
                role: "severity",
                priority: 68
            }
        ]
    },
    {
        cluster_id: "pull_meningeo",
        label_es: "Signos meníngeos / neuroinfección",
        short_label_es: "Meníngeos",
        icon: "🛡️",
        clinical_domain: "neurologico",
        trigger_aliases_es: [
            "meningeo",
            "meningeos",
            "meningitis",
            "irritacion meningea",
            "meningismo"
        ],
        parent_concept_ids: [
            "concept_headache_acute",
            "concept_fever"
        ],
        description_es: "Maniobras de irritación meníngea, púrpura fulminante y signos de hipertensión endocraneana.",
        items: [
            {
                dictionary_id: "sem_rigidez_nuca",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_signo_kernig",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_signo_brudzinski",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_fotofobia",
                role: "core",
                priority: 88
            },
            {
                dictionary_id: "sem_petequias",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_vital_fever",
                role: "core",
                priority: 82
            },
            {
                dictionary_id: "sem_confusion_aguda",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_vomitos_en_proyectil",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_papiledema",
                role: "red_flag",
                priority: 74
            }
        ]
    },
    {
        cluster_id: "pull_shock_hipoperfusion",
        label_es: "Signos de shock / hipoperfusión tisular",
        short_label_es: "Shock / perfusión",
        icon: "🚨",
        clinical_domain: "cardiovascular",
        trigger_aliases_es: [
            "shock",
            "choque",
            "hipoperfusion",
            "perfusion",
            "inestabilidad hemodinamica"
        ],
        parent_concept_ids: [
            "concept_hypotension"
        ],
        description_es: "Ventanas clínicas de hipoperfusión tisular: piel, diuresis, sensorio y hemodinamia.",
        items: [
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_card_mottled_skin_cap_refill",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_extremidades_frias",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_oliguria",
                role: "red_flag",
                priority: 90
            },
            {
                dictionary_id: "sem_somnolencia_letargo",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_vital_tachycardia",
                role: "severity",
                priority: 84
            },
            {
                dictionary_id: "sem_card_central_cyanosis",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_hipotension_ortostatica",
                role: "core",
                priority: 74
            }
        ]
    },
    {
        cluster_id: "pull_insuficiencia_cardiaca",
        label_es: "Signos de congestión / insuficiencia cardíaca",
        short_label_es: "Congestión / IC",
        icon: "❤️",
        clinical_domain: "cardiovascular",
        trigger_aliases_es: [
            "insuficiencia cardiaca",
            "congestion",
            "sobrecarga de volumen",
            "ic",
            "falla cardiaca",
            "edema agudo"
        ],
        parent_concept_ids: [
            "concept_dyspnea_progressive",
            "concept_bilateral_peripheral_edema"
        ],
        description_es: "Perfil húmedo/seco y frío/caliente de Stevenson: ortopnea, IY, RHY, tercer ruido, crepitantes y edemas.",
        items: [
            {
                dictionary_id: "sem_card_orthopnea",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_card_pnd",
                role: "core",
                priority: 96
            },
            {
                dictionary_id: "sem_card_elevated_jvp",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_card_hepatojugular_reflux",
                role: "core",
                priority: 90
            },
            {
                dictionary_id: "sem_card_s3_gallop",
                role: "severity",
                priority: 88
            },
            {
                dictionary_id: "sem_resp_pulmonary_crackles",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_card_bilateral_feet_edema",
                role: "core",
                priority: 82
            },
            {
                dictionary_id: "sem_extremidades_frias",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_ascitis_matidez_desplazable",
                role: "severity",
                priority: 70
            }
        ]
    },
    {
        cluster_id: "pull_tvp_tep",
        label_es: "Signos de TVP / tromboembolismo pulmonar",
        short_label_es: "TVP / TEP",
        icon: "🩸",
        clinical_domain: "cardiovascular",
        trigger_aliases_es: [
            "tvp",
            "tep",
            "trombosis",
            "embolia pulmonar",
            "tromboembolismo",
            "pierna hinchada"
        ],
        parent_concept_ids: [
            "concept_unilateral_leg_swelling"
        ],
        description_es: "Signos periféricos de TVP y hallazgos cardiopulmonares de TEP (criterios clínicos de Wells).",
        items: [
            {
                dictionary_id: "sem_card_unilateral_leg_edema",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_card_homans_sign",
                role: "core",
                priority: 90
            },
            {
                dictionary_id: "sem_resp_acute_worsening_dyspnea",
                role: "red_flag",
                priority: 88
            },
            {
                dictionary_id: "sem_resp_pleuritic_chest_pain",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_resp_hemoptysis",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_vital_tachycardia",
                role: "severity",
                priority: 82
            },
            {
                dictionary_id: "sem_vital_hypoxemia",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 74
            }
        ]
    },
    {
        cluster_id: "pull_urinario_renal",
        label_es: "Signos urinarios / nefrourológicos",
        short_label_es: "Urinario / renal",
        icon: "🫧",
        clinical_domain: "nefro_urologico",
        trigger_aliases_es: [
            "urinario",
            "urinarios",
            "renal",
            "itu",
            "pielonefritis",
            "cistitis",
            "orina",
            "nefrologico"
        ],
        parent_concept_ids: [
            "concept_dysuria_luts",
            "concept_oliguria_anuria"
        ],
        description_es: "Síntomas irritativos bajos, puñopercusión lumbar (Giordano), globo vesical y signos de lesión renal aguda.",
        items: [
            {
                dictionary_id: "sem_disuria",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_polaquiuria",
                role: "core",
                priority: 95
            },
            {
                dictionary_id: "sem_urgencia_miccional",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_punopercusion_lumbar_giordano",
                role: "core",
                priority: 90
            },
            {
                dictionary_id: "sem_hematuria",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_oliguria",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_globo_vesical",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_retencion_urinaria_aguda",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_vital_fever",
                role: "severity",
                priority: 74
            }
        ]
    },
    {
        cluster_id: "pull_hepatico_cirrosis",
        label_es: "Signos de hepatopatía / hipertensión portal",
        short_label_es: "Hepático / cirrosis",
        icon: "🟡",
        clinical_domain: "gastrointestinal",
        trigger_aliases_es: [
            "hepatico",
            "cirrosis",
            "ictericia",
            "higado",
            "insuficiencia hepatica",
            "encefalopatia hepatica"
        ],
        parent_concept_ids: [
            "concept_jaundice_icterus"
        ],
        description_es: "Estigmas de hepatopatía crónica, ascitis, encefalopatía hepática (asterixis) y sangrado variceal.",
        items: [
            {
                dictionary_id: "sem_ictericia",
                role: "core",
                priority: 100
            },
            {
                dictionary_id: "sem_asterixis",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_ascitis_matidez_desplazable",
                role: "core",
                priority: 92
            },
            {
                dictionary_id: "sem_aranas_vasculares",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_eritema_palmar",
                role: "core",
                priority: 82
            },
            {
                dictionary_id: "sem_hepatomegalia",
                role: "core",
                priority: 80
            },
            {
                dictionary_id: "sem_esplenomegalia",
                role: "core",
                priority: 78
            },
            {
                dictionary_id: "sem_hematemesis",
                role: "red_flag",
                priority: 74
            },
            {
                dictionary_id: "sem_melena",
                role: "red_flag",
                priority: 72
            }
        ]
    },
    {
        cluster_id: "pull_oncologico_alarma",
        label_es: "Signos de urgencia oncológica / toxicidad",
        short_label_es: "Urgencia oncológica",
        icon: "🎗️",
        clinical_domain: "hemato_oncologico",
        trigger_aliases_es: [
            "oncologico",
            "oncologia",
            "cancer",
            "quimioterapia",
            "neoplasia",
            "neutropenia",
            "metastasis"
        ],
        parent_concept_ids: [
            "concept_lymphadenopathy_weight_loss"
        ],
        description_es: "Signos de alerta en el paciente oncológico: fiebre/neutropenia, tiflitis, hipercalcemia, compresión medular, VCS y TVP.",
        items: [
            {
                dictionary_id: "sem_vital_fever",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_mucosas_secas",
                role: "core",
                priority: 94
            },
            {
                dictionary_id: "sem_mucositis_oral",
                role: "core",
                priority: 90
            },
            {
                dictionary_id: "sem_defensa_peritoneal",
                role: "red_flag",
                priority: 88
            },
            {
                dictionary_id: "sem_somnolencia_letargo",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_dolor_oseo_persistente",
                role: "severity",
                priority: 82
            },
            {
                dictionary_id: "sem_debilidad_focal_miembro",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_card_unilateral_leg_edema",
                role: "red_flag",
                priority: 78
            },
            {
                dictionary_id: "sem_card_mantle_edema",
                role: "red_flag",
                priority: 76
            },
            {
                dictionary_id: "sem_petequias",
                role: "red_flag",
                priority: 74
            },
            {
                dictionary_id: "sem_adenopatias_perifericas",
                role: "core",
                priority: 70
            }
        ]
    },
    {
        cluster_id: "pull_anafilaxia_alergia",
        label_es: "Signos de anafilaxia / vía aérea alérgica",
        short_label_es: "Anafilaxia / alergia",
        icon: "🐝",
        clinical_domain: "inmunologico",
        trigger_aliases_es: [
            "anafilaxia",
            "alergia",
            "reaccion alergica",
            "angioedema",
            "urticaria"
        ],
        parent_concept_ids: [
            "concept_wheezing_bronchospasm"
        ],
        description_es: "Compromiso mucocutáneo, vía aérea superior (estridor/angioedema), broncoespasmo y choque distributivo.",
        items: [
            {
                dictionary_id: "sem_angioedema_facial_lingual",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_resp_stridor",
                role: "red_flag",
                priority: 98
            },
            {
                dictionary_id: "sem_resp_wheezing",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 92
            },
            {
                dictionary_id: "sem_prurito_cutaneo",
                role: "core",
                priority: 86
            },
            {
                dictionary_id: "sem_placa_eritematosa",
                role: "core",
                priority: 84
            },
            {
                dictionary_id: "sem_resp_dysphonia",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_vital_tachycardia",
                role: "severity",
                priority: 76
            }
        ]
    },
    {
        cluster_id: "pull_alarma_general",
        label_es: "Signos de alarma críticos (ABCDE transversal)",
        short_label_es: "Signos de alarma",
        icon: "🚩",
        clinical_domain: "urgencias",
        trigger_aliases_es: [
            "alarma",
            "banderas rojas",
            "red flags",
            "gravedad",
            "criticos",
            "peligro",
            "urgencia"
        ],
        parent_concept_ids: [],
        description_es: "Banderas rojas transversales de alta letalidad a descartar en cualquier motivo de consulta en urgencias.",
        items: [
            {
                dictionary_id: "sem_vital_hypotension",
                role: "red_flag",
                priority: 100
            },
            {
                dictionary_id: "sem_vital_hypoxemia",
                role: "red_flag",
                priority: 98
            },
            {
                dictionary_id: "sem_resp_stridor",
                role: "red_flag",
                priority: 96
            },
            {
                dictionary_id: "sem_somnolencia_letargo",
                role: "red_flag",
                priority: 94
            },
            {
                dictionary_id: "sem_card_mottled_skin_cap_refill",
                role: "red_flag",
                priority: 92
            },
            {
                dictionary_id: "sem_rigidez_nuca",
                role: "red_flag",
                priority: 90
            },
            {
                dictionary_id: "sem_defensa_peritoneal",
                role: "red_flag",
                priority: 88
            },
            {
                dictionary_id: "sem_debilidad_focal_miembro",
                role: "red_flag",
                priority: 86
            },
            {
                dictionary_id: "sem_anisocoria",
                role: "red_flag",
                priority: 84
            },
            {
                dictionary_id: "sem_petequias",
                role: "red_flag",
                priority: 82
            },
            {
                dictionary_id: "sem_hipertension_severa",
                role: "red_flag",
                priority: 80
            },
            {
                dictionary_id: "sem_extremidades_frias",
                role: "red_flag",
                priority: 78
            }
        ]
    }
];
function foldPullText(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}
const CLUSTER_BY_ID = new Map(SEMIOLOGY_PULL_CLUSTERS_V1.map((c)=>[
        c.cluster_id,
        c
    ]));
const CLUSTER_BY_PARENT_CONCEPT = (()=>{
    const m = new Map();
    for (const c of SEMIOLOGY_PULL_CLUSTERS_V1){
        for (const pid of c.parent_concept_ids){
            if (!m.has(pid)) m.set(pid, c);
        }
    }
    return m;
})();
export function getSemiologyPullClusterById(clusterId) {
    return CLUSTER_BY_ID.get(clusterId) ?? null;
}
export function getSemiologyPullClusterForConcept(conceptId) {
    return CLUSTER_BY_PARENT_CONCEPT.get(conceptId) ?? null;
}
export function summarizePullCluster(c) {
    return {
        cluster_id: c.cluster_id,
        label_es: c.label_es,
        short_label_es: c.short_label_es,
        icon: c.icon,
        description_es: c.description_es,
        item_count: c.items.length,
        red_flag_count: c.items.filter((it)=>it.role === "red_flag").length,
        parent_concept_ids: c.parent_concept_ids
    };
}
export function listAllPullClusterSummaries() {
    return SEMIOLOGY_PULL_CLUSTERS_V1.map(summarizePullCluster);
}
export function matchPullClustersByDomain(domainQuery) {
    const q = foldPullText(domainQuery);
    if (!q) return [
        ...SEMIOLOGY_PULL_CLUSTERS_V1
    ];
    const scored = [];
    for (const c of SEMIOLOGY_PULL_CLUSTERS_V1){
        let best = 0;
        const labelFold = foldPullText(c.label_es);
        const shortFold = foldPullText(c.short_label_es);
        if (shortFold === q || labelFold === q) best = Math.max(best, 100);
        else if (shortFold.startsWith(q)) best = Math.max(best, 88);
        else if (labelFold.includes(q)) best = Math.max(best, 72);
        for (const al of c.trigger_aliases_es){
            const af = foldPullText(al);
            if (af === q) best = Math.max(best, 100);
            else if (af.startsWith(q)) best = Math.max(best, 90);
            else if (q.startsWith(af) && af.length >= 4) best = Math.max(best, 84);
            else if (af.includes(q) && q.length >= 3) best = Math.max(best, 70);
        }
        if (best > 0) scored.push({
            cluster: c,
            score: best
        });
    }
    scored.sort((a, b)=>b.score - a.score || (a.cluster.cluster_id < b.cluster.cluster_id ? -1 : 1));
    return scored.map((x)=>x.cluster);
}
export function validateSemiologyPullClustersV1(dict, clusters = SEMIOLOGY_PULL_CLUSTERS_V1) {
    const errors = [];
    if (!Array.isArray(clusters) || clusters.length < 15) {
        errors.push(`V19: expected >=15 semiology pull clusters, got ${Array.isArray(clusters) ? clusters.length : 0}`);
        return errors;
    }
    const dictById = new Map();
    for (const e of dict.entries ?? [])dictById.set(e.id, e);
    const seenClusters = new Set();
    const lbRe = /\(\?<[=!]/;
    for (const c of clusters){
        if (!c.cluster_id || seenClusters.has(c.cluster_id)) {
            errors.push(`V19.${String(c.cluster_id)}: missing or duplicate cluster_id`);
            continue;
        }
        seenClusters.add(c.cluster_id);
        if (!c.items || c.items.length < 5) {
            errors.push(`V19.${c.cluster_id}: expected >=5 items, got ${c.items?.length ?? 0}`);
        }
        if (!c.trigger_aliases_es || c.trigger_aliases_es.length === 0) {
            errors.push(`V19.${c.cluster_id}: missing trigger_aliases_es`);
        }
        const blob = `${c.label_es} ${c.short_label_es} ${c.description_es} ${(c.trigger_aliases_es ?? []).join(" ")}`;
        if (lbRe.test(blob)) {
            errors.push(`V19.${c.cluster_id}: forbidden lookbehind pattern`);
        }
        const seenItems = new Set();
        for (const it of c.items ?? []){
            if (seenItems.has(it.dictionary_id)) {
                errors.push(`V19.${c.cluster_id}: duplicate item '${it.dictionary_id}'`);
            }
            seenItems.add(it.dictionary_id);
            if (!dictById.has(it.dictionary_id)) {
                errors.push(`V19.${c.cluster_id}: dangling dictionary_id '${it.dictionary_id}'`);
            }
        }
    }
    return errors;
}


//# sourceURL=semiology_pulls.ts