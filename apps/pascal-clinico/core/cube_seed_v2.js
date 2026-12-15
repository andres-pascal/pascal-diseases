// Auto-generated from packages/core/src/cube_seed_v2.json
const cube = {
  "cube_version": "2.4.0-ola1a",
  "schema_version": "2.0.0",
  "pascal_rx_contract_version": "2.1.0",
  "last_reviewed_at": "2026-12-15",
  "language": "es",
  "disclaimer": "Cubo clínico computable PASCAL-Dx v2.2.0 (Nivel Pascal Clínico — Cimientos de Escala) con motor estadístico unificado H-CCLR + 4-Acciones CLU + EVSI/ENBS Credal + Diferencial Multi-Hipótesis + Explorador Global 2-Etapas + Matriz Tier-2 ATC. Requiere revisión editorial institucional antes de despliegue asistencial.",
  "guidelines_registry": {
    "registry_version": "2.0.0",
    "last_updated": "2026-12-15",
    "guidelines": {
      "IDSA_ASPERGILLOSIS_2016": {
        "guideline_id": "IDSA_ASPERGILLOSIS_2016",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Practice Guidelines for the Diagnosis and Management of Aspergillosis: 2016 Update by the Infectious Diseases Society of America",
        "organization": "IDSA",
        "year": 2016,
        "region_scope": "international",
        "evidence_system": "IDSA_GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1093/cid/ciw326",
        "doi": "10.1093/cid/ciw326",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-06-15",
        "superseded_by": null,
        "notes": "Guía troncal internacional para diagnóstico, TDM de triazoles y líneas terapéuticas en aspergilosis invasiva."
      },
      "ECIL6_IA_2017": {
        "guideline_id": "ECIL6_IA_2017",
        "document_type": "cpg",
        "clinical_domains": [
          "treatment",
          "monitoring"
        ],
        "title": "ECIL-6 Guidelines for the Treatment of Invasive Candidiasis, Aspergillosis and Mucormycosis in Leukemia and Hematopoietic Stem Cell Transplant Patients",
        "organization": "ECIL (European Conference on Infections in Leukaemia)",
        "year": 2017,
        "region_scope": "europe",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.3324/haematol.2016.152900",
        "doi": "10.3324/haematol.2016.152900",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-06-15",
        "superseded_by": null,
        "notes": "Sitúa Voriconazol e Isavuconazol en nivel AI para primera línea en hematología/HSCT."
      },
      "EORTC_MSGERC_2020": {
        "guideline_id": "EORTC_MSGERC_2020",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "Revision and Update of the Consensus Definitions of Invasive Fungal Disease From the EORTC and MSGERC",
        "organization": "EORTC / MSGERC",
        "year": 2020,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1093/cid/ciz1008",
        "doi": "10.1093/cid/ciz1008",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Criterios diagnósticos canónicos (Probada / Probable / Posible) para infección fúngica invasiva."
      },
      "ATS_IDSA_CAP_2019": {
        "guideline_id": "ATS_IDSA_CAP_2019",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "Diagnosis and Treatment of Adults with Community-acquired Pneumonia. An Official Clinical Practice Guideline of the ATS and IDSA",
        "organization": "ATS / IDSA",
        "year": 2019,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "partially_updated",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1164/rccm.201908-1581ST",
        "doi": "10.1164/rccm.201908-1581ST",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-06-15",
        "superseded_by": null,
        "notes": "Guía de referencia para estratificación ambulatorio/sala/UCI y esquemas empíricos en NAC de adultos (complementada por ERS/ESCMID 2023 y consensos LATAM)."
      },
      "ERS_ESCMID_SCAP_2023": {
        "guideline_id": "ERS_ESCMID_SCAP_2023",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "ERS/ESICM/ESCMID/ALAT Guidelines for the Management of Severe Community-Acquired Pneumonia",
        "organization": "ERS / ESICM / ESCMID / ALAT",
        "year": 2023,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1183/13993003.00735-2022",
        "doi": "10.1183/13993003.00735-2022",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Incluye coautoría latinoamericana (ALAT); aborda NAC grave en UCI, diagnóstico molecular y corticoides en shock."
      },
      "ALAT_SADI_NAC_LATAM": {
        "guideline_id": "ALAT_SADI_NAC_LATAM",
        "document_type": "antimicrobial_stewardship",
        "clinical_domains": [
          "diagnosis",
          "treatment"
        ],
        "title": "Recomendaciones Latinoamericanas / Consenso SADI-AAMR-ALAT para Neumonía Adquirida en la Comunidad en Adultos",
        "organization": "ALAT / SADI / AAMR",
        "year": 2023,
        "region_scope": "latam",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 24,
        "url_or_doi": "https://alatorax.org/es/guias",
        "doi": null,
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Adaptación regional LATAM considerando susceptibilidad local de S. pneumoniae y acceso a antimicrobianos."
      },
      "ESC_HF_2021_2023": {
        "guideline_id": "ESC_HF_2021_2023",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "2021 ESC Guidelines for the Diagnosis and Treatment of Acute and Chronic Heart Failure & 2023 Focused Update",
        "organization": "ESC (European Society of Cardiology)",
        "year": 2023,
        "region_scope": "international",
        "evidence_system": "ESC_CLASS",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1093/eurheartj/ehad195",
        "doi": "10.1093/eurheartj/ehad195",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Cuádruple terapia fundacional Clase I Nivel A en IC-FEr + actualización 2023 de implementación rápida (STRONG-HF)."
      },
      "AHA_ACC_HFSA_HF_2022": {
        "guideline_id": "AHA_ACC_HFSA_HF_2022",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure",
        "organization": "AHA / ACC / HFSA",
        "year": 2022,
        "region_scope": "north_america",
        "evidence_system": "AHA_ACC",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1161/CIR.0000000000001063",
        "doi": "10.1161/CIR.0000000000001063",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-06-15",
        "superseded_by": null,
        "notes": "Estadios A-D, cuádruple GDMT y recomendación explícita de evitar AINEs en IC-FEr (Clase III: Harm)."
      },
      "UNIVERSAL_DEF_HF_2021": {
        "guideline_id": "UNIVERSAL_DEF_HF_2021",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "Universal Definition and Classification of Heart Failure (HFSA/HFA-ESC/JHFS)",
        "organization": "HFSA / HFA-ESC / JHFS",
        "year": 2021,
        "region_scope": "international",
        "evidence_system": "ESC_CLASS",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1002/ejhf.2115",
        "doi": "10.1002/ejhf.2115",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2029-12-15",
        "superseded_by": null,
        "notes": "Criterios diagnósticos universales basados en síntomas/signos + alteración estructural/funcional + péptidos natriuréticos o congestión objetiva."
      },
      "ILAE_SE_2015": {
        "guideline_id": "ILAE_SE_2015",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "A Definition and Classification of Status Epilepticus — Report of the ILAE Task Force on Classification of Status Epilepticus",
        "organization": "ILAE (International League Against Epilepsy)",
        "year": 2015,
        "region_scope": "international",
        "evidence_system": "ILAE_CONSENSUS",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1111/epi.13121",
        "doi": "10.1111/epi.13121",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2029-12-15",
        "superseded_by": null,
        "notes": "Define dimensiones temporales operacionales t1 (5 min inicio de tratamiento urgente) y t2 (30 min riesgo de daño neuronal irreversible)."
      },
      "AES_SE_2016": {
        "guideline_id": "AES_SE_2016",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Evidence-Based Guideline: Treatment of Convulsive Status Epilepticus in Children and Adults: Report of the Guideline Committee of the American Epilepsy Society",
        "organization": "AES (American Epilepsy Society)",
        "year": 2016,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.5698/1535-7597-16.1.48",
        "doi": "10.5698/1535-7597-16.1.48",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-06-15",
        "superseded_by": null,
        "notes": "Algoritmo escalonado por fases temporales: 1L benzodiacepinas (0-20 min), 2L levetiracetam/valproato/fosfenitoína (20-40 min), 3L anestésicos (>40 min)."
      },
      "ESETT_SE_2019": {
        "guideline_id": "ESETT_SE_2019",
        "document_type": "pivotal_rct",
        "clinical_domains": [
          "treatment"
        ],
        "title": "Randomized Trial of Three Anticonvulsant Medications for Status Epilepticus (ESETT Trial, NEJM 2019)",
        "organization": "NIH / NETT / PECARN",
        "year": 2019,
        "region_scope": "international",
        "evidence_system": "RCT_LEVEL_1",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1056/NEJMoa1905795",
        "doi": "10.1056/NEJMoa1905795",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2029-12-15",
        "superseded_by": null,
        "notes": "ECA pivote (también indexado como ESETT_NEJM_2019): demuestra equivalencia (~45–47% cese a 60 min) entre levetiracetam, fosfenitoína y valproato."
      },
      "DSM5_TR_2022": {
        "guideline_id": "DSM5_TR_2022",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "Diagnostic and Statistical Manual of Mental Disorders, Fifth Edition, Text Revision (DSM-5-TR)",
        "organization": "APA (American Psychiatric Association)",
        "year": 2022,
        "region_scope": "international",
        "evidence_system": "DSM_TR",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1176/appi.books.9780890425787",
        "doi": "10.1176/appi.books.9780890425787",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2029-12-15",
        "superseded_by": null,
        "notes": "Criterios diagnósticos estándar para episodio depresivo mayor (>=5 de 9 síntomas durante >=2 semanas)."
      },
      "CANMAT_MDD_2023": {
        "guideline_id": "CANMAT_MDD_2023",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Canadian Network for Mood and Anxiety Treatments (CANMAT) 2023 Update on Clinical Guidelines for Management of Major Depressive Disorder in Adults",
        "organization": "CANMAT",
        "year": 2024,
        "region_scope": "international",
        "evidence_system": "CANMAT",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1177/07067437241245384",
        "doi": "10.1177/07067437241245384",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Guía de referencia mundial por líneas farmacológicas y psicoterapéuticas en TDM adulto."
      },
      "NICE_NG222_DEPRESSION_2022": {
        "guideline_id": "NICE_NG222_DEPRESSION_2022",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Depression in Adults: Treatment and Management (NICE Guideline NG222)",
        "organization": "NICE",
        "year": 2022,
        "region_scope": "europe",
        "evidence_system": "NICE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://www.nice.org.uk/guidance/ng222",
        "doi": null,
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-06-15",
        "superseded_by": null,
        "notes": "Enfoque escalonado por severidad, seguimiento precoz de riesgo suicida y retirada gradual (taper)."
      },
      "CPIC_PGX_GUIDELINES": {
        "guideline_id": "CPIC_PGX_GUIDELINES",
        "document_type": "pgx_guideline",
        "clinical_domains": [
          "treatment",
          "monitoring"
        ],
        "title": "Clinical Pharmacogenetics Implementation Consortium (CPIC) Guidelines (CYP2D6/Tamoxifen, CYP2C19/Voriconazole, CYP2C9/Phenytoin, SSRI/SNRI)",
        "organization": "CPIC",
        "year": 2023,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://cpicpgx.org/guidelines/",
        "doi": null,
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Anclaje farmacogenético común entre PASCAL-Dx y PASCAL-Rx v2.1.0."
      },
      "ESC_PE_2019": {
        "guideline_id": "ESC_PE_2019",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "2019 ESC Guidelines for the Diagnosis and Management of Acute Pulmonary Embolism (developed in collaboration with ERS)",
        "organization": "ESC / ERS",
        "year": 2019,
        "region_scope": "international",
        "evidence_system": "ESC_CLASS",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1093/eurheartj/ehz405",
        "doi": "10.1093/eurheartj/ehz405",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Algoritmo diagnóstico estratificado por probabilidad clínica (Wells/Ginebra), Dímero-D ajustado por edad, angio-TC pulmonar, estratificación de riesgo hemodinámico/sPESI y anticoagulación 1L con DOACs."
      },
      "ESC_ACS_2023": {
        "guideline_id": "ESC_ACS_2023",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "2023 ESC Guidelines for the Management of Acute Coronary Syndromes",
        "organization": "ESC (European Society of Cardiology)",
        "year": 2023,
        "region_scope": "international",
        "evidence_system": "ESC_CLASS",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1093/eurheartj/ehad191",
        "doi": "10.1093/eurheartj/ehad191",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Guía unificada para SCACEST y SCASEST: ECG en <=10 min, protocolo hs-cTn 0h/1h, DAPT, reperfusión urgente y estatina de alta intensidad Clase I Nivel A."
      },
      "FOURTH_UDMI_2018": {
        "guideline_id": "FOURTH_UDMI_2018",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "Fourth Universal Definition of Myocardial Infarction (ESC/ACC/AHA/WHF Task Force)",
        "organization": "ESC / ACC / AHA / WHF",
        "year": 2018,
        "region_scope": "international",
        "evidence_system": "ESC_CLASS",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1093/eurheartj/ehy462",
        "doi": "10.1093/eurheartj/ehy462",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Define daño miocárdico agudo (ascenso/descenso de cTn >p99) más criterio isquémico clínico, electrocardiográfico o de imagen (IAM tipos 1-5)."
      },
      "SSC_SEPSIS_2021": {
        "guideline_id": "SSC_SEPSIS_2021",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021",
        "organization": "SCCM / ESICM (Surviving Sepsis Campaign)",
        "year": 2021,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.1097/CCM.0000000000005337",
        "doi": "10.1097/CCM.0000000000005337",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Paquete 1 hora: hemocultivos, lactato, antimicrobianos IV de amplio espectro (<1 h en shock séptico), cristaloides balanceados 30 mL/kg, noradrenalina 1L (PAM >=65 mmHg) e hidrocortisona en shock refractario."
      },
      "SEPSIS_3_2016": {
        "guideline_id": "SEPSIS_3_2016",
        "document_type": "definitional_consensus",
        "clinical_domains": [
          "diagnosis",
          "criteria"
        ],
        "title": "The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)",
        "organization": "SCCM / ESICM Task Force",
        "year": 2016,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1001/jama.2016.0287",
        "doi": "10.1001/jama.2016.0287",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Define sepsis como disfunción orgánica potencialmente mortal (aumento SOFA >=2) por respuesta desregulada a infección, y shock séptico por vasopresores para PAM >=65 más lactato >2 mmol/L."
      },
      "ESCMID_MENINGITIS_2016": {
        "guideline_id": "ESCMID_MENINGITIS_2016",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "ESCMID Guideline: Diagnosis and Treatment of Acute Bacterial Meningitis",
        "organization": "ESCMID",
        "year": 2016,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 48,
        "url_or_doi": "https://doi.org/10.1016/j.cmi.2016.01.007",
        "doi": "10.1016/j.cmi.2016.01.007",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-06-15",
        "superseded_by": null,
        "notes": "Guía europea de referencia: antibiótico + dexametasona <=1 h sin retrasar por TC craneal, criterios estrictos de TC previa a punción lumbar y cobertura de Listeria en >=50 años o inmunocomprometidos."
      },
      "IDSA_MENINGITIS_2004": {
        "guideline_id": "IDSA_MENINGITIS_2004",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment"
        ],
        "title": "Practice Guidelines for the Management of Bacterial Meningitis",
        "organization": "IDSA",
        "year": 2004,
        "region_scope": "north_america",
        "evidence_system": "IDSA_GRADE",
        "status": "partially_updated",
        "review_cycle_months": 60,
        "url_or_doi": "https://doi.org/10.1086/425368",
        "doi": "10.1086/425368",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Guía fundacional IDSA sobre criterios de neuroimagen previa a PL, dosis meníngeas de ceftriaxona, vancomicina, ampicilina y meropenem, y dexametasona adyuvante."
      },
      "ADA_EASD_JBDS_DKA_2024": {
        "guideline_id": "ADA_EASD_JBDS_DKA_2024",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "Hyperglycemic Crises in Adults With Diabetes: A Consensus Report (ADA / EASD / JBDS / AACE / DTS)",
        "organization": "ADA / EASD / JBDS",
        "year": 2024,
        "region_scope": "international",
        "evidence_system": "GRADE",
        "status": "active",
        "review_cycle_months": 36,
        "url_or_doi": "https://doi.org/10.2337/dci24-0032",
        "doi": "10.2337/dci24-0032",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Actualiza criterios diagnósticos 2024 de CAD (glucosa >=200 mg/dL o antecedente de diabetes incluyendo CAD euglucémica por iSGLT2, beta-hidroxibutirato >=3.0 mmol/L, pH <7.30 o HCO3 <18 mEq/L) y protocolo seguro de reposición de K+ antes de insulina."
      },
      "AHA_ASA_AIS_2019": {
        "guideline_id": "AHA_ASA_AIS_2019",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "Guidelines for the Early Management of Patients With Acute Ischemic Stroke: 2019 Update to the 2018 Guidelines",
        "organization": "AHA / ASA",
        "year": 2019,
        "region_scope": "international",
        "evidence_system": "AHA_ACC",
        "status": "active",
        "review_cycle_months": 48,
        "url_or_doi": "https://doi.org/10.1161/STR.0000000000000211",
        "doi": "10.1161/STR.0000000000000211",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Guía troncal para ACV isquémico agudo: glucemia capilar minuto 0, TC craneal sin contraste <=20 min para excluir hemorragia, trombólisis IV <=4.5 h, trombectomía mecánica hasta 24 h en oclusión de gran vaso y prevención secundaria."
      },
      "AHA_ASA_ICH_2022": {
        "guideline_id": "AHA_ASA_ICH_2022",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "2022 Guideline for the Management of Patients With Spontaneous Intracerebral Hemorrhage",
        "organization": "AHA / ASA",
        "year": 2022,
        "region_scope": "international",
        "evidence_system": "AHA_ACC",
        "status": "active",
        "review_cycle_months": 48,
        "url_or_doi": "https://doi.org/10.1161/STR.0000000000000407",
        "doi": "10.1161/STR.0000000000000407",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2028-12-15",
        "superseded_by": null,
        "notes": "Confirmación obligatoria por TC craneal sin contraste, reversión inmediata de anticoagulación, control suave y sostenido de PAS objetivo ~140 mmHg (evitar descenso >70 mmHg en 1 h) y contraindicación de profilaxis anticonvulsiva rutinaria con fenitoína."
      },
      "GOLD_COPD_2023_2024": {
        "guideline_id": "GOLD_COPD_2023_2024",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "criteria",
          "treatment",
          "monitoring"
        ],
        "title": "Global Initiative for Chronic Obstructive Lung Disease (GOLD) Report: Executive Summary",
        "organization": "GOLD",
        "year": 2023,
        "region_scope": "international",
        "evidence_system": "GOLD_EVIDENCE",
        "status": "active",
        "review_cycle_months": 24,
        "url_or_doi": "https://doi.org/10.1183/13993003.00239-2023",
        "doi": "10.1183/13993003.00239-2023",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Estándar internacional de EPOC y exacerbación aguda (EAEPOC): O2 titulado a SpO2 88-92%, SABA/SAMA, prednisona 40 mg/d x 5 días, antibiótico si esputo purulento o VNI, y ventilación no invasiva en acidosis respiratoria (pH <=7.35, PaCO2 >=45 mmHg)."
      },
      "CANMAT_ISBD_BIPOLAR_2018": {
        "guideline_id": "CANMAT_ISBD_BIPOLAR_2018",
        "document_type": "cpg",
        "clinical_domains": [
          "diagnosis",
          "treatment",
          "monitoring"
        ],
        "title": "Canadian Network for Mood and Anxiety Treatments (CANMAT) and International Society for Bipolar Disorders (ISBD) 2018 Guidelines for the Management of Patients With Bipolar Disorder",
        "organization": "CANMAT / ISBD",
        "year": 2018,
        "region_scope": "international",
        "evidence_system": "CANMAT",
        "status": "active",
        "review_cycle_months": 48,
        "url_or_doi": "https://doi.org/10.1111/bdi.12609",
        "doi": "10.1111/bdi.12609",
        "last_verified_date": "2026-12-15",
        "next_review_due": "2027-12-15",
        "superseded_by": null,
        "notes": "Guía internacional de referencia por líneas para manía aguda (litio, quetiapina, valproato), depresión bipolar (quetiapina, lurasidona, lamotrigina) y prohibición explícita de antidepresivos en monoterapia en Trastorno Bipolar I."
      }
    }
  },
  "citations_registry": {
    "registry_version": "1.0.0",
    "last_updated": "2026-12-15",
    "description_es": "Registro bibliográfico verificado de estudios primarios DTA (metaanálisis, cohortes y ECAs) citados por PASCAL-Dx. Todo source_ref de evidencia Grado A/B debe resolver contra este registro o guidelines_registry.",
    "citations": {
      "van_Vugt_BMJ_2013": {
        "citation_id": "van_Vugt_BMJ_2013",
        "authors": "van Vugt SF, Broekhuizen BDL, Lammens C, et al.",
        "title": "Use of serum C reactive protein and procalcitonin concentrations in addition to symptoms and signs to predict pneumonia in patients presenting to primary care with acute cough: diagnostic study",
        "journal": "BMJ",
        "year": 2013,
        "study_design": "cohort_study_dta",
        "doi": "10.1136/bmj.f2450",
        "pmid": "23633005",
        "verified_via": "editorial_audit",
        "extracted_metrics_note": "LRs clínicos (fiebre, taquipnea, crepitantes focales) y estratos SSLR de PCR en neumonía adquirida en la comunidad."
      },
      "JAMA_RCE_Wang_2005": {
        "citation_id": "JAMA_RCE_Wang_2005",
        "authors": "Wang CS, FitzGerald JM, Schulzer M, Mak E, Ayas NT",
        "title": "Does This Dyspneic Patient in the Emergency Department Have Congestive Heart Failure?",
        "journal": "JAMA (The Rational Clinical Examination)",
        "year": 2005,
        "study_design": "meta_analysis_dta",
        "doi": "10.1001/jama.294.15.1944",
        "pmid": "16234500",
        "verified_via": "editorial_audit",
        "extracted_metrics_note": "Metaanálisis DTA de ortopnea, DPN, ingurgitación yugular/reflujo hepatoyugular, galope R3, crepitantes y edema periférico en insuficiencia cardíaca."
      },
      "Levis_BMJ_2019": {
        "citation_id": "Levis_BMJ_2019",
        "authors": "Levis B, Benedetti A, Thombs BD; DEPRESsion Screening Data (DEPRESSD) Collaboration",
        "title": "Accuracy of Patient Health Questionnaire-9 (PHQ-9) for screening to detect major depression: individual participant data meta-analysis",
        "journal": "BMJ",
        "year": 2019,
        "study_design": "meta_analysis_dta",
        "doi": "10.1136/bmj.l1476",
        "pmid": "30967483",
        "verified_via": "editorial_audit",
        "extracted_metrics_note": "Metaanálisis de datos individuales (IPDMA) para estratos SSLR del cuestionario PHQ-9 y sensibilidad/especificidad de síntomas nucleares."
      },
      "Brigo_Seizure_2012": {
        "citation_id": "Brigo_Seizure_2012",
        "authors": "Brigo F, Nardone R, Bongiovanni LG",
        "title": "Value of tongue biting in the differential diagnosis between epileptic seizures and syncope",
        "journal": "Seizure",
        "year": 2012,
        "study_design": "meta_analysis_dta",
        "doi": "10.1016/j.seizure.2012.06.005",
        "pmid": "22770819",
        "verified_via": "editorial_audit",
        "extracted_metrics_note": "Metaanálisis DTA de mordedura lateral de lengua (alta especificidad, LR+ elevado) para crisis epilépticas tónico-clónicas."
      },
      "ESETT_NEJM_2019": {
        "citation_id": "ESETT_NEJM_2019",
        "authors": "Kapur J, Elm J, Chamberlain JM, et al.",
        "title": "Randomized Trial of Three Anticonvulsant Medications for Status Epilepticus",
        "journal": "New England Journal of Medicine",
        "year": 2019,
        "study_design": "rct",
        "doi": "10.1056/NEJMoa1905795",
        "pmid": "31774955",
        "verified_via": "editorial_audit",
        "extracted_metrics_note": "Equivalencia terapéutica (~45–47% cese a 60 min) de levetiracetam, fosfenitoína y valproato en estatus epiléptico resistente a benzodiacepinas."
      },
      "Righini_ADJUST_PE_JAMA_2014": {
        "citation_id": "Righini_ADJUST_PE_JAMA_2014",
        "authors": "Righini M, Van Es J, Den Exter PL, et al.",
        "title": "Age-Adjusted D-Dimer Cutoff Levels to Rule Out Pulmonary Embolism: The ADJUST-PE Study",
        "journal": "JAMA",
        "year": 2014,
        "study_design": "cohort_study_dta",
        "doi": "10.1001/jama.2014.2135",
        "pmid": "24643601",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Valida prospectivamente el punto de corte de Dímero-D ajustado por edad (edad x 10 ng/mL en >50 años) con tasa de fracaso a 3 meses de 0.3%."
      },
      "Stein_PIOPED_II_NEJM_2006": {
        "citation_id": "Stein_PIOPED_II_NEJM_2006",
        "authors": "Stein PD, Fowler SE, Goodman LR, et al.",
        "title": "Multidetector Computed Tomography for Acute Pulmonary Embolism (PIOPED II)",
        "journal": "New England Journal of Medicine",
        "year": 2006,
        "study_design": "cohort_study_dta",
        "doi": "10.1056/NEJMoa052367",
        "pmid": "16738268",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Sensibilidad 83-90% y especificidad 96% de angio-TC pulmonar multicorte en sospecha de TEP agudo (valor predictivo condicionado por probabilidad pre-test)."
      },
      "Fanaroff_JAMA_RCE_ACS_2015": {
        "citation_id": "Fanaroff_JAMA_RCE_ACS_2015",
        "authors": "Fanaroff AC, Rymer JA, Goldstein SA, Simel DL, Newby LK",
        "title": "Does This Patient With Chest Pain Have Acute Coronary Syndrome?: The Rational Clinical Examination Systematic Review",
        "journal": "JAMA (The Rational Clinical Examination)",
        "year": 2015,
        "study_design": "meta_analysis_dta",
        "doi": "10.1001/jama.2015.12735",
        "pmid": "26547467",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Metaanálisis DTA de dolor irradiado a ambos brazos, diaforesis, hipotensión, supradesnivel ST, infradesnivel ST y puntaje HEART en dolor torácico agudo."
      },
      "Twerenbold_JACC_2018": {
        "citation_id": "Twerenbold_JACC_2018",
        "authors": "Twerenbold R, Neumann JT, Sorensen NA, et al.",
        "title": "Prospective Validation of the 0/1-h Algorithm for Early Diagnosis of Myocardial Infarction",
        "journal": "Journal of the American College of Cardiology",
        "year": 2018,
        "study_design": "cohort_study_dta",
        "doi": "10.1016/j.jacc.2018.05.040",
        "pmid": "30071988",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Validación multicéntrica prospectiva del algoritmo ESC 0h/1h con troponina ultrasensible (VPN >99.5% en descarte y VPP >75% en rule-in)."
      },
      "Fernando_AnnInternMed_2018": {
        "citation_id": "Fernando_AnnInternMed_2018",
        "authors": "Fernando SM, Tran A, Taljaard M, Cheng W, Rochwerg B, Seely AJE, Perry JJ",
        "title": "Prognostic Accuracy of the Quick Sequential Organ Failure Assessment for Mortality in Patients With Suspected Infection: A Systematic Review and Meta-analysis",
        "journal": "Annals of Internal Medicine",
        "year": 2018,
        "study_design": "meta_analysis_dta",
        "doi": "10.7326/M17-2820",
        "pmid": "29404563",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Metaanálisis de precisión diagnóstica/pronóstica de qSOFA (alta especificidad ~72-84%, sensibilidad moderada ~51-61%) y parámetros vitales en sepsis."
      },
      "Attia_JAMA_RCE_Meningitis_1999": {
        "citation_id": "Attia_JAMA_RCE_Meningitis_1999",
        "authors": "Attia J, Hatala R, Cook DJ, Wong JG",
        "title": "The Rational Clinical Examination: Does This Adult Patient Have Acute Meningitis?",
        "journal": "JAMA (The Rational Clinical Examination)",
        "year": 1999,
        "study_design": "meta_analysis_dta",
        "doi": "10.1001/jama.282.2.175",
        "pmid": "10411200",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Metaanálisis DTA de fiebre, rigidez de nuca, alteración del sensorio, signos de Kernig/Brudzinski y ausencia simultánea de fiebre+rigidez+alteración mental (Se ~99-100%)."
      },
      "van_de_Beek_NEJM_2004": {
        "citation_id": "van_de_Beek_NEJM_2004",
        "authors": "van de Beek D, de Gans J, Spanjaard L, Weisfelt M, Reitsma JB, Vermeulen M",
        "title": "Clinical Features and Prognostic Factors in Adults with Bacterial Meningitis",
        "journal": "New England Journal of Medicine",
        "year": 2004,
        "study_design": "cohort_study_dta",
        "doi": "10.1056/NEJMoa040845",
        "pmid": "15509818",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Cohorte nacional de 696 episodios de meningitis bacteriana confirmada: tríada clásica presente solo en 44%, >=2 de 4 signos (cefalea, fiebre, rigidez nucal, sensorio alterado) en 95%, pleocitosis/hipoglucorraquia y Gram LCR."
      },
      "Arora_DiabetesCare_2011": {
        "citation_id": "Arora_DiabetesCare_2011",
        "authors": "Arora S, Henderson SO, Long T, Menchine M",
        "title": "Diagnostic Accuracy of Point-of-Care Testing for Diabetic Ketoacidosis at Emergency-Department Triage: Beta-Hydroxybutyrate Versus the Urine Dipstick",
        "journal": "Diabetes Care",
        "year": 2011,
        "study_design": "cohort_study_dta",
        "doi": "10.2337/dc10-1844",
        "pmid": "21307381",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Sensibilidad 98.1% y especificidad 78.6% del beta-hidroxibutirato capilar bedside (>1.5 mmol/L) frente a 35.1% de especificidad de cetonas urinarias en triage de urgencias."
      },
      "Goldstein_JAMA_RCE_Stroke_2005": {
        "citation_id": "Goldstein_JAMA_RCE_Stroke_2005",
        "authors": "Goldstein LB, Simel DL",
        "title": "Is This Patient Having a Stroke? (The Rational Clinical Examination)",
        "journal": "JAMA",
        "year": 2005,
        "study_design": "meta_analysis_dta",
        "doi": "10.1001/jama.293.19.2391",
        "pmid": "15900010",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Metaanálisis DTA de asimetría facial, caída del brazo (paresia braquial), disartria/afasia (escala Cincinnati/FAST) y déficit focal agudo en sospecha de ACV."
      },
      "Runchey_JAMA_RCE_ICH_2010": {
        "citation_id": "Runchey_JAMA_RCE_ICH_2010",
        "authors": "Runchey S, McGee S",
        "title": "Does This Patient Have a Hemorrhagic Stroke? Clinical Findings Distinguishing Hemorrhagic Stroke From Ischemic Stroke",
        "journal": "JAMA",
        "year": 2010,
        "study_design": "meta_analysis_dta",
        "doi": "10.1001/jama.2010.754",
        "pmid": "20530782",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Metaanálisis DTA de coma, vómitos, cefalea intensa, rigidez nucal, PAS >220 mmHg y anticoagulación para distinguir HIC de ACV isquémico — confirmando que la neuroimagen sigue siendo obligatoria."
      },
      "Kidwell_JAMA_2004": {
        "citation_id": "Kidwell_JAMA_2004",
        "authors": "Kidwell CS, Chalela JA, Saver JL, Starkman S, Hill MD, Demchuk AM, et al.",
        "title": "Comparison of MRI and CT for Detection of Acute Intracerebral Hemorrhage",
        "journal": "JAMA",
        "year": 2004,
        "study_design": "cohort_study_dta",
        "doi": "10.1001/jama.292.15.1823",
        "pmid": "15494582",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Precisión diagnóstica de TC craneal sin contraste (sensibilidad >95% en fase hiperaguda) y RM cerebral (DWI/GRE) en hemorragia intracerebral aguda y diferenciación frente a isquemia."
      },
      "Celli_Rome_COPD_AJRCCM_2021": {
        "citation_id": "Celli_Rome_COPD_AJRCCM_2021",
        "authors": "Celli BR, Fabbri LM, Aaron SD, Agusti A, Brook R, Criner GJ, et al.",
        "title": "An Updated Definition and Severity Classification of Chronic Obstructive Pulmonary Disease Exacerbations: The Rome Proposal",
        "journal": "American Journal of Respiratory and Critical Care Medicine",
        "year": 2021,
        "study_design": "definitional_consensus",
        "doi": "10.1164/rccm.202108-1819PP",
        "pmid": "34672740",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Definición y graduación objetiva de severidad en EAEPOC (<14 días): disnea, FR >=24, FC >=95, PCR >=10 mg/L, SpO2 <92% y acidosis hipercápnica (PaCO2 >45, pH <7.35)."
      },
      "Reddy_H2FPEF_Circ_2018": {
        "citation_id": "Reddy_H2FPEF_Circ_2018",
        "authors": "Reddy YNV, Carter RE, Obokata M, Redfield MM, Borlaug BA",
        "title": "A Simple, Evidence-Based Approach to Help Guide Diagnosis of Heart Failure With Preserved Ejection Fraction (H2FPEF Score)",
        "journal": "Circulation",
        "year": 2018,
        "study_design": "cohort_study_dta",
        "doi": "10.1161/CIRCULATIONAHA.118.034646",
        "pmid": "30354188",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Puntaje H2FPEF validado contra hemodinamia invasiva (obesidad, HTA >=2 fármacos, FA, PSAP >35 mmHg, edad >60, E/e' >9; AUC 0.84)."
      },
      "Hirschfeld_MDQ_AJP_2000": {
        "citation_id": "Hirschfeld_MDQ_AJP_2000",
        "authors": "Hirschfeld RMA, Williams JBW, Spitzer RL, Calabrese JR, Flynn L, Keck PE Jr, et al.",
        "title": "Development and Validation of a Screening Instrument for Bipolar Spectrum Disorder: The Mood Disorder Questionnaire",
        "journal": "American Journal of Psychiatry",
        "year": 2000,
        "study_design": "cohort_study_dta",
        "doi": "10.1176/appi.ajp.157.11.1873",
        "pmid": "11058490",
        "verified_via": "pubmed_doi_verified",
        "extracted_metrics_note": "Validación DTA del cuestionario MDQ (sensibilidad ~73%, especificidad ~90% para tamizaje de espectro bipolar previo a entrevista estructurada)."
      }
    }
  },
  "rx_contract": {
    "snapshot": {
      "contract_version": "2.1.0",
      "source_kb_version": "2.1.0-seed",
      "source_last_reviewed_at": "2026-12-12",
      "drug_count": 30,
      "drugs": {
        "acetaminophen": {
          "name_es": "Paracetamol",
          "rxcui": "161",
          "atc": [
            "N02BE01"
          ],
          "tags": [
            "ANALGESIC_NON_NSAID"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 2000.0
        },
        "amiodarone": {
          "name_es": "Amiodarona",
          "rxcui": "703",
          "atc": [
            "C01BD01"
          ],
          "tags": [
            "ANTIARRHYTHMIC_III",
            "QT_KNOWN",
            "CYP3A4_MOD_INH",
            "PGP_INH"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 200.0
        },
        "amlodipine": {
          "name_es": "Amlodipino",
          "rxcui": "17767",
          "atc": [
            "C08CA01"
          ],
          "tags": [
            "CCB_DHP",
            "ANTIHYPERTENSIVE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 5.0
        },
        "apixaban": {
          "name_es": "Apixabán",
          "rxcui": "1364430",
          "atc": [
            "B01AF02"
          ],
          "tags": [
            "DOAC",
            "ANTICOAGULANT",
            "CYP3A4_PGP_DUAL_SUBSTRATE"
          ],
          "available_routes": [
            "oral",
            "enteral_tube"
          ],
          "route": "oral",
          "daily_dose_mg": 10.0
        },
        "atorvastatin": {
          "name_es": "Atorvastatina",
          "rxcui": "83367",
          "atc": [
            "C10AA05"
          ],
          "tags": [
            "STATIN",
            "CYP3A4_SUBSTRATE",
            "OATP1B1_SUBSTRATE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 40.0
        },
        "calcium_carbonate": {
          "name_es": "Carbonato de calcio",
          "rxcui": "1897",
          "atc": [
            "A12AA04"
          ],
          "tags": [
            "POLYVALENT_CATION"
          ],
          "available_routes": [
            "oral",
            "enteral_tube"
          ],
          "route": "oral",
          "daily_dose_mg": 1500.0
        },
        "ciprofloxacin": {
          "name_es": "Ciprofloxacino",
          "rxcui": "2551",
          "atc": [
            "J01MA02"
          ],
          "tags": [
            "FLUOROQUINOLONE",
            "QT_KNOWN",
            "CHELATABLE_CATION",
            "CYP1A2_STRONG_INH",
            "ANTIMICROBIAL"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 1000.0
        },
        "clarithromycin": {
          "name_es": "Claritromicina",
          "rxcui": "21212",
          "atc": [
            "J01FA09"
          ],
          "tags": [
            "MACROLIDE",
            "QT_KNOWN",
            "CYP3A4_STRONG_INH",
            "CYP3A4_STRONG_MBI",
            "PGP_INH",
            "OATP1B1_INH",
            "ANTIMICROBIAL"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 1000.0
        },
        "doxycycline": {
          "name_es": "Doxiciclina",
          "rxcui": "3640",
          "atc": [
            "J01AA02"
          ],
          "tags": [
            "TETRACYCLINE",
            "CHELATABLE_CATION",
            "ANTIMICROBIAL"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 200.0
        },
        "fentanyl": {
          "name_es": "Fentanilo",
          "rxcui": "4337",
          "atc": [
            "N01AH01"
          ],
          "tags": [
            "OPIOID",
            "SEROTONERGIC",
            "CYP3A4_SUBSTRATE",
            "HIGH_EH"
          ],
          "available_routes": [
            "iv",
            "transdermal"
          ],
          "route": "iv",
          "daily_dose_mg": 1.2
        },
        "furosemide": {
          "name_es": "Furosemida",
          "rxcui": "4603",
          "atc": [
            "C03CA01"
          ],
          "tags": [
            "LOOP_DIURETIC",
            "K_DEPLETING",
            "OAT1_3_SUBSTRATE"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 40.0
        },
        "ibuprofen": {
          "name_es": "Ibuprofeno",
          "rxcui": "5640",
          "atc": [
            "M01AE01"
          ],
          "tags": [
            "NSAID",
            "NEPHROTOXIC",
            "BLEED_GI"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 1200.0
        },
        "isavuconazole": {
          "name_es": "Isavuconazol",
          "rxcui": "1605257",
          "atc": [
            "J02AC05"
          ],
          "tags": [
            "ANTIFUNGAL_AZOLE",
            "QT_SHORTENING",
            "CYP3A4_MOD_INH"
          ],
          "available_routes": [
            "iv",
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 200.0
        },
        "levofloxacin": {
          "name_es": "Levofloxacino",
          "rxcui": "82122",
          "atc": [
            "J01MA12"
          ],
          "tags": [
            "FLUOROQUINOLONE",
            "QT_KNOWN",
            "CHELATABLE_CATION",
            "ANTIMICROBIAL"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 750.0
        },
        "linezolid": {
          "name_es": "Linezolid",
          "rxcui": "190376",
          "atc": [
            "J01XX08"
          ],
          "tags": [
            "OXAZOLIDINONE",
            "MAOI_REVERSIBLE",
            "ANTIMICROBIAL",
            "MYELOSUPPRESSIVE"
          ],
          "available_routes": [
            "iv",
            "oral",
            "enteral_tube"
          ],
          "route": "oral",
          "daily_dose_mg": 1200.0
        },
        "meropenem": {
          "name_es": "Meropenem",
          "rxcui": "29561",
          "atc": [
            "J01DH02"
          ],
          "tags": [
            "CARBAPENEM",
            "ANTIMICROBIAL",
            "BETA_LACTAM_HYDROPHILIC"
          ],
          "available_routes": [
            "iv"
          ],
          "route": "iv",
          "daily_dose_mg": 3000.0
        },
        "omeprazole": {
          "name_es": "Omeprazol",
          "rxcui": "7646",
          "atc": [
            "A02BC01"
          ],
          "tags": [
            "PPI",
            "CYP2C19_MBI"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 40.0
        },
        "ondansetron": {
          "name_es": "Ondansetrón",
          "rxcui": "26225",
          "atc": [
            "A04AA01"
          ],
          "tags": [
            "ANTIEMETIC_5HT3",
            "QT_KNOWN",
            "SEROTONERGIC"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 12.0
        },
        "paroxetine": {
          "name_es": "Paroxetina",
          "rxcui": "32937",
          "atc": [
            "N06AB05"
          ],
          "tags": [
            "SSRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "CYP2D6_STRONG_MBI",
            "ANTIDEPRESSANT"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 20.0
        },
        "phenytoin": {
          "name_es": "Fenitoína",
          "rxcui": "8183",
          "atc": [
            "N03AB02"
          ],
          "tags": [
            "ANTICONVULSANT",
            "NTI_TDM",
            "CYP3A4_STRONG_IND",
            "NONLINEAR_MM"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 300.0
        },
        "posaconazole_susp": {
          "name_es": "Posaconazol suspensión oral",
          "rxcui": "282446",
          "atc": [
            "J02AC04"
          ],
          "tags": [
            "ANTIFUNGAL_AZOLE",
            "PH_DEPENDENT_ABSORPTION",
            "CYP3A4_STRONG_INH",
            "QT_CONDITIONAL"
          ],
          "available_routes": [
            "oral",
            "enteral_tube"
          ],
          "route": "oral",
          "daily_dose_mg": 600.0
        },
        "quetiapine": {
          "name_es": "Quetiapina",
          "rxcui": "51272",
          "atc": [
            "N05AH04"
          ],
          "tags": [
            "ANTIPSYCHOTIC_ATYPICAL",
            "QT_CONDITIONAL",
            "ANTICHOLINERGIC",
            "SEDATIVE_FRID",
            "CYP3A4_SUBSTRATE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 50.0
        },
        "rifampin": {
          "name_es": "Rifampicina",
          "rxcui": "9384",
          "atc": [
            "J04AB02"
          ],
          "tags": [
            "ANTIMICROBIAL",
            "CYP3A4_STRONG_IND",
            "OATP1B1_INH"
          ],
          "available_routes": [
            "oral",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 600.0
        },
        "rosuvastatin": {
          "name_es": "Rosuvastatina",
          "rxcui": "301542",
          "atc": [
            "C10AA07"
          ],
          "tags": [
            "STATIN",
            "OATP1B1_SUBSTRATE",
            "BCRP_SUBSTRATE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 20.0
        },
        "simvastatin": {
          "name_es": "Simvastatina",
          "rxcui": "36567",
          "atc": [
            "C10AA01"
          ],
          "tags": [
            "STATIN",
            "SIMVASTATIN_SENSITIVE_3A4",
            "CYP3A4_SUBSTRATE",
            "OATP1B1_SUBSTRATE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 40.0
        },
        "spironolactone": {
          "name_es": "Espironolactona",
          "rxcui": "9997",
          "atc": [
            "C03DA01"
          ],
          "tags": [
            "K_SPARING_DIURETIC",
            "HYPERKALEMIC"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 25.0
        },
        "tamoxifen": {
          "name_es": "Tamoxifeno",
          "rxcui": "10324",
          "atc": [
            "L02BA01"
          ],
          "tags": [
            "PRODRUG_CYP2D6",
            "ONCOLOGY_ENDOCRINE"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 20.0
        },
        "valproate": {
          "name_es": "Ácido valproico",
          "rxcui": "11118",
          "atc": [
            "N03AG01"
          ],
          "tags": [
            "ANTICONVULSANT",
            "VALPROATE",
            "NTI_TDM"
          ],
          "available_routes": [
            "oral",
            "enteral_tube",
            "iv"
          ],
          "route": "oral",
          "daily_dose_mg": 1000.0
        },
        "venlafaxine": {
          "name_es": "Venlafaxina",
          "rxcui": "39786",
          "atc": [
            "N06AX16"
          ],
          "tags": [
            "SNRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "ANTIDEPRESSANT"
          ],
          "available_routes": [
            "oral"
          ],
          "route": "oral",
          "daily_dose_mg": 75.0
        },
        "voriconazole": {
          "name_es": "Voriconazol",
          "rxcui": "121243",
          "atc": [
            "J02AC03"
          ],
          "tags": [
            "ANTIFUNGAL_AZOLE",
            "QT_KNOWN",
            "CYP3A4_STRONG_INH",
            "NTI_TDM"
          ],
          "available_routes": [
            "iv",
            "oral",
            "enteral_tube"
          ],
          "route": "oral",
          "daily_dose_mg": 400.0
        }
      },
      "hard_guardrails": [
        {
          "id": "GR_CARBAPENEM_VALPROATE",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "CARBAPENEM",
            "VALPROATE"
          ],
          "message": "Contraindicación clínica crítica: Carbapenémico + Valproato desploma niveles séricos 60-90% en <48h (estatus epiléptico)."
        },
        {
          "id": "GR_LINEZOLID_SSRI",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "MAOI_REVERSIBLE",
            "SSRI_OR_SNRI"
          ],
          "message": "Alerta FDA de alto riesgo: Linezolid + ISRS/IRSN (síndrome serotoninérgico grave; evitar salvo sin alternativa bajo vigilancia intensiva)."
        },
        {
          "id": "GR_RIFAMPIN_DOAC",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "CYP3A4_STRONG_IND",
            "DOAC"
          ],
          "message": "Contraindicación FDA/ESC/ISTH: Inductor potente CYP3A4/P-gp (rifampicina/fenitoína) + DOAC (pérdida crítica de anticoagulación)."
        },
        {
          "id": "GR_SIMVASTATIN_STRONG_3A4",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "SIMVASTATIN_SENSITIVE_3A4",
            "CYP3A4_STRONG_INH"
          ],
          "message": "Contraindicación FDA (Boxed/Label): Simvastatina + inhibidor potente CYP3A4 (claritromicina, voriconazol, posaconazol — riesgo extremo de rabdomiólisis)."
        }
      ],
      "snapshot_sha256": "ce7f779f559cd185"
    },
    "atc_class_matrix": {
      "matrix_version": "1.0.0",
      "last_updated": "2026-12-15",
      "description_es": "Matriz Tier-2 de seguridad farmacológica por clase ATC/RxClass para fármacos con monografía PK pendiente o medicación basal fuera del catálogo PASCAL-Rx v2.1. Jamás fabrica parámetros PK cuantitativos (AUCR/fm_h).",
      "atc_tag_rules": [
        {
          "rule_id": "ATC_CARBAPENEMS",
          "atc_prefix": "J01DH",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "CARBAPENEM",
            "ANTIMICROBIAL",
            "BETA_LACTAM_HYDROPHILIC"
          ],
          "safety_scope": "pk_class_sentinel",
          "provenance_ref": "FDA_CLASS_CARBAPENEM_VALPROATE"
        },
        {
          "rule_id": "ATC_SSRI",
          "atc_prefix": "N06AB",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SSRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "ANTIDEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_SEROTONIN"
        },
        {
          "rule_id": "ATC_SNRI_VENLA_DESVENLA_DULOX",
          "atc_prefix": "N06AX16",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SNRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "ANTIDEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_SEROTONIN"
        },
        {
          "rule_id": "ATC_SNRI_DULOXETINE",
          "atc_prefix": "N06AX21",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SNRI",
            "SSRI_OR_SNRI",
            "SEROTONERGIC",
            "ANTIDEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_SEROTONIN"
        },
        {
          "rule_id": "ATC_MACROLIDES_QT",
          "atc_prefix": "J01FA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "MACROLIDE",
            "QT_KNOWN",
            "ANTIMICROBIAL"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "CREDIBLEMEDS_QT_KNOWN"
        },
        {
          "rule_id": "ATC_MACROLIDES_CYP3A4_EXCL_AZITHRO",
          "atc_prefix": "J01FA",
          "exclude_atc_codes": [
            "J01FA10",
            "J01FA02"
          ],
          "inferred_tags": [
            "CYP3A4_STRONG_INH"
          ],
          "safety_scope": "pk_class_sentinel",
          "provenance_ref": "FDA_DDI_MACROLIDE_CYP3A4"
        },
        {
          "rule_id": "ATC_FLUOROQUINOLONES",
          "atc_prefix": "J01MA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "FLUOROQUINOLONE",
            "QT_KNOWN",
            "CHELATABLE_CATION",
            "ANTIMICROBIAL"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_CLASS_FLUOROQUINOLONE"
        },
        {
          "rule_id": "ATC_BENZODIAZEPINES_ANXIOLYTIC",
          "atc_prefix": "N05BA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "BENZODIAZEPINE",
            "CNS_RESP_DEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_BZD_OPIOID"
        },
        {
          "rule_id": "ATC_BENZODIAZEPINES_HYPNOTIC",
          "atc_prefix": "N05CD",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "BENZODIAZEPINE",
            "CNS_RESP_DEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_BZD_OPIOID"
        },
        {
          "rule_id": "ATC_OPIOIDS",
          "atc_prefix": "N02A",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "OPIOID",
            "CNS_RESP_DEPRESSANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_BOXED_WARNING_BZD_OPIOID"
        },
        {
          "rule_id": "ATC_ACEI",
          "atc_prefix": "C09AA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ACE_INHIBITOR",
            "RAAS_BLOCKER",
            "HYPERKALEMIC",
            "ANGIOEDEMA_BRADYKININ"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_HF_2021_2023"
        },
        {
          "rule_id": "ATC_ARNI",
          "atc_prefix": "C09DX04",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ARNI",
            "RAAS_BLOCKER",
            "HYPERKALEMIC",
            "ANGIOEDEMA_BRADYKININ"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_HF_2021_2023"
        },
        {
          "rule_id": "ATC_BETA_BLOCKERS",
          "atc_prefix": "C07A",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "BETA_BLOCKER",
            "BRADYCARDIC_AV_BLOCK"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_HF_2021_2023"
        },
        {
          "rule_id": "ATC_NON_DHP_CCB_VERAPAMIL",
          "atc_prefix": "C08DA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "NON_DHP_CCB",
            "BRADYCARDIC_AV_BLOCK",
            "NEGATIVE_INOTROPE"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "rule_id": "ATC_NON_DHP_CCB_DILTIAZEM",
          "atc_prefix": "C08DB",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "NON_DHP_CCB",
            "BRADYCARDIC_AV_BLOCK",
            "NEGATIVE_INOTROPE"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "rule_id": "ATC_NSAIDS",
          "atc_prefix": "M01A",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "NSAID",
            "NEPHROTOXIC",
            "BLEED_GI"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "rule_id": "ATC_AMPHOTERICIN_B",
          "atc_prefix": "J02AA01",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "POLYENE_NEPHROTOXIC",
            "NEPHROTOXIC",
            "K_DEPLETING"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "IDSA_ASPERGILLOSIS_2016"
        },
        {
          "rule_id": "ATC_DOAC_XA",
          "atc_prefix": "B01AF",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "DOAC",
            "ANTICOAGULANT"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "FDA_CLASS_DOAC_CYP3A4"
        },
        {
          "rule_id": "ATC_TRIAZOLES",
          "atc_prefix": "J02AC",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ANTIFUNGAL_AZOLE"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "IDSA_ASPERGILLOSIS_2016"
        },
        {
          "rule_id": "ATC_HEPARINS_LMWH",
          "atc_prefix": "B01AB",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ANTICOAGULANT",
            "HEPARIN_OR_LMWH"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_PE_2019"
        },
        {
          "rule_id": "ATC_THROMBOLYTICS",
          "atc_prefix": "B01AD",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "THROMBOLYTIC",
            "HIGH_BLEED_RISK"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_PE_2019"
        },
        {
          "rule_id": "ATC_CLOPIDOGREL",
          "atc_prefix": "B01AC04",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ANTIPLATELET",
            "P2Y12_INHIBITOR",
            "PRODRUG_CLOPIDOGREL_2C19"
          ],
          "safety_scope": "pk_class_sentinel",
          "provenance_ref": "ESC_ACS_2023"
        },
        {
          "rule_id": "ATC_TICAGRELOR",
          "atc_prefix": "B01AC24",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ANTIPLATELET",
            "P2Y12_INHIBITOR",
            "TICAGRELOR_3A4"
          ],
          "safety_scope": "pk_class_sentinel",
          "provenance_ref": "ESC_ACS_2023"
        },
        {
          "rule_id": "ATC_ASPIRIN",
          "atc_prefix": "B01AC06",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "ANTIPLATELET",
            "BLEED_GI"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESC_ACS_2023"
        },
        {
          "rule_id": "ATC_VANCOMYCIN_GLYCOPEPTIDE",
          "atc_prefix": "J01XA01",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "GLYCOPEPTIDE_NEPHROTOXIC",
            "NEPHROTOXIC",
            "ANTIMICROBIAL"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "SSC_SEPSIS_2021"
        },
        {
          "rule_id": "ATC_PIPERACILLIN_TAZOBACTAM",
          "atc_prefix": "J01CR05",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "PIPERACILLIN_TAZOBACTAM",
            "BETA_LACTAM_HYDROPHILIC",
            "ANTIMICROBIAL"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "SSC_SEPSIS_2021"
        },
        {
          "rule_id": "ATC_DEXAMETHASONE",
          "atc_prefix": "H02AB02",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SYSTEMIC_CORTICOSTEROID",
            "HYPERGLYCEMIC",
            "CYP3A4_IND_MODERATE"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ESCMID_MENINGITIS_2016"
        },
        {
          "rule_id": "ATC_SGLT2_INHIBITORS",
          "atc_prefix": "A10BK",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SGLT2_INHIBITOR",
            "EUGLYCEMIC_DKA_RISK"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "rule_id": "ATC_METFORMIN",
          "atc_prefix": "A10BA02",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "METFORMIN",
            "LACTIC_ACIDOSIS_AKI_RISK"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "rule_id": "ATC_INSULINS",
          "atc_prefix": "A10A",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "INSULIN",
            "HYPOKALEMIA_SHIFT",
            "HYPOGLYCEMIC"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "rule_id": "ATC_LITHIUM",
          "atc_prefix": "N05AN01",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "LITHIUM_NTI",
            "NTI_TDM",
            "MOOD_STABILIZER"
          ],
          "safety_scope": "pk_class_sentinel",
          "provenance_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "rule_id": "ATC_PREDNISONE_METHYLPRED",
          "atc_prefix": "H02AB",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "SYSTEMIC_CORTICOSTEROID",
            "HYPERGLYCEMIC"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "GOLD_COPD_2023_2024"
        },
        {
          "rule_id": "ATC_NONSELECTIVE_BB",
          "atc_prefix": "C07AA",
          "exclude_atc_codes": [],
          "inferred_tags": [
            "NONSELECTIVE_BETA_BLOCKER",
            "BRONCHOSPASM_RISK"
          ],
          "safety_scope": "pd_class_verified",
          "provenance_ref": "GOLD_COPD_2023_2024"
        }
      ],
      "class_guardrails": [
        {
          "id": "GR_CLASS_ACEI_ARNI_WASHOUT_36H",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "ACE_INHIBITOR",
            "ARNI"
          ],
          "message": "IECA + ARNI (Sacubitril/Valsartán) concomitantes: riesgo grave de angioedema por bradicinina; obligatorio período de lavado ≥36 horas entre ambos.",
          "guideline_ref": "ESC_HF_2021_2023"
        },
        {
          "id": "GR_CLASS_BZD_OPIOID_RESP_DEP",
          "severity": "CAUTION_MONITOR",
          "required_tags": [
            "BENZODIAZEPINE",
            "OPIOID"
          ],
          "message": "Benzodiacepina + opioide (Tier-2 clase ATC): riesgo aditivo de depresión respiratoria y sedación profunda; monitorizar oximetría/capnografía y vía aérea.",
          "guideline_ref": "AES_SE_2016"
        },
        {
          "id": "GR_CLASS_TRIPLE_WHAMMY_AKI",
          "severity": "AVOID",
          "required_tags": [
            "RAAS_BLOCKER",
            "LOOP_DIURETIC",
            "NSAID"
          ],
          "message": "Triple Whammy (Bloqueante SRAA + diurético de asa + AINE): alto riesgo de lesión renal aguda hemodinámica y descompensación de IC.",
          "guideline_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "id": "GR_CLASS_NON_DHP_CCB_BB_AV_BLOCK",
          "severity": "AVOID",
          "required_tags": [
            "NON_DHP_CCB",
            "BETA_BLOCKER"
          ],
          "message": "Calcioantagonista no-DHP (verapamilo/diltiazem) + betabloqueante: riesgo de bradicardia severa, bloqueo AV y depresión miocárdica.",
          "guideline_ref": "ESC_HF_2021_2023"
        },
        {
          "id": "GR_CLASS_POLYENE_NEPHRO_STACK",
          "severity": "CAUTION_MONITOR",
          "required_tags": [
            "POLYENE_NEPHROTOXIC",
            "NEPHROTOXIC"
          ],
          "message": "Anfotericina B + otro nefrotóxico: vigilar creatinina, K+ y Mg2+ diarios y asegurar prehidratación salina.",
          "guideline_ref": "IDSA_ASPERGILLOSIS_2016"
        },
        {
          "id": "GR_CLASS_ANTICOAG_NSAID_BLEED",
          "severity": "AVOID",
          "required_tags": [
            "ANTICOAGULANT",
            "NSAID"
          ],
          "message": "Anticoagulante + AINE (Tier-2 clase ATC): incrementa sustancialmente el riesgo de hemorragia digestiva y mayor; evitar AINEs sistémicos y preferir paracetamol o analgesia no AINE.",
          "guideline_ref": "ESC_PE_2019"
        },
        {
          "id": "GR_CLASS_OMEPRAZOLE_CLOPIDOGREL_2C19",
          "severity": "AVOID",
          "required_tags": [
            "CYP2C19_MBI",
            "PRODRUG_CLOPIDOGREL_2C19"
          ],
          "message": "Omeprazol/Esomeprazol + Clopidogrel (Tier-2 clase ATC): inhibición basada en mecanismo de CYP2C19 reduce la bioactivación de clopidogrel; reemplazar por pantoprazol.",
          "guideline_ref": "ESC_ACS_2023"
        },
        {
          "id": "GR_CLASS_TICAGRELOR_STRONG_3A4_INH",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "TICAGRELOR_3A4",
            "CYP3A4_STRONG_INH"
          ],
          "message": "Ticagrelor + inhibidor potente CYP3A4 (claritromicina, voriconazol, posaconazol): aumento marcado de exposición a ticagrelor y sangrado mayor; contraindicado según ficha técnica/ESC.",
          "guideline_ref": "ESC_ACS_2023"
        },
        {
          "id": "GR_CLASS_TICAGRELOR_STRONG_3A4_IND",
          "severity": "AVOID",
          "required_tags": [
            "TICAGRELOR_3A4",
            "CYP3A4_STRONG_IND"
          ],
          "message": "Ticagrelor + inductor potente CYP3A4 (rifampicina, fenitoína): pérdida crítica de inhibición plaquetaria con riesgo de trombosis del stent.",
          "guideline_ref": "ESC_ACS_2023"
        },
        {
          "id": "GR_CLASS_VANC_PIPTAZO_AKI",
          "severity": "CAUTION_MONITOR",
          "required_tags": [
            "GLYCOPEPTIDE_NEPHROTOXIC",
            "PIPERACILLIN_TAZOBACTAM"
          ],
          "message": "Vancomicina + Piperacilina/Tazobactam (Tier-2 clase ATC): asociación consistente con lesión renal aguda (AKI); monitorizar creatinina diaria y AUC de vancomicina o preferir cefepima/meropenem cuando sea equivalente.",
          "guideline_ref": "SSC_SEPSIS_2021"
        },
        {
          "id": "GR_CLASS_INSULIN_LOOP_HYPOKALEMIA",
          "severity": "CAUTION_MONITOR",
          "required_tags": [
            "INSULIN",
            "LOOP_DIURETIC"
          ],
          "message": "Insulina IV + diurético de asa (Tier-2 clase ATC): riesgo aditivo de hipokalemia severa y arritmias durante el tratamiento de CAD; medir K+ cada 2 h y reponer agresivamente.",
          "guideline_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "id": "GR_CLASS_LITHIUM_NSAID_TOXICITY",
          "severity": "AVOID",
          "required_tags": [
            "LITHIUM_NTI",
            "NSAID"
          ],
          "message": "Litio + AINE (Tier-2 clase ATC): los AINEs reducen el aclaramiento renal de litio hasta 25-60%, precipitando intoxicación lítica grave (temblor, ataxia, encefalopatía, AKI). Usar paracetamol.",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "GR_CLASS_LITHIUM_LOOP_DIURETIC_TOXICITY",
          "severity": "CAUTION_MONITOR",
          "required_tags": [
            "LITHIUM_NTI",
            "LOOP_DIURETIC"
          ],
          "message": "Litio + diurético de asa (Tier-2 clase ATC): la depleción de sodio/volumen eleva la litemia; monitorizar litemia y función renal estrechamente.",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "GR_CLASS_THROMBOLYTIC_DOAC_BLEED",
          "severity": "CONTRAINDICATED",
          "required_tags": [
            "THROMBOLYTIC",
            "DOAC"
          ],
          "message": "Trombolítico IV (Alteplasa/Tenecteplasa) + DOAC reciente (<48 h, Tier-2 clase ATC): alto riesgo de hemorragia intracerebral fatal; contraindicado salvo pruebas de coagulación/anti-Xa normales o reversión específica (AHA/ASA 2019).",
          "guideline_ref": "AHA_ASA_AIS_2019"
        }
      ]
    }
  },
  "regional_overlays": {
    "argentina_latam": {
      "overlay_version": "1.0.0",
      "region_id": "argentina_latam",
      "region_label_es": "Argentina / LATAM (SADI · AAMR · SAC · ALAT)",
      "inherits_from": [
        "international"
      ],
      "last_updated": "2026-12-15",
      "overrides": [
        {
          "override_id": "AR_CAP_OUT_MACROLIDE_AMR",
          "disease_id": "community_acquired_pneumonia",
          "scope": "treatment_scenario",
          "target_id": "cap_outpatient_adult",
          "amr_alert": {
            "pathogen": "Streptococcus pneumoniae",
            "antimicrobial_atc_prefix": "J01FA",
            "resistance_threshold_pct": 25,
            "local_reported_pct": 32,
            "source": "WHONET-Argentina / Consenso SADI-AAMR-ALAT"
          },
          "guideline_ref": "ALAT_SADI_NAC_LATAM",
          "rationale_es": "Resistencia neumocócica a macrólidos >25% en Argentina/LATAM: evitar monoterapia con claritromicina/azitromicina; priorizar amoxicilina o amoxicilina/clavulánico (o doxiciclina si alergia a betalactámicos)."
        },
        {
          "override_id": "AR_HFREF_CHAGAS_SCREENING",
          "disease_id": "heart_failure_reduced_ef",
          "scope": "etiologic_workup",
          "target_id": "hf_renal_electrolytes_ecg_baseline",
          "guideline_ref": "ESC_HF_2021_2023",
          "rationale_es": "En residentes o nacidos en zona endémica LATAM, solicitar serología de Chagas (2 técnicas) en toda miocardiopatía dilatada o IC-FEr no isquémica."
        },
        {
          "override_id": "AR_SEPSIS_KPC_BLEE_ICU",
          "disease_id": "sepsis_septic_shock",
          "scope": "treatment_scenario",
          "target_id": "sepsis_adult_emergency_icu",
          "amr_alert": {
            "pathogen": "Enterobacterales productores de BLEE / KPC-MBL",
            "antimicrobial_atc_prefix": "J01CR",
            "resistance_threshold_pct": 20,
            "local_reported_pct": 38,
            "source": "WHONET-Argentina / Consenso SADI-SATI Sepsis"
          },
          "guideline_ref": "SSC_SEPSIS_2021",
          "rationale_es": "En sepsis nosocomial o colonización previa por BGN multirresistentes en UCI LATAM, considerar meropenem desde la primera hora (y ceftazidima-avibactam / esquema guiado por epidemiología local si KPC/MBL confirmada)."
        },
        {
          "override_id": "AR_ABM_PNEUMOCOCCUS_PEN_RESIST",
          "disease_id": "acute_bacterial_meningitis",
          "scope": "treatment_scenario",
          "target_id": "abm_adult_empiric_emergency",
          "amr_alert": {
            "pathogen": "Streptococcus pneumoniae (meníngeo)",
            "antimicrobial_atc_prefix": "J01DD",
            "resistance_threshold_pct": 5,
            "local_reported_pct": 14,
            "source": "SIREVA II / INEI-ANLIS Malbrán"
          },
          "guideline_ref": "ESCMID_MENINGITIS_2016",
          "rationale_es": "Debido a cepas meníngeas de S. pneumoniae con sensibilidad disminuida a betalactámicos en LATAM, asociar vancomicina a ceftriaxona en esquema empírico inicial hasta disponer de CIM."
        },
        {
          "override_id": "AR_COPD_BIOMASS_EXPOSURE_LATAM",
          "disease_id": "copd_acute_exacerbation",
          "scope": "epidemiologic_context",
          "target_id": "copd_acute_exacerbation",
          "guideline_ref": "GOLD_COPD_2023_2024",
          "rationale_es": "En LATAM (estudio PLATINO / PUMA), hasta 25–35% de la EPOC ocurre en mujeres y zonas rurales por exposición crónica a humo de biomasa/leña sin tabaquismo: nunca descartar EPOC solo por ausencia de tabaco."
        },
        {
          "override_id": "AR_AIS_TELE_STROKE_NETWORK",
          "disease_id": "acute_ischemic_stroke",
          "scope": "treatment_scenario",
          "target_id": "ais_hyperacute_reperfusion",
          "guideline_ref": "AHA_ASA_AIS_2019",
          "rationale_es": "En centros de Argentina/LATAM sin neurólogo presencial 24/7, activar red de Tele-ACV tras realizar TC craneal sin contraste <=20 min para no perder la ventana de trombólisis IV <=4.5 h."
        }
      ]
    }
  },
  "icd11_chapters_covered": [
    "01",
    "05",
    "06",
    "08",
    "11",
    "12"
  ],
  "diseases": {
    "acute_bacterial_meningitis": {
      "id": "acute_bacterial_meningitis",
      "name_es": "Meningitis Bacteriana Aguda",
      "name_en": "Acute Bacterial Meningitis",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "1D01.0",
          "title_es": "Meningitis bacteriana",
          "title_en": "Bacterial meningitis",
          "chapter_code": "01",
          "chapter_name_es": "Ciertas enfermedades infecciosas o parasitarias",
          "foundation_uri": "http://id.who.int/icd/entity/1566071194"
        },
        "cross_maps": {
          "icd10": [
            "G00.9",
            "G00.1",
            "A39.0"
          ],
          "snomed_ct": [
            "95883001"
          ],
          "mondo": [
            "MONDO:0000831"
          ],
          "orpha": [],
          "mesh": [
            "D016920"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "Meningitis bacteriana",
          "Meningitis purulenta aguda",
          "Meningitis neumocócica",
          "Meningitis meningocócica"
        ],
        "synonyms_en": [
          "Acute bacterial meningitis",
          "Purulent meningitis"
        ],
        "specialties": [
          "Emergentología",
          "Infectología",
          "Neurología",
          "Terapia Intensiva",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Sistema Nervioso Central",
          "Infeccioso"
        ],
        "etiology_category": "infectious",
        "temporal_pattern": "acute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Emergencia neuroinfecciosa de altísima letalidad causada por invasión bacteriana del espacio subaracnoideo (predominantemente Streptococcus pneumoniae, Neisseria meningitidis y, en >=50 años o inmunocomprometidos, Listeria monocytogenes). Exige administración de dexametasona y antibióticos IV a dosis meníngeas en <=1 hora sin retrasarlos jamás por la realización de tomografía craneal o punción lumbar.",
        "fisiopatologia_esencial": "Tras colonización nasofaríngea e invasión hematógena (o extensión contigua desde otitis/sinusitis/neurocirugía), la replicación bacteriana en el LCR induce una cascada inflamatoria neutrofílica intensa que rompe la barrera hematoencefálica, genera edema cerebral vasogénico y citotóxico, hipertensión endocraneana, vasculitis cerebral e isquemia parenquimatosa.",
        "epidemiologia_clave": "Incidencia de 1–3 casos por 100.000 adultos/año en países con vacunación sistemática (superior en entornos sin cobertura); mortalidad del 15–30% en meningitis neumocócica y secuelas neurológicas en hasta 30–50% de los sobrevivientes.",
        "factores_de_riesgo": [
          "Edad >=50–60 años (mayor riesgo de S. pneumoniae y Listeria monocytogenes)",
          "Asplenia anatómica o funcional, inmunodeficiencia humoral/complemento, VIH, alcoholismo y diabetes",
          "Otitis media aguda, mastoiditis, sinusitis, fístula de LCR o traumatismo craneoencefálico reciente",
          "Neurocirugía reciente o derivación ventricular (riesgo de S. aureus y bacilos Gram negativos nosocomiales)"
        ],
        "contextos_atencion": [
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "La tríada clásica (fiebre + rigidez nucal + alteración del sensorio) solo aparece en el 44% de los casos; sin embargo, el 95% presenta al menos 2 de 4 signos: cefalea, fiebre, rigidez nucal o deterioro del sensorio (van de Beek, NEJM 2004).",
          "Si el paciente cumple criterios de TC craneal previa a la punción lumbar (focalidad neurológica, crisis convulsiva nueva, GCS <10 o inmunocompromiso severo), extraer 2 hemocultivos y administrar DEXAMETASONA + ANTIBIÓTICOS IV ANTES de enviarlo al tomógrafo (ESCMID 2016).",
          "Administrar dexametasona 10 mg IV justo antes o simultáneamente con la primera dosis antibiótica reduce mortalidad y secuelas auditivas/neurológicas en meningitis neumocócica.",
          "Los signos de Kernig y Brudzinski tienen alta especificidad pero muy baja sensibilidad (~5–30%): su ausencia NUNCA descarta meningitis."
        ],
        "trampas_diagnosticas": [
          "Retrasar el inicio de antibióticos más de 1 hora esperando una TC craneal o una punción lumbar difícil: cada hora de demora eleva exponencialmente mortalidad y secuelas.",
          "Omitir cobertura para Listeria monocytogenes (ampicilina o meropenem) en pacientes >=50 años, embarazadas, alcohólicos o inmunocomprometidos (las cefalosporinas de 3.ª generación NO cubren Listeria).",
          "Indicar meropenem sin verificar ácido valproico en Concomitant Pascal (frecuente en pacientes con crisis convulsivas secundarias a la propia meningitis)."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "sepsis_septic_shock",
            "icd11_code": "1G40",
            "name_es": "Sepsis con Encefalopatía Séptica (foco extrameníngeo)",
            "distinguishing_clue": "Fiebre y confusión sin signos meníngeos y con foco primario extracraneal; la PL descarta pleocitosis en casos dudosos."
          },
          {
            "disease_id": "convulsive_status_epilepticus",
            "icd11_code": "8A62",
            "name_es": "Estatus Epiléptico Convulsivo / Posictal (puede ser secundario a meningitis)",
            "distinguishing_clue": "Actividad motora continua >=5 min; si cursa con fiebre o rigidez nucal, tratar ambas emergencias en paralelo."
          },
          {
            "disease_id": null,
            "icd11_code": "1F00",
            "name_es": "Encefalitis Viral (HSV-1) / Hemorragia Subaracnoidea",
            "distinguishing_clue": "Encefalitis HSV: pleocitosis linfocítica con glucosa normal, focalidad temporal y requiere aciclovir IV; HSA: cefalea en trueno hiperaguda con sangre en TC."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "nuchal_rigidity_meningismus",
          "name": "Rigidez de nuca / meningismo objetivo a la flexión cervical",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0025258",
          "snomed_ct": "161882006",
          "lr_pos": {
            "low": 2.2,
            "high": 4.0
          },
          "lr_neg": {
            "low": 0.25,
            "high": 0.45
          },
          "independence_group": "meningeal_irritation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Attia_JAMA_RCE_Meningitis_1999",
          "clinical_pearl": "Presente en ~83% de los episodios; puede faltar en ancianos, comatosos profundos o estadios hiperagudos."
        },
        {
          "id": "severe_acute_headache_photophobia",
          "name": "Cefalea aguda intensa difusa con fotofobia o vómitos",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0002315",
          "snomed_ct": "25064002",
          "lr_pos": {
            "low": 1.3,
            "high": 1.9
          },
          "lr_neg": {
            "low": 0.2,
            "high": 0.4
          },
          "independence_group": "meningeal_irritation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "van_de_Beek_NEJM_2004",
          "clinical_pearl": "Síntoma presente en ~87% de los adultos que pueden referir anamnesis."
        },
        {
          "id": "fever_gt_38",
          "name": "Fiebre (>=38.0 °C)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0001945",
          "snomed_ct": "386661006",
          "loinc_code": "8310-5",
          "lr_pos": {
            "low": 1.5,
            "high": 2.3
          },
          "lr_neg": {
            "low": 0.2,
            "high": 0.38
          },
          "independence_group": "infectious_febrile",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Attia_JAMA_RCE_Meningitis_1999",
          "spectrum_overrides": [
            {
              "modifier_key": "age_ge_75_or_frail",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.7,
                "high": 0.95
              },
              "rationale": "En adultos mayores frágiles o inmunocomprometidos, la meningitis bacteriana puede presentarse sin fiebre."
            }
          ],
          "clinical_pearl": "Presente en ~77–85% de los episodios; la ausencia simultánea de fiebre, rigidez nucal y alteración del sensorio tiene altísimo VPN."
        },
        {
          "id": "acute_confusion",
          "name": "Alteración aguda del sensorio / letargo / coma (GCS <15)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001289",
          "snomed_ct": "40917007",
          "loinc_code": "9269-2",
          "lr_pos": {
            "low": 2.2,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.55
          },
          "independence_group": "cns_encephalopathy",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "van_de_Beek_NEJM_2004",
          "clinical_pearl": "Presente en ~69% de los casos; un GCS <10 obliga a TC previa a PL sin demorar antibiótico + dexametasona."
        },
        {
          "id": "petechial_purpuric_rash",
          "name": "Exantema petequial o purpúrico no blanqueable a la vitropresión",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0000967",
          "snomed_ct": "271813007",
          "lr_pos": {
            "low": 6.0,
            "high": 14.0
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.9
          },
          "independence_group": "meningococcemia",
          "axis_correlation_tier": "independent",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "van_de_Beek_NEJM_2004",
          "clinical_pearl": "Fuertemente sugestivo de Neisseria meningitidis (meningococemia invasiva); aislamiento por gotas + quimioprofilaxis de contactos."
        },
        {
          "id": "kernig_or_brudzinski_sign",
          "name": "Signo de Kernig o Brudzinski positivo",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.4,
            "high": 5.0
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.92
          },
          "independence_group": "meningeal_irritation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Attia_JAMA_RCE_Meningitis_1999",
          "clinical_pearl": "Alta especificidad (>90%) pero sensibilidad muy baja (~5–30%): nunca usar su ausencia para descartar meningitis."
        },
        {
          "id": "focal_neuro_deficit_or_new_seizure",
          "name": "Déficit neurológico focal nuevo o crisis convulsiva de novo (<1 semana)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.0,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.72,
            "high": 0.88
          },
          "independence_group": "cns_encephalopathy",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESCMID_MENINGITIS_2016",
          "clinical_pearl": "Indica necesidad de TC craneal previa a punción lumbar (descartar efecto de masa/absceso) DESPUÉS de iniciar dexametasona + antibiótico IV."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.015,
        "treat_threshold": 0.65,
        "is_time_critical_empiric": true,
        "rationale": "Letalidad altísima y ventana de 1 hora: el tratamiento empírico se inicia muy por debajo del umbral de confirmación definitiva por LCR."
      },
      "pretest_priors_by_setting": {
        "emergency": {
          "low": 0.02,
          "high": 0.05
        },
        "ward": {
          "low": 0.01,
          "high": 0.03
        },
        "icu": {
          "low": 0.04,
          "high": 0.09
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "emergency": 85.0,
          "ward": 80.0,
          "icu": 90.0
        },
        "fn_catastrophic_k": 5.5,
        "fp_catastrophic_k": 0.7,
        "delay_rate_per_hour_by_setting": {
          "emergency": 1.5,
          "ward": 1.2,
          "icu": 2.0
        },
        "acute_instability_delay_rate_per_hour": 7.0,
        "acute_instability_red_flag_ids": [
          "acute_confusion",
          "petechial_purpuric_rash",
          "nuchal_rigidity_meningismus",
          "focal_neuro_deficit_or_new_seizure"
        ],
        "l_anchor_full_clu": 11.0,
        "l_anchor_emp_clu": 1.5,
        "default_tx_harm_full_clu": 4.0,
        "default_tx_harm_emp_clu": 1.0,
        "gamma_stop": 0.15
      },
      "mandatory_stat_actions": [
        {
          "id": "abm_stat_abx_dexamethasone_before_ct",
          "name": "Hemocultivos (2 pares) + Dexametasona 10 mg IV + Antibiótico IV a dosis meníngea <=1 hora (ANTES de TC craneal si corresponde)",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "nuchal_rigidity_meningismus",
            "acute_confusion",
            "petechial_purpuric_rash",
            "focal_neuro_deficit_or_new_seizure"
          ],
          "reason_es": "Guía ESCMID 2016: jamás retrasar antibióticos ni dexametasona >1 hora por esperar TC craneal o punción lumbar.",
          "turnaround_hours": 0.25,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "csf_cytochemistry_profile",
          "name": "Punción lumbar: citoquímico de LCR (leucocitos PMN, relación glucosa LCR/sérica, proteínas, lactato LCR)",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Diferenciar meningitis bacteriana purulenta (PMN >1000/uL, glucorraquia <40 mg/dL o relación <0.4, hiperproteinorraquia) de meningitis viral o LCR normal.",
          "expected_findings": "Perfil bacteriano típico: pleocitosis polimorfonuclear, glucosa LCR/sangre <0.4, proteínas >100–200 mg/dL y lactato LCR >3.5 mmol/L.",
          "lr_pos": {
            "low": 14.0,
            "high": 32.0
          },
          "lr_neg": {
            "low": 0.015,
            "high": 0.05
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "bacterial_pmn_low_glucose",
          "default_negative_stratum": "normal_csf",
          "strata": [
            {
              "stratum_id": "normal_csf",
              "label": "LCR normal (<5 leucocitos/uL, glucosa y proteínas normales)",
              "sslr": {
                "low": 0.015,
                "high": 0.05
              },
              "p_given_disease": 0.02,
              "p_given_no_disease": 0.78
            },
            {
              "stratum_id": "lymphocytic_or_borderline",
              "label": "Pleocitosis linfocítica o parcialmente tratada / limítrofe",
              "sslr": {
                "low": 0.55,
                "high": 1.15
              },
              "p_given_disease": 0.14,
              "p_given_no_disease": 0.18
            },
            {
              "stratum_id": "bacterial_pmn_low_glucose",
              "label": "Perfil bacteriano típico (pleocitosis PMN + hipoglucorraquia <0.4 + hiperproteinorraquia)",
              "sslr": {
                "low": 14.0,
                "high": 32.0
              },
              "p_given_disease": 0.84,
              "p_given_no_disease": 0.04
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "van_de_Beek_NEJM_2004",
          "turnaround_hours": 1.0,
          "invasiveness": "invasive",
          "procedural_harm_clu": 1.8,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "csf_inflammation",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Realizar TC previa a PL si existe focalidad, convulsión nueva, GCS <10 o inmunocompromiso severo; el perfil citoquímico permanece diagnóstico varias horas después de iniciado el antibiótico.",
          "guideline_refs": [
            "ESCMID_MENINGITIS_2016",
            "IDSA_MENINGITIS_2004"
          ]
        },
        {
          "id": "csf_gram_stain_and_pcr",
          "name": "Tinción de Gram, cultivo y panel PCR multiplex en LCR",
          "category": "microbiology",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmación etiológica definitiva de meningitis bacteriana (Gram rápido + PCR molecular que mantiene sensibilidad incluso tras antibióticos previos).",
          "expected_findings": "Diplococos Gram positivos (S. pneumoniae), diplococos Gram negativos (N. meningitidis), bacilos Gram positivos (Listeria) o detección molecular por PCR.",
          "sensitivity": {
            "low": 0.8,
            "high": 0.94
          },
          "specificity": {
            "low": 0.97,
            "high": 0.99
          },
          "lr_pos": {
            "low": 30.0,
            "high": 75.0
          },
          "lr_neg": {
            "low": 0.08,
            "high": 0.22
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "subsumes_ids": [
            "csf_cytochemistry_profile"
          ],
          "spectrum_overrides": [
            {
              "modifier_key": "prior_antimicrobial_or_antifungal",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.25,
                "high": 0.45
              },
              "rationale": "La administración previa de antibióticos reduce la sensibilidad del Gram y cultivo de LCR; un resultado negativo no descarta meningitis bacteriana parcialmente tratada (priorizar PCR)."
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESCMID_MENINGITIS_2016",
          "turnaround_hours": 1.5,
          "invasiveness": "invasive",
          "procedural_harm_clu": 1.8,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "csf_microbiology",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ESCMID_MENINGITIS_2016"
          ]
        },
        {
          "id": "blood_cultures_abm",
          "name": "Hemocultivos periféricos (2 pares antes del antibiótico)",
          "category": "microbiology",
          "role": "etiology_identification",
          "hypothesis_purpose": "Identificar el patógeno causal en 50–70% de los casos, crucial cuando la punción lumbar debe posponerse por inestabilidad o efecto de masa.",
          "expected_findings": "Crecimiento de S. pneumoniae, N. meningitidis o L. monocytogenes con antibiograma y CIM meníngea.",
          "sensitivity": {
            "low": 0.5,
            "high": 0.7
          },
          "specificity": {
            "low": 0.95,
            "high": 0.99
          },
          "lr_pos": {
            "low": 12.0,
            "high": 35.0
          },
          "lr_neg": {
            "low": 0.32,
            "high": 0.52
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "van_de_Beek_NEJM_2004",
          "turnaround_hours": 24.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "systemic_bacteremia",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ESCMID_MENINGITIS_2016"
          ]
        },
        {
          "id": "ct_head_pre_lp_safety_check",
          "name": "Evaluación de seguridad pre-PL (TC craneal si criterios ESCMID + coagulograma/plaquetas + función renal)",
          "category": "imaging",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Descartar efecto de masa intracraneal o trombocitopenia severa antes de la PL y ajustar vancomicina/meropenem por TFG.",
          "expected_findings": "Ausencia de desplazamiento de línea media o hidrocefalia obstructiva; plaquetas >=50.000/uL.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESCMID_MENINGITIS_2016",
          "turnaround_hours": 0.75,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.15,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ESCMID_MENINGITIS_2016"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "escmid_ct_before_lp_safety_criteria",
          "name": "Criterios ESCMID 2016 de TC Craneal Previa a Punción Lumbar",
          "source_guideline_ref": "ESCMID_MENINGITIS_2016",
          "criteria_type": "categorical_rules",
          "summary": "Identifica pacientes con riesgo de herniación cerebral que requieren TC craneal antes de la punción lumbar — SIEMPRE administrando dexametasona y antibióticos IV ANTES de la TC.",
          "items": [
            {
              "id": "focal_neurologic_deficit",
              "label": "Déficit neurológico focal (excluyendo parálisis aislada de pares craneales)",
              "group": "ct_triggers",
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "focal_neuro_deficit_or_new_seizure",
                  "state": "present"
                }
              }
            },
            {
              "id": "new_onset_seizures",
              "label": "Crisis convulsivas de reciente inicio (<=1 semana)",
              "group": "ct_triggers",
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "focal_neuro_deficit_or_new_seizure",
                  "state": "present"
                }
              }
            },
            {
              "id": "severe_altered_mental_gcs_lt_10",
              "label": "Alteración severa del nivel de conciencia (GCS <10)",
              "group": "ct_triggers",
              "prefill_rule": {
                "true_when": {
                  "op": "vital",
                  "field": "gcs_total",
                  "compare": "<",
                  "value": 10
                },
                "false_when": {
                  "op": "vital",
                  "field": "gcs_total",
                  "compare": ">=",
                  "value": 10
                }
              }
            },
            {
              "id": "severe_immunocompromised_state",
              "label": "Inmunocompromiso severo (VIH avanzado, trasplante, neutropenia, inmunosupresores)",
              "group": "ct_triggers",
              "prefill_rule": {
                "true_when": {
                  "op": "modifier_in",
                  "key": "host_immune_status",
                  "values": [
                    "severe_neutropenia_hsct",
                    "neutropenic_prolonged",
                    "non_neutropenic_ic"
                  ]
                },
                "false_when": {
                  "op": "modifier_in",
                  "key": "host_immune_status",
                  "values": [
                    "immunocompetent"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "CT_BEFORE_LP_AFTER_ABX",
              "label": "Requiere TC Craneal Previa a PL (iniciar Dexametasona + Antibiótico IV ANTES de la TC)",
              "group_requirements": [
                {
                  "group": "ct_triggers",
                  "min_count": 1
                }
              ],
              "clinical_action": "Extraer 2 hemocultivos, administrar dexametasona 10 mg IV + esquema antibiótico meníngeo de inmediato y luego trasladar a TC craneal antes de efectuar PL."
            },
            {
              "classification": "DIRECT_LP_SAFE",
              "label": "Sin criterios de TC previa: proceder a Punción Lumbar directa",
              "excluded_item_ids": [
                "focal_neurologic_deficit",
                "new_onset_seizures",
                "severe_altered_mental_gcs_lt_10",
                "severe_immunocompromised_state"
              ],
              "clinical_action": "Realizar PL de inmediato (<30–45 min) seguida de dexametasona + antibióticos IV; si la PL se retrasa, iniciar tratamiento empírico sin demora."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Mortalidad cercana al 100% en pocos días por edema cerebral maligno, herniación transtentorial, infartos vasculíticos múltiples y shock séptico.",
        "expected_course_treated": "Con dexametasona y antibióticos IV bactericidas a dosis meníngea dentro de la primera hora, la esterilización del LCR ocurre en 24–48 h y la fiebre/cefalea mejoran en 48–72 h.",
        "response_milestones": [
          {
            "timeframe": "24–48 horas",
            "expected_markers": "Disponibilidad de Gram/PCR/cultivo de LCR y sangre para dirigir antibiótico; estabilización hemodinámica y neurológica.",
            "action_if_no_response": "Descartar hidrocefalia, empiema subdural, trombosis venosa cerebral o neumococo resistente (neuroimagen urgente y repetir PL en casos seleccionados)."
          },
          {
            "timeframe": "4–14 días",
            "expected_markers": "Completar 4 días de dexametasona (suspender si patógeno NO es S. pneumoniae/H. influenzae) y 7–21 días de antibiótico según agente (7 d meningococo, 10–14 d neumococo, 21 d Listeria).",
            "action_if_no_response": "Investigar foco parameníngeo no drenado (mastoiditis, sinusitis, fístula de LCR) e interconsulta neuroquirúrgica."
          }
        ],
        "stages_or_phenotypes": [
          "Meningitis comunitaria adulto <50 años inmunocompetente (S. pneumoniae, N. meningitidis)",
          "Meningitis en >=50 años, embarazo o inmunocomprometido (agregar cobertura Listeria monocytogenes)",
          "Meningitis nosocomial / posneuroquirúrgica (cobertura S. aureus + Pseudomonas / BGN resistentes)"
        ],
        "complications": [
          {
            "name": "Hipertensión endocraneana, edema cerebral y herniación",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Caída rápida del GCS, anisocoria, bradicardia e hipertensión (tríada de Cushing)."
          },
          {
            "name": "Crisis convulsivas / estatus epiléptico y vasculitis isquémica cerebral",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Convulsiones de novo o hemiparesia; vigilar interacción meropenem + valproato."
          },
          {
            "name": "Hipoacusia neurosensorial y secuelas cognitivas",
            "timing": "chronic",
            "severity": "severe",
            "clinical_clue": "Evaluar audiometría formal al alta (especialmente tras S. pneumoniae)."
          }
        ],
        "prognosis": "Mortalidad ~15–25% en S. pneumoniae y ~5–10% en N. meningitidis; el retraso >3–6 horas en iniciar antibióticos es el principal determinante modificable de muerte.",
        "escalation_or_hospitalization_criteria": [
          "Toda meningitis bacteriana sospechada o confirmada requiere internación inmediata",
          "GCS <12, convulsiones, signos de hipertensión endocraneana o shock séptico → UCI neurológica/polivalente"
        ],
        "follow_up_and_monitoring": "Evaluación neurológica seriada, quimioprofilaxis de contactos estrechos en meningococo (rifampicina/ciprofloxacino/ceftriaxona), evaluación audiológica al alta y vacunación antineumocócica/meningocócica posterior."
      },
      "treatment_schemes": [
        {
          "scenario_id": "abm_adult_empiric_emergency",
          "scenario_label": "Meningitis Bacteriana Aguda del Adulto — Esquema Empírico Meníngeo Urgente (ESCMID 2016 / IDSA)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con sospecha o confirmación de meningitis bacteriana aguda",
          "default_horizon_days": 14,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "abm_1L_ceftriaxone_vanc_dexa",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Comunitaria: Ceftriaxona 2 g IV c/12 h + Vancomicina IV + Dexametasona IV (+ Ampicilina si >=50 años o IC)",
              "selection_criteria": "Esquema estándar internacional y LATAM en meningitis comunitaria (agrega ampicilina 2 g IV c/4 h en >=50 años, embarazo o inmunocomprometidos para cubrir Listeria).",
              "non_pharmacological_measures": [
                "Aislamiento respiratorio por gotas durante las primeras 24 h de antibiótico efectivo hasta descartar N. meningitidis",
                "Cabecera elevada a 30°, normovolemia, normoglucemia y control estricto de fiebre",
                "Búsqueda y drenaje quirúrgico precoz de foco ORL (otitis/mastoiditis/sinusitis)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESCMID_MENINGITIS_2016",
                  "recommendation_class": "Strong Recommendation",
                  "evidence_level": "Grade A",
                  "section_or_note": "Cefalosporina de 3.ª generación a dosis meníngea + vancomicina (en áreas con resistencia neumocócica) + dexametasona antes/con la 1.ª dosis."
                },
                {
                  "guideline_id": "IDSA_MENINGITIS_2004",
                  "recommendation_class": "A-I",
                  "evidence_level": "Level I",
                  "section_or_note": "Dexametasona 0.15 mg/kg (10 mg) IV c/6 h por 4 días iniciada antes o con la primera dosis antibiótica."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Ceftriaxona (dosis meníngea)",
                  "inn_en": "ceftriaxone",
                  "drug_class": "Cefalosporina de 3.ª generación",
                  "rxcui": "2193",
                  "atc": [
                    "J01DD04"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "2000 mg IV STAT",
                    "maintenance_dose": "2000 mg IV cada 12 h (4000 mg/día — dosis meníngea)",
                    "route": "iv",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "4000 mg/día",
                    "duration": {
                      "min_days": 7,
                      "max_days": 14,
                      "label": "7 días (N. meningitidis) o 10–14 días (S. pneumoniae)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal (eliminación mixta biliar/renal).",
                      "hepatic": "Sin ajuste salvo insuficiencia hepática + renal grave combinada.",
                      "elderly_frail": "Asociar siempre ampicilina en >=50 años por Listeria.",
                      "pregnancy_lactation": "Compatible; asociar ampicilina en embarazo."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Cultivo/CIM de LCR",
                      "Respuesta clínica a 48 h"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 4000.0,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_bacterial_meningitis_empiric_meningeal_dose",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.15
                    }
                  }
                },
                {
                  "drug_name_es": "Vancomicina (dosis meníngea)",
                  "inn_en": "vancomycin",
                  "drug_class": "Glucopéptido",
                  "rxcui": "11124",
                  "atc": [
                    "J01XA01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "25–30 mg/kg IV STAT",
                    "maintenance_dose": "15–20 mg/kg IV cada 8–12 h (objetivo valle 15–20 mcg/mL o AUC 400–600 para penetración en LCR)",
                    "route": "iv",
                    "frequency_label": "Cada 8–12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 2,
                      "max_days": 14,
                      "label": "Suspender si S. pneumoniae sensible a ceftriaxona (CIM <=0.5 mcg/mL) o meningococo"
                    },
                    "adjustments": {
                      "renal": "Ajuste obligatorio por TFG y monitoreo sérico.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar nefrotoxicidad diaria.",
                      "pregnancy_lactation": "Aceptable ante riesgo vital."
                    },
                    "tdm_target": "Valle 15–20 mcg/mL / AUC 400–600",
                    "monitoring_parameters": [
                      "Creatinina diaria",
                      "Niveles séricos / AUC"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 2500.0,
                      "dose_mg_per_kg_day": 35.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_bacterial_meningitis_resistant_pneumococcus",
                      "indication_criticality": 95,
                      "relapse_daily_hazard": 0.08
                    }
                  }
                },
                {
                  "drug_name_es": "Dexametasona",
                  "inn_en": "dexamethasone",
                  "drug_class": "Glucocorticoide sistémico antiinflamatorio meníngeo",
                  "rxcui": "3264",
                  "atc": [
                    "H02AB02"
                  ],
                  "role_in_regimen": "adjunctive",
                  "posology": {
                    "loading_dose": "10 mg IV 10–20 min antes o junto con la 1.ª dosis antibiótica",
                    "maintenance_dose": "10 mg IV cada 6 h (40 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 6 horas",
                    "dosing_interval_days": 0.25,
                    "duration": {
                      "min_days": 4,
                      "max_days": 4,
                      "label": "4 días en S. pneumoniae (suspender antes si se aísla Listeria u otro germen no beneficiado)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar hiperglucemia y sangrado digestivo.",
                      "pregnancy_lactation": "Evaluar riesgo-beneficio en infección neumocócica grave."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Glucemia capilar",
                      "Suspender si se aísla Listeria monocytogenes"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 40.0,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_bacterial_meningitis_neuroprotection",
                      "indication_criticality": 90,
                      "relapse_daily_hazard": 0.02
                    }
                  }
                }
              ]
            },
            {
              "line_id": "abm_1L_alt_meropenem_meningeal_vanc",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (Nosocomial / Post-neurocirugía / BLEE / Alergia no anafiláctica): Meropenem 2 g IV c/8 h + Vancomicina IV",
              "selection_criteria": "Indicado en meningitis asociada a cuidados de la salud, neurocirugía reciente, sospecha de BGN resistentes o como alternativa con cobertura simultánea de Listeria y S. pneumoniae.",
              "guideline_recommendations": [
                {
                  "guideline_id": "ESCMID_MENINGITIS_2016",
                  "recommendation_class": "Strong Recommendation",
                  "evidence_level": "Grade B",
                  "section_or_note": "Meropenem 2 g IV cada 8 h es el carbapenémico de elección meníngea (evitar imipenem por mayor riesgo convulsivo)."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Meropenem (dosis meníngea)",
                  "inn_en": "meropenem",
                  "drug_class": "Carbapenémico (dosis meníngea alta)",
                  "rxcui": "29561",
                  "atc": [
                    "J01DH02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "2000 mg IV en 30 min STAT",
                    "maintenance_dose": "2000 mg IV cada 8 h (6000 mg/día — dosis meníngea)",
                    "route": "iv",
                    "frequency_label": "Cada 8 horas",
                    "dosing_interval_days": 0.333,
                    "max_daily_dose_text": "6000 mg/día",
                    "duration": {
                      "min_days": 10,
                      "max_days": 21,
                      "label": "10–14 días (neumococo) hasta 21 días (Listeria / BGN)"
                    },
                    "adjustments": {
                      "renal": "Ajustar según TFG manteniendo penetración meníngea adecuada tras las primeras 24 h.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar TFG y umbral convulsivo.",
                      "pregnancy_lactation": "Compatible cuando está indicado."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Creatinina/TFG",
                      "Descartar valproato basal en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "meropenem",
                    "medication_order_template": {
                      "daily_dose_mg": 6000.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_bacterial_meningitis_meropenem_meningeal",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.15
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: protege frente a contraindicación crítica meropenem + ácido valproico en pacientes con crisis convulsivas."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_ABM_MEROPENEM_VALPROATE",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "valproate"
          ],
          "trigger_atc_prefixes": [
            "N03AG01"
          ],
          "requires_proposed_drug_ids": [
            "meropenem"
          ],
          "trigger_rx_tags": [
            "VALPROATE"
          ],
          "message": "Contraindicación crítica en neuroinfección: Meropenem desploma niveles de ácido valproico (60–90%), precipitando estatus epiléptico refractario. Usar ceftriaxona/cefepima o cambiar antiepiléptico a levetiracetam.",
          "guideline_ref": "ESCMID_MENINGITIS_2016"
        },
        {
          "id": "DXGR_ABM_VANCOMYCIN_NEPHROTOXINS",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "Evitar AINEs con dosis meníngeas de vancomicina: riesgo aditivo de nefrotoxicidad aguda y sangrado ante punción lumbar. Usar paracetamol para cefalea/fiebre.",
          "guideline_ref": "ESCMID_MENINGITIS_2016"
        },
        {
          "id": "DXGR_ABM_DEXAMETHASONE_CYP3A4_IND",
          "severity": "CAUTION_MONITOR",
          "trigger_drug_ids": [
            "apixaban",
            "voriconazole"
          ],
          "trigger_atc_prefixes": [
            "B01AF",
            "J02AC03"
          ],
          "trigger_rx_tags": [
            "DOAC",
            "ANTIFUNGAL_AZOLE"
          ],
          "message": "Dexametasona en dosis alta (40 mg/día × 4 d) induce CYP3A4 y eleva riesgo de hemorragia GI con DOACs o descenso de niveles de voriconazol; monitorizar estrechamente.",
          "guideline_ref": "ESCMID_MENINGITIS_2016"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ESCMID_MENINGITIS_2016"
        },
        {
          "type": "GUIDELINE",
          "id": "IDSA_MENINGITIS_2004"
        },
        {
          "type": "PMID",
          "id": "10411200",
          "note": "Attia et al. JAMA RCE 1999 (Precisión diagnóstica de semiología meníngea)"
        },
        {
          "type": "PMID",
          "id": "15509818",
          "note": "van de Beek et al. NEJM 2004 (Cohorte 696 adultos con meningitis bacteriana)"
        },
        {
          "type": "ICD11",
          "id": "1D01.0"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "0ca6a1d667f0d856",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "acute_coronary_syndrome": {
      "id": "acute_coronary_syndrome",
      "name_es": "Síndrome Coronario Agudo (IAMCEST / IAMSEST / Angina Inestable)",
      "name_en": "Acute Coronary Syndrome (STEMI / NSTEMI / Unstable Angina)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "BA41",
          "title_es": "Infarto agudo de miocardio / Síndrome coronario agudo",
          "title_en": "Acute myocardial infarction / Acute coronary syndrome",
          "chapter_code": "11",
          "chapter_name_es": "Enfermedades del sistema circulatorio",
          "foundation_uri": "http://id.who.int/icd/entity/1405471989"
        },
        "cross_maps": {
          "icd10": [
            "I21.9",
            "I21.4",
            "I20.0"
          ],
          "snomed_ct": [
            "394659003",
            "22298006"
          ],
          "mondo": [
            "MONDO:0005068"
          ],
          "orpha": [],
          "mesh": [
            "D054058",
            "D009203"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "SCA",
          "IAM",
          "IAMCEST",
          "IAMSEST",
          "Infarto agudo de miocardio",
          "Angina inestable"
        ],
        "synonyms_en": [
          "ACS",
          "STEMI",
          "NSTEMI",
          "Acute myocardial infarction"
        ],
        "specialties": [
          "Cardiología",
          "Emergentología",
          "Terapia Intensiva",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Cardiovascular"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "hyperacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Espectro clínico continuo causado por reducción brusca del flujo coronario (rotura o erosión de placa aterosclerótica con trombosis luminal), abarcando desde angina inestable e IAMSEST hasta infarto con supradesnivel del ST (IAMCEST). El tiempo es músculo: requiere ECG de 12 derivaciones en <=10 minutos, estratificación rápida con troponina ultrasensible (protocolo ESC 0h/1h), terapia antitrombótica, estatina de alta intensidad y reperfusión urgente según presentación.",
        "fisiopatologia_esencial": "La disrupción de una placa aterosclerótica vulnerable expone factor tisular y colágeno, desencadenando activación plaquetaria y cascada de coagulación. La oclusión total produce isquemia transmural (supradesnivel ST) con necrosis progresiva de subendocardio a epicardio; la oclusión subtotal o microembolización distal genera isquemia subendocárdica (IAMSEST/angina inestable).",
        "epidemiologia_clave": "Primera causa mundial de mortalidad cardiovascular; representa 10–15% de las consultas por dolor torácico agudo en guardia, con mayor proporción de presentaciones atípicas (disnea, epigastralgia, síncope) en adultos mayores, mujeres y personas con diabetes.",
        "factores_de_riesgo": [
          "Hipertensión arterial, dislipidemia (LDL elevado), tabaquismo y diabetes mellitus",
          "Enfermedad coronaria previa, revascularización previa o enfermedad arterial periférica",
          "Historia familiar prematura de cardiopatía isquémica y enfermedad renal crónica",
          "Uso de cocaína/simpaticomiméticos o estados protrombóticos agudos"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "Realizar e interpretar el ECG de 12 derivaciones en <=10 minutos del primer contacto médico; si el primer ECG es no diagnóstico pero persiste dolor, repetir cada 15–30 min y agregar derivaciones posteriores (V7-V9) y derechas (V3R-V4R).",
          "El protocolo ESC 0h/1h con hs-cTn permite descartar IAM con VPN >99.5% cuando t0 es muy bajo o t0 bajo + delta 1h mínimo, y confirmar con VPP >75% si t0 es alto o delta significativo.",
          "Iniciar estatina de alta intensidad (atorvastatina 80 mg/d o rosuvastatina 40 mg/d) precozmente en todos los pacientes con SCA independientemente del LDL basal (ESC 2023 Clase I Nivel A).",
          "Si el paciente recibe clopidogrel y requiere protección gástrica, evitar omeprazol/esomeprazol (inhibición CYP2C19) y elegir pantoprazol."
        ],
        "trampas_diagnosticas": [
          "Esperar el resultado de troponina antes de activar hemodinamia o fibrinólisis en un IAMCEST evidente en el ECG.",
          "Confiar en un alivio del dolor con antiácidos o nitroglicerina como prueba diagnóstica (no distinguen isquemia coronaria de espasmo esofágico).",
          "En enfermedad renal crónica avanzada, la hs-cTn basal suele estar crónicamente elevada: el diagnóstico de IAM agudo depende del cambio dinámico (delta 0h/1h-2h), no de un único valor aislado."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "pulmonary_embolism",
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo Pulmonar Agudo (TEP)",
            "distinguishing_clue": "Disnea súbita desproporcionada, hipoxemia, signos de TVP, sobrecarga aguda del VD y confirmación por angio-TC."
          },
          {
            "disease_id": null,
            "icd11_code": "BD50.0",
            "name_es": "Disección Aórtica Aguda",
            "distinguishing_clue": "Dolor desgarrador de máxima intensidad desde el segundo cero irradiado a dorso, asimetría de pulsos/PA >20 mmHg; contraindicación absoluta de fibrinólisis/anticoagulación."
          },
          {
            "disease_id": "heart_failure_reduced_ef",
            "icd11_code": "BD10",
            "name_es": "Insuficiencia Cardíaca Aguda / Miocarditis",
            "distinguishing_clue": "Congestión pulmonar/sistémica predominante o cuadro viral reciente con elevación difusa cóncava del ST sin imagen especular."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "substernal_pressure_chest_pain",
          "name": "Dolor torácico opresivo retroesternal (>10–20 min, tipo peso/constricción)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0100749",
          "snomed_ct": "29857009",
          "lr_pos": {
            "low": 1.35,
            "high": 1.85
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "ischemic_pain",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "Síntoma cardinal, pero puede estar ausente en ~20-30% de adultos mayores y diabéticos (equivalentes anginosos)."
        },
        {
          "id": "radiating_chest_pain_both_arms",
          "name": "Irradiación del dolor torácico a ambos brazos, hombro izquierdo, cuello o mandíbula",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0100749",
          "snomed_ct": "426396005",
          "lr_pos": {
            "low": 2.4,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.85,
            "high": 0.95
          },
          "independence_group": "ischemic_pain",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "La irradiación a ambos brazos (o brazo derecho) es uno de los síntomas individuales con mayor LR+ en el JAMA Rational Clinical Examination."
        },
        {
          "id": "diaphoresis_autonomic",
          "name": "Diaforesis fría profusa / cortejo neurovegetativo observado",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0000975",
          "snomed_ct": "52613005",
          "lr_pos": {
            "low": 1.8,
            "high": 2.7
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.88
          },
          "independence_group": "autonomic_stress",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "Descarga simpática refleja ante isquemia miocárdica aguda."
        },
        {
          "id": "exertional_angina_or_crescendo",
          "name": "Dolor similar a angina previa o patrón en crescendo/reposo reciente",
          "kind": "symptom",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.9,
            "high": 2.8
          },
          "lr_neg": {
            "low": 0.68,
            "high": 0.82
          },
          "independence_group": "ischemic_pain",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "El antecedente de cardiopatía isquémica conocida con dolor idéntico al previo eleva significativamente la probabilidad pre-test."
        },
        {
          "id": "nausea_vomiting_ischemic",
          "name": "Náuseas o vómitos acompañando dolor torácico/epigástrico",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0002018",
          "snomed_ct": "422587007",
          "lr_pos": {
            "low": 1.3,
            "high": 1.9
          },
          "lr_neg": {
            "low": 0.85,
            "high": 0.95
          },
          "independence_group": "autonomic_stress",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "Frecuente en infarto de cara inferior por reflejo vagal (Bezold-Jarisch)."
        },
        {
          "id": "chest_wall_reproducible_tenderness",
          "name": "Dolor completamente reproducible a la palpación localizada de pared torácica",
          "kind": "sign",
          "frequency": "rare",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 0.25,
            "high": 0.4
          },
          "lr_neg": {
            "low": 1.1,
            "high": 1.35
          },
          "independence_group": "musculoskeletal_mimic",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "Hallazgo inverso que reduce probabilidad de SCA (LR+ ~0.3), pero NO lo descarta aisladamente si existen factores de alto riesgo."
        },
        {
          "id": "hypotension_sbp_lt_90",
          "name": "Hipotensión arterial / shock cardiogénico (PAS <90 mmHg, Killip IV)",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002615",
          "snomed_ct": "45007003",
          "loinc_code": "8480-6",
          "lr_pos": {
            "low": 2.5,
            "high": 4.5
          },
          "lr_neg": {
            "low": 0.88,
            "high": 0.97
          },
          "independence_group": "hemodynamic_killip",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "clinical_pearl": "Indica infarto extenso, infarto de VD o complicación mecánica; exige coronariografía inmediata y soporte inotrópico/vasopresor."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.015,
        "treat_threshold": 0.72,
        "is_time_critical_empiric": true,
        "rationale": "Alta tasa de mortalidad evitable por arritmias ventriculares o pérdida de miocardio; umbral de descarte <1.5-2% y tratamiento antitrombótico temprano."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.02,
          "high": 0.05
        },
        "emergency": {
          "low": 0.08,
          "high": 0.16
        },
        "ward": {
          "low": 0.05,
          "high": 0.12
        },
        "icu": {
          "low": 0.1,
          "high": 0.2
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 55.0,
          "emergency": 68.0,
          "ward": 62.0,
          "icu": 75.0
        },
        "fn_catastrophic_k": 4.5,
        "fp_catastrophic_k": 1.1,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.2,
          "emergency": 0.7,
          "ward": 0.5,
          "icu": 0.9
        },
        "acute_instability_delay_rate_per_hour": 6.0,
        "acute_instability_red_flag_ids": [
          "hypotension_sbp_lt_90",
          "diaphoresis_autonomic",
          "radiating_chest_pain_both_arms"
        ],
        "l_anchor_full_clu": 16.0,
        "l_anchor_emp_clu": 2.2,
        "default_tx_harm_full_clu": 6.5,
        "default_tx_harm_emp_clu": 1.5,
        "gamma_stop": 0.15
      },
      "mandatory_stat_actions": [
        {
          "id": "acs_ecg_12lead_within_10min",
          "name": "ECG de 12 derivaciones STAT (<=10 min) + monitorización continua con desfibrilador disponible",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "hypotension_sbp_lt_90",
            "diaphoresis_autonomic",
            "radiating_chest_pain_both_arms"
          ],
          "reason_es": "Guía ESC 2023 Clase I: identificar IAMCEST en <=10 minutos para activar reperfusión mecánica/fibrinolítica inmediata y prevenir muerte súbita por FV/TV.",
          "turnaround_hours": 0.15,
          "feeds_pascal_rx_labs": [
            "qtc_ms",
            "heart_rate_bpm"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "ecg_12lead_ischemic_st_t",
          "name": "Electrocardiograma de 12 derivaciones (cambios isquémicos dinámicos ST-T)",
          "category": "electrophysiology",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Identificación inmediata (<=10 min) de oclusión coronaria transmural (IAMCEST) o isquemia subendocárdica (infradesnivel ST / inversión profunda onda T).",
          "expected_findings": "Supradesnivel del ST >=1 mm en >=2 derivaciones contiguas (o bloqueo de rama izquierda nuevo con criterios de Sgarbossa), infradesnivel ST >=0.5 mm o inversión simétrica de onda T.",
          "lr_pos": {
            "low": 2.0,
            "high": 12.0
          },
          "lr_neg": {
            "low": 0.22,
            "high": 0.36
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "st_elevation_or_new_lbbb",
          "default_negative_stratum": "normal_non_ischemic",
          "strata": [
            {
              "stratum_id": "normal_non_ischemic",
              "label": "Normal o sin cambios isquémicos agudos",
              "sslr": {
                "low": 0.22,
                "high": 0.36
              },
              "p_given_disease": 0.2,
              "p_given_no_disease": 0.72
            },
            {
              "stratum_id": "st_depression_or_t_inversion",
              "label": "Infradesnivel ST >=0.5 mm o inversión profunda/dinámica de onda T",
              "sslr": {
                "low": 1.5,
                "high": 2.8
              },
              "p_given_disease": 0.45,
              "p_given_no_disease": 0.25
            },
            {
              "stratum_id": "st_elevation_or_new_lbbb",
              "label": "Supradesnivel ST >=1 mm en >=2 derivaciones contiguas (IAMCEST) o equivalente de oclusión",
              "sslr": {
                "low": 9.0,
                "high": 20.0
              },
              "p_given_disease": 0.35,
              "p_given_no_disease": 0.03
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fanaroff_JAMA_RCE_ACS_2015",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.02,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "ecg_ischemia",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Un ECG inicial normal NO descarta IAMSEST ni angina inestable (hasta 20% tienen ECG basal normal); repetir ECG seriado si persisten síntomas.",
          "guideline_refs": [
            "ESC_ACS_2023",
            "FOURTH_UDMI_2018"
          ]
        },
        {
          "id": "hs_ctn_0h_1h",
          "name": "Troponina cardíaca ultrasensible (hs-cTnT) — Algoritmo ESC 0h/1h",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Cuantificar lesión miocárdica aguda mediante valor basal y cambio dinámico (delta 0h/1h) con VPN >99.5% en descarte y alto VPP en confirmación.",
          "expected_findings": "Regla ESC hs-cTnT (ng/L): Descarte si t0 <5 (dolor >3 h) o t0 <12 y |delta 1h| <3; Confirmación (Rule-in) si t0 >=52 o |delta 1h| >=5; resto zona de observación.",
          "lr_pos": {
            "low": 16.0,
            "high": 28.0
          },
          "lr_neg": {
            "low": 0.015,
            "high": 0.05
          },
          "result_mode": "dynamic_delta",
          "default_positive_stratum": "rule_in_0h1h",
          "default_negative_stratum": "rule_out_0h1h",
          "is_gold_standard": true,
          "delta_rules": [
            {
              "stratum_id": "rule_out_0h1h",
              "lt_t0": 5.0
            },
            {
              "stratum_id": "rule_out_0h1h",
              "lt_t0": 12.0,
              "lt_abs_delta": 3.0,
              "require_t1": true
            },
            {
              "stratum_id": "rule_in_0h1h",
              "min_t0": 52.0
            },
            {
              "stratum_id": "rule_in_0h1h",
              "min_abs_delta": 5.0,
              "require_t1": true
            },
            {
              "stratum_id": "observe_zone",
              "min_t0": 0.0
            }
          ],
          "strata": [
            {
              "stratum_id": "rule_out_0h1h",
              "label": "Descarte 0h/1h (t0 <5 o t0 <12 + |delta| <3 ng/L)",
              "sslr": {
                "low": 0.015,
                "high": 0.05
              },
              "p_given_disease": 0.015,
              "p_given_no_disease": 0.62
            },
            {
              "stratum_id": "observe_zone",
              "label": "Zona de observación (intermedia — repetir a 3 h + ecocardiograma)",
              "sslr": {
                "low": 0.45,
                "high": 0.95
              },
              "p_given_disease": 0.225,
              "p_given_no_disease": 0.345
            },
            {
              "stratum_id": "rule_in_0h1h",
              "label": "Rule-in 0h/1h (t0 >=52 ng/L o |delta 1h| >=5 ng/L)",
              "sslr": {
                "low": 16.0,
                "high": 28.0
              },
              "p_given_disease": 0.76,
              "p_given_no_disease": 0.035,
              "spectrum_overrides": [
                {
                  "modifier_key": "ckd_gfr_lt_30",
                  "modifier_value": true,
                  "kappa_reliability": 0.72,
                  "epistemic_margin": 0.25,
                  "rationale": "En ERC (TFG <30 mL/min), la hs-cTn basal puede elevarse crónicamente sin IAM agudo; se reduce fiabilidad del valor aislado y prima la cinética dinámica (delta)."
                }
              ]
            }
          ],
          "loinc_code": "67151-1",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Twerenbold_JACC_2018",
          "turnaround_hours": 1.2,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.15,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "myocardial_necrosis",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Puede elevarse en daño miocárdico tipo 2 (sepsis, TEP, taquiarritmia, IC aguda, miocarditis) y ERC; interpretar siempre junto al contexto clínico y ECG.",
          "guideline_refs": [
            "ESC_ACS_2023",
            "FOURTH_UDMI_2018"
          ]
        },
        {
          "id": "bedside_echo_regional_wall_motion",
          "name": "Ecocardiograma transtorácico bedside (trastorno segmentario de la motilidad parietal)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Detectar nueva hipocinesia/acinesia regional en territorio coronario y descartar diagnósticos alternativos (disección aórtica, sobrecarga VD, derrame pericárdico).",
          "expected_findings": "Alteración nueva de la motilidad segmentaria del VI acorde a territorio coronario, valoración de FEVI y complicaciones mecánicas.",
          "sensitivity": {
            "low": 0.75,
            "high": 0.88
          },
          "specificity": {
            "low": 0.82,
            "high": 0.92
          },
          "lr_pos": {
            "low": 4.2,
            "high": 8.5
          },
          "lr_neg": {
            "low": 0.15,
            "high": 0.3
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_ACS_2023",
          "turnaround_hours": 0.5,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "wall_motion_imaging",
          "axis_correlation_tier": "same_organ_system",
          "guideline_refs": [
            "ESC_ACS_2023",
            "FOURTH_UDMI_2018"
          ]
        },
        {
          "id": "acs_baseline_renal_lipids_bleed_labs",
          "name": "Laboratorio basal pre-antitrombótico (creatinina/TFG, hemograma/plaquetas, K+, perfil lipídico, glucemia)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Evaluar riesgo hemorrágico (PRECISE-DAPT), función renal para anticoagulantes/contraste y electrolitos preventivos de arritmias.",
          "expected_findings": "TFG, hemoglobina, plaquetas, K+ sérico (meta >4.0 mEq/L en IAM) y LDL basal.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_ACS_2023",
          "turnaround_hours": 0.75,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ESC_ACS_2023"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k",
            "potassium_meq_l",
            "qtc_ms"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "fourth_udmi_acs_criteria",
          "name": "Cuarta Definición Universal de Infarto Agudo de Miocardio (UDMI 2018)",
          "source_guideline_ref": "FOURTH_UDMI_2018",
          "criteria_type": "categorical_rules",
          "summary": "Exige detección de ascenso y/o descenso de troponina cardíaca (>percentil 99) más al menos una evidencia objetiva de isquemia miocárdica aguda.",
          "items": [
            {
              "id": "acute_ctni_rise_fall",
              "label": "Daño miocárdico agudo: ascenso/descenso de hs-cTn con al menos un valor >p99 (Rule-in 0h/1h)",
              "group": "myocardial_injury",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "hs_ctn_0h_1h",
                  "values": [
                    "positive",
                    "rule_in_0h1h"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "hs_ctn_0h_1h",
                  "values": [
                    "negative",
                    "rule_out_0h1h"
                  ]
                }
              }
            },
            {
              "id": "ischemic_symptoms",
              "label": "Síntomas compatibles con isquemia miocárdica aguda",
              "group": "ischemia_evidence",
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "substernal_pressure_chest_pain",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "radiating_chest_pain_both_arms",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "exertional_angina_or_crescendo",
                      "state": "present"
                    }
                  ]
                }
              }
            },
            {
              "id": "new_ischemic_ecg_changes",
              "label": "Nuevos cambios isquémicos en ECG (supradesnivel/infradesnivel ST, onda T isquémica u ondas Q)",
              "group": "ischemia_evidence",
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "ecg_12lead_ischemic_st_t",
                  "values": [
                    "positive",
                    "st_elevation_or_new_lbbb",
                    "st_depression_or_t_inversion"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "ecg_12lead_ischemic_st_t",
                  "values": [
                    "negative",
                    "normal_non_ischemic"
                  ]
                }
              }
            },
            {
              "id": "new_wall_motion_or_thrombus",
              "label": "Nueva alteración segmentaria de motilidad parietal en imagen o trombo intracoronario en angiografía",
              "group": "ischemia_evidence",
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "bedside_echo_regional_wall_motion",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "bedside_echo_regional_wall_motion",
                  "values": [
                    "negative"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "ACUTE_MI_CONFIRMED",
              "label": "Infarto Agudo de Miocardio Confirmado (UDMI-4)",
              "required_item_ids": [
                "acute_ctni_rise_fall"
              ],
              "group_requirements": [
                {
                  "group": "ischemia_evidence",
                  "min_count": 1
                }
              ],
              "clinical_action": "Manejo invasivo y antitrombótico protocolizado ESC 2023 (angioplastia primaria <=120 min en IAMCEST; estrategia invasiva temprana <=24 h en IAMSEST de alto riesgo)."
            },
            {
              "classification": "ISCHEMIA_PENDING_TROPONIN_OR_UA",
              "label": "Isquemia Aguda / Angina Inestable o IAMCEST en fase hiperaguda",
              "group_requirements": [
                {
                  "group": "ischemia_evidence",
                  "min_count": 1
                }
              ],
              "clinical_action": "Si hay supradesnivel ST en ECG, NO esperar troponina para reperfundir; si ECG sin supradesnivel, completar seriado hs-cTn 0h/1h-3h."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Alto riesgo de necrosis transmural extensa, fibrilación ventricular precoz (primera causa de muerte prehospitalaria), shock cardiogénico, rotura de pared libre/tabique e insuficiencia cardíaca crónica (IC-FEr).",
        "expected_course_treated": "Con reperfusión oportuna (<90–120 min en IAMCEST), doble antiagregación, anticoagulación parenteral y prevención secundaria intensiva (estatina alta intensidad, BB, IECA/ARNI), la mortalidad intrahospitalaria desciende a 3–6%.",
        "response_milestones": [
          {
            "timeframe": "0–2 horas",
            "expected_markers": "Resolución del dolor anginoso y descenso >=50% del supradesnivel ST tras angioplastia primaria o trombólisis.",
            "action_if_no_response": "En fibrinólisis fallida (<50% resolución ST a 60–90 min), derivar a angioplastia de rescate inmediata."
          },
          {
            "timeframe": "24–72 horas",
            "expected_markers": "Estabilidad eléctrica sin TV/FV sostenida, curva enzimática en descenso y valoración de FEVI por ecocardiograma.",
            "action_if_no_response": "Si reaparece dolor con cambios ST, sospechar trombosis aguda del stent (coronariografía de emergencia)."
          },
          {
            "timeframe": "4–6 semanas",
            "expected_markers": "LDL <55 mg/dL (y reducción >=50% del basal), adherencia a DAPT y rehabilitación cardíaca.",
            "action_if_no_response": "Agregar ezetimiba (y luego inhibidor PCSK9 si persiste LDL >=55 mg/dL); reevaluar FEVI si <=40% para GDMT completo."
          }
        ],
        "stages_or_phenotypes": [
          "IAMCEST (oclusión coronaria transmural aguda — reperfusión inmediata)",
          "IAMSEST (lesión miocárdica sin elevación persistente ST — estratificación GRACE)",
          "Angina inestable (isquemia aguda sin elevación de hs-cTn)",
          "IAM complicado con shock cardiogénico (Killip IV)"
        ],
        "complications": [
          {
            "name": "Arritmias ventriculares malignas (FV / TV polimorfa) o bloqueo AV completo",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Colapso súbito en las primeras 24–48 h o bradicardia extrema en IAM inferior."
          },
          {
            "name": "Shock cardiogénico y edema agudo de pulmón (Killip III–IV)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "PAS <90 mmHg, hipoperfusión periférica, lactato elevado y crepitantes pulmonares bilaterales."
          },
          {
            "name": "Insuficiencia cardíaca crónica (IC-FEr) por remodelado adverso",
            "timing": "chronic",
            "severity": "severe",
            "clinical_clue": "FEVI <=40% residual con disnea progresiva tras el evento índice."
          }
        ],
        "prognosis": "Determinada por el tiempo puerta-balón, clase Killip, puntaje GRACE, extensión del miocardio en riesgo y FEVI residual.",
        "escalation_or_hospitalization_criteria": [
          "Todo SCA sospechado o confirmado requiere internación en Unidad Coronaria / UCI monitorizada",
          "IAMCEST o IAMSEST con inestabilidad hemodinámica, arritmias malignas o dolor refractario → sala de hemodinamia inmediata (<2 h)"
        ],
        "follow_up_and_monitoring": "Monitorización ECG continua >=24–48 h, ecocardiograma previo al alta, control lipídico a 4–6 semanas (objetivo LDL <55 mg/dL), adherencia estricta a DAPT y rehabilitación cardiovascular."
      },
      "treatment_schemes": [
        {
          "scenario_id": "acs_acute_reperfusion_and_dapt",
          "scenario_label": "Manejo Agudo de SCA (Antitrombótico + Estatina Alta Intensidad + Analgesia)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con IAMCEST o IAMSEST confirmado o en fase aguda",
          "default_horizon_days": 365,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "acs_1L_dapt_ticagrelor_atorvastatin",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Preferida: Aspirina + Ticagrelor + Atorvastatina 80 mg/d (+ anticoagulación parenteral aguda)",
              "selection_criteria": "Esquema fundacional ESC 2023 en SCA sin alto riesgo hemorrágico ni anticoagulación oral crónica (agregar enoxaparina/HNF hasta revascularización).",
              "non_pharmacological_measures": [
                "Angioplastia coronaria primaria (IAMCEST <=120 min) o estrategia invasiva precoz (<=24 h en IAMSEST alto riesgo)",
                "Oxigenoterapia SOLO si SpO2 <90% (evitar hiperoxia rutinaria)",
                "Nitroglicerina sublingual/IV para dolor persistente o hipertensión (evitar si PAS <90, infarto VD o uso de inhibidores PDE-5 <24–48 h)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_ACS_2023",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "AAS + inhibidor potente P2Y12 (ticagrelor o prasugrel) + estatina de alta intensidad iniciada precozmente."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Atorvastatina",
                  "inn_en": "atorvastatin",
                  "drug_class": "Estatina de alta intensidad (inhibidor HMG-CoA reductasa)",
                  "rxcui": "83367",
                  "atc": [
                    "C10AA05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "80 mg VO dosis inicial precoz en guardia/UCO",
                    "maintenance_dose": "80 mg VO cada 24 h (alta intensidad)",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "80 mg/día",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Tratamiento crónico indefinido (meta LDL <55 mg/dL)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste requerido incluso en ERC avanzada.",
                      "hepatic": "Contraindicada en hepatopatía activa o transaminasas >3× LSN persistentes.",
                      "elderly_frail": "Valorar 40 mg/d si fragilidad extrema o riesgo alto de miopatía.",
                      "pregnancy_lactation": "Contraindicada en embarazo y lactancia."
                    },
                    "tdm_target": "LDL <55 mg/dL y descenso >=50% del basal a 4–6 semanas",
                    "monitoring_parameters": [
                      "Perfil lipídico a 4–6 semanas",
                      "Transaminasas basales",
                      "CPK solo si mialgias",
                      "Interacciones CYP3A4 en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "atorvastatin",
                    "medication_order_template": {
                      "daily_dose_mg": 80.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acs_high_intensity_statin_plaque_stabilization",
                      "indication_criticality": 90,
                      "relapse_daily_hazard": 0.015
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: vigila inhibidores CYP3A4/OATP1B1 (claritromicina, ciclosporina, voriconazol)."
                  }
                },
                {
                  "drug_name_es": "Ácido acetilsalicílico (Aspirina)",
                  "inn_en": "aspirin",
                  "drug_class": "Antiagregante plaquetario (inhibidor irreversible COX-1)",
                  "rxcui": "1191",
                  "atc": [
                    "B01AC06"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "150–300 mg VO masticable sin recubrimiento entérico STAT",
                    "maintenance_dose": "75–100 mg VO cada 24 h",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Indefinido"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste de dosis antiagregante.",
                      "hepatic": "Precaución si sangrado variceal/coagulopatía.",
                      "elderly_frail": "Asociar IBP (pantoprazol) si riesgo GI elevado.",
                      "pregnancy_lactation": "Dosis bajas (75–100 mg/d) aceptables si indicación imperiosa."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Signos de sangrado GI",
                      "Hemoglobina"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 100.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acs_antiplatelet_loading_and_maintenance",
                      "indication_criticality": 98,
                      "relapse_daily_hazard": 0.04
                    }
                  }
                },
                {
                  "drug_name_es": "Ticagrelor",
                  "inn_en": "ticagrelor",
                  "drug_class": "Antiagregante inhibidor reversible P2Y12",
                  "rxcui": "1116632",
                  "atc": [
                    "B01AC24"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "180 mg VO dosis de carga",
                    "maintenance_dose": "90 mg VO cada 12 h (180 mg/día)",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 90,
                      "max_days": 365,
                      "label": "12 meses estándar en SCA (acortable según riesgo de sangrado)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Contraindicado en insuficiencia hepática grave.",
                      "elderly_frail": "Evaluar riesgo hemorrágico; considerar clopidogrel si sangrado previo.",
                      "pregnancy_lactation": "No recomendado."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Sangrado",
                      "Disnea medicamentosa benigna",
                      "Interacciones CYP3A4 fuertes"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 180.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acs_dapt_p2y12_inhibition",
                      "indication_criticality": 96,
                      "relapse_daily_hazard": 0.035
                    },
                    "interaction_watch_notes": "Protegido automáticamente por Matriz Tier-2 ATC (B01AC24 -> TICAGRELOR_3A4) frente a inhibidores/inductores potentes de CYP3A4."
                  }
                }
              ]
            },
            {
              "line_id": "acs_1L_alt_clopidogrel_rosuvastatin",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (Alto Riesgo de Sangrado / Anticoagulación / Fibrinólisis): Clopidogrel + Rosuvastatina 40 mg/d",
              "selection_criteria": "Usar clopidogrel cuando existe contraindicación a ticagrelor/prasugrel, fibrinólisis sistémica o necesidad de anticoagulación oral concomitante (FA/TEP); rosuvastatina evita interacciones CYP3A4.",
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_ACS_2023",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "Clopidogrel indicado en fibrinólisis, anticoagulación crónica (estrategia doble/triple) o intolerancia a P2Y12 potentes."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Rosuvastatina",
                  "inn_en": "rosuvastatin",
                  "drug_class": "Estatina de alta intensidad (metabolismo mínimo CYP3A4)",
                  "rxcui": "301542",
                  "atc": [
                    "C10AA07"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "20–40 mg VO cada 24 h",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Indefinido"
                    },
                    "adjustments": {
                      "renal": "En ClCr <30 mL/min limitar a máximo 10 mg/día.",
                      "hepatic": "Contraindicada en hepatopatía activa.",
                      "elderly_frail": "Iniciar 20 mg/d.",
                      "pregnancy_lactation": "Contraindicada."
                    },
                    "tdm_target": "LDL <55 mg/dL",
                    "monitoring_parameters": [
                      "Perfil lipídico",
                      "TFG",
                      "Transaminasas"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "rosuvastatin",
                    "medication_order_template": {
                      "daily_dose_mg": 40.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "acs_high_intensity_statin_non_3a4",
                      "indication_criticality": 90,
                      "relapse_daily_hazard": 0.015
                    }
                  }
                },
                {
                  "drug_name_es": "Clopidogrel",
                  "inn_en": "clopidogrel",
                  "drug_class": "Antiagregante profármaco inhibidor P2Y12 (activación CYP2C19)",
                  "rxcui": "32968",
                  "atc": [
                    "B01AC04"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "300–600 mg VO dosis de carga (300 mg si fibrinólisis en <=75 años; 75 mg si >75 años con fibrinólisis)",
                    "maintenance_dose": "75 mg VO cada 24 h",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 90,
                      "max_days": 365,
                      "label": "Hasta 12 meses según puntaje de sangrado"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Precaución en insuficiencia hepática severa.",
                      "elderly_frail": "Evitar carga de 300 mg si >75 años con fibrinólisis.",
                      "pregnancy_lactation": "Solo si beneficio supera riesgo."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Signos de sangrado",
                      "Evitar omeprazol/esomeprazol (CYP2C19)"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 75.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acs_dapt_clopidogrel",
                      "indication_criticality": 95,
                      "relapse_daily_hazard": 0.03
                    },
                    "interaction_watch_notes": "Protegido automáticamente por Matriz Tier-2 ATC (B01AC04 -> PRODRUG_CLOPIDOGREL_2C19) frente a omeprazol."
                  }
                }
              ]
            },
            {
              "line_id": "acs_adj_fentanyl_refractory_pain",
              "line_kind": "adjunctive",
              "line_rank": 3,
              "line_label": "Adyuvante Rescate: Fentanilo IV titulado (solo en dolor refractario a nitratos)",
              "selection_criteria": "Dolor isquémico intenso persistente pese a nitratos y betabloqueantes; recordar que los opioides retrasan la absorción gástrica de inhibidores P2Y12 orales.",
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_ACS_2023",
                  "recommendation_class": "Class IIa",
                  "evidence_level": "Level C",
                  "section_or_note": "Opioides IV titulados pueden considerarse para alivio del dolor severo refractario; evitar uso rutinario."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Fentanilo",
                  "inn_en": "fentanyl",
                  "drug_class": "Opioide analgésico IV de acción rápida",
                  "rxcui": "4337",
                  "atc": [
                    "N01AH01"
                  ],
                  "role_in_regimen": "rescue",
                  "posology": {
                    "loading_dose": "25–50 mcg IV lento según dolor y presión arterial",
                    "maintenance_dose": "25–50 mcg IV cada 15–30 min PRN (máximo titulado según sedación/FR)",
                    "route": "iv",
                    "frequency_label": "Según necesidad (PRN)",
                    "dosing_interval_days": 0.25,
                    "duration": {
                      "min_days": 1,
                      "max_days": 1,
                      "label": "Solo fase aguda refractaria"
                    },
                    "adjustments": {
                      "renal": "Preferible a morfina en ERC avanzada (menos metabolitos activos acumulados).",
                      "hepatic": "Titular dosis más bajas.",
                      "elderly_frail": "Iniciar con 12.5–25 mcg IV.",
                      "pregnancy_lactation": "Uso limitado a urgencias monitorizadas."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Frecuencia respiratoria y SpO2",
                      "Presión arterial",
                      "Nivel de sedación"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "fentanyl",
                    "medication_order_template": {
                      "daily_dose_mg": 0.2,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "acs_refractory_ischemic_pain",
                      "indication_criticality": 55,
                      "relapse_daily_hazard": 0.005
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_ACS_NSAIDS_HARM",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "CLASE III (DAÑO — ESC 2023): Los AINEs no aspirínicos (ibuprofeno, diclofenac, coxibs) aumentan reinfarto, mortalidad, insuficiencia cardíaca, hipertensión y sangrado con DAPT. Suspender de inmediato.",
          "guideline_ref": "ESC_ACS_2023"
        },
        {
          "id": "DXGR_ACS_OMEPRAZOLE_CLOPIDOGREL",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "omeprazole"
          ],
          "trigger_atc_prefixes": [
            "A02BC01",
            "A02BC05"
          ],
          "trigger_rx_tags": [
            "CYP2C19_MBI"
          ],
          "message": "Omeprazol/Esomeprazol inhiben CYP2C19 y reducen el metabolito activo de clopidogrel (riesgo de trombosis del stent). Utilizar pantoprazol como IBP gastroprotector con DAPT.",
          "guideline_ref": "ESC_ACS_2023"
        },
        {
          "id": "DXGR_ACS_STRONG_3A4_TICAGRELOR",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "clarithromycin",
            "voriconazole",
            "posaconazole_susp",
            "rifampin"
          ],
          "trigger_atc_prefixes": [
            "J01FA09",
            "J02AC03",
            "J04AB02"
          ],
          "trigger_rx_tags": [
            "CYP3A4_STRONG_INH",
            "CYP3A4_STRONG_IND"
          ],
          "message": "Interacción mayor CYP3A4 con ticagrelor/atorvastatina: inhibidores potentes (claritromicina, voriconazol) elevan riesgo de sangrado/miopatía; inductores potentes (rifampicina) anulan el efecto antiagregante.",
          "guideline_ref": "ESC_ACS_2023"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ESC_ACS_2023"
        },
        {
          "type": "GUIDELINE",
          "id": "FOURTH_UDMI_2018"
        },
        {
          "type": "PMID",
          "id": "26547467",
          "note": "Fanaroff et al. JAMA RCE 2015 (Dolor torácico y SCA)"
        },
        {
          "type": "PMID",
          "id": "30071988",
          "note": "Twerenbold et al. JACC 2018 (Validación algoritmo ESC 0h/1h hs-cTn)"
        },
        {
          "type": "ICD11",
          "id": "BA41"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "e6a07fe5e95fc7c3",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "acute_ischemic_stroke": {
      "id": "acute_ischemic_stroke",
      "name_es": "Accidente Cerebrovascular Isquémico Agudo (ACV Isquémico)",
      "name_en": "Acute Ischemic Stroke (AIS)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "8B11",
          "title_es": "Accidente cerebrovascular isquémico cerebral",
          "title_en": "Cerebral ischaemic stroke",
          "chapter_code": "08",
          "chapter_name_es": "Enfermedades del sistema nervioso",
          "foundation_uri": "http://id.who.int/icd/entity/636274910"
        },
        "cross_maps": {
          "icd10": [
            "I63.9",
            "I63.5",
            "I63.4"
          ],
          "snomed_ct": [
            "422504002"
          ],
          "mondo": [
            "MONDO:0005051"
          ],
          "orpha": [],
          "mesh": [
            "D000083242"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "ACV isquémico",
          "Ictus isquémico",
          "Infarto cerebral agudo",
          "Código ACV"
        ],
        "synonyms_en": [
          "AIS",
          "Acute ischemic stroke",
          "Cerebral infarction"
        ],
        "specialties": [
          "Neurología",
          "Emergentología",
          "Terapia Intensiva",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Sistema Nervioso Central",
          "Cardiovascular"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "hyperacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Déficit neurológico focal de instalación súbita producido por oclusión arterial cerebral (trombótica, cardioembólica o lacunar). El tiempo es cerebro (~1.9 millones de neuronas perdidas por minuto): la prioridad minuto-0 es descartar hipoglucemia (imitador reversible) y realizar TC craneal sin contraste en <=20 minutos para excluir hemorragia intracerebral y evaluar trombólisis IV (<=4.5 h) y trombectomía mecánica (hasta 24 h en oclusión de gran vaso).",
        "fisiopatologia_esencial": "La interrupción del flujo sanguíneo cerebral crea un núcleo necrótico irreversible rodeado de una zona de penumbra isquémica funcionalmente silente pero viable si se restablece la perfusión mediante trombólisis IV o trombectomía endovascular.",
        "epidemiologia_clave": "Representa ~80–85% de todos los accidentes cerebrovasculares; segunda causa mundial de muerte y primera de discapacidad adquirida en adultos.",
        "factores_de_riesgo": [
          "Hipertensión arterial crónica (principal factor modificable)",
          "Fibrilación auricular no anticoagulada o cardiopatía embolígena",
          "Diabetes mellitus, dislipidemia, tabaquismo y estenosis carotídea aterosclerótica",
          "ACV o AIT previo, foramen oval permeable en jóvenes y estados protrombóticos"
        ],
        "contextos_atencion": [
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "La glucemia capilar minuto-0 es el único análisis que debe realizarse ANTES de activar trombólisis (la hipoglucemia puede simular exactamente una hemiparesia/afasia).",
          "Una TC craneal sin contraste NORMAL en las primeras 3–6 horas NO descarta ACV isquémico: su rol primordial es EXCLUIR hemorragia intracerebral para habilitar reperfusión IV inmediata.",
          "No descender bruscamente la presión arterial en ACV isquémico agudo salvo que PA >=185/110 mmHg en candidato a trombólisis IV (mantener <180/105) o >=220/120 mmHg sin reperfusión.",
          "Verificar siempre uso de DOACs (apixabán/rivaroxabán) en las últimas 48 h en Concomitant Pascal: contraindican alteplasa IV salvo reversión o anti-Xa normal."
        ],
        "trampas_diagnosticas": [
          "Confundir un ACV isquémico con una hemorragia intracerebral solo por la clínica: es clínicamente imposible excluir HIC sin TC/RM; jamás administrar trombolíticos ni aspirina sin neuroimagen previa.",
          "Omitir el horario de 'última vez visto normal' (LKW): en ACV del despertar se requiere neuroimagen avanzada (RM DWI-FLAIR mismatch o TC perfusión) para evaluar reperfusión.",
          "Retrasar la trombólisis IV esperando resultados de coagulograma en pacientes sin antecedentes de anticoagulación ni coagulopatía conocida."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "intracerebral_hemorrhage",
            "icd11_code": "8B00",
            "name_es": "Hemorragia Intracerebral Espontánea (HIC — mutuamente excluyente en TC)",
            "distinguishing_clue": "Hiperdensidad parenquimatosa inmediata en TC sin contraste; contraindicación absoluta de trombólisis y antiagregantes."
          },
          {
            "disease_id": "convulsive_status_epilepticus",
            "icd11_code": "8A62",
            "name_es": "Parálisis posictal de Todd / Estatus Epiléptico",
            "distinguishing_clue": "Antecedente de crisis motora previa con recuperación progresiva en horas; descartar hipoglucemia minuto 0."
          },
          {
            "disease_id": "acute_bacterial_meningitis",
            "icd11_code": "1D01.0",
            "name_es": "Meningitis Bacteriana / Absceso Cerebral / Hipoglucemia",
            "distinguishing_clue": "Fiebre con rigidez nucal o glucemia capilar <70 mg/dL con reversión tras dextrosa IV."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "sudden_unilateral_arm_leg_weakness",
          "name": "Hemiparesia o caída súbita de brazo/pierna unilateral (FAST / Cincinnati)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0001269",
          "snomed_ct": "50582007",
          "lr_pos": {
            "low": 4.5,
            "high": 8.0
          },
          "lr_neg": {
            "low": 0.22,
            "high": 0.38
          },
          "independence_group": "focal_motor_deficit",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "Signo focal de mayor rendimiento junto con la asimetría facial en la escala de Cincinnati (JAMA RCE)."
        },
        {
          "id": "acute_facial_droop",
          "name": "Asimetría facial central aguda (paresia facial inferior unilateral)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0010628",
          "snomed_ct": "398979000",
          "lr_pos": {
            "low": 4.0,
            "high": 7.5
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.55
          },
          "independence_group": "focal_motor_deficit",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "Respeta la musculatura frontal (a diferencia de la parálisis facial periférica de Bell)."
        },
        {
          "id": "acute_aphasia_or_dysarthria",
          "name": "Afasia o disartria aguda de instalación súbita",
          "kind": "sign",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0002381",
          "snomed_ct": "87486003",
          "lr_pos": {
            "low": 3.8,
            "high": 7.0
          },
          "lr_neg": {
            "low": 0.38,
            "high": 0.58
          },
          "independence_group": "cortical_language",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "La afasia cortical (Broca/Wernicke) es signo altamente específico de territorio de arteria cerebral media izquierda y sugiere oclusión proximal."
        },
        {
          "id": "sudden_visual_field_cut_or_ataxia",
          "name": "Hemianopsia homónima súbita, diplopía, vértigo central o ataxia aguda",
          "kind": "sign",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0001123",
          "snomed_ct": "77674003",
          "lr_pos": {
            "low": 2.8,
            "high": 5.5
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.82
          },
          "independence_group": "posterior_circulation",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "Clave para no pasar por alto infartos de circulación posterior (vertebrobasilar/cerebeloso), donde el NIHSS subestima la gravedad."
        },
        {
          "id": "known_onset_or_last_known_well_lt_4_5h",
          "name": "Inicio súbito confirmado ('última vez visto normal' <4.5 horas)",
          "kind": "symptom",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.3,
            "high": 1.9
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.92
          },
          "independence_group": "temporal_window",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AHA_ASA_AIS_2019",
          "clinical_pearl": "Define elegibilidad directa para trombólisis IV (ventana hasta 4.5 h; trombectomía mecánica hasta 24 h con imagen avanzada)."
        },
        {
          "id": "acute_confusion",
          "name": "Alteración aguda del sensorio o negligencia hemiespacial (GCS <15)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001289",
          "snomed_ct": "40917007",
          "loinc_code": "9269-2",
          "lr_pos": {
            "low": 1.3,
            "high": 2.1
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.92
          },
          "independence_group": "cns_arousal",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "Si GCS <=8 evaluar protección inmediata de vía aérea y sospechar oclusión basilar o hemorragia intracerebral extensa."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.02,
        "treat_threshold": 0.72,
        "is_time_critical_empiric": false,
        "rationale": "Nunca iniciar trombolíticos ni aspirina empíricos antes de descartar hemorragia en TC craneal sin contraste (compuerta definitoria obligatoria)."
      },
      "pretest_priors_by_setting": {
        "emergency": {
          "low": 0.06,
          "high": 0.14
        },
        "ward": {
          "low": 0.03,
          "high": 0.08
        },
        "icu": {
          "low": 0.04,
          "high": 0.1
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "emergency": 75.0,
          "ward": 65.0,
          "icu": 75.0
        },
        "fn_catastrophic_k": 5.0,
        "fp_catastrophic_k": 2.5,
        "delay_rate_per_hour_by_setting": {
          "emergency": 1.4,
          "ward": 0.9,
          "icu": 1.4
        },
        "acute_instability_delay_rate_per_hour": 5.0,
        "acute_instability_red_flag_ids": [
          "sudden_unilateral_arm_leg_weakness",
          "acute_aphasia_or_dysarthria",
          "acute_confusion"
        ],
        "l_anchor_full_clu": 24.0,
        "l_anchor_emp_clu": 20.0,
        "default_tx_harm_full_clu": 12.0,
        "default_tx_harm_emp_clu": 10.0,
        "gamma_stop": 0.15
      },
      "definitional_gate": {
        "criteria_id": "aha_ais_thrombolysis_readiness_criteria",
        "required_item_ids": [
          "noncontrast_ct_no_hemorrhage",
          "capillary_glucose_hypoglycemia_excluded"
        ],
        "gold_standard_item_ids": [
          "noncontrast_ct_no_hemorrhage"
        ],
        "blocking_message_es": "Compuerta de seguridad AHA/ASA 2019: obligatorio descartar hemorragia en TC craneal sin contraste (<=20 min) e hipoglucemia capilar (<70 mg/dL) antes de confirmar ACV isquémico y reperfundir."
      },
      "mandatory_stat_actions": [
        {
          "id": "ais_stat_glucose_and_ct_within_20min",
          "name": "Código ACV STAT: Glucemia capilar minuto-0 + TC craneal sin contraste <=20 min + escala NIHSS + horario 'última vez visto normal'",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "sudden_unilateral_arm_leg_weakness",
            "acute_facial_droop",
            "acute_aphasia_or_dysarthria",
            "sudden_visual_field_cut_or_ataxia"
          ],
          "reason_es": "Guía AHA/ASA 2019 Clase I: descartar hipoglucemia en minuto 0 y realizar TC craneal sin contraste inmediata para diferenciar isquemia vs hemorragia y cumplir puerta-aguja <=60 min.",
          "turnaround_hours": 0.3,
          "feeds_pascal_rx_labs": [
            "platelets_k",
            "gfr_ml_min"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "ct_head_noncontrast_stroke",
          "name": "TC craneal sin contraste STAT (descarta hemorragia + signos tempranos de isquemia / ASPECTS)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Estudio obligatorio <=20 min que excluye hemorragia intracerebral (mutuamente excluyente) y habilita trombólisis IV.",
          "expected_findings": "Ausencia de sangrado parenquimatoso; puede ser normal en fase hiperaguda o mostrar signo de arteria cerebral media hiperdensa / borramiento insular.",
          "lr_pos": {
            "low": 1.3,
            "high": 4.2
          },
          "lr_neg": {
            "low": 0.01,
            "high": 0.05
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "hyperdense_mca_or_early_ischemia",
          "default_negative_stratum": "intracerebral_hemorrhage_detected",
          "strata": [
            {
              "stratum_id": "intracerebral_hemorrhage_detected",
              "label": "Hemorragia intracerebral visible en TC (EXCLUYE ACV isquémico — activar protocolo HIC)",
              "sslr": {
                "low": 0.01,
                "high": 0.05
              },
              "p_given_disease": 0.01,
              "p_given_no_disease": 0.4
            },
            {
              "stratum_id": "normal_early_or_hypodense_no_bleed",
              "label": "Sin hemorragia (TC normal hiperaguda o hipodensidad precoz compatible con isquemia)",
              "sslr": {
                "low": 1.1,
                "high": 1.7
              },
              "p_given_disease": 0.69,
              "p_given_no_disease": 0.52
            },
            {
              "stratum_id": "hyperdense_mca_or_early_ischemia",
              "label": "Sin hemorragia + signo de ACM hiperdensa o borramiento cortical/ASPECTS alterado",
              "sslr": {
                "low": 2.8,
                "high": 5.5
              },
              "p_given_disease": 0.3,
              "p_given_no_disease": 0.08
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Kidwell_JAMA_2004",
          "turnaround_hours": 0.35,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.3,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "acute_stroke_ct",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "AHA_ASA_AIS_2019"
          ]
        },
        {
          "id": "ct_angiography_head_neck_lvo",
          "name": "Angio-TC de vasos intracraneales y cuello (detección de oclusión de gran vaso — candidato a trombectomía)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar oclusión de gran vaso (ACI, ACM M1/M2, basilar) para activar trombectomía mecánica (hasta 24 h) sin demorar la trombólisis IV.",
          "expected_findings": "Stop abrupto arterial en circulación anterior o basilar y evaluación de circulación colateral.",
          "sensitivity": {
            "low": 0.8,
            "high": 0.92
          },
          "specificity": {
            "low": 0.92,
            "high": 0.98
          },
          "lr_pos": {
            "low": 12.0,
            "high": 30.0
          },
          "lr_neg": {
            "low": 0.09,
            "high": 0.22
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AHA_ASA_AIS_2019",
          "turnaround_hours": 0.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.7,
          "care_settings": [
            "emergency",
            "icu"
          ],
          "independence_group": "cerebral_angiography",
          "axis_correlation_tier": "same_organ_system",
          "guideline_refs": [
            "AHA_ASA_AIS_2019"
          ]
        },
        {
          "id": "brain_mri_dwi_ischemia",
          "name": "Resonancia magnética cerebral con difusión (RM-DWI / FLAIR)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Estándar de oro para confirmar isquemia aguda (especialmente fosa posterior/tronco y ACV del despertar con mismatch DWI-FLAIR).",
          "expected_findings": "Restricción aguda en secuencia DWI con correlación ADC hipointensa y exclusión de sangrado en GRE/SWI.",
          "sensitivity": {
            "low": 0.88,
            "high": 0.96
          },
          "specificity": {
            "low": 0.95,
            "high": 0.99
          },
          "lr_pos": {
            "low": 22.0,
            "high": 55.0
          },
          "lr_neg": {
            "low": 0.05,
            "high": 0.14
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "subsumes_ids": [
            "ct_head_noncontrast_stroke"
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Kidwell_JAMA_2004",
          "turnaround_hours": 1.5,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.4,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "brain_mri_dwi",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "AHA_ASA_AIS_2019"
          ]
        },
        {
          "id": "ais_baseline_glucose_coag_platelets",
          "name": "Batería basal Código ACV (glucemia capilar, plaquetas, RIN/KPTT, troponina, ECG 12d)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Descartar hipoglucemia en minuto 0, confirmar plaquetas >=100.000/uL y detectar FA/IAM concomitante.",
          "expected_findings": "Glucemia >70 mg/dL, plaquetas, coagulación (solo esperar antes de rtPA si toma anticoagulantes) y ritmo ECG.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AHA_ASA_AIS_2019",
          "turnaround_hours": 0.2,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "AHA_ASA_AIS_2019"
          ],
          "feeds_pascal_rx_labs": [
            "platelets_k",
            "gfr_ml_min",
            "qtc_ms"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "aha_ais_thrombolysis_readiness_criteria",
          "name": "Criterios de Seguridad Diagnóstica y Elegibilidad de Reperfusión (AHA/ASA 2019)",
          "source_guideline_ref": "AHA_ASA_AIS_2019",
          "criteria_type": "categorical_rules",
          "summary": "Asegura exclusión obligatoria de hemorragia intracerebral en TC y de hipoglucemia imitadora antes de confirmar ACV isquémico y activar trombólisis IV.",
          "items": [
            {
              "id": "noncontrast_ct_no_hemorrhage",
              "label": "TC craneal sin contraste (o RM) EXCLUYE hemorragia intracerebral aguda",
              "group": "mandatory_safety",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "ct_head_noncontrast_stroke",
                      "values": [
                        "normal_early_or_hypodense_no_bleed",
                        "hyperdense_mca_or_early_ischemia",
                        "positive"
                      ]
                    },
                    {
                      "op": "test_state",
                      "id": "brain_mri_dwi_ischemia",
                      "values": [
                        "positive"
                      ]
                    }
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "ct_head_noncontrast_stroke",
                  "values": [
                    "intracerebral_hemorrhage_detected",
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "capillary_glucose_hypoglycemia_excluded",
              "label": "Glucemia capilar >=70 mg/dL (hipoglucemia imitadora descartada)",
              "group": "mandatory_safety",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "vital",
                  "field": "capillary_glucose_mg_dl",
                  "compare": ">=",
                  "value": 70
                },
                "false_when": {
                  "op": "vital",
                  "field": "capillary_glucose_mg_dl",
                  "compare": "<",
                  "value": 70
                }
              }
            },
            {
              "id": "within_4_5h_and_no_doac_48h",
              "label": "Ventana <=4.5 h desde última vez visto normal, PA <185/110 y sin DOAC <48 h",
              "group": "reperfusion_window",
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "known_onset_or_last_known_well_lt_4_5h",
                  "state": "present"
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "AIS_REPERFUSION_CANDIDATE",
              "label": "ACV Isquémico confirmado elegible para evaluación de trombólisis IV / trombectomía",
              "required_item_ids": [
                "noncontrast_ct_no_hemorrhage",
                "capillary_glucose_hypoglycemia_excluded",
                "within_4_5h_and_no_doac_48h"
              ],
              "clinical_action": "Administrar alteplasa IV (0.9 mg/kg) tras verificar ausencia de contraindicaciones y completar angio-TC para trombectomía mecánica si oclusión de gran vaso."
            },
            {
              "classification": "AIS_CONFIRMED_NON_THROMBOLYSIS",
              "label": "ACV Isquémico confirmado (fuera de ventana IV o no trombolizable)",
              "required_item_ids": [
                "noncontrast_ct_no_hemorrhage",
                "capillary_glucose_hypoglycemia_excluded"
              ],
              "clinical_action": "Evaluar ventana extendida de trombectomía mecánica (<=24 h por angio-TC/perfusión), iniciar aspirina precoz y estatina de alta intensidad."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Infarto cerebral extenso con secuelas motoras/afásicas permanentes, edema cerebral maligno en días 2–5 y mortalidad de 15–25% a 30 días.",
        "expected_course_treated": "La trombólisis IV precoz y la trombectomía mecánica en oclusión de gran vaso multiplican la probabilidad de independencia funcional (mRS 0–2 a 90 días).",
        "response_milestones": [
          {
            "timeframe": "0–24 horas",
            "expected_markers": "Estabilidad neurológica o descenso del NIHSS >=4 puntos; TC control a 24 h sin transformación hemorrágica antes de iniciar antiagregantes.",
            "action_if_no_response": "Si deterioro agudo durante/tras rtPA, suspender infusión de inmediato, TC craneal urgente y activar protocolo de reversión de hemorragia post-trombólisis."
          },
          {
            "timeframe": "2–7 días",
            "expected_markers": "Estudio etiológico completo (Holter/ECG, ecocardiograma, Doppler vasos de cuello), prevención de disfagia/neumonía aspirativa y rehabilitación precoz.",
            "action_if_no_response": "Vigilar edema cerebral maligno en infarto extenso de ACM (evaluar craniectomía descompresiva <=48 h)."
          }
        ],
        "stages_or_phenotypes": [
          "ACV isquémico hiperagudo elegible para trombólisis IV (<=4.5 h)",
          "Oclusión de gran vaso elegible para trombectomía mecánica (<=24 h)",
          "ACV isquémico cardioembólico (FA) vs aterotrombótico / lacunar"
        ],
        "complications": [
          {
            "name": "Transformación hemorrágica sintomática",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Empeoramiento súbito del NIHSS >=4 puntos, cefalea intensa, vómitos o hipertensión aguda tras reperfusión."
          },
          {
            "name": "Edema cerebral maligno y neumonía aspirativa por disfagia",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Deterioro del sensorio en días 2–5; obligatoriedad de tamizaje formal de deglución antes de cualquier vía oral."
          }
        ],
        "prognosis": "Determinada por el puntaje NIHSS basal, rapidez de reperfusión, edad y volumen de infarto; la unidad de ACV reduce mortalidad y discapacidad ~20%.",
        "escalation_or_hospitalization_criteria": [
          "Todo ACV agudo requiere ingreso a Unidad de ACV o UCI neurocrítica",
          "Post-trombólisis IV, trombectomía, NIHSS alto o deterioro de conciencia → monitoreo intensivo horario 24 h"
        ],
        "follow_up_and_monitoring": "Control neurológico y PA cada 15 min × 2 h post-rtPA, tamizaje de disfagia antes de medicamentos orales, profilaxis TVP mecánica (compresión neumática) y prevención secundaria intensiva (LDL <55–70 mg/dL, control PA, anticoagulación en FA)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "ais_hyperacute_reperfusion",
          "scenario_label": "ACV Isquémico Agudo — Reperfusión Hiperaguda y Prevención Secundaria (AHA/ASA 2019)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con ACV isquémico confirmado tras exclusión obligatoria de hemorragia en TC",
          "default_horizon_days": 90,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "ais_1L_iv_thrombolysis_alteplase",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Hiperaguda (<=4.5 h sin contraindicaciones): Alteplasa (rtPA) IV",
              "selection_criteria": "Déficit incapacitante <=4.5 h desde última vez visto normal, TC sin hemorragia, PA <185/110 mmHg y SIN uso de DOAC en las últimas 48 h.",
              "non_pharmacological_measures": [
                "Trombectomía mecánica urgente si angio-TC demuestra oclusión de gran vaso (no esperar respuesta a rtPA para activar hemodinamia)",
                "Mantener PA <180/105 mmHg durante 24 h post-rtPA; NO administrar antiagregantes ni heparina durante 24 h hasta TC control",
                "Prueba de deglución obligatoria antes de administrar cualquier fármaco o líquido por vía oral"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ASA_AIS_2019",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "Alteplasa IV 0.9 mg/kg (máx 90 mg) recomendada en pacientes seleccionados <=3–4.5 h tras excluir hemorragia en TC."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Alteplasa (rtPA)",
                  "inn_en": "alteplase",
                  "drug_class": "Trombolítico fibrinolítico IV",
                  "rxcui": "8410",
                  "atc": [
                    "B01AD02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "10% de la dosis total (0.09 mg/kg) en bolo IV en 1 minuto",
                    "maintenance_dose": "90% restante (0.81 mg/kg) en infusión IV continua durante 60 minutos (dosis total 0.9 mg/kg, máximo 90 mg)",
                    "route": "iv",
                    "frequency_label": "Infusión única de 60 minutos",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "90 mg dosis total máxima",
                    "duration": {
                      "min_days": 1,
                      "max_days": 1,
                      "label": "Dosis única hiperaguda"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Evaluar coagulopatía/RIN (>1.7 contraindica).",
                      "elderly_frail": "Beneficio mantenido en >80 años dentro de ventana <=3–4.5 h.",
                      "pregnancy_lactation": "Considerar en ACV incapacitante moderado-grave cuando beneficio supera riesgo."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "NIHSS y PA cada 15 min × 2 h, cada 30 min × 6 h",
                      "TC craneal control a 24 h",
                      "Revisión estricta de DOACs <48 h en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 63.0,
                      "dose_mg_per_kg_day": 0.9,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_ischemic_stroke_iv_thrombolysis",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.1
                    },
                    "interaction_watch_notes": "Protegida automáticamente por Matriz Tier-2 ATC (B01AD -> THROMBOLYTIC) frente a DOACs (<48 h)."
                  }
                }
              ]
            },
            {
              "line_id": "ais_1L_antiplatelet_high_intensity_statin",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "Prevención Secundaria Precoz (No trombolizable o >24 h post-rtPA): Aspirina + Atorvastatina 80 mg/d",
              "selection_criteria": "Iniciar aspirina 160–325 mg en 24–48 h si no recibió trombólisis (o >24 h post-rtPA tras TC libre de sangrado) junto con estatina de alta intensidad.",
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ASA_AIS_2019",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "Aspirina precoz reduce recurrencia temprana; atorvastatina 80 mg/d reduce ACV recurrente (ensayo SPARCL)."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Atorvastatina",
                  "inn_en": "atorvastatin",
                  "drug_class": "Estatina de alta intensidad",
                  "rxcui": "83367",
                  "atc": [
                    "C10AA05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "80 mg VO cada 24 h (40 mg si intolerancia o adulto frágil)",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Indefinido (meta LDL <70 mg/dL)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Contraindicada en hepatopatía activa.",
                      "elderly_frail": "Valorar 40 mg/d.",
                      "pregnancy_lactation": "Contraindicada."
                    },
                    "tdm_target": "LDL <70 mg/dL",
                    "monitoring_parameters": [
                      "Perfil lipídico",
                      "Transaminasas",
                      "Interacciones CYP3A4 en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "atorvastatin",
                    "medication_order_template": {
                      "daily_dose_mg": 80.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "ischemic_stroke_secondary_prevention",
                      "indication_criticality": 85,
                      "relapse_daily_hazard": 0.015
                    }
                  }
                },
                {
                  "drug_name_es": "Ácido acetilsalicílico (Aspirina)",
                  "inn_en": "aspirin",
                  "drug_class": "Antiagregante plaquetario",
                  "rxcui": "1191",
                  "atc": [
                    "B01AC06"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "160–325 mg VO (o sonda enteral si disfagia) dentro de 24–48 h (diferir 24 h si recibió rtPA)",
                    "maintenance_dose": "100 mg VO cada 24 h",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico (salvo transición a anticoagulación por FA)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Precaución si sangrado variceal.",
                      "elderly_frail": "Valorar gastroprotección si alto riesgo GI.",
                      "pregnancy_lactation": "Dosis bajas compatibles."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Sangrado digestivo",
                      "Evaluar deglución antes de VO"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 100.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "ischemic_stroke_early_antiplatelet",
                      "indication_criticality": 92,
                      "relapse_daily_hazard": 0.025
                    }
                  }
                }
              ]
            },
            {
              "line_id": "ais_maint_cardioembolic_apixaban",
              "line_kind": "maintenance",
              "line_rank": 3,
              "line_label": "Prevención Secundaria Cardioembólica (FA): Apixabán VO (inicio diferido 4–14 días post-ACV)",
              "selection_criteria": "ACV isquémico atribuido a fibrilación auricular no valvular una vez descartada transformación hemorrágica (regla 4–14 días según tamaño de infarto).",
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ASA_AIS_2019",
                  "recommendation_class": "Class IIa",
                  "evidence_level": "Level B",
                  "section_or_note": "Iniciar anticoagulación oral entre los días 4 y 14 (o antes en infarto menor) en ACV con fibrilación auricular."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Apixabán",
                  "inn_en": "apixaban",
                  "drug_class": "DOAC inhibidor del Factor Xa",
                  "rxcui": "1364430",
                  "atc": [
                    "B01AF02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "5 mg VO cada 12 h (2.5 mg c/12 h si >=2 criterios: edad >=80 a, peso <=60 kg, creatinina >=1.5 mg/dL)",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Indefinido en fibrilación auricular"
                    },
                    "adjustments": {
                      "renal": "Ajustar según criterios ABC; evitar si ClCr <15 mL/min.",
                      "hepatic": "Evitar en Child-Pugh C.",
                      "elderly_frail": "Aplicar regla de reducción 2.5 mg c/12 h si cumple >=2 criterios.",
                      "pregnancy_lactation": "Contraindicado."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Función renal",
                      "Hemoglobina",
                      "Interacciones CYP3A4/P-gp en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "apixaban",
                    "medication_order_template": {
                      "daily_dose_mg": 10.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "cardioembolic_stroke_af_prevention",
                      "indication_criticality": 92,
                      "relapse_daily_hazard": 0.02
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_AIS_THROMBOLYSIS_ON_DOAC",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "apixaban"
          ],
          "trigger_atc_prefixes": [
            "B01AF"
          ],
          "trigger_rx_tags": [
            "DOAC"
          ],
          "message": "CONTRAINDICACIÓN AHA/ASA: Toma reciente de DOAC (<48 h) contraindica trombólisis IV (alteplasa/tenecteplasa) por altísimo riesgo de hemorragia intracerebral, salvo anti-Xa normal o reversión específica. Evaluar trombectomía mecánica directa.",
          "guideline_ref": "AHA_ASA_AIS_2019"
        },
        {
          "id": "DXGR_AIS_NSAIDS_STROKE_BLEED",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "Evitar AINEs en ACV isquémico: elevan la presión arterial, aumentan riesgo trombótico y hemorrágico y bloquean la antiagregación de la aspirina (ibuprofeno).",
          "guideline_ref": "AHA_ASA_AIS_2019"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "AHA_ASA_AIS_2019"
        },
        {
          "type": "PMID",
          "id": "15900010",
          "note": "Goldstein & Simel JAMA RCE 2005 (Semiología focal de ACV)"
        },
        {
          "type": "PMID",
          "id": "15494582",
          "note": "Kidwell et al. JAMA 2004 (TC vs RM en ACV agudo)"
        },
        {
          "type": "ICD11",
          "id": "8B11"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "c12baa9a65541014",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "bipolar_disorder": {
      "id": "bipolar_disorder",
      "name_es": "Trastorno Bipolar (Tipo I y Tipo II)",
      "name_en": "Bipolar Disorder (Type I and Type II)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "6A60",
          "title_es": "Trastorno bipolar tipo I (y 6A61 tipo II)",
          "title_en": "Bipolar type I disorder (and 6A61 type II)",
          "chapter_code": "06",
          "chapter_name_es": "Trastornos mentales, del comportamiento y del neurodesarrollo",
          "foundation_uri": "http://id.who.int/icd/entity/1463506910"
        },
        "cross_maps": {
          "icd10": [
            "F31.9",
            "F31.1",
            "F31.3",
            "F31.81"
          ],
          "snomed_ct": [
            "13746004"
          ],
          "mondo": [
            "MONDO:0004985"
          ],
          "orpha": [],
          "mesh": [
            "D001714"
          ],
          "dsm5_tr": [
            "296.4x",
            "296.5x",
            "296.89"
          ]
        },
        "synonyms_es": [
          "Trastorno afectivo bipolar",
          "TAB",
          "Depresión bipolar",
          "Manía aguda"
        ],
        "synonyms_en": [
          "Bipolar disorder",
          "Bipolar affective disorder",
          "Acute mania",
          "Bipolar depression"
        ],
        "specialties": [
          "Psiquiatría",
          "Medicina Familiar",
          "Medicina Interna",
          "Emergentología"
        ],
        "organ_systems": [
          "Sistema Nervioso Central",
          "Salud Mental"
        ],
        "etiology_category": "psychiatric_behavioral",
        "temporal_pattern": "relapsing_remitting",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Trastorno afectivo crónico y episódico definido por la ocurrencia actual o histórica de al menos un episodio de manía (>=7 días o cualquier duración si requiere internación o presenta psicosis — Bipolar I) o hipomanía (>=4 días con episodios depresivos mayores — Bipolar II). El diagnóstico diferencial con el Trastorno Depresivo Mayor unipolar es crítico porque los pacientes bipolares pasan ~70–80% del tiempo sintomático en fase depresiva y prescribir antidepresivos en monoterapia (especialmente IRSN) puede desencadenar viraje maníaco, ciclado rápido o agitación suicida. Las guías CANMAT/ISBD posicionan como 1.ª línea a Quetiapina, Litio (único con efecto antisuicida demostrado) y Divalproato/Valproato (en manía/mixtos, evitando mujeres en edad fértil).",
        "fisiopatologia_esencial": "Alta heredabilidad poligénica (~70–80%) con desregulación de circuitos fronto-límbicos de recompensa y emoción, alteración de ritmos circadianos/sueño, disfunción mitocondrial/señalización intracelular (GSK-3beta/inositol modulados por Litio) y vulnerabilidad a estrés y deprivación de sueño.",
        "epidemiologia_clave": "Prevalencia vital del espectro bipolar ~1–2.4% (inicio habitual entre los 15 y 25 años). Presenta una de las tasas más altas de suicidio entre los trastornos psiquiátricos (hasta 15–20× la población general) y un retraso diagnóstico promedio de 6–10 años por confusión inicial con TDM unipolar.",
        "factores_de_riesgo": [
          "Antecedente familiar de primer grado de trastorno bipolar o suicidio",
          "Inicio temprano de episodio depresivo (<25 años), episodios depresivos atípicos/psicóticos o postparto",
          "Deprivación severa de sueño, abuso de estimulantes/alcohol o exposición a corticoides sistémicos",
          "Antecedente de agitación, insomnio extremo o viraje afectivo tras iniciar antidepresivos ISRS/IRSN"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward"
        ],
        "perlas_clinicas": [
          "REGLA DE ORO EN DEPRESIÓN: investigar SIEMPRE antecedentes vitales de euforia/irritabilidad con menor necesidad de sueño (MDQ + informante familiar) ANTES de prescribir cualquier antidepresivo.",
          "CANMAT/ISBD: la MONOTERAPIA con antidepresivos (especialmente IRSN como venlafaxina o tricíclicos) está CONTRAINDICADA en Trastorno Bipolar I por riesgo de viraje maníaco y ciclado rápido.",
          "Quetiapina VO (300 mg/día en depresión bipolar; 400–800 mg/día en manía) y Litio son pilares de 1.ª línea Nivel 1 con cobertura bidireccional; el Litio exige vigilar estrictamente interacciones renales (AINEs y diuréticos de asa/tiazidas disparan la litemia).",
          "NUNCA prescribir Ácido Valproico en mujeres con potencial reproductivo sin anticoncepción altamente efectiva (teratogenicidad y neurodesarrollo) ni co-administrar con carbapenémicos (meropenem desploma niveles 60–90%)."
        ],
        "trampas_diagnosticas": [
          "Diagnosticar TDM unipolar ante un episodio depresivo sin preguntar por hipomanías previas (el paciente rara vez consulta durante la hipomanía porque se siente 'productivo').",
          "Omitir causas orgánicas o tóxicas de manía secundaria: hipertiroidismo (TSH), corticoides en dosis altas, estimulantes (cocaína/anfetaminas) o lesiones frontales.",
          "Iniciar AINEs (ibuprofeno) o Furosemida en un paciente estabilizado con Litio sin ajustar dosis ni medir litemia -> intoxicación lítica grave."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "major_depressive_disorder",
            "icd11_code": "6A70",
            "name_es": "Trastorno Depresivo Mayor (unipolar)",
            "distinguishing_clue": "Diagnóstico mutuamente excluyente: el TDM exige ausencia total de episodios vitales de manía o hipomanía."
          },
          {
            "disease_id": null,
            "icd11_code": "6A20",
            "name_es": "Esquizofrenia / Trastorno esquizoafectivo",
            "distinguishing_clue": "Psicosis persistente (>=2 semanas) en ausencia total de síntomas afectivos mayores."
          },
          {
            "disease_id": null,
            "icd11_code": "6C45",
            "name_es": "Manía inducida por sustancias o causa médica (corticoides, cocaína, hipertiroidismo)",
            "distinguishing_clue": "Relación temporal directa con tóxico, fármaco o tirotoxicosis (TSH suprimida); se resuelve al retirar la causa."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "prior_or_current_mania_hypomania",
          "name": "Episodio actual o previo de manía (>=7 días o internación/psicosis) o hipomanía (>=4 días) con ánimo expansivo/irritable y energía anormalmente elevada",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0100754",
          "snomed_ct": "231494001",
          "lr_pos": {
            "low": 8.0,
            "high": 18.0
          },
          "lr_neg": {
            "low": 0.06,
            "high": 0.16
          },
          "independence_group": "mania_elevation_core",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "DSM5_TR_2022",
          "clinical_pearl": "Criterio cardinal diferenciador frente al TDM unipolar; siempre corroborar con familiar/informante colateral."
        },
        {
          "id": "decreased_need_for_sleep_grandiosity",
          "name": "Disminución marcada de la necesidad de sueño (descansado con 2–3 h) y/o autoestima exagerada / grandiosidad",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0031354",
          "snomed_ct": "247755007",
          "lr_pos": {
            "low": 4.5,
            "high": 9.0
          },
          "lr_neg": {
            "low": 0.32,
            "high": 0.52
          },
          "independence_group": "mania_elevation_core",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018",
          "clinical_pearl": "A diferencia del insomnio depresivo (fatiga diurna), el paciente maníaco duerme 2–3 h y se siente pletórico de energía."
        },
        {
          "id": "pressured_speech_racing_thoughts_impulsivity",
          "name": "Verborrea (habla apresurada), fuga de ideas o conductas impulsivas de alto riesgo (gastos, desinhibición)",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0100710",
          "snomed_ct": "59923000",
          "lr_pos": {
            "low": 3.8,
            "high": 7.5
          },
          "lr_neg": {
            "low": 0.38,
            "high": 0.58
          },
          "independence_group": "mania_psychomotor_activation",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "depressed_mood_2w",
          "name": "Ánimo deprimido persistente (>=2 semanas) — fase depresiva bipolar",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0000716",
          "snomed_ct": "366979004",
          "lr_pos": {
            "low": 1.5,
            "high": 2.3
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.78
          },
          "independence_group": "bipolar_depressive_phase",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018",
          "clinical_pearl": "Síntoma compartido con TDM unipolar: obliga a tamizar historia bipolar (MDQ/entrevista) antes de indicar ISRS/IRSN."
        },
        {
          "id": "suicidal_ideation_or_plan",
          "name": "Ideación suicida recurrente, plan estructurado o conducta autolesiva",
          "kind": "symptom",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0031589",
          "snomed_ct": "6471006",
          "lr_pos": {
            "low": 3.2,
            "high": 6.5
          },
          "lr_neg": {
            "low": 0.6,
            "high": 0.85
          },
          "independence_group": "safety_crisis",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018",
          "clinical_pearl": "El trastorno bipolar (especialmente estados mixtos y fase depresiva) tiene riesgo suicida muy elevado; activar protocolo STAT de seguridad."
        },
        {
          "id": "psychotic_features_or_catatonia",
          "name": "Síntomas psicóticos (delirios megalomaníacos/persecutorios) o agitación psicomotriz severa",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0000709",
          "snomed_ct": "69322001",
          "lr_pos": {
            "low": 3.0,
            "high": 6.8
          },
          "lr_neg": {
            "low": 0.78,
            "high": 0.92
          },
          "independence_group": "severity_psychosis",
          "axis_correlation_tier": "independent",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018",
          "clinical_pearl": "La presencia de psicosis durante un episodio expansivo define automáticamente Manía (Trastorno Bipolar tipo I) e indica evaluación urgente."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.06,
        "treat_threshold": 0.68,
        "is_time_critical_empiric": false,
        "rationale": "Salvo crisis suicida o manía psicótica/agitación grave (que requiere contención urgente), el diagnóstico definitivo exige entrevista estructurada que documente manía/hipomanía vital y excluya causa médica/sustancia."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.04,
          "high": 0.1
        },
        "emergency": {
          "low": 0.08,
          "high": 0.18
        },
        "ward": {
          "low": 0.06,
          "high": 0.15
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 22.0,
          "emergency": 26.0,
          "ward": 24.0
        },
        "fn_catastrophic_k": 55.0,
        "fp_catastrophic_k": 42.0,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.0,
          "emergency": 0.01,
          "ward": 0.002
        },
        "acute_instability_delay_rate_per_hour": 0.08,
        "acute_instability_red_flag_ids": [
          "suicidal_ideation_or_plan",
          "psychotic_features_or_catatonia"
        ],
        "l_anchor_full_clu": 6.0,
        "l_anchor_emp_clu": 0.5,
        "default_tx_harm_full_clu": 3.5,
        "default_tx_harm_emp_clu": 0.3,
        "gamma_stop": 1.0
      },
      "definitional_gate": {
        "criteria_id": "dsm5_tr_bipolar_criteria",
        "required_item_ids": [
          "lifetime_mania_or_hypomania_criterion",
          "no_substance_or_medical_cause"
        ],
        "blocking_message_es": "Requiere confirmar episodio actual o previo de manía (>=7 días / internación / psicosis) o hipomanía (>=4 días) y excluir causa orgánica/sustancias (cocaína, corticoides, hipertiroidismo) antes de confirmar Trastorno Bipolar."
      },
      "mandatory_stat_actions": [
        {
          "id": "bipolar_crisis_safety_protocol",
          "name": "Protocolo STAT de seguridad psiquiátrica (riesgo suicida, agitación maníaca grave o psicosis)",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "suicidal_ideation_or_plan",
            "psychotic_features_or_catatonia"
          ],
          "reason_es": "Garantizar entorno seguro sin medios letales, evaluación psiquiátrica urgente y contención ante riesgo suicida o desorganización conductual grave.",
          "turnaround_hours": 0.05,
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "bipolar_baseline_tsh_renal_metabolic_ecg",
          "name": "Panel basal orgánico y de seguridad farmacológica: TSH, tóxicos urinarios si sospecha, TFG, Na+/K+, hepatograma, plaquetas, test de embarazo y ECG (QTc)",
          "category": "rx_safety_baseline",
          "reason_es": "Excluye hipertiroidismo/tóxicos y establece TFG/TSH basales para Litio, hepatograma/plaquetas/embarazo para Valproato y QTc/perfil metabólico para Quetiapina.",
          "turnaround_hours": 6.0,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "sodium_meq_l",
            "potassium_meq_l",
            "qtc_ms",
            "platelets_k"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "mdq_bipolar_screen",
          "name": "Cuestionario MDQ (Mood Disorder Questionnaire — tamizaje de espectro bipolar)",
          "category": "functional",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Tamizar antecedentes de hipomanía/manía en pacientes que consultan por depresión o inestabilidad afectiva antes de decidir psicofármacos.",
          "expected_findings": "Positivo si >=7 de 13 síntomas maníacos, ocurridos simultáneamente y causando deterioro moderado o grave.",
          "sensitivity": {
            "low": 0.65,
            "high": 0.8
          },
          "specificity": {
            "low": 0.85,
            "high": 0.93
          },
          "lr_pos": {
            "low": 4.5,
            "high": 9.5
          },
          "lr_neg": {
            "low": 0.22,
            "high": 0.42
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "positive_ge_7_concurrent_impairment",
          "default_negative_stratum": "negative_lt_7",
          "strata": [
            {
              "stratum_id": "negative_lt_7",
              "label": "MDQ Negativo (<7 ítems o sin concurrencia)",
              "numeric_min": 0.0,
              "numeric_max": 7.0,
              "sslr": {
                "low": 0.22,
                "high": 0.44
              },
              "p_given_disease": 0.24,
              "p_given_no_disease": 0.76
            },
            {
              "stratum_id": "borderline_symptoms_only",
              "label": "MDQ Limítrofe (>=7 ítems sin deterioro claro o subumbral)",
              "numeric_min": 7.0,
              "numeric_max": 10.0,
              "sslr": {
                "low": 0.7,
                "high": 1.4
              },
              "p_given_disease": 0.14,
              "p_given_no_disease": 0.14
            },
            {
              "stratum_id": "positive_ge_7_concurrent_impairment",
              "label": "MDQ Positivo (>=7 ítems concurrentes + deterioro moderado/grave)",
              "numeric_min": 10.0,
              "numeric_max": 13.0,
              "sslr": {
                "low": 4.5,
                "high": 9.0
              },
              "p_given_disease": 0.62,
              "p_given_no_disease": 0.1
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Hirschfeld_MDQ_AJP_2000",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.02,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "bipolar_screening",
          "axis_correlation_tier": "same_organ_system",
          "limitations_and_pitfalls": "Su sensibilidad es menor en Bipolar II; un MDQ positivo exige siempre confirmación mediante entrevista clínica estructurada (no diagnostica por sí solo).",
          "guideline_refs": [
            "CANMAT_ISBD_BIPOLAR_2018"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "structured_bipolar_dsm_interview",
          "name": "Entrevista clínica semiestructurada (criterios DSM-5-TR / CIE-11 + informante colateral para historia de manía/hipomanía)",
          "category": "bedside_physical",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar presencia actual o histórica de episodio maníaco (>=7 d) o hipomaníaco (>=4 d) y excluir causa médica/sustancia y TDM unipolar.",
          "expected_findings": "Documentación estructurada de cambio episódico inequívoco de energía/ánimo con >=3 síntomas DIGFAST (>=4 si ánimo solo irritable) sin explicación tóxica/orgánica.",
          "sensitivity": {
            "low": 0.86,
            "high": 0.94
          },
          "specificity": {
            "low": 0.88,
            "high": 0.96
          },
          "lr_pos": {
            "low": 7.5,
            "high": 18.0
          },
          "lr_neg": {
            "low": 0.06,
            "high": 0.16
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "subsumes_ids": [
            "mdq_bipolar_screen"
          ],
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "DSM5_TR_2022",
          "turnaround_hours": 0.75,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "diagnostic_interview",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "La falta de conciencia de enfermedad (anosognosia) en manía hace indispensable la historia colateral familiar.",
          "guideline_refs": [
            "DSM5_TR_2022",
            "CANMAT_ISBD_BIPOLAR_2018"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "bipolar_baseline_tsh_renal_metabolic_ecg",
          "name": "Laboratorio basal orgánico y de seguridad farmacológica (TSH, TFG, Na+/K+, hepatograma, plaquetas, embarazo, glucemia/lípidos y ECG QTc)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Descartar hipertiroidismo y establecer parámetros de seguridad basales para Litio (TFG/TSH/Ca2+), Valproato (hígado/plaquetas/embarazo) y Quetiapina (QTc/metabólico).",
          "expected_findings": "TSH normal, prueba de embarazo negativa en mujeres en edad fértil antes de Valproato, TFG/Na+ adecuados antes de Litio, QTc basal.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_ISBD_BIPOLAR_2018",
          "turnaround_hours": 6.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "organic_ruleout_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Repetir litemia a los 5 días de cada ajuste (12 h post-dosis) y TSH/TFG cada 6 meses.",
          "guideline_refs": [
            "CANMAT_ISBD_BIPOLAR_2018"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "sodium_meq_l",
            "potassium_meq_l",
            "qtc_ms",
            "platelets_k"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "dsm5_tr_bipolar_criteria",
          "name": "Criterios DSM-5-TR / CIE-11 para Trastorno Bipolar (Tipo I / Tipo II)",
          "source_guideline_ref": "DSM5_TR_2022",
          "criteria_type": "categorical_rules",
          "summary": "Requiere episodio actual o histórico de manía (>=7 días, o cualquier duración con internación/psicosis) o hipomanía (>=4 días + episodio depresivo mayor), con >=3 síntomas característicos (DIGFAST) y exclusión de causa médica o por sustancias.",
          "items": [
            {
              "id": "lifetime_mania_or_hypomania_criterion",
              "label": "Episodio actual o previo confirmado de manía (>=7 días / internación / psicosis) o hipomanía (>=4 días)",
              "group": "core_bipolar",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "prior_or_current_mania_hypomania",
                      "state": "present"
                    },
                    {
                      "op": "test_state",
                      "id": "structured_bipolar_dsm_interview",
                      "values": [
                        "positive"
                      ]
                    }
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "structured_bipolar_dsm_interview",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "no_substance_or_medical_cause",
              "label": "Excluida manía secundaria a sustancias (estimulantes/corticoides) o enfermedad médica (hipertiroidismo)",
              "group": "exclusion",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "structured_bipolar_dsm_interview",
                  "values": [
                    "positive"
                  ]
                }
              }
            },
            {
              "id": "digfast_sleep_grandiosity",
              "label": "Disminución de la necesidad de sueño y/o grandiosidad",
              "group": "digfast",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "decreased_need_for_sleep_grandiosity",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "decreased_need_for_sleep_grandiosity",
                  "state": "absent"
                }
              }
            },
            {
              "id": "digfast_speech_impulsivity",
              "label": "Verborrea, fuga de ideas o conductas impulsivas de alto riesgo",
              "group": "digfast",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "pressured_speech_racing_thoughts_impulsivity",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "pressured_speech_racing_thoughts_impulsivity",
                  "state": "absent"
                }
              }
            },
            {
              "id": "bipolar_depressive_episode_history",
              "label": "Episodio depresivo mayor concomitante o previo (obligatorio en Bipolar II)",
              "group": "depressive_component",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "depressed_mood_2w",
                  "state": "present"
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "BIPOLAR_CONFIRMED",
              "label": "Trastorno Bipolar CONFIRMADO (DSM-5-TR / CIE-11)",
              "required_item_ids": [
                "lifetime_mania_or_hypomania_criterion",
                "no_substance_or_medical_cause"
              ],
              "clinical_action": "Suspender monoterapia antidepresiva si existiera; iniciar estabilizador del ánimo de 1.ª línea (Quetiapina, Litio o Valproato según fase/sexo/interacciones) y psicoeducación de ritmos circadianos."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Curso crónico recurrente con episodios afectivos progresivamente más frecuentes (fenómeno de kindling), deterioro funcional y cognitivo, abuso comórbido de sustancias, morbimortalidad cardiovascular temprana y riesgo elevado de suicidio (~10–15% sin estabilizador).",
        "expected_course_treated": "En manía aguda la mejoría inicia en 1–2 semanas con Quetiapina, Litio o Valproato; en depresión bipolar la respuesta aparece en 2–6 semanas con Quetiapina o Litio. El mantenimiento prolongado con estabilizadores reduce drásticamente las recaídas y el riesgo suicida.",
        "response_milestones": [
          {
            "timeframe": "Semana 1–2",
            "expected_markers": "Normalización del ciclo sueño-vigilia, reducción de agitación/verborrea y control de seguridad suicida; litemia a los 5 días tras iniciar Litio.",
            "action_if_no_response": "Optimizar dosis según niveles séricos (Litio 0.8–1.2 mEq/L en manía aguda; Valproato 75–100 mcg/mL) o combinar estabilizador + antipsicótico atípico."
          },
          {
            "timeframe": "Semanas 4–8",
            "expected_markers": "Remisión del episodio agudo (maníaco o depresivo) y tolerabilidad metabólica/neurológica adecuada.",
            "action_if_no_response": "Reevaluar adherencia, consumo oculto de sustancias/corticoides y rotar o combinar opciones CANMAT de 1.ª/2.ª línea."
          }
        ],
        "stages_or_phenotypes": [
          "Trastorno Bipolar tipo I: >=1 episodio maníaco completo (con o sin depresión previa)",
          "Trastorno Bipolar tipo II: >=1 episodio hipomaníaco + >=1 episodio depresivo mayor (sin manía previa)",
          "Episodios con características mixtas (síntomas depresivos + activación/irritabilidad — altísimo riesgo suicida)",
          "Ciclado rápido (>=4 episodios afectivos distintos en 12 meses)"
        ],
        "complications": [
          {
            "name": "Conducta suicida / suicidio consumado (máximo en fase depresiva y estados mixtos)",
            "timing": "any",
            "severity": "life_threatening",
            "clinical_clue": "Desesperanza, insomnio severo, agitación mixta o intento previo (el Litio reduce significativamente este riesgo)."
          },
          {
            "name": "Viraje maníaco o ciclado rápido iatrogénico por antidepresivo en monoterapia",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Insomnio súbito, agitación, verborrea o irritabilidad extrema a días/semanas de iniciar ISRS o IRSN (venlafaxina)."
          },
          {
            "name": "Intoxicación por Litio (precipitada por AINEs, diuréticos o deshidratación)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Temblor grueso, ataxia, disartria, confusión, vómitos y litemia >1.5–2.0 mEq/L."
          },
          {
            "name": "Desplome de Valproato por Carbapenémico (Meropenem)",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Caída 60–90% de valproemia en <48 h con desestabilización afectiva aguda o crisis."
          }
        ],
        "prognosis": "Con diagnóstico oportuno, adherencia a estabilizador del ánimo, protección del sueño y psicoeducación familiar, la mayoría logra remisión sostenida y plena funcionalidad; el tratamiento de mantenimiento suele ser prolongado o indefinido.",
        "escalation_or_hospitalization_criteria": [
          "Ideación o plan suicida activo / intento reciente -> Internación psiquiátrica urgente",
          "Manía grave con psicosis, desorganización conductual, riesgo hacia terceros o agotamiento físico",
          "Intoxicación por Litio (litemia >1.5 mEq/L con clínica neurológica) -> Urgencias / Nefrología"
        ],
        "follow_up_and_monitoring": "Litemia a los 5 días de cada ajuste (12 h post-dosis) y luego cada 3–6 meses junto con TFG, TSH y calcio; perfil metabólico (peso, glucemia, lípidos) y ECG bajo Quetiapina; hepatograma y plaquetas bajo Valproato."
      },
      "treatment_schemes": [
        {
          "scenario_id": "bipolar_acute_and_maintenance",
          "scenario_label": "Trastorno Bipolar (Depresión Bipolar, Manía Aguda y Mantenimiento — CANMAT/ISBD)",
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "patient_population": "Adultos con Trastorno Bipolar tipo I o II",
          "default_horizon_days": 180,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "bipolar_1L_quetiapine_and_lithium",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Bidireccional (CANMAT Nivel 1): Quetiapina VO y/o Carbonato de Litio VO",
              "selection_criteria": "Quetiapina es 1.ª línea Nivel 1 tanto en depresión bipolar (I y II) como en manía aguda y mantenimiento; el Litio es el estabilizador de referencia en manía, mantenimiento y prevención del suicidio (monoterapia o combinación según severidad).",
              "non_pharmacological_measures": [
                "Psicoeducación estructurada (paciente y familia) sobre detección precoz de pródromos de manía/depresión",
                "Terapia de Ritmos Interpersonales y Sociales (IPSRT): regularidad estricta de sueño-vigilia",
                "Abstinencia de alcohol, estimulantes y suspensión de antidepresivos en monoterapia"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "CANMAT_ISBD_BIPOLAR_2018",
                  "recommendation_class": "First-Line",
                  "evidence_level": "Level 1",
                  "section_or_note": "Quetiapina (300 mg/d depresión; 400–800 mg/d manía) y Litio son primera línea con máxima evidencia en fase aguda y mantenimiento."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Quetiapina",
                  "inn_en": "quetiapine",
                  "drug_class": "Antipsicótico atípico / estabilizador del ánimo",
                  "rxcui": "51272",
                  "atc": [
                    "N05AH04"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "Titulación rápida: 50 mg día 1, 100 mg día 2, 200 mg día 3, 300 mg día 4 (noche)",
                    "maintenance_dose": "300 mg VO c/24 h nocturno en depresión bipolar; 400–800 mg/día en manía aguda",
                    "route": "oral",
                    "frequency_label": "Una vez al día por la noche (o c/12 h en dosis altas de manía)",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "800 mg/día",
                    "duration": {
                      "min_days": 180,
                      "max_days": null,
                      "label": "Fase aguda + mantenimiento prolongado según respuesta y perfil metabólico"
                    },
                    "titration_schedule": "Escalar progresivamente en 4 días hasta 300 mg/día vigilando sedación e hipotensión ortostática.",
                    "adjustments": {
                      "renal": "No requiere ajuste por TFG.",
                      "hepatic": "Iniciar 25 mg/día con escalado lento de 25–50 mg/día en insuficiencia hepática.",
                      "elderly_frail": "Iniciar 25 mg/día; vigilar caídas, ortostatismo y sedación excesiva.",
                      "pregnancy_lactation": "Una de las opciones con mayor experiencia clínica cuando se requiere antipsicótico en embarazo (vigilar diabetes gestacional)."
                    },
                    "administration_notes": "Evitar co-administración con inhibidores potentes de CYP3A4 (claritromicina, voriconazol) que multiplican su concentración 5–6×.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Peso/IMC",
                      "Glucemia y lípidos",
                      "ECG (QTc)",
                      "Sedación/ortostatismo"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "quetiapine",
                    "medication_order_template": {
                      "daily_dose_mg": 300.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "bipolar_disorder",
                      "indication_criticality": 78.0,
                      "relapse_daily_hazard": 0.006
                    },
                    "interaction_watch_notes": "Sustrato crítico CYP3A4 + QT_CONDITIONAL + SEDATIVE_FRID en PASCAL-Rx: vigilar con claritromicina, voriconazol y amiodarona."
                  }
                },
                {
                  "drug_name_es": "Carbonato de Litio",
                  "inn_en": "lithium carbonate",
                  "drug_class": "Estabilizador del ánimo (catión monovalente NTI)",
                  "rxcui": "6448",
                  "atc": [
                    "N05AN01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "600–1200 mg/día VO (dividido c/12 h o toma nocturna única de LP) guiado estrictamente por litemia",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas o nocturno único (liberación prolongada)",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "Según litemia terapéutica (rara vez >1800 mg/día)",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Mantenimiento prolongado/indefinido (retiro siempre muy gradual por alto riesgo de recaída)"
                    },
                    "titration_schedule": "Iniciar 300 mg c/12 h (o 300 mg/d en >65 a); medir litemia a los 5 días (12 h post-última dosis) y ajustar.",
                    "adjustments": {
                      "renal": "TFG 30–60: reducir dosis y estrechar litemias. Evitar si TFG <30 mL/min.",
                      "hepatic": "No requiere ajuste hepático (excreción 100% renal).",
                      "elderly_frail": "Objetivo de litemia más conservador (0.4–0.6 mEq/L) por neurotoxicidad precoz.",
                      "pregnancy_lactation": "Evaluación especializada (pequeño riesgo de anomalía de Ebstein en 1.er trimestre; evitar suspensión abrupta sin plan psiquiátrico)."
                    },
                    "administration_notes": "Mantener hidratación e ingesta constante de sodio. EVITAR AINEs (ibuprofeno) y vigilar diuréticos (furosemida/tiazidas) e IECA/ARA-II que disparan la litemia.",
                    "tdm_target": "Mantenimiento: 0.6–0.8 mEq/L; Manía aguda: 0.8–1.2 mEq/L (extracción a 12 h post-dosis).",
                    "monitoring_parameters": [
                      "Litemia (día 5 y c/3–6 meses)",
                      "TFG/creatinina",
                      "TSH y calcio sérico",
                      "Signos de neurotoxicidad"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 900.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "bipolar_mood_stabilizer",
                      "indication_criticality": 84.0,
                      "relapse_daily_hazard": 0.008
                    },
                    "interaction_watch_notes": "Protegido por matriz Tier-2 ATC (N05AN01): alertas activas GR_CLASS_LITHIUM_NSAID_TOXICITY con AINEs (ibuprofeno) y GR_CLASS_LITHIUM_LOOP_DIURETIC_TOXICITY con furosemida."
                  }
                }
              ]
            },
            {
              "line_id": "bipolar_1L_valproate_mania_mixed",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (Manía Aguda / Estados Mixtos — NO en potencial reproductivo): Ácido Valproico VO",
              "selection_criteria": "1.ª línea CANMAT Nivel 1 en manía aguda, estados mixtos y ciclado rápido; evitar en mujeres con potencial reproductivo (teratogenicidad grave) y confirmar ausencia de carbapenémicos.",
              "non_pharmacological_measures": [
                "Descartar embarazo antes del inicio y asegurar anticoncepción efectiva si aplica",
                "Psicoeducación y protección del sueño"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "CANMAT_ISBD_BIPOLAR_2018",
                  "recommendation_class": "First-Line",
                  "evidence_level": "Level 1",
                  "section_or_note": "Divalproato/Ácido valproico 1.ª línea en manía aguda y mantenimiento; eficaz en síntomas mixtos e irritables."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Ácido valproico (Divalproato sódico)",
                  "inn_en": "valproate",
                  "drug_class": "Anticonvulsivante / estabilizador del ánimo (NTI)",
                  "rxcui": "11118",
                  "atc": [
                    "N03AG01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "En manía aguda hospitalaria: carga oral 20–30 mg/kg/día (dividido) si buena tolerancia",
                    "maintenance_dose": "750–1500 mg/día VO (dividido c/12 h o LP c/24 h) según valproemia",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas (o cada 24 h en formulación LP)",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "60 mg/kg/día (guiado por valproemia y plaquetas)",
                    "duration": {
                      "min_days": 180,
                      "max_days": null,
                      "label": "Fase aguda + mantenimiento según tolerabilidad"
                    },
                    "titration_schedule": "Medir valproemia valle a los 3–5 días; objetivo terapéutico 50–100 mcg/mL (manía aguda 80–120 mcg/mL).",
                    "adjustments": {
                      "renal": "No requiere ajuste de dosis (unión a proteínas alterada en uremia: considerar fracción libre).",
                      "hepatic": "CONTRAINDICADO en hepatopatía significativa o trastornos del ciclo de la urea.",
                      "elderly_frail": "Iniciar dosis menores (250–500 mg/d) por sedación, temblor y fracción libre elevada si hipoalbuminemia.",
                      "pregnancy_lactation": "CONTRAINDICADO EN EMBARAZO (alto riesgo de defectos del tubo neural y déficit neurocognitivo)."
                    },
                    "administration_notes": "CONTRAINDICACIÓN CRÍTICA con Meropenem u otros carbapenémicos (desplome 60–90% de valproemia en <48 h).",
                    "tdm_target": "Valproemia valle: 50–100 mcg/mL (manía aguda 75–100 mcg/mL).",
                    "monitoring_parameters": [
                      "Valproemia valle",
                      "Hepatograma (AST/ALT)",
                      "Plaquetas",
                      "Amonio si confusión"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "valproate",
                    "medication_order_template": {
                      "daily_dose_mg": 1000.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "bipolar_acute_mania",
                      "indication_criticality": 80.0,
                      "relapse_daily_hazard": 0.008
                    },
                    "interaction_watch_notes": "Guardrail duro GR_CARBAPENEM_VALPROATE activo en PASCAL-Rx frente a Meropenem; NTI con monitoreo de fracción libre en hipoalbuminemia."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_BIPOLAR_ANTIDEPRESSANT_MONOTHERAPY_SWITCH",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "paroxetine",
            "venlafaxine"
          ],
          "trigger_atc_prefixes": [
            "N06AB",
            "N06AX16"
          ],
          "trigger_rx_tags": [
            "SSRI_OR_SNRI",
            "ANTIDEPRESSANT"
          ],
          "message": "CONTRAINDICADO (CANMAT/ISBD): La monoterapia con antidepresivos (especialmente IRSN como venlafaxina o ISRS sin estabilizador del ánimo) en Trastorno Bipolar conlleva alto riesgo de viraje maníaco, ciclado rápido y agitación suicida.",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "DXGR_BIPOLAR_LITHIUM_NSAID_TOXICITY",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "Riesgo grave de intoxicación por Litio: los AINEs reducen la excreción renal de litio elevando su concentración sérica 25–60% (ataxia, confusión, nefrotoxicidad). Preferir Paracetamol si el paciente recibe Litio.",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "DXGR_BIPOLAR_VALPROATE_CARBAPENEM",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "valproate"
          ],
          "trigger_drug_ids": [
            "meropenem"
          ],
          "trigger_atc_prefixes": [
            "J01DH"
          ],
          "trigger_rx_tags": [
            "CARBAPENEM"
          ],
          "message": "Contraindicación crítica (GR_CARBAPENEM_VALPROATE): Meropenem desploma niveles de Ácido Valproico 60–90% en <48 h con pérdida aguda de control maníaco.",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "id": "DXGR_BIPOLAR_QUETIAPINE_STRONG_3A4",
          "severity": "AVOID",
          "requires_proposed_drug_ids": [
            "quetiapine"
          ],
          "trigger_drug_ids": [
            "clarithromycin",
            "voriconazole",
            "posaconazole_susp"
          ],
          "trigger_atc_prefixes": [
            "J01FA09",
            "J02AC03",
            "J02AC04"
          ],
          "trigger_rx_tags": [
            "CYP3A4_STRONG_INH"
          ],
          "message": "Los inhibidores potentes de CYP3A4 (claritromicina, voriconazol, posaconazol) aumentan 5–6× la exposición de Quetiapina (sedación grave, hipotensión y QTc prolongado).",
          "guideline_ref": "CANMAT_ISBD_BIPOLAR_2018"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "CANMAT_ISBD_BIPOLAR_2018"
        },
        {
          "type": "GUIDELINE",
          "id": "DSM5_TR_2022"
        },
        {
          "type": "PMID",
          "id": "29536616",
          "note": "Yatham et al. CANMAT/ISBD 2018 Guidelines for the management of patients with bipolar disorder"
        },
        {
          "type": "PMID",
          "id": "11058490",
          "note": "Hirschfeld et al. Mood Disorder Questionnaire (MDQ) Validation, Am J Psychiatry 2000"
        },
        {
          "type": "ICD11",
          "id": "6A60"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "71421cbb02e890f6",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "community_acquired_pneumonia": {
      "id": "community_acquired_pneumonia",
      "name_es": "Neumonía Adquirida en la Comunidad (NAC) en Adultos",
      "name_en": "Community-Acquired Pneumonia (CAP) in Adults",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "CA40.0",
          "title_es": "Neumonía bacteriana (adquirida en la comunidad)",
          "title_en": "Bacterial pneumonia (community-acquired)",
          "chapter_code": "12",
          "chapter_name_es": "Enfermedades del sistema respiratorio",
          "foundation_uri": "http://id.who.int/icd/entity/1323682030"
        },
        "cross_maps": {
          "icd10": [
            "J18.9",
            "J13",
            "J15.9"
          ],
          "snomed_ct": [
            "385093006",
            "233604007"
          ],
          "mondo": [
            "MONDO:0005249"
          ],
          "orpha": [],
          "mesh": [
            "D011014",
            "D000090422"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "NAC",
          "Neumonía comunitaria",
          "Infección parenquimatosa pulmonar aguda comunitaria"
        ],
        "synonyms_en": [
          "CAP",
          "Community acquired pneumonia"
        ],
        "specialties": [
          "Neumología",
          "Medicina Interna",
          "Urgencias",
          "Infectología",
          "Terapia Intensiva"
        ],
        "organ_systems": [
          "Respiratorio"
        ],
        "etiology_category": "infectious",
        "temporal_pattern": "acute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Infección aguda del parénquima pulmonar adquirida fuera del ámbito hospitalario, caracterizada por síntomas respiratorios agudos, compromiso sistémico e infiltrado pulmonar nuevo en estudios de imagen. El abordaje clínico se estructura en tres decisiones rápidas: confirmar el infiltrado, estratificar severidad y sitio de atención (CURB-65 / PSI y criterios de NAC grave) e iniciar antibiótico empírico oportuno evitando interacciones graves con la medicación habitual.",
        "fisiopatologia_esencial": "La microaspiración de patógenos colonizantes de la orofaringe (principalmente Streptococcus pneumoniae, Haemophilus influenzae, atípicos como Mycoplasma/Legionella y virus respiratorios) supera las defensas mucociliares y alveolares, generando exudado inflamatorio intraalveolar, alteración ventilación/perfusión e hipoxemia.",
        "epidemiologia_clave": "Una de las principales causas infecciosas de hospitalización y mortalidad en adultos a nivel mundial; la mortalidad oscila entre <1–2% en ambulatorios, 5–15% en sala general y 25–40% en NAC grave con shock séptico en UCI.",
        "factores_de_riesgo": [
          "Edad >=65 años, tabaquismo y consumo excesivo de alcohol",
          "EPOC, asma, insuficiencia cardíaca, diabetes mellitus, ERC y hepatopatía crónica",
          "Inmunosupresión, esplenectomía o ausencia de vacunación antineumocócica/antigripal",
          "Disfagia/riesgo de aspiración o hospitalización reciente con antibióticos IV (riesgo de P. aeruginosa/MRSA)"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "Antes de prescribir Claritromicina ambulatoria, verificar SIEMPRE si el paciente toma Simvastatina o Atorvastatina (Simvastatina + Claritromicina es CONTRAINDICACIÓN DURA por rabdomiólisis: elegir Doxiciclina).",
          "En NAC grave con hiperfiltración glomerular (ARC) en UCI, administrar Meropenem en infusión extendida (3 h) evita falla terapéutica por caída de fT>MIC.",
          "Si se requiere cobertura anti-MRSA en UCI y el paciente toma ISRS/IRSN (Paroxetina, Venlafaxina), evitar Linezolid (guardrail duro síndrome serotoninérgico) y usar Vancomicina."
        ],
        "trampas_diagnosticas": [
          "En ancianos frágiles, la NAC suele presentarse sin fiebre ni tos, debutando únicamente con delirium, taquipnea o caídas.",
          "La radiografía de tórax portátil puede ser falsamente negativa en las primeras horas o en deshidratación severa: la ecografía pulmonar bedside tiene mayor sensibilidad.",
          "Tratar bronquitis aguda viral sin infiltrado ni taquipnea/hipoxemia con antibióticos innecesarios."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "heart_failure_reduced_ef",
            "icd11_code": "BD10",
            "name_es": "Insuficiencia cardíaca aguda descompensada / edema pulmonar",
            "distinguishing_clue": "Afebril, ortopnea, PVY elevada, cardiomegalia/infiltrados bilaterales simétricos y NT-proBNP marcadamente elevado."
          },
          {
            "disease_id": "invasive_pulmonary_aspergillosis",
            "icd11_code": "1F20.0",
            "name_es": "Aspergilosis pulmonar invasiva",
            "distinguishing_clue": "Huésped inmunocomprometido o UCI post-influenza/COVID, fiebre refractaria a antibióticos, signo del halo en TC y galactomanano LBA positivo."
          },
          {
            "disease_id": null,
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo pulmonar (infarto pulmonar)",
            "distinguishing_clue": "Dolor pleurítico súbito, taquicardia desproporcionada, factores trombóticos y confirmación por angio-TC."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "fever_gt_38",
          "name": "Fiebre (>38.0 °C)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.8,
            "high": 2.6
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.72
          },
          "independence_group": "systemic_inflammation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "van_Vugt_BMJ_2013",
          "spectrum_overrides": [
            {
              "modifier_key": "age_ge_75_or_frail",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.85,
                "high": 1.0
              },
              "rationale": "Inmunosenescencia en ancianos frágiles (30–50% afebriles en NAC): la ausencia de fiebre NO reduce la sospecha."
            }
          ],
          "clinical_pearl": "En mayores de 75 años frágiles la fiebre suele faltar; evaluar taquipnea y confusión."
        },
        {
          "id": "hypothermia_lt_36",
          "name": "Hipotermia (<36.0 °C)",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.0,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.9,
            "high": 0.98
          },
          "independence_group": "systemic_inflammation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ERS_ESCMID_SCAP_2023",
          "clinical_pearl": "Marcador de sepsis severa y mal pronóstico, especialmente en ancianos."
        },
        {
          "id": "tachypnea_ge_30",
          "name": "Taquipnea severa (FR >=30 rpm — ítem R de CURB-65)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.4,
            "high": 4.0
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "respiratory_mechanics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "van_Vugt_BMJ_2013",
          "clinical_pearl": "El signo vital más sensible y frecuentemente subestimado; suma 1 punto en CURB-65."
        },
        {
          "id": "hypoxemia_spo2_lt_92",
          "name": "Hipoxemia (SpO2 <92% aire ambiente)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.8,
            "high": 4.6
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.78
          },
          "independence_group": "respiratory_mechanics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ATS_IDSA_CAP_2019",
          "clinical_pearl": "Criterio directo de oxigenoterapia e internación."
        },
        {
          "id": "focal_crackles_or_consolidation",
          "name": "Crepitantes focales, egofonía o matidez a la percusión",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.5,
            "high": 4.8
          },
          "lr_neg": {
            "low": 0.6,
            "high": 0.8
          },
          "independence_group": "alveolar_consolidation",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "van_Vugt_BMJ_2013",
          "clinical_pearl": "Asimetría auscultatoria distingue consolidación focal de edema pulmonar bilateral."
        },
        {
          "id": "productive_cough_dyspnea",
          "name": "Tos aguda productiva (esputo purulento/herrumbroso)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.3,
            "high": 1.8
          },
          "lr_neg": {
            "low": 0.45,
            "high": 0.68
          },
          "independence_group": "respiratory_symptoms",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "van_Vugt_BMJ_2013",
          "clinical_pearl": "Presente también en bronquitis aguda; necesita signos vitales alterados o imagen para confirmar NAC."
        },
        {
          "id": "acute_confusion",
          "name": "Confusión aguda de nueva aparición (ítem C de CURB-65)",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 1.8,
            "high": 3.2
          },
          "lr_neg": {
            "low": 0.82,
            "high": 0.94
          },
          "independence_group": "sepsis_organ_dysfunction",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ATS_IDSA_CAP_2019",
          "clinical_pearl": "Frecuente forma atípica de presentación en adultos mayores; suma 1 punto en CURB-65."
        },
        {
          "id": "hypotension_sbp_lt_90",
          "name": "Hipotensión arterial (PAS <90 o PAD <=60 mmHg — ítem B de CURB-65)",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.0,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.85,
            "high": 0.96
          },
          "independence_group": "sepsis_organ_dysfunction",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ERS_ESCMID_SCAP_2023",
          "clinical_pearl": "Bandera roja de shock séptico: activa perfil tiempo-crítico inmediato (antibiótico IV <1 h)."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.08,
        "treat_threshold": 0.5,
        "is_time_critical_empiric": true,
        "rationale": "En sospecha de NAC con inestabilidad o criterios de internación, retrasar el antibiótico >4 horas (o >1 h en shock séptico) aumenta la mortalidad; se confirma imagenológicamente sin demorar el manejo inicial."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.06,
          "high": 0.15
        },
        "emergency": {
          "low": 0.18,
          "high": 0.35
        },
        "ward": {
          "low": 0.25,
          "high": 0.45
        },
        "icu": {
          "low": 0.3,
          "high": 0.55
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 8.0,
          "emergency": 20.0,
          "ward": 22.0,
          "icu": 35.0
        },
        "fn_catastrophic_k": 75.0,
        "fp_catastrophic_k": 30.0,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.002,
          "emergency": 0.025,
          "ward": 0.03,
          "icu": 0.095
        },
        "acute_instability_delay_rate_per_hour": 0.18,
        "acute_instability_red_flag_ids": [
          "hypotension_sbp_lt_90",
          "hypoxemia_spo2_lt_92",
          "hypothermia_lt_36"
        ],
        "l_anchor_full_clu": 3.0,
        "l_anchor_emp_clu": 0.4,
        "default_tx_harm_full_clu": 1.2,
        "default_tx_harm_emp_clu": 0.25,
        "gamma_stop": 1.0
      },
      "mandatory_stat_actions": [
        {
          "id": "cap_severity_and_rx_baseline_labs",
          "name": "Panel de severidad (CURB-65) y seguridad antimicrobiana: urea/creatinina/TFG, ionograma (Na+, K+, Mg2+), hemograma (plaquetas), albúmina y ECG (QTc)",
          "category": "rx_safety_baseline",
          "reason_es": "Calcula CURB-65, ajusta dosis por TFG/ARC y verifica QTc antes de macrólidos o fluoroquinolonas.",
          "turnaround_hours": 1.0,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "qtc_ms",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "albumin_g_dl",
            "platelets_k"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "chest_xray_pa_lat",
          "name": "Radiografía de tórax PA y perfil (infiltrado parenquimatoso nuevo)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar infiltrado alveolar/intersticial nuevo, evaluar extensión multilobar y descartar derrame pleural complicado.",
          "expected_findings": "Consolidación lobar/segmentaria con broncograma aéreo o infiltrado parcheado nuevo.",
          "sensitivity": {
            "low": 0.72,
            "high": 0.85
          },
          "specificity": {
            "low": 0.85,
            "high": 0.93
          },
          "lr_pos": {
            "low": 4.8,
            "high": 11.5
          },
          "lr_neg": {
            "low": 0.16,
            "high": 0.33
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "ATS_IDSA_CAP_2019",
          "turnaround_hours": 0.75,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "alveolar_consolidation",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Sensibilidad menor en proyección portátil AP, obesidad o fases muy tempranas (<12–24 h).",
          "guideline_refs": [
            "ATS_IDSA_CAP_2019",
            "ALAT_SADI_NAC_LATAM"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "lung_ultrasound_consolidation",
          "name": "Ecografía pulmonar bedside (consolidación subpleural con broncograma aéreo dinámico)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar consolidación neumónica al pie de cama con mayor sensibilidad que la radiografía portátil y sin radiación.",
          "expected_findings": "Hepatización tisular subpleural con broncograma aéreo dinámico y/o líneas B focales asimétricas.",
          "sensitivity": {
            "low": 0.88,
            "high": 0.95
          },
          "specificity": {
            "low": 0.86,
            "high": 0.94
          },
          "lr_pos": {
            "low": 6.3,
            "high": 15.0
          },
          "lr_neg": {
            "low": 0.06,
            "high": 0.14
          },
          "result_mode": "binary",
          "superior_modality_supersedes": [
            "chest_xray_pa_lat"
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "ERS_ESCMID_SCAP_2023",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "alveolar_consolidation",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "No detecta consolidaciones centrales sin contacto con la pleura visceral.",
          "guideline_refs": [
            "ERS_ESCMID_SCAP_2023"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "crp_or_procalcitonin",
          "name": "PCR cuantitativa sérica (estratos <20 / 20–50 / 50–100 / >100 mg/L)",
          "category": "laboratory",
          "role": "severity_stratification",
          "hypothesis_purpose": "Cuantificar respuesta inflamatoria bacteriana por estratos SSLR, alimentar CRP en PASCAL-Rx y apoyar seguimiento.",
          "expected_findings": "PCR >100 mg/L apoya fuertemente consolidación bacteriana; <20 mg/L reduce probabilidad frente a bronquitis viral.",
          "sensitivity": {
            "low": 0.7,
            "high": 0.84
          },
          "specificity": {
            "low": 0.65,
            "high": 0.8
          },
          "lr_pos": {
            "low": 2.0,
            "high": 4.1
          },
          "lr_neg": {
            "low": 0.21,
            "high": 0.45
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "50_to_100",
          "default_negative_stratum": "lt_20",
          "strata": [
            {
              "stratum_id": "lt_20",
              "label": "PCR < 20 mg/L",
              "numeric_min": 0.0,
              "numeric_max": 20.0,
              "sslr": {
                "low": 0.2,
                "high": 0.35
              },
              "p_given_disease": 0.14,
              "p_given_no_disease": 0.54
            },
            {
              "stratum_id": "20_to_50",
              "label": "PCR 20–50 mg/L (Zona gris)",
              "numeric_min": 20.0,
              "numeric_max": 50.0,
              "sslr": {
                "low": 0.8,
                "high": 1.25
              },
              "p_given_disease": 0.2,
              "p_given_no_disease": 0.22
            },
            {
              "stratum_id": "50_to_100",
              "label": "PCR 50–100 mg/L (Elevada)",
              "numeric_min": 50.0,
              "numeric_max": 100.0,
              "sslr": {
                "low": 1.8,
                "high": 3.0
              },
              "p_given_disease": 0.34,
              "p_given_no_disease": 0.18
            },
            {
              "stratum_id": "gt_100",
              "label": "PCR > 100 mg/L (Muy elevada)",
              "numeric_min": 100.0,
              "numeric_max": null,
              "sslr": {
                "low": 4.5,
                "high": 7.5
              },
              "p_given_disease": 0.32,
              "p_given_no_disease": 0.06
            }
          ],
          "evidence_grade": "B",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "van_Vugt_BMJ_2013",
          "turnaround_hours": 1.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "systemic_inflammation",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "ATS/IDSA 2019 desaconseja usar Procalcitonina para retener el antibiótico inicial ante NAC confirmada radiológicamente.",
          "guideline_refs": [
            "ATS_IDSA_CAP_2019",
            "ERS_ESCMID_SCAP_2023"
          ],
          "feeds_pascal_rx_labs": [
            "crp_mg_l"
          ]
        },
        {
          "id": "cap_severity_and_rx_baseline_labs",
          "name": "Panel de severidad (CURB-65) y seguridad antimicrobiana: urea/creatinina/TFG, ionograma (Na+, K+, Mg2+), hemograma (plaquetas), albúmina y ECG (QTc)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Calcular CURB-65, ajustar dosis renales (levofloxacino, meropenem, claritromicina) y verificar QTc antes de macrólidos o fluoroquinolonas.",
          "expected_findings": "Urea (>42 mg/dL / BUN >19 suma 1 pto CURB-65), TFG (detectar ERC o ARC en UCI), QTc basal y plaquetas (linezolid).",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ATS_IDSA_CAP_2019",
          "turnaround_hours": 1.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "rx_safety_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Indispensable antes de iniciar fluoroquinolonas/macrólidos en polimedicados y para calcular ARC en UCI.",
          "guideline_refs": [
            "ATS_IDSA_CAP_2019",
            "ERS_ESCMID_SCAP_2023"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "qtc_ms",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "albumin_g_dl",
            "platelets_k"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "curb65_cap_severity",
          "name": "Score CURB-65 para Estratificación de Severidad y Sitio de Atención en NAC",
          "source_guideline_ref": "ATS_IDSA_CAP_2019",
          "criteria_type": "point_score",
          "summary": "Evalúa 5 variables (1 punto cada una) para estimar mortalidad a 30 días y decidir manejo ambulatorio (0–1), internación en sala general (2) o evaluación de UCI (>=3).",
          "items": [
            {
              "id": "confusion_new",
              "label": "C — Confusión de nueva aparición (desorientación tiempo/espacio/persona)",
              "group": "curb65",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "acute_confusion",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "acute_confusion",
                  "state": "absent"
                }
              }
            },
            {
              "id": "urea_elevated",
              "label": "U — Urea >42 mg/dL (7 mmol/L) o BUN >19 mg/dL",
              "group": "curb65",
              "points": 1
            },
            {
              "id": "respiratory_rate_ge_30",
              "label": "R — Frecuencia respiratoria >=30 rpm",
              "group": "curb65",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "tachypnea_ge_30",
                      "state": "present"
                    },
                    {
                      "op": "vital",
                      "field": "rr_bpm",
                      "compare": ">=",
                      "value": 30.0
                    }
                  ]
                },
                "false_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "tachypnea_ge_30",
                      "state": "absent"
                    },
                    {
                      "op": "vital",
                      "field": "rr_bpm",
                      "compare": "<",
                      "value": 30.0
                    }
                  ]
                }
              }
            },
            {
              "id": "blood_pressure_low",
              "label": "B — Presión arterial sistólica <90 mmHg o diastólica <=60 mmHg",
              "group": "curb65",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "hypotension_sbp_lt_90",
                      "state": "present"
                    },
                    {
                      "op": "vital",
                      "field": "sbp_mmhg",
                      "compare": "<",
                      "value": 90.0
                    },
                    {
                      "op": "vital",
                      "field": "dbp_mmhg",
                      "compare": "<=",
                      "value": 60.0
                    }
                  ]
                },
                "false_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "hypotension_sbp_lt_90",
                      "state": "absent"
                    },
                    {
                      "op": "all_of",
                      "rules": [
                        {
                          "op": "vital",
                          "field": "sbp_mmhg",
                          "compare": ">=",
                          "value": 90.0
                        },
                        {
                          "op": "vital_absent_or",
                          "field": "dbp_mmhg",
                          "compare": ">",
                          "value": 60.0
                        }
                      ]
                    }
                  ]
                }
              }
            },
            {
              "id": "age_ge_65",
              "label": "65 — Edad >=65 años",
              "group": "curb65",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "demographic",
                      "field": "age_years",
                      "compare": ">=",
                      "value": 65.0
                    },
                    {
                      "op": "modifier_bool",
                      "key": "age_ge_75_or_frail",
                      "value": true
                    }
                  ]
                },
                "false_when": {
                  "op": "demographic",
                  "field": "age_years",
                  "compare": "<",
                  "value": 65.0
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "CURB65_LOW_RISK",
              "label": "Riesgo Bajo (0–1 puntos; mortalidad ~1–3%)",
              "min_score": 0,
              "max_score": 1,
              "clinical_action": "Candidato a manejo ambulatorio si SpO2 adecuada, tolerancia oral y contención social (recontrol 48–72 h)."
            },
            {
              "classification": "CURB65_MODERATE_RISK",
              "label": "Riesgo Moderado (2 puntos; mortalidad ~9%)",
              "min_score": 2,
              "max_score": 2,
              "clinical_action": "Considerar internación en sala general o vigilancia estrecha en unidad de observación."
            },
            {
              "classification": "CURB65_HIGH_RISK",
              "label": "Riesgo Alto / NAC Grave (3–5 puntos; mortalidad 15–40%)",
              "min_score": 3,
              "max_score": 5,
              "clinical_action": "Internación obligatoria; evaluar ingreso inmediato a UCI (criterios mayores/menores ATS/IDSA) y hemocultivos + antibiótico IV precoz."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Progresión hacia insuficiencia respiratoria hipoxémica, bacteriemia, empiema pleural, shock séptico y síndrome de distrés respiratorio agudo (SDRA), especialmente en >65 años o comórbidos.",
        "expected_course_treated": "Con antibiótico empírico adecuado, la estabilidad clínica (defervescencia, normalización de FC/FR/TA y SpO2) se alcanza habitualmente en 48–72 horas; la resolución radiológica es más lenta (4–6 semanas, hasta 12 en ancianos/EPOC).",
        "response_milestones": [
          {
            "timeframe": "Horas 48–72",
            "expected_markers": "Estabilidad clínica (T <=37.8 °C, FC <=100, FR <=24, PAS >=90, SpO2 >=90% aire ambiente) y descenso de PCR >50%.",
            "action_if_no_response": "Descartar patógeno resistente/no cubierto, empiema/absceso (ecografía/TC tórax), diagnóstico alternativo (TEP, IC, API) o falla PK (ARC/quelación enteral)."
          },
          {
            "timeframe": "Día 5",
            "expected_markers": "Estabilidad clínica sostenida >=48 h -> criterio para finalizar curso antibiótico en NAC no complicada.",
            "action_if_no_response": "Extender tratamiento solo si inestabilidad persistente, MRSA/Pseudomonas o complicación supurativa."
          },
          {
            "timeframe": "Semanas 6–12",
            "expected_markers": "Recuperación funcional completa; radiografía de control solo si >50 años fumador o síntomas persistentes (descartar neoplasia oculta).",
            "action_if_no_response": "Solicitar TC de tórax de alta resolución y evaluación neumológica."
          }
        ],
        "stages_or_phenotypes": [
          "NAC leve ambulatoria sin comorbilidades (CURB-65 0–1)",
          "NAC ambulatoria con comorbilidades o sala general no grave (CURB-65 2)",
          "NAC grave en UCI (requerimiento de vasopresores, VM invasiva o >=3 criterios menores ATS/IDSA)"
        ],
        "complications": [
          {
            "name": "Derrame pleural paraneumónico complicado / empiema",
            "timing": "subacute",
            "severity": "severe",
            "clinical_clue": "Fiebre persistente >72 h y dolor pleurítico; realizar toracocentesis diagnóstica si derrame significativo."
          },
          {
            "name": "Sepsis, shock séptico y SDRA",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Hipotensión refractaria a fluidos, lactato >2 mmol/L o PaO2/FiO2 <200 (en shock valorar hidrocortisona — ERS/ESCMID 2023)."
          },
          {
            "name": "Eventos cardiovasculares agudos post-NAC (IAM, FA, descompensación de IC)",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Dolor torácico, arritmia nueva o empeoramiento de disnea durante la primera semana."
          }
        ],
        "prognosis": "Excelente en NAC ambulatoria (<1–2% mortalidad); en hospitalizados la mortalidad a 30 días es 5–15% y en UCI 25–40%. La instauración antibiótica temprana y libre de interacciones críticas mejora directamente la sobrevida.",
        "escalation_or_hospitalization_criteria": [
          "CURB-65 >=2, hipoxemia (SpO2 <92%), incapacidad de tolerar vía oral o falla a tratamiento ambulatorio -> Internación",
          "Shock séptico con vasopresores o insuficiencia respiratoria con necesidad de VM -> Ingreso inmediato a UCI (criterios mayores ATS/IDSA)"
        ],
        "follow_up_and_monitoring": "Reevaluación clínica obligatoria a las 48–72 h en ambulatorio; en internados control diario de signos de estabilidad clínica para paso precoz IV→VO y desescalada según cultivos."
      },
      "treatment_schemes": [
        {
          "scenario_id": "cap_outpatient_adult",
          "scenario_label": "NAC Ambulatoria en Adultos (CURB-65 0–1)",
          "care_settings": [
            "outpatient",
            "emergency"
          ],
          "patient_population": "Adultos con NAC leve manejados en forma ambulatoria",
          "default_horizon_days": 7,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "cap_out_1L_doxycycline",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Ambulatoria Segura con Estatinas/QTc: Doxiciclina VO (o Amoxicilina + Doxiciclina si comorbilidades)",
              "selection_criteria": "Recomendada en ambulatorios sanos (ATS/IDSA 2019) y en combinación con betalactámico en pacientes con comorbilidades. Preferida sobre Claritromicina cuando el paciente toma Simvastatina/Atorvastatina, tiene QTc prolongado o en zonas con resistencia de S. pneumoniae a macrólidos >=25%.",
              "non_pharmacological_measures": [
                "Hidratación oral, antipiréticos (Paracetamol si fiebre/dolor), reposo relativo y pautas claras de alarma",
                "Separar Doxiciclina >=2 h de suplementos de Ca2+/Fe2+/Mg2+ (quelación GI)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ATS_IDSA_CAP_2019",
                  "recommendation_class": "Conditional (healthy) / Strong (with beta-lactam in comorbidities)",
                  "evidence_level": "Low to Moderate",
                  "section_or_note": "Alternativa de 1.ª línea sin inhibición CYP3A4 ni prolongación del QTc."
                },
                {
                  "guideline_id": "ALAT_SADI_NAC_LATAM",
                  "recommendation_class": "Strong (combined with amoxicillin/amox-clav in comorbidities)",
                  "evidence_level": "Moderate",
                  "section_or_note": "En LATAM priorizar Amoxicilina 1 g c/8 h como base antineumocócica y sumar Doxiciclina cuando se cubre atípicos."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Doxiciclina",
                  "inn_en": "doxycycline",
                  "drug_class": "Antibiótico tetraciclina",
                  "rxcui": "3640",
                  "atc": [
                    "J01AA02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "100 mg VO cada 12 h (200 mg/día)",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "200 mg/día",
                    "duration": {
                      "min_days": 5,
                      "max_days": 7,
                      "label": "5 días (si estabilidad clínica >=48 h)"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "No requiere ajuste renal (excreción biliar/fecal predominante).",
                      "hepatic": "Precaución en hepatopatía severa; sin ajuste estándar en leve-moderada.",
                      "elderly_frail": "Seguro en adultos mayores; vigilar adherencia al espaciamiento con calcio/antiácidos.",
                      "pregnancy_lactation": "Evitar en embarazo (2.º y 3.er trimestre: tinción dentaria/ósea fetal); preferir betalactámico ± azitromicina."
                    },
                    "administration_notes": "Ingerir con vaso lleno de agua y no recostarse durante 30 min (prevención de esofagitis). Separar >=2 h de carbonato de calcio/hierro.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Estabilidad clínica a las 48–72 h",
                      "Fotosensibilidad / síntomas esofágicos",
                      "Espaciamiento con cationes"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "doxycycline",
                    "medication_order_template": {
                      "daily_dose_mg": 200.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "cap_atypical",
                      "indication_criticality": 72.0,
                      "relapse_daily_hazard": 0.02
                    },
                    "interaction_watch_notes": "Libre de inhibición CYP3A4 y de QTc. Regla espaciable abs_cation_chelation con calcium_carbonate."
                  }
                }
              ]
            },
            {
              "line_id": "cap_out_1L_clarithromycin",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (solo si resistencia <25% y SIN interacciones CYP3A4/QTc): Claritromicina VO",
              "selection_criteria": "Solo en áreas con resistencia local de S. pneumoniae a macrólidos <25% y tras confirmar en PASCAL Concomitant ausencia de Simvastatina, sustratos críticos CYP3A4 y QTc prolongado.",
              "non_pharmacological_measures": [
                "Revisar estrictamente estatinas, anticoagulantes DOAC y fármacos QT_KNOWN antes de prescribir"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ATS_IDSA_CAP_2019",
                  "recommendation_class": "Conditional",
                  "evidence_level": "Moderate",
                  "section_or_note": "Restringida a resistencia local a macrólidos <25%; preferir Doxiciclina o Amoxicilina ante polimedicación."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Claritromicina",
                  "inn_en": "clarithromycin",
                  "drug_class": "Antibiótico macrólido (inhibidor potente MBI CYP3A4 + P-gp + OATP1B1)",
                  "rxcui": "21212",
                  "atc": [
                    "J01FA09"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "500 mg VO cada 12 h (1000 mg/día)",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "1000 mg/día",
                    "duration": {
                      "min_days": 5,
                      "max_days": 7,
                      "label": "5 días si estabilidad clínica >=48 h"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "CrCl <30 mL/min: reducir dosis al 50% (250 mg c/12 h o 500 mg c/24 h).",
                      "hepatic": "Precaución en hepatopatía severa concomitante con insuficiencia renal.",
                      "elderly_frail": "Alto riesgo de interacciones graves (rabdomiólisis con estatinas, hipotensión con amlodipino, QTc).",
                      "pregnancy_lactation": "Evitar en embarazo (preferir Azitromicina si se requiere macrólido)."
                    },
                    "administration_notes": "Chequeo obligatorio en PASCAL Concomitant: inhibición MBI CYP3A4 persiste días tras suspender.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "ECG (QTc) si factores de riesgo",
                      "Mialgias si estatina",
                      "Respuesta a 48–72 h"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "clarithromycin",
                    "medication_order_template": {
                      "daily_dose_mg": 1000.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "cap_atypical",
                      "indication_criticality": 72.0,
                      "relapse_daily_hazard": 0.02
                    },
                    "interaction_watch_notes": "Guardrail duro GR_SIMVASTATIN_STRONG_3A4 + QT_KNOWN + inhibición MBI CYP3A4/P-gp/OATP1B1 (multiplica exposición de Simvastatina/Atorvastatina/Apixabán/Amlodipino)."
                  }
                }
              ]
            },
            {
              "line_id": "cap_out_2L_levofloxacin",
              "line_kind": "2L_salvage",
              "line_rank": 3,
              "line_label": "Alternativa Comorbilidades / Alergia grave a Betalactámicos: Levofloxacino VO",
              "selection_criteria": "Monoterapia respiratoria en pacientes con comorbilidades (EPOC, IC, diabetes, ERC) o alergia anafiláctica a penicilinas/cefalosporinas. Reservar para casos indicados por alertas de clase (tendinopatía, QTc, delirium en ancianos, disección aórtica).",
              "non_pharmacological_measures": [
                "Separar >=2 horas de cationes polivalentes (Ca2+, Mg2+, Fe2+, antiácidos)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ATS_IDSA_CAP_2019",
                  "recommendation_class": "Strong",
                  "evidence_level": "Moderate",
                  "section_or_note": "Monoterapia fluoroquinolona respiratoria en comórbidos o sala general no grave."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Levofloxacino",
                  "inn_en": "levofloxacin",
                  "drug_class": "Fluoroquinolona respiratoria",
                  "rxcui": "82122",
                  "atc": [
                    "J01MA12"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "750 mg VO o IV cada 24 h",
                    "route": "oral",
                    "frequency_label": "Cada 24 horas",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "750 mg/día",
                    "duration": {
                      "min_days": 5,
                      "max_days": 5,
                      "label": "5 días (esquema de alta dosis)"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "CrCl 20–49 mL/min: 750 mg c/48 h. CrCl 10–19 o HD: 750 mg inicial luego 500 mg c/48 h.",
                      "hepatic": "No requiere ajuste hepático.",
                      "elderly_frail": "Riesgo elevado de delirium, disglucemia, rotura tendinosa y QTc prolongado.",
                      "pregnancy_lactation": "Evitar en embarazo y lactancia."
                    },
                    "administration_notes": "Biodisponibilidad oral ~99% (equivalente a IV); evitar quelación con calcio/nutrición enteral.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "TFG",
                      "QTc",
                      "Glucemia en diabéticos",
                      "Estado mental en ancianos"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "levofloxacin",
                    "medication_order_template": {
                      "daily_dose_mg": 750.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "cap_comorbid",
                      "indication_criticality": 78.0,
                      "relapse_daily_hazard": 0.025
                    },
                    "interaction_watch_notes": "QT_KNOWN (sinergia QTc con amiodarona/ondansetrón/voriconazol) + quelación Ca2+ (abs_cation_chelation) + excreción 85% renal."
                  }
                }
              ]
            }
          ]
        },
        {
          "scenario_id": "cap_severe_icu_mdr_risk",
          "scenario_label": "NAC Grave en UCI con Sospecha de P. aeruginosa y/o MRSA (CURB-65 >=3 / Shock)",
          "care_settings": [
            "icu"
          ],
          "patient_population": "Adultos críticos con NAC grave y factores validados de riesgo para Pseudomonas aeruginosa y MRSA",
          "default_horizon_days": 3,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "cap_icu_1L_meropenem_linezolid",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea UCI con Riesgo Pseudomonas + MRSA: Meropenem IV (infusión extendida) + Linezolid IV (verificar ISRS/Valproato)",
              "selection_criteria": "Indicado en NAC grave UCI con antecedente de aislamiento o internación + antibióticos IV últimos 90 días y sospecha MRSA. Desescalar a las 48 h según cultivos y PCR nasal MRSA. EVITAR Linezolid si ISRS/IRSN; EVITAR Meropenem si Valproato.",
              "non_pharmacological_measures": [
                "Hemocultivos x2, cultivo de aspirado traqueal/LBA y PCR nasal MRSA ANTES o sin retrasar >1 h el antibiótico",
                "Soporte ventilatorio protector, reanimación hemodinámica y valorar hidrocortisona 200 mg/d en shock séptico (ERS/ESCMID 2023)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ATS_IDSA_CAP_2019",
                  "recommendation_class": "Strong",
                  "evidence_level": "Moderate",
                  "section_or_note": "Cobertura antipseudomónica + anti-MRSA únicamente cuando existen factores de riesgo validados, con desescalada obligatoria a las 48 h."
                },
                {
                  "guideline_id": "ERS_ESCMID_SCAP_2023",
                  "recommendation_class": "Strong",
                  "evidence_level": "Moderate",
                  "section_or_note": "Optimización PK/PD (infusión extendida de betalactámicos) en pacientes críticos con sepsis/ARC."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Meropenem",
                  "inn_en": "meropenem",
                  "drug_class": "Antibiótico carbapenémico antipseudomónico (betalactámico hidrofílico)",
                  "rxcui": "29561",
                  "atc": [
                    "J01DH02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "1000 mg IV en 30 min (primera dosis inmediata en sepsis)",
                    "maintenance_dose": "1000 mg IV cada 8 h en infusión extendida de 3 horas (3000 mg/día; considerar 2000 mg c/8 h si ARC/sepsis severa)",
                    "route": "iv",
                    "frequency_label": "Cada 8 horas en infusión extendida (3 h)",
                    "dosing_interval_days": 0.333,
                    "max_daily_dose_text": "6000 mg/día (meningitis/ARC/MIC elevada)",
                    "duration": {
                      "min_days": 5,
                      "max_days": 7,
                      "label": "Reevaluar desescalada a 48 h; 7 días si P. aeruginosa confirmada"
                    },
                    "titration_schedule": "Ajustar según TFG real, presencia de ARC (GFR >130) o CRRT.",
                    "adjustments": {
                      "renal": "CrCl 26–50: 1 g c/12 h; CrCl 10–25: 500 mg c/12 h; CRRT estándar: 1 g c/8–12 h en infusión extendida; ARC (>130): 2 g c/8 h infusión extendida.",
                      "hepatic": "No requiere ajuste hepático.",
                      "elderly_frail": "Vigilar neurotoxicidad/convulsiones si sobredosificación en ERC.",
                      "pregnancy_lactation": "Aceptable en infección grave que compromete la vida."
                    },
                    "administration_notes": "CONTRAINDICADO con Ácido Valproico (desploma niveles séricos >65% en <48 h).",
                    "tdm_target": "100% fT > MIC (idealmente 100% fT > 4×MIC en UCI)",
                    "monitoring_parameters": [
                      "TFG / ARC / CRRT",
                      "Signos neurológicos (convulsiones)",
                      "Cultivos para desescalada 48 h"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "meropenem",
                    "medication_order_template": {
                      "daily_dose_mg": 3000.0,
                      "dose_mg_per_kg_day": null,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "cap_icu_pseudomonas",
                      "indication_criticality": 96.0,
                      "relapse_daily_hazard": 0.045
                    },
                    "interaction_watch_notes": "Infusión extendida protege fT>MIC en sepsis/ARC (DALI study). Guardrail duro GR_CARBAPENEM_VALPROATE."
                  }
                },
                {
                  "drug_name_es": "Linezolid",
                  "inn_en": "linezolid",
                  "drug_class": "Antibiótico oxazolidinona anti-MRSA (IMAO reversible)",
                  "rxcui": "190376",
                  "atc": [
                    "J01XX08"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "600 mg IV o VO cada 12 h (1200 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "1200 mg/día",
                    "duration": {
                      "min_days": 5,
                      "max_days": 7,
                      "label": "Suspender a las 48 h si cultivos/PCR MRSA negativos; 7 días si MRSA confirmado"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "No requiere ajuste formal, aunque en ERC grave se acumulan metabolitos aumentando riesgo de trombocitopenia.",
                      "hepatic": "Precaución en cirrosis Child-Pugh C (mayor riesgo de trombocitopenia y acidosis láctica).",
                      "elderly_frail": "Vigilar plaquetas semanalmente y revisar todos los serotoninérgicos.",
                      "pregnancy_lactation": "Usar solo si no hay alternativa (preferir Vancomicina en embarazo)."
                    },
                    "administration_notes": "Alta penetración en fluido epitelial pulmonar y sin nefrotoxicidad; CONTRAINDICADO con ISRS/IRSN (Paroxetina/Venlafaxina).",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Plaquetas/hemograma semanal",
                      "Lactato sérico si cursos >14 d",
                      "Signos de síndrome serotoninérgico"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "linezolid",
                    "medication_order_template": {
                      "daily_dose_mg": 1200.0,
                      "dose_mg_per_kg_day": null,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "cap_icu_mrsa",
                      "indication_criticality": 92.0,
                      "relapse_daily_hazard": 0.035
                    },
                    "interaction_watch_notes": "Guardrail duro GR_LINEZOLID_SSRI + syn_maoi_serotonergic con ISRS/IRSN/Fentanilo + dominios MYELO y LACTIC."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_CAP_SIMVASTATIN_CLARITHROMYCIN",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "clarithromycin"
          ],
          "trigger_drug_ids": [
            "simvastatin"
          ],
          "trigger_atc_prefixes": [
            "C10AA01"
          ],
          "trigger_rx_tags": [
            "SIMVASTATIN_SENSITIVE_3A4"
          ],
          "message": "En pacientes tratados con Simvastatina, NO prescribir Claritromicina para NAC (GR_SIMVASTATIN_STRONG_3A4: riesgo extremo de rabdomiólisis); elegir Doxiciclina o Amoxicilina.",
          "guideline_ref": "ATS_IDSA_CAP_2019"
        },
        {
          "id": "DXGR_CAP_VALPROATE_MEROPENEM",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "meropenem"
          ],
          "trigger_drug_ids": [
            "valproate"
          ],
          "trigger_atc_prefixes": [
            "N03AG01"
          ],
          "trigger_rx_tags": [
            "VALPROATE"
          ],
          "message": "En pacientes epilépticos bajo Ácido Valproico con NAC grave en UCI, evitar Meropenem (GR_CARBAPENEM_VALPROATE) y elegir Piperacilina/Tazobactam o Cefepima.",
          "guideline_ref": "ERS_ESCMID_SCAP_2023"
        },
        {
          "id": "DXGR_CAP_SSRI_LINEZOLID",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "linezolid"
          ],
          "trigger_drug_ids": [
            "paroxetine",
            "venlafaxine"
          ],
          "trigger_atc_prefixes": [
            "N06AB",
            "N06AX16"
          ],
          "trigger_rx_tags": [
            "SSRI_OR_SNRI"
          ],
          "message": "En pacientes tratados con ISRS/IRSN que requieren cobertura MRSA por NAC grave en UCI, evitar Linezolid (GR_LINEZOLID_SSRI) y elegir Vancomicina IV con monitoreo AUC/MIC.",
          "guideline_ref": "ATS_IDSA_CAP_2019"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ATS_IDSA_CAP_2019"
        },
        {
          "type": "GUIDELINE",
          "id": "ERS_ESCMID_SCAP_2023"
        },
        {
          "type": "GUIDELINE",
          "id": "ALAT_SADI_NAC_LATAM"
        },
        {
          "type": "PMID",
          "id": "24476926",
          "note": "Roberts et al. DALI Study CID 2014 (betalactámicos en UCI/ARC)"
        },
        {
          "type": "ICD11",
          "id": "CA40.0"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "fd1a8c81aa14f962",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "convulsive_status_epilepticus": {
      "id": "convulsive_status_epilepticus",
      "name_es": "Estatus Epiléptico Convulsivo en Adultos",
      "name_en": "Convulsive Status Epilepticus in Adults",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "8A62",
          "title_es": "Estado epiléptico (convulsivo tónico-clónico generalizado)",
          "title_en": "Status epilepticus (generalized convulsive)",
          "chapter_code": "08",
          "chapter_name_es": "Enfermedades del sistema nervioso",
          "foundation_uri": "http://id.who.int/icd/entity/1445005579"
        },
        "cross_maps": {
          "icd10": [
            "G41.0",
            "G41.9"
          ],
          "snomed_ct": [
            "230456007",
            "230457003"
          ],
          "mondo": [
            "MONDO:0005553"
          ],
          "orpha": [],
          "mesh": [
            "D013226"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "Estado epiléptico convulsivo",
          "Status epilepticus tónico-clónico",
          "EEC"
        ],
        "synonyms_en": [
          "CSE",
          "Generalized convulsive status epilepticus",
          "GCSE"
        ],
        "specialties": [
          "Neurología",
          "Urgencias",
          "Terapia Intensiva"
        ],
        "organ_systems": [
          "Sistema Nervioso Central"
        ],
        "etiology_category": "neurological_degenerative",
        "temporal_pattern": "hyperacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Emergencia neurológica tiempo-crítica definida operacionalmente por la ILAE como actividad convulsiva tónico-clónica continua >=5 minutos (t1: inicio obligatorio de tratamiento urgente) o >=2 crisis sucesivas sin recuperación de la conciencia basal entre ellas. A partir de los 30 minutos (t2) existe alto riesgo de lesión neuronal excitotóxica irreversible y farmacorresistencia progresiva.",
        "fisiopatologia_esencial": "Fracaso de los mecanismos inhibitorios GABAérgicos (internalización rápida de receptores GABA-A sinápticos) acoplado a sobreactivación glutamatérgica (reclutamiento de receptores NMDA/AMPA), lo que explica la pérdida acelerada de eficacia de las benzodiacepinas cuando se retrasa su administración.",
        "epidemiologia_clave": "Incidencia anual de 10–40 casos por 100,000 adultos; causas frecuentes incluyen suspensión o infradosificación de anticonvulsivantes (o interacciones como carbapenémico + valproato), ACV, trauma, infecciones del SNC, alteraciones metabólicas/tóxicas y tumores.",
        "factores_de_riesgo": [
          "Epilepsia previa con mala adherencia o caída aguda de niveles séricos de anticonvulsivantes",
          "Co-prescripción de carbapenémico (meropenem) en paciente tratado con ácido valproico",
          "Lesión estructural aguda del SNC (ACV, hemorragia, trauma, tumor, meningitis/encefalitis)",
          "Hipoglucemia, hiponatremia severa o abstinencia alcohólica"
        ],
        "contextos_atencion": [
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "La infradosificación de benzodiacepinas en 1.ª línea es el error prevenible más frecuente y duplica el riesgo de refractariedad.",
          "El ensayo ESETT (NEJM 2019) demostró eficacia equivalente (~45–47% cese a 60 min) entre Levetiracetam, Valproato y Fosfenitoína en 2.ª línea: la elección depende de comorbilidades e interacciones.",
          "En pacientes sépticos de UCI recibiendo Meropenem (u otro carbapenémico), el Ácido Valproico está CONTRAINDICADO por desplome sérico del 65–83% en <48 h (inhibición APEH)."
        ],
        "trampas_diagnosticas": [
          "No medir glucemia capilar en el minuto 0 (hipoglucemia refractaria a anticonvulsivantes).",
          "Asumir resolución tras el cese motor cuando el paciente permanece en coma sin despertar: hasta 15–40% evoluciona a estatus epiléptico no convulsivo (requiere EEG urgente).",
          "Confundir crisis psicógenas no epilépticas (PNES) con EEC e intubar innecesariamente."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": null,
            "icd11_code": "6B60.4",
            "name_es": "Crisis psicógenas no epilépticas (PNES) prolongadas",
            "distinguishing_clue": "Ojos cerrados forzados, movimientos asincrónicos pélvicos/cefálicos fluctuantes, preservación de reactividad pupilar y ausencia de acidosis láctica severa o actividad ictal en EEG."
          },
          {
            "disease_id": null,
            "icd11_code": "5A21",
            "name_es": "Hipoglucemia grave con convulsiones",
            "distinguishing_clue": "Glucemia capilar <55–70 mg/dL con cese inmediato tras dextrosa IV."
          },
          {
            "disease_id": null,
            "icd11_code": "8D42",
            "name_es": "Síndrome neuroléptico maligno / síndrome serotoninérgico grave con rigidez-clonus",
            "distinguishing_clue": "Exposición reciente a antipsicóticos o linezolid+ISRS, hipertermia marcada y clonus inducible sin patrón tónico-clónico estereotipado."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "continuous_gtc_ge_5min",
          "name": "Actividad convulsiva tónico-clónica generalizada continua >=5 min o repetida sin recuperación basal",
          "kind": "sign",
          "frequency": "pathognomonic",
          "phase": "early",
          "is_red_flag": true,
          "lr_pos": {
            "low": 12.0,
            "high": 30.0
          },
          "lr_neg": {
            "low": 0.05,
            "high": 0.15
          },
          "independence_group": "ictal_semiology",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ILAE_SE_2015",
          "clinical_pearl": "Criterio operacional ILAE (t1): nunca esperar confirmación por EEG para iniciar 1.ª línea."
        },
        {
          "id": "unresponsive_coma_post_motor",
          "name": "Coma persistente >20–30 min tras cese de sacudidas motoras (sospecha de estatus no convulsivo)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 3.0,
            "high": 6.0
          },
          "lr_neg": {
            "low": 0.3,
            "high": 0.55
          },
          "independence_group": "postictal_state",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "AES_SE_2016",
          "clinical_pearl": "Obliga a EEG urgente para descartar estatus sutil/no convulsivo."
        },
        {
          "id": "airway_hypoxia_autonomic_instability",
          "name": "Compromiso de vía aérea, hipoxemia, hipertensión/taquicardia inicial o hipertermia",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": true,
          "lr_pos": {
            "low": 1.8,
            "high": 3.2
          },
          "lr_neg": {
            "low": 0.45,
            "high": 0.7
          },
          "independence_group": "systemic_compromise",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "C",
          "evidence_origin": "expert_calibrated",
          "source_ref": "AES_SE_2016",
          "clinical_pearl": "La fase descompensada (>30 min) cursa con hipotensión, acidosis láctica y rabdomiólisis."
        },
        {
          "id": "lateral_tongue_biting_cyanosis",
          "name": "Mordedura lateral de lengua y cianosis ictal",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 4.5,
            "high": 9.5
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.85
          },
          "independence_group": "ictal_semiology",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Brigo_Seizure_2012",
          "clinical_pearl": "Alta especificidad frente a síncope convulsivo o PNES (donde la mordedura suele ser en la punta)."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.03,
        "treat_threshold": 0.25,
        "is_time_critical_empiric": true,
        "rationale": "Cada minuto de retraso en estatus convulsivo aumenta la refractariedad y mortalidad neuronal (t1=5 min, t2=30 min): se trata de forma inmediata ante sospecha clínica sólida mientras se estudia la etiología."
      },
      "pretest_priors_by_setting": {
        "emergency": {
          "low": 0.25,
          "high": 0.5
        },
        "ward": {
          "low": 0.15,
          "high": 0.35
        },
        "icu": {
          "low": 0.2,
          "high": 0.45
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "emergency": 45.0,
          "ward": 45.0,
          "icu": 48.0
        },
        "fn_catastrophic_k": 90.0,
        "fp_catastrophic_k": 45.0,
        "delay_rate_per_hour_by_setting": {
          "emergency": 1.4,
          "ward": 1.4,
          "icu": 1.4
        },
        "acute_instability_delay_rate_per_hour": 2.0,
        "acute_instability_red_flag_ids": [
          "continuous_gtc_ge_5min",
          "airway_hypoxia_autonomic_instability"
        ],
        "l_anchor_full_clu": 10.0,
        "l_anchor_emp_clu": 1.0,
        "default_tx_harm_full_clu": 12.0,
        "default_tx_harm_emp_clu": 1.5,
        "gamma_stop": 1.0
      },
      "mandatory_stat_actions": [
        {
          "id": "bedside_capillary_glucose",
          "name": "Glucemia capilar inmediata (minuto 0–2)",
          "category": "mimic_ruleout",
          "reason_es": "OBLIGATORIO minuto 0: si <70 mg/dL administrar Tiamina 100 mg IV + Dextrosa 50% IV (hipoglucemia es refractaria a anticonvulsivantes).",
          "turnaround_hours": 0.03,
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "stat_electrolytes_aed_levels_labs",
          "name": "Panel urgente: Na+, Ca2+, Mg2+, albúmina, función renal/hepática, plaquetas y TDM anticonvulsivantes",
          "category": "rx_safety_baseline",
          "reason_es": "Detecta hiponatremia/infradosificación y corrige fenitoína/valproato libre en hipoalbuminemia.",
          "turnaround_hours": 0.75,
          "feeds_pascal_rx_labs": [
            "sodium_meq_l",
            "magnesium_mg_dl",
            "potassium_meq_l",
            "albumin_g_dl",
            "platelets_k",
            "gfr_ml_min"
          ]
        },
        {
          "id": "head_ct_stat",
          "name": "TC de encéfalo sin contraste urgente (tras estabilización)",
          "category": "mimic_ruleout",
          "reason_es": "Descarta hemorragia intracraneal o lesión ocupante de espacio tras control inicial ABC/1L.",
          "turnaround_hours": 0.5,
          "feeds_pascal_rx_labs": []
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "bedside_capillary_glucose",
          "name": "Glucemia capilar inmediata (minuto 0–2)",
          "category": "bedside_physical",
          "role": "etiology_identification",
          "hypothesis_purpose": "Identificar o excluir hipoglucemia inmediatamente reversible en todo paciente convulsionando.",
          "expected_findings": "Glucemia <70 mg/dL indica administrar tiamina 100 mg IV + dextrosa 50% IV de inmediato.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AES_SE_2016",
          "turnaround_hours": 0.03,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.01,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "metabolic_stat",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "No descarta epilepsia estructural; es un paso obligatorio de estabilización inicial.",
          "guideline_refs": [
            "AES_SE_2016"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "continuous_or_stat_eeg",
          "name": "Electroencefalograma (EEG) urgente o continuo",
          "category": "electrophysiology",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar actividad ictal electrográfica, descartar PNES y detectar estatus no convulsivo en pacientes que no recuperan conciencia.",
          "expected_findings": "Descargas epileptiformes continuas o rítmicas >2.5 Hz con evolución espacio-temporal (criterios de Salzburgo).",
          "sensitivity": {
            "low": 0.85,
            "high": 0.95
          },
          "specificity": {
            "low": 0.92,
            "high": 0.98
          },
          "lr_pos": {
            "low": 10.6,
            "high": 45.0
          },
          "lr_neg": {
            "low": 0.05,
            "high": 0.16
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ILAE_SE_2015",
          "turnaround_hours": 1.0,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.15,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "neurophysiology",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Nunca debe retrasar el inicio de 1.ª ni 2.ª línea farmacológica en el estatus convulsivo manifiesto.",
          "guideline_refs": [
            "ILAE_SE_2015",
            "AES_SE_2016"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "stat_electrolytes_aed_levels_labs",
          "name": "Panel urgente: Na+, Ca2+, Mg2+, albúmina, función renal/hepática, hemograma y niveles séricos de anticonvulsivantes (TDM)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Detectar causa metabólica (hiponatremia), infradosificación/interacción (valproato o fenitoína subterapéutica) y guiar seguridad en PASCAL Concomitant.",
          "expected_findings": "Na+, Mg2+, albúmina (para corregir fenitoína libre), plaquetas, transaminasas y niveles séricos de valproato/fenitoína.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AES_SE_2016",
          "turnaround_hours": 0.75,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "rx_safety_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "En hipoalbuminemia la fenitoína total subestima la fracción libre tóxica (Rowland-Tozer / Sheiner-Tozer).",
          "guideline_refs": [
            "AES_SE_2016"
          ],
          "feeds_pascal_rx_labs": [
            "sodium_meq_l",
            "magnesium_mg_dl",
            "potassium_meq_l",
            "albumin_g_dl",
            "platelets_k",
            "gfr_ml_min"
          ]
        },
        {
          "id": "head_ct_stat",
          "name": "TC de encéfalo sin contraste urgente (tras estabilización)",
          "category": "imaging",
          "role": "etiology_identification",
          "hypothesis_purpose": "Identificar hemorragia intracraneal, ACV isquémico extenso, lesión ocupante de espacio o edema cerebral.",
          "expected_findings": "Descarte de hemorragia o efecto de masa antes de eventual punción lumbar.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AES_SE_2016",
          "turnaround_hours": 0.5,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "emergency",
            "icu"
          ],
          "independence_group": "neuroimaging",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Sensibilidad baja para encefalitis autoinmune o lesiones corticales sutiles (requieren RM cerebral posterior).",
          "guideline_refs": [
            "AES_SE_2016"
          ],
          "feeds_pascal_rx_labs": []
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "ilae_2015_cse",
          "name": "Definición Operacional ILAE 2015 de Estatus Epiléptico Convulsivo",
          "source_guideline_ref": "ILAE_SE_2015",
          "criteria_type": "categorical_rules",
          "summary": "Establece el umbral t1 (>=5 min de crisis tónico-clónica continua o crisis recurrentes sin recuperación de conciencia) para iniciar tratamiento emergente, y t2 (>=30 min) para daño neuronal irreversible.",
          "items": [
            {
              "id": "seizure_duration_ge_5min",
              "label": "Crisis tónico-clónica generalizada continua >=5 minutos (t1)",
              "group": "t1_trigger",
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "continuous_gtc_ge_5min",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "continuous_gtc_ge_5min",
                  "state": "absent"
                }
              }
            },
            {
              "id": "recurrent_seizures_no_recovery",
              "label": ">=2 crisis convulsivas consecutivas sin recuperación de la conciencia basal entre ellas",
              "group": "t1_trigger"
            },
            {
              "id": "persists_after_1L_2L",
              "label": "Persistencia de crisis tras 1.ª línea (benzodiacepina adecuada) y 2.ª línea (anticonvulsivante IV)",
              "group": "refractory"
            }
          ],
          "evaluation_rules": [
            {
              "classification": "REFRACTORY_SE",
              "label": "Estatus Epiléptico REFRACTARIO (RSE)",
              "group_requirements": [
                {
                  "group": "t1_trigger",
                  "min_count": 1
                },
                {
                  "group": "refractory",
                  "min_count": 1
                }
              ],
              "clinical_action": "Ingreso inmediato a UCI, intubación orotraqueal, infusión anestésica continua (3.ª línea) y monitoreo EEG continuo."
            },
            {
              "classification": "CONVULSIVE_SE_CONFIRMED",
              "label": "Estatus Epiléptico Convulsivo CONFIRMADO (>=t1)",
              "group_requirements": [
                {
                  "group": "t1_trigger",
                  "min_count": 1
                }
              ],
              "clinical_action": "Ejecutar algoritmo AES tiempo-dependiente: estabilización ABC + glucemia + 1.ª línea benzodiacepina inmediata (0–5 min) -> 2.ª línea IV (20–40 min)."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Tras t2 (30 min) se produce descompensación autonómica, hipotensión, acidosis láctica grave, rabdomiólisis, hipertermia, edema cerebral y necrosis neuronal excitotóxica con mortalidad >30–50%.",
        "expected_course_treated": "Con benzodiacepina en dosis plena en los primeros 5–10 minutos, el 60–75% cede en fase temprana; de los establecidos que reciben 2.ª línea (ESETT), ~45–47% alcanza cese clínico sostenido a los 60 minutos.",
        "response_milestones": [
          {
            "timeframe": "Minuto 5–10 (Fase 1L)",
            "expected_markers": "Cese completo de actividad motora convulsiva tras dosis adecuada de benzodiacepina.",
            "action_if_no_response": "Repetir 2.ª dosis de benzodiacepina si corresponde y preparar inmediatamente carga IV de 2.ª línea (no demorar)."
          },
          {
            "timeframe": "Minuto 20–40 (Fase 2L)",
            "expected_markers": "Cese sostenido de crisis tras carga IV de Levetiracetam, Valproato o Fenitoína/Fosfenitoína.",
            "action_if_no_response": "Declarar Estatus Refractario -> asegurar vía aérea, traslado a UCI, iniciar infusión anestésica (3.ª línea) y EEG continuo."
          },
          {
            "timeframe": "Hora 1–24",
            "expected_markers": "Recuperación progresiva del estado de conciencia y control etiológico (infección, electrolitos, TDM).",
            "action_if_no_response": "EEG continuo urgente para descartar estatus epiléptico no convulsivo."
          }
        ],
        "stages_or_phenotypes": [
          "Estatus temprano (5–20 min): máxima sensibilidad a benzodiacepinas (1.ª línea)",
          "Estatus establecido (20–40 min): requiere carga IV de anticonvulsivante de 2.ª línea",
          "Estatus refractario (>40 min): requiere anestésicos IV + VM + EEG continuo en UCI",
          "Estatus super-refractario (>=24 h tras anestesia o recurrencia al destete)"
        ],
        "complications": [
          {
            "name": "Estatus epiléptico no convulsivo (NCSE) post-control motor",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Falta de despertar progresivo >20–30 min tras terminar las convulsiones visibles."
          },
          {
            "name": "Insuficiencia respiratoria, broncoaspiración e hipotensión (especialmente con fenitoína/anestésicos)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Desaturación, arritmias o hipotensión durante infusión rápida."
          },
          {
            "name": "Rabdomiólisis con lesión renal aguda e hiperpotasemia",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "CK muy elevada, mioglobinuria y elevación de creatinina/K+."
          }
        ],
        "prognosis": "Mortalidad hospitalaria global del 15–22% en adultos (determinada principalmente por la etiología subyacente, edad >65 años y duración hasta control). La rapidez y dosis adecuada en 1.ª línea son los factores modificables de mayor impacto.",
        "escalation_or_hospitalization_criteria": [
          "Todo estatus epiléptico convulsivo exige manejo inmediato en Urgencias y observación hospitalaria",
          "Persistencia tras 1.ª/2.ª línea, necesidad de vía aérea definitiva o inestabilidad hemodinámica -> ingreso inmediato a UCI con EEG continuo"
        ],
        "follow_up_and_monitoring": "Monitoreo cardiorrespiratorio continuo (ECG/TA/SpO2), EEG continuo si no despierta, control de glucemia/Na+/CK/gases, niveles séricos de anticonvulsivantes (TDM) y conciliación de interacciones en PASCAL Concomitant."
      },
      "treatment_schemes": [
        {
          "scenario_id": "cse_adult_stepped_emergency_icu",
          "scenario_label": "Algoritmo Escalonado de Estatus Epiléptico Convulsivo en Adultos (Urgencias / UCI)",
          "care_settings": [
            "emergency",
            "icu"
          ],
          "patient_population": "Adultos con estatus epiléptico convulsivo tónico-clónico (>=5 min)",
          "default_horizon_days": 3,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "cse_1L_benzodiazepine",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Emergente (0–5 min): Lorazepam IV (o Midazolam IM si sin acceso IV)",
              "selection_criteria": "Primera línea absoluta para todo paciente en fase temprana. Si no hay vía IV inmediata, Midazolam 10 mg IM es igualmente eficaz y más rápido (ensayo RAMPART).",
              "non_pharmacological_measures": [
                "ABC: posición de seguridad, oxígeno suplementario, monitoreo cardíaco/SpO2 y acceso IV",
                "Glucemia capilar inmediata: si <70 mg/dL administrar Tiamina 100 mg IV + Dextrosa 50% 50 mL IV"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AES_SE_2016",
                  "recommendation_class": "Level A",
                  "evidence_level": "High",
                  "section_or_note": "Benzodiacepina en dosis plena como terapia inicial obligatoria."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Lorazepam",
                  "inn_en": "lorazepam",
                  "drug_class": "Benzodiacepina (agonista alostérico GABA-A)",
                  "rxcui": "6470",
                  "atc": [
                    "N05BA06"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "0.1 mg/kg IV (máximo 4 mg/dosis) en 1–2 min; puede repetirse 1 vez a los 5 min",
                    "maintenance_dose": "Dosis de rescate agudo (máximo 8 mg total en fase 1L); alternativa sin vía IV: Midazolam 10 mg IM dosis única",
                    "route": "iv",
                    "frequency_label": "Bolo IV inmediato (repetible 1 vez a los 5 min)",
                    "dosing_interval_days": 0.25,
                    "max_daily_dose_text": "8 mg en fase emergente 1L",
                    "duration": {
                      "min_days": 1,
                      "max_days": 1,
                      "label": "Fase aguda 0–20 min"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "Sin ajuste para dosis emergente; vigilar propilenglicol solo en infusiones prolongadas.",
                      "hepatic": "Glucuronidación preservada relativamente; no retrasar dosis inicial.",
                      "elderly_frail": "Vigilar depresión respiratoria e hipotensión, pero no infradosificar durante crisis activa.",
                      "pregnancy_lactation": "Priorizar control inmediato de la crisis (la hipoxia materna es más dañina que la benzodiacepina)."
                    },
                    "administration_notes": "Velocidad máxima 2 mg/min IV; preparar equipo de vía aérea.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Frecuencia respiratoria/SpO2",
                      "Presión arterial",
                      "Cese de convulsiones"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 4.0,
                      "dose_mg_per_kg_day": 0.1,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "status_epilepticus_1L",
                      "indication_criticality": 98.0,
                      "relapse_daily_hazard": 0.15
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; sinergia de depresión respiratoria con opioides (fentanilo)."
                  }
                }
              ]
            },
            {
              "line_id": "cse_2L_valproate",
              "line_kind": "2L_salvage",
              "line_rank": 2,
              "line_label": "2.ª Línea Urgente (20–40 min): Ácido Valproico IV (EVITAR con Carbapenémicos o embarazo)",
              "selection_criteria": "Una de las 3 opciones equivalentes del ensayo ESETT (46% cese). Excelente estabilidad hemodinámica y baja sedación; CONTRAINDICADO con carbapenémicos (Meropenem), hepatopatía grave, enfermedad mitocondrial y mujeres en edad fértil/embarazo si hay alternativa.",
              "non_pharmacological_measures": [
                "Confirmar ausencia de carbapenémico concomitante en PASCAL Concomitant antes de cargar Valproato"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AES_SE_2016",
                  "recommendation_class": "Level U / Strong Consensus",
                  "evidence_level": "High (updated by ESETT 2019)",
                  "section_or_note": "Opción estándar de 2.ª línea junto con Levetiracetam y Fosfenitoína."
                },
                {
                  "guideline_id": "ESETT_SE_2019",
                  "recommendation_class": "Equivalence",
                  "evidence_level": "High",
                  "section_or_note": "Cese a 60 min en 46% vs Levetiracetam 47% vs Fosfenitoína 45%."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Ácido valproico (Valproato sódico)",
                  "inn_en": "valproic acid",
                  "drug_class": "Anticonvulsivante de amplio espectro",
                  "rxcui": "11118",
                  "atc": [
                    "N03AG01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "40 mg/kg IV (máximo 3000 mg) infundido en 10 minutos",
                    "maintenance_dose": "1000–1500 mg/día IV o VO dividido cada 8–12 h tras carga (iniciar a las 6–8 h)",
                    "route": "iv",
                    "frequency_label": "Carga IV en 10 min → mantenimiento c/12 h",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "3000 mg en carga aguda; mantenimiento guiado por TDM",
                    "duration": {
                      "min_days": 3,
                      "max_days": 30,
                      "label": "Estabilización aguda y continuidad según etiología"
                    },
                    "titration_schedule": "Ajustar mantenimiento según nivel sérico valle (50–100 µg/mL, o libre en hipoalbuminemia).",
                    "adjustments": {
                      "renal": "Sin ajuste renal mayor, pero la fracción libre aumenta en uremia/hipoalbuminemia.",
                      "hepatic": "Contraindicado en hepatopatía significativa, trastornos del ciclo de la urea o mutación POLG.",
                      "elderly_frail": "Vigilar hiperamoniemia/encefalopatía y trombocitopenia.",
                      "pregnancy_lactation": "CONTRAINDICADO (alto riesgo teratogénico y deterioro neurocognitivo fetal); usar Levetiracetam."
                    },
                    "administration_notes": "Evitar terminantemente si el paciente recibe Meropenem/Imipenem/Ertapenem.",
                    "tdm_target": "Valproato total 50–100 µg/mL (valproato libre 5–15 µg/mL si albúmina <3.0 g/dL)",
                    "monitoring_parameters": [
                      "TDM valle",
                      "Transaminasas y amonio si encefalopatía",
                      "Plaquetas",
                      "Cruce con carbapenémicos"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "valproate",
                    "medication_order_template": {
                      "daily_dose_mg": 1500.0,
                      "dose_mg_per_kg_day": 20.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "status_epilepticus_2L",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.08
                    },
                    "interaction_watch_notes": "Guardrail duro GR_CARBAPENEM_VALPROATE + SPK_CARBAPENEM_VALPROATE_APEH (desplome 65–83% con Meropenem). TDM mitigable."
                  }
                }
              ]
            },
            {
              "line_id": "cse_2L_phenytoin",
              "line_kind": "2L_salvage",
              "line_rank": 3,
              "line_label": "2.ª Línea Alternativa (20–40 min): Fenitoína / Fosfenitoína IV",
              "selection_criteria": "Alternativa equivalente en 2.ª línea (ESETT 45%). Evitar en bloqueo AV/bradicardia severa, hipotensión marcada o CYP2C9 PM conocido; requiere monitoreo ECG/TA continuo durante la carga.",
              "non_pharmacological_measures": [
                "Monitoreo ECG y presión arterial continuo durante toda la infusión de carga"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AES_SE_2016",
                  "recommendation_class": "Level U / Strong Consensus",
                  "evidence_level": "High (ESETT 2019)",
                  "section_or_note": "Opción establecida de 2.ª línea; preferir Fosfenitoína sobre Fenitoína si está disponible por menor riesgo de extravasación/arritmia."
                },
                {
                  "guideline_id": "CPIC_PGX_GUIDELINES",
                  "recommendation_class": "Strong",
                  "evidence_level": "A",
                  "section_or_note": "En CYP2C9 IM/PM reducir mantenimiento 25–50% por cinética saturable Michaelis–Menten y riesgo neurotóxico."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Fenitoína sódica",
                  "inn_en": "phenytoin",
                  "drug_class": "Anticonvulsivante bloqueante de canales de Na+ (cinética Michaelis–Menten)",
                  "rxcui": "8183",
                  "atc": [
                    "N03AB02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "20 mg/kg IV (máximo 1500 mg) a velocidad <=50 mg/min (<=25 mg/min en ancianos/cardiópatas)",
                    "maintenance_dose": "300 mg/día IV o VO (100 mg c/8 h o dosis única nocturna) iniciando 12 h post-carga",
                    "route": "iv",
                    "frequency_label": "Carga lenta <=50 mg/min → mantenimiento c/8–24 h",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "1500 mg carga; mantenimiento ajustado estrictamente por TDM (cinética no lineal)",
                    "duration": {
                      "min_days": 3,
                      "max_days": 30,
                      "label": "Estabilización aguda; transición según plan neurológico"
                    },
                    "titration_schedule": "Pequeños incrementos (50–100 mg/d) causan saltos desproporcionados por saturación CYP2C9 (Michaelis–Menten).",
                    "adjustments": {
                      "renal": "Sin ajuste de carga, pero la unión a proteínas cae en uremia: monitorizar fenitoína libre (1–2 µg/mL).",
                      "hepatic": "Reducir mantenimiento y monitorizar fracción libre.",
                      "elderly_frail": "Infundir <=25 mg/min por riesgo de hipotensión/bradicardia; vigilar ataxia y delirium.",
                      "pregnancy_lactation": "Teratogénico en uso crónico; preferir Levetiracetam si disponible.",
                      "weight_or_pgx": "CYP2C9 IM/PM: reducir dosis de mantenimiento 25–50% (CPIC). En nutrición enteral continua pausar alimentación (pérdida de absorción)."
                    },
                    "administration_notes": "Diluir SOLO en solución salina 0.9% (precipita en dextrosa). Usar vía segura por riesgo de síndrome del guante púrpura.",
                    "tdm_target": "Fenitoína total 10–20 µg/mL o fenitoína libre 1–2 µg/mL (preferida en UCI/hipoalbuminemia)",
                    "monitoring_parameters": [
                      "ECG y TA durante infusión",
                      "TDM fenitoína libre/total",
                      "Albúmina sérica",
                      "Inducción CYP3A4/UGT"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "phenytoin",
                    "medication_order_template": {
                      "daily_dose_mg": 300.0,
                      "dose_mg_per_kg_day": null,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "status_epilepticus_2L",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.08
                    },
                    "interaction_watch_notes": "Cinética Michaelis–Menten + fuerte inductor CYP3A4 (CONTRAINDICADO con DOAC/Apixabán vía GR_RIFAMPIN_DOAC y colapsa Voriconazol/Isavuconazol)."
                  }
                }
              ]
            },
            {
              "line_id": "cse_2L_levetiracetam",
              "line_kind": "2L_salvage",
              "line_rank": 4,
              "line_label": "2.ª Línea Preferencial en Polimedicados / Embarazo / Meropenem: Levetiracetam IV",
              "selection_criteria": "Equivalente en eficacia (ESETT 47%), mínimo potencial de interacciones PK (sin CYP ni UGT), excelente tolerancia hemodinámica y elección segura cuando el paciente recibe Meropenem, DOAC o está embarazada.",
              "non_pharmacological_measures": [
                "Preparar escalada a 3.ª línea anestésica si persiste actividad ictal tras finalizar la infusión"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESETT_SE_2019",
                  "recommendation_class": "Equivalence / Preferred in DDI-high ICU",
                  "evidence_level": "High",
                  "section_or_note": "47% cese a 60 min sin hipotensión significativa ni interacciones CYP."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Levetiracetam",
                  "inn_en": "levetiracetam",
                  "drug_class": "Anticonvulsivante modulador SV2A",
                  "rxcui": "187832",
                  "atc": [
                    "N03AX14"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "60 mg/kg IV (máximo 4500 mg) infundido en 10–15 minutos",
                    "maintenance_dose": "1000–3000 mg/día IV o VO dividido cada 12 h",
                    "route": "iv",
                    "frequency_label": "Carga IV en 10–15 min → mantenimiento c/12 h",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "4500 mg carga; 3000–4000 mg/día mantenimiento",
                    "duration": {
                      "min_days": 3,
                      "max_days": 30,
                      "label": "Estabilización aguda y mantenimiento según evaluación neurológica"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "Excreción renal predominante: ajustar mantenimiento según TFG (500–1000 mg c/12 h si CrCl 30–50; 250–750 mg c/12 h si <30; suplementar post-HD). Carga completa.",
                      "hepatic": "No requiere ajuste hepático.",
                      "elderly_frail": "Ajustar mantenimiento por TFG; vigilar somnolencia o irritabilidad.",
                      "pregnancy_lactation": "Opción preferida en embarazo por menor riesgo teratogénico."
                    },
                    "administration_notes": "Sin interacciones CYP/P-gp relevantes.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "TFG",
                      "Control clínico/EEG",
                      "Síntomas conductuales en mantenimiento"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 2000.0,
                      "dose_mg_per_kg_day": null,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "status_epilepticus_2L",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.08
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; perfil de interacciones DDI excepcionalmente limpio (excreción renal, sin CYP)."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_CSE_CARBAPENEM_VALPROATE",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "valproate"
          ],
          "trigger_drug_ids": [
            "meropenem"
          ],
          "trigger_atc_prefixes": [
            "J01DH"
          ],
          "trigger_rx_tags": [
            "CARBAPENEM"
          ],
          "message": "CONTRAINDICACIÓN CRÍTICA: En un paciente con estatus epiléptico que recibe carbapenémico (Meropenem), NO usar Ácido Valproico (desplome sérico 65–83% en <48 h, GR_CARBAPENEM_VALPROATE). Elegir Levetiracetam IV.",
          "guideline_ref": "AES_SE_2016"
        },
        {
          "id": "DXGR_CSE_FLUOROQUINOLONE_SEIZURE_THRESH",
          "severity": "CAUTION_MONITOR",
          "trigger_drug_ids": [
            "ciprofloxacin",
            "levofloxacin"
          ],
          "trigger_atc_prefixes": [
            "J01MA"
          ],
          "trigger_rx_tags": [
            "FLUOROQUINOLONE"
          ],
          "message": "Las fluoroquinolonas disminuyen el umbral convulsivo por antagonismo GABA-A; evitar o sustituir si existe alternativa antibiótica en pacientes con estatus epiléptico.",
          "guideline_ref": "AES_SE_2016"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ILAE_SE_2015"
        },
        {
          "type": "GUIDELINE",
          "id": "AES_SE_2016"
        },
        {
          "type": "GUIDELINE",
          "id": "ESETT_SE_2019"
        },
        {
          "type": "GUIDELINE",
          "id": "CPIC_PGX_GUIDELINES"
        },
        {
          "type": "ICD11",
          "id": "8A62"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "789ad8c22300c317",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "copd_acute_exacerbation": {
      "id": "copd_acute_exacerbation",
      "name_es": "Exacerbación Aguda de EPOC (EAEPOC)",
      "name_en": "Acute Exacerbation of COPD (AECOPD)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "CA22.0",
          "title_es": "Enfermedad pulmonar obstructiva crónica con exacerbación aguda",
          "title_en": "Chronic obstructive pulmonary disease with acute exacerbation",
          "chapter_code": "12",
          "chapter_name_es": "Enfermedades del sistema respiratorio",
          "foundation_uri": "http://id.who.int/icd/entity/1496897151"
        },
        "cross_maps": {
          "icd10": [
            "J44.1",
            "J44.0"
          ],
          "snomed_ct": [
            "195951007"
          ],
          "mondo": [
            "MONDO:0005002"
          ],
          "orpha": [],
          "mesh": [
            "D029424"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "EAEPOC",
          "EPOC reagudizado",
          "EPOC exacerbado",
          "Crisis de EPOC"
        ],
        "synonyms_en": [
          "AECOPD",
          "COPD exacerbation"
        ],
        "specialties": [
          "Neumonología",
          "Emergentología",
          "Medicina Interna",
          "Terapia Intensiva"
        ],
        "organ_systems": [
          "Respiratorio"
        ],
        "etiology_category": "multifactorial_idiopathic",
        "temporal_pattern": "acute_on_chronic",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Evento caracterizado por empeoramiento agudo (<14 días) de la disnea, tos y/o esputo (volumen o purulencia) acompañado de inflamación local y sistémica en un paciente con EPOC (Propuesta de Roma / GOLD 2023–2024). Su manejo pivota en oxigenoterapia controlada (meta SpO2 88–92% para evitar empeorar hipercapnia), broncodilatadores de acción corta (SABA/SAMA), corticoide sistémico corto (prednisona 40 mg/d × 5 días), antibiótico dirigido si purulencia o necesidad de soporte ventilatorio, y ventilación no invasiva (VNI) precoz en acidosis respiratoria hipercápnica (pH <=7.35, PaCO2 >=45 mmHg).",
        "fisiopatologia_esencial": "Infecciones virales o bacterianas (H. influenzae, S. pneumoniae, M. catarrhalis, P. aeruginosa en EPOC grave) o contaminantes desencadenan inflamación bronquial aguda, broncoespasmo, hipersecreción mucosa e hiperinsuflación dinámica (atrapamiento aéreo), elevando el trabajo respiratorio hasta producir fatiga muscular e hipoventilación alveolar hipercápnica.",
        "epidemiologia_clave": "Tercera causa global de mortalidad; las exacerbaciones graves que requieren internación presentan mortalidad intrahospitalaria del 5–10% y hasta 25% al año. En LATAM, la exposición a humo de biomasa/leña explica 25–35% de la EPOC en no fumadores.",
        "factores_de_riesgo": [
          "Tabaquismo acumulado (>=10–20 paquetes-año) o exposición crónica a biomasa/leña (clave en LATAM)",
          "Antecedente de >=2 exacerbaciones moderadas o >=1 hospitalización en el último año",
          "FEV1 basal <50% y mala adherencia o técnica inhalatoria defectuosa",
          "Infecciones respiratorias estacionales (influenza, VSR, rinovirus, SARS-CoV-2) y comorbilidad cardíaca"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "TITULACIÓN SEGURA DE OXÍGENO (GOLD Evidencia A): mantener SpO2 en 88–92% (evitar hiperoxia >=95% que empeora el desequilibrio V/Q y precipita narcosis hipercápnica).",
          "La ventilación no invasiva (BiPAP / VNI) es el estándar de oro (Evidencia A) ante acidosis respiratoria (pH <=7.35 y PaCO2 >=45 mmHg a nivel del mar) o fatiga muscular, reduciendo intubación y mortalidad.",
          "Curso corto de corticoide oral (prednisona 40 mg/día × 5 días, ensayo REDUCE) es tan eficaz como 14 días y con menos hiperglucemia e infecciones.",
          "Antes de rotular toda disnea en EPOC como exacerbación simple, descartar SIEMPRE los 3 grandes imitadores/coexistentes: Neumonía (NAC), Insuficiencia Cardíaca y TEP (hasta 15–20% en EAEPOC sin causa clara)."
        ],
        "trampas_diagnosticas": [
          "Administrar oxígeno de alto flujo sin titulación en ambulancia/guardia provocando acidosis hipercápnica iatrogénica y obnubilación.",
          "Prescribir benzodiacepinas u opioides para 'calmar la ansiedad/disnea' de un EPOC hipercápnico: deprimen el centro respiratorio y precipitan paro respiratorio.",
          "Omitir la radiografía de tórax o el ECG/NT-proBNP: neumotórax, NAC e insuficiencia cardíaca descompensada simulan o coexisten con EAEPOC."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "community_acquired_pneumonia",
            "icd11_code": "CA40.0",
            "name_es": "Neumonía Adquirida en la Comunidad (frecuente coexistencia)",
            "distinguishing_clue": "Consolidación alveolar focal en Rx/ecografía pulmonar, fiebre alta y PCR elevada."
          },
          {
            "disease_id": "heart_failure_reduced_ef",
            "icd11_code": "BD10",
            "name_es": "Insuficiencia Cardíaca Descompensada (IC-FEr / IC-FEp)",
            "distinguishing_clue": "Ortopnea, PVY elevada, líneas B difusas en POCUS y NT-proBNP marcadamente elevado."
          },
          {
            "disease_id": "pulmonary_embolism",
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo Pulmonar Agudo (TEP)",
            "distinguishing_clue": "Disnea súbita con auscultación sin broncoespasmo nuevo significativo o sin respuesta a broncodilatadores."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "known_copd_or_smoking_biomass_history",
          "name": "EPOC documentada o exposición significativa a tabaco/humo de biomasa con disnea basal",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 3.2,
            "high": 5.5
          },
          "lr_neg": {
            "low": 0.12,
            "high": 0.25
          },
          "independence_group": "copd_baseline_substrate",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "GOLD_COPD_2023_2024",
          "clinical_pearl": "Recordar en LATAM interrogar exposición crónica a humo de leña/biomasa además de tabaquismo."
        },
        {
          "id": "worsening_dyspnea_and_sputum_purulence",
          "name": "Aumento agudo (<14 días) de disnea, volumen de esputo y/o cambio a esputo purulento",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0002094",
          "snomed_ct": "267036007",
          "lr_pos": {
            "low": 2.2,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.28,
            "high": 0.46
          },
          "independence_group": "airway_exacerbation_symptoms",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021",
          "clinical_pearl": "La aparición de purulencia del esputo es el criterio cardinal de Anthonisen que respalda agregar antibiótico."
        },
        {
          "id": "diffuse_expiratory_wheezing_prolonged_exp",
          "name": "Sibilancias espiratorias difusas bilaterales y espiración prolongada",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0030828",
          "snomed_ct": "56018004",
          "lr_pos": {
            "low": 2.4,
            "high": 4.2
          },
          "lr_neg": {
            "low": 0.42,
            "high": 0.6
          },
          "independence_group": "bronchospasm_airflow",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "GOLD_COPD_2023_2024",
          "clinical_pearl": "El 'tórax silente' (desaparición de sibilancias con tiraje extremo) anuncia fatiga respiratoria inminente."
        },
        {
          "id": "hypoxemia_spo2_lt_92",
          "name": "Hipoxemia aguda o descenso >=3% desde basal (SpO2 <88–92%)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0012418",
          "snomed_ct": "389087006",
          "loinc_code": "59408-5",
          "lr_pos": {
            "low": 1.7,
            "high": 2.7
          },
          "lr_neg": {
            "low": 0.58,
            "high": 0.78
          },
          "independence_group": "gas_exchange_copd",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021",
          "clinical_pearl": "Titular oxígeno controlado para lograr objetivo SpO2 88–92% (nunca sobreoxigenar)."
        },
        {
          "id": "tachypnea_ge_30",
          "name": "Taquipnea severa (FR >=24–30 rpm)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002789",
          "snomed_ct": "271823003",
          "loinc_code": "9279-1",
          "lr_pos": {
            "low": 1.8,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.82
          },
          "independence_group": "respiratory_mechanics",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021",
          "clinical_pearl": "Criterio de severidad moderada-grave en la Propuesta de Roma (FR >=24)."
        },
        {
          "id": "accessory_muscle_use_or_hypercapnic_drowsiness",
          "name": "Uso de musculatura accesoria, respiración paradójica o somnolencia hipercápnica (flapping)",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.6,
            "high": 4.8
          },
          "lr_neg": {
            "low": 0.68,
            "high": 0.85
          },
          "independence_group": "respiratory_mechanics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "GOLD_COPD_2023_2024",
          "clinical_pearl": "Indicación inmediata de gasometría arterial y ventilación no invasiva (VNI / BiPAP)."
        },
        {
          "id": "tachycardia_gt_100",
          "name": "Taquicardia (FC >=95–100 lpm)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0001649",
          "snomed_ct": "3424008",
          "loinc_code": "8867-4",
          "lr_pos": {
            "low": 1.35,
            "high": 1.9
          },
          "lr_neg": {
            "low": 0.6,
            "high": 0.78
          },
          "independence_group": "cardiopulmonary_stress",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021"
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.04,
        "treat_threshold": 0.68,
        "is_time_critical_empiric": true,
        "rationale": "Los broncodilatadores inhalados y O2 titulado 88–92% tienen bajísimo daño y alto beneficio temprano ante sospecha moderada-alta."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.06,
          "high": 0.14
        },
        "emergency": {
          "low": 0.08,
          "high": 0.16
        },
        "ward": {
          "low": 0.08,
          "high": 0.16
        },
        "icu": {
          "low": 0.06,
          "high": 0.14
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 30.0,
          "emergency": 52.0,
          "ward": 50.0,
          "icu": 68.0
        },
        "fn_catastrophic_k": 3.8,
        "fp_catastrophic_k": 0.8,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.1,
          "emergency": 0.55,
          "ward": 0.45,
          "icu": 1.1
        },
        "acute_instability_delay_rate_per_hour": 4.5,
        "acute_instability_red_flag_ids": [
          "accessory_muscle_use_or_hypercapnic_drowsiness",
          "hypoxemia_spo2_lt_92",
          "tachypnea_ge_30"
        ],
        "l_anchor_full_clu": 11.0,
        "l_anchor_emp_clu": 1.6,
        "default_tx_harm_full_clu": 4.2,
        "default_tx_harm_emp_clu": 1.0,
        "gamma_stop": 0.15
      },
      "mandatory_stat_actions": [
        {
          "id": "aecopd_stat_controlled_o2_and_niv_eval",
          "name": "Oxígeno titulado a SpO2 88–92% + gasometría arterial para evaluar VNI (si pH <=7.35 y PaCO2 >=45 mmHg)",
          "category": "stabilization",
          "trigger_red_flag_ids": [
            "hypoxemia_spo2_lt_92",
            "tachypnea_ge_30",
            "accessory_muscle_use_or_hypercapnic_drowsiness"
          ],
          "reason_es": "Guía GOLD Evidencia A: evitar hiperoxia y detectar acidosis hipercápnica precoz para iniciar VNI (reduce mortalidad e intubación).",
          "turnaround_hours": 0.25,
          "feeds_pascal_rx_labs": [
            "potassium_meq_l",
            "qtc_ms"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "abg_hypercapnia_respiratory_acidosis",
          "name": "Gasometría arterial (pH, PaCO2 y PaO2 — graduación Roma / indicación de VNI)",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Identificar falla ventilatoria hipercápnica aguda (pH <=7.35 y PaCO2 >=45 mmHg a nivel del mar) que define EAEPOC grave e indicación de VNI.",
          "expected_findings": "pH <=7.35 con PaCO2 >=45 mmHg indica acidosis respiratoria aguda; PaCO2 >45 con pH normal sugiere retención crónica compensada.",
          "lr_pos": {
            "low": 2.2,
            "high": 6.5
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.6
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "acute_respiratory_acidosis_ph_le_7_35",
          "default_negative_stratum": "normal_paco2_no_acidosis",
          "is_gold_standard": true,
          "strata": [
            {
              "stratum_id": "normal_paco2_no_acidosis",
              "label": "Sin hipercapnia ni acidosis (PaCO2 <=45 mmHg, pH >7.35)",
              "sslr": {
                "low": 0.35,
                "high": 0.6
              },
              "p_given_disease": 0.35,
              "p_given_no_disease": 0.8
            },
            {
              "stratum_id": "compensated_hypercapnia_gt_45",
              "label": "Hipercapnia compensada (PaCO2 >45 mmHg con pH >7.35)",
              "sslr": {
                "low": 1.8,
                "high": 3.5
              },
              "p_given_disease": 0.35,
              "p_given_no_disease": 0.14
            },
            {
              "stratum_id": "acute_respiratory_acidosis_ph_le_7_35",
              "label": "Acidosis respiratoria aguda (pH <=7.35 y PaCO2 >=45 mmHg — INDICA VNI)",
              "sslr": {
                "low": 3.6,
                "high": 7.5
              },
              "p_given_disease": 0.3,
              "p_given_no_disease": 0.06
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021",
          "turnaround_hours": 0.25,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.15,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "ventilatory_gas_exchange",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "GOLD_COPD_2023_2024"
          ]
        },
        {
          "id": "chest_xray_copd_ruleout_pna_pneumothorax",
          "name": "Radiografía de tórax (hiperinsuflación + descarte de neumonía, neumotórax o edema pulmonar)",
          "category": "imaging",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Documentar atrapamiento aéreo y excluir diagnósticos diferenciales críticos que cambian conducta (neumotórax, NAC, IC).",
          "expected_findings": "Aplanamiento diafragmático, hiperclaridad pulmonar y ausencia de consolidación focal o neumotórax.",
          "sensitivity": {
            "low": 0.62,
            "high": 0.78
          },
          "specificity": {
            "low": 0.65,
            "high": 0.8
          },
          "lr_pos": {
            "low": 1.8,
            "high": 3.5
          },
          "lr_neg": {
            "low": 0.3,
            "high": 0.52
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "GOLD_COPD_2023_2024",
          "turnaround_hours": 0.5,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "thoracic_radiology_copd",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "GOLD_COPD_2023_2024"
          ]
        },
        {
          "id": "crp_blood_eosinophils_aecopd",
          "name": "PCR sérica (mg/L) y recuento de eosinófilos (guía de antibióticos y severidad Roma)",
          "category": "laboratory",
          "role": "severity_stratification",
          "hypothesis_purpose": "Graduar severidad (PCR >=10 mg/L en Propuesta de Roma) y orientar indicación antibiótica (PCR >=40 mg/L apoya etiología bacteriana).",
          "expected_findings": "PCR >=10 mg/L apoya exacerbación moderada-grave; PCR >=40 mg/L refuerza beneficio de antibioticoterapia.",
          "lr_pos": {
            "low": 1.7,
            "high": 3.2
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.6
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "crp_gt_40",
          "default_negative_stratum": "crp_lt_10",
          "strata": [
            {
              "stratum_id": "crp_lt_10",
              "label": "PCR <10 mg/L (leve / baja probabilidad bacteriana)",
              "numeric_min": 0.0,
              "numeric_max": 9.99,
              "sslr": {
                "low": 0.35,
                "high": 0.6
              },
              "p_given_disease": 0.3,
              "p_given_no_disease": 0.68
            },
            {
              "stratum_id": "crp_10_to_40",
              "label": "PCR 10–40 mg/L (criterio Roma de exacerbación moderada)",
              "numeric_min": 10.0,
              "numeric_max": 40.0,
              "sslr": {
                "low": 1.5,
                "high": 2.8
              },
              "p_given_disease": 0.45,
              "p_given_no_disease": 0.22
            },
            {
              "stratum_id": "crp_gt_40",
              "label": "PCR >40 mg/L (alta probabilidad de desencadenante bacteriano / descartar NAC)",
              "numeric_min": 40.01,
              "numeric_max": null,
              "sslr": {
                "low": 1.8,
                "high": 3.6
              },
              "p_given_disease": 0.25,
              "p_given_no_disease": 0.1
            }
          ],
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "Celli_Rome_COPD_AJRCCM_2021",
          "turnaround_hours": 0.75,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "inflammatory_copd",
          "axis_correlation_tier": "same_pathophysiology",
          "guideline_refs": [
            "GOLD_COPD_2023_2024"
          ]
        },
        {
          "id": "aecopd_baseline_ecg_electrolytes_renal",
          "name": "ECG basal, ionograma (K+ por SABA) y glucemia (por corticoides)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Detectar arritmias/isquemia, vigilar hipokalemia por salbutamol en dosis repetidas y QTc previo a fluoroquinolonas.",
          "expected_findings": "K+ sérico, QTc y ritmo cardíaco basal.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "GOLD_COPD_2023_2024",
          "turnaround_hours": 0.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "GOLD_COPD_2023_2024"
          ],
          "feeds_pascal_rx_labs": [
            "potassium_meq_l",
            "qtc_ms",
            "gfr_ml_min"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "rome_gold_aecopd_severity",
          "name": "Clasificación de Severidad de EAEPOC (Propuesta de Roma / GOLD 2023–2024)",
          "source_guideline_ref": "GOLD_COPD_2023_2024",
          "criteria_type": "point_score",
          "summary": "Gradúa severidad objetiva en Leve, Moderada o Grave (hipercapnia + acidosis respiratoria con indicación de VNI).",
          "items": [
            {
              "id": "rome_rr_ge_24",
              "label": "Frecuencia respiratoria >=24 rpm [+1]",
              "group": "moderate_markers",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "rr_bpm",
                      "compare": ">=",
                      "value": 24
                    },
                    {
                      "op": "finding",
                      "id": "tachypnea_ge_30",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "vital",
                  "field": "rr_bpm",
                  "compare": "<",
                  "value": 24
                }
              }
            },
            {
              "id": "rome_hr_ge_95",
              "label": "Frecuencia cardíaca >=95 lpm [+1]",
              "group": "moderate_markers",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "hr_bpm",
                      "compare": ">=",
                      "value": 95
                    },
                    {
                      "op": "finding",
                      "id": "tachycardia_gt_100",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "vital",
                  "field": "hr_bpm",
                  "compare": "<",
                  "value": 95
                }
              }
            },
            {
              "id": "rome_spo2_lt_92",
              "label": "SpO2 en reposo <92% (o caída >=3% del basal) [+1]",
              "group": "moderate_markers",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "hypoxemia_spo2_lt_92",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "hypoxemia_spo2_lt_92",
                  "state": "absent"
                }
              }
            },
            {
              "id": "rome_crp_ge_10",
              "label": "PCR sérica >=10 mg/L [+1]",
              "group": "moderate_markers",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "crp_blood_eosinophils_aecopd",
                  "values": [
                    "crp_10_to_40",
                    "crp_gt_40",
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "crp_blood_eosinophils_aecopd",
                  "values": [
                    "crp_lt_10",
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "rome_acidosis_hypercapnia",
              "label": "Acidosis respiratoria hipercápnica (PaCO2 >45 mmHg y pH <7.35) [+4]",
              "group": "severe_marker",
              "points": 4,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "abg_hypercapnia_respiratory_acidosis",
                  "values": [
                    "acute_respiratory_acidosis_ph_le_7_35",
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "abg_hypercapnia_respiratory_acidosis",
                  "values": [
                    "normal_paco2_no_acidosis",
                    "compensated_hypercapnia_gt_45",
                    "negative"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "AECOPD_SEVERE_NIV",
              "label": "EAEPOC Grave con Acidosis Hipercápnica (>=4 puntos)",
              "min_score": 4,
              "clinical_action": "Iniciar VNI (BiPAP) inmediata, O2 titulado 88–92%, SABA/SAMA, corticoide sistémico 5 d, antibiótico e ingreso a UCI/intermedios."
            },
            {
              "classification": "AECOPD_MODERATE",
              "label": "EAEPOC Moderada (2–3 puntos)",
              "min_score": 2,
              "max_score": 3,
              "clinical_action": "SABA/SAMA + prednisona 40 mg/d × 5 d + antibiótico si esputo purulento; evaluar observación o internación."
            },
            {
              "classification": "AECOPD_MILD",
              "label": "EAEPOC Leve (0–1 punto)",
              "min_score": 0,
              "max_score": 1,
              "clinical_action": "Optimizar broncodilatadores de acción corta ambulatorios y reevaluación en 48 h."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Fatiga diafragmática progresiva, acidosis respiratoria severa, narcosis por CO2, cor pulmonale descompensado y necesidad de ventilación invasiva.",
        "expected_course_treated": "Con broncodilatadores, prednisona 5 d, O2 88–92% y VNI si acidosis, el pH y la FR mejoran en 1–4 horas y la mayoría resuelve en 5–7 días.",
        "response_milestones": [
          {
            "timeframe": "1–2 horas (post-VNI / broncodilatadores)",
            "expected_markers": "Descenso de FR, mejoría de pH (>7.30–7.35), descenso de PaCO2 y mantenimiento de SpO2 88–92%.",
            "action_if_no_response": "Si pH empeora (<7.25), deterioro del sensorio o inestabilidad hemodinámica tras 1–2 h de VNI → intubación orotraqueal."
          },
          {
            "timeframe": "5 días (alta / control ambulatorio)",
            "expected_markers": "Resolución de purulencia y disnea aguda; optimización de terapia inhalada de mantenimiento (LABA/LAMA +/- ICS según eosinófilos).",
            "action_if_no_response": "Descartar TEP oculto, neumonía, IC descompensada o mala técnica inhalatoria."
          }
        ],
        "stages_or_phenotypes": [
          "EAEPOC Leve (ambulatoria con SABA/SAMA)",
          "EAEPOC Moderada (corticoide sistémico 5 d +/- antibiótico por purulencia)",
          "EAEPOC Grave con acidosis hipercápnica (indicación de VNI en guardia/UCI)"
        ],
        "complications": [
          {
            "name": "Acidosis respiratoria severa y narcosis hipercápnica (agravada por hiperoxia o sedantes)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Somnolencia progresiva, flapping y pH <7.25 con PaCO2 >65 mmHg."
          },
          {
            "name": "Arritmias supraventriculares (FA / taquicardia auricular multifocal) y descompensación de VD",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Palpitaciones, hipokalemia post-SABA o edema periférico progresivo."
          }
        ],
        "prognosis": "La VNI precoz reduce mortalidad hospitalaria en ~40–50%; la prevención secundaria (cesación tabáquica, vacunación, rehabilitación pulmonar y LAMA/LABA) reduce nuevas hospitalizaciones.",
        "escalation_or_hospitalization_criteria": [
          "Acidosis respiratoria (pH <=7.35), disnea severa, hipoxemia nueva o falta de respuesta a tratamiento inicial → internación/VNI",
          "Inestabilidad hemodinámica, deterioro del sensorio o fracaso de VNI → UCI"
        ],
        "follow_up_and_monitoring": "Control de técnica inhalatoria, espirometría estable a 4–8 semanas, vacunación (influenza, neumococo, VSR, COVID-19), cesación tabáquica y ajuste de terapia triple si eosinófilos >=300/uL y exacerbaciones frecuentes."
      },
      "treatment_schemes": [
        {
          "scenario_id": "aecopd_moderate_severe_acute",
          "scenario_label": "EAEPOC Moderada a Grave — Broncodilatadores, Corticoide 5 d y Antibiótico Dirigido (GOLD 2023–2024)",
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con EAEPOC moderada o grave (agregar antibiótico si aumento de purulencia + disnea/volumen o necesidad de VNI)",
          "default_horizon_days": 5,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "aecopd_1L_saba_prednisone_doxycycline",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea: Salbutamol/Ipratropio + Prednisona 40 mg VO × 5 d + Doxiciclina (si esputo purulento)",
              "selection_criteria": "Esquema de elección en EAEPOC moderada-grave sin riesgo de Pseudomonas (doxiciclina cubre H. influenzae, M. catarrhalis y atípicos sin prolongar QT).",
              "non_pharmacological_measures": [
                "Oxigenoterapia titulada exclusivamente a objetivo SpO2 88–92%",
                "Ventilación no invasiva (VNI / BiPAP) inmediata si pH <=7.35 con PaCO2 >=45 mmHg o uso severo de musculatura accesoria",
                "Evitar benzodiacepinas y opioides sedantes"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "GOLD_COPD_2023_2024",
                  "recommendation_class": "Evidence A",
                  "evidence_level": "Level A",
                  "section_or_note": "SABA +/- SAMA inhalados, prednisona oral 40 mg/día durante 5 días y antibiótico 5 días cuando existe esputo purulento o requerimiento de VNI."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Doxiciclina",
                  "inn_en": "doxycycline",
                  "drug_class": "Tetraciclina (antibiótico respiratorio sin efecto QTc)",
                  "rxcui": "3640",
                  "atc": [
                    "J01AA02"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "200 mg VO el día 1 (100 mg c/12 h)",
                    "maintenance_dose": "100 mg VO cada 12 horas (200 mg/día)",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 5,
                      "max_days": 5,
                      "label": "5 días (GOLD Evidencia B)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Precaución en hepatopatía grave.",
                      "elderly_frail": "Tomar con abundante agua en posición erguida (evitar esofagitis) y separar >=2 h de calcio/hierro.",
                      "pregnancy_lactation": "Evitar en embarazo (preferir amoxicilina/clavulánico)."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Separación de cationes divalentes (calcio/antiácidos) en Concomitant Pascal",
                      "Mejoría de purulencia a 48–72 h"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "doxycycline",
                    "medication_order_template": {
                      "daily_dose_mg": 200.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "aecopd_purulent_sputum_antibiotic",
                      "indication_criticality": 78,
                      "relapse_daily_hazard": 0.02
                    }
                  }
                },
                {
                  "drug_name_es": "Prednisona",
                  "inn_en": "prednisone",
                  "drug_class": "Corticosteroide sistémico (curso corto 5 días)",
                  "rxcui": "8640",
                  "atc": [
                    "H02AB07"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "40 mg VO cada 24 h (equivalente: metilprednisolona 40 mg IV solo si no tolera VO)",
                    "route": "oral",
                    "frequency_label": "Una vez al día por la mañana",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 5,
                      "max_days": 5,
                      "label": "5 días exactos (no requiere descenso gradual)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Preferir prednisolona/metilprednisolona en cirrosis grave.",
                      "elderly_frail": "Vigilar glucemia y delirium.",
                      "pregnancy_lactation": "Compatible en exacerbación aguda."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Glucemia capilar (riesgo de hiperglucemia/CAD)",
                      "Presión arterial"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 40.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "aecopd_systemic_corticosteroid_5d",
                      "indication_criticality": 88,
                      "relapse_daily_hazard": 0.03
                    }
                  }
                },
                {
                  "drug_name_es": "Salbutamol + Bromuro de ipratropio inhalado",
                  "inn_en": "salbutamol_ipratropium",
                  "drug_class": "Broncodilatador combinado SABA + SAMA",
                  "rxcui": "214199",
                  "atc": [
                    "R03AL02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "2–4 puffs con aerocámara (o nebulización) cada 20 min × 3 dosis en la 1.ª hora",
                    "maintenance_dose": "Cada 4–6 horas según respuesta broncodilatadora",
                    "route": "inhaled",
                    "frequency_label": "Cada 4–6 horas",
                    "dosing_interval_days": 0.25,
                    "duration": {
                      "min_days": 3,
                      "max_days": 7,
                      "label": "Hasta recuperación del broncoespasmo agudo"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar taquicardia, temblor e hipokalemia.",
                      "pregnancy_lactation": "Compatible."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Frecuencia cardíaca",
                      "K+ sérico si dosis frecuentes"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": null,
                      "route": "inhaled",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "aecopd_acute_bronchodilation",
                      "indication_criticality": 95,
                      "relapse_daily_hazard": 0.05
                    }
                  }
                }
              ]
            },
            {
              "line_id": "aecopd_1L_alt_levofloxacin_pseudomonas_risk",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (Riesgo Pseudomonas / EPOC grave / Alergia): Levofloxacino 750 mg/d",
              "selection_criteria": "Pacientes con hospitalización/antibióticos recientes, FEV1 <30%, bronquiectasias o aislamiento previo de Pseudomonas.",
              "guideline_recommendations": [
                {
                  "guideline_id": "GOLD_COPD_2023_2024",
                  "recommendation_class": "Evidence B",
                  "evidence_level": "Level B",
                  "section_or_note": "Fluoroquinolona respiratoria reservada a riesgo de Pseudomonas o fracaso/alergia a primera línea."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Levofloxacino",
                  "inn_en": "levofloxacin",
                  "drug_class": "Fluoroquinolona respiratoria antipseudomónica",
                  "rxcui": "82122",
                  "atc": [
                    "J01MA12"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "750 mg VO o IV cada 24 h",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 5,
                      "max_days": 7,
                      "label": "5–7 días"
                    },
                    "adjustments": {
                      "renal": "ClCr 20–49: 750 mg cada 48 h.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar QTc, tendinopatía (agravada por corticoides sistémicos!) y delirium.",
                      "pregnancy_lactation": "Evitar."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "QTc en ECG",
                      "Separar de calcio/cationes",
                      "Signos de tendinitis (sinergia con prednisona)"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "levofloxacin",
                    "medication_order_template": {
                      "daily_dose_mg": 750.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "aecopd_complicated_pseudomonas_coverage",
                      "indication_criticality": 82,
                      "relapse_daily_hazard": 0.025
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_AECOPD_OPIOID_BZD_RESP_DEPRESSION",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "fentanyl"
          ],
          "trigger_atc_prefixes": [
            "N05BA",
            "N05CD",
            "N02A"
          ],
          "trigger_rx_tags": [
            "BENZODIAZEPINE",
            "OPIOID",
            "CNS_RESP_DEPRESSANT"
          ],
          "message": "Alto riesgo de depresión respiratoria hipercápnica en EAEPOC: evitar benzodiacepinas y opioides sedantes en pacientes con hipercapnia/acidosis respiratoria sin vía aérea protegida.",
          "guideline_ref": "GOLD_COPD_2023_2024"
        },
        {
          "id": "DXGR_AECOPD_DOXY_CATION_CHELATION",
          "severity": "CAUTION_MONITOR",
          "trigger_drug_ids": [
            "calcium_carbonate"
          ],
          "trigger_atc_prefixes": [
            "A12AA"
          ],
          "requires_proposed_drug_ids": [
            "doxycycline",
            "levofloxacin"
          ],
          "trigger_rx_tags": [
            "POLYVALENT_CATION"
          ],
          "message": "Quelación intestinal con cationes polivalentes (calcio, hierro, magnesio): reduce drásticamente la absorción de doxiciclina y levofloxacino; separar administración >=2–4 horas.",
          "guideline_ref": "GOLD_COPD_2023_2024"
        },
        {
          "id": "DXGR_AECOPD_FQ_QT_AND_TENDON",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "amiodarone",
            "ondansetron",
            "quetiapine"
          ],
          "trigger_atc_prefixes": [
            "C01BD01",
            "A04AA01"
          ],
          "requires_proposed_drug_ids": [
            "levofloxacin"
          ],
          "trigger_rx_tags": [
            "QT_KNOWN"
          ],
          "message": "Levofloxacino + prolongador de QTc en EAEPOC (con riesgo simultáneo de hipokalemia por SABA y tendinopatía por prednisona): preferir doxiciclina o betalactámico si no hay riesgo de Pseudomonas.",
          "guideline_ref": "GOLD_COPD_2023_2024"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "GOLD_COPD_2023_2024"
        },
        {
          "type": "PMID",
          "id": "36997202",
          "note": "Agusti et al. GOLD 2023 Executive Summary Eur Respir J"
        },
        {
          "type": "PMID",
          "id": "34672740",
          "note": "Celli et al. The Rome Proposal AJRCCM 2021 (EAEPOC)"
        },
        {
          "type": "ICD11",
          "id": "CA22.0"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "50a49d3193927e49",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "diabetic_ketoacidosis": {
      "id": "diabetic_ketoacidosis",
      "name_es": "Cetoacidosis Diabética (CAD)",
      "name_en": "Diabetic Ketoacidosis (DKA)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "5A22",
          "title_es": "Cetoacidosis diabética",
          "title_en": "Diabetic ketoacidosis",
          "chapter_code": "05",
          "chapter_name_es": "Enfermedades endocrinas, nutricionales o metabólicas",
          "foundation_uri": "http://id.who.int/icd/entity/1497468971"
        },
        "cross_maps": {
          "icd10": [
            "E10.10",
            "E11.10"
          ],
          "snomed_ct": [
            "420422005"
          ],
          "mondo": [
            "MONDO:0005148"
          ],
          "orpha": [],
          "mesh": [
            "D016883"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "CAD",
          "Cetoacidosis diabética",
          "Crisis hiperglucémica cetósica",
          "CAD euglucémica"
        ],
        "synonyms_en": [
          "DKA",
          "Diabetic ketoacidosis",
          "Euglycemic DKA"
        ],
        "specialties": [
          "Emergentología",
          "Endocrinología",
          "Terapia Intensiva",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Endocrino-Metabólico",
          "Renal",
          "Cardiovascular"
        ],
        "etiology_category": "metabolic_endocrine",
        "temporal_pattern": "acute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Emergencia metabólica potencialmente mortal definida por la tríada de hiperglucemia (>=200 mg/dL o antecedente previo de diabetes — incluyendo CAD euglucémica por inhibidores SGLT2), cetonemia (beta-hidroxibutirato >=3.0 mmol/L) y acidosis metabólica con anión gap elevado (pH <7.30 o bicarbonato <18 mEq/L) según el Consenso Internacional ADA/EASD/JBDS 2024. Su tratamiento se basa en reanimación hídrica, reposición crítica de potasio ANTES de insulina si K+ <3.5 mEq/L, insulina regular IV continua y tratamiento del desencadenante.",
        "fisiopatologia_esencial": "La deficiencia absoluta o relativa de insulina combinada con exceso de hormonas contrarreguladoras (glucagón, catecolaminas, cortisol) dispara lipólisis masiva y cetogénesis hepática (ácido beta-hidroxibutírico y acetoacético), causando acidosis metabólica con anión gap alto, diuresis osmótica con deshidratación severa (déficit de 5–8 L) y depleción profunda de potasio corporal total pese a potasemia inicial normal o elevada.",
        "epidemiologia_clave": "Frecuente tanto en diabetes tipo 1 (debut u omisión de insulina) como en diabetes tipo 2 (infección, IAM, uso de iSGLT2 o corticoides); mortalidad <1–2% en centros protocolizados pero >5% en ancianos o sepsis concomitante.",
        "factores_de_riesgo": [
          "Omisión o dosificación insuficiente de insulina / falla de bomba de infusión subcutánea",
          "Infecciones agudas (neumonía, ITU, sepsis — principal desencadenante en 30–50%)",
          "Uso de inhibidores SGLT2 (dapagliflozina, empagliflozina) en ayuno, cirugía o enfermedad aguda (CAD euglucémica)",
          "Infarto agudo de miocardio, ACV, pancreatitis, embarazo o uso de corticoides/antipsicóticos atípicos"
        ],
        "contextos_atencion": [
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "REGLA DE ORO DE SEGURIDAD (ADA/EASD/JBDS 2024): NUNCA iniciar infusión de insulina IV sin conocer antes el K+ sérico. Si K+ <3.5 mEq/L, diferir la insulina y reponer potasio IV (10–20 mEq/h) hasta alcanzar K+ >=3.5 mEq/L para evitar hipokalemia letal y Torsades.",
          "El beta-hidroxibutirato capilar bedside tiene 98.1% de sensibilidad y 78.6% de especificidad (muy superior al 35.1% de cetonas urinarias, que además solo miden acetoacetato y pueden empeorar paradójicamente al resolver la CAD).",
          "El consenso 2024 redujo el corte diagnóstico de glucemia a >=200 mg/dL (o cualquier glucemia si antecedente de diabetes/iSGLT2) para evitar pasar por alto CAD euglucémica.",
          "Al resolver la CAD (pH >=7.30, HCO3 >=18, beta-OHB <0.6 mmol/L), superponer la insulina basal subcutánea 1–2 horas ANTES de suspender la bomba de insulina IV para evitar recaída inmediata."
        ],
        "trampas_diagnosticas": [
          "Descartar CAD porque la glucemia capilar es 165–190 mg/dL en un paciente que toma dapagliflozina/empagliflozina o está embarazada (CAD euglucémica): medir siempre beta-hidroxibutirato y gasometría venosa.",
          "Suspender la infusión de insulina IV cuando la glucemia baja de 200–250 mg/dL mientras persiste la acidosis/cetonemia: lo correcto es AGREGAR dextrosa 5–10% IV y bajar la tasa de insulina a 0.05 U/kg/h hasta cerrar la brecha aniónica.",
          "Administrar ondansetrón u otros prolongadores del QT sin verificar K+ sérico y ECG durante la fase de desplazamiento intracelular de potasio por insulina."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "sepsis_septic_shock",
            "icd11_code": "1G40",
            "name_es": "Sepsis / Acidosis Láctica (frecuente desencadenante coexistente de CAD)",
            "distinguishing_clue": "Acidosis con anión gap por lactato >=4 mmol/L con beta-OHB <1.5 mmol/L; recordar que sepsis y CAD coexisten con frecuencia."
          },
          {
            "disease_id": "acute_coronary_syndrome",
            "icd11_code": "BA41",
            "name_es": "Síndrome Coronario Agudo (puede desencadenar CAD silenciosa en diabéticos)",
            "distinguishing_clue": "ECG isquémico y curva hs-cTn 0h/1h; solicitar siempre ECG basal en todo adulto con CAD."
          },
          {
            "disease_id": null,
            "icd11_code": "5A21",
            "name_es": "Estado Hiperglucémico Hiperosmolar (EHH) / Cetoacidosis Alcohólica",
            "distinguishing_clue": "EHH: glucemia >=600 mg/dL, osmolaridad efectiva >=300–320 mOsm/kg sin acidosis cetósica severa (pH >=7.30)."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "hyperglycemia_ge_200",
          "name": "Hiperglucemia capilar o venosa (>=200 mg/dL)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0003074",
          "snomed_ct": "80394007",
          "loinc_code": "2339-0",
          "lr_pos": {
            "low": 4.5,
            "high": 8.5
          },
          "lr_neg": {
            "low": 0.05,
            "high": 0.14
          },
          "independence_group": "hyperglycemia_glycemic",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "spectrum_overrides": [
            {
              "modifier_key": "pregnancy",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.65,
                "high": 0.95
              },
              "rationale": "En el embarazo la CAD euglucémica es frecuente por mayor captación placentaria de glucosa; una glucemia <200 mg/dL NO descarta CAD."
            }
          ],
          "clinical_pearl": "Corte actualizado a >=200 mg/dL en Consenso ADA/EASD/JBDS 2024; si el paciente usa iSGLT2 o está embarazada, sospechar CAD euglucémica aunque la glucemia sea <200 mg/dL."
        },
        {
          "id": "polyuria_polydipsia_dehydration",
          "name": "Poliuria, polidipsia intensa y signos de deshidratación (mucosas secas, pérdida ponderal aguda)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0000103",
          "snomed_ct": "28442001",
          "lr_pos": {
            "low": 2.2,
            "high": 4.0
          },
          "lr_neg": {
            "low": 0.3,
            "high": 0.5
          },
          "independence_group": "osmotic_diuresis",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Resultado directo de la glucosuria osmótica y depleción de volumen extracelular."
        },
        {
          "id": "nausea_vomiting_abdominal_pain_dka",
          "name": "Náuseas, vómitos repetidos y dolor abdominal difuso (puede simular abdomen agudo)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0002013",
          "snomed_ct": "422587007",
          "lr_pos": {
            "low": 2.0,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.4,
            "high": 0.62
          },
          "independence_group": "ketoacidosis_gi",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Proporcional a la gravedad de la acidosis; suele resolverse en 12–24 h con hidratación e insulina (si persiste, buscar causa quirúrgica o pancreatitis)."
        },
        {
          "id": "tachypnea_ge_30",
          "name": "Respiración de Kussmaul / taquipnea compensadora profunda (FR >=30 rpm)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0002789",
          "snomed_ct": "271823003",
          "loinc_code": "9279-1",
          "lr_pos": {
            "low": 2.0,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "kussmaul_acidosis",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Hiperpnea compensatoria de acidosis metabólica severa (pH <7.20); evitar intubación precipitada que pierda el impulso hiperventilatorio."
        },
        {
          "id": "tachycardia_gt_100",
          "name": "Taquicardia sinusal compensadora (FC >100 lpm)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0001649",
          "snomed_ct": "3424008",
          "loinc_code": "8867-4",
          "lr_pos": {
            "low": 1.5,
            "high": 2.3
          },
          "lr_neg": {
            "low": 0.5,
            "high": 0.72
          },
          "independence_group": "hypovolemia_hemodynamics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Refleja depleción severa de volumen (déficit promedio 100 mL/kg) e incremento catecolaminérgico."
        },
        {
          "id": "hypotension_sbp_lt_90",
          "name": "Hipotensión arterial por hipovolemia severa (PAS <90 mmHg)",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002615",
          "snomed_ct": "45007003",
          "loinc_code": "8480-6",
          "lr_pos": {
            "low": 2.0,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.78,
            "high": 0.92
          },
          "independence_group": "hypovolemia_hemodynamics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Exige expansión inmediata con cristaloides balanceados/SF 0.9% y descartar sepsis o sangrado asociado."
        },
        {
          "id": "acute_confusion",
          "name": "Obnubilación, estupor o coma (GCS <15 — marcador de CAD severa)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001289",
          "snomed_ct": "40917007",
          "loinc_code": "9269-2",
          "lr_pos": {
            "low": 2.1,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.68,
            "high": 0.85
          },
          "independence_group": "metabolic_encephalopathy",
          "axis_correlation_tier": "independent",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "clinical_pearl": "Define CAD severa (junto a pH <7.0 o HCO3 <10) y obliga a ingreso a UCI y vigilancia de edema cerebral."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.02,
        "treat_threshold": 0.72,
        "is_time_critical_empiric": true,
        "rationale": "La hidratación inicial comienza inmediatamente, pero el inicio de insulina IV requiere confirmación de cetonemia/acidosis y K+ sérico >=3.5 mEq/L."
      },
      "pretest_priors_by_setting": {
        "emergency": {
          "low": 0.03,
          "high": 0.08
        },
        "ward": {
          "low": 0.02,
          "high": 0.05
        },
        "icu": {
          "low": 0.06,
          "high": 0.14
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "emergency": 65.0,
          "ward": 58.0,
          "icu": 72.0
        },
        "fn_catastrophic_k": 4.5,
        "fp_catastrophic_k": 1.1,
        "delay_rate_per_hour_by_setting": {
          "emergency": 0.9,
          "ward": 0.7,
          "icu": 1.4
        },
        "acute_instability_delay_rate_per_hour": 5.5,
        "acute_instability_red_flag_ids": [
          "hypotension_sbp_lt_90",
          "acute_confusion",
          "tachypnea_ge_30"
        ],
        "l_anchor_full_clu": 13.0,
        "l_anchor_emp_clu": 2.0,
        "default_tx_harm_full_clu": 5.0,
        "default_tx_harm_emp_clu": 1.3,
        "gamma_stop": 0.15
      },
      "definitional_gate": {
        "criteria_id": "ada_2024_dka_consensus_criteria",
        "required_item_ids": [
          "dka_ketonemia_ge_3",
          "dka_metabolic_acidosis"
        ],
        "gold_standard_item_ids": [
          "dka_ketonemia_ge_3",
          "dka_metabolic_acidosis"
        ],
        "blocking_message_es": "Bloqueo definitorio ADA/EASD/JBDS 2024: confirmar cetonemia (beta-OHB >=3.0 mmol/L) y acidosis metabólica (pH <7.30 o HCO3 <18 mEq/L) antes de confirmar CAD."
      },
      "mandatory_stat_actions": [
        {
          "id": "dka_stat_potassium_before_insulin",
          "name": "Potasemia (K+) sérica + ECG STAT ANTES de iniciar insulina IV (diferir insulina si K+ <3.5 mEq/L)",
          "category": "rx_safety_baseline",
          "trigger_red_flag_ids": [
            "hyperglycemia_ge_200",
            "hypotension_sbp_lt_90",
            "tachypnea_ge_30",
            "acute_confusion"
          ],
          "reason_es": "Consenso ADA/EASD/JBDS 2024: la insulina introduce K+ al espacio intracelular rápidamente; iniciar insulina con K+ <3.5 mEq/L puede provocar arritmia ventricular mortal.",
          "turnaround_hours": 0.15,
          "feeds_pascal_rx_labs": [
            "potassium_meq_l",
            "sodium_meq_l",
            "gfr_ml_min",
            "qtc_ms"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "capillary_beta_hydroxybutyrate",
          "name": "Beta-hidroxibutirato capilar/sérico bedside (mmol/L)",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Cuantificar directamente el principal cuerpo cetónico de la CAD con sensibilidad 98.1% y especificidad muy superior a la tira urinaria.",
          "expected_findings": "<1.5 mmol/L descarta cetosis significativa; 1.5–2.9 mmol/L cetosis moderada; >=3.0 mmol/L criterio diagnóstico de cetonemia en CAD (ADA 2024).",
          "lr_pos": {
            "low": 9.5,
            "high": 22.0
          },
          "lr_neg": {
            "low": 0.015,
            "high": 0.06
          },
          "result_mode": "continuous_cutoffs",
          "default_positive_stratum": "ge_3_0",
          "default_negative_stratum": "lt_1_5",
          "superior_modality_supersedes": [
            "urine_ketones_dipstick"
          ],
          "strata": [
            {
              "stratum_id": "lt_1_5",
              "label": "Negativo / bajo (<1.5 mmol/L)",
              "numeric_min": 0.0,
              "numeric_max": 1.49,
              "sslr": {
                "low": 0.015,
                "high": 0.06
              },
              "p_given_disease": 0.02,
              "p_given_no_disease": 0.78
            },
            {
              "stratum_id": "1_5_to_2_9",
              "label": "Cetosis intermedia (1.5–2.9 mmol/L)",
              "numeric_min": 1.5,
              "numeric_max": 2.99,
              "sslr": {
                "low": 0.5,
                "high": 1.2
              },
              "p_given_disease": 0.12,
              "p_given_no_disease": 0.16
            },
            {
              "stratum_id": "ge_3_0",
              "label": "Cetonemia diagnóstica de CAD (>=3.0 mmol/L)",
              "numeric_min": 3.0,
              "numeric_max": null,
              "sslr": {
                "low": 9.5,
                "high": 22.0
              },
              "p_given_disease": 0.86,
              "p_given_no_disease": 0.06
            }
          ],
          "loinc_code": "53061-8",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Arora_DiabetesCare_2011",
          "turnaround_hours": 0.08,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.03,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "ketonemia",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ADA_EASD_JBDS_DKA_2024"
          ]
        },
        {
          "id": "vbg_ph_bicarbonate_anion_gap",
          "name": "Gasometría venosa (pH, bicarbonato HCO3 y anión gap corregido)",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar y graduar severidad de la acidosis metabólica (Leve/Moderada pH 7.00–7.29 o HCO3 10–17.9; Severa pH <7.00 o HCO3 <10) sin necesidad de punción arterial.",
          "expected_findings": "pH venoso <7.30 y/o HCO3 <18.0 mEq/L con anión gap >12 mEq/L.",
          "lr_pos": {
            "low": 3.5,
            "high": 12.0
          },
          "lr_neg": {
            "low": 0.015,
            "high": 0.06
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "severe_dka_acidosis",
          "default_negative_stratum": "no_acidosis",
          "is_gold_standard": true,
          "strata": [
            {
              "stratum_id": "no_acidosis",
              "label": "Sin acidosis metabólica (pH >=7.30 y HCO3 >=18 mEq/L)",
              "sslr": {
                "low": 0.015,
                "high": 0.06
              },
              "p_given_disease": 0.02,
              "p_given_no_disease": 0.82
            },
            {
              "stratum_id": "mild_mod_dka_acidosis",
              "label": "Acidosis metabólica leve-moderada (pH 7.00–7.29 o HCO3 10–17.9 mEq/L)",
              "sslr": {
                "low": 3.0,
                "high": 6.5
              },
              "p_given_disease": 0.6,
              "p_given_no_disease": 0.14
            },
            {
              "stratum_id": "severe_dka_acidosis",
              "label": "Acidosis metabólica severa (pH <7.00 o HCO3 <10 mEq/L — criterio UCI)",
              "sslr": {
                "low": 6.5,
                "high": 16.0
              },
              "p_given_disease": 0.38,
              "p_given_no_disease": 0.04
            }
          ],
          "loinc_code": "2746-6",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "turnaround_hours": 0.25,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "metabolic_acidosis",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ADA_EASD_JBDS_DKA_2024"
          ]
        },
        {
          "id": "urine_ketones_dipstick",
          "name": "Cetonuria en tira reactiva (nitroprusiato — solo si no hay beta-OHB capilar)",
          "category": "laboratory",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Tamizaje rápido de cetosis cuando no se dispone de tiras capilares de beta-hidroxibutirato.",
          "expected_findings": "Cetonuria >=2+; alta sensibilidad pero baja especificidad (35%) y falsos negativos/positivos en seguimiento.",
          "sensitivity": {
            "low": 0.95,
            "high": 0.99
          },
          "specificity": {
            "low": 0.3,
            "high": 0.42
          },
          "lr_pos": {
            "low": 1.3,
            "high": 1.8
          },
          "lr_neg": {
            "low": 0.04,
            "high": 0.15
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Arora_DiabetesCare_2011",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.01,
          "care_settings": [
            "emergency",
            "ward"
          ],
          "independence_group": "ketonemia",
          "axis_correlation_tier": "same_analyte_or_target",
          "limitations_and_pitfalls": "Superada por beta-hidroxibutirato capilar; NUNCA usar cetonuria para monitorear resolución de CAD.",
          "guideline_refs": [
            "ADA_EASD_JBDS_DKA_2024"
          ]
        },
        {
          "id": "dka_electrolytes_k_na_renal_ecg",
          "name": "Ionograma (K+, Na+ corregido, Cl-), creatinina/TFG, fosfato y ECG basal",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Asegurar K+ >=3.5 mEq/L antes de insulina IV, calcular sodio corregido, evaluar QTc y descartar IAM o infección precipitante.",
          "expected_findings": "K+ basal crítico para guiar reposición, Na+ corregido = Na medido + 1.6 × ((Glucosa - 100)/100), QTc basal.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ADA_EASD_JBDS_DKA_2024",
          "turnaround_hours": 0.25,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ADA_EASD_JBDS_DKA_2024"
          ],
          "feeds_pascal_rx_labs": [
            "potassium_meq_l",
            "sodium_meq_l",
            "gfr_ml_min",
            "qtc_ms"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "ada_2024_dka_consensus_criteria",
          "name": "Criterios Diagnósticos Internacionales de CAD (Consenso ADA / EASD / JBDS 2024)",
          "source_guideline_ref": "ADA_EASD_JBDS_DKA_2024",
          "criteria_type": "categorical_rules",
          "summary": "Exige la presencia simultánea de (D) hiperglucemia >=200 mg/dL o antecedente previo de diabetes/iSGLT2, (K) cetonemia beta-OHB >=3.0 mmol/L y (A) acidosis metabólica pH <7.30 o HCO3 <18 mEq/L.",
          "items": [
            {
              "id": "dka_diabetes_or_hyperglycemia",
              "label": "D: Glucemia >=200 mg/dL O antecedente previo de diabetes (incluye CAD euglucémica por iSGLT2)",
              "group": "dka_triad",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "capillary_glucose_mg_dl",
                      "compare": ">=",
                      "value": 200
                    },
                    {
                      "op": "finding",
                      "id": "hyperglycemia_ge_200",
                      "state": "present"
                    }
                  ]
                }
              }
            },
            {
              "id": "dka_ketonemia_ge_3",
              "label": "K: Cetonemia beta-hidroxibutirato >=3.0 mmol/L (o cetonuria >=2+ si no disponible)",
              "group": "dka_triad",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "capillary_beta_hydroxybutyrate",
                  "values": [
                    "positive",
                    "ge_3_0"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "capillary_beta_hydroxybutyrate",
                  "values": [
                    "negative",
                    "lt_1_5"
                  ]
                }
              }
            },
            {
              "id": "dka_metabolic_acidosis",
              "label": "A: Acidosis metabólica con pH venoso <7.30 y/o bicarbonato sérico <18.0 mEq/L",
              "group": "dka_triad",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "vbg_ph_bicarbonate_anion_gap",
                  "values": [
                    "positive",
                    "mild_mod_dka_acidosis",
                    "severe_dka_acidosis"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "vbg_ph_bicarbonate_anion_gap",
                  "values": [
                    "negative",
                    "no_acidosis"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "DKA_CONFIRMED_ADA_2024",
              "label": "Cetoacidosis Diabética Confirmada (Tríada D-K-A ADA 2024)",
              "required_item_ids": [
                "dka_diabetes_or_hyperglycemia",
                "dka_ketonemia_ge_3",
                "dka_metabolic_acidosis"
              ],
              "clinical_action": "Iniciar protocolo ADA/EASD/JBDS 2024: expansión con cristaloides, verificar K+ (>=3.5 mEq/L antes de insulina IV), suspender iSGLT2/metformina y tratar el factor precipitante."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Acidosis metabólica progresiva severa, deshidratación hiperosmolar, arritmias por trastornos del potasio, shock hipovolémico, edema cerebral, coma y muerte.",
        "expected_course_treated": "Con reanimación hídrica, insulina IV continua y reposición adecuada de K+, la cetonemia desciende >=0.5 mmol/L/h, el bicarbonato sube >=3 mEq/L/h y la CAD resuelve en 12–24 horas.",
        "response_milestones": [
          {
            "timeframe": "1–4 horas",
            "expected_markers": "Descenso de glucemia 50–75 mg/dL/h, descenso de beta-OHB >=0.5 mmol/L/h, K+ mantenido en 4.0–5.0 mEq/L y estabilidad hemodinámica.",
            "action_if_no_response": "Verificar permeabilidad de vía venosa y dilución de bomba de insulina; aumentar tasa de insulina en 1 U/h si beta-OHB no cae."
          },
          {
            "timeframe": "12–24 horas (Criterios de Resolución ADA 2024)",
            "expected_markers": "Glucemia <200 mg/dL, beta-OHB <0.6 mmol/L, pH venoso >=7.30 y bicarbonato >=18 mEq/L con tolerancia oral.",
            "action_if_no_response": "Reevaluar infección oculta, isquemia miocárdica o acidosis hiperclorémica iatrogénica por exceso de NaCl 0.9%."
          }
        ],
        "stages_or_phenotypes": [
          "CAD Leve (pH 7.25–7.30, HCO3 15–18 mEq/L, alerta)",
          "CAD Moderada (pH 7.00–7.24, HCO3 10–14.9 mEq/L, alerta/somnoliento)",
          "CAD Severa (pH <7.00, HCO3 <10 mEq/L, estupor/coma — ingreso obligatorio a UCI)",
          "CAD Euglucémica (glucemia <200 mg/dL — asociada a iSGLT2, embarazo o ayuno)"
        ],
        "complications": [
          {
            "name": "Hipokalemia severa iatrogénica y arritmias ventriculares (Torsades / FV)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "K+ <3.5 mEq/L tras iniciar insulina IV sin reposición previa; ondas U y prolongación QTc en ECG."
          },
          {
            "name": "Hipoglucemia aguda y edema cerebral por corrección osmótica rápida",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Glucemia <70 mg/dL (por no agregar dextrosa cuando glucemia <250) o cefalea/deterioro súbito del sensorio."
          }
        ],
        "prognosis": "Excelente (<1% mortalidad en adultos jóvenes con manejo protocolizado); mayor mortalidad en mayores de 65 años y cuando coexiste sepsis grave o IAM.",
        "escalation_or_hospitalization_criteria": [
          "CAD severa (pH <7.0, HCO3 <10, beta-OHB >6 mmol/L, GCS <12, K+ <3.5 o inestabilidad hemodinámica) → UCI",
          "CAD leve-moderada → guardia monitorizada / cuidados intermedios con controles de ionograma y VBG cada 2–4 h"
        ],
        "follow_up_and_monitoring": "Glucemia capilar horaria, VBG + ionograma + beta-OHB cada 2–4 h hasta resolución; educación diabetológica obligatoria sobre 'días de enfermedad' y prevención de recurrencias antes del alta."
      },
      "treatment_schemes": [
        {
          "scenario_id": "dka_adult_acute_protocol_2024",
          "scenario_label": "Protocolo Agudo de CAD en Adultos (Consenso ADA / EASD / JBDS 2024)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con CAD leve, moderada o severa confirmada",
          "default_horizon_days": 3,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "dka_1L_fluids_insulin_iv_potassium",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Protocolizada: Cristaloides Balanceados IV + Insulina Regular IV (solo si K+ >=3.5) + Cloruro de Potasio IV",
              "selection_criteria": "Estándar de oro en CAD moderada-severa (y leve con intolerancia oral); recordar agregar dextrosa 5–10% IV cuando la glucemia descienda a <=250 mg/dL sin suspender la insulina.",
              "non_pharmacological_measures": [
                "Expansión inicial con cristaloides balanceados (Ringer lactato / Plasma-Lyte) o SF 0.9% 500–1000 mL/h en las primeras 2–4 h, evitando acidosis hiperclorémica",
                "Bicarbonato sódico IV NO recomendado de rutina (considerar SOLO si pH <6.9–7.0 persistente)",
                "Suspender inmediatamente iSGLT2 y metformina; investigar y tratar foco infeccioso/isquémico precipitante"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ADA_EASD_JBDS_DKA_2024",
                  "recommendation_class": "Strong Consensus",
                  "evidence_level": "Grade A",
                  "section_or_note": "Insulina regular IV 0.1 U/kg/h (sin bolo necesario si infusión inmediata) SOLO tras confirmar K+ >=3.5 mEq/L, junto a cristaloides balanceados y reposición guiada de K+."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Insulina regular humana IV",
                  "inn_en": "insulin_regular",
                  "drug_class": "Insulina de acción rápida (infusión IV continua)",
                  "rxcui": "253182",
                  "atc": [
                    "A10AB01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "Sin bolo obligatorio (o 0.1 U/kg IV bolo solo si se prevé retraso en la bomba); DIFERIR si K+ <3.5 mEq/L",
                    "maintenance_dose": "0.1 U/kg/h en infusión IV continua; reducir a 0.05 U/kg/h al agregar dextrosa 5–10% cuando glucemia <=250 mg/dL",
                    "route": "iv",
                    "frequency_label": "Infusión IV continua hasta resolución de cetosis/acidosis",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 1,
                      "max_days": 2,
                      "label": "Hasta pH >=7.30, HCO3 >=18 y beta-OHB <0.6 mmol/L (superponer 1–2 h con insulina SC basal)"
                    },
                    "adjustments": {
                      "renal": "En ERC avanzada vigilar mayor riesgo de hipoglucemia (menor aclaramiento renal de insulina).",
                      "hepatic": "Vigilar hipoglucemia por menor reserva de glucógeno.",
                      "elderly_frail": "Vigilar estrictamente balance hídrico y potasemia.",
                      "pregnancy_lactation": "Tratamiento de elección (no cruza placenta); vigilancia fetal continua."
                    },
                    "tdm_target": "Caída de glucemia 50–75 mg/dL/h y beta-OHB >=0.5 mmol/L/h; mantener glucemia 150–200 mg/dL hasta cerrar acidosis",
                    "monitoring_parameters": [
                      "Glucemia capilar cada 1 h",
                      "K+, VBG y beta-OHB cada 2–4 h"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": null,
                      "route": "iv",
                      "infusion_mode": "continuous",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "diabetic_ketoacidosis_iv_insulin",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.15
                    },
                    "interaction_watch_notes": "Protegida automáticamente por Matriz Tier-2 ATC (A10A -> INSULIN) con alerta de hipokalemia severa si coexiste diurético de asa."
                  }
                },
                {
                  "drug_name_es": "Cloruro de potasio IV (KCl)",
                  "inn_en": "potassium_chloride",
                  "drug_class": "Reposición electrolítica crítica",
                  "rxcui": "8591",
                  "atc": [
                    "B05XA01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "Si K+ <3.5 mEq/L: 10–20 mEq/h IV ANTES de iniciar insulina",
                    "maintenance_dose": "Si K+ 3.5–5.0 mEq/L: agregar 20–30 mEq por cada litro de fluido IV (meta K+ 4.0–5.0 mEq/L); suspender si K+ >5.0 mEq/L y recontrolar en 2 h",
                    "route": "iv",
                    "frequency_label": "Infusión IV en cada litro de hidratación",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 1,
                      "max_days": 2,
                      "label": "Durante toda la infusión de insulina IV tras asegurar diuresis"
                    },
                    "adjustments": {
                      "renal": "En oliguria/AKI reducir cautelosamente y monitorizar K+ cada 1–2 h con ECG continuo.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Monitorización ECG continua si tasa >10 mEq/h.",
                      "pregnancy_lactation": "Esencial y seguro."
                    },
                    "tdm_target": "K+ sérico 4.0–5.0 mEq/L",
                    "monitoring_parameters": [
                      "K+ sérico cada 2 h",
                      "ECG continuo",
                      "Diuresis"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": null,
                      "route": "iv",
                      "infusion_mode": "continuous",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "dka_potassium_replacement",
                      "indication_criticality": 98,
                      "relapse_daily_hazard": 0.1
                    }
                  }
                }
              ]
            },
            {
              "line_id": "dka_adj_ondansetron_refractory_emesis",
              "line_kind": "adjunctive",
              "line_rank": 2,
              "line_label": "Adyuvante Sintomático: Ondansetrón IV (solo en vómitos incoercibles, tras verificar K+ y QTc)",
              "selection_criteria": "Pacientes con CAD y náuseas/vómitos refractarios que impiden la transición oral o empeoran depleción de volumen/K+; obligatorio revisar K+ y fármacos QT en Concomitant Pascal.",
              "guideline_recommendations": [
                {
                  "guideline_id": "ADA_EASD_JBDS_DKA_2024",
                  "recommendation_class": "Conditional Adjunct",
                  "evidence_level": "Grade C",
                  "section_or_note": "Soporte sintomático de emesis refractaria vigilando prolongación de QTc en contexto de desplazamiento de K+ por insulina."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Ondansetrón",
                  "inn_en": "ondansetron",
                  "drug_class": "Antiemético antagonista 5-HT3 (QT_KNOWN)",
                  "rxcui": "26225",
                  "atc": [
                    "A04AA01"
                  ],
                  "role_in_regimen": "adjunctive",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "4 mg IV lento cada 8 horas PRN (máximo 12–16 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 8 horas PRN",
                    "dosing_interval_days": 0.333,
                    "max_daily_dose_text": "16 mg/día (dosis única máxima IV 4–8 mg)",
                    "duration": {
                      "min_days": 1,
                      "max_days": 2,
                      "label": "Solo durante fase aguda de emesis refractaria"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Máximo 8 mg/día en insuficiencia hepática grave (Child-Pugh C).",
                      "elderly_frail": "Vigilar QTc y K+ sérico.",
                      "pregnancy_lactation": "Usar solo si vómitos incoercibles tras evaluar alternativas."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "QTc en ECG (<500 ms)",
                      "Potasemia >=3.5–4.0 mEq/L",
                      "Cruce QT_KNOWN en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "ondansetron",
                    "medication_order_template": {
                      "daily_dose_mg": 12.0,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "dka_refractory_nausea_vomiting",
                      "indication_criticality": 40,
                      "relapse_daily_hazard": 0.005
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: alerta acumulación de carga QT_KNOWN (amiodarona, claritromicina, levofloxacino) en terreno de alto riesgo de hipokalemia."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_DKA_SGLT2_EUGLYCEMIC",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [],
          "trigger_atc_prefixes": [
            "A10BK"
          ],
          "trigger_rx_tags": [
            "SGLT2_INHIBITOR"
          ],
          "message": "Suspender inmediatamente inhibidores SGLT2 (dapagliflozina/empagliflozina/canagliflozina): precipitan y prolongan la cetogénesis y causan CAD euglucémica (ADA/EASD/JBDS 2024).",
          "guideline_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "id": "DXGR_DKA_METFORMIN_LACTIC_ACIDOSIS",
          "severity": "AVOID",
          "trigger_drug_ids": [],
          "trigger_atc_prefixes": [
            "A10BA02"
          ],
          "trigger_rx_tags": [
            "METFORMIN"
          ],
          "message": "Suspender temporalmente metformina durante CAD aguda, deshidratación o AKI: riesgo elevado de acidosis láctica asociada a metformina (MALA).",
          "guideline_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "id": "DXGR_DKA_LOOP_DIURETIC_HYPOKALEMIA",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "furosemide"
          ],
          "trigger_atc_prefixes": [
            "C03CA"
          ],
          "trigger_rx_tags": [
            "LOOP_DIURETIC"
          ],
          "message": "Diurético de asa (furosemida) en CAD: agrava la deshidratación osmótica y precipita hipokalemia grave durante la infusión de insulina IV. Suspender salvo sobrecarga hídrica demostrada.",
          "guideline_ref": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "id": "DXGR_DKA_QT_STACK_HYPOKALEMIA",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "amiodarone",
            "clarithromycin",
            "levofloxacin",
            "quetiapine"
          ],
          "trigger_atc_prefixes": [
            "C01BD01",
            "J01FA",
            "J01MA"
          ],
          "requires_proposed_drug_ids": [
            "ondansetron"
          ],
          "trigger_rx_tags": [
            "QT_KNOWN"
          ],
          "message": "Alto riesgo de Torsades de Pointes: ondansetrón + fármaco prolongador del QT durante terapia insulínica en CAD (desplazamiento rápido de K+ intracelular). Confirmar K+ >=4.0 mEq/L y QTc <470 ms.",
          "guideline_ref": "ADA_EASD_JBDS_DKA_2024"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ADA_EASD_JBDS_DKA_2024"
        },
        {
          "type": "PMID",
          "id": "39052901",
          "note": "Umpierrez et al. Diabetes Care 2024 (Consenso ADA/EASD/JBDS Crisis Hiperglucémicas)"
        },
        {
          "type": "PMID",
          "id": "21307381",
          "note": "Arora et al. Diabetes Care 2011 (DTA beta-hidroxibutirato capilar vs cetonuria en urgencias)"
        },
        {
          "type": "ICD11",
          "id": "5A22"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "ddc3270d67ba3ba6",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "heart_failure_preserved_ef": {
      "id": "heart_failure_preserved_ef",
      "name_es": "Insuficiencia Cardíaca con Fracción de Eyección Preservada (IC-FEp)",
      "name_en": "Heart Failure with Preserved Ejection Fraction (HFpEF)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "BD10",
          "title_es": "Insuficiencia cardíaca congestiva (con FEVI preservada >=50%)",
          "title_en": "Congestive heart failure (preserved LVEF >=50%)",
          "chapter_code": "11",
          "chapter_name_es": "Enfermedades del sistema circulatorio",
          "foundation_uri": "http://id.who.int/icd/entity/1420933737"
        },
        "cross_maps": {
          "icd10": [
            "I50.3",
            "I50.32",
            "I50.9"
          ],
          "snomed_ct": [
            "418304008",
            "42343007"
          ],
          "mondo": [
            "MONDO:0005252"
          ],
          "orpha": [],
          "mesh": [
            "D006333"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "IC-FEp",
          "Insuficiencia cardíaca diastólica",
          "Falla cardíaca con FEVI preservada"
        ],
        "synonyms_en": [
          "HFpEF",
          "Diastolic heart failure"
        ],
        "specialties": [
          "Cardiología",
          "Medicina Interna",
          "Medicina Familiar",
          "Emergentología"
        ],
        "organ_systems": [
          "Cardiovascular",
          "Renal",
          "Endocrino-Metabólico"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "acute_on_chronic",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Síndrome clínico de insuficiencia cardíaca con fracción de eyección ventricular izquierda preservada (FEVI >=50%) acompañado de evidencia objetiva de anomalías estructurales y/o funcionales compatibles con disfunción diastólica y elevación de presiones de llenado del VI (en reposo o esfuerzo). Representa actualmente alrededor del 50% de todas las insuficiencias cardíacas. El enfoque ESC 2023 / AHA 2022 pivota en inhibidores SGLT2 (Clase I Nivel A — Empagliflozina/Dapagliflozina), diuréticos de asa para euvolemia, búsqueda activa de imitadores tratables (amiloidosis TTR, miocardiopatía hipertrófica, pericarditis constrictiva) y manejo agresivo de comorbilidades cardiometabólicas (HTA, obesidad, FA).",
        "fisiopatologia_esencial": "La inflamación microvascular coronaria impulsada por comorbilidades (hipertensión, obesidad, diabetes, fibrilación auricular, edad avanzada) induce rigidez pasiva miocárdica, alteración de la relajación activa (disfunción diastólica), remodelado auricular izquierdo e incremento desproporcionado de la presión de llenado ventricular ante mínimos aumentos de precarga o esfuerzo.",
        "epidemiologia_clave": "Constituye >=50% de los casos incidentes de insuficiencia cardíaca en mayores de 65 años, con mayor prevalencia en mujeres, hipertensos de larga data, obesidad y fibrilación auricular; su tasa de rehospitalización y mortalidad iguala prácticamente a la de IC-FEr.",
        "factores_de_riesgo": [
          "Hipertensión arterial crónica de larga evolución (hipertrofia ventricular izquierda concéntrica)",
          "Obesidad (IMC >=30 kg/m2) y diabetes mellitus tipo 2",
          "Fibrilación auricular paroxística o persistente (el predictor más fuerte del puntaje H2FPEF)",
          "Edad avanzada (>60–65 años), enfermedad renal crónica y apnea obstructiva del sueño"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "ESC 2023 Update (Clase I, Nivel A): Empagliflozina o Dapagliflozina 10 mg/día reducen el compuesto de muerte cardiovascular y hospitalización por IC en todo el espectro de FEVI >=50%, con o sin diabetes.",
          "TRAMPA DE LA OBESIDAD EN IC-FEp: hasta el 20–30% de los pacientes con IC-FEp y obesidad (IMC >=30) tienen NT-proBNP falsamente normal (<125 pg/mL) por aumento del aclaramiento y menor estrés parietal; usar puntaje H2FPEF y ecocardiograma Doppler.",
          "Descartar activamente 'imitadores específicos' antes de rotular IC-FEp idiopática: amiloidosis cardíaca por transtiretina (túnel carpiano bilateral, bajo voltaje ECG con HVI), estenosis aórtica, pericarditis constrictiva o cardiopatía isquémica.",
          "Evitar SIEMPRE AINEs (ibuprofeno) y exceso de corticoides sistémicos: precipitan retención hidrosalina, resistencia diurética y lesión renal aguda."
        ],
        "trampas_diagnosticas": [
          "Descartar IC-FEp únicamente porque el NT-proBNP es <125 pg/mL en un paciente obeso (IMC >=30) con disnea de esfuerzo y FA.",
          "Suponer que una 'FEVI normal (60%)' en el ecocardiograma descarta insuficiencia cardíaca: en IC-FEp la FEVI es >=50% por definición y el diagnóstico reposa en llenado diastólico (E/e', AI, PSAP) y congestión.",
          "Prescribir vasodilatadores agresivos o depleción excesiva de volumen en ventrículos pequeños muy rígidos provocando hipotensión severa y empeoramiento renal."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "heart_failure_reduced_ef",
            "icd11_code": "BD10",
            "name_es": "Insuficiencia Cardíaca con FEVI Reducida (IC-FEr)",
            "distinguishing_clue": "Síndrome clínico superponible; el ecocardiograma discrimina de forma mutuamente excluyente (FEVI <=40% vs >=50%)."
          },
          {
            "disease_id": "copd_acute_exacerbation",
            "icd11_code": "CA22.0",
            "name_es": "Exacerbación Aguda de EPOC / Neumopatía crónica",
            "distinguishing_clue": "Sibilancias espiratorias difusas, esputo purulento, espirometría obstructiva; frecuentemente coexiste con IC-FEp."
          },
          {
            "disease_id": "pulmonary_embolism",
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo Pulmonar Agudo (TEP)",
            "distinguishing_clue": "Disnea súbita con hipoxemia y dilatación aguda del VD sin congestión pulmonar izquierda ni hipertrofia concéntrica."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "orthopnea",
          "name": "Ortopnea (disnea en decúbito que alivia al incorporarse)",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0012764",
          "snomed_ct": "62744007",
          "lr_pos": {
            "low": 1.9,
            "high": 2.7
          },
          "lr_neg": {
            "low": 0.62,
            "high": 0.78
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Síntoma de aumento de presión venocapilar pulmonar compartido con IC-FEr."
        },
        {
          "id": "paroxysmal_nocturnal_dyspnea",
          "name": "Disnea paroxística nocturna",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0031161",
          "snomed_ct": "55442000",
          "lr_pos": {
            "low": 2.1,
            "high": 3.3
          },
          "lr_neg": {
            "low": 0.66,
            "high": 0.8
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005"
        },
        {
          "id": "elevated_jvp_hepatojugular",
          "name": "Ingurgitación yugular (PVY >8 cm H2O) o reflujo hepatoyugular positivo",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0001053",
          "snomed_ct": "271653009",
          "lr_pos": {
            "low": 4.2,
            "high": 7.5
          },
          "lr_neg": {
            "low": 0.58,
            "high": 0.78
          },
          "independence_group": "right_congestion_exam",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Alto LR+ para presiones de llenado elevadas tanto en IC-FEr como en IC-FEp."
        },
        {
          "id": "pulmonary_crackles",
          "name": "Estertores crepitantes bilaterales bibasales",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0030830",
          "snomed_ct": "48409008",
          "lr_pos": {
            "low": 2.1,
            "high": 3.5
          },
          "lr_neg": {
            "low": 0.58,
            "high": 0.78
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005"
        },
        {
          "id": "peripheral_edema_weight_gain",
          "name": "Edema bimaleolar simétrico con fóvea y aumento rápido de peso (>2 kg en 3 días)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0000969",
          "snomed_ct": "271809000",
          "lr_pos": {
            "low": 1.9,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.58,
            "high": 0.75
          },
          "independence_group": "right_congestion_exam",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005"
        },
        {
          "id": "acute_hypoxemia_spo2_lt_90",
          "name": "Hipoxemia aguda (SpO2 <90%) / edema agudo de pulmón hipertensivo",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0012418",
          "snomed_ct": "389087006",
          "lr_pos": {
            "low": 1.8,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.9
          },
          "independence_group": "gas_exchange_hypoxemia",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_HF_2021_2023",
          "clinical_pearl": "El edema pulmonar agudo 'flash' en crisis hipertensiva es presentación típica de IC-FEp."
        },
        {
          "id": "atrial_fibrillation_or_cardiometabolic_phenotype",
          "name": "Fibrilación auricular paroxística/persistente o fenotipo cardiometabólico (obesidad + HTA >=2 fármacos)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0005110",
          "snomed_ct": "49436004",
          "lr_pos": {
            "low": 2.8,
            "high": 5.2
          },
          "lr_neg": {
            "low": 0.42,
            "high": 0.62
          },
          "independence_group": "cardiometabolic_af_substrate",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Reddy_H2FPEF_Circ_2018",
          "clinical_pearl": "En el puntaje H2FPEF, la fibrilación auricular suma +3 puntos y la obesidad (IMC >30) suma +2 puntos hacia IC-FEp."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.06,
        "treat_threshold": 0.75,
        "is_time_critical_empiric": false,
        "rationale": "La confirmación de FEVI >=50% + disfunción diastólica/llenado por ecocardiograma es obligatoria para diferenciar IC-FEp de IC-FEr y descartar imitadores (valvulopatía, amiloidosis); ante edema pulmonar agudo se descongestione sin demora."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.12,
          "high": 0.25
        },
        "emergency": {
          "low": 0.2,
          "high": 0.38
        },
        "ward": {
          "low": 0.18,
          "high": 0.35
        },
        "icu": {
          "low": 0.15,
          "high": 0.32
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 22.0,
          "emergency": 28.0,
          "ward": 26.0,
          "icu": 32.0
        },
        "fn_catastrophic_k": 65.0,
        "fp_catastrophic_k": 38.0,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.0001,
          "emergency": 0.01,
          "ward": 0.005,
          "icu": 0.04
        },
        "acute_instability_delay_rate_per_hour": 0.22,
        "acute_instability_red_flag_ids": [
          "acute_hypoxemia_spo2_lt_90"
        ],
        "l_anchor_full_clu": 5.5,
        "l_anchor_emp_clu": 1.0,
        "default_tx_harm_full_clu": 5.5,
        "default_tx_harm_emp_clu": 0.8,
        "gamma_stop": 1.0
      },
      "definitional_gate": {
        "criteria_id": "universal_hfpef_2021",
        "required_item_ids": [
          "lvef_ge_50_diastolic_dysfunction"
        ],
        "blocking_message_es": "Imposible confirmar fenotipo IC-FEp sin objetivar FEVI >=50% y evidencia estructural/diastólica en ecocardiograma (puede corresponder a IC-FEr, valvulopatía o neumopatía)."
      },
      "mandatory_stat_actions": [
        {
          "id": "hfpef_renal_electrolytes_ecg_baseline",
          "name": "Panel basal cardiometabólico y PASCAL Concomitant: ECG (ritmo FA/HVI/QTc), TFG, K+, Na+, Mg2+, hemograma y perfil glucémico",
          "category": "rx_safety_baseline",
          "reason_es": "Define seguridad para iSGLT2 (TFG >=20), diuréticos de asa y ARM (K+/TFG) e identifica fibrilación auricular para anticoagulación.",
          "turnaround_hours": 2.0,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "qtc_ms",
            "heart_rate_bpm"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "nt_probnp",
          "name": "NT-proBNP sérico (>=125 pg/mL en ritmo sinusal o >=365 en FA ambulatorio; >=300 agudo)",
          "category": "laboratory",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Apoyar congestión/estrés parietal, recordando que en IC-FEp con obesidad puede resultar falsamente bajo.",
          "expected_findings": "Elevado según edad/entorno (>=450 <50 a, >=900 50–75 a, >=1800 >75 a en agudo); en obesidad (IMC >=30) un valor normal NO descarta IC-FEp.",
          "sensitivity": {
            "low": 0.82,
            "high": 0.91
          },
          "specificity": {
            "low": 0.66,
            "high": 0.8
          },
          "lr_pos": {
            "low": 2.4,
            "high": 4.5
          },
          "lr_neg": {
            "low": 0.11,
            "high": 0.25
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "age_cutoff_to_5000",
          "default_negative_stratum": "lt_300",
          "strata": [
            {
              "stratum_id": "lt_300",
              "label": "NT-proBNP < 125 ambulatorio / < 300 pg/mL agudo (Bajo)",
              "numeric_min": 0.0,
              "numeric_max": 300.0,
              "sslr": {
                "low": 0.1,
                "high": 0.24
              },
              "p_given_disease": 0.1,
              "p_given_no_disease": 0.62,
              "spectrum_overrides": [
                {
                  "modifier_key": "obesity_bmi_ge_30",
                  "modifier_value": true,
                  "override_lr_neg": {
                    "low": 0.35,
                    "high": 0.62
                  },
                  "rationale": "En IC-FEp con obesidad (IMC >=30), hasta 20–30% tienen NT-proBNP normal pese a presiones de llenado altas; NO descartar sin ecocardiograma/H2FPEF."
                }
              ]
            },
            {
              "stratum_id": "300_to_age_cutoff",
              "label": "Zona gris (300 pg/mL a corte etario: 450/900/1800)",
              "numeric_min": 300.0,
              "numeric_max": 900.0,
              "sslr": {
                "low": 0.85,
                "high": 1.65
              },
              "p_given_disease": 0.22,
              "p_given_no_disease": 0.18
            },
            {
              "stratum_id": "age_cutoff_to_5000",
              "label": "Elevado (corte etario a 5000 pg/mL)",
              "numeric_min": 900.0,
              "numeric_max": 5000.0,
              "sslr": {
                "low": 2.2,
                "high": 4.0
              },
              "p_given_disease": 0.46,
              "p_given_no_disease": 0.16,
              "spectrum_overrides": [
                {
                  "modifier_key": "ckd_gfr_lt_30",
                  "modifier_value": true,
                  "kappa_reliability": 0.65,
                  "epistemic_margin": 0.2,
                  "rationale": "La ERC avanzada (TFG <30) eleva NT-proBNP independientemente de congestión ventricular."
                }
              ]
            },
            {
              "stratum_id": "gt_5000",
              "label": "Muy elevado (> 5000 pg/mL)",
              "numeric_min": 5000.0,
              "numeric_max": null,
              "sslr": {
                "low": 4.2,
                "high": 8.5
              },
              "p_given_disease": 0.22,
              "p_given_no_disease": 0.04
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "UNIVERSAL_DEF_HF_2021",
          "turnaround_hours": 1.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.12,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "natriuretic_peptide",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "En IC-FEp la pared gruesa reduce el estrés parietal y la obesidad acelera el aclaramiento de péptidos; un valor bajo en IMC >=30 no descarta IC-FEp.",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "UNIVERSAL_DEF_HF_2021"
          ],
          "feeds_pascal_rx_labs": [],
          "cutoff_policy": {
            "kind": "setting_age_strata",
            "rule_out_by_setting": {
              "outpatient": 125.0,
              "emergency": 300.0,
              "ward": 300.0,
              "icu": 300.0
            },
            "age_bands": [
              {
                "max_age_exclusive": 50.0,
                "cutoff": 450.0
              },
              {
                "max_age_exclusive": 75.0001,
                "cutoff": 900.0
              },
              {
                "max_age_exclusive": null,
                "cutoff": 1800.0
              }
            ],
            "default_age_cutoff": 900.0,
            "high_cutoff": 5000.0,
            "stratum_ids": {
              "below_rule_out": "lt_300",
              "gray_zone": "300_to_age_cutoff",
              "above_age_cutoff": "age_cutoff_to_5000",
              "very_high": "gt_5000"
            }
          }
        },
        {
          "id": "transthoracic_echocardiogram_hfpef",
          "name": "Ecocardiograma transtorácico Doppler: FEVI >=50% + remodelado/disfunción diastólica (E/e' >9, LAVI >34 mL/m2, HVI o PSAP >35 mmHg)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar fenotipo IC-FEp (FEVI >=50% + disfunción diastólica/estructural) y excluir IC-FEr (FEVI <=40%) o valvulopatía primaria.",
          "expected_findings": "FEVI >=50%, hipertrofia concéntrica VI, dilatación auricular izquierda (LAVI >34 mL/m2), E/e' medio >9 y/o velocidad de regurgitación tricuspídea >2.8 m/s (PSAP >35 mmHg).",
          "sensitivity": {
            "low": 0.84,
            "high": 0.93
          },
          "specificity": {
            "low": 0.88,
            "high": 0.95
          },
          "lr_pos": {
            "low": 7.5,
            "high": 16.5
          },
          "lr_neg": {
            "low": 0.08,
            "high": 0.18
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_HF_2021_2023",
          "turnaround_hours": 24.0,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.2,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "cardiac_imaging",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Si los parámetros en reposo son dudosos con alta sospecha (H2FPEF intermedio), considerar ecocardiograma de esfuerzo diastólico o cateterismo derecho de ejercicio.",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "AHA_ACC_HFSA_HF_2022"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "lung_ultrasound_b_lines_hfpef",
          "name": "Ecografía pulmonar bedside (>=3 líneas B en >=2 zonas bilaterales)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Objetivar congestión intersticial pulmonar en disnea aguda con mayor sensibilidad que la radiografía de tórax.",
          "expected_findings": "Patrón intersticial bilateral difuso (>=3 líneas B por espacio intercostal bilateral) + derrame pleural.",
          "sensitivity": {
            "low": 0.84,
            "high": 0.93
          },
          "specificity": {
            "low": 0.84,
            "high": 0.93
          },
          "lr_pos": {
            "low": 5.2,
            "high": 12.0
          },
          "lr_neg": {
            "low": 0.08,
            "high": 0.19
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "ESC_HF_2021_2023",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Las líneas B bilaterales también aparecen en SDRA, IC-FEr y fibrosis intersticial.",
          "guideline_refs": [
            "ESC_HF_2021_2023"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "hfpef_renal_electrolytes_ecg_baseline",
          "name": "Panel basal cardiometabólico y PASCAL Concomitant: ECG (FA/HVI/QTc), TFG, K+, Na+, Mg2+, hemograma y HbA1c",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Evaluar elegibilidad para iSGLT2, ARM y diuréticos de asa, y detectar FA oculta o anemia.",
          "expected_findings": "TFG >=20 mL/min para Empagliflozina, K+ <5.0 mEq/L antes de ARM, ECG buscando FA o HVI/bajo voltaje.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_HF_2021_2023",
          "turnaround_hours": 2.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "rx_safety_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Monitorizar K+ y creatinina 7–14 días tras iniciar o ajustar ARM/diuréticos.",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "AHA_ACC_HFSA_HF_2022"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "qtc_ms",
            "heart_rate_bpm"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "universal_hfpef_2021",
          "name": "Definición Universal y Criterios ESC 2023 para IC con FEVI Preservada (IC-FEp)",
          "source_guideline_ref": "UNIVERSAL_DEF_HF_2021",
          "criteria_type": "categorical_rules",
          "summary": "Requiere síntomas/signos de IC + FEVI >=50% con evidencia estructural/diastólica en ecocardiograma + al menos un marcador objetivo de presiones de llenado elevadas (NT-proBNP o congestión en imagen/hemodinamia).",
          "items": [
            {
              "id": "symptoms_or_signs_hf",
              "label": "Síntomas típicos (disnea, ortopnea, intolerancia al esfuerzo) y/o signos de congestión (PVY, edemas, crepitantes)",
              "group": "clinical",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "orthopnea",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "paroxysmal_nocturnal_dyspnea",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "elevated_jvp_hepatojugular",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "pulmonary_crackles",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "peripheral_edema_weight_gain",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "acute_hypoxemia_spo2_lt_90",
                      "state": "present"
                    }
                  ]
                }
              }
            },
            {
              "id": "lvef_ge_50_diastolic_dysfunction",
              "label": "FEVI >=50% + disfunción diastólica o anomalía estructural (HVI, AI dilatada, E/e' >9 o PSAP >35 mmHg)",
              "group": "structural",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "transthoracic_echocardiogram_hfpef",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "transthoracic_echocardiogram_hfpef",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "elevated_natriuretic_peptides",
              "label": "Péptidos natriuréticos elevados (NT-proBNP >=125 ambulatorio o >=300 agudo)",
              "group": "objective_congestion",
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "nt_probnp",
                      "values": [
                        "300_to_age_cutoff",
                        "age_cutoff_to_5000",
                        "gt_5000",
                        "positive"
                      ]
                    },
                    {
                      "op": "test_numeric_setting_cutoff",
                      "id": "nt_probnp",
                      "compare": ">=",
                      "default_cutoff": 300.0,
                      "by_setting": {
                        "outpatient": 125.0
                      }
                    }
                  ]
                },
                "false_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "nt_probnp",
                      "values": [
                        "lt_300",
                        "negative"
                      ]
                    },
                    {
                      "op": "test_numeric_setting_cutoff",
                      "id": "nt_probnp",
                      "compare": "<",
                      "default_cutoff": 300.0,
                      "by_setting": {
                        "outpatient": 125.0
                      }
                    }
                  ]
                }
              }
            },
            {
              "id": "objective_congestion_imaging_hemo",
              "label": "Evidencia objetiva de congestión pulmonar o presiones de llenado altas (ecografía pulmonar / Doppler / cateterismo)",
              "group": "objective_congestion",
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "lung_ultrasound_b_lines_hfpef",
                      "values": [
                        "positive"
                      ]
                    },
                    {
                      "op": "test_state",
                      "id": "transthoracic_echocardiogram_hfpef",
                      "values": [
                        "positive"
                      ]
                    }
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "HFPEF_CONFIRMED",
              "label": "Insuficiencia Cardíaca con FEVI Preservada (IC-FEp) CONFIRMADA",
              "required_item_ids": [
                "symptoms_or_signs_hf",
                "lvef_ge_50_diastolic_dysfunction"
              ],
              "group_requirements": [
                {
                  "group": "objective_congestion",
                  "min_count": 1
                }
              ],
              "clinical_action": "Iniciar iSGLT2 (Empagliflozina/Dapagliflozina Clase I Nivel A), titular diurético de asa si hay congestión, descartar imitadores (amiloidosis) y tratar HTA/FA/obesidad."
            }
          ]
        },
        {
          "id": "h2fpef_score",
          "name": "Puntaje H2FPEF (Reddy et al., Circulation 2018 — Probabilidad de IC-FEp)",
          "source_guideline_ref": "AHA_ACC_HFSA_HF_2022",
          "criteria_type": "point_score",
          "summary": "Escala clínica-ecocardiográfica de 0 a 9 puntos que estima la probabilidad de IC-FEp en pacientes con disnea inexplicada y FEVI >=50%.",
          "items": [
            {
              "id": "h2fpef_heavy_bmi_gt_30",
              "label": "Heavy — Obesidad (IMC >30 kg/m2) (+2 pts)",
              "group": "clinical",
              "points": 2,
              "prefill_rule": {
                "true_when": {
                  "op": "modifier_bool",
                  "key": "obesity_bmi_ge_30",
                  "value": true
                },
                "false_when": {
                  "op": "modifier_bool",
                  "key": "obesity_bmi_ge_30",
                  "value": false
                }
              }
            },
            {
              "id": "h2fpef_hypertensive_ge_2_drugs",
              "label": "Hypertensive — Hipertensión tratada con >=2 antihipertensivos (+1 pt)",
              "group": "clinical",
              "points": 1
            },
            {
              "id": "h2fpef_atrial_fibrillation",
              "label": "Atrial Fibrillation — Fibrilación auricular paroxística o persistente (+3 pts)",
              "group": "clinical",
              "points": 3,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "atrial_fibrillation_or_cardiometabolic_phenotype",
                  "state": "present"
                }
              }
            },
            {
              "id": "h2fpef_pulmonary_htn_pasp_gt_35",
              "label": "Pulmonary Hypertension — PSAP estimada >35 mmHg por Doppler (+1 pt)",
              "group": "echo",
              "points": 1
            },
            {
              "id": "h2fpef_elder_age_gt_60",
              "label": "Elder — Edad >60 años (+1 pt)",
              "group": "clinical",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "demographic",
                  "field": "age_years",
                  "compare": ">",
                  "value": 60
                },
                "false_when": {
                  "op": "demographic",
                  "field": "age_years",
                  "compare": "<=",
                  "value": 60
                }
              }
            },
            {
              "id": "h2fpef_filling_pressure_ee_gt_9",
              "label": "Filling Pressure — Relación Doppler E/e' >9 (+1 pt)",
              "group": "echo",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "transthoracic_echocardiogram_hfpef",
                  "values": [
                    "positive"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "H2FPEF_LOW",
              "label": "H2FPEF 0–1: Probabilidad baja (<20%)",
              "min_score": 0,
              "max_score": 1,
              "clinical_action": "Investigar causas no cardíacas de disnea (EPOC, asma, anemia, desacondicionamiento)."
            },
            {
              "classification": "H2FPEF_INTERMEDIATE",
              "label": "H2FPEF 2–5: Probabilidad intermedia",
              "min_score": 2,
              "max_score": 5,
              "clinical_action": "Requiere evaluación diastólica adicional (ecocardiograma de esfuerzo o hemodinamia de ejercicio) y excluir imitadores."
            },
            {
              "classification": "H2FPEF_HIGH",
              "label": "H2FPEF 6–9: Probabilidad alta (>90%)",
              "min_score": 6,
              "max_score": 9,
              "clinical_action": "Diagnóstico de IC-FEp altamente probable; iniciar iSGLT2, descongestión y manejo integral de comorbilidades."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Intolerancia progresiva al esfuerzo, descompensaciones congestivas recurrentes (frecuentemente desencadenadas por crisis hipertensivas o FA con alta respuesta ventricular), hipertensión pulmonar postcapilar, disfunción ventricular derecha y mortalidad a 5 años ~35–50%.",
        "expected_course_treated": "Los iSGLT2 reducen ~20–25% el riesgo combinado de muerte cardiovascular u hospitalización por IC independientemente de la presencia de diabetes, con mejoría temprana en síntomas y calidad de vida en 4–12 semanas.",
        "response_milestones": [
          {
            "timeframe": "Días 3–7 (si descompensación aguda)",
            "expected_markers": "Resolución de congestión pulmonar/edemas, descenso hacia peso seco y control de TA/frecuencia en FA.",
            "action_if_no_response": "Ajustar dosis de Furosemida (cuidando no provocar hipovolemia en ventrículo rígido) y descartar infección/isquemia/FA rápida."
          },
          {
            "timeframe": "Semanas 2–6",
            "expected_markers": "Empagliflozina/Dapagliflozina tolerada (descenso leve inicial de TFG 10–15% es esperado y nefroprotector), TA controlada (<130/80 mmHg) y mejora clase funcional NYHA.",
            "action_if_no_response": "Evaluar adherencia, AINEs ocultos, agregar ARM (espironolactona si K+ <5.0 y TFG >=30) o referir para descartar amiloidosis."
          }
        ],
        "stages_or_phenotypes": [
          "Fenotipo cardiometabólico / obesidad (NT-proBNP puede ser falsamente bajo)",
          "Fenotipo hipertensivo con hipertrofia concéntrica y edema agudo 'flash'",
          "Fenotipo predominante de fibrilación auricular e hipertensión pulmonar",
          "Imitadores específicos que requieren tratamiento dirigido (amiloidosis TTR, MCH, constricción)"
        ],
        "complications": [
          {
            "name": "Edema agudo de pulmón hipertensivo ('flash pulmonary edema')",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Disnea súbita con SpO2 <90%, PAS >180 mmHg y líneas B difusas bilaterales."
          },
          {
            "name": "Fibrilación auricular con descompensación aguda y ACV cardioembólico",
            "timing": "any",
            "severity": "severe",
            "clinical_clue": "Pérdida de patada auricular en ventrículo rígido que precipita congestión severa; requiere anticoagulación según CHA2DS2-VASc."
          },
          {
            "name": "Lesión renal aguda / síndrome cardiorrenal (agravado por AINEs o depleción excesiva)",
            "timing": "subacute",
            "severity": "severe",
            "clinical_clue": "Alza aguda de creatinina e hiperpotasemia/hipopotasemia durante ajuste diurético o co-ingesta de AINEs."
          }
        ],
        "prognosis": "Mortalidad y tasa de rehospitalización comparables a IC-FEr, con mayor proporción de eventos no cardiovasculares; el control temprano con iSGLT2, descongestión racional, actividad física y manejo de obesidad/HTA/FA mejora significativamente la sobrevida libre de internación.",
        "escalation_or_hospitalization_criteria": [
          "Edema agudo de pulmón, hipoxemia (SpO2 <90%) o emergencia hipertensiva -> Urgencias / Unidad Coronaria",
          "Congestión refractaria a diuréticos orales o FA con alta respuesta hemodinámicamente inestable",
          "Banderas rojas de amiloidosis (túnel carpiano bilateral, neuropatía, bajo voltaje ECG + HVI) -> Derivación a Cardiología especializada"
        ],
        "follow_up_and_monitoring": "Control clínico a las 1–2 semanas post-alta o ajuste terapéutico (peso, TA, FC/ritmo, K+, creatinina/TFG), programa de ejercicio aeróbico y conciliación periódica de interacciones (AINEs, corticoides)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "hfpef_gdmt_and_decongestion",
          "scenario_label": "IC-FEp (FEVI >=50%): Terapia Modificadora de Pronóstico (iSGLT2) y Descongestión",
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "patient_population": "Adultos con IC-FEp confirmada (FEVI >=50%)",
          "default_horizon_days": 90,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "hfpef_1L_sglt2i_and_furosemide",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Modificadora de Pronóstico (ESC 2023 Clase I-A) + Descongestión: Empagliflozina + Furosemida",
              "selection_criteria": "Indicación Clase I Nivel A (ESC 2023) de iSGLT2 para todo paciente con IC-FEp independientemente del estado diabético, combinada con diurético de asa a la dosis mínima euvolémica ante congestión.",
              "non_pharmacological_measures": [
                "Programa de ejercicio aeróbico y descenso de peso estructurado en fenotipo obesidad",
                "Control diario de peso, restricción moderada de sodio y vacunación respiratoria",
                "Suspender absolutamente AINEs (ibuprofeno/diclofenac) y optimizar control de HTA/FA"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_HF_2021_2023",
                  "recommendation_class": "Class I",
                  "evidence_level": "A",
                  "section_or_note": "Actualización ESC 2023: Empagliflozina o Dapagliflozina son Clase I Nivel A en IC-FEp (EMPEROR-Preserved / DELIVER); diuréticos de asa Clase I-C para congestión."
                },
                {
                  "guideline_id": "AHA_ACC_HFSA_HF_2022",
                  "recommendation_class": "COR 2a",
                  "evidence_level": "LOE B-R",
                  "section_or_note": "iSGLT2 recomendados para reducir hospitalizaciones por IC y mortalidad CV en IC-FEp; diuréticos COR 1 para alivio de congestión."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Empagliflozina",
                  "inn_en": "empagliflozin",
                  "drug_class": "Inhibidor del cotransportador SGLT2 (iSGLT2)",
                  "rxcui": "1545653",
                  "atc": [
                    "A10BK03"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "10 mg VO c/24 h (dosis fija, con o sin diabetes mellitus)",
                    "route": "oral",
                    "frequency_label": "Una vez al día por la mañana",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "10 mg/día para indicación de IC-FEp",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico indefinido"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "Seguro iniciar hasta TFG >=20 mL/min/1.73 m2; no suspender ante caída inicial leve y esperada de TFG (10–15%).",
                      "hepatic": "No requiere ajuste en insuficiencia hepática leve/moderada.",
                      "elderly_frail": "Vigilar depleción de volumen (ajustar diurético de asa) e infecciones micóticas genitales.",
                      "pregnancy_lactation": "Evitar en embarazo y lactancia."
                    },
                    "administration_notes": "Aplicar 'sick-day rules': suspender temporalmente durante enfermedad aguda con ayuno/deshidratación o 3 días antes de cirugía mayor (riesgo raro de cetoacidosis euglucémica).",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Estado de volumen",
                      "TFG",
                      "Infecciones micóticas genitales",
                      "Cetonas si malestar en ayuno"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 10.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfpef_gdmt_sglt2i",
                      "indication_criticality": 84.0,
                      "relapse_daily_hazard": 0.002
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; potencia natriuresis de Furosemida (ajustar diurético para evitar hipotensión/AKI en ventrículo rígido)."
                  }
                },
                {
                  "drug_name_es": "Furosemida",
                  "inn_en": "furosemide",
                  "drug_class": "Diurético de asa",
                  "rxcui": "4603",
                  "atc": [
                    "C03CA01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "En congestión aguda IV: 20–40 mg IV (o 1–2× dosis oral habitual) vigilando evitar depleción brusca",
                    "maintenance_dose": "20–40 mg VO c/24 h (titular a la mínima dosis euvolémica)",
                    "route": "oral",
                    "frequency_label": "Cada 12–24 horas según peso y congestión",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "160–240 mg/día bajo vigilancia estricta de TFG/electrolitos",
                    "duration": {
                      "min_days": 7,
                      "max_days": null,
                      "label": "Mientras exista sobrecarga de volumen; evitar sobre-diuresis en cavidad VI pequeña"
                    },
                    "titration_schedule": "Titular por peso diario y signos de congestión; en IC-FEp la curva de presión-volumen es empinada (evitar hipovolemia).",
                    "adjustments": {
                      "renal": "En ERC requiere dosis umbral mayores por competencia OAT1/3; monitorizar creatinina y K+.",
                      "hepatic": "Riesgo de hipopotasemia y alcalosis metabólica.",
                      "elderly_frail": "Alto riesgo de hipotensión ortostática y caídas si sobre-diuresis.",
                      "pregnancy_lactation": "Solo si congestión materna clara."
                    },
                    "administration_notes": "Evitar co-prescripción absoluta de AINEs (sinergia AKI syn_loop_nsaid_aki en PASCAL-Rx).",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Peso diario",
                      "K+ y Mg2+",
                      "Creatinina/TFG",
                      "TA ortostática"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "furosemide",
                    "medication_order_template": {
                      "daily_dose_mg": 40.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfpef_decongestion",
                      "indication_criticality": 76.0,
                      "relapse_daily_hazard": 0.01
                    },
                    "interaction_watch_notes": "Dominio AKI crítico con AINEs (ibuprofeno -> syn_loop_nsaid_aki) y depleción K+/Mg2+ potenciadora de QTc."
                  }
                }
              ]
            },
            {
              "line_id": "hfpef_1L_adjunct_spironolactone",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "Terapia Coadyuvante Seleccionada (HTA resistente / FEVI 50–55%): Espironolactona VO",
              "selection_criteria": "Recomendada (AHA/ACC COR 2b; subanálisis TOPCAT Américas) para reducir hospitalizaciones en IC-FEp seleccionada (especialmente con HTA resistente o FEVI en rango inferior 50–55%) siempre que K+ <5.0 mEq/L y TFG >=30 mL/min.",
              "non_pharmacological_measures": [
                "Dieta controlada en potasio y vigilancia estricta de función renal",
                "Conciliación estricta evitando AINEs y suplementos de potasio no indicados"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ACC_HFSA_HF_2022",
                  "recommendation_class": "COR 2b",
                  "evidence_level": "LOE B-R",
                  "section_or_note": "ARM (espironolactona) puede considerarse en pacientes seleccionados con IC-FEp para disminuir hospitalizaciones, vigilando K+ y TFG."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Espironolactona",
                  "inn_en": "spironolactone",
                  "drug_class": "Antagonista del receptor mineralocorticoide (ARM)",
                  "rxcui": "9997",
                  "atc": [
                    "C03DA01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "12.5–25 mg VO c/24 h (objetivo 25–50 mg/día si K+ <5.0 y TFG estable)",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "50 mg/día",
                    "duration": {
                      "min_days": 180,
                      "max_days": null,
                      "label": "Crónico mientras mantenga K+ <=5.5 mEq/L y TFG >=30 mL/min"
                    },
                    "titration_schedule": "Control de K+ y creatinina a los 7–14 días de inicio o ajuste.",
                    "adjustments": {
                      "renal": "No iniciar si TFG <30 mL/min o K+ >5.0 mEq/L.",
                      "hepatic": "Precaución en cirrosis avanzada.",
                      "elderly_frail": "Alto riesgo de hiperpotasemia si deshidratación o AINEs.",
                      "pregnancy_lactation": "Evitar en embarazo."
                    },
                    "administration_notes": "Si ginecomastia dolorosa considerar Eplerenona.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "K+ sérico",
                      "Creatinina/TFG",
                      "Presión arterial"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "spironolactone",
                    "medication_order_template": {
                      "daily_dose_mg": 25.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfpef_mra_adjunct",
                      "indication_criticality": 72.0,
                      "relapse_daily_hazard": 0.002
                    },
                    "interaction_watch_notes": "Dominios HYPER_K y AKI activos en PASCAL-Rx; evitar combinación con AINEs y vigilar con IECA/ARA-II."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_HFPEF_NSAIDS_HARM",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "CLASE III (DAÑO — ESC/AHA): Los AINEs precipitan retención hidrosalina, hipertensión, descompensación de IC-FEp y lesión renal aguda sinérgica con Furosemida/ARM (syn_loop_nsaid_aki).",
          "guideline_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "id": "DXGR_HFPEF_SYSTEMIC_STEROIDS_FLUID",
          "severity": "CAUTION_MONITOR",
          "trigger_drug_ids": [],
          "trigger_atc_prefixes": [
            "H02AB"
          ],
          "trigger_rx_tags": [
            "CORTICOSTEROID_SYSTEMIC"
          ],
          "message": "Los corticoides sistémicos (prednisona/metilprednisolona) producen retención hidrosalina e hipertensión que descompensan rápidamente la IC-FEp; monitorizar peso y ajustar diurético si son imprescindibles.",
          "guideline_ref": "ESC_HF_2021_2023"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ESC_HF_2021_2023"
        },
        {
          "type": "GUIDELINE",
          "id": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "type": "GUIDELINE",
          "id": "UNIVERSAL_DEF_HF_2021"
        },
        {
          "type": "PMID",
          "id": "30354188",
          "note": "Reddy et al. H2FPEF Score, Circulation 2018"
        },
        {
          "type": "PMID",
          "id": "37622666",
          "note": "McDonagh et al. 2023 ESC Focused Update HF Guidelines (iSGLT2 Class I-A en HFpEF)"
        },
        {
          "type": "ICD11",
          "id": "BD10"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "3c7c20027d25fe50",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "heart_failure_reduced_ef": {
      "id": "heart_failure_reduced_ef",
      "name_es": "Insuficiencia Cardíaca con Fracción de Eyección Reducida (IC-FEr)",
      "name_en": "Heart Failure with Reduced Ejection Fraction (HFrEF)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "BD10",
          "title_es": "Insuficiencia cardíaca congestiva (con FEVI reducida <=40%)",
          "title_en": "Congestive heart failure (reduced LVEF <=40%)",
          "chapter_code": "11",
          "chapter_name_es": "Enfermedades del sistema circulatorio",
          "foundation_uri": "http://id.who.int/icd/entity/1420933737"
        },
        "cross_maps": {
          "icd10": [
            "I50.2",
            "I50.22",
            "I50.9"
          ],
          "snomed_ct": [
            "703272007",
            "42343007"
          ],
          "mondo": [
            "MONDO:0005252"
          ],
          "orpha": [],
          "mesh": [
            "D006333"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "IC-FEr",
          "Insuficiencia cardíaca sistólica",
          "Falla cardíaca con FEVI reducida"
        ],
        "synonyms_en": [
          "HFrEF",
          "Systolic heart failure"
        ],
        "specialties": [
          "Cardiología",
          "Medicina Interna",
          "Medicina Familiar",
          "Terapia Intensiva"
        ],
        "organ_systems": [
          "Cardiovascular",
          "Renal"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "acute_on_chronic",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Síndrome clínico complejo causado por alteración estructural o funcional del ventrículo izquierdo con fracción de eyección <=40%, manifestado por disnea, intolerancia al ejercicio y/o signos de congestión pulmonar y sistémica. Su pronóstico ha cambiado radicalmente gracias a la implementación temprana de la cuádruple terapia fundacional modificadora de mortalidad (ARNI/IECA + betabloqueante + ARM + iSGLT2) junto con manejo descongestivo individualizado.",
        "fisiopatologia_esencial": "La lesión miocárdica (isquémica, hipertensiva, valvular o miocardiopática) reduce el gasto cardíaco y activa crónicamente el sistema simpático y el eje renina-angiotensina-aldosterona (SRAA), provocando vasoconstricción, retención hidrosalina, hipertrofia y remodelado ventricular adverso.",
        "epidemiologia_clave": "Afecta al 1–2% de los adultos (>10% en >70 años), siendo la principal causa de hospitalización en >65 años; aproximadamente la mitad de los casos corresponden a fenotipo IC-FEr (FEVI <=40%).",
        "factores_de_riesgo": [
          "Cardiopatía isquémica / infarto agudo de miocardio previo (causa más frecuente)",
          "Hipertensión arterial crónica mal controlada",
          "Valvulopatías, fibrilación auricular con taquicardiomiopatía y diabetes mellitus",
          "Miocardiopatías dilatadas genéticas, tóxicas (alcohol, antraciclinas) o enfermedad de Chagas (clave en LATAM)"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "Un NT-proBNP <125 pg/mL (ambulatorio) o <300 pg/mL (urgencias) prácticamente descarta IC (altísimo valor predictivo negativo).",
          "Los diuréticos de asa (Furosemida) alivian síntomas congestivos pero NO reducen mortalidad por sí solos: la prioridad pronóstica es titular los 4 pilares GDMT (STRONG-HF / ESC 2023).",
          "Evitar SIEMPRE AINEs (ibuprofeno): precipitan descompensación congestiva y lesión renal aguda por sinergia hemodinámica con diuréticos de asa y bloqueadores del SRAA.",
          "En Latinoamérica, investigar sistemáticamente serología de enfermedad de Chagas en miocardiopatía dilatada no isquémica."
        ],
        "trampas_diagnosticas": [
          "La ausencia de estertores crepitantes NO descarta congestión pulmonar elevada en IC crónica (adaptación linfática pulmonar).",
          "En pacientes con obesidad severa, el NT-proBNP puede ser falsamente bajo pese a presiones de llenado elevadas.",
          "Suspender IECA/ARNI o ARM ante una elevación leve esperada de creatinina (<30%) o descenso transitorio de TFG tras iniciar iSGLT2."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "community_acquired_pneumonia",
            "icd11_code": "CA40.0",
            "name_es": "Neumonía adquirida en la comunidad / exacerbación de EPOC",
            "distinguishing_clue": "Fiebre, esputo purulento, infiltrado focal asimétrico, NT-proBNP normal/limítrofe y FEVI preservada."
          },
          {
            "disease_id": null,
            "icd11_code": "BD10",
            "name_es": "Insuficiencia cardíaca con FEVI preservada (IC-FEp)",
            "distinguishing_clue": "Mismo síndrome clínico y péptidos elevados, pero ecocardiograma con FEVI >=50% y disfunción diastólica."
          },
          {
            "disease_id": null,
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo pulmonar agudo (TEP)",
            "distinguishing_clue": "Disnea súbita con hipoxemia, taquicardia, sobrecarga aislada de VD sin congestión pulmonar izquierda; confirmar por angio-TC."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "orthopnea",
          "name": "Ortopnea (disnea en decúbito que alivia al incorporarse)",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.0,
            "high": 2.8
          },
          "lr_neg": {
            "low": 0.6,
            "high": 0.75
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Síntoma clásico de congestión venosa pulmonar izquierda (comparte eje fisiopatológico con crepitantes y líneas B)."
        },
        {
          "id": "paroxysmal_nocturnal_dyspnea",
          "name": "Disnea paroxística nocturna",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.2,
            "high": 3.4
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.78
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Despertar súbito con sensación de ahogo a las 1–2 h de acostarse por redistribución de volumen."
        },
        {
          "id": "elevated_jvp_hepatojugular",
          "name": "Ingurgitación yugular (PVY >8 cm H2O) o reflujo hepatoyugular positivo",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "lr_pos": {
            "low": 4.5,
            "high": 8.0
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "right_congestion_exam",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Uno de los signos físicos de mayor LR+ para presiones de llenado elevadas."
        },
        {
          "id": "s3_gallop",
          "name": "Tercer ruido cardíaco (galope S3)",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "established",
          "is_red_flag": true,
          "lr_pos": {
            "low": 5.0,
            "high": 11.0
          },
          "lr_neg": {
            "low": 0.78,
            "high": 0.9
          },
          "independence_group": "cardiac_auscultation",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Altamente específico de sobrecarga de volumen y disfunción sistólica ventricular izquierda."
        },
        {
          "id": "pulmonary_crackles",
          "name": "Estertores crepitantes bilaterales bibasales",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.2,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "Su ausencia en IC crónica compensada no descarta presiones de llenado elevadas."
        },
        {
          "id": "acute_hypoxemia_spo2_lt_90",
          "name": "Hipoxemia aguda (SpO2 <90%) / edema agudo de pulmón",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 1.8,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.9
          },
          "independence_group": "gas_exchange_hypoxemia",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_HF_2021_2023",
          "clinical_pearl": "Bandera roja de inestabilidad aguda: activa perfil tiempo-crítico (descongestión + VNI inmediatas)."
        },
        {
          "id": "peripheral_edema_weight_gain",
          "name": "Edema bimaleolar simétrico con fóvea y aumento rápido de peso (>2 kg en 3 días)",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.9,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.58,
            "high": 0.75
          },
          "independence_group": "right_congestion_exam",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "JAMA_RCE_Wang_2005",
          "clinical_pearl": "El control diario del peso en domicilio detecta congestión días antes de la descompensación."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.05,
        "treat_threshold": 0.75,
        "is_time_critical_empiric": false,
        "rationale": "En escenario crónico ambulatorio la confirmación por NT-proBNP y ecocardiograma (FEVI <=40%) define el fenotipo y el esquema GDMT exacto; ante edema agudo de pulmón se inicia descongestión inmediata."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.12,
          "high": 0.25
        },
        "emergency": {
          "low": 0.25,
          "high": 0.45
        },
        "ward": {
          "low": 0.2,
          "high": 0.4
        },
        "icu": {
          "low": 0.2,
          "high": 0.45
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 25.0,
          "emergency": 30.0,
          "ward": 28.0,
          "icu": 35.0
        },
        "fn_catastrophic_k": 70.0,
        "fp_catastrophic_k": 40.0,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.0001,
          "emergency": 0.01,
          "ward": 0.005,
          "icu": 0.04
        },
        "acute_instability_delay_rate_per_hour": 0.22,
        "acute_instability_red_flag_ids": [
          "acute_hypoxemia_spo2_lt_90"
        ],
        "l_anchor_full_clu": 6.0,
        "l_anchor_emp_clu": 1.0,
        "default_tx_harm_full_clu": 6.0,
        "default_tx_harm_emp_clu": 0.8,
        "gamma_stop": 1.0
      },
      "definitional_gate": {
        "criteria_id": "universal_hfref_2021",
        "required_item_ids": [
          "lvef_le_40"
        ],
        "blocking_message_es": "Imposible confirmar fenotipo IC-FEr sin objetivar FEVI <=40% por ecocardiograma o RM cardíaca (puede corresponder a IC-FEp o valvulopatía)."
      },
      "mandatory_stat_actions": [
        {
          "id": "hf_renal_electrolytes_ecg_baseline",
          "name": "Panel basal cardiometabólico y PASCAL Concomitant: ECG (FC/QTc/QRS), TFG, K+, Na+, Mg2+, hemograma y ferritina/TSAT",
          "category": "rx_safety_baseline",
          "reason_es": "Indispensable antes de iniciar/titular ARM (K+/TFG), diuréticos de asa y ARNI/IECA.",
          "turnaround_hours": 2.0,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "qtc_ms",
            "heart_rate_bpm"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "nt_probnp",
          "name": "NT-proBNP sérico (>=125 pg/mL ambulatorio; >=300 pg/mL agudo)",
          "category": "laboratory",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Descartar insuficiencia cardíaca con altísima sensibilidad y cuantificar estrés parietal/pronóstico.",
          "expected_findings": "NT-proBNP elevado según edad/entorno (>=450 <50 a, >=900 50–75 a, >=1800 >75 a en agudo).",
          "sensitivity": {
            "low": 0.9,
            "high": 0.96
          },
          "specificity": {
            "low": 0.65,
            "high": 0.8
          },
          "lr_pos": {
            "low": 2.6,
            "high": 4.7
          },
          "lr_neg": {
            "low": 0.05,
            "high": 0.15
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "age_cutoff_to_5000",
          "default_negative_stratum": "lt_300",
          "strata": [
            {
              "stratum_id": "lt_300",
              "label": "NT-proBNP < 125 ambulatorio / < 300 pg/mL agudo (Descarte)",
              "numeric_min": 0.0,
              "numeric_max": 300.0,
              "sslr": {
                "low": 0.05,
                "high": 0.14
              },
              "p_given_disease": 0.06,
              "p_given_no_disease": 0.65,
              "spectrum_overrides": [
                {
                  "modifier_key": "obesity_bmi_ge_30",
                  "modifier_value": true,
                  "override_lr_neg": {
                    "low": 0.28,
                    "high": 0.52
                  },
                  "rationale": "En obesidad (IMC >=30) el NT-proBNP es falsamente bajo (~50% menor); no emitir descarte verde sin imagen."
                }
              ]
            },
            {
              "stratum_id": "300_to_age_cutoff",
              "label": "Zona gris (300 pg/mL a corte etario: 450/900/1800)",
              "numeric_min": 300.0,
              "numeric_max": 900.0,
              "sslr": {
                "low": 0.7,
                "high": 1.3
              },
              "p_given_disease": 0.14,
              "p_given_no_disease": 0.15
            },
            {
              "stratum_id": "age_cutoff_to_5000",
              "label": "Elevado (corte etario a 5000 pg/mL)",
              "numeric_min": 900.0,
              "numeric_max": 5000.0,
              "sslr": {
                "low": 2.4,
                "high": 4.2
              },
              "p_given_disease": 0.48,
              "p_given_no_disease": 0.16,
              "spectrum_overrides": [
                {
                  "modifier_key": "ckd_gfr_lt_30",
                  "modifier_value": true,
                  "kappa_reliability": 0.65,
                  "epistemic_margin": 0.2,
                  "rationale": "La ERC avanzada (TFG <30) eleva NT-proBNP independientemente de congestión ventricular."
                }
              ]
            },
            {
              "stratum_id": "gt_5000",
              "label": "Muy elevado (> 5000 pg/mL)",
              "numeric_min": 5000.0,
              "numeric_max": null,
              "sslr": {
                "low": 5.5,
                "high": 11.0
              },
              "p_given_disease": 0.32,
              "p_given_no_disease": 0.04
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "UNIVERSAL_DEF_HF_2021",
          "turnaround_hours": 1.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.12,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "natriuretic_peptide",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Elevado también en ERC, FA, sepsis, TEP y edad avanzada; falsamente descendido en obesidad (IMC >30).",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "UNIVERSAL_DEF_HF_2021"
          ],
          "feeds_pascal_rx_labs": [],
          "cutoff_policy": {
            "kind": "setting_age_strata",
            "rule_out_by_setting": {
              "outpatient": 125.0,
              "emergency": 300.0,
              "ward": 300.0,
              "icu": 300.0
            },
            "age_bands": [
              {
                "max_age_exclusive": 50.0,
                "cutoff": 450.0
              },
              {
                "max_age_exclusive": 75.0001,
                "cutoff": 900.0
              },
              {
                "max_age_exclusive": null,
                "cutoff": 1800.0
              }
            ],
            "default_age_cutoff": 900.0,
            "high_cutoff": 5000.0,
            "stratum_ids": {
              "below_rule_out": "lt_300",
              "gray_zone": "300_to_age_cutoff",
              "above_age_cutoff": "age_cutoff_to_5000",
              "very_high": "gt_5000"
            }
          }
        },
        {
          "id": "transthoracic_echocardiogram",
          "name": "Ecocardiograma transtorácico (FEVI <=40% por método biplano de Simpson)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar disfunción sistólica (FEVI <=40%), evaluar valvulopatías, función del VD y presiones de llenado.",
          "expected_findings": "FEVI <=40%, dilatación VI, alteraciones segmentarias de la motilidad o insuficiencia mitral funcional.",
          "sensitivity": {
            "low": 0.9,
            "high": 0.96
          },
          "specificity": {
            "low": 0.92,
            "high": 0.97
          },
          "lr_pos": {
            "low": 11.2,
            "high": 30.0
          },
          "lr_neg": {
            "low": 0.04,
            "high": 0.11
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_HF_2021_2023",
          "is_gold_standard": true,
          "turnaround_hours": 24,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.2,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "cardiac_imaging",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Mala ventana acústica en obesidad o EPOC grave; la evaluación en taquicardia extrema (FA rápida) puede subestimar transitoriamente la FEVI.",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "AHA_ACC_HFSA_HF_2022"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "lung_ultrasound_b_lines",
          "name": "Ecografía pulmonar bedside (>=3 líneas B en >=2 zonas bilaterales)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar edema intersticial pulmonar en disnea aguda con mayor sensibilidad que la radiografía de tórax.",
          "expected_findings": "Patrón intersticial bilateral difuso (>=3 líneas B por espacio intercostal bilateral) + derrame pleural.",
          "sensitivity": {
            "low": 0.85,
            "high": 0.94
          },
          "specificity": {
            "low": 0.84,
            "high": 0.93
          },
          "lr_pos": {
            "low": 5.3,
            "high": 12.5
          },
          "lr_neg": {
            "low": 0.07,
            "high": 0.18
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "ESC_HF_2021_2023",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "pulmonary_congestion",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Las líneas B bilaterales también aparecen en SDRA y fibrosis pulmonar intersticial.",
          "guideline_refs": [
            "ESC_HF_2021_2023"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "hf_renal_electrolytes_ecg_baseline",
          "name": "Panel basal de seguridad cardiometabólica y PASCAL Concomitant: ECG (FC/QTc/QRS), TFG, K+, Na+, Mg2+, hemograma y ferritina/TSAT",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Establecer elegibilidad y seguridad para ARM (K+/TFG), diuréticos de asa (K+/Mg2+/Na+), ARNI/IECA, hierro IV y descartar FA/BRIHH.",
          "expected_findings": "TFG y K+ basales (<5.0 mEq/L antes de iniciar ARM), QRS >=150 ms (evalúa TRC), ritmo sinusal vs FA, ferritina/TSAT (ferropenia).",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_HF_2021_2023",
          "turnaround_hours": 2,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "rx_safety_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Fundamental reevaluar K+ y creatinina a los 7–14 días de iniciar o titular ARM/IECA/ARNI.",
          "guideline_refs": [
            "ESC_HF_2021_2023",
            "AHA_ACC_HFSA_HF_2022"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "sodium_meq_l",
            "qtc_ms",
            "heart_rate_bpm"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "universal_hfref_2021",
          "name": "Definición Universal de Insuficiencia Cardíaca con FEVI Reducida (HFSA/HFA-ESC/JHFS 2021)",
          "source_guideline_ref": "UNIVERSAL_DEF_HF_2021",
          "criteria_type": "categorical_rules",
          "summary": "Requiere síntomas y/o signos actuales o previos de IC + FEVI <=40% confirmada por imagen + al menos un criterio objetivo de congestión (péptidos natriuréticos elevados o evidencia radiológica/hemodinámica).",
          "items": [
            {
              "id": "symptoms_or_signs_hf",
              "label": "Síntomas típicos (disnea, ortopnea, fatiga) y/o signos de congestión (PVY, S3, edemas, crepitantes)",
              "group": "clinical",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "finding",
                      "id": "orthopnea",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "paroxysmal_nocturnal_dyspnea",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "elevated_jvp_hepatojugular",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "s3_gallop",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "pulmonary_crackles",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "peripheral_edema_weight_gain",
                      "state": "present"
                    },
                    {
                      "op": "finding",
                      "id": "acute_hypoxemia_spo2_lt_90",
                      "state": "present"
                    }
                  ]
                }
              }
            },
            {
              "id": "lvef_le_40",
              "label": "Fracción de eyección del ventrículo izquierdo (FEVI) <=40% en ecocardiograma o RM cardíaca",
              "group": "structural",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "transthoracic_echocardiogram",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "transthoracic_echocardiogram",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "elevated_natriuretic_peptides",
              "label": "Péptidos natriuréticos elevados (NT-proBNP >=125 ambulatorio o >=300 agudo)",
              "group": "objective_congestion",
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "nt_probnp",
                      "values": [
                        "300_to_age_cutoff",
                        "age_cutoff_to_5000",
                        "gt_5000",
                        "positive"
                      ]
                    },
                    {
                      "op": "test_numeric_setting_cutoff",
                      "id": "nt_probnp",
                      "compare": ">=",
                      "default_cutoff": 300.0,
                      "by_setting": {
                        "outpatient": 125.0
                      }
                    }
                  ]
                },
                "false_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "nt_probnp",
                      "values": [
                        "lt_300",
                        "negative"
                      ]
                    },
                    {
                      "op": "test_numeric_setting_cutoff",
                      "id": "nt_probnp",
                      "compare": "<",
                      "default_cutoff": 300.0,
                      "by_setting": {
                        "outpatient": 125.0
                      }
                    }
                  ]
                }
              }
            },
            {
              "id": "objective_congestion_imaging_hemo",
              "label": "Evidencia objetiva de congestión pulmonar o sistémica (Rx/ecografía pulmonar/ecocardiograma/cateterismo)",
              "group": "objective_congestion",
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "lung_ultrasound_b_lines",
                  "values": [
                    "positive"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "HFREF_CONFIRMED",
              "label": "Insuficiencia Cardíaca con FEVI Reducida (IC-FEr) CONFIRMADA",
              "required_item_ids": [
                "symptoms_or_signs_hf",
                "lvef_le_40"
              ],
              "group_requirements": [
                {
                  "group": "objective_congestion",
                  "min_count": 1
                }
              ],
              "clinical_action": "Iniciar e implementar rápidamente la cuádruple terapia GDMT (ARNI/IECA + Betabloqueante + ARM + iSGLT2) + diurético de asa si hay congestión."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Remodelado ventricular progresivo con descompensaciones congestivas recurrentes, síndrome cardiorrenal, arritmias ventriculares malignas y mortalidad ~40–50% a los 2–5 años.",
        "expected_course_treated": "La cuádruple terapia GDMT reduce la mortalidad global en >60% (riesgo relativo combinado respecto a placebo histórico), disminuye hospitalizaciones >50% y favorece el remodelado inverso con mejoría de FEVI en 3–6 meses.",
        "response_milestones": [
          {
            "timeframe": "Días 3–7 (si descompensación aguda)",
            "expected_markers": "Diuresis efectiva (Na+ urinario >50–70 mEq/L a 2 h / diuresis >100–150 mL/h), descenso de peso hacia peso seco y alivio de disnea.",
            "action_if_no_response": "Duplicar dosis de Furosemida IV o agregar bloqueo secuencial de nefrona (tiazida/acetazolamida) y reevaluar perfusión."
          },
          {
            "timeframe": "Semanas 2–6 (Protocolo STRONG-HF / ESC 2023)",
            "expected_markers": "Los 4 pilares GDMT iniciados y en titulación rápida con K+ <=5.5 mEq/L, PAS tolerable y caída >=30% de NT-proBNP.",
            "action_if_no_response": "Ajustar secuencia de titulación, corregir ferropenia y evaluar adherencia/AINEs ocultos."
          },
          {
            "timeframe": "Meses 3–6",
            "expected_markers": "Ecocardiograma de reevaluación tras dosis máximas toleradas de GDMT para definir recuperación de FEVI o indicación de CDI/TRC.",
            "action_if_no_response": "Si FEVI persiste <=35% (NYHA II–III), evaluar cardiodesfibrilador implantable (CDI) y resincronización (TRC si QRS >=130–150 ms)."
          }
        ],
        "stages_or_phenotypes": [
          "Estadio C sintomático (NYHA I–IV) con FEVI <=40%",
          "IC aguda descompensada (perfiles hemodinámicos: caliente-húmedo, frío-húmedo/shock cardiogénico)",
          "IC con FEVI mejorada (IC-FEmej: FEVI basal <=40% que aumenta >=10 puntos y supera 40% — NO suspender GDMT)",
          "Estadio D / IC avanzada refractaria (evaluar soporte mecánico, trasplante o cuidados paliativos)"
        ],
        "complications": [
          {
            "name": "Muerte súbita arrítmica (TV/FV) y fibrilación auricular con riesgo tromboembólico",
            "timing": "any",
            "severity": "life_threatening",
            "clinical_clue": "Síncope, palpitaciones o FA nueva (evaluar anticoagulación con Apixabán y CDI)."
          },
          {
            "name": "Síndrome cardiorrenal e hiperpotasemia/hipopotasemia por terapia combinada",
            "timing": "subacute",
            "severity": "severe",
            "clinical_clue": "Elevación aguda de creatinina (especialmente si co-ingesta de AINE) o K+ >5.5 / <3.5 mEq/L."
          },
          {
            "name": "Shock cardiogénico / edema agudo de pulmón refractario",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "PAS <90 mmHg, hipoperfusión periférica, lactato elevado y oliguria."
          }
        ],
        "prognosis": "Con cuádruple terapia optimizada, la ganancia estimada de sobrevida libre de eventos supera los 6–8 años en pacientes de ~55–65 años. Cada hospitalización por IC marca un punto de inflexión pronóstico que exige intensificar GDMT antes del alta.",
        "escalation_or_hospitalization_criteria": [
          "Edema agudo de pulmón, hipoxemia (SpO2 <90%), PAS <90 mmHg o hipoperfusión -> Urgencias / Unidad Coronaria / UCI",
          "Congestión refractaria a diuréticos orales o empeoramiento renal agudo -> Internación para diurético IV",
          "Criterios 'I-NEED-HELP' de IC avanzada -> Derivación a equipo especializado de IC avanzada"
        ],
        "follow_up_and_monitoring": "Control a 1–2 semanas post-alta o cambio de dosis (TA, FC, peso, signos de congestión, K+, creatinina/TFG), ecocardiograma a los 3–6 meses post-GDMT y conciliación periódica de interacciones (AINEs, QT, K+)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "hfref_chronic_and_decongestion",
          "scenario_label": "IC-FEr (FEVI <=40%): Cuádruple Terapia Fundacional (GDMT) y Manejo Descongestivo",
          "care_settings": [
            "outpatient",
            "ward"
          ],
          "patient_population": "Adultos con IC-FEr NYHA II–IV",
          "default_horizon_days": 90,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "hfref_1L_gdmt_four_pillars",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Fundacional Modificadora de Mortalidad: Cuádruple GDMT (ARNI + Betabloqueante + Espironolactona + Dapagliflozina)",
              "selection_criteria": "Indicación Clase I Nivel A para todo paciente con IC-FEr sin contraindicación; iniciar las 4 clases en dosis bajas simultánea o rápidamente (2–4 semanas) y titular cada 2 semanas hasta dosis objetivo.",
              "non_pharmacological_measures": [
                "Educación de autocuidado, control diario de peso y vacunación (influenza, neumococo, COVID-19, VSR)",
                "Rehabilitación cardíaca supervisada y cribado/reposición IV de ferropenia (ferritina <100 o <300 con TSAT <20%)",
                "Suspender absolutamente AINEs, glitazonas y calcioantagonistas no dihidropiridínicos (verapamilo/diltiazem)"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_HF_2021_2023",
                  "recommendation_class": "Class I",
                  "evidence_level": "A",
                  "section_or_note": "Los 4 pilares reducen mortalidad cardiovascular y hospitalizaciones por IC; implementación acelerada respaldada por STRONG-HF (Update 2023)."
                },
                {
                  "guideline_id": "AHA_ACC_HFSA_HF_2022",
                  "recommendation_class": "COR 1",
                  "evidence_level": "LOE A",
                  "section_or_note": "GDMT cuádruple de inicio prioritario en Estadio C IC-FEr."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Espironolactona",
                  "inn_en": "spironolactone",
                  "drug_class": "Antagonista del receptor mineralocorticoide (ARM)",
                  "rxcui": "9997",
                  "atc": [
                    "C03DA01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "25 mg VO c/24 h inicial (12.5 mg si TFG 30–49); objetivo 25–50 mg/día",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "50 mg/día en IC-FEr",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico indefinido (no suspender aun si mejora FEVI)"
                    },
                    "titration_schedule": "Reevaluar K+ y creatinina a los 7–14 días; subir a 50 mg/día si K+ <5.0 mEq/L y TFG estable.",
                    "adjustments": {
                      "renal": "TFG 30–49: iniciar 12.5 mg/día o 25 mg días alternos. Evitar inicio si TFG <30 mL/min o K+ >5.0 mEq/L.",
                      "hepatic": "Precaución en cirrosis avanzada por hiperpotasemia/encefalopatía.",
                      "elderly_frail": "Alto riesgo de hiperpotasemia si deshidratación o co-ingesta de AINE; monitoreo estricto.",
                      "pregnancy_lactation": "Evitar en embarazo (efecto antiandrogénico fetal)."
                    },
                    "administration_notes": "Si ginecomastia dolorosa cambiar a Eplerenona 25–50 mg/día.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "K+ sérico (a 1 sem, 4 sem y cada 3 meses)",
                      "Creatinina/TFG",
                      "TA"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "spironolactone",
                    "medication_order_template": {
                      "daily_dose_mg": 25.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfref_gdmt_mra",
                      "indication_criticality": 82.0,
                      "relapse_daily_hazard": 0.002
                    },
                    "interaction_watch_notes": "Dominios HYPER_K y AKI activos en PASCAL-Rx; vigilar estrictamente con suplementos de K+, trimetoprima, AINEs e IECA/ARNI."
                  }
                },
                {
                  "drug_name_es": "Sacubitril / Valsartán (ARNI)",
                  "inn_en": "sacubitril / valsartan",
                  "drug_class": "Inhibidor dual del receptor de angiotensina y neprilisina (ARNI)",
                  "rxcui": "1656340",
                  "atc": [
                    "C09DX04"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "49/51 mg VO c/12 h (o 24/26 mg c/12 h si virgen de IECA/ARA-II, PAS limítrofe o TFG <30); objetivo 97/103 mg c/12 h",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "194/206 mg/día (97/103 mg c/12 h)",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico indefinido"
                    },
                    "titration_schedule": "Duplicar dosis cada 2–4 semanas según PAS (>=95–100 mmHg), K+ y TFG.",
                    "adjustments": {
                      "renal": "TFG <30 mL/min: iniciar 24/26 mg c/12 h y titular con vigilancia de K+/creatinina.",
                      "hepatic": "Child-Pugh B: iniciar 24/26 mg c/12 h. Child-Pugh C: contraindicado.",
                      "elderly_frail": "Iniciar 24/26 mg c/12 h; vigilar hipotensión ortostática y caídas.",
                      "pregnancy_lactation": "CONTRAINDICADO (fetotoxicidad grave de bloqueadores SRAA)."
                    },
                    "administration_notes": "EXIGE lavado obligatorio de 36 horas tras suspender cualquier IECA (riesgo de angioedema letal). Si no disponible, usar Enalapril 2.5→10–20 mg c/12 h.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Presión arterial",
                      "K+ sérico",
                      "Creatinina/TFG",
                      "Signos de angioedema"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 200.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfref_gdmt_arni",
                      "indication_criticality": 86.0,
                      "relapse_daily_hazard": 0.0025
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; evitar combinación con IECA (angioedema) y AINEs (triple whammy AKI)."
                  }
                },
                {
                  "drug_name_es": "Bisoprolol",
                  "inn_en": "bisoprolol",
                  "drug_class": "Betabloqueante cardioselectivo (evidencia mortalidad en IC-FEr)",
                  "rxcui": "19484",
                  "atc": [
                    "C07AB07"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "1.25 mg VO c/24 h inicial (con paciente euvolémico/estabilizado); objetivo 10 mg/día",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "10 mg/día",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico indefinido"
                    },
                    "titration_schedule": "Duplicar cada >=2 semanas (1.25 -> 2.5 -> 5 -> 7.5 -> 10 mg) si FC >=55–60 lpm y sin congestión aguda.",
                    "adjustments": {
                      "renal": "CrCl <20 mL/min: máximo 10 mg/día, titulación cautelosa.",
                      "hepatic": "Insuficiencia hepática grave: iniciar 1.25 mg/día, máximo 10 mg/día.",
                      "elderly_frail": "Vigilar bradicardia sintomática, fatiga y ortostatismo.",
                      "pregnancy_lactation": "Evaluar riesgo-beneficio (monitorizar crecimiento fetal y bradicardia neonatal)."
                    },
                    "administration_notes": "Alternativas equivalentes con evidencia en IC-FEr: Carvedilol o Metoprolol succinato. No iniciar en shock cardiogénico o edema pulmonar agudo descompensado.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Frecuencia cardíaca",
                      "Presión arterial",
                      "Bloqueo AV en ECG",
                      "Congestión"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 5.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfref_gdmt_bb",
                      "indication_criticality": 85.0,
                      "relapse_daily_hazard": 0.0025
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; vigilar bradicardia sinérgica con Amiodarona/Digoxina."
                  }
                },
                {
                  "drug_name_es": "Dapagliflozina",
                  "inn_en": "dapagliflozin",
                  "drug_class": "Inhibidor del cotransportador SGLT2 (iSGLT2)",
                  "rxcui": "1488564",
                  "atc": [
                    "A10BK01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "10 mg VO c/24 h (dosis fija, independientemente de presencia de diabetes)",
                    "route": "oral",
                    "frequency_label": "Una vez al día (no requiere titulación)",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "10 mg/día",
                    "duration": {
                      "min_days": 365,
                      "max_days": null,
                      "label": "Crónico indefinido"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "Seguro iniciar hasta TFG >=20–25 mL/min (Empagliflozina >=20); un descenso inicial de TFG 10–15% es hemodinámico esperado y nefroprotector.",
                      "hepatic": "Sin ajuste en Child-Pugh A/B; precaución en Child-Pugh C.",
                      "elderly_frail": "Vigilar depleción de volumen (ajustar diurético de asa) e infecciones micóticas genitales.",
                      "pregnancy_lactation": "Evitar en embarazo y lactancia."
                    },
                    "administration_notes": "Suspender temporalmente 3 días antes de cirugía mayor o durante enfermedad aguda con ayuno prolongado ('sick-day rules': riesgo raro de cetoacidosis euglucémica).",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Estado de volumen",
                      "TFG",
                      "Infecciones genitales",
                      "Cetonas si síntomas en enfermedad aguda"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 10.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfref_gdmt_sglt2i",
                      "indication_criticality": 84.0,
                      "relapse_daily_hazard": 0.002
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; potencia natriuresis de Furosemida (reevaluar dosis diurética para evitar hipotensión/AKI)."
                  }
                }
              ]
            },
            {
              "line_id": "hfref_decongestion_furosemide",
              "line_kind": "decongestion_symptomatic",
              "line_rank": 2,
              "line_label": "Descongestión Sintomática Obligatoria ante Sobrecarga de Volumen: Furosemida VO/IV",
              "selection_criteria": "Indicación Clase I en todo paciente con signos o síntomas de congestión pulmonar o periférica; titular hasta la dosis mínima efectiva que mantenga euvolemia.",
              "non_pharmacological_measures": [
                "Registro diario de peso y balance hídrico en descompensación",
                "Restricción moderada de sodio (<2–3 g/día) y restricción hídrica solo en hiponatremia/congestión grave"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_HF_2021_2023",
                  "recommendation_class": "Class I",
                  "evidence_level": "C",
                  "section_or_note": "Alivio rápido de congestión y reducción de rehospitalizaciones; combinar siempre con los 4 pilares GDMT."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Furosemida",
                  "inn_en": "furosemide",
                  "drug_class": "Diurético de asa",
                  "rxcui": "4603",
                  "atc": [
                    "C03CA01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "En descompensación aguda IV: 1–2× dosis oral diaria habitual en bolo IV (o 20–40 mg IV si virgen de diuréticos)",
                    "maintenance_dose": "20–80 mg VO c/12–24 h según estado congestivo (estándar crónico 40 mg/día)",
                    "route": "oral",
                    "frequency_label": "Cada 12–24 horas (evitar dosis tardías nocturnas)",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "Hasta 240–400 mg/día en resistencia diurética / ERC avanzada bajo monitoreo",
                    "duration": {
                      "min_days": 7,
                      "max_days": null,
                      "label": "Mientras exista tendencia a congestión; reducir a mínima dosis euvolémica"
                    },
                    "titration_schedule": "Ajustar según peso seco, edemas y respuesta natriurética; en descompensación IV evaluar diuresis a las 2–6 h.",
                    "adjustments": {
                      "renal": "En ERC se requieren dosis umbral MÁS ALTAS para alcanzar el túbulo (secreción OAT1/3 competida por uremia); vigilar hipovolemia/AKI.",
                      "hepatic": "Riesgo elevado de hipopotasemia y alcalosis metabólica desencadenante de encefalopatía hepática.",
                      "elderly_frail": "Vigilar ortostatismo, caídas, hipopotasemia e hipomagnesemia.",
                      "pregnancy_lactation": "Usar solo si congestión materna clara (puede reducir perfusión placentaria)."
                    },
                    "administration_notes": "Biodisponibilidad oral variable (~50%); en edema intestinal severo usar vía IV o Torasemida oral.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Peso diario",
                      "K+ y Mg2+ séricos",
                      "Creatinina/TFG",
                      "Presión arterial"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "furosemide",
                    "medication_order_template": {
                      "daily_dose_mg": 40.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "chronic",
                      "days_on_therapy": 30.0,
                      "loading_dose_given": false,
                      "indication": "hfref_decongestion",
                      "indication_criticality": 75.0,
                      "relapse_daily_hazard": 0.012
                    },
                    "interaction_watch_notes": "Sinergia nefrotóxica crítica con AINEs (syn_loop_nsaid_aki en PASCAL-Rx) + depleción K+/Mg2+ que potencia riesgo de torsades bajo fármacos QT_KNOWN."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_HFREF_NSAIDS_HARM",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "CLASE III (DAÑO — ESC/AHA): Los AINEs provocan retención hidrosalina, resistencia a diuréticos, descompensación de IC-FEr y sinergia AKI con Furosemida/SRAA (syn_loop_nsaid_aki).",
          "guideline_ref": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "id": "DXGR_HFREF_NON_DHP_CCB",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [],
          "trigger_atc_prefixes": [
            "C08DA",
            "C08DB"
          ],
          "trigger_rx_tags": [
            "NON_DHP_CCB"
          ],
          "message": "Los calcioantagonistas no dihidropiridínicos (verapamilo, diltiazem) son inotrópicos negativos y empeoran hospitalizaciones y mortalidad en IC-FEr.",
          "guideline_ref": "ESC_HF_2021_2023"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ESC_HF_2021_2023"
        },
        {
          "type": "GUIDELINE",
          "id": "AHA_ACC_HFSA_HF_2022"
        },
        {
          "type": "GUIDELINE",
          "id": "UNIVERSAL_DEF_HF_2021"
        },
        {
          "type": "PMID",
          "id": "10471456",
          "note": "Pitt et al. RALES NEJM 1999 (Espironolactona en IC-FEr)"
        },
        {
          "type": "ICD11",
          "id": "BD10"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "01546bad62e14190",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "intracerebral_hemorrhage": {
      "id": "intracerebral_hemorrhage",
      "name_es": "Hemorragia Intracerebral Espontánea (HIC)",
      "name_en": "Spontaneous Intracerebral Hemorrhage (ICH)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "definitional_gold_standard",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "8B00",
          "title_es": "Hemorragia intracerebral",
          "title_en": "Intracerebral haemorrhage",
          "chapter_code": "08",
          "chapter_name_es": "Enfermedades del sistema nervioso",
          "foundation_uri": "http://id.who.int/icd/entity/1442995018"
        },
        "cross_maps": {
          "icd10": [
            "I61.9",
            "I61.0",
            "I61.1"
          ],
          "snomed_ct": [
            "274100004"
          ],
          "mondo": [
            "MONDO:0002279"
          ],
          "orpha": [],
          "mesh": [
            "D002543"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "HIC",
          "ACV hemorrágico",
          "Hemorragia intraparenquimatosa",
          "Hematoma intracerebral"
        ],
        "synonyms_en": [
          "ICH",
          "Intracerebral hemorrhage",
          "Hemorrhagic stroke"
        ],
        "specialties": [
          "Neurología",
          "Neurocirugía",
          "Terapia Intensiva",
          "Emergentología"
        ],
        "organ_systems": [
          "Sistema Nervioso Central",
          "Cardiovascular"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "hyperacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Extravasación aguda de sangre dentro del parénquima encefálico causada habitualmente por microangiopatía hipertensiva (ganglios basales, tálamo, protuberancia, cerebelo) o angiopatía amiloide cerebral (lobar en mayores). Representa una emergencia neurocrítica con mortalidad de 30–40% a 30 días donde el diagnóstico definitivo es la TC craneal sin contraste y las intervenciones que salvan vidas en la primera hora son la reversión inmediata de anticoagulación y el descenso suave y sostenido de la presión arterial sistólica hacia ~140 mmHg.",
        "fisiopatologia_esencial": "La rotura de arteriolas perforantes genera un hematoma que comprime mecánicamente el parénquima; hasta 30–40% de los hematomas se expanden en las primeras 3–6 horas (principal predictor modificable de muerte), seguido de edema perilesional inflamatorio, hidrocefalia obstructiva y riesgo de herniación.",
        "epidemiologia_clave": "Constituye 10–20% de los ACV (hasta 25% en LATAM y Asia); incidencia creciente de HIC asociada a anticoagulantes orales.",
        "factores_de_riesgo": [
          "Hipertensión arterial crónica no controlada (principal causa de HIC profunda)",
          "Anticoagulación oral (AVK o DOACs) y trombólisis reciente",
          "Angiopatía amiloide cerebral (HIC lobar recurrente en >60 años)",
          "Malformaciones arteriovenosas, aneurismas, cocaína/simpaticomiméticos y coagulopatía"
        ],
        "contextos_atencion": [
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "La TC craneal sin contraste tiene sensibilidad >95% en fase hiperaguda y es el estándar definitorio obligatorio (mutuamente excluyente con ACV isquémico).",
          "Si el paciente recibe anticoagulantes (warfarina, apixabán, rivaroxabán, dabigatrán, heparina), revertir la anticoagulación DE INMEDIATO sin esperar el RIN/anti-Xa completo si la clínica y el fármaco son conocidos (AHA/ASA 2022 Clase I).",
          "Descender la PAS suavemente hacia ~140 mmHg (rango 130–150 mmHg) en las primeras horas con labetalol o nicardipina IV, evitando caídas bruscas >70 mmHg en 1 hora ni PAS <130 mmHg (riesgo de isquemia/AKI).",
          "NO prescribir fenitoína profiláctica sin crisis convulsivas (AHA/ASA 2022 Clase III Daño: empeora el pronóstico funcional)."
        ],
        "trampas_diagnosticas": [
          "Confiar en la ausencia de cefalea o vómitos para asumir que un déficit focal es isquémico: hasta 40–50% de las HIC pequeñas cursan sin cefalea intensa ni coma.",
          "Retrasar la consulta neuroquirúrgica en hematomas cerebelosos (>3 cm o compresión del tronco/hidrocefalia), donde la evacuación urgente salva la vida.",
          "Mantener aspirina, AINEs o profilaxis farmacológica con heparina el primer día antes de comprobar estabilidad del hematoma."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "acute_ischemic_stroke",
            "icd11_code": "8B11",
            "name_es": "ACV Isquémico Agudo (mutuamente excluyente en TC sin contraste)",
            "distinguishing_clue": "Ausencia de hiperdensidad hemática en TC craneal sin contraste."
          },
          {
            "disease_id": "convulsive_status_epilepticus",
            "icd11_code": "8A62",
            "name_es": "Estatus Epiléptico / Hemorragia Subaracnoidea",
            "distinguishing_clue": "La HIC lobar puede debutar con convulsiones; la HSA muestra sangre en cisternas basales/surcos."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "sudden_unilateral_arm_leg_weakness",
          "name": "Hemiparesia o déficit motor focal súbito unilateral",
          "kind": "sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0001269",
          "snomed_ct": "50582007",
          "lr_pos": {
            "low": 3.2,
            "high": 5.5
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.55
          },
          "independence_group": "focal_motor_deficit",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005",
          "clinical_pearl": "Compartido con ACV isquémico; la diferenciación definitiva exige TC craneal sin contraste."
        },
        {
          "id": "acute_facial_droop",
          "name": "Asimetría facial central aguda",
          "kind": "sign",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0010628",
          "snomed_ct": "398979000",
          "lr_pos": {
            "low": 2.8,
            "high": 5.0
          },
          "lr_neg": {
            "low": 0.45,
            "high": 0.65
          },
          "independence_group": "focal_motor_deficit",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005"
        },
        {
          "id": "acute_aphasia_or_dysarthria",
          "name": "Afasia o disartria aguda",
          "kind": "sign",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0002381",
          "snomed_ct": "87486003",
          "lr_pos": {
            "low": 2.5,
            "high": 4.5
          },
          "lr_neg": {
            "low": 0.48,
            "high": 0.68
          },
          "independence_group": "cortical_language",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Goldstein_JAMA_RCE_Stroke_2005"
        },
        {
          "id": "severe_thunderclap_headache_vomiting_ich",
          "name": "Cefalea intensa súbita acompañada de vómitos agudos",
          "kind": "symptom",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "hpo_id": "HP:0002315",
          "snomed_ct": "25064002",
          "lr_pos": {
            "low": 2.4,
            "high": 4.2
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.72
          },
          "independence_group": "intracranial_pressure_rise",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Runchey_JAMA_RCE_ICH_2010",
          "clinical_pearl": "Aumenta la probabilidad de HIC frente a isquemia (JAMA RCE 2010), pero su ausencia no excluye sangrado."
        },
        {
          "id": "severe_hypertension_sbp_gt_220",
          "name": "Crisis hipertensiva severa al ingreso (PAS >220 mmHg)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.5,
            "high": 5.0
          },
          "lr_neg": {
            "low": 0.72,
            "high": 0.88
          },
          "independence_group": "hypertensive_surge",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Runchey_JAMA_RCE_ICH_2010",
          "clinical_pearl": "PAS >220 mmHg es un fuerte predictor clínico de HIC y motor de expansión precoz del hematoma."
        },
        {
          "id": "acute_confusion",
          "name": "Deterioro progresivo del sensorio o coma (GCS <15)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001289",
          "snomed_ct": "40917007",
          "loinc_code": "9269-2",
          "lr_pos": {
            "low": 2.6,
            "high": 4.8
          },
          "lr_neg": {
            "low": 0.48,
            "high": 0.68
          },
          "independence_group": "intracranial_pressure_rise",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Runchey_JAMA_RCE_ICH_2010",
          "clinical_pearl": "Principal determinante pronóstico del puntaje ICH Score; si GCS <=8 proteger vía aérea de inmediato."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.015,
        "treat_threshold": 0.75,
        "is_time_critical_empiric": false,
        "rationale": "La reversión de anticoagulantes y metas intensivas de PA requieren confirmación inmediata por TC craneal sin contraste (<=20 min)."
      },
      "pretest_priors_by_setting": {
        "emergency": {
          "low": 0.02,
          "high": 0.06
        },
        "ward": {
          "low": 0.01,
          "high": 0.03
        },
        "icu": {
          "low": 0.05,
          "high": 0.12
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "emergency": 82.0,
          "ward": 75.0,
          "icu": 85.0
        },
        "fn_catastrophic_k": 5.5,
        "fp_catastrophic_k": 2.2,
        "delay_rate_per_hour_by_setting": {
          "emergency": 1.6,
          "ward": 1.2,
          "icu": 1.8
        },
        "acute_instability_delay_rate_per_hour": 6.0,
        "acute_instability_red_flag_ids": [
          "acute_confusion",
          "severe_hypertension_sbp_gt_220",
          "severe_thunderclap_headache_vomiting_ich"
        ],
        "l_anchor_full_clu": 22.0,
        "l_anchor_emp_clu": 18.0,
        "default_tx_harm_full_clu": 9.0,
        "default_tx_harm_emp_clu": 8.0,
        "gamma_stop": 0.15
      },
      "definitional_gate": {
        "criteria_id": "aha_ich_2022_diagnostic_criteria",
        "required_item_ids": [
          "ct_head_confirmed_parenchymal_blood"
        ],
        "gold_standard_item_ids": [
          "ct_head_confirmed_parenchymal_blood"
        ],
        "blocking_message_es": "Estándar definitorio AHA/ASA 2022: requiere confirmación objetiva de sangre intraparenquimatosa en TC craneal sin contraste (o RM GRE/SWI)."
      },
      "mandatory_stat_actions": [
        {
          "id": "ich_stat_ct_reversal_bp_bundle",
          "name": "Paquete HIC STAT: TC craneal <=20 min + verificar anticoagulación para reversión inmediata + control suave de PAS (~140 mmHg) + vía aérea si GCS <=8",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "acute_confusion",
            "severe_hypertension_sbp_gt_220",
            "severe_thunderclap_headache_vomiting_ich"
          ],
          "reason_es": "Guía AHA/ASA 2022 Clase I: revertir anticoagulantes y controlar hipertensión en la 1.ª hora frena la expansión letal del hematoma.",
          "turnaround_hours": 0.25,
          "feeds_pascal_rx_labs": [
            "platelets_k",
            "gfr_ml_min"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "ct_head_noncontrast_ich",
          "name": "TC craneal sin contraste STAT (confirmación de hematoma intraparenquimatoso, volumen ABC/2 e intraventricular)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Estándar de oro inmediato para confirmar o excluir hemorragia intracerebral aguda y cuantificar volumen/efecto de masa.",
          "expected_findings": "Colección hiperdensa intraparenquimatosa (40–80 UH), eventual volcado intraventricular o desviación de línea media.",
          "sensitivity": {
            "low": 0.94,
            "high": 0.99
          },
          "specificity": {
            "low": 0.97,
            "high": 0.99
          },
          "lr_pos": {
            "low": 35.0,
            "high": 90.0
          },
          "lr_neg": {
            "low": 0.015,
            "high": 0.06
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Kidwell_JAMA_2004",
          "turnaround_hours": 0.35,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.3,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "acute_ich_ct",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "AHA_ASA_ICH_2022"
          ]
        },
        {
          "id": "ct_angiography_spot_sign_ich",
          "name": "Angio-TC cerebral (signo del punto 'spot sign' y exclusión de MAV/aneurisma subyacente)",
          "category": "imaging",
          "role": "etiology_identification",
          "hypothesis_purpose": "Identificar extravasación activa (alto riesgo de expansión) y descartar lesión vascular estructural en <70 años o HIC lobar.",
          "expected_findings": "Foco de contraste dentro del hematoma (spot sign) o malformación arteriovenosa / aneurisma.",
          "sensitivity": {
            "low": 0.6,
            "high": 0.78
          },
          "specificity": {
            "low": 0.85,
            "high": 0.94
          },
          "lr_pos": {
            "low": 4.5,
            "high": 11.0
          },
          "lr_neg": {
            "low": 0.24,
            "high": 0.44
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "AHA_ASA_ICH_2022",
          "turnaround_hours": 0.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.6,
          "care_settings": [
            "emergency",
            "icu"
          ],
          "independence_group": "ich_vascular_imaging",
          "axis_correlation_tier": "same_organ_system",
          "guideline_refs": [
            "AHA_ASA_ICH_2022"
          ]
        },
        {
          "id": "ich_baseline_coag_platelets_glucose",
          "name": "Batería basal neurocrítica HIC (RIN/TP, KPTT, plaquetas, fibrinógeno, creatinina, glucemia)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Guiar reversión inmediata de coagulopatía/anticoagulantes y control glucémico/renal en UCI.",
          "expected_findings": "Detección de RIN elevado, trombocitopenia o efecto DOAC.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "AHA_ASA_ICH_2022",
          "turnaround_hours": 0.25,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "AHA_ASA_ICH_2022"
          ],
          "feeds_pascal_rx_labs": [
            "platelets_k",
            "gfr_ml_min"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "aha_ich_2022_diagnostic_criteria",
          "name": "Criterio Definitorio y Estratificación Temprana de HIC (AHA/ASA 2022)",
          "source_guideline_ref": "AHA_ASA_ICH_2022",
          "criteria_type": "categorical_rules",
          "summary": "Confirmación por neuroimagen sin contraste y evaluación de señales de alarma neuroquirúrgica (fosa posterior / volumen >=30 mL / hidrocefalia).",
          "items": [
            {
              "id": "ct_head_confirmed_parenchymal_blood",
              "label": "Hematoma intraparenquimatoso confirmado en TC craneal sin contraste (o RM GRE/SWI)",
              "group": "gold_standard",
              "required": true,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "ct_head_noncontrast_ich",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "ct_head_noncontrast_ich",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "ich_gcs_le_12_or_infratentorial",
              "label": "Compromiso severo del sensorio (GCS <=12), localización cerebelosa o volcado intraventricular",
              "group": "severity",
              "prefill_rule": {
                "true_when": {
                  "op": "vital",
                  "field": "gcs_total",
                  "compare": "<=",
                  "value": 12
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "ICH_CONFIRMED_NEUROSURG_ALERT",
              "label": "HIC Confirmada con Criterio de Neurocirugía / UCI Neurocrítica",
              "required_item_ids": [
                "ct_head_confirmed_parenchymal_blood",
                "ich_gcs_le_12_or_infratentorial"
              ],
              "clinical_action": "Interconsulta neuroquirúrgica inmediata (drenaje ventricular / evacuación cerebelosa), reversión de anticoagulación y control IV de PAS ~140 mmHg."
            },
            {
              "classification": "ICH_CONFIRMED_STANDARD",
              "label": "HIC Espontánea Confirmada",
              "required_item_ids": [
                "ct_head_confirmed_parenchymal_blood"
              ],
              "clinical_action": "Suspender/revertir anticoagulantes, controlar PAS suavemente ~140 mmHg, normotermia, normoglucemia y repetir TC a 6–24 h."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Expansión del hematoma en primeras 6 h, hipertensión intracraneal, herniación uncal/amigdalina y mortalidad >50% en hematomas extensos o anticoagulados.",
        "expected_course_treated": "El paquete de cuidados intensivos precoces (INTERACT3: control suave PAS, reversión anticoagulación, normoglucemia y normotermia) reduce expansión del hematoma y mejora pronóstico funcional.",
        "response_milestones": [
          {
            "timeframe": "1–6 horas",
            "expected_markers": "PAS estable en 130–145 mmHg sin caídas bruscas, anticoagulación revertida (RIN <1.3) y TC control sin expansión significativa.",
            "action_if_no_response": "Si deterioro neurológico o hidrocefalia aguda, TC inmediata y evaluación neuroquirúrgica de drenaje ventricular externo o cirugía mínimamente invasiva."
          },
          {
            "timeframe": "48–72 horas",
            "expected_markers": "Estabilidad del edema perilesional, transición a antihipertensivos orales (amlodipino/IECA) y compresión neumática intermitente para profilaxis de TVP.",
            "action_if_no_response": "Vigilar síndrome de hipertensión endocraneana (pico edema días 3–7), fiebre neurogénica o infección respiratoria."
          }
        ],
        "stages_or_phenotypes": [
          "HIC hipertensiva profunda (putamen, tálamo, puente, cerebelo)",
          "HIC lobar (angiopatía amiloide cerebral o malformación vascular)",
          "HIC asociada a anticoagulantes (AVK o DOACs — máxima urgencia de reversión)"
        ],
        "complications": [
          {
            "name": "Expansión precoz del hematoma y herniación cerebral",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Caída del GCS >=2 puntos, anisocoria o aparición de bradicardia/hipertensión en las primeras 6–24 h."
          },
          {
            "name": "Hidrocefalia obstructiva aguda por volcado intraventricular",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Somnolencia progresiva con dilatación ventricular en TC control (requiere DVE)."
          }
        ],
        "prognosis": "Estratificada por el ICH Score (GCS, volumen >=30 mL, volcado intraventricular, infratentorial, edad >=80); evitar decisiones prematuras de limitación del esfuerzo en las primeras 24–48 h.",
        "escalation_or_hospitalization_criteria": [
          "Toda HIC confirmada requiere ingreso a UCI neurocrítica o Unidad de ACV especializada",
          "Hematoma cerebeloso >3 cm, hidrocefalia o deterioro progresivo → neurocirugía urgente"
        ],
        "follow_up_and_monitoring": "Examen neurológico horario, control estricto de PA a largo plazo (<130/80 mmHg para prevenir recurrencia), RM diferida tras reabsorción para descartar lesión estructural/angiopatía amiloide y rehabilitación integral."
      },
      "treatment_schemes": [
        {
          "scenario_id": "ich_acute_neurocritical_bundle",
          "scenario_label": "Hemorragia Intracerebral Aguda — Control de PA, Reversión y Neuroprotección (AHA/ASA 2022)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con HIC espontánea confirmada en TC craneal",
          "default_horizon_days": 14,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "ich_1L_iv_bp_control_and_reversal",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Aguda: Labetalol IV (titulado a PAS ~140 mmHg) + Reversión inmediata de anticoagulación si aplica",
              "selection_criteria": "Control suave y sostenido de PAS entre 130–150 mmHg en pacientes con PAS 150–220 mmHg (evitando descenso >70 mmHg en 1 h) y reversión STAT de AVK (4F-PCC + Vit K) o DOACs.",
              "non_pharmacological_measures": [
                "Cabecera a 30°, protección de vía aérea si GCS <=8 y compresión neumática intermitente desde día 0 (profilaxis TVP mecánica)",
                "Control glucémico evitando hipoglucemia (<70 mg/dL) e hiperglucemia severa (>180 mg/dL)",
                "Consulta neuroquirúrgica urgente si hematoma cerebeloso >3 cm, hidrocefalia o deterioro progresivo"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ASA_ICH_2022",
                  "recommendation_class": "Class IIa",
                  "evidence_level": "Level B",
                  "section_or_note": "Meta PAS ~140 mmHg suave y sostenida (evitar <130 mmHg); reversión de anticoagulantes es Clase I Nivel B."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Labetalol IV (control agudo de PA)",
                  "inn_en": "labetalol",
                  "drug_class": "Betabloqueante con bloqueo alfa-1 titulable IV",
                  "rxcui": "6185",
                  "atc": [
                    "C07AG01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "10–20 mg IV lento en 2 min",
                    "maintenance_dose": "Bolos de 10–20 mg IV cada 10–15 min o infusión continua 0.5–2 mg/min titulada a PAS 130–150 mmHg (alternativa: nicardipina IV 5–15 mg/h)",
                    "route": "iv",
                    "frequency_label": "Infusión IV titulada a meta de PAS",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "300 mg acumulados en bolos",
                    "duration": {
                      "min_days": 1,
                      "max_days": 3,
                      "label": "Primeras 24–72 h hasta transición a antihipertensivos orales"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Reducir dosis en insuficiencia hepática.",
                      "elderly_frail": "Vigilar bradicardia y evitar descensos abruptos de PAS.",
                      "pregnancy_lactation": "Elección de preferencia en embarazo."
                    },
                    "tdm_target": "PAS 130–150 mmHg (evitar descenso >70 mmHg en 1 h)",
                    "monitoring_parameters": [
                      "Presión arterial invasiva continua",
                      "Frecuencia cardíaca",
                      "Examen neurológico horario"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 150.0,
                      "route": "iv",
                      "infusion_mode": "continuous",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "ich_acute_bp_lowering",
                      "indication_criticality": 98,
                      "relapse_daily_hazard": 0.1
                    }
                  }
                }
              ]
            },
            {
              "line_id": "ich_adj_normothermia_and_oral_bp_transition",
              "line_kind": "adjunctive",
              "line_rank": 2,
              "line_label": "Soporte Neuroprotector y Transición Oral: Paracetamol (normotermia) + Amlodipino VO",
              "selection_criteria": "Control estricto de normotermia (T <37.5 °C) con paracetamol sin riesgo hemorrágico (evitando AINEs) y transición a amlodipino oral para control sostenido de PA.",
              "guideline_recommendations": [
                {
                  "guideline_id": "AHA_ASA_ICH_2022",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level B",
                  "section_or_note": "Control sostenido de PA (<130/80 mmHg a largo plazo) y tratamiento de fiebre para prevenir lesión cerebral secundaria."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Paracetamol",
                  "inn_en": "acetaminophen",
                  "drug_class": "Antipirético / analgésico no AINE",
                  "rxcui": "161",
                  "atc": [
                    "N02BE01"
                  ],
                  "role_in_regimen": "adjunctive",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "1000 mg IV o VO cada 8 horas si T >=37.5 °C o cefalea (máx 3000 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 8 horas",
                    "dosing_interval_days": 0.333,
                    "max_daily_dose_text": "3000 mg/día (2000 mg/día en hepatopatía/alcoholismo)",
                    "duration": {
                      "min_days": 2,
                      "max_days": 7,
                      "label": "Durante fase neurocrítica aguda"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste habitual.",
                      "hepatic": "Reducir a <=2000 mg/día en cirrosis/hepatopatía.",
                      "elderly_frail": "No superar 3000 mg/día.",
                      "pregnancy_lactation": "Compatible."
                    },
                    "tdm_target": "Temperatura central <37.5 °C",
                    "monitoring_parameters": [
                      "Temperatura cada 4 h",
                      "Transaminasas si uso prolongado"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "acetaminophen",
                    "medication_order_template": {
                      "daily_dose_mg": 3000.0,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "ich_normothermia_fever_control",
                      "indication_criticality": 70,
                      "relapse_daily_hazard": 0.01
                    }
                  }
                },
                {
                  "drug_name_es": "Amlodipino",
                  "inn_en": "amlodipine",
                  "drug_class": "Calcioantagonista dihidropiridínico (transición oral)",
                  "rxcui": "17767",
                  "atc": [
                    "C08CA01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "5–10 mg VO cada 24 h (iniciar tras estabilidad de las primeras 24–48 h y prueba de deglución segura)",
                    "route": "oral",
                    "frequency_label": "Una vez al día",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "10 mg/día",
                    "duration": {
                      "min_days": 90,
                      "max_days": null,
                      "label": "Prevención secundaria crónica de recurrencia de HIC (meta <130/80 mmHg)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Iniciar con 2.5 mg/d en insuficiencia hepática.",
                      "elderly_frail": "Iniciar con 2.5–5 mg/d.",
                      "pregnancy_lactation": "Evaluar alternativas en embarazo (nifedipina/labetalol)."
                    },
                    "tdm_target": "PA sostenida <130/80 mmHg al alta",
                    "monitoring_parameters": [
                      "Presión arterial diaria",
                      "Edema maleolar"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "amlodipine",
                    "medication_order_template": {
                      "daily_dose_mg": 5.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "ich_secondary_hypertension_control",
                      "indication_criticality": 88,
                      "relapse_daily_hazard": 0.02
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_ICH_ANTICOAGULANTS_CONTRAINDICATED",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "apixaban"
          ],
          "trigger_atc_prefixes": [
            "B01AF",
            "B01AB",
            "B01AA"
          ],
          "trigger_rx_tags": [
            "ANTICOAGULANT",
            "DOAC"
          ],
          "message": "EMERGENCIA HIC: Anticoagulante activo (DOAC/AVK/heparina) CONTRAINDICADO en hemorragia intracerebral aguda — SUSPENDER Y REVERTIR DE INMEDIATO (4F-PCC / andexanet / idarucizumab / vitamina K IV).",
          "guideline_ref": "AHA_ASA_ICH_2022"
        },
        {
          "id": "DXGR_ICH_PHENYTOIN_PROPHYLAXIS_HARM",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "phenytoin"
          ],
          "trigger_atc_prefixes": [
            "N03AB02"
          ],
          "trigger_rx_tags": [
            "NONLINEAR_MM"
          ],
          "message": "CLASE III (DAÑO — AHA/ASA 2022): NO utilizar fenitoína como profilaxis anticonvulsiva rutinaria en HIC (se asocia a peor desenlace funcional y fiebre/hepatotoxicidad). Si hay crisis clínica, preferir levetiracetam.",
          "guideline_ref": "AHA_ASA_ICH_2022"
        },
        {
          "id": "DXGR_ICH_NSAIDS_BLEED",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "AINEs contraindicados en HIC aguda: alteran la función plaquetaria, elevan la PA y favorecen la expansión del hematoma. Utilizar paracetamol para cefalea o fiebre.",
          "guideline_ref": "AHA_ASA_ICH_2022"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "AHA_ASA_ICH_2022"
        },
        {
          "type": "PMID",
          "id": "20530782",
          "note": "Runchey & McGee JAMA RCE 2010 (Semiología HIC vs isquemia)"
        },
        {
          "type": "PMID",
          "id": "15494582",
          "note": "Kidwell et al. JAMA 2004 (TC sin contraste en HIC hiperaguda)"
        },
        {
          "type": "ICD11",
          "id": "8B00"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "a15793f2f7ab2bc8",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "invasive_pulmonary_aspergillosis": {
      "id": "invasive_pulmonary_aspergillosis",
      "name_es": "Aspergilosis Pulmonar Invasiva",
      "name_en": "Invasive Pulmonary Aspergillosis",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "1F20.0",
          "title_es": "Aspergilosis pulmonar invasiva",
          "title_en": "Invasive pulmonary aspergillosis",
          "chapter_code": "01",
          "chapter_name_es": "Algunas enfermedades infecciosas o parasitarias",
          "foundation_uri": "http://id.who.int/icd/entity/1463737126"
        },
        "cross_maps": {
          "icd10": [
            "B44.0"
          ],
          "snomed_ct": [
            "240717000",
            "426941008"
          ],
          "mondo": [
            "MONDO:0005813"
          ],
          "orpha": [
            "ORPHA:1164"
          ],
          "mesh": [
            "D055732"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "Aspergilosis invasiva pulmonar",
          "Aspergilosis angioinvasiva",
          "API"
        ],
        "synonyms_en": [
          "IPA",
          "Angioinvasive pulmonary aspergillosis"
        ],
        "specialties": [
          "Infectología",
          "Terapia Intensiva",
          "Hematología",
          "Neumología"
        ],
        "organ_systems": [
          "Respiratorio",
          "Inmunitario"
        ],
        "etiology_category": "infectious",
        "temporal_pattern": "subacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Micosis angioinvasiva potencialmente mortal causada principalmente por Aspergillus fumigatus en huéspedes inmunocomprometidos (neutropenia prolongada, trasplante hematopoyético/órgano sólido, corticoides prolongados) y pacientes críticos de UCI (influenza grave/IAPA o COVID-19/CAPA). El retraso en iniciar antifúngicos activos eleva drásticamente la mortalidad, por lo que ante alta sospecha se inicia terapia empírica/preemptiva mientras se confirma micológicamente.",
        "fisiopatologia_esencial": "La inhalación de conidias sin aclaramiento por macrófagos alveolares y neutrófilos permite su germinación en hifas septadas ramificadas a 45° que invaden vasos pulmonares (angioinvasión), generando trombosis, infarto hemorrágico focal (signo del halo en TC) y ulterior cavitación al recuperarse los neutrófilos.",
        "epidemiologia_clave": "Incidencia del 5–15% en leucemia mieloide aguda con neutropenia profunda (>10 días) o trasplante alogénico de médula ósea, y 10–20% en UCI con SDRA por influenza grave o COVID-19.",
        "factores_de_riesgo": [
          "Neutropenia profunda (<500/µL por >10 días)",
          "Trasplante alogénico de progenitores hematopoyéticos o de órgano sólido",
          "Corticoterapia prolongada (>=0.3 mg/kg/día prednisona >=3 semanas)",
          "Influenza grave (IAPA) o COVID-19 crítico en UCI (CAPA)",
          "EPOC grave en UCI con corticoides sistémicos"
        ],
        "contextos_atencion": [
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "El signo del halo en TC torácica es precoz y fugaz (desaparece en 5–7 días); realizar TC de alta resolución sin esperar radiografía patológica.",
          "El galactomanano en LBA supera ampliamente al sérico en pacientes no neutropénicos o en UCI.",
          "Voriconazol exhibe cinética no lineal (Michaelis–Menten) vía CYP2C19 y fuerte inhibición CYP3A4: exige TDM de valle y chequeo estricto con PASCAL Concomitant.",
          "Isavuconazol ofrece eficacia no inferior (ensayo SECURE) con mejor tolerancia hepática y sin prolongación del QTc (incluso lo acorta levemente)."
        ],
        "trampas_diagnosticas": [
          "Confiar en una radiografía de tórax normal para descartar API en neutropénicos febriles.",
          "Descartar API por galactomanano sérico negativo en pacientes no neutropénicos o ya expuestos a profilaxis antimoho.",
          "Confundir mucormicosis pulmonar con API (la mucormicosis es resistente a voriconazol y suele mostrar signo del halo reverso y sinusitis necrótica)."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "community_acquired_pneumonia",
            "icd11_code": "CA40.0",
            "name_es": "Neumonía bacteriana necrotizante o nosocomial",
            "distinguishing_clue": "Respuesta a antibióticos de amplio espectro, tinción/cultivo bacteriano positivo y galactomanano negativo."
          },
          {
            "disease_id": null,
            "icd11_code": "1F2B",
            "name_es": "Mucormicosis pulmonar",
            "distinguishing_clue": "Hifas no septadas en ángulo de 90°, signo del halo reverso, galactomanano y beta-D-glucano persistentemente negativos."
          },
          {
            "disease_id": null,
            "icd11_code": "1F28",
            "name_es": "Neumonía por Pneumocystis jirovecii (PJP)",
            "distinguishing_clue": "Infiltrado en vidrio esmerilado difuso bilateral, LDH muy elevada, beta-D-glucano alto con galactomanano negativo."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "fever_refractory_antibiotics",
          "name": "Fiebre persistente >72–96 h refractaria a antibióticos de amplio espectro",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": true,
          "lr_pos": {
            "low": 1.6,
            "high": 2.8
          },
          "lr_neg": {
            "low": 0.35,
            "high": 0.65
          },
          "independence_group": "clinical_host",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "clinical_pearl": "Suele ser la única manifestación inicial en el paciente neutropénico febril."
        },
        {
          "id": "pleuritic_chest_pain",
          "name": "Dolor torácico pleurítico focal",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "lr_pos": {
            "low": 2.0,
            "high": 3.8
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.85
          },
          "independence_group": "angioinvasion_semiology",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "C",
          "evidence_origin": "expert_calibrated",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "clinical_pearl": "Traduce infarto pulmonar periférico por angioinvasión."
        },
        {
          "id": "hemoptysis",
          "name": "Hemoptisis (desde estrías hasta masiva)",
          "kind": "symptom",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 3.0,
            "high": 6.5
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.92
          },
          "independence_group": "angioinvasion_semiology",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "C",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "clinical_pearl": "Riesgo máximo de hemoptisis catastrófica durante la recuperación de neutrófilos."
        },
        {
          "id": "progressive_hypoxemia",
          "name": "Hipoxemia progresiva o empeoramiento ventilatorio en UCI",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 1.4,
            "high": 2.2
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.8
          },
          "independence_group": "respiratory_failure",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "C",
          "evidence_origin": "expert_calibrated",
          "source_ref": "EORTC_MSGERC_2020",
          "clinical_pearl": "Señal clave en CAPA/IAPA en pacientes ventilados que no mejoran tras 5–7 días."
        },
        {
          "id": "nonproductive_cough",
          "name": "Tos seca o escasamente productiva",
          "kind": "symptom",
          "frequency": "common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.1,
            "high": 1.5
          },
          "lr_neg": {
            "low": 0.7,
            "high": 0.9
          },
          "independence_group": "respiratory_failure",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "C",
          "evidence_origin": "expert_calibrated",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "clinical_pearl": "Inespecífica, pero en huésped de riesgo obliga a imagen de alta resolución."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.05,
        "treat_threshold": 0.35,
        "is_time_critical_empiric": true,
        "rationale": "La mortalidad sin tratamiento supera el 60–80%, mientras que la toxicidad inicial de un triazol monitorizado es acotada: umbral terapéutico bajo (35%) y asimetría pascaliana empírica activa."
      },
      "pretest_priors_by_setting": {
        "ward": {
          "low": 0.08,
          "high": 0.18
        },
        "icu": {
          "low": 0.12,
          "high": 0.25
        }
      },
      "prior_spectrum_overrides": [
        {
          "modifier_key": "host_immune_status",
          "modifier_value": "immunocompetent",
          "override_prior": {
            "low": 0.002,
            "high": 0.008
          },
          "rationale": "En pacientes inmunocompetentes sin influenza/COVID crítico, la prevalencia basal de API es <1%; evita falsas alarmas rojas de Voriconazol."
        }
      ],
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "ward": 50.0,
          "icu": 55.0
        },
        "fn_catastrophic_k": 85.5,
        "fp_catastrophic_k": 50.0,
        "delay_rate_per_hour_by_setting": {
          "ward": 0.012,
          "icu": 0.016
        },
        "acute_instability_delay_rate_per_hour": 0.025,
        "acute_instability_red_flag_ids": [
          "hemoptysis",
          "progressive_hypoxemia"
        ],
        "l_anchor_full_clu": 18.0,
        "l_anchor_emp_clu": 0.6,
        "default_tx_harm_full_clu": 6.0,
        "default_tx_harm_emp_clu": 0.4,
        "gamma_stop": 1.0
      },
      "definitional_gate": {
        "criteria_id": "eortc_msgerc_2020_ipa",
        "required_item_ids": [
          "host_factor_present"
        ],
        "gold_standard_item_ids": [
          "histopathology_hyphae_tissue"
        ],
        "blocking_message_es": "Requiere factor de riesgo del huésped (o confirmación histopatológica estéril) antes de declarar API confirmada."
      },
      "mandatory_stat_actions": [
        {
          "id": "baseline_ecg_electrolytes_hepatic",
          "name": "Panel basal pre-antifúngico: ECG (QTc), K+, Mg2+, albúmina, hepatograma y TFG",
          "category": "rx_safety_baseline",
          "reason_es": "Obligatorio para elegir entre Voriconazol e Isavuconazol y eliminar MISSING_CRITICAL_LABS en Concomitant Pascal.",
          "turnaround_hours": 1.0,
          "feeds_pascal_rx_labs": [
            "qtc_ms",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "albumin_g_dl",
            "gfr_ml_min"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "bal_galactomannan",
          "name": "Galactomanano en lavado broncoalveolar (LBA, índice >=1.0)",
          "category": "microbiology",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Detectar antígeno de pared celular de Aspergillus en el compartimento alveolar con alta precisión incluso en pacientes no neutropénicos.",
          "expected_findings": "Índice de densidad óptica (ODI) >= 1.0 en LBA (EORTC/MSGERC 2020).",
          "sensitivity": {
            "low": 0.8,
            "high": 0.9
          },
          "specificity": {
            "low": 0.88,
            "high": 0.95
          },
          "lr_pos": {
            "low": 6.7,
            "high": 16.0
          },
          "lr_neg": {
            "low": 0.11,
            "high": 0.23
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "1_0_to_2_99",
          "default_negative_stratum": "lt_0_5",
          "strata": [
            {
              "stratum_id": "lt_0_5",
              "label": "ODI < 0.5 (Negativo)",
              "numeric_min": 0.0,
              "numeric_max": 0.5,
              "sslr": {
                "low": 0.1,
                "high": 0.2
              },
              "p_given_disease": 0.12,
              "p_given_no_disease": 0.85
            },
            {
              "stratum_id": "0_5_to_0_99",
              "label": "ODI 0.50–0.99 (Zona gris / limítrofe)",
              "numeric_min": 0.5,
              "numeric_max": 1.0,
              "sslr": {
                "low": 1.5,
                "high": 3.0
              },
              "p_given_disease": 0.18,
              "p_given_no_disease": 0.09
            },
            {
              "stratum_id": "1_0_to_2_99",
              "label": "ODI 1.00–2.99 (Positivo)",
              "numeric_min": 1.0,
              "numeric_max": 3.0,
              "sslr": {
                "low": 6.0,
                "high": 12.0
              },
              "p_given_disease": 0.4,
              "p_given_no_disease": 0.05
            },
            {
              "stratum_id": "ge_3_0",
              "label": "ODI >= 3.0 (Fuertemente positivo)",
              "numeric_min": 3.0,
              "numeric_max": null,
              "sslr": {
                "low": 20.0,
                "high": 40.0
              },
              "p_given_disease": 0.3,
              "p_given_no_disease": 0.01
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "EORTC_MSGERC_2020",
          "turnaround_hours": 18,
          "invasiveness": "invasive",
          "procedural_harm_clu": 1.5,
          "care_settings": [
            "ward",
            "icu"
          ],
          "independence_group": "aspergillus_microbiology",
          "axis_correlation_tier": "same_analyte_or_target",
          "limitations_and_pitfalls": "Sensibilidad disminuida bajo profilaxis con posaconazol/voriconazol; posibles falsos positivos por colonización traqueobronquial o soluciones con gluconato.",
          "guideline_refs": [
            "IDSA_ASPERGILLOSIS_2016",
            "EORTC_MSGERC_2020"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "serum_galactomannan",
          "name": "Galactomanano sérico (índice >=1.0 o >=0.7 en dos muestras)",
          "category": "microbiology",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Detectar angioinvasión sistémica en pacientes neutropénicos sin requerir broncoscopia.",
          "expected_findings": "ODI >= 1.0 en muestra única o >= 0.7 repetido junto con LBA >= 0.8.",
          "sensitivity": {
            "low": 0.6,
            "high": 0.78
          },
          "specificity": {
            "low": 0.85,
            "high": 0.93
          },
          "lr_pos": {
            "low": 4.0,
            "high": 10.5
          },
          "lr_neg": {
            "low": 0.24,
            "high": 0.47
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "spectrum_overrides": [
            {
              "modifier_key": "host_immune_status",
              "modifier_value": "non_neutropenic_ic",
              "override_lr_neg": {
                "low": 0.65,
                "high": 0.9
              },
              "rationale": "En pacientes no neutropénicos la sensibilidad del GM sérico cae <40%: un resultado negativo NO descarta API."
            },
            {
              "modifier_key": "host_immune_status",
              "modifier_value": "icu_viral_ards",
              "override_lr_neg": {
                "low": 0.65,
                "high": 0.9
              },
              "rationale": "En CAPA/IAPA en UCI el GM sérico negativo tiene baja sensibilidad; preferir LBA."
            },
            {
              "modifier_key": "prior_antimicrobial_or_antifungal",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.68,
                "high": 0.92
              },
              "rationale": "La profilaxis antimoho reduce drásticamente la sensibilidad del GM sérico."
            }
          ],
          "turnaround_hours": 12,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.12,
          "care_settings": [
            "ward",
            "icu"
          ],
          "independence_group": "aspergillus_microbiology",
          "axis_correlation_tier": "same_analyte_or_target",
          "limitations_and_pitfalls": "Baja sensibilidad (<40%) en pacientes no neutropénicos o que reciben profilaxis antimoho.",
          "guideline_refs": [
            "IDSA_ASPERGILLOSIS_2016",
            "EORTC_MSGERC_2020"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "hrct_chest",
          "name": "TC de tórax de alta resolución (signo del halo, nódulos densos, cavitación o creciente aéreo)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Identificar lesiones parenquimatosas compatibles con angioinvasión y guiar el segmento para LBA.",
          "expected_findings": "Nódulo denso bien circunscripto con o sin halo en vidrio esmerilado, consolidación cuneiforme periférica, cavitación o signo del creciente aéreo.",
          "sensitivity": {
            "low": 0.75,
            "high": 0.88
          },
          "specificity": {
            "low": 0.7,
            "high": 0.84
          },
          "lr_pos": {
            "low": 2.6,
            "high": 5.3
          },
          "lr_neg": {
            "low": 0.15,
            "high": 0.35
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "EORTC_MSGERC_2020",
          "turnaround_hours": 2,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "ward",
            "icu"
          ],
          "independence_group": "thoracic_imaging",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "El signo del halo también puede aparecer en mucormicosis, Nocardia o Pseudomonas; su ausencia tardía no excluye API.",
          "guideline_refs": [
            "IDSA_ASPERGILLOSIS_2016",
            "EORTC_MSGERC_2020"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "bal_aspergillus_pcr",
          "name": "PCR cuantitativa de Aspergillus spp. en LBA",
          "category": "genetic_molecular",
          "role": "etiology_identification",
          "hypothesis_purpose": "Confirmar especie y detectar mutaciones de resistencia a azoles (cyp51A TR34/L98H).",
          "expected_findings": "Detección de ADN de Aspergillus fumigatus (idealmente con panel cyp51A en áreas de resistencia >10%).",
          "sensitivity": {
            "low": 0.78,
            "high": 0.9
          },
          "specificity": {
            "low": 0.88,
            "high": 0.96
          },
          "lr_pos": {
            "low": 6.5,
            "high": 18.0
          },
          "lr_neg": {
            "low": 0.11,
            "high": 0.25
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "EORTC_MSGERC_2020",
          "turnaround_hours": 24,
          "invasiveness": "invasive",
          "procedural_harm_clu": 1.5,
          "care_settings": [
            "ward",
            "icu"
          ],
          "independence_group": "aspergillus_microbiology",
          "axis_correlation_tier": "same_analyte_or_target",
          "limitations_and_pitfalls": "No diferencia colonización de invasión sin correlación clínico-radiológica.",
          "guideline_refs": [
            "EORTC_MSGERC_2020"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "baseline_ecg_electrolytes_hepatic",
          "name": "Panel basal pre-antifúngico: ECG (QTc), K+, Mg2+, albúmina, hepatograma y TFG",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Cuantificar seguridad farmacológica previa a triazoles y eliminar incertidumbre de laboratorios faltantes en PASCAL Concomitant.",
          "expected_findings": "QTc basal (alerta si >=470–500 ms), K+ >=4.0 mEq/L, Mg2+ >=2.0 mg/dL, transaminasas basales y función renal.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "IDSA_ASPERGILLOSIS_2016",
          "turnaround_hours": 1,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "ward",
            "icu"
          ],
          "independence_group": "rx_safety_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "No valida el diagnóstico de infección, pero es obligatorio para elegir entre Voriconazol e Isavuconazol y dosificar con seguridad.",
          "guideline_refs": [
            "IDSA_ASPERGILLOSIS_2016"
          ],
          "feeds_pascal_rx_labs": [
            "qtc_ms",
            "potassium_meq_l",
            "magnesium_mg_dl",
            "albumin_g_dl",
            "gfr_ml_min"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "eortc_msgerc_2020_ipa",
          "name": "Criterios Consenso EORTC/MSGERC 2020 para Aspergilosis Pulmonar Invasiva",
          "source_guideline_ref": "EORTC_MSGERC_2020",
          "criteria_type": "categorical_rules",
          "summary": "Clasifica la API en Probada (histopatología/cultivo de tejido estéril), Probable (factor del huésped + hallazgo clínico-radiológico + criterio micológico) o Posible (factor del huésped + hallazgo clínico-radiológico sin confirmación micológica).",
          "items": [
            {
              "id": "histopathology_hyphae_tissue",
              "label": "Biopsia/tejido estéril con hifas septadas invasivas o cultivo positivo de sitio estéril",
              "group": "proven_pathology",
              "required": false
            },
            {
              "id": "host_factor_present",
              "label": "Factor del huésped (neutropenia <500/µL >10 d, HSCT alogénico, corticoides prolongados o inmunosupresor de células T)",
              "group": "host",
              "required": false,
              "prefill_rule": {
                "true_when": {
                  "op": "modifier_in",
                  "key": "host_immune_status",
                  "values": [
                    "severe_neutropenia_hsct",
                    "neutropenic_prolonged",
                    "non_neutropenic_ic",
                    "icu_viral_ards"
                  ]
                }
              }
            },
            {
              "id": "ct_compatible_lesion",
              "label": "TC tórax con nódulo denso (con/sin halo), cavitación, creciente aéreo o consolidación lobar/segmentaria",
              "group": "clinical",
              "required": false,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "hrct_chest",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "hrct_chest",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "mycological_gm_or_pcr_or_culture",
              "label": "Criterio micológico: galactomanano (LBA >=1.0 o suero >=1.0), PCR positiva duplicada o cultivo de Aspergillus en LBA/esputo",
              "group": "mycological",
              "required": false,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "test_state",
                      "id": "bal_galactomannan",
                      "values": [
                        "1_0_to_2_99",
                        "ge_3_0",
                        "positive"
                      ]
                    },
                    {
                      "op": "test_state",
                      "id": "serum_galactomannan",
                      "values": [
                        "positive"
                      ]
                    },
                    {
                      "op": "test_state",
                      "id": "bal_aspergillus_pcr",
                      "values": [
                        "positive"
                      ]
                    }
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "PROVEN_IPA",
              "label": "Aspergilosis Pulmonar Invasiva PROBADA",
              "group_requirements": [
                {
                  "group": "proven_pathology",
                  "min_count": 1
                }
              ],
              "clinical_action": "Diagnóstico definitivo: mantener terapia antifúngica dirigida 6–12 semanas y vigilar TDM/respuesta."
            },
            {
              "classification": "PROBABLE_IPA",
              "label": "Aspergilosis Pulmonar Invasiva PROBABLE",
              "group_requirements": [
                {
                  "group": "host",
                  "min_count": 1
                },
                {
                  "group": "clinical",
                  "min_count": 1
                },
                {
                  "group": "mycological",
                  "min_count": 1
                }
              ],
              "clinical_action": "Iniciar o sostener terapia antifúngica de primera línea (Voriconazol o Isavuconazol) con TDM y control de TC."
            },
            {
              "classification": "POSSIBLE_IPA",
              "label": "Aspergilosis Pulmonar Invasiva POSIBLE",
              "group_requirements": [
                {
                  "group": "host",
                  "min_count": 1
                },
                {
                  "group": "clinical",
                  "min_count": 1
                }
              ],
              "clinical_action": "Iniciar terapia preemptiva mientras se completa LBA (galactomanano/PCR) para confirmar o descartar diagnósticos alternativos (mucormicosis)."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Progresión rápida en días por necrosis vascular y diseminación hematógena hacia SNC, piel y riñón, con mortalidad >70–90% en huéspedes neutropénicos o críticos.",
        "expected_course_treated": "Con triazol activo y reversión parcial de inmunosupresión, la defervescencia y estabilización respiratoria ocurren en 5–14 días; las lesiones en TC pueden aumentar transitoriamente los primeros 7–10 días al recuperarse los neutrófilos (reconstitución inmune) sin implicar falla terapéutica.",
        "response_milestones": [
          {
            "timeframe": "Día 5–7",
            "expected_markers": "Niveles séricos valle de Voriconazol en rango terapéutico (1.5–5.5 µg/mL), descenso de PCR y estabilización febril/oxigenación.",
            "action_if_no_response": "Verificar TDM (posible CYP2C19 UM o interacción), revisar cumplimiento y considerar broncoscopia repetida o descarte de mucormicosis/resistencia a azoles."
          },
          {
            "timeframe": "Día 14",
            "expected_markers": "Descenso sostenido del galactomanano sérico (>35% o negativización) y ausencia de nuevas lesiones cavitadas expansivas.",
            "action_if_no_response": "Escalar a terapia de rescate (Anfotericina B liposomal o cambio de clase) y solicitar evaluación multidisciplinaria Infectología/Tórax."
          },
          {
            "timeframe": "Semanas 6–12",
            "expected_markers": "Resolución clínica y regresión radiológica significativa en TC de control.",
            "action_if_no_response": "Prolongar tratamiento hasta resolución radiológica y fin de inmunosupresión profunda."
          }
        ],
        "stages_or_phenotypes": [
          "API clásica en neutropenia profunda / HSCT (predominio angioinvasivo)",
          "API asociada a influenza grave (IAPA) o COVID-19 crítico en UCI (CAPA)",
          "Aspergilosis traqueobronquial invasiva (pseudomembranosa o ulcerativa)"
        ],
        "complications": [
          {
            "name": "Hemoptisis masiva por erosión arterial pulmonar",
            "timing": "subacute",
            "severity": "life_threatening",
            "clinical_clue": "Lesión adyacente a grandes vasos + recuperación reciente de neutrófilos; valorar embolización o resección urgente."
          },
          {
            "name": "Diseminación al sistema nervioso central (abscesos/infartos cerebrales)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Focalidad neurológica, confusión aguda o convulsiones; priorizar Voriconazol por excelente penetración en SNC."
          },
          {
            "name": "Hepatotoxicidad, neurotoxicidad visual o prolongación QTc por triazoles",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Alucinaciones visuales, elevación ALT/AST >5× LSN o QTc >500 ms bajo Voriconazol."
          }
        ],
        "prognosis": "Mortalidad atribuible a 12 semanas ~25–35% con terapia de primera línea oportuna en hematología, y 40–55% en pacientes críticos de UCI (IAPA/CAPA). La recuperación neutrofílica y el logro temprano de niveles terapéuticos son los principales determinantes favorables.",
        "escalation_or_hospitalization_criteria": [
          "Toda sospecha de API requiere manejo hospitalario o en unidad hematológica/UCI",
          "Lesiones próximas a arteria pulmonar principal o hemoptisis -> interconsulta precoz de Cirugía Torácica y Hemodinamia",
          "QTc >500 ms, Child-Pugh C o interacción contraindicada CYP3A4 -> cambiar a Isavuconazol o Anfotericina B liposomal"
        ],
        "follow_up_and_monitoring": "TDM de Voriconazol al día 4–5 (meta valle 1.5–5.5 µg/mL), galactomanano sérico seriado 2×/semana en neutropénicos, hepatograma y ECG/QTc semanal al inicio, TC tórax de control a las 2 semanas y al finalizar."
      },
      "treatment_schemes": [
        {
          "scenario_id": "ipa_primary_adult_ward_icu",
          "scenario_label": "Aspergilosis Pulmonar Invasiva confirmada o probable en adultos (Sala / UCI)",
          "care_settings": [
            "ward",
            "icu"
          ],
          "patient_population": "Adultos inmunocomprometidos o críticos de UCI con API probable o probada",
          "default_horizon_days": 7,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "ipa_1L_voriconazole",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Preferida: Voriconazol IV → VO (con TDM obligatorio)",
              "selection_criteria": "Elección primaria general (especialmente si compromiso de SNC) cuando QTc <470–500 ms y no existen interacciones CYP3A4/CYP2C19 inmanejables.",
              "non_pharmacological_measures": [
                "Reducir o retirar inmunosupresión/corticoides en la medida clínicamente posible",
                "Corregir K+ (>=4.0 mEq/L) y Mg2+ (>=2.0 mg/dL) antes de iniciar triazoles",
                "Evaluación quirúrgica precoz solo ante lesión única adyacente a grandes vasos o hemoptisis amenazante"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "IDSA_ASPERGILLOSIS_2016",
                  "recommendation_class": "Strong",
                  "evidence_level": "High",
                  "section_or_note": "Recomendación primaria de primera línea en API."
                },
                {
                  "guideline_id": "ECIL6_IA_2017",
                  "recommendation_class": "A",
                  "evidence_level": "I",
                  "section_or_note": "Nivel AI con monitoreo terapéutico (TDM) obligatorio."
                },
                {
                  "guideline_id": "CPIC_PGX_GUIDELINES",
                  "recommendation_class": "Strong",
                  "evidence_level": "A",
                  "section_or_note": "En CYP2C19 UM/RM o PM considerar alternativa (Isavuconazol) o ajuste guiado por TDM."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Voriconazol",
                  "inn_en": "voriconazole",
                  "drug_class": "Antifúngico triazol de espectro ampliado",
                  "rxcui": "121243",
                  "atc": [
                    "J02AC03"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "6 mg/kg IV cada 12 h por 2 dosis (Día 1) o 400 mg VO cada 12 h por 2 dosis",
                    "maintenance_dose": "4 mg/kg IV cada 12 h o 200 mg VO cada 12 h (estándar ~400 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 12 horas (c/12 h)",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "Ajustar según TDM (usualmente 200–300 mg c/12 h)",
                    "duration": {
                      "min_days": 42,
                      "max_days": 84,
                      "label": "6–12 semanas según resolución clínica/radiológica e inmunosupresión"
                    },
                    "titration_schedule": "Ajustar dosis en ±25–50% según valle TDM del día 4–5 (cinética no lineal Michaelis–Menten).",
                    "adjustments": {
                      "renal": "Sin ajuste para vía oral. Vía IV contiene ciclodextrina SBECD: evitar IV prolongada si CrCl <50 mL/min salvo beneficio > riesgo; preferir vía oral o cambiar a Isavuconazol IV.",
                      "hepatic": "Child-Pugh A/B: dosis de carga estándar y reducir mantenimiento al 50% (2 mg/kg c/12 h) con TDM. Child-Pugh C: evitar si hay alternativa.",
                      "elderly_frail": "Mayor exposición plasmática y riesgo de neurotoxicidad/delirium; TDM precoz obligatorio.",
                      "pregnancy_lactation": "Contraindicado en embarazo (teratogénico). Preferir Anfotericina B liposomal.",
                      "weight_or_pgx": "En obesidad dosificar por peso ajustado; CYP2C19 UM causa falla terapéutica y PM causa hepatotoxicidad/delirium."
                    },
                    "administration_notes": "Administrar vía oral 1 h antes o después de comidas. Infusión IV máxima 3 mg/kg/h en 1–2 h.",
                    "tdm_target": "Valle 1.5–5.5 µg/mL (medir al día 4–5 de inicio o cambio de dosis)",
                    "monitoring_parameters": [
                      "TDM valle sérico",
                      "ECG (QTc)",
                      "Transaminasas/bilirrubina",
                      "K+ y Mg2+",
                      "Síntomas visuales/delirium"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "voriconazole",
                    "medication_order_template": {
                      "daily_dose_mg": 400.0,
                      "dose_mg_per_kg_day": 8.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "invasive_aspergillosis",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.04
                    },
                    "interaction_watch_notes": "Inhibidor potente CYP3A4 + CYP2C19 + CYP2C9 + prolongación QTc + secuestro en ECMO. Contraindicado con Simvastatina y crítico con Amiodarona/Fentanilo."
                  }
                }
              ],
              "clinical_notes": "Si el paciente presenta QTc basal prolongado (>470–500 ms), polimedicación crítica con sustratos CYP3A4/QTc (p. ej. amiodarona) o fenotipo CYP2C19 UM, priorizar inmediatamente Isavuconazol."
            },
            {
              "line_id": "ipa_1L_isavuconazole",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa Preferencial en Alto Riesgo QTc/DDI: Isavuconazol IV/VO",
              "selection_criteria": "No inferior a Voriconazol (SECURE, Lancet 2016). Preferido en pacientes con QTc prolongado, co-medicación crítica CYP2C19/QTc, disfunción renal (formulación IV libre de ciclodextrina) o intolerancia hepática/visual a Voriconazol.",
              "non_pharmacological_measures": [
                "Descartar síndrome de QT corto familiar (única contraindicación eléctrica específica de isavuconazol)",
                "Control de foco y reducción de inmunosupresión"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "IDSA_ASPERGILLOSIS_2016",
                  "recommendation_class": "Strong",
                  "evidence_level": "Moderate",
                  "section_or_note": "Alternativa primaria de primera línea en API."
                },
                {
                  "guideline_id": "ECIL6_IA_2017",
                  "recommendation_class": "A",
                  "evidence_level": "I",
                  "section_or_note": "Equiparado a Voriconazol (AI) en hematología/HSCT por menor toxicidad."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Isavuconazol",
                  "inn_en": "isavuconazole",
                  "drug_class": "Antifúngico triazol (profármaco sulfato de isavuconazonio)",
                  "rxcui": "1605257",
                  "atc": [
                    "J02AC05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "200 mg de isavuconazol (372 mg sulfato) IV o VO cada 8 h por 6 dosis (48 h)",
                    "maintenance_dose": "200 mg IV o VO cada 24 h (iniciando 12–24 h tras última dosis de carga)",
                    "route": "iv",
                    "frequency_label": "Cada 24 horas tras carga de 48 h",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "200 mg/día en mantenimiento",
                    "duration": {
                      "min_days": 42,
                      "max_days": 84,
                      "label": "6–12 semanas según evolución"
                    },
                    "titration_schedule": "Dosis fija; farmacocinética lineal predecible (t1/2 ~130 h).",
                    "adjustments": {
                      "renal": "No requiere ajuste renal ni siquiera en ERC avanzada (IV sin ciclodextrina SBECD).",
                      "hepatic": "Child-Pugh A/B: no requiere ajuste de dosis inicial, vigilar hepatograma. Child-Pugh C: datos limitados, usar con precaución.",
                      "elderly_frail": "No requiere ajuste por edad; mejor perfil neuropsiquiátrico que Voriconazol.",
                      "pregnancy_lactation": "Evitar en embarazo salvo ausencia de alternativa; preferir Anfotericina B liposomal.",
                      "weight_or_pgx": "No depende de CYP2C19; metabolismo principal CYP3A4."
                    },
                    "administration_notes": "Vía oral sin restricción alimentaria; cápsulas no triturar ni abrir.",
                    "tdm_target": "No obligatorio de rutina; considerar valle >2 µg/mL en falla clínica, obesidad extrema o interacciones",
                    "monitoring_parameters": [
                      "Hepatograma basal y periódico",
                      "Revisión de inductores/inhibidores potentes CYP3A4"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "isavuconazole",
                    "medication_order_template": {
                      "daily_dose_mg": 200.0,
                      "dose_mg_per_kg_day": null,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": true,
                      "indication": "invasive_aspergillosis",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.04
                    },
                    "interaction_watch_notes": "Inhibidor moderado CYP3A4 (no fuerte) y sin prolongación de QTc. Evitar con inductores potentes CYP3A4 (rifampicina, fenitoína)."
                  }
                }
              ]
            },
            {
              "line_id": "ipa_2L_liposomal_amphotericin_b",
              "line_kind": "2L_salvage",
              "line_rank": 3,
              "line_label": "2.ª Línea / Rescate (o sospecha de resistencia a azoles / coinfección Mucor): Anfotericina B Liposomal",
              "selection_criteria": "Falla terapéutica a triazoles, resistencia documentada o prevalencia local >10% de A. fumigatus resistente a azoles, hepatotoxicidad grave, embarazo o sospecha concomitante de mucormicosis.",
              "non_pharmacological_measures": [
                "Prehidratación salina y reposición intensiva de K+ y Mg2+ para reducir nefrotoxicidad tubular"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "IDSA_ASPERGILLOSIS_2016",
                  "recommendation_class": "Strong",
                  "evidence_level": "Moderate",
                  "section_or_note": "Alternativa primaria y terapia de rescate en resistencia o intolerancia a azoles."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Anfotericina B liposomal",
                  "inn_en": "liposomal amphotericin B",
                  "drug_class": "Antifúngico polieno lipídico",
                  "rxcui": "614534",
                  "atc": [
                    "J02AA01"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "3–5 mg/kg IV cada 24 h (3 mg/kg estándar en API; 5 mg/kg si sospecha mucormicosis)",
                    "route": "iv",
                    "frequency_label": "Cada 24 horas (infusión en 2 h)",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "5 mg/kg/día en API/mucormicosis",
                    "duration": {
                      "min_days": 14,
                      "max_days": 42,
                      "label": "Hasta estabilización y posibilidad de paso a triazol oral o resolución"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "No requiere ajuste de dosis inicial, pero vigilar creatinina diaria y cambiar si nefrotoxicidad progresiva.",
                      "hepatic": "No requiere ajuste; opción preferida si hepatotoxicidad severa por triazoles.",
                      "elderly_frail": "Alto riesgo de hipopotasemia, hipomagnesemia y sobrecarga hídrica.",
                      "pregnancy_lactation": "Fármaco de elección en API durante el embarazo."
                    },
                    "administration_notes": "Infundir en dextrosa 5% durante 2 horas; incompatible con solución salina en la misma línea.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Creatinina/TFG diaria",
                      "K+ y Mg2+ diarios",
                      "Reacciones infusionales"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 225.0,
                      "dose_mg_per_kg_day": 3.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "invasive_aspergillosis",
                      "indication_criticality": 95.0,
                      "relapse_daily_hazard": 0.04
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; vigilar sinergia nefrotóxica y de depleción K+/Mg2+ con diuréticos de asa, aminoglucósidos y tacrolimus."
                  }
                }
              ]
            },
            {
              "line_id": "ipa_prophylaxis_posaconazole_susp",
              "line_kind": "prophylaxis",
              "line_rank": 4,
              "line_label": "Profilaxis / Rescate Oral (cuando solo disponible suspensión): Posaconazol suspensión oral",
              "selection_criteria": "Profilaxis en LMA/SMD neutropénica de alto riesgo o rescate cuando no hay comprimidos de liberación retardada disponibles (advertencia crítica: requiere pH ácido y comida grasa; evitar con IBP).",
              "non_pharmacological_measures": [
                "Administrar siempre con comida rica en grasas o suplemento nutricional completo"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "IDSA_ASPERGILLOSIS_2016",
                  "recommendation_class": "Strong",
                  "evidence_level": "High",
                  "section_or_note": "Profilaxis primaria en LMA/SMD; preferir comprimidos de liberación retardada sobre suspensión cuando existan."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Posaconazol suspensión oral",
                  "inn_en": "posaconazole",
                  "drug_class": "Antifúngico triazol",
                  "rxcui": "282446",
                  "atc": [
                    "J02AC04"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "200 mg VO cada 8 h (600 mg/día en profilaxis; 800 mg/día en rescate)",
                    "route": "oral",
                    "frequency_label": "Cada 8 horas con comidas grasas",
                    "dosing_interval_days": 0.33,
                    "max_daily_dose_text": "800 mg/día",
                    "duration": {
                      "min_days": 14,
                      "max_days": 90,
                      "label": "Durante período de neutropenia profunda o EICH activa"
                    },
                    "titration_schedule": null,
                    "adjustments": {
                      "renal": "Sin ajuste de dosis para formulación oral.",
                      "hepatic": "Vigilar hepatograma; precaución en insuficiencia hepática grave.",
                      "elderly_frail": "Verificar absorción GI y adherencia alimentaria.",
                      "pregnancy_lactation": "Evitar en embarazo (riesgo teratogénico de clase)."
                    },
                    "administration_notes": "No co-administrar con IBP (omeprazol): la inhibición ácida de 24 h NO se corrige espaciando 2 horas.",
                    "tdm_target": "Valle >0.7 µg/mL en profilaxis; >1.0–1.25 µg/mL en tratamiento de rescate",
                    "monitoring_parameters": [
                      "TDM valle día 7",
                      "Hepatograma",
                      "QTc y electrolitos",
                      "Suspensión de IBP"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "posaconazole_susp",
                    "medication_order_template": {
                      "daily_dose_mg": 600.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "ipa_prophylaxis_salvage",
                      "indication_criticality": 88.0,
                      "relapse_daily_hazard": 0.02
                    },
                    "interaction_watch_notes": "Regla abs_ppi_ph_posa (no espaciable con omeprazol) + inhibición fuerte CYP3A4 (contraindicado con simvastatina)."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_IPA_PPI_POSA_SUSP",
          "severity": "AVOID",
          "requires_proposed_drug_ids": [
            "posaconazole_susp"
          ],
          "trigger_drug_ids": [
            "omeprazole"
          ],
          "trigger_atc_prefixes": [
            "A02BC"
          ],
          "trigger_rx_tags": [
            "PPI"
          ],
          "message": "Los IBP colapsan la absorción gástrica de Posaconazol suspensión (regla no espaciable) elevando el riesgo de falla antifúngica mortal.",
          "guideline_ref": "IDSA_ASPERGILLOSIS_2016"
        },
        {
          "id": "DXGR_IPA_STRONG_CYP3A4_INDUCER",
          "severity": "CONTRAINDICATED",
          "requires_proposed_drug_ids": [
            "voriconazole",
            "isavuconazole",
            "posaconazole_susp"
          ],
          "trigger_drug_ids": [
            "rifampin",
            "phenytoin"
          ],
          "trigger_atc_prefixes": [
            "J04AB02",
            "N03AB02"
          ],
          "trigger_rx_tags": [
            "CYP3A4_STRONG_IND"
          ],
          "message": "Los inductores potentes CYP3A4 (rifampicina, fenitoína) desploman niveles de Voriconazol e Isavuconazol provocando falla terapéutica catastrófica en API.",
          "guideline_ref": "IDSA_ASPERGILLOSIS_2016"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "IDSA_ASPERGILLOSIS_2016"
        },
        {
          "type": "GUIDELINE",
          "id": "ECIL6_IA_2017"
        },
        {
          "type": "GUIDELINE",
          "id": "EORTC_MSGERC_2020"
        },
        {
          "type": "GUIDELINE",
          "id": "CPIC_PGX_GUIDELINES"
        },
        {
          "type": "PMID",
          "id": "26684607",
          "note": "Maertens et al. SECURE Trial Lancet 2016 (Isavuconazol vs Voriconazol)"
        },
        {
          "type": "ICD11",
          "id": "1F20.0"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "e4646dd4beca4ace",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "major_depressive_disorder": {
      "id": "major_depressive_disorder",
      "name_es": "Trastorno Depresivo Mayor",
      "name_en": "Major Depressive Disorder",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "6A70",
          "title_es": "Trastorno depresivo de episodio único (y 6A71 recurrente)",
          "title_en": "Single episode depressive disorder (and 6A71 recurrent)",
          "chapter_code": "06",
          "chapter_name_es": "Trastornos mentales, del comportamiento y del neurodesarrollo",
          "foundation_uri": "http://id.who.int/icd/entity/578635574"
        },
        "cross_maps": {
          "icd10": [
            "F32.9",
            "F33.9"
          ],
          "snomed_ct": [
            "370143000"
          ],
          "mondo": [
            "MONDO:0002009"
          ],
          "orpha": [],
          "mesh": [
            "D003865"
          ],
          "dsm5_tr": [
            "296.2x",
            "296.3x"
          ]
        },
        "synonyms_es": [
          "Depresión mayor",
          "Episodio depresivo mayor",
          "TDM"
        ],
        "synonyms_en": [
          "MDD",
          "Unipolar major depression"
        ],
        "specialties": [
          "Psiquiatría",
          "Medicina Familiar",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Sistema Nervioso Central",
          "Salud Mental"
        ],
        "etiology_category": "psychiatric_behavioral",
        "temporal_pattern": "relapsing_remitting",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Trastorno afectivo episódico o recurrente caracterizado por ánimo persistentemente deprimido y/o pérdida marcada de interés o placer (anhedonia) durante al menos 2 semanas, acompañado de síntomas neurovegetativos, cognitivos y psicomotores con deterioro funcional clínicamente significativo. Antes de iniciar antidepresivos es imprescindible descartar trastorno bipolar, causas orgánicas reversibles y evaluar de forma activa el riesgo suicida.",
        "fisiopatologia_esencial": "Interacción multifactorial entre vulnerabilidad poligénica, estrés crónico con hiperactividad del eje HPA, neuroinflamación leve, reducción de neuroplasticidad (BDNF) y disfunción de redes cortico-límbicas moduladas por serotonina, noradrenalina y dopamina.",
        "epidemiologia_clave": "Prevalencia vital ~10–15% (relación mujer:varón ~2:1) y una de las principales causas mundiales de años vividos con discapacidad; alta comorbilidad con enfermedades crónicas oncológicas, cardiovasculares y dolor crónico.",
        "factores_de_riesgo": [
          "Episodios depresivos previos o historia familiar en primer grado",
          "Eventos vitales adversos, trauma infantil o aislamiento social",
          "Enfermedad médica crónica o grave (cáncer, IC, ACV, dolor crónico)",
          "Consumo problemático de alcohol u otras sustancias"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward"
        ],
        "perlas_clinicas": [
          "Descartar SIEMPRE antecedentes de manía/hipomanía antes de prescribir un ISRS/IRSN (riesgo de viraje maníaco).",
          "En pacientes con cáncer de mama bajo Tamoxifeno, EVITAR Paroxetina/Fluoxetina (inhibidores fuertes CYP2D6 que bloquean la formación de endoxifeno); preferir Venlafaxina, Desvenlafaxina o Escitalopram.",
          "La suspensión abrupta de Paroxetina o Venlafaxina produce síndrome de discontinuación severo: reducir siempre de forma gradual (TAPER)."
        ],
        "trampas_diagnosticas": [
          "Confundir una depresión bipolar con depresión unipolar por no indagar episodios previos de euforia, disminución de necesidad de sueño o impulsividad.",
          "Pasar por alto hipotiroidismo, anemia, apnea del sueño o depresión inducida por fármacos (corticoides, interferón).",
          "En adultos mayores, la depresión suele presentarse como quejas somáticas, apatía o deterioro cognitivo ('pseudodemencia') sin tristeza verbalizada."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": null,
            "icd11_code": "6A60",
            "name_es": "Trastorno bipolar (fase depresiva)",
            "distinguishing_clue": "Antecedente de episodios maníacos o hipomaníacos (>=4 días con energía elevada y menor necesidad de sueño); requiere estabilizadores del ánimo."
          },
          {
            "disease_id": null,
            "icd11_code": "5A00",
            "name_es": "Hipotiroidismo primario",
            "distinguishing_clue": "TSH elevada con T4 libre baja, intolerancia al frío, bradicardia y piel seca."
          },
          {
            "disease_id": null,
            "icd11_code": "6B43",
            "name_es": "Trastorno de adaptación con estado de ánimo deprimido / duelo no complicado",
            "distinguishing_clue": "Relacionado temporalmente a estresor identificable, sin cumplir criterios sindrómicos completos ni pérdida global de autoestima/anhedonia persistente."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "depressed_mood_2w",
          "name": "Ánimo deprimido la mayor parte del día, casi todos los días (>=2 semanas)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.4,
            "high": 4.2
          },
          "lr_neg": {
            "low": 0.12,
            "high": 0.28
          },
          "independence_group": "depressive_syndrome",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Levis_BMJ_2019",
          "clinical_pearl": "Uno de los dos síntomas nucleares obligatorios junto con anhedonia."
        },
        {
          "id": "anhedonia_2w",
          "name": "Anhedonia (pérdida marcada de interés o placer en casi todas las actividades)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "established",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.8,
            "high": 5.0
          },
          "lr_neg": {
            "low": 0.15,
            "high": 0.3
          },
          "independence_group": "depressive_syndrome",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Levis_BMJ_2019",
          "clinical_pearl": "Altamente discriminador en pacientes que minimizan tristeza pero abandonan actividades habituales."
        },
        {
          "id": "suicidal_ideation_or_plan",
          "name": "Ideación suicida recurrente, plan estructurado o conducta autolesiva",
          "kind": "symptom",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 4.0,
            "high": 9.0
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.8
          },
          "independence_group": "safety_crisis",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "NICE_NG222_DEPRESSION_2022",
          "clinical_pearl": "Bandera roja inmediata: explorar intención, plan, acceso a medios y red de contención; derivación urgente si riesgo alto."
        },
        {
          "id": "sleep_appetite_energy_disturbance",
          "name": "Síntomas neurovegetativos (insomnio/hipersomnia, cambio ponderal >5%, fatiga)",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 1.6,
            "high": 2.6
          },
          "lr_neg": {
            "low": 0.25,
            "high": 0.45
          },
          "independence_group": "depressive_syndrome",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "DSM5_TR_2022",
          "clinical_pearl": "El despertar precoz con empeoramiento matutino sugiere especificador melancólico."
        },
        {
          "id": "psychotic_features_or_catatonia",
          "name": "Síntomas psicóticos (delirios de culpa/ruina) o catatonía",
          "kind": "sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "lr_pos": {
            "low": 3.5,
            "high": 8.0
          },
          "lr_neg": {
            "low": 0.85,
            "high": 0.96
          },
          "independence_group": "severity_psychosis",
          "axis_correlation_tier": "independent",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_MDD_2023",
          "clinical_pearl": "Exige manejo especializado psiquiátrico (combinación antidepresivo + antipsicótico o TEC)."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.08,
        "treat_threshold": 0.65,
        "is_time_critical_empiric": false,
        "rationale": "Salvo crisis suicida o depresión psicótica/catatónica, el TDM no requiere farmacoterapia empírica inmediata antes de validar el síndrome y excluir bipolaridad o causa orgánica."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.1,
          "high": 0.2
        },
        "emergency": {
          "low": 0.15,
          "high": 0.3
        },
        "ward": {
          "low": 0.12,
          "high": 0.25
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 14.0,
          "emergency": 18.0,
          "ward": 16.0
        },
        "fn_catastrophic_k": 45.0,
        "fp_catastrophic_k": 40.0,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.0,
          "emergency": 0.0,
          "ward": 0.0
        },
        "acute_instability_delay_rate_per_hour": 0.0,
        "acute_instability_red_flag_ids": [],
        "l_anchor_full_clu": 5.5,
        "l_anchor_emp_clu": 0.3,
        "default_tx_harm_full_clu": 2.5,
        "default_tx_harm_emp_clu": 0.2,
        "gamma_stop": 1.0
      },
      "definitional_gate": {
        "criteria_id": "dsm5_tr_mde",
        "required_item_ids": [
          "duration_2w_and_impairment",
          "no_prior_mania_or_organic"
        ],
        "blocking_message_es": "Requiere confirmar duración >=2 semanas con deterioro funcional y excluir antecedentes de manía/hipomanía (trastorno bipolar) antes de iniciar antidepresivo en monoterapia."
      },
      "mandatory_stat_actions": [
        {
          "id": "suicide_crisis_safety_protocol",
          "name": "Protocolo STAT de seguridad y contención psiquiátrica (evaluación riesgo suicida / catatonía)",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "suicidal_ideation_or_plan",
            "psychotic_features_or_catatonia"
          ],
          "reason_es": "Ante ideación/plan suicida, psicosis o catatonía: garantizar entorno seguro (sin medios letales), observación continua e interconsulta psiquiátrica urgente antes de definir alta o farmacoterapia.",
          "turnaround_hours": 0.05,
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "medical_ruleout_and_rx_baseline_labs",
          "name": "Laboratorio de exclusión orgánica y seguridad farmacológica (TSH, hemograma, ionograma Na+, función renal/hepática)",
          "category": "mimic_ruleout",
          "reason_es": "Excluye hipotiroidismo/anemia y establece Na+ basal (riesgo SIADH) y TFG (ODV con Venlafaxina).",
          "turnaround_hours": 12.0,
          "feeds_pascal_rx_labs": [
            "sodium_meq_l",
            "gfr_ml_min",
            "platelets_k"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "phq9_screen",
          "name": "Cuestionario PHQ-9 (punto de corte >=10)",
          "category": "functional",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Tamizar TDM con alta sensibilidad y cuantificar severidad basal y respuesta longitudinal al tratamiento.",
          "expected_findings": "PHQ-9 >=10 sugiere TDM probable (10–14 moderado, 15–19 moderado-grave, >=20 grave). Ítem 9 pesquisa ideación suicida.",
          "sensitivity": {
            "low": 0.82,
            "high": 0.9
          },
          "specificity": {
            "low": 0.8,
            "high": 0.88
          },
          "lr_pos": {
            "low": 4.1,
            "high": 7.4
          },
          "lr_neg": {
            "low": 0.12,
            "high": 0.22
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "10_to_14",
          "default_negative_stratum": "0_to_4",
          "subsumes_ids": [
            "depressed_mood_2w",
            "anhedonia_2w",
            "sleep_appetite_energy_disturbance",
            "suicidal_ideation_or_plan"
          ],
          "strata": [
            {
              "stratum_id": "0_to_4",
              "label": "PHQ-9 0–4 (Mínimo / descarte)",
              "numeric_min": 0.0,
              "numeric_max": 5.0,
              "sslr": {
                "low": 0.05,
                "high": 0.12
              },
              "p_given_disease": 0.04,
              "p_given_no_disease": 0.52
            },
            {
              "stratum_id": "5_to_9",
              "label": "PHQ-9 5–9 (Leve / subumbral)",
              "numeric_min": 5.0,
              "numeric_max": 10.0,
              "sslr": {
                "low": 0.3,
                "high": 0.6
              },
              "p_given_disease": 0.11,
              "p_given_no_disease": 0.28
            },
            {
              "stratum_id": "10_to_14",
              "label": "PHQ-9 10–14 (Moderado)",
              "numeric_min": 10.0,
              "numeric_max": 15.0,
              "sslr": {
                "low": 2.0,
                "high": 3.5
              },
              "p_given_disease": 0.32,
              "p_given_no_disease": 0.13
            },
            {
              "stratum_id": "15_to_19",
              "label": "PHQ-9 15–19 (Moderado-grave)",
              "numeric_min": 15.0,
              "numeric_max": 20.0,
              "sslr": {
                "low": 5.5,
                "high": 9.5
              },
              "p_given_disease": 0.35,
              "p_given_no_disease": 0.055
            },
            {
              "stratum_id": "ge_20",
              "label": "PHQ-9 >= 20 (Grave)",
              "numeric_min": 20.0,
              "numeric_max": 27.0,
              "sslr": {
                "low": 10.0,
                "high": 20.0
              },
              "p_given_disease": 0.18,
              "p_given_no_disease": 0.015
            }
          ],
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Levis_BMJ_2019",
          "turnaround_hours": 0.15,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.02,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "depressive_syndrome",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Es un instrumento de tamizaje y seguimiento; no reemplaza la entrevista clínica estructurada ni distingue bipolaridad.",
          "guideline_refs": [
            "CANMAT_MDD_2023",
            "NICE_NG222_DEPRESSION_2022"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "structured_clinical_interview_dsm_icd",
          "name": "Entrevista clínica semiestructurada (criterios DSM-5-TR / CIE-11 + tamizaje bipolar MDQ/HCL)",
          "category": "bedside_physical",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmar el síndrome depresivo mayor, duración >=2 semanas, deterioro funcional y excluir antecedentes maníacos/hipomaníacos.",
          "expected_findings": ">=5 síntomas DSM-5-TR (incluyendo ánimo deprimido o anhedonia) durante >=2 semanas con exclusión de manía previa.",
          "sensitivity": {
            "low": 0.88,
            "high": 0.95
          },
          "specificity": {
            "low": 0.88,
            "high": 0.95
          },
          "lr_pos": {
            "low": 7.5,
            "high": 18.0
          },
          "lr_neg": {
            "low": 0.06,
            "high": 0.14
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "subsumes_ids": [
            "phq9_screen",
            "depressed_mood_2w",
            "anhedonia_2w",
            "sleep_appetite_energy_disturbance",
            "suicidal_ideation_or_plan"
          ],
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "DSM5_TR_2022",
          "turnaround_hours": 0.75,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "diagnostic_interview",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Los pacientes pueden subreportar episodios hipomaníacos pasados; involucrar informante colateral cuando sea posible.",
          "guideline_refs": [
            "DSM5_TR_2022",
            "CANMAT_MDD_2023"
          ],
          "feeds_pascal_rx_labs": []
        },
        {
          "id": "medical_ruleout_and_rx_baseline_labs",
          "name": "Laboratorio de exclusión orgánica y seguridad farmacológica (TSH, hemograma, ionograma Na+, función renal/hepática)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Excluir hipotiroidismo/anemia y establecer Na+ basal (riesgo de SIADH por ISRS/IRSN en adultos mayores) y TFG (acumulación de ODV con venlafaxina).",
          "expected_findings": "TSH normal, ausencia de anemia severa; Na+ basal >=135 mEq/L y TFG para ajuste de dosis.",
          "sensitivity": null,
          "specificity": null,
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "CANMAT_MDD_2023",
          "turnaround_hours": 12,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "ward"
          ],
          "independence_group": "organic_ruleout_baseline",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "No confirma TDM, pero previene errores diagnósticos y toxicidad electrolítica/renal prevenible.",
          "guideline_refs": [
            "CANMAT_MDD_2023",
            "NICE_NG222_DEPRESSION_2022"
          ],
          "feeds_pascal_rx_labs": [
            "sodium_meq_l",
            "gfr_ml_min",
            "platelets_k"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "dsm5_tr_mde",
          "name": "Criterios DSM-5-TR / CIE-11 para Episodio Depresivo Mayor",
          "source_guideline_ref": "DSM5_TR_2022",
          "criteria_type": "categorical_rules",
          "summary": "Requiere >=5 de 9 síntomas durante >=2 semanas (al menos uno debe ser ánimo deprimido o anhedonia), malestar/deterioro funcional y ausencia de manía/hipomanía previa o causa médica/sustancia exclusiva.",
          "items": [
            {
              "id": "core_depressed_mood",
              "label": "Ánimo deprimido casi todos los días",
              "group": "core_symptom",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "depressed_mood_2w",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "depressed_mood_2w",
                  "state": "absent"
                }
              }
            },
            {
              "id": "core_anhedonia",
              "label": "Disminución marcada del interés o placer (anhedonia)",
              "group": "core_symptom",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "anhedonia_2w",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "anhedonia_2w",
                  "state": "absent"
                }
              }
            },
            {
              "id": "weight_appetite_change",
              "label": "Pérdida o ganancia significativa de peso/apetito",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "sleep_disturbance",
              "label": "Insomnio o hipersomnia casi todos los días",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "psychomotor_change",
              "label": "Agitación o enlentecimiento psicomotor observable",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "fatigue_energy_loss",
              "label": "Fatiga o pérdida de energía",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "worthlessness_guilt",
              "label": "Sentimientos de inutilidad o culpa excesiva/inapropiada",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "concentration_indecision",
              "label": "Disminución de la concentración o indecisión",
              "group": "additional_symptom",
              "points": 1
            },
            {
              "id": "suicidality",
              "label": "Pensamientos recurrentes de muerte o ideación suicida",
              "group": "additional_symptom",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "suicidal_ideation_or_plan",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "suicidal_ideation_or_plan",
                  "state": "absent"
                }
              }
            },
            {
              "id": "duration_2w_and_impairment",
              "label": "Duración >=2 semanas con deterioro funcional clínicamente significativo",
              "group": "duration_impairment",
              "required": true
            },
            {
              "id": "no_prior_mania_or_organic",
              "label": "Excluido antecedente de manía/hipomanía y causa médica/sustancia directa",
              "group": "exclusion",
              "required": true
            }
          ],
          "evaluation_rules": [
            {
              "classification": "MDE_CONFIRMED",
              "label": "Episodio Depresivo Mayor CONFIRMADO (DSM-5-TR)",
              "min_score": 5,
              "max_score": 9,
              "required_item_ids": [
                "duration_2w_and_impairment",
                "no_prior_mania_or_organic"
              ],
              "group_requirements": [
                {
                  "group": "core_symptom",
                  "min_count": 1
                }
              ],
              "clinical_action": "Estratificar severidad (PHQ-9) y riesgo suicida; iniciar psicoterapia basada en evidencia y/o antidepresivo de 1.ª línea revisando concomitancia."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Un episodio no tratado dura en promedio 6–12 meses, con alto deterioro laboral/social, cronicidad en ~20%, riesgo elevado de recurrencia (>50% tras el primer episodio; >80% tras dos) y riesgo aumentado de suicidio y morbilidad cardiovascular.",
        "expected_course_treated": "La mejoría temprana (reducción >=20% en PHQ-9) suele observarse en 2–4 semanas, con respuesta plena (>=50% reducción) a las 6–8 semanas y remisión completa (PHQ-9 <5) en 8–12 semanas; el tratamiento de continuación por >=6–9 meses tras la remisión reduce drásticamente las recaídas.",
        "response_milestones": [
          {
            "timeframe": "Semana 1–2",
            "expected_markers": "Tolerancia adecuada, adherencia y vigilancia estrecha de activación/ideación suicida (especialmente en <25 años).",
            "action_if_no_response": "Gestionar efectos adversos, reforzar red de seguridad; derivación urgente si empeoramiento suicida."
          },
          {
            "timeframe": "Semana 4",
            "expected_markers": "Descenso >=20–25% en PHQ-9 (mejoría temprana predictora de remisión).",
            "action_if_no_response": "Confirmar adherencia, optimizar dosis o cambiar a agente de 1.ª línea de distinta clase."
          },
          {
            "timeframe": "Semana 8–12",
            "expected_markers": "Respuesta >=50% o remisión (PHQ-9 <5) con recuperación funcional.",
            "action_if_no_response": "Cambiar de antidepresivo o iniciar potenciación basada en guías CANMAT/NICE y psicoterapia combinada."
          }
        ],
        "stages_or_phenotypes": [
          "TDM leve (PHQ-9 5–9 / bajo impacto): psicoterapia 1.ª línea (TCC / activación conductual)",
          "TDM moderado a grave (PHQ-9 >=10): psicoterapia y/o farmacoterapia de 1.ª línea",
          "TDM con características psicóticas, catatónicas o riesgo suicida agudo: atención psiquiátrica urgente",
          "Depresión resistente al tratamiento (TRD): falla a >=2 ensayos adecuados en dosis y duración"
        ],
        "complications": [
          {
            "name": "Conducta suicida / suicidio consumado",
            "timing": "any",
            "severity": "life_threatening",
            "clinical_clue": "Desesperanza intensa, insomnio severo, agitación ansiosa, acceso a medios letales o intento previo."
          },
          {
            "name": "Síndrome serotoninérgico iatrogénico (p. ej. ISRS/IRSN + Linezolid)",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Clonus inducible/ocular, hiperreflexia, diaforesis, agitación e hipertermia (criterios de Hunter)."
          },
          {
            "name": "Hiponatremia por SIADH y caídas en adultos mayores",
            "timing": "subacute",
            "severity": "severe",
            "clinical_clue": "Confusión, debilidad o caídas en las primeras 2–4 semanas de iniciar ISRS/IRSN."
          },
          {
            "name": "Síndrome de discontinuación por suspensión abrupta",
            "timing": "acute",
            "severity": "moderate",
            "clinical_clue": "Mareos, 'descargas eléctricas', náuseas, irritabilidad e insomnio a las 24–72 h de suspender Paroxetina o Venlafaxina sin taper."
          }
        ],
        "prognosis": "Alrededor del 50–60% responde al primer antidepresivo y hasta ~70% alcanza remisión tras 2–3 pasos estructurados; la remisión completa y la terapia de mantenimiento reducen sustancialmente el riesgo de recaída.",
        "escalation_or_hospitalization_criteria": [
          "Riesgo suicida agudo con plan/intención o incapacidad de garantizar seguridad domiciliaria",
          "Síntomas psicóticos, catatonía o rechazo grave a la ingesta",
          "Falta de respuesta tras 2 líneas adecuadas -> derivación a Psiquiatría"
        ],
        "follow_up_and_monitoring": "Control clínico a las 1–2 semanas del inicio (seguridad y suicidio), PHQ-9 cada 2–4 semanas hasta remisión, Na+ a las 2 semanas en >65 años o polimedicados, y TA periódica bajo IRSN (venlafaxina)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "mdd_moderate_severe_adult",
          "scenario_label": "Trastorno Depresivo Mayor moderado a grave en adultos (Ambulatorio)",
          "care_settings": [
            "outpatient",
            "ward"
          ],
          "patient_population": "Adultos con TDM unipolar moderado a grave sin psicosis",
          "default_horizon_days": 90,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "mdd_1L_sertraline",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Preferida (bajo perfil DDI): Sertralina VO + Psicoterapia",
              "selection_criteria": "Opción preferida en pacientes polimedicados, cardiopatía isquémica o bajo Tamoxifeno por su menor potencial de inhibición CYP2D6 y perfil favorable de tolerabilidad.",
              "non_pharmacological_measures": [
                "Psicoterapia basada en evidencia (Terapia Cognitivo-Conductual o Psicoterapia Interpersonal)",
                "Plan escrito de seguridad y psicoeducación sobre latencia de respuesta (2–4 semanas)",
                "Ejercicio aeróbico estructurado e higiene del sueño"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "CANMAT_MDD_2023",
                  "recommendation_class": "First-Line",
                  "evidence_level": "Level 1",
                  "section_or_note": "ISRS de primera línea con excelente relación eficacia/tolerabilidad y bajo perfil DDI."
                },
                {
                  "guideline_id": "NICE_NG222_DEPRESSION_2022",
                  "recommendation_class": "Strong",
                  "evidence_level": "High",
                  "section_or_note": "ISRS como farmacoterapia inicial preferida en depresión moderada/grave."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Sertralina",
                  "inn_en": "sertraline",
                  "drug_class": "Antidepresivo ISRS",
                  "rxcui": "36437",
                  "atc": [
                    "N06AB06"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "50 mg VO c/24 h inicial; rango habitual 50–200 mg/día",
                    "route": "oral",
                    "frequency_label": "Una vez al día (mañana o noche)",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "200 mg/día",
                    "duration": {
                      "min_days": 180,
                      "max_days": 365,
                      "label": "Continuación >=6–9 meses tras remisión (o >=2 años si recurrente)"
                    },
                    "titration_schedule": "Iniciar 25–50 mg/día; incrementar de a 50 mg cada 2–4 semanas según respuesta y tolerancia.",
                    "adjustments": {
                      "renal": "No requiere ajuste por TFG.",
                      "hepatic": "Reducir dosis al 50% o espaciar intervalo en cirrosis moderada; evitar en insuficiencia grave.",
                      "elderly_frail": "Iniciar 25 mg/día; vigilar Na+ (SIADH) y sangrado GI si co-prescribe AINE/DOAC.",
                      "pregnancy_lactation": "Una de las opciones preferidas durante embarazo y lactancia cuando el beneficio supera riesgos."
                    },
                    "administration_notes": "Retirar gradualmente en semanas al finalizar tratamiento.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "PHQ-9",
                      "Ideación suicida",
                      "Na+ en adultos mayores",
                      "Sangrado con AINE/anticoagulantes"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 50.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "major_depressive_disorder",
                      "indication_criticality": 55.0,
                      "relapse_daily_hazard": 0.003
                    },
                    "interaction_watch_notes": "Pendiente monografía PK en PASCAL-Rx; mantiene alerta serotoninérgica de clase con Linezolid/IMAO y riesgo hemorrágico aditivo con AINE/DOAC."
                  }
                }
              ]
            },
            {
              "line_id": "mdd_1L_venlafaxine",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (y segura con Tamoxifeno): Venlafaxina LP VO",
              "selection_criteria": "Antidepresivo IRSN de primera línea (CANMAT); especialmente útil en TDM con ansiedad/dolor neuropático comórbido y en pacientes bajo Tamoxifeno (inhibición CYP2D6 mínima). Vigilar acumulación renal de ODV en ERC.",
              "non_pharmacological_measures": [
                "Psicoterapia basada en evidencia",
                "Control de presión arterial basal y tras cada escalado >=150 mg/día"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "CANMAT_MDD_2023",
                  "recommendation_class": "First-Line",
                  "evidence_level": "Level 1",
                  "section_or_note": "IRSN de 1.ª línea; preferido sobre Paroxetina cuando existe co-prescripción de Tamoxifeno."
                },
                {
                  "guideline_id": "CPIC_PGX_GUIDELINES",
                  "recommendation_class": "Strong",
                  "evidence_level": "A",
                  "section_or_note": "Alternativa recomendada cuando se evita inhibición potente de CYP2D6 en terapia con Tamoxifeno."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Venlafaxina (liberación prolongada)",
                  "inn_en": "venlafaxine",
                  "drug_class": "Antidepresivo IRSN",
                  "rxcui": "39786",
                  "atc": [
                    "N06AX16"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "75 mg VO c/24 h inicial; rango habitual 75–225 mg/día",
                    "route": "oral",
                    "frequency_label": "Cada 24 horas con comida (cápsula LP)",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "225 mg/día en ambulatorio",
                    "duration": {
                      "min_days": 180,
                      "max_days": 365,
                      "label": ">=6–9 meses tras remisión; retiro en taper lento obligatorio"
                    },
                    "titration_schedule": "37.5–75 mg/día por 1–2 semanas; aumentar de a 75 mg cada 2–4 semanas si respuesta parcial.",
                    "adjustments": {
                      "renal": "CrCl 10–70 mL/min: reducir dosis diaria 25–50% por acumulación renal del metabolito activo O-desmetilvenlafaxina (ODV).",
                      "hepatic": "Child-Pugh B/C: reducir dosis al 50%.",
                      "elderly_frail": "Iniciar 37.5 mg/día; vigilar hiponatremia, TA y función renal.",
                      "pregnancy_lactation": "Evaluar riesgo-beneficio; riesgo de hipertensión gestacional y síndrome de adaptación neonatal.",
                      "weight_or_pgx": "En CYP2D6 PM aumenta relación venlafaxina/ODV y efectos adversos (CPIC 2023)."
                    },
                    "administration_notes": "No triturar cápsulas de liberación prolongada. NUNCA suspender abruptamente (síndrome de abstinencia severo: usar TAPER).",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "PHQ-9",
                      "Presión arterial",
                      "Na+ sérico",
                      "TFG (acumulación ODV)"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "venlafaxine",
                    "medication_order_template": {
                      "daily_dose_mg": 75.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "depression",
                      "indication_criticality": 48.0,
                      "relapse_daily_hazard": 0.003
                    },
                    "interaction_watch_notes": "Compatible con Tamoxifeno (CYP2D6 débil). CONTRAINDICADO con Linezolid (GR_LINEZOLID_SSRI). Requiere TAPER al suspender."
                  }
                }
              ]
            },
            {
              "line_id": "mdd_2L_paroxetine",
              "line_kind": "2L_salvage",
              "line_rank": 3,
              "line_label": "Alternativa (mayor carga DDI/anticolinérgica): Paroxetina VO",
              "selection_criteria": "Útil en TDM con ansiedad severa cuando otras opciones fallan o no están disponibles, SOLO tras confirmar ausencia de Tamoxifeno, sustratos críticos CYP2D6 y fragilidad geriátrica.",
              "non_pharmacological_measures": [
                "Psicoterapia basada en evidencia",
                "Plan explícito de reducción gradual (taper) al finalizar"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "CANMAT_MDD_2023",
                  "recommendation_class": "First-Line (with DDI/anticholinergic cautions)",
                  "evidence_level": "Level 1",
                  "section_or_note": "Desfavorecida frente a sertralina/escitalopram/venlafaxina en polimedicados y adultos mayores por potente MBI CYP2D6 y síndrome de discontinuación."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Paroxetina",
                  "inn_en": "paroxetine",
                  "drug_class": "Antidepresivo ISRS (inhibidor fuerte MBI CYP2D6)",
                  "rxcui": "32937",
                  "atc": [
                    "N06AB05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "20 mg VO c/24 h inicial; rango habitual 20–50 mg/día",
                    "route": "oral",
                    "frequency_label": "Cada 24 horas por la mañana",
                    "dosing_interval_days": 1.0,
                    "max_daily_dose_text": "50 mg/día (40 mg/día en >65 años o ERC/hepatopatía)",
                    "duration": {
                      "min_days": 180,
                      "max_days": 365,
                      "label": ">=6–9 meses tras remisión; taper obligatorio"
                    },
                    "titration_schedule": "Incrementar de a 10 mg cada 2 semanas si respuesta insuficiente.",
                    "adjustments": {
                      "renal": "CrCl <30 mL/min: iniciar 10 mg/día, máximo 40 mg/día.",
                      "hepatic": "Insuficiencia hepática grave: iniciar 10 mg/día, máximo 40 mg/día.",
                      "elderly_frail": "Evitar según criterios Beers 2023 (efecto anticolinérgico, delirium, caídas e hiponatremia).",
                      "pregnancy_lactation": "Evitar en 1.er trimestre (riesgo levemente aumentado de malformaciones cardiovasculares)."
                    },
                    "administration_notes": "Nunca suspender de golpe; realizar taper prolongado por alto riesgo de discontinuación.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "PHQ-9",
                      "Ideación suicida",
                      "Na+ sérico",
                      "Revisión estricta CYP2D6 y serotoninérgicos"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "paroxetine",
                    "medication_order_template": {
                      "daily_dose_mg": 20.0,
                      "dose_mg_per_kg_day": null,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 0.0,
                      "loading_dose_given": false,
                      "indication": "depression",
                      "indication_criticality": 45.0,
                      "relapse_daily_hazard": 0.003
                    },
                    "interaction_watch_notes": "MBI potente CYP2D6 (anula Tamoxifeno -> TX_FAIL) + CONTRAINDICADO con Linezolid (GR_LINEZOLID_SSRI) + alto riesgo de abstinencia sin TAPER."
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_MDD_LINEZOLID_SEROTONIN",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "linezolid"
          ],
          "trigger_atc_prefixes": [
            "J01XX08"
          ],
          "trigger_rx_tags": [
            "MAOI_REVERSIBLE"
          ],
          "message": "Linezolid (IMAO reversible) combinado con ISRS/IRSN provoca síndrome serotoninérgico grave (guardrail duro GR_LINEZOLID_SSRI en PASCAL Concomitant).",
          "guideline_ref": "CANMAT_MDD_2023"
        },
        {
          "id": "DXGR_MDD_TAMOXIFEN_PAROXETINE",
          "severity": "AVOID",
          "requires_proposed_drug_ids": [
            "paroxetine"
          ],
          "trigger_drug_ids": [
            "tamoxifen"
          ],
          "trigger_atc_prefixes": [
            "L02BA01"
          ],
          "trigger_rx_tags": [
            "PRODRUG_CYP2D6"
          ],
          "message": "En pacientes bajo Tamoxifeno evitar Paroxetina (inhibidor MBI CYP2D6 que bloquea conversión a Endoxifeno); elegir Venlafaxina o Sertralina.",
          "guideline_ref": "CPIC_PGX_GUIDELINES"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "DSM5_TR_2022"
        },
        {
          "type": "GUIDELINE",
          "id": "CANMAT_MDD_2023"
        },
        {
          "type": "GUIDELINE",
          "id": "NICE_NG222_DEPRESSION_2022"
        },
        {
          "type": "GUIDELINE",
          "id": "CPIC_PGX_GUIDELINES"
        },
        {
          "type": "ICD11",
          "id": "6A70"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "6fa47a8b2b331399",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "pulmonary_embolism": {
      "id": "pulmonary_embolism",
      "name_es": "Tromboembolismo Pulmonar Agudo (TEP)",
      "name_en": "Acute Pulmonary Embolism (PE)",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "bayesian_probabilistic",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "BB00",
          "title_es": "Tromboembolia pulmonar",
          "title_en": "Pulmonary thromboembolism",
          "chapter_code": "11",
          "chapter_name_es": "Enfermedades del sistema circulatorio",
          "foundation_uri": "http://id.who.int/icd/entity/1593152688"
        },
        "cross_maps": {
          "icd10": [
            "I26.0",
            "I26.9"
          ],
          "snomed_ct": [
            "59282003"
          ],
          "mondo": [
            "MONDO:0005279"
          ],
          "orpha": [],
          "mesh": [
            "D011655"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "TEP",
          "Embolia pulmonar",
          "Tromboembolia pulmonar aguda",
          "Enfermedad tromboembólica venosa"
        ],
        "synonyms_en": [
          "PE",
          "Acute pulmonary embolism",
          "Venous thromboembolism"
        ],
        "specialties": [
          "Emergentología",
          "Neumonología",
          "Cardiología",
          "Terapia Intensiva",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Cardiovascular",
          "Respiratorio",
          "Hematológico"
        ],
        "etiology_category": "cardiovascular_vascular",
        "temporal_pattern": "hyperacute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Oclusión aguda de la circulación arterial pulmonar, generalmente por trombos emigrados del sistema venoso profundo de miembros inferiores o pelvis. Su espectro oscila desde presentaciones oligosintomáticas hasta shock obstructivo por falla aguda del ventrículo derecho (TEP de alto riesgo), exigiendo diagnóstico estratificado por probabilidad clínica, Dímero-D ajustado por edad y angio-TC pulmonar, junto con anticoagulación inmediata o reperfusión en inestabilidad hemodinámica.",
        "fisiopatologia_esencial": "La obstrucción mecánica más la vasoconstricción refleja por mediadores plaquetarios (tromboxano A2, serotonina) eleva bruscamente la resistencia vascular pulmonar y la poscarga del ventrículo derecho (VD). La dilatación aguda del VD desvía el tabique interventricular hacia la izquierda, reduce el llenado del VI, provoca isquemia subendocárdica del VD, hipoxemia por desequilibrio V/Q y potencialmente colapso circulatorio.",
        "epidemiologia_clave": "Tercera causa de mortalidad cardiovascular aguda tras el IAM y el ACV; incidencia anual de 60–115 casos por 100.000 habitantes, aumentando exponencialmente en mayores de 60 años, pacientes oncológicos y posoperatorios.",
        "factores_de_riesgo": [
          "Cirugía mayor reciente (<4 semanas), traumatismo grave o fractura de cadera/miembro inferior",
          "Cáncer activo (especialmente páncreas, pulmón, estómago, hematológico) y quimioterapia",
          "Inmovilización prolongada (>3 días), internación reciente o antecedente personal de TVP/TEP",
          "Estrógenos exógenos (anticonceptivos combinados, TRH), embarazo/puerperio y trombofilias hereditarias/adquiridas (SAF)"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "En mayores de 50 años con probabilidad clínica baja o intermedia, el Dímero-D ajustado por edad (edad × 10 ng/mL FEU) aumenta notablemente la especificidad manteniendo un VPN >99.5% (ADJUST-PE / ESC 2019).",
          "Si la probabilidad pre-test es alta (Wells >4 o alta sospecha clínica), NO solicitar Dímero-D: proceder directamente a angio-TC pulmonar e iniciar anticoagulación empírica mientras no haya contraindicación mayor.",
          "Un POCUS positivo con trombo no compresible en vena femoral/poplítea en un paciente con disnea aguda confirma enfermedad tromboembólica y autoriza anticoagulación inmediata sin esperar angio-TC.",
          "Ante shock obstructivo o hipotensión sostenida (TEP de alto riesgo), la trombólisis sistémica (alteplasa) o trombectomía urgente reduce la mortalidad temprana."
        ],
        "trampas_diagnosticas": [
          "Solicitar Dímero-D en pacientes con alta probabilidad clínica (un resultado falso negativo o un retraso en angio-TC puede ser fatal) o interpretarlo como confirmatorio (tiene baja especificidad en infección, cáncer, cirugía y embarazo).",
          "Descartar TEP porque la SpO2 o el ECG son normales: hasta 20–30% de los TEP subsegmentarios o no masivos cursan con oximetría basal aceptable y taquicardia sinusal aislada.",
          "Olvidar revisar interacciones con inductores o inhibidores potentes de CYP3A4/P-gp (rifampicina, fenitoína, claritromicina, voriconazol) antes de prescribir apixabán/rivaroxabán."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "acute_coronary_syndrome",
            "icd11_code": "BA41",
            "name_es": "Síndrome Coronario Agudo (IAMCEST / IAMSEST)",
            "distinguishing_clue": "Dolor precordial opresivo irradiado a brazos/mandíbula, supradesnivel o infradesnivel ST dinámico y elevación típica 0h/1h de hs-cTn."
          },
          {
            "disease_id": "community_acquired_pneumonia",
            "icd11_code": "CA40.0",
            "name_es": "Neumonía Adquirida en la Comunidad",
            "distinguishing_clue": "Fiebre, esputo purulento, consolidación alveolar focal con broncograma aéreo en ecografía pulmonar/Rx y PCR/procalcitonina elevadas."
          },
          {
            "disease_id": "heart_failure_reduced_ef",
            "icd11_code": "BD10",
            "name_es": "Insuficiencia Cardíaca Aguda Descompensada",
            "distinguishing_clue": "Ortopnea, galope R3, líneas B difusas bilaterales en POCUS pulmonar y disfunción ventricular izquierda en ecocardiograma."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "unilateral_leg_swelling_dvt_signs",
          "name": "Edema asimétrico de miembro inferior con dolor/empastamiento (signos clínicos de TVP)",
          "kind": "sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0002625",
          "snomed_ct": "128053003",
          "lr_pos": {
            "low": 3.2,
            "high": 5.2
          },
          "lr_neg": {
            "low": 0.68,
            "high": 0.8
          },
          "independence_group": "venous_thrombosis",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Signo clínico más específico al examen físico (+3 puntos en Wells TEP); diferencia fuertemente TEP de otras causas de disnea aguda."
        },
        {
          "id": "sudden_unexplained_dyspnea",
          "name": "Disnea de inicio súbito en reposo o esfuerzo mínimo sin congestión izquierda clara",
          "kind": "symptom",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0002094",
          "snomed_ct": "267036007",
          "lr_pos": {
            "low": 1.35,
            "high": 1.85
          },
          "lr_neg": {
            "low": 0.45,
            "high": 0.65
          },
          "independence_group": "pulmonary_vascular",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Síntoma más frecuente del TEP (~75-80%), clásicamente con auscultación pulmonar limpia."
        },
        {
          "id": "pleuritic_chest_pain",
          "name": "Dolor torácico pleurítico agudo (puntada de costado)",
          "kind": "symptom",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": false,
          "hpo_id": "HP:0033777",
          "snomed_ct": "2237002",
          "lr_pos": {
            "low": 1.2,
            "high": 1.65
          },
          "lr_neg": {
            "low": 0.75,
            "high": 0.9
          },
          "independence_group": "pulmonary_infarction",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Sugiere émbolo periférico con irritación pleural o infarto pulmonar distal."
        },
        {
          "id": "hemoptysis",
          "name": "Hemoptisis",
          "kind": "symptom",
          "frequency": "occasional",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0002105",
          "snomed_ct": "66857006",
          "lr_pos": {
            "low": 1.8,
            "high": 3.2
          },
          "lr_neg": {
            "low": 0.9,
            "high": 0.98
          },
          "independence_group": "pulmonary_infarction",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Presente en ~5-10% de los casos (infarto pulmonar); aporta +1 punto en Wells."
        },
        {
          "id": "syncope_or_rv_shock",
          "name": "Síncope agudo o presíncope de esfuerzo (sospecha de sobrecarga aguda de VD)",
          "kind": "symptom",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001279",
          "snomed_ct": "271594007",
          "lr_pos": {
            "low": 1.7,
            "high": 3.1
          },
          "lr_neg": {
            "low": 0.88,
            "high": 0.97
          },
          "independence_group": "rv_hemodynamics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Marcador de obstrucción central grave con caída abrupta del gasto cardíaco izquierdo."
        },
        {
          "id": "tachycardia_gt_100",
          "name": "Taquicardia sinusal (FC >100 lpm)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0001649",
          "snomed_ct": "3424008",
          "loinc_code": "8867-4",
          "lr_pos": {
            "low": 1.6,
            "high": 2.3
          },
          "lr_neg": {
            "low": 0.72,
            "high": 0.86
          },
          "independence_group": "rv_hemodynamics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Respuesta compensadora al aumento agudo de poscarga del VD; aporta +1.5 puntos en Wells TEP."
        },
        {
          "id": "tachypnea_ge_30",
          "name": "Taquipnea severa (FR >=30 rpm)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002789",
          "snomed_ct": "271823003",
          "loinc_code": "9279-1",
          "lr_pos": {
            "low": 1.45,
            "high": 2.15
          },
          "lr_neg": {
            "low": 0.78,
            "high": 0.92
          },
          "independence_group": "pulmonary_vascular",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Criterio de severidad en el índice sPESI y marcador de incremento del espacio muerto fisiológico."
        },
        {
          "id": "hypoxemia_spo2_lt_92",
          "name": "Hipoxemia aguda (SpO2 <92% aire ambiente)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0012418",
          "snomed_ct": "389087006",
          "loinc_code": "59408-5",
          "lr_pos": {
            "low": 1.85,
            "high": 2.8
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.8
          },
          "independence_group": "gas_exchange",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Hipoxemia con radiografía de tórax normal o casi normal es un fuerte indicio de TEP agudo."
        },
        {
          "id": "hypotension_sbp_lt_90",
          "name": "Hipotensión sostenida / shock obstructivo (PAS <90 mmHg o caída >=40 mmHg)",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002615",
          "snomed_ct": "45007003",
          "loinc_code": "8480-6",
          "lr_pos": {
            "low": 2.2,
            "high": 4.0
          },
          "lr_neg": {
            "low": 0.88,
            "high": 0.97
          },
          "independence_group": "rv_hemodynamics",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "ESC_PE_2019",
          "clinical_pearl": "Define TEP de ALTO RIESGO (mortalidad temprana >15%); exige ecocardiografía bedside inmediata y evaluación de reperfusión."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.02,
        "treat_threshold": 0.72,
        "is_time_critical_empiric": true,
        "rationale": "La mortalidad no tratada del TEP supera el 25-30%; el umbral de descarte es muy bajo (~2%) mientras la anticoagulación empírica inicial es beneficiosa con sospecha intermedia-alta."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.02,
          "high": 0.05
        },
        "emergency": {
          "low": 0.06,
          "high": 0.14
        },
        "ward": {
          "low": 0.08,
          "high": 0.16
        },
        "icu": {
          "low": 0.1,
          "high": 0.2
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 50.0,
          "emergency": 62.0,
          "ward": 58.0,
          "icu": 72.0
        },
        "fn_catastrophic_k": 4.5,
        "fp_catastrophic_k": 1.2,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.15,
          "emergency": 0.45,
          "ward": 0.35,
          "icu": 0.7
        },
        "acute_instability_delay_rate_per_hour": 5.0,
        "acute_instability_red_flag_ids": [
          "hypotension_sbp_lt_90",
          "hypoxemia_spo2_lt_92",
          "syncope_or_rv_shock"
        ],
        "l_anchor_full_clu": 18.0,
        "l_anchor_emp_clu": 2.8,
        "default_tx_harm_full_clu": 7.5,
        "default_tx_harm_emp_clu": 1.8,
        "gamma_stop": 0.15
      },
      "mandatory_stat_actions": [
        {
          "id": "pe_hemodynamic_and_bleed_risk_screen",
          "name": "Estratificar estabilidad hemodinámica (PAS <90 / shock) y contraindicaciones mayores de anticoagulación/trombólisis",
          "category": "rx_safety_baseline",
          "trigger_red_flag_ids": [
            "hypotension_sbp_lt_90",
            "syncope_or_rv_shock",
            "hypoxemia_spo2_lt_92"
          ],
          "reason_es": "Antes de administrar heparina, apixabán o alteplasa es mandatorio verificar si existe shock obstructivo (TEP alto riesgo) y descartar hemorragia activa, trombocitopenia severa o insuficiencia renal grave.",
          "turnaround_hours": 0.15,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k",
            "heart_rate_bpm"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "ddimer_age_adjusted",
          "name": "Dímero-D cuantitativo con punto de corte ajustado por edad (edad × 10 ng/mL FEU si >50 años)",
          "category": "laboratory",
          "role": "screening_rule_out",
          "hypothesis_purpose": "Descartar TEP con seguridad (VPN >99.5%) en probabilidad clínica baja o intermedia sin irradiar ni administrar contraste innecesario.",
          "expected_findings": "<500 ng/mL (o <edad × 10 ng/mL en >50 años) descarta TEP en baja/intermedia probabilidad; valores >=2000 ng/mL elevan sustancialmente el likelihood ratio.",
          "lr_pos": {
            "low": 1.4,
            "high": 2.2
          },
          "lr_neg": {
            "low": 0.03,
            "high": 0.1
          },
          "result_mode": "continuous_cutoffs",
          "default_positive_stratum": "above_age_cutoff",
          "default_negative_stratum": "below_age_cutoff",
          "cutoff_policy": {
            "kind": "age_linear_floor",
            "floor": 500.0,
            "slope_per_year": 10.0,
            "min_age_for_linear": 50.0,
            "high_cutoff": 2000.0,
            "stratum_ids": {
              "below_cutoff": "below_age_cutoff",
              "above_cutoff": "above_age_cutoff",
              "very_high": "ge_2000"
            }
          },
          "strata": [
            {
              "stratum_id": "below_age_cutoff",
              "label": "Por debajo del corte ajustado por edad (<500 o <edad×10 ng/mL)",
              "numeric_min": 0.0,
              "numeric_max": 499.9,
              "sslr": {
                "low": 0.03,
                "high": 0.1
              },
              "p_given_disease": 0.03,
              "p_given_no_disease": 0.5
            },
            {
              "stratum_id": "above_age_cutoff",
              "label": "Elevado moderado (>=corte ajustado por edad y <2000 ng/mL)",
              "numeric_min": 500.0,
              "numeric_max": 1999.9,
              "sslr": {
                "low": 1.1,
                "high": 1.6
              },
              "p_given_disease": 0.52,
              "p_given_no_disease": 0.42
            },
            {
              "stratum_id": "ge_2000",
              "label": "Muy elevado (>=2000 ng/mL FEU)",
              "numeric_min": 2000.0,
              "numeric_max": null,
              "sslr": {
                "low": 4.0,
                "high": 7.5
              },
              "p_given_disease": 0.45,
              "p_given_no_disease": 0.08
            }
          ],
          "loinc_code": "48065-7",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Righini_ADJUST_PE_JAMA_2014",
          "turnaround_hours": 1.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.15,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "independence_group": "fibrinolysis_ddimer",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Baja especificidad en hospitalizados, posoperatorios, cáncer activo, sepsis y embarazo; NO usar para descartar si Wells >4.",
          "guideline_refs": [
            "ESC_PE_2019"
          ]
        },
        {
          "id": "ctpa_pulmonary_angiography",
          "name": "Angio-TC pulmonar multicorte (CTPA)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Estándar diagnóstico principal para confirmar o descartar defectos de relleno trombóticos en arterias pulmonares principales, lobares y segmentarias.",
          "expected_findings": "Defecto de relleno intraluminal en ramas arteriales pulmonares, signo del anillo/riel y relación VD/VI >=1.0 en sobrecarga derecha.",
          "sensitivity": {
            "low": 0.83,
            "high": 0.92
          },
          "specificity": {
            "low": 0.95,
            "high": 0.98
          },
          "lr_pos": {
            "low": 18.0,
            "high": 42.0
          },
          "lr_neg": {
            "low": 0.08,
            "high": 0.18
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "subsumes_ids": [
            "ddimer_age_adjusted",
            "pocus_rv_strain_or_dvt"
          ],
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "Stein_PIOPED_II_NEJM_2006",
          "turnaround_hours": 1.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 1.2,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "pulmonary_angiography",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Requiere contraste yodado IV (precaución en TFG <30 mL/min o alergia severa) y estabilidad hemodinámica para traslado a tomógrafo.",
          "guideline_refs": [
            "ESC_PE_2019"
          ]
        },
        {
          "id": "pocus_rv_strain_or_dvt",
          "name": "POCUS bedside: compresión venosa proximal (TVP) + sobrecarga aguda de VD (signo D / McConnell)",
          "category": "imaging",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Confirmación rápida junto a la cama (especialmente en paciente inestable no trasladable a CTPA) y estratificación de disfunción de VD.",
          "expected_findings": "Vena femoral/poplítea no compresible o dilatación VD/VI >1.0 con aplanamiento septal (signo D) e hipocinesia de pared libre de VD.",
          "sensitivity": {
            "low": 0.5,
            "high": 0.65
          },
          "specificity": {
            "low": 0.94,
            "high": 0.98
          },
          "lr_pos": {
            "low": 8.0,
            "high": 22.0
          },
          "lr_neg": {
            "low": 0.38,
            "high": 0.54
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_PE_2019",
          "turnaround_hours": 0.25,
          "invasiveness": "non_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "bedside_rv_dvt_ultrasound",
          "axis_correlation_tier": "same_organ_system",
          "limitations_and_pitfalls": "Un POCUS negativo NO descarta TEP (baja sensibilidad); en pacientes inestables la ausencia de sobrecarga de VD aleja fuertemente TEP como causa del shock.",
          "guideline_refs": [
            "ESC_PE_2019"
          ]
        },
        {
          "id": "pe_baseline_renal_coag_troponin",
          "name": "Laboratorio basal pre-anticoagulación y estratificación (creatinina/TFG, plaquetas, coagulograma, troponina/BNP)",
          "category": "laboratory",
          "role": "baseline_before_rx",
          "hypothesis_purpose": "Estratificar riesgo intermedio-alto (troponina/BNP) y validar seguridad de DOAC/HBPM en Concomitant Pascal.",
          "expected_findings": "TFG para seleccionar DOAC vs HNF, recuento plaquetario (>50.000/uL) y marcadores de lesión miocárdica derecha.",
          "lr_pos": {
            "low": 1.0,
            "high": 1.0
          },
          "lr_neg": {
            "low": 1.0,
            "high": 1.0
          },
          "result_mode": "binary",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "ESC_PE_2019",
          "turnaround_hours": 0.75,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "outpatient",
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "baseline_rx_safety",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "ESC_PE_2019"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k",
            "heart_rate_bpm"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "wells_pe_score",
          "name": "Regla de Predicción Clínica de Wells para TEP (ESC 2019)",
          "source_guideline_ref": "ESC_PE_2019",
          "criteria_type": "point_score",
          "summary": "Estratifica probabilidad clínica pre-test para decidir entre descarte con Dímero-D ajustado por edad (<=4 puntos) o angio-TC directa (>4 puntos).",
          "items": [
            {
              "id": "dvt_clinical_signs",
              "label": "Signos y síntomas clínicos de TVP (edema asimétrico y dolor a la palpación venosa profunda) [+3]",
              "group": "clinical_signs",
              "points": 3,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "unilateral_leg_swelling_dvt_signs",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "unilateral_leg_swelling_dvt_signs",
                  "state": "absent"
                }
              }
            },
            {
              "id": "alternative_dx_less_likely",
              "label": "Diagnóstico alternativo menos probable que TEP [+3]",
              "group": "clinical_judgment",
              "points": 3
            },
            {
              "id": "heart_rate_gt_100",
              "label": "Frecuencia cardíaca >100 lpm [+1.5]",
              "group": "vitals",
              "points": 1.5,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "hr_bpm",
                      "compare": ">",
                      "value": 100
                    },
                    {
                      "op": "finding",
                      "id": "tachycardia_gt_100",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "hr_bpm",
                      "compare": "<=",
                      "value": 100
                    },
                    {
                      "op": "finding",
                      "id": "tachycardia_gt_100",
                      "state": "absent"
                    }
                  ]
                }
              }
            },
            {
              "id": "immobilization_or_surgery_4w",
              "label": "Inmovilización >=3 días o cirugía en las últimas 4 semanas [+1.5]",
              "group": "risk_factors",
              "points": 1.5
            },
            {
              "id": "prior_dvt_or_pe",
              "label": "Antecedente previo objetivamente diagnosticado de TVP o TEP [+1.5]",
              "group": "risk_factors",
              "points": 1.5
            },
            {
              "id": "hemoptysis_item",
              "label": "Hemoptisis [+1]",
              "group": "clinical_signs",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "finding",
                  "id": "hemoptysis",
                  "state": "present"
                },
                "false_when": {
                  "op": "finding",
                  "id": "hemoptysis",
                  "state": "absent"
                }
              }
            },
            {
              "id": "active_malignancy",
              "label": "Cáncer activo (tratamiento en últimos 6 meses o paliativo) [+1]",
              "group": "risk_factors",
              "points": 1
            }
          ],
          "evaluation_rules": [
            {
              "classification": "PE_LIKELY_CTPA",
              "label": "TEP Probable (Wells >4 puntos)",
              "min_score": 4.5,
              "clinical_action": "Omitir Dímero-D: realizar angio-TC pulmonar inmediata e iniciar anticoagulación empírica si no existe contraindicación mayor."
            },
            {
              "classification": "PE_UNLIKELY_DDIMER",
              "label": "TEP Improbable (Wells <=4 puntos)",
              "min_score": 0,
              "max_score": 4,
              "clinical_action": "Solicitar Dímero-D cuantitativo ajustado por edad: si es negativo descarta TEP con seguridad; si es positivo realizar angio-TC pulmonar."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Sin anticoagulación, el TEP agudo presenta una mortalidad del 25–30% por embolismo recurrente letal o claudicación ventricular derecha progresiva, y alto riesgo de hipertensión pulmonar tromboembólica crónica (HPTEC).",
        "expected_course_treated": "Con anticoagulación oportuna (y reperfusión en alto riesgo), la mortalidad desciende por debajo del 2–5% en bajo/intermedio riesgo; la disnea y sobrecarga del VD mejoran significativamente en 48–72 horas.",
        "response_milestones": [
          {
            "timeframe": "0–6 horas",
            "expected_markers": "Estabilización hemodinámica (PAS >=90 mmHg, descenso de FC, mejoría de SpO2 >=92%) tras inicio de anticoagulación o trombólisis.",
            "action_if_no_response": "Reevaluar disfunción progresiva de VD por ecocardiograma bedside; activar equipo PERT para trombólisis de rescate o trombectomía dirigida por catéter."
          },
          {
            "timeframe": "48–72 horas",
            "expected_markers": "Resolución de requerimiento de O2 alto flujo, descenso de lactato/troponina y ausencia de sangrado mayor.",
            "action_if_no_response": "Descartar embolia recurrente, sangrado oculto o diagnóstico alternativo (disección aórtica, taponamiento, neumonía)."
          },
          {
            "timeframe": "3 meses",
            "expected_markers": "Recuperación funcional completa; evaluar si el evento fue provocado (suspender a 3 meses) vs no provocado/cáncer (extender anticoagulación).",
            "action_if_no_response": "Si persiste disnea a los 3–6 meses, realizar ecocardiograma Doppler y centellograma V/Q para descartar HPTEC."
          }
        ],
        "stages_or_phenotypes": [
          "TEP de Bajo Riesgo (sPESI = 0, sin disfunción de VD — candidato a alta precoz/manejo ambulatorio)",
          "TEP de Riesgo Intermedio-Bajo (sPESI >=1 con disfunción de VD O troponina elevada, no ambas)",
          "TEP de Riesgo Intermedio-Alto (disfunción de VD Y troponina elevada, normotenso — vigilancia estrecha en UCO/UCI)",
          "TEP de Alto Riesgo / Masivo (inestabilidad hemodinámica, shock obstructivo o paro — reperfusión inmediata)"
        ],
        "complications": [
          {
            "name": "Shock obstructivo y paro cardiorrespiratorio por falla aguda del VD",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Hipotensión refractaria, ingurgitación yugular marcada, elevación rápida de lactato y signo D ecocardiográfico."
          },
          {
            "name": "Hemorragia mayor intracraneal o gastrointestinal secundaria a anticoagulación/trombólisis",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "Caída de hemoglobina >=2 g/dL, deterioro neurológico focal o melena/hematemesis."
          },
          {
            "name": "Hipertensión pulmonar tromboembólica crónica (HPTEC)",
            "timing": "chronic",
            "severity": "severe",
            "clinical_clue": "Disnea de esfuerzo persistente >3 meses post-TEP con presión sistólica pulmonar estimada elevada."
          }
        ],
        "prognosis": "Excelente en TEP de bajo riesgo (mortalidad a 30 días <1%); en riesgo intermedio-alto ~5-10% y en alto riesgo/shock 15-30% dependiendo de la rapidez de reperfusión.",
        "escalation_or_hospitalization_criteria": [
          "Inestabilidad hemodinámica (PAS <90 mmHg o vasopresores) → UCI y equipo PERT urgente",
          "Disfunción de VD + elevación de troponina (riesgo intermedio-alto) → internación monitorizada",
          "Hipoxemia (SpO2 <90%), alto riesgo de sangrado, TFG <30 mL/min o soporte social insuficiente"
        ],
        "follow_up_and_monitoring": "Control clínico, hemograma y función renal a los 7-14 días, 1 mes y 3 meses; reevaluación sistemática de riesgo trombótico vs hemorrágico al 3.er mes y tamizaje de disnea persistente (HPTEC)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "pe_low_intermediate_risk_anticoag",
          "scenario_label": "TEP Agudo Estable (Riesgo Bajo o Intermedio) — Anticoagulación Terapéutica",
          "care_settings": [
            "outpatient",
            "emergency",
            "ward"
          ],
          "patient_population": "Adultos hemodinámicamente estables con TEP confirmado (o alta sospecha mientras se completa CTPA) sin contraindicación mayor de sangrado",
          "default_horizon_days": 90,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "pe_1L_apixaban_single_drug",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Preferida: Apixabán (régimen oral directo sin puente parenteral)",
              "selection_criteria": "Elección de 1.ª línea en la mayoría de adultos elegibles para DOAC (TFG >=30 mL/min, sin SAF triple positivo ni inductores/inhibidores fuertes CYP3A4/P-gp).",
              "non_pharmacological_measures": [
                "Oxigenoterapia suplementaria si SpO2 <90%",
                "Evitar sobrecarga hídrica excesiva (<=500 mL en falla del VD para no empeorar la interdependencia ventricular)",
                "Movilización temprana una vez estabilizado y anticoagulado"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_PE_2019",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "DOACs (apixabán, rivaroxabán, edoxabán, dabigatrán) preferidos sobre antagonistas de vitamina K en pacientes elegibles."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Apixabán",
                  "inn_en": "apixaban",
                  "drug_class": "Anticoagulante oral directo inhibidor del Factor Xa (DOAC)",
                  "rxcui": "1364430",
                  "atc": [
                    "B01AF02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "10 mg VO cada 12 h durante los primeros 7 días (20 mg/día)",
                    "maintenance_dose": "5 mg VO cada 12 h (10 mg/día) a partir del día 8",
                    "route": "oral",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "max_daily_dose_text": "20 mg/día (fase de carga 7 d) / 10 mg/día (mantenimiento)",
                    "duration": {
                      "min_days": 90,
                      "max_days": null,
                      "label": "Mínimo 3 meses (extensión indefinida a 2.5 mg c/12 h si evento no provocado o riesgo recurrente alto)"
                    },
                    "adjustments": {
                      "renal": "Evitar si ClCr <15 mL/min (precaución entre 15–29 mL/min; preferir HNF o HBPM ajustada).",
                      "hepatic": "Contraindicado en Child-Pugh C o hepatopatía con coagulopatía.",
                      "elderly_frail": "No reducir dosis aguda en TEP por edad sola; vigilar estrechamente función renal y sangrado.",
                      "pregnancy_lactation": "Contraindicado en embarazo y lactancia (usar HBPM)."
                    },
                    "administration_notes": "Puede administrarse con o sin alimentos; no requiere monitoreo rutinario de RIN.",
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Hemoglobina y plaquetas basales",
                      "Creatinina/TFG basal y periódica",
                      "Signos clínicos de sangrado",
                      "Revisión de interacciones CYP3A4/P-gp en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "apixaban",
                    "medication_order_template": {
                      "daily_dose_mg": 10.0,
                      "route": "oral",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "acute_pulmonary_embolism_anticoagulation",
                      "indication_criticality": 95,
                      "relapse_daily_hazard": 0.035
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: evalúa contraindicación con inductores potentes CYP3A4/P-gp (rifampicina, fenitoína) y elevación de exposición con inhibidores fuertes (claritromicina, voriconazol)."
                  }
                }
              ]
            },
            {
              "line_id": "pe_1L_enoxaparin_parenteral",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa Parenteral: Enoxaparina SC",
              "selection_criteria": "Preferida en riesgo intermedio-alto hospitalizado, embarazo, intolerancia oral, interacción fuerte con DOAC o cáncer GI/GU con alto riesgo de sangrado mucoso.",
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_PE_2019",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level A",
                  "section_or_note": "HBPM preferida sobre HNF en la mayoría de pacientes que requieren anticoagulación parenteral inicial."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Enoxaparina sódica",
                  "inn_en": "enoxaparin",
                  "drug_class": "Heparina de bajo peso molecular (HBPM)",
                  "rxcui": "67108",
                  "atc": [
                    "B01AB05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "1 mg/kg SC cada 12 h (o 1.5 mg/kg SC cada 24 h en pacientes seleccionados sin obesidad extrema ni cáncer)",
                    "route": "sc",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 5,
                      "max_days": 90,
                      "label": "5–10 días antes de transición a DOAC/AVK, o >=3–6 meses en embarazo/cáncer GI"
                    },
                    "adjustments": {
                      "renal": "Si ClCr 15–29 mL/min reducir a 1 mg/kg SC cada 24 h; si ClCr <15 mL/min preferir HNF IV.",
                      "hepatic": "Precaución si coagulopatía avanzada.",
                      "elderly_frail": "Vigilar TFG y riesgo hemorrágico; considerar anti-Xa en extremos de peso.",
                      "pregnancy_lactation": "Elección segura y preferida en embarazo y lactancia (no cruza placenta)."
                    },
                    "tdm_target": "Actividad anti-Xa pico (4 h post-dosis) 0.6–1.0 UI/mL solo en embarazo, obesidad extrema o ERC",
                    "monitoring_parameters": [
                      "Plaquetas basal y día 4–10 (descartar TIH)",
                      "Creatinina/TFG",
                      "Hemoglobina"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 140.0,
                      "dose_mg_per_kg_day": 2.0,
                      "route": "sc",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "acute_pulmonary_embolism_parenteral",
                      "indication_criticality": 95,
                      "relapse_daily_hazard": 0.035
                    },
                    "interaction_watch_notes": "Protegida automáticamente por Matriz Tier-2 ATC (B01AB -> ANTICOAGULANT) frente a AINEs y antiagregantes."
                  }
                }
              ]
            }
          ]
        },
        {
          "scenario_id": "pe_high_risk_massive_shock",
          "scenario_label": "TEP de Alto Riesgo (Shock Obstructivo / Hipotensión Sostenida)",
          "care_settings": [
            "emergency",
            "icu"
          ],
          "patient_population": "Adultos con PAS <90 mmHg sostenida, necesidad de vasopresores o paro cardiorrespiratorio atribuido a TEP",
          "default_horizon_days": 7,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "pe_high_risk_1L_thrombolysis_ufh",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Reperfusión Urgente: Alteplasa (rtPA) IV + Heparina No Fraccionada IV",
              "selection_criteria": "TEP de alto riesgo hemodinámico sin contraindicación absoluta de trombólisis (hemorragia intracraneal previa, ACV isquémico <3–6 m, cirugía mayor reciente).",
              "non_pharmacological_measures": [
                "Noradrenalina IV para sostener PAM >=65 mmHg y perfusión coronaria del VD",
                "Evitar intubación innecesaria (la inducción puede precipitar colapso del VD); usar cánula nasal de alto flujo si es posible",
                "Activar equipo PERT / embolectomía mecánica si existe contraindicación absoluta de fibrinólisis"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "ESC_PE_2019",
                  "recommendation_class": "Class I",
                  "evidence_level": "Level B",
                  "section_or_note": "Trombólisis sistémica recomendada en TEP de alto riesgo; iniciar HNF IV sin demora."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Alteplasa (rtPA)",
                  "inn_en": "alteplase",
                  "drug_class": "Trombolítico fibrinolítico (activador tisular del plasminógeno)",
                  "rxcui": "8410",
                  "atc": [
                    "B01AD02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "10 mg bolo IV en 1–2 min",
                    "maintenance_dose": "90 mg en infusión IV continua durante 2 horas (dosis total 100 mg; 0.6 mg/kg máx 50 mg en 15 min si paro inminente)",
                    "route": "iv",
                    "frequency_label": "Infusión única de 2 horas",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 1,
                      "max_days": 1,
                      "label": "Dosis única de reperfusión"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal.",
                      "hepatic": "Precaución extrema si coagulopatía o hipertensión portal con várices.",
                      "elderly_frail": "En >75 años evaluar cuidadosamente riesgo de hemorragia intracraneal y opciones por catéter.",
                      "pregnancy_lactation": "Considerar solo ante peligro inminente de vida materna (riesgo de sangrado placentario)."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Examen neurológico horario",
                      "Hemoglobina y fibrinógeno",
                      "Presión arterial invasiva"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 100.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "high_risk_massive_pe_thrombolysis",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.15
                    }
                  }
                },
                {
                  "drug_name_es": "Heparina sódica no fraccionada (HNF)",
                  "inn_en": "heparin",
                  "drug_class": "Anticoagulante parenteral (heparina no fraccionada)",
                  "rxcui": "5224",
                  "atc": [
                    "B01AB01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "80 UI/kg bolo IV",
                    "maintenance_dose": "18 UI/kg/h infusión IV continua ajustada a KPTT 1.5–2.5× basal (pausar durante infusión de alteplasa según protocolo local)",
                    "route": "iv",
                    "frequency_label": "Infusión IV continua",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 1,
                      "max_days": 5,
                      "label": "Hasta estabilización hemodinámica y transición a HBPM/DOAC"
                    },
                    "adjustments": {
                      "renal": "Elección de preferencia en ClCr <15–30 mL/min (eliminación no renal).",
                      "hepatic": "Ajustar por KPTT/anti-Xa.",
                      "elderly_frail": "Vigilar sangrado y KPTT cada 6 h.",
                      "pregnancy_lactation": "Compatible (no atraviesa placenta)."
                    },
                    "tdm_target": "KPTT 1.5–2.5× control (o anti-Xa 0.3–0.7 UI/mL)",
                    "monitoring_parameters": [
                      "KPTT cada 6 horas",
                      "Plaquetas diarias (TIH)",
                      "Hemoglobina"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": null,
                      "route": "iv",
                      "infusion_mode": "continuous",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "high_risk_pe_ufh_anticoagulation",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.1
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_PE_STRONG_CYP3A4_IND_DOAC",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "rifampin",
            "phenytoin"
          ],
          "trigger_atc_prefixes": [
            "J04AB02",
            "N03AB02"
          ],
          "requires_proposed_drug_ids": [
            "apixaban"
          ],
          "trigger_rx_tags": [
            "CYP3A4_STRONG_IND"
          ],
          "message": "Contraindicación ESC/FDA: Inductor potente de CYP3A4/P-gp (rifampicina/fenitoína) reduce drásticamente la exposición de apixabán, con alto riesgo de TEP recurrente fatal. Usar HBPM (enoxaparina) o HNF.",
          "guideline_ref": "ESC_PE_2019"
        },
        {
          "id": "DXGR_PE_STRONG_CYP3A4_INH_DOAC",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "clarithromycin",
            "voriconazole",
            "posaconazole_susp"
          ],
          "trigger_atc_prefixes": [
            "J02AC03",
            "J02AC04"
          ],
          "requires_proposed_drug_ids": [
            "apixaban"
          ],
          "trigger_rx_tags": [
            "CYP3A4_STRONG_INH"
          ],
          "message": "Inhibidor potente de CYP3A4/P-gp concomitante con apixabán: aumento marcado de exposición anticoagulante y sangrado mayor; evitar asociación o preferir HBPM.",
          "guideline_ref": "ESC_PE_2019"
        },
        {
          "id": "DXGR_PE_NSAID_BLEED",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "Evitar AINEs sistémicos durante anticoagulación por TEP agudo: multiplican el riesgo de hemorragia digestiva y mayor; usar paracetamol para dolor pleurítico.",
          "guideline_ref": "ESC_PE_2019"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "ESC_PE_2019"
        },
        {
          "type": "PMID",
          "id": "24643601",
          "note": "Righini et al. ADJUST-PE JAMA 2014 (Dímero-D ajustado por edad)"
        },
        {
          "type": "PMID",
          "id": "16738268",
          "note": "Stein et al. PIOPED II NEJM 2006 (Angio-TC pulmonar multicorte)"
        },
        {
          "type": "ICD11",
          "id": "BB00"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "e5387a68e86d5de8",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    },
    "sepsis_septic_shock": {
      "id": "sepsis_septic_shock",
      "name_es": "Sepsis y Shock Séptico",
      "name_en": "Sepsis and Septic Shock",
      "declared_maturity_tier": "L4_PASCAL_CLINICO_VERIFIED",
      "diagnostic_paradigm": "criteria_driven",
      "last_reviewed_at": "2026-12-15",
      "taxonomy": {
        "icd11": {
          "code": "1G40",
          "title_es": "Sepsis sin choque séptico / con choque séptico (1G41)",
          "title_en": "Sepsis without septic shock / with septic shock (1G41)",
          "chapter_code": "01",
          "chapter_name_es": "Ciertas enfermedades infecciosas o parasitarias",
          "foundation_uri": "http://id.who.int/icd/entity/1568889401"
        },
        "cross_maps": {
          "icd10": [
            "A41.9",
            "R65.20",
            "R65.21"
          ],
          "snomed_ct": [
            "91302008",
            "76571007"
          ],
          "mondo": [
            "MONDO:0005229"
          ],
          "orpha": [],
          "mesh": [
            "D018805",
            "D012772"
          ],
          "dsm5_tr": []
        },
        "synonyms_es": [
          "Sepsis",
          "Shock séptico",
          "Choque séptico",
          "Sepsis grave",
          "Falla multiorgánica séptica"
        ],
        "synonyms_en": [
          "Sepsis",
          "Septic shock",
          "Sepsis-3"
        ],
        "specialties": [
          "Terapia Intensiva",
          "Emergentología",
          "Infectología",
          "Medicina Interna"
        ],
        "organ_systems": [
          "Multisistémico",
          "Cardiovascular",
          "Respiratorio",
          "Renal"
        ],
        "etiology_category": "infectious",
        "temporal_pattern": "acute",
        "is_rare_disease": false
      },
      "clinical_overview": {
        "resumen_clinico": "Disfunción orgánica potencialmente mortal causada por una respuesta desregulada del huésped ante una infección (Sepsis-3: aumento agudo >=2 puntos del puntaje SOFA). El shock séptico es el subconjunto con anomalías circulatorias y metabólicas profundas que requieren vasopresores para sostener PAM >=65 mmHg junto con lactato sérico >2 mmol/L pese a reanimación hídrica adecuada. Cada hora de retraso antibiótico en shock séptico incrementa drásticamente la mortalidad.",
        "fisiopatologia_esencial": "La activación masiva de patrones moleculares asociados a patógenos (PAMPs) y daño (DAMPs) desencadena tormenta inflamatoria, lesión endotelial con pérdida del glucocálix, vasodilatación refractaria mediada por óxido nítrico, fuga capilar, microtrombosis diseminada y disfunción mitocondrial con hiperlactatemia.",
        "epidemiologia_clave": "Causa cerca del 20% de las muertes globales (~11 millones/año); los focos más frecuentes son pulmonar, abdominal, urinario y piel/partes blandas. Mortalidad hospitalaria del 15–25% en sepsis y 35–50% en shock séptico.",
        "factores_de_riesgo": [
          "Edad avanzada (>=65–75 años), fragilidad y comorbilidades crónicas (cirrosis, ERC, diabetes, IC)",
          "Inmunosupresión, neutropenia, esplenectomía o neoplasias activas",
          "Dispositivos invasivos (catéter venoso central, sonda vesical, ventilación mecánica) y cirugía/hospitalización reciente",
          "Colonización previa por bacterias multirresistentes (BLEE, KPC, SAMR, Pseudomonas)"
        ],
        "contextos_atencion": [
          "outpatient",
          "emergency",
          "ward",
          "icu"
        ],
        "perlas_clinicas": [
          "Paquete de 1 hora (Surviving Sepsis Campaign 2021): medir lactato, obtener >=2 sets de hemocultivos antes de antibióticos (sin retrasarlos >45 min), administrar antimicrobianos IV de amplio espectro (<1 h en shock séptico), cristaloides balanceados 30 mL/kg si hipotensión o lactato >=4, e iniciar noradrenalina si PAM <65 mmHg.",
          "Un qSOFA negativo (<2) NO descarta sepsis (sensibilidad ~50-60%): SSC 2021 recomienda NO usarlo como herramienta única de tamizaje; evaluar NEWS2, lactato, perfusión capilar y disfunción orgánica.",
          "El control del foco (drenaje de absceso, desobstrucción urinaria/biliar, retiro de catéter infectado, desbridamiento) dentro de las primeras 6–12 horas es tan vital como los antibióticos.",
          "Revisar en Concomitant Pascal la interacción crítica meropenem + ácido valproico (desploma valproato >70%) y vancomicina + piperacilina/tazobactam (aumento de AKI)."
        ],
        "trampas_diagnosticas": [
          "Descartar sepsis en ancianos o inmunocomprometidos por ausencia de fiebre: la hipotermia (<36 °C) o la confusión aguda aislada conllevan PEOR pronóstico que la fiebre alta.",
          "Retrasar el inicio del antimicrobiano IV esperando estudios de imagen o resultados de hemocultivos en un paciente con shock séptico.",
          "Administrar bolos hídricos ilimitados sin reevaluar respuesta dinámica a fluidos ni congestión pulmonar (empeora hipoxemia y mortalidad)."
        ],
        "diagnosticos_diferenciales": [
          {
            "disease_id": "pulmonary_embolism",
            "icd11_code": "BB00",
            "name_es": "Tromboembolismo Pulmonar Masivo (Shock Obstructivo)",
            "distinguishing_clue": "Hipotensión con hipoxemia y taquicardia sin foco infeccioso claro, sobrecarga aguda de VD en POCUS y confirmación por angio-TC."
          },
          {
            "disease_id": "diabetic_ketoacidosis",
            "icd11_code": "5A22",
            "name_es": "Cetoacidosis Diabética (CAD) — puede coexistir con sepsis desencadenante",
            "distinguishing_clue": "Hiperglucemia >=200 mg/dL (o uso de iSGLT2), beta-hidroxibutirato >=3.0 mmol/L y acidosis metabólica con anión gap elevado."
          },
          {
            "disease_id": "acute_bacterial_meningitis",
            "icd11_code": "1D01.0",
            "name_es": "Meningitis Bacteriana Aguda (foco SNC con sepsis)",
            "distinguishing_clue": "Fiebre, cefalea intensa, rigidez nucal o deterioro del sensorio; exige dosis meníngeas y dexametasona precoz."
          }
        ]
      },
      "signs_and_symptoms": [
        {
          "id": "suspected_or_documented_infection_focus",
          "name": "Foco infeccioso sospechado o documentado (pulmonar, urinario, abdominal, piel o catéter)",
          "kind": "syndrome",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "lr_pos": {
            "low": 2.2,
            "high": 3.6
          },
          "lr_neg": {
            "low": 0.15,
            "high": 0.3
          },
          "independence_group": "infection_source",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "SEPSIS_3_2016",
          "clinical_pearl": "Pilar definitorio de Sepsis-3: toda disfunción orgánica aguda sin causa alternativa clara debe hacer buscar activamente un foco infeccioso oculto."
        },
        {
          "id": "hypotension_sbp_lt_90",
          "name": "Hipotensión arterial / shock (PAS <90 mmHg o PAM <65 mmHg)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002615",
          "snomed_ct": "45007003",
          "loinc_code": "8480-6",
          "lr_pos": {
            "low": 3.2,
            "high": 5.8
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.72
          },
          "independence_group": "cardiovascular_dysfunction",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fernando_AnnInternMed_2018",
          "clinical_pearl": "Componente cardiovascular de qSOFA/SOFA; si persiste pese a fluidos y cursa con lactato >2 mmol/L define shock séptico."
        },
        {
          "id": "mottled_skin_cap_refill_gt_3s",
          "name": "Hipoperfusión cutánea: livideces/piel moteada o relleno capilar prolongado (>3 s)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0011364",
          "snomed_ct": "406128001",
          "lr_pos": {
            "low": 3.0,
            "high": 5.5
          },
          "lr_neg": {
            "low": 0.65,
            "high": 0.8
          },
          "independence_group": "tissue_hypoperfusion",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "clinical_pearl": "Objetivo validado de reanimación bedside (ensayo ANDROMEDA-SHOCK / SSC 2021) paralelo al aclaramiento de lactato."
        },
        {
          "id": "acute_confusion",
          "name": "Encefalopatía séptica / alteración aguda del sensorio (GCS <15)",
          "kind": "sign",
          "frequency": "common",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0001289",
          "snomed_ct": "40917007",
          "loinc_code": "9269-2",
          "lr_pos": {
            "low": 2.4,
            "high": 4.2
          },
          "lr_neg": {
            "low": 0.62,
            "high": 0.78
          },
          "independence_group": "cns_dysfunction",
          "axis_correlation_tier": "independent",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fernando_AnnInternMed_2018",
          "clinical_pearl": "Frecuentemente la primera manifestación de sepsis grave en ancianos antes de hipotensión o fiebre."
        },
        {
          "id": "tachypnea_ge_30",
          "name": "Taquipnea severa (FR >=30 rpm)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0002789",
          "snomed_ct": "271823003",
          "loinc_code": "9279-1",
          "lr_pos": {
            "low": 1.9,
            "high": 3.1
          },
          "lr_neg": {
            "low": 0.68,
            "high": 0.84
          },
          "independence_group": "respiratory_dysfunction",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "A",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "Fernando_AnnInternMed_2018",
          "clinical_pearl": "Compensación respiratoria de acidosis metabólica láctica o lesión pulmonar aguda incipiente."
        },
        {
          "id": "hypoxemia_spo2_lt_92",
          "name": "Hipoxemia aguda (SpO2 <92% o necesidad de O2 suplementario)",
          "kind": "vital_sign",
          "frequency": "common",
          "phase": "established",
          "is_red_flag": true,
          "hpo_id": "HP:0012418",
          "snomed_ct": "389087006",
          "loinc_code": "59408-5",
          "lr_pos": {
            "low": 1.8,
            "high": 3.0
          },
          "lr_neg": {
            "low": 0.7,
            "high": 0.85
          },
          "independence_group": "respiratory_dysfunction",
          "axis_correlation_tier": "same_organ_system",
          "evidence_grade": "B",
          "evidence_origin": "guideline_derived",
          "source_ref": "SEPSIS_3_2016",
          "clinical_pearl": "Refleja caída de PaO2/FiO2 (componente respiratorio SOFA) por foco pulmonar o SDRA séptico."
        },
        {
          "id": "fever_gt_38",
          "name": "Fiebre (>=38.0 °C)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0001945",
          "snomed_ct": "386661006",
          "loinc_code": "8310-5",
          "lr_pos": {
            "low": 1.4,
            "high": 2.1
          },
          "lr_neg": {
            "low": 0.62,
            "high": 0.8
          },
          "independence_group": "host_thermal_response",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "spectrum_overrides": [
            {
              "modifier_key": "age_ge_75_or_frail",
              "modifier_value": true,
              "override_lr_neg": {
                "low": 0.9,
                "high": 1.05
              },
              "rationale": "En adultos mayores frágiles, la sepsis grave cursa frecuentemente sin fiebre (inmunosenescencia); la normotermia no reduce probabilidad."
            }
          ],
          "clinical_pearl": "Su ausencia en ancianos, cirróticos o usuarios de corticoides/AINEs jamás excluye sepsis."
        },
        {
          "id": "hypothermia_lt_36",
          "name": "Hipotermia (<36.0 °C — 'sepsis fría')",
          "kind": "vital_sign",
          "frequency": "occasional",
          "phase": "severe_complicated",
          "is_red_flag": true,
          "hpo_id": "HP:0002045",
          "snomed_ct": "386689009",
          "loinc_code": "8310-5",
          "lr_pos": {
            "low": 2.6,
            "high": 4.8
          },
          "lr_neg": {
            "low": 0.85,
            "high": 0.96
          },
          "independence_group": "host_thermal_response",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "clinical_pearl": "Asociada a mayor mortalidad que la sepsis febril; alerta de disfunción severa en ancianos y bacteriemia por Gram negativos."
        },
        {
          "id": "tachycardia_gt_100",
          "name": "Taquicardia sostenida (FC >100 lpm)",
          "kind": "vital_sign",
          "frequency": "very_common",
          "phase": "early",
          "is_red_flag": false,
          "hpo_id": "HP:0001649",
          "snomed_ct": "3424008",
          "loinc_code": "8867-4",
          "lr_pos": {
            "low": 1.35,
            "high": 1.9
          },
          "lr_neg": {
            "low": 0.55,
            "high": 0.75
          },
          "independence_group": "cardiovascular_dysfunction",
          "axis_correlation_tier": "same_pathophysiology",
          "evidence_grade": "B",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "clinical_pearl": "Puede estar enmascarada en pacientes tratados crónicamente con betabloqueantes."
        }
      ],
      "diagnostic_thresholds": {
        "test_threshold": 0.03,
        "treat_threshold": 0.65,
        "is_time_critical_empiric": true,
        "rationale": "En shock séptico, el inicio empírico de antimicrobianos dentro de la primera hora reduce drásticamente la mortalidad (T_emp muy bajo; L_FN altísimo)."
      },
      "pretest_priors_by_setting": {
        "outpatient": {
          "low": 0.01,
          "high": 0.03
        },
        "emergency": {
          "low": 0.06,
          "high": 0.14
        },
        "ward": {
          "low": 0.08,
          "high": 0.16
        },
        "icu": {
          "low": 0.18,
          "high": 0.32
        }
      },
      "clinical_loss_profile": {
        "l_fn_clu_by_setting": {
          "outpatient": 60.0,
          "emergency": 75.0,
          "ward": 70.0,
          "icu": 82.0
        },
        "fn_catastrophic_k": 5.0,
        "fp_catastrophic_k": 0.8,
        "delay_rate_per_hour_by_setting": {
          "outpatient": 0.3,
          "emergency": 1.2,
          "ward": 0.9,
          "icu": 1.8
        },
        "acute_instability_delay_rate_per_hour": 6.5,
        "acute_instability_red_flag_ids": [
          "hypotension_sbp_lt_90",
          "mottled_skin_cap_refill_gt_3s",
          "acute_confusion",
          "hypothermia_lt_36"
        ],
        "l_anchor_full_clu": 12.0,
        "l_anchor_emp_clu": 1.8,
        "default_tx_harm_full_clu": 4.5,
        "default_tx_harm_emp_clu": 1.2,
        "gamma_stop": 0.15
      },
      "mandatory_stat_actions": [
        {
          "id": "sepsis_hour1_bundle_cultures_lactate_abx",
          "name": "Paquete 1 Hora SSC 2021: lactato, >=2 hemocultivos, antibiótico IV amplio espectro (<1 h si shock) y cristaloides balanceados",
          "category": "life_saving_stat",
          "trigger_red_flag_ids": [
            "hypotension_sbp_lt_90",
            "mottled_skin_cap_refill_gt_3s",
            "acute_confusion",
            "hypothermia_lt_36"
          ],
          "reason_es": "En sospecha de shock séptico o sepsis probable, administrar antimicrobianos IV dentro de la primera hora y medir lactato/hemocultivos sin demorar el tratamiento.",
          "turnaround_hours": 0.25,
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k",
            "potassium_meq_l",
            "crp_mg_l"
          ]
        }
      ],
      "hypothesis_validation_tests": [
        {
          "id": "serum_lactate_mmol",
          "name": "Lactato sérico venoso/arterial (mmol/L)",
          "category": "laboratory",
          "role": "severity_stratification",
          "hypothesis_purpose": "Cuantificar hipoperfusión tisular oculta, definir shock séptico (>2 mmol/L con vasopresor) y guiar reanimación (meta de aclaramiento cada 2–4 h).",
          "expected_findings": "<2.0 mmol/L normal; 2.0–3.9 mmol/L hipoperfusión moderada; >=4.0 mmol/L hipoperfusión tisular severa con alta mortalidad.",
          "lr_pos": {
            "low": 1.9,
            "high": 6.5
          },
          "lr_neg": {
            "low": 0.22,
            "high": 0.36
          },
          "result_mode": "continuous_cutoffs",
          "default_positive_stratum": "ge_4_0",
          "default_negative_stratum": "lt_2_0",
          "strata": [
            {
              "stratum_id": "lt_2_0",
              "label": "Normal (<2.0 mmol/L)",
              "numeric_min": 0.0,
              "numeric_max": 1.99,
              "sslr": {
                "low": 0.22,
                "high": 0.36
              },
              "p_given_disease": 0.2,
              "p_given_no_disease": 0.72
            },
            {
              "stratum_id": "2_0_to_3_9",
              "label": "Elevado moderado (2.0–3.9 mmol/L)",
              "numeric_min": 2.0,
              "numeric_max": 3.99,
              "sslr": {
                "low": 1.5,
                "high": 2.6
              },
              "p_given_disease": 0.42,
              "p_given_no_disease": 0.22
            },
            {
              "stratum_id": "ge_4_0",
              "label": "Crítico (>=4.0 mmol/L — hipoperfusión tisular severa)",
              "numeric_min": 4.0,
              "numeric_max": null,
              "sslr": {
                "low": 4.5,
                "high": 9.5
              },
              "p_given_disease": 0.38,
              "p_given_no_disease": 0.06
            }
          ],
          "loinc_code": "2524-7",
          "evidence_grade": "A",
          "evidence_origin": "cohort_study_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "turnaround_hours": 0.25,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.05,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "tissue_hypoperfusion",
          "axis_correlation_tier": "same_pathophysiology",
          "limitations_and_pitfalls": "Puede elevarse por convulsiones, isquemia mesentérica, metformina, insuficiencia hepática o agonistas beta-2.",
          "guideline_refs": [
            "SSC_SEPSIS_2021",
            "SEPSIS_3_2016"
          ]
        },
        {
          "id": "sofa_organ_panel_labs",
          "name": "Panel de disfunción orgánica SOFA (creatinina, bilirrubina, plaquetas, PaO2/FiO2, coagulograma)",
          "category": "laboratory",
          "role": "confirmatory_rule_in",
          "hypothesis_purpose": "Documentar objetivamente un incremento agudo >=2 puntos del puntaje SOFA (criterio definitorio Sepsis-3) y calibrar dosis renal en PASCAL-Rx.",
          "expected_findings": "Plaquetas <150.000/uL, creatinina >=1.2 mg/dL (o aumento >=0.3), bilirrubina >=1.2 mg/dL o PaO2/FiO2 <400 en contexto de infección.",
          "sensitivity": {
            "low": 0.85,
            "high": 0.94
          },
          "specificity": {
            "low": 0.8,
            "high": 0.9
          },
          "lr_pos": {
            "low": 4.5,
            "high": 9.0
          },
          "lr_neg": {
            "low": 0.08,
            "high": 0.18
          },
          "result_mode": "binary",
          "is_gold_standard": true,
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "SEPSIS_3_2016",
          "turnaround_hours": 0.75,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "sofa_organ_dysfunction",
          "axis_correlation_tier": "independent",
          "guideline_refs": [
            "SEPSIS_3_2016",
            "SSC_SEPSIS_2021"
          ],
          "feeds_pascal_rx_labs": [
            "gfr_ml_min",
            "platelets_k",
            "potassium_meq_l",
            "crp_mg_l"
          ]
        },
        {
          "id": "blood_cultures_two_sets",
          "name": "Hemocultivos (2 pares aerobio/anaerobio) + cultivo de foco primario",
          "category": "microbiology",
          "role": "etiology_identification",
          "hypothesis_purpose": "Identificar patógeno causal y antibiograma para desescalar antimicrobianos a las 48–72 horas.",
          "expected_findings": "Aislamiento bacteriano/fúngico en sangre o foco; un resultado negativo ocurre en ~50-60% de sepsis verdaderas y NO descarta el diagnóstico.",
          "sensitivity": {
            "low": 0.3,
            "high": 0.5
          },
          "specificity": {
            "low": 0.94,
            "high": 0.98
          },
          "lr_pos": {
            "low": 6.0,
            "high": 20.0
          },
          "lr_neg": {
            "low": 0.52,
            "high": 0.74
          },
          "result_mode": "binary",
          "evidence_grade": "A",
          "evidence_origin": "guideline_derived",
          "source_ref": "SSC_SEPSIS_2021",
          "turnaround_hours": 24.0,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "microbiology_cultures",
          "axis_correlation_tier": "independent",
          "limitations_and_pitfalls": "Extraer antes de la primera dosis antibiótica SOLO si no retrasa el tratamiento >45 min.",
          "guideline_refs": [
            "SSC_SEPSIS_2021"
          ]
        },
        {
          "id": "procalcitonin_sepsis",
          "name": "Procalcitonina sérica (ng/mL)",
          "category": "laboratory",
          "role": "treatment_monitoring",
          "hypothesis_purpose": "Apoyar probabilidad de infección bacteriana sistémica y guiar desescalamiento/suspensión segura de antibióticos junto a evaluación clínica.",
          "expected_findings": "<0.5 ng/mL baja probabilidad bacteriana sistémica; >=2.0 ng/mL fuerte asociación con sepsis bacteriana.",
          "lr_pos": {
            "low": 1.8,
            "high": 6.5
          },
          "lr_neg": {
            "low": 0.15,
            "high": 0.3
          },
          "result_mode": "ordinal_strata",
          "default_positive_stratum": "ge_2_0",
          "default_negative_stratum": "lt_0_5",
          "strata": [
            {
              "stratum_id": "lt_0_5",
              "label": "Baja (<0.5 ng/mL)",
              "numeric_min": 0.0,
              "numeric_max": 0.49,
              "sslr": {
                "low": 0.15,
                "high": 0.3
              },
              "p_given_disease": 0.14,
              "p_given_no_disease": 0.68
            },
            {
              "stratum_id": "0_5_to_2_0",
              "label": "Intermedia (0.5–1.99 ng/mL)",
              "numeric_min": 0.5,
              "numeric_max": 1.99,
              "sslr": {
                "low": 1.15,
                "high": 2.0
              },
              "p_given_disease": 0.36,
              "p_given_no_disease": 0.24
            },
            {
              "stratum_id": "ge_2_0",
              "label": "Muy elevada (>=2.0 ng/mL)",
              "numeric_min": 2.0,
              "numeric_max": null,
              "sslr": {
                "low": 4.5,
                "high": 9.0
              },
              "p_given_disease": 0.5,
              "p_given_no_disease": 0.08
            }
          ],
          "loinc_code": "75241-0",
          "evidence_grade": "B",
          "evidence_origin": "meta_analysis_dta",
          "source_ref": "SSC_SEPSIS_2021",
          "turnaround_hours": 1.5,
          "invasiveness": "minimally_invasive",
          "procedural_harm_clu": 0.1,
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "independence_group": "inflammatory_biomarker",
          "axis_correlation_tier": "same_pathophysiology",
          "guideline_refs": [
            "SSC_SEPSIS_2021"
          ]
        }
      ],
      "diagnostic_criteria": [
        {
          "id": "sepsis3_qsofa_and_organ_dysfunction",
          "name": "Criterios Sepsis-3: qSOFA Bedside + Disfunción Orgánica (ΔSOFA >=2)",
          "source_guideline_ref": "SEPSIS_3_2016",
          "criteria_type": "point_score",
          "summary": "Evalúa signos bedside de alerta de mala evolución (qSOFA) y la confirmación por disfunción orgánica aguda (SOFA >=2) o hiperlactatemia.",
          "items": [
            {
              "id": "qsofa_rr_ge_22",
              "label": "qSOFA: Frecuencia respiratoria >=22 rpm [+1]",
              "group": "qsofa",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "rr_bpm",
                      "compare": ">=",
                      "value": 22
                    },
                    {
                      "op": "finding",
                      "id": "tachypnea_ge_30",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "vital",
                  "field": "rr_bpm",
                  "compare": "<",
                  "value": 22
                }
              }
            },
            {
              "id": "qsofa_sbp_le_100",
              "label": "qSOFA: Presión arterial sistólica <=100 mmHg [+1]",
              "group": "qsofa",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "sbp_mmhg",
                      "compare": "<=",
                      "value": 100
                    },
                    {
                      "op": "finding",
                      "id": "hypotension_sbp_lt_90",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "vital",
                  "field": "sbp_mmhg",
                  "compare": ">",
                  "value": 100
                }
              }
            },
            {
              "id": "qsofa_altered_mental",
              "label": "qSOFA: Alteración aguda del sensorio (GCS <15) [+1]",
              "group": "qsofa",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "any_of",
                  "rules": [
                    {
                      "op": "vital",
                      "field": "gcs_total",
                      "compare": "<",
                      "value": 15
                    },
                    {
                      "op": "finding",
                      "id": "acute_confusion",
                      "state": "present"
                    }
                  ]
                },
                "false_when": {
                  "op": "finding",
                  "id": "acute_confusion",
                  "state": "absent"
                }
              }
            },
            {
              "id": "sofa_delta_ge_2",
              "label": "Confirmación Sepsis-3: Incremento agudo SOFA >=2 puntos con foco infeccioso [+2]",
              "group": "organ_dysfunction",
              "points": 2,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "sofa_organ_panel_labs",
                  "values": [
                    "positive"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "sofa_organ_panel_labs",
                  "values": [
                    "negative"
                  ]
                }
              }
            },
            {
              "id": "lactate_gt_2_shock",
              "label": "Lactato sérico >2.0 mmol/L (hipoperfusión tisular / shock séptico si requiere vasopresor) [+1]",
              "group": "perfusion",
              "points": 1,
              "prefill_rule": {
                "true_when": {
                  "op": "test_state",
                  "id": "serum_lactate_mmol",
                  "values": [
                    "positive",
                    "2_0_to_3_9",
                    "ge_4_0"
                  ]
                },
                "false_when": {
                  "op": "test_state",
                  "id": "serum_lactate_mmol",
                  "values": [
                    "negative",
                    "lt_2_0"
                  ]
                }
              }
            }
          ],
          "evaluation_rules": [
            {
              "classification": "SEPSIS_HIGH_RISK_HOUR1",
              "label": "Sepsis / Shock Séptico Confirmado o de Muy Alto Riesgo (>=3 puntos)",
              "min_score": 3,
              "clinical_action": "Activar Paquete 1 Hora SSC 2021 de inmediato (hemocultivos, lactato, antibiótico IV amplio espectro, cristaloides y noradrenalina si PAM <65)."
            },
            {
              "classification": "SEPSIS_SUSPECTED_EVALUATE_SOFA",
              "label": "Sospecha de Sepsis / qSOFA Alerta (2 puntos)",
              "min_score": 2,
              "max_score": 2,
              "clinical_action": "Completar panel SOFA + lactato STAT y administrar antibiótico empírico precoz (<=1–3 h según certeza diagnóstica)."
            },
            {
              "classification": "LOW_QSOFA_STILL_MONITOR",
              "label": "Puntaje bajo (0–1) — NO descarta sepsis aisladamente",
              "min_score": 0,
              "max_score": 1,
              "clinical_action": "Reevaluar signos vitales (NEWS2), foco infeccioso y lactato; recordar baja sensibilidad de qSOFA."
            }
          ]
        }
      ],
      "evolution": {
        "natural_history_untreated": "Progresión fulminante en horas a shock distributivo refractario, coagulación intravascular diseminada, lesión renal aguda anúrica, SDRA, falla multiorgánica y muerte (>80% sin antibióticos ni soporte).",
        "expected_course_treated": "Con antibiótico empírico adecuado en la primera hora, control precoz del foco y soporte hemodinámico guiado por perfusión, el lactato comienza a descender en 2–6 h y los vasopresores suelen destetarse en 24–72 h.",
        "response_milestones": [
          {
            "timeframe": "1–6 horas",
            "expected_markers": "PAM >=65 mmHg, descenso del lactato >=10–20% cada 2 h, normalización del relleno capilar (<3 s) y diuresis >=0.5 mL/kg/h.",
            "action_if_no_response": "Reevaluar respuesta dinámica a fluidos, titular noradrenalina, agregar vasopresina/hidrocortisona en shock refractario y revisar necesidad urgente de drenaje quirúrgico del foco."
          },
          {
            "timeframe": "48–72 horas",
            "expected_markers": "Disponibilidad de cultivos y antibiograma, defervescencia progresiva y reducción de SOFA/procalcitonina.",
            "action_if_no_response": "Ampliar cobertura (hongos/patógenos resistentes), repetir imágenes buscando absceso no drenado o foco no infeccioso."
          }
        ],
        "stages_or_phenotypes": [
          "Sepsis sin shock (disfunción orgánica aguda sin requerimiento de vasopresores)",
          "Shock séptico (vasopresores para PAM >=65 mmHg + lactato >2 mmol/L)",
          "Sepsis neutropénica / nosocomial con riesgo BLEE/KPC/SAMR"
        ],
        "complications": [
          {
            "name": "Lesión renal aguda (AKI) séptica y sobrecarga hídrica",
            "timing": "acute",
            "severity": "severe",
            "clinical_clue": "Oliguria <0.5 mL/kg/h >6 h, ascenso de creatinina y necesidad de ajuste renal de meropenem/vancomicina."
          },
          {
            "name": "Síndrome de dificultad respiratoria aguda (SDRA) y CID",
            "timing": "acute",
            "severity": "life_threatening",
            "clinical_clue": "PaO2/FiO2 <200 con infiltrados bilaterales, trombocitopenia progresiva y prolongación de TP/KPTT."
          }
        ],
        "prognosis": "Mortalidad ~15-25% en sepsis y ~35-50% en shock séptico; la adherencia al paquete de 1 hora, el control del foco y el desescalamiento guiado reducen significativamente mortalidad y días de UCI.",
        "escalation_or_hospitalization_criteria": [
          "Todo paciente con shock séptico, lactato >=4 mmol/L, necesidad de vasopresores o falla respiratoria → ingreso directo a UCI",
          "Sepsis estable sin shock → internación en sala monitorizada o cuidados intermedios con reevaluación horaria"
        ],
        "follow_up_and_monitoring": "Reevaluación diaria de desescalamiento antimicrobiano (stewardship), balance hídrico, función renal/electrolitos y secuelas pos-UCI (síndrome post-sepsis)."
      },
      "treatment_schemes": [
        {
          "scenario_id": "sepsis_adult_emergency_icu",
          "scenario_label": "Sepsis Grave y Shock Séptico en Adultos — Esquema Empírico de 1.ª Hora (SSC 2021)",
          "care_settings": [
            "emergency",
            "ward",
            "icu"
          ],
          "patient_population": "Adultos con shock séptico o sepsis con riesgo de BGN resistentes (BLEE/Pseudomonas) y/o SAMR",
          "default_horizon_days": 7,
          "has_applicable_guidelines": true,
          "lines": [
            {
              "line_id": "sepsis_1L_meropenem_vancomycin_norepi",
              "line_kind": "1L_preferred",
              "line_rank": 1,
              "line_label": "1.ª Línea Shock Séptico / Riesgo BLEE-SAMR: Meropenem IV + Vancomicina IV + Noradrenalina IV",
              "selection_criteria": "Elección empírica de amplio espectro en shock séptico, sepsis nosocomial o alta prevalencia local de BLEE (evita la sinergia nefrotóxica vancomicina + piperacilina/tazobactam).",
              "non_pharmacological_measures": [
                "Cristaloides balanceados (Ringer lactato / Plasma-Lyte) 30 mL/kg en las primeras 3 h si hipoperfusión/hipotensión, reevaluando dinámicamente",
                "Control anatómico del foco infeccioso (drenaje, cirugía, retiro de catéter) lo antes posible (<6–12 h)",
                "Desescalar antibióticos a las 48–72 h según hemocultivos y antibiograma"
              ],
              "guideline_recommendations": [
                {
                  "guideline_id": "SSC_SEPSIS_2021",
                  "recommendation_class": "Strong Recommendation",
                  "evidence_level": "Moderate-High",
                  "section_or_note": "Antimicrobianos IV dentro de <=1 hora en shock séptico; noradrenalina como vasopresor de 1.ª línea (PAM objetivo >=65 mmHg)."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Meropenem",
                  "inn_en": "meropenem",
                  "drug_class": "Carbapenémico antipseudomónico (betalactámico hidrofílico)",
                  "rxcui": "29561",
                  "atc": [
                    "J01DH02"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "1000 mg IV en 30 min (primera dosis inmediata)",
                    "maintenance_dose": "1000 mg IV cada 8 h en infusión extendida de 3 horas (3000 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 8 horas (infusión extendida 3 h)",
                    "dosing_interval_days": 0.333,
                    "max_daily_dose_text": "6000 mg/día (dosis meníngea/ARC)",
                    "duration": {
                      "min_days": 5,
                      "max_days": 10,
                      "label": "Reevaluar a 48–72 h para desescalar; duración habitual 5–7 días tras control del foco"
                    },
                    "adjustments": {
                      "renal": "Mantener dosis plena las primeras 24–48 h; luego ajustar si ClCr 26–50 (1 g c/12 h), 10–25 (500 mg c/12 h), <10 (500 mg c/24 h).",
                      "hepatic": "Sin ajuste hepático.",
                      "elderly_frail": "Ajustar por TFG estimada; vigilar neurotoxicidad/convulsiones en ERC.",
                      "pregnancy_lactation": "Compatible cuando está clínicamente indicado."
                    },
                    "administration_notes": "La infusión extendida (3 h) tras el bolo inicial optimiza el tiempo %fT>MIC en shock séptico (SSC 2021).",
                    "tdm_target": "100% fT > MIC",
                    "monitoring_parameters": [
                      "Creatinina/TFG diaria",
                      "Cultivos a 48 h para desescalar",
                      "Descartar valproato basal en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "meropenem",
                    "medication_order_template": {
                      "daily_dose_mg": 3000.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "sepsis_septic_shock_broad_spectrum_empiric",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.12
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: dispara guardrail crítico GR_CARBAPENEM_VALPROATE si el paciente recibe ácido valproico."
                  }
                },
                {
                  "drug_name_es": "Vancomicina",
                  "inn_en": "vancomycin",
                  "drug_class": "Glucopéptido anti-SAMR",
                  "rxcui": "11124",
                  "atc": [
                    "J01XA01"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": "25–30 mg/kg IV (máx 3000 mg) en infusión >=2 h",
                    "maintenance_dose": "15–20 mg/kg IV cada 8–12 h guiado por AUC/MIC 400–600",
                    "route": "iv",
                    "frequency_label": "Cada 12 horas (ajustar por AUC/TFG)",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 2,
                      "max_days": 7,
                      "label": "Suspender a 48 h si hisopado nasal/hemocultivos negativos para SAMR"
                    },
                    "adjustments": {
                      "renal": "Ajuste obligatorio por TFG y monitoreo AUC/valle; considerar linezolid si AKI severa.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Alto riesgo de nefrotoxicidad; monitorización AUC estricta.",
                      "pregnancy_lactation": "Aceptable si indicación vital por SAMR."
                    },
                    "tdm_target": "AUC24/MIC 400–600 mg·h/L",
                    "monitoring_parameters": [
                      "Creatinina diaria",
                      "Niveles séricos / AUC bayesiano"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 2000.0,
                      "dose_mg_per_kg_day": 30.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "sepsis_empiric_mrsa_coverage",
                      "indication_criticality": 92,
                      "relapse_daily_hazard": 0.05
                    },
                    "interaction_watch_notes": "Protegida automáticamente por Matriz Tier-2 ATC (J01XA01 -> GLYCOPEPTIDE_NEPHROTOXIC)."
                  }
                },
                {
                  "drug_name_es": "Noradrenalina (Norepinefrina)",
                  "inn_en": "norepinephrine",
                  "drug_class": "Vasopresor catecolaminérgico (alfa-1 predominante)",
                  "rxcui": "7512",
                  "atc": [
                    "C01CA03"
                  ],
                  "role_in_regimen": "adjunctive",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "0.05–0.5 mcg/kg/min en infusión IV continua titulada a PAM >=65 mmHg",
                    "route": "iv",
                    "frequency_label": "Infusión IV continua titulada",
                    "dosing_interval_days": 1.0,
                    "duration": {
                      "min_days": 1,
                      "max_days": 7,
                      "label": "Hasta resolución de vasoplejía y sostén autónomo de PAM >=65 mmHg"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar isquemia periférica y taquiarritmias.",
                      "pregnancy_lactation": "Uso en shock materno para preservar perfusión uteroplacentaria."
                    },
                    "tdm_target": "PAM >=65 mmHg + aclaramiento de lactato",
                    "monitoring_parameters": [
                      "Presión arterial invasiva",
                      "ECG continuo",
                      "Perfusión distal / sitio de vía venosa"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": null,
                      "route": "iv",
                      "infusion_mode": "continuous",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "septic_shock_first_line_vasopressor",
                      "indication_criticality": 100,
                      "relapse_daily_hazard": 0.2
                    }
                  }
                }
              ]
            },
            {
              "line_id": "sepsis_1L_alt_piptazo_linezolid_aki",
              "line_kind": "1L_alternative",
              "line_rank": 2,
              "line_label": "1.ª Línea Alternativa (AKI Severa / Neumonía SAMR / Alergia): Piperacilina/Tazobactam + Linezolid IV",
              "selection_criteria": "Linezolid reemplaza a vancomicina cuando hay lesión renal aguda severa (evitando nefrotoxicidad de vancomicina + pip/tazo) o neumonía necrotizante por SAMR.",
              "guideline_recommendations": [
                {
                  "guideline_id": "SSC_SEPSIS_2021",
                  "recommendation_class": "Strong Recommendation",
                  "evidence_level": "Moderate",
                  "section_or_note": "Cobertura empírica anti-SAMR adaptada a riesgo renal y foco (pulmón)."
                }
              ],
              "regimen_drugs": [
                {
                  "drug_name_es": "Linezolid",
                  "inn_en": "linezolid",
                  "drug_class": "Oxazolidinona anti-SAMR (inhibidor MAO reversible)",
                  "rxcui": "190376",
                  "atc": [
                    "J01XX08"
                  ],
                  "role_in_regimen": "combination_partner",
                  "posology": {
                    "loading_dose": null,
                    "maintenance_dose": "600 mg IV cada 12 h (1200 mg/día)",
                    "route": "iv",
                    "frequency_label": "Cada 12 horas",
                    "dosing_interval_days": 0.5,
                    "duration": {
                      "min_days": 5,
                      "max_days": 14,
                      "label": "5–10 días (vigilar plaquetas si >14 días)"
                    },
                    "adjustments": {
                      "renal": "Sin ajuste renal (gran ventaja en AKI séptica).",
                      "hepatic": "Sin ajuste en insuficiencia leve-moderada.",
                      "elderly_frail": "Vigilar trombocitopenia y síndrome serotoninérgico.",
                      "pregnancy_lactation": "Usar solo si no hay alternativa más segura."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Hemograma/plaquetas semanales",
                      "Revisión estricta de ISRS/IRSN/fentanilo en Concomitant Pascal"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "linked_verified",
                    "pascal_rx_drug_id": "linezolid",
                    "medication_order_template": {
                      "daily_dose_mg": 1200.0,
                      "route": "iv",
                      "infusion_mode": "bolus",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": false,
                      "indication": "sepsis_mrsa_nephrosparing_coverage",
                      "indication_criticality": 92,
                      "relapse_daily_hazard": 0.04
                    },
                    "interaction_watch_notes": "Enlazado 1:1 con PASCAL-Rx v2.1: dispara guardrail crítico GR_LINEZOLID_SSRI con antidepresivos serotoninérgicos."
                  }
                },
                {
                  "drug_name_es": "Piperacilina / Tazobactam",
                  "inn_en": "piperacillin_tazobactam",
                  "drug_class": "Penicilina antipseudomónica + inhibidor de betalactamasas",
                  "rxcui": "8339",
                  "atc": [
                    "J01CR05"
                  ],
                  "role_in_regimen": "primary",
                  "posology": {
                    "loading_dose": "4.5 g IV en 30 min",
                    "maintenance_dose": "4.5 g IV cada 6–8 h en infusión extendida de 4 horas",
                    "route": "iv",
                    "frequency_label": "Cada 6–8 horas (infusión extendida)",
                    "dosing_interval_days": 0.25,
                    "duration": {
                      "min_days": 5,
                      "max_days": 10,
                      "label": "5–7 días tras control de foco y desescalamiento"
                    },
                    "adjustments": {
                      "renal": "Ajustar si ClCr <40 mL/min tras las primeras 24 h.",
                      "hepatic": "Sin ajuste.",
                      "elderly_frail": "Vigilar aporte de sodio y neurotoxicidad.",
                      "pregnancy_lactation": "Compatible."
                    },
                    "tdm_target": null,
                    "monitoring_parameters": [
                      "Creatinina diaria",
                      "Electrolitos",
                      "Cultivos"
                    ]
                  },
                  "pascal_concomitant_link": {
                    "link_status": "pending_rx_monograph",
                    "pascal_rx_drug_id": null,
                    "medication_order_template": {
                      "daily_dose_mg": 18000.0,
                      "route": "iv",
                      "infusion_mode": "extended",
                      "therapy_status": "new_start",
                      "days_on_therapy": 1,
                      "loading_dose_given": true,
                      "indication": "sepsis_broad_spectrum_gram_negative_anaerobic",
                      "indication_criticality": 98,
                      "relapse_daily_hazard": 0.1
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "drug_disease_guardrails": [
        {
          "id": "DXGR_SEPSIS_CARBAPENEM_VALPROATE",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "valproate"
          ],
          "trigger_atc_prefixes": [
            "N03AG01"
          ],
          "requires_proposed_drug_ids": [
            "meropenem"
          ],
          "trigger_rx_tags": [
            "VALPROATE"
          ],
          "message": "Contraindicación crítica: Meropenem desploma los niveles séricos de ácido valproico en 60–90% en <48 h (riesgo de estatus epiléptico). Elegir piperacilina/tazobactam o cefepima o sustituir antiepiléptico.",
          "guideline_ref": "SSC_SEPSIS_2021"
        },
        {
          "id": "DXGR_SEPSIS_LINEZOLID_SEROTONERGIC",
          "severity": "CONTRAINDICATED",
          "trigger_drug_ids": [
            "paroxetine",
            "venlafaxine",
            "fentanyl"
          ],
          "trigger_atc_prefixes": [
            "N06AB",
            "N06AX16",
            "N06AX21"
          ],
          "requires_proposed_drug_ids": [
            "linezolid"
          ],
          "trigger_rx_tags": [
            "SSRI_OR_SNRI"
          ],
          "message": "Linezolid (IMAO reversible) + ISRS/IRSN/fentanilo: riesgo grave de síndrome serotoninérgico (hipertermia, clonus, agitación) que puede confundirse con empeoramiento séptico.",
          "guideline_ref": "SSC_SEPSIS_2021"
        },
        {
          "id": "DXGR_SEPSIS_NSAID_AKI",
          "severity": "AVOID",
          "trigger_drug_ids": [
            "ibuprofen"
          ],
          "trigger_atc_prefixes": [
            "M01A"
          ],
          "trigger_rx_tags": [
            "NSAID"
          ],
          "message": "Evitar AINEs en sepsis y shock séptico: provocan vasoconstricción de arteriola aferente renal y precipitan AKI grave; preferir paracetamol para antipiresis si se requiere.",
          "guideline_ref": "SSC_SEPSIS_2021"
        }
      ],
      "provenance": [
        {
          "type": "GUIDELINE",
          "id": "SSC_SEPSIS_2021"
        },
        {
          "type": "GUIDELINE",
          "id": "SEPSIS_3_2016"
        },
        {
          "type": "PMID",
          "id": "29404563",
          "note": "Fernando et al. Ann Intern Med 2018 (Metaanálisis precisión qSOFA)"
        },
        {
          "type": "ICD11",
          "id": "1G40"
        }
      ],
      "editorial_governance": {
        "status": "seed_verified_pending_institutional_signoff",
        "ai_assisted_draft": true,
        "clinical_payload_sha256": "7c4e865ca8a80168",
        "last_verified_at": "2026-12-15",
        "next_review_due": "2027-12-15",
        "reviewers": [
          {
            "role": "clinical_knowledge_engineer",
            "status": "verified",
            "date": "2026-12-15"
          }
        ]
      }
    }
  },
  "syndromes": {
    "acute_dyspnea_adult": {
      "syndrome_id": "acute_dyspnea_adult",
      "name_es": "Disnea Aguda en Adultos (Guardia / Sala / UCI)",
      "description_es": "Panel sindrómico multi-hipótesis para evaluar simultáneamente la incertidumbre diagnóstica entre NAC, IC-FEr aguda y API (en inmunocomprometidos), distinguiendo coexistencia real y calculando el próximo estudio de mayor ENBS conjunto.",
      "care_settings": [
        "emergency",
        "ward",
        "icu"
      ],
      "candidate_disease_ids": [
        "community_acquired_pneumonia",
        "heart_failure_reduced_ef",
        "invasive_pulmonary_aspergillosis"
      ],
      "cant_miss_disease_ids": [
        "invasive_pulmonary_aspergillosis"
      ],
      "other_causes_prior_weight": 0.25,
      "mutually_exclusive_clusters": [],
      "coexistence_pairs": [
        {
          "diseases": [
            "community_acquired_pneumonia",
            "heart_failure_reduced_ef"
          ],
          "clinical_note_es": "Coexistencia frecuente en adultos mayores: una NAC puede descompensar una IC-FEr subyacente; evaluar ambos diagnósticos en paralelo sin forzar exclusión mutua."
        }
      ],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_hypoxemia",
          "label_es": "Hipoxemia aguda (SpO2 <90-92%)",
          "kind": "finding",
          "disease_targets": {
            "community_acquired_pneumonia": "hypoxemia_spo2_lt_92",
            "heart_failure_reduced_ef": "acute_hypoxemia_spo2_lt_90",
            "invasive_pulmonary_aspergillosis": "progressive_hypoxemia"
          }
        },
        {
          "concept_id": "concept_lung_ultrasound",
          "label_es": "Ecografía pulmonar bedside (consolidación vs líneas B bilaterales)",
          "kind": "test",
          "disease_targets": {
            "community_acquired_pneumonia": "lung_ultrasound_consolidation",
            "heart_failure_reduced_ef": "lung_ultrasound_b_lines"
          }
        },
        {
          "concept_id": "concept_nt_probnp",
          "label_es": "NT-proBNP sérico",
          "kind": "test",
          "disease_targets": {
            "heart_failure_reduced_ef": "nt_probnp"
          }
        },
        {
          "concept_id": "concept_chest_xray",
          "label_es": "Radiografía de tórax PA/perfil",
          "kind": "test",
          "disease_targets": {
            "community_acquired_pneumonia": "chest_xray_pa_lat"
          }
        }
      ]
    },
    "fever_pulmonary_infiltrate_hospital": {
      "syndrome_id": "fever_pulmonary_infiltrate_hospital",
      "name_es": "Fiebre con Infiltrado Pulmonar en Paciente Hospitalizado / Inmunocomprometido",
      "description_es": "Evalúa conjuntamente NAC bacteriana vs. Aspergilosis Pulmonar Invasiva según estado inmunitario del huésped, priorizando estudios con máximo ENBS diferencial.",
      "care_settings": [
        "ward",
        "icu"
      ],
      "candidate_disease_ids": [
        "community_acquired_pneumonia",
        "invasive_pulmonary_aspergillosis"
      ],
      "cant_miss_disease_ids": [
        "invasive_pulmonary_aspergillosis"
      ],
      "other_causes_prior_weight": 0.2,
      "mutually_exclusive_clusters": [],
      "coexistence_pairs": [
        {
          "diseases": [
            "community_acquired_pneumonia",
            "invasive_pulmonary_aspergillosis"
          ],
          "clinical_note_es": "Posible sobreinfección fúngica (IAPA/CAPA) sobre neumonía viral o bacteriana previa en UCI."
        }
      ],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_fever",
          "label_es": "Fiebre >38 °C (o persistente refractaria a antibióticos)",
          "kind": "finding",
          "disease_targets": {
            "community_acquired_pneumonia": "fever_gt_38",
            "invasive_pulmonary_aspergillosis": "fever_refractory_antibiotics"
          }
        },
        {
          "concept_id": "concept_hypoxemia",
          "label_es": "Hipoxemia progresiva (SpO2 <92%)",
          "kind": "finding",
          "disease_targets": {
            "community_acquired_pneumonia": "hypoxemia_spo2_lt_92",
            "invasive_pulmonary_aspergillosis": "progressive_hypoxemia"
          }
        },
        {
          "concept_id": "concept_hrct_chest",
          "label_es": "TC de tórax de alta resolución",
          "kind": "test",
          "disease_targets": {
            "invasive_pulmonary_aspergillosis": "hrct_chest"
          }
        },
        {
          "concept_id": "concept_bal_gm",
          "label_es": "Galactomanano en LBA",
          "kind": "test",
          "disease_targets": {
            "invasive_pulmonary_aspergillosis": "bal_galactomannan"
          }
        }
      ]
    },
    "acute_focal_neurologic_deficit": {
      "syndrome_id": "acute_focal_neurologic_deficit",
      "name_es": "Código ACV: Déficit Neurológico Focal Agudo (Isquemia vs Hemorragia)",
      "description_es": "Panel sindrómico mutuamente excluyente para déficit focal agudo: evalúa ACV isquémico vs Hemorragia Intracerebral (HIC) mediante TC craneal STAT <=20 min y glucemia minuto 0.",
      "care_settings": [
        "emergency",
        "ward",
        "icu"
      ],
      "candidate_disease_ids": [
        "acute_ischemic_stroke",
        "intracerebral_hemorrhage"
      ],
      "cant_miss_disease_ids": [
        "acute_ischemic_stroke",
        "intracerebral_hemorrhage"
      ],
      "other_causes_prior_weight": 0.2,
      "mutually_exclusive_clusters": [
        [
          "acute_ischemic_stroke",
          "intracerebral_hemorrhage"
        ]
      ],
      "coexistence_pairs": [],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_focal_neuro_weakness",
          "label_es": "Hemiparesia súbita unilateral (FAST/Cincinnati)",
          "kind": "finding",
          "disease_targets": {
            "acute_ischemic_stroke": "sudden_unilateral_arm_leg_weakness",
            "intracerebral_hemorrhage": "sudden_unilateral_arm_leg_weakness"
          }
        },
        {
          "concept_id": "concept_facial_droop",
          "label_es": "Asimetría facial central aguda",
          "kind": "finding",
          "disease_targets": {
            "acute_ischemic_stroke": "acute_facial_droop",
            "intracerebral_hemorrhage": "acute_facial_droop"
          }
        },
        {
          "concept_id": "concept_speech_deficit",
          "label_es": "Afasia o disartria aguda",
          "kind": "finding",
          "disease_targets": {
            "acute_ischemic_stroke": "acute_aphasia_or_dysarthria",
            "intracerebral_hemorrhage": "acute_aphasia_or_dysarthria"
          }
        }
      ]
    },
    "acute_heart_failure_phenotype": {
      "syndrome_id": "acute_heart_failure_phenotype",
      "name_es": "Fenotipado de Insuficiencia Cardíaca (IC-FEr <=40% vs IC-FEp >=50%)",
      "description_es": "Panel mutuamente excluyente por fracción de eyección ventricular izquierda: integra congestión y NT-proBNP compartidos y separa ambos fenotipos mediante ecocardiograma transtorácico.",
      "care_settings": [
        "outpatient",
        "emergency",
        "ward",
        "icu"
      ],
      "candidate_disease_ids": [
        "heart_failure_reduced_ef",
        "heart_failure_preserved_ef"
      ],
      "cant_miss_disease_ids": [
        "heart_failure_reduced_ef",
        "heart_failure_preserved_ef"
      ],
      "other_causes_prior_weight": 0.2,
      "mutually_exclusive_clusters": [
        [
          "heart_failure_reduced_ef",
          "heart_failure_preserved_ef"
        ]
      ],
      "coexistence_pairs": [],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_orthopnea",
          "label_es": "Ortopnea",
          "kind": "finding",
          "disease_targets": {
            "heart_failure_reduced_ef": "orthopnea",
            "heart_failure_preserved_ef": "orthopnea"
          }
        },
        {
          "concept_id": "concept_elevated_jvp",
          "label_es": "Ingurgitación yugular / reflujo hepatoyugular",
          "kind": "finding",
          "disease_targets": {
            "heart_failure_reduced_ef": "elevated_jvp_hepatojugular",
            "heart_failure_preserved_ef": "elevated_jvp_hepatojugular"
          }
        },
        {
          "concept_id": "nt_probnp",
          "label_es": "NT-proBNP sérico",
          "kind": "test",
          "disease_targets": {
            "heart_failure_reduced_ef": "nt_probnp",
            "heart_failure_preserved_ef": "nt_probnp"
          }
        }
      ]
    },
    "depressive_mood_spectrum": {
      "syndrome_id": "depressive_mood_spectrum",
      "name_es": "Espectro Afectivo Depresivo (TDM Unipolar vs Trastorno Bipolar)",
      "description_es": "Panel mutuamente excluyente: ante ánimo deprimido e ideación suicida exige investigar historia de manía/hipomanía (MDQ + entrevista DSM-5-TR) antes de indicar antidepresivos en monoterapia.",
      "care_settings": [
        "outpatient",
        "emergency",
        "ward"
      ],
      "candidate_disease_ids": [
        "major_depressive_disorder",
        "bipolar_disorder"
      ],
      "cant_miss_disease_ids": [
        "bipolar_disorder",
        "major_depressive_disorder"
      ],
      "other_causes_prior_weight": 0.25,
      "mutually_exclusive_clusters": [
        [
          "major_depressive_disorder",
          "bipolar_disorder"
        ]
      ],
      "coexistence_pairs": [],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_depressed_mood",
          "label_es": "Ánimo deprimido persistente (>=2 semanas)",
          "kind": "finding",
          "disease_targets": {
            "major_depressive_disorder": "depressed_mood_2w",
            "bipolar_disorder": "depressed_mood_2w"
          }
        },
        {
          "concept_id": "concept_suicidal_ideation",
          "label_es": "Ideación suicida o plan estructurado",
          "kind": "finding",
          "disease_targets": {
            "major_depressive_disorder": "suicidal_ideation_or_plan",
            "bipolar_disorder": "suicidal_ideation_or_plan"
          }
        }
      ]
    },
    "acute_copd_cardiopulmonary_overlap": {
      "syndrome_id": "acute_copd_cardiopulmonary_overlap",
      "name_es": "Disnea Cardiopulmonar Mixta (EAEPOC + NAC + IC-FEp/IC-FEr + TEP)",
      "description_es": "Evalúa exacerbación de EPOC junto con sus grandes imitadores y condiciones frecuentemente coexistentes (neumonía, insuficiencia cardíaca y tromboembolismo pulmonar).",
      "care_settings": [
        "emergency",
        "ward",
        "icu"
      ],
      "candidate_disease_ids": [
        "copd_acute_exacerbation",
        "community_acquired_pneumonia",
        "heart_failure_preserved_ef",
        "heart_failure_reduced_ef",
        "pulmonary_embolism"
      ],
      "cant_miss_disease_ids": [
        "pulmonary_embolism",
        "copd_acute_exacerbation"
      ],
      "other_causes_prior_weight": 0.2,
      "mutually_exclusive_clusters": [
        [
          "heart_failure_reduced_ef",
          "heart_failure_preserved_ef"
        ]
      ],
      "coexistence_pairs": [
        {
          "diseases": [
            "copd_acute_exacerbation",
            "community_acquired_pneumonia"
          ],
          "clinical_note_es": "Frecuente coexistencia: una neumonía puede desencadenar EAEPOC grave y cambia el esquema antimicrobiano (cobertura neumónica completa)."
        },
        {
          "diseases": [
            "copd_acute_exacerbation",
            "heart_failure_preserved_ef"
          ],
          "clinical_note_es": "Coexistencia cardiopulmonar muy frecuente en adultos mayores: tratar broncoespasmo/VNI sin descuidar congestión y vigilar corticoides + retención hidrosalina."
        }
      ],
      "shared_concept_mappings": [
        {
          "concept_id": "concept_hypoxemia",
          "label_es": "Hipoxemia aguda (SpO2 <90–92%)",
          "kind": "finding",
          "disease_targets": {
            "copd_acute_exacerbation": "hypoxemia_spo2_lt_92",
            "community_acquired_pneumonia": "hypoxemia_spo2_lt_92",
            "heart_failure_preserved_ef": "acute_hypoxemia_spo2_lt_90",
            "heart_failure_reduced_ef": "acute_hypoxemia_spo2_lt_90",
            "pulmonary_embolism": "hypoxemia_spo2_lt_92"
          }
        }
      ]
    }
  },
  "explorer_concepts": {
    "concepts_version": "2.4.0-canonical",
    "last_updated": "2026-12-15",
    "description_es": "Vocabulario clínico semiológico canónico v2.2 para PASCAL-Dx: motivos de consulta, curso temporal ALICIA basado en taxonomy.temporal_pattern (escalable a N enfermedades), conceptos vitales canónicos HPO/SNOMED/LOINC con auto-binding anti-colisión, grafo DAG implies/mutually_exclusive, sinónimos coloquiales y paquetes de modalidad.",
    "chief_complaints": [
      {
        "complaint_id": "cc_dyspnea_respiratory",
        "label_es": "Disnea / falta de aire / hipoxemia",
        "subtitle_es": "Evalúa causas respiratorias, tromboembólicas y cardiológicas agudas, detectando coexistencia.",
        "focus_disease_ids": [
          "community_acquired_pneumonia",
          "copd_acute_exacerbation",
          "heart_failure_reduced_ef",
          "heart_failure_preserved_ef",
          "pulmonary_embolism",
          "acute_coronary_syndrome",
          "invasive_pulmonary_aspergillosis"
        ],
        "focus_domains": [
          "respiratorio",
          "cardiovascular",
          "infeccioso",
          "imagenes",
          "laboratorio_y_biomarcadores"
        ]
      },
      {
        "complaint_id": "cc_chest_pain",
        "label_es": "Dolor torácico agudo / opresión precordial / puntada",
        "subtitle_es": "Prioriza causas de máxima morbimortalidad (SCA/IAM, TEP, neumonía), ECG <=10 min y biomarcadores 0h/1h o Dímero-D ajustado.",
        "focus_disease_ids": [
          "acute_coronary_syndrome",
          "pulmonary_embolism",
          "community_acquired_pneumonia",
          "invasive_pulmonary_aspergillosis"
        ],
        "focus_domains": [
          "cardiovascular",
          "respiratorio",
          "imagenes",
          "laboratorio_y_biomarcadores"
        ]
      },
      {
        "complaint_id": "cc_fever_infection",
        "label_es": "Fiebre / sospecha de infección / sepsis / meningitis",
        "subtitle_es": "Prioriza signos de disfunción orgánica (sepsis), meningismo, foco respiratorio y estado inmunitario.",
        "focus_disease_ids": [
          "sepsis_septic_shock",
          "acute_bacterial_meningitis",
          "community_acquired_pneumonia",
          "invasive_pulmonary_aspergillosis"
        ],
        "focus_domains": [
          "infeccioso",
          "neurologico",
          "respiratorio",
          "imagenes",
          "laboratorio_y_biomarcadores"
        ]
      },
      {
        "complaint_id": "cc_edema_congestion",
        "label_es": "Edema / aumento de peso / ortopnea",
        "subtitle_es": "Focaliza congestión sistémica/pulmonar, signos hemodinámicos y péptidos natriuréticos.",
        "focus_disease_ids": [
          "heart_failure_reduced_ef",
          "heart_failure_preserved_ef"
        ],
        "focus_domains": [
          "cardiovascular",
          "respiratorio",
          "laboratorio_y_biomarcadores",
          "imagenes"
        ]
      },
      {
        "complaint_id": "cc_seizure_altered_mental",
        "label_es": "Convulsión / alteración aguda del sensorio / acidosis",
        "subtitle_es": "Prioriza carril STAT neurológico (glucemia minuto 0), estatus epiléptico, meningitis bacteriana, sepsis y CAD.",
        "focus_disease_ids": [
          "convulsive_status_epilepticus",
          "acute_ischemic_stroke",
          "intracerebral_hemorrhage",
          "acute_bacterial_meningitis",
          "sepsis_septic_shock",
          "diabetic_ketoacidosis",
          "community_acquired_pneumonia"
        ],
        "focus_domains": [
          "neurologico",
          "infeccioso",
          "endocrino_metabolico",
          "respiratorio",
          "escalas_y_neurofisiologia",
          "imagenes"
        ]
      },
      {
        "complaint_id": "cc_headache_focal_neuro",
        "label_es": "Déficit neurológico focal agudo / Código ACV / cefalea súbita",
        "subtitle_es": "Prioriza Código ACV (glucemia minuto 0 + TC craneal <=20 min), diferenciación isquemia vs hemorragia intracerebral y exclusión de meningitis.",
        "focus_disease_ids": [
          "acute_ischemic_stroke",
          "intracerebral_hemorrhage",
          "acute_bacterial_meningitis",
          "convulsive_status_epilepticus"
        ],
        "focus_domains": [
          "neurologico",
          "infeccioso",
          "imagenes",
          "laboratorio_y_biomarcadores"
        ]
      },
      {
        "complaint_id": "cc_mood_suicidal",
        "label_es": "Ánimo deprimido / anhedonia / riesgo suicida",
        "subtitle_es": "Prioriza anamnesis afectiva, tamizaje de riesgo suicida y diferenciación obligatoria entre depresión unipolar y trastorno bipolar.",
        "focus_disease_ids": [
          "major_depressive_disorder",
          "bipolar_disorder"
        ],
        "focus_domains": [
          "psiquiatrico",
          "escalas_y_neurofisiologia"
        ]
      },
      {
        "complaint_id": "cc_open_pool",
        "label_es": "Exploración abierta (todo el pool)",
        "subtitle_es": "Sin filtro de motivo de consulta: recorre toda la semiología del entorno asistencial.",
        "focus_disease_ids": [],
        "focus_domains": []
      }
    ],
    "onset_tempo_strata": [
      {
        "tempo_id": "hyperacute_min",
        "label_es": "Hiperagudo (minutos)",
        "hint_es": "Instalación súbita en segundos o minutos (convulsión, edema agudo súbito, evento vascular).",
        "temporal_pattern_sslr": {
          "hyperacute": {
            "low": 2.4,
            "high": 4.2
          },
          "acute": {
            "low": 0.45,
            "high": 0.8
          },
          "subacute": {
            "low": 0.15,
            "high": 0.4
          },
          "chronic": {
            "low": 0.1,
            "high": 0.3
          },
          "relapsing_remitting": {
            "low": 0.05,
            "high": 0.2
          },
          "acute_on_chronic": {
            "low": 0.85,
            "high": 1.35
          }
        }
      },
      {
        "tempo_id": "acute_hours_days",
        "label_es": "Agudo (horas a <7 días)",
        "hint_es": "Evolución en horas a pocos días (infección respiratoria aguda, descompensación aguda).",
        "temporal_pattern_sslr": {
          "hyperacute": {
            "low": 0.45,
            "high": 0.85
          },
          "acute": {
            "low": 1.4,
            "high": 2.1
          },
          "subacute": {
            "low": 0.9,
            "high": 1.4
          },
          "chronic": {
            "low": 0.35,
            "high": 0.7
          },
          "relapsing_remitting": {
            "low": 0.15,
            "high": 0.4
          },
          "acute_on_chronic": {
            "low": 0.9,
            "high": 1.3
          }
        }
      },
      {
        "tempo_id": "subacute_weeks",
        "label_es": "Subagudo (1–8 semanas)",
        "hint_es": "Progresión en semanas (micosis invasiva, episodio depresivo >=2 sem, congestión progresiva).",
        "temporal_pattern_sslr": {
          "hyperacute": {
            "low": 0.1,
            "high": 0.3
          },
          "acute": {
            "low": 0.45,
            "high": 0.8
          },
          "subacute": {
            "low": 1.6,
            "high": 2.6
          },
          "chronic": {
            "low": 1.15,
            "high": 1.8
          },
          "relapsing_remitting": {
            "low": 1.5,
            "high": 2.4
          },
          "acute_on_chronic": {
            "low": 1.15,
            "high": 1.75
          }
        }
      },
      {
        "tempo_id": "chronic_months",
        "label_es": "Crónico (>2–3 meses)",
        "hint_es": "Síntomas persistentes de meses (insuficiencia cardíaca crónica, trastorno depresivo persistente).",
        "temporal_pattern_sslr": {
          "hyperacute": {
            "low": 0.08,
            "high": 0.25
          },
          "acute": {
            "low": 0.15,
            "high": 0.35
          },
          "subacute": {
            "low": 0.55,
            "high": 1.05
          },
          "chronic": {
            "low": 1.6,
            "high": 2.6
          },
          "relapsing_remitting": {
            "low": 1.7,
            "high": 3.0
          },
          "acute_on_chronic": {
            "low": 1.45,
            "high": 2.3
          }
        }
      },
      {
        "tempo_id": "acute_on_chronic",
        "label_es": "Crónico reagudizado",
        "hint_es": "Empeoramiento agudo sobre enfermedad basal crónica (IC descompensada, epilepsia con crisis).",
        "temporal_pattern_sslr": {
          "hyperacute": {
            "low": 0.85,
            "high": 1.3
          },
          "acute": {
            "low": 0.9,
            "high": 1.35
          },
          "subacute": {
            "low": 0.9,
            "high": 1.4
          },
          "chronic": {
            "low": 1.3,
            "high": 2.1
          },
          "relapsing_remitting": {
            "low": 1.15,
            "high": 1.9
          },
          "acute_on_chronic": {
            "low": 1.75,
            "high": 2.9
          }
        }
      }
    ],
    "shared_concepts": [
      {
        "concept_id": "concept_hypoxemia",
        "label_es": "Hipoxemia aguda o progresiva (SpO2 <90–92% o S/F <438)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "respiratory",
        "exam_technique": "vital_measurement",
        "domain": "respiratorio",
        "is_red_flag": true,
        "hpo_id": "HP:0012418",
        "snomed_ct": "389087006",
        "loinc_code": "59408-5",
        "matches_native_finding_ids": [
          "hypoxemia_spo2_lt_92",
          "acute_hypoxemia_spo2_lt_90",
          "progressive_hypoxemia"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:hypoxemia_spo2_lt_92",
          "heart_failure_reduced_ef:acute_hypoxemia_spo2_lt_90",
          "invasive_pulmonary_aspergillosis:progressive_hypoxemia"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "hypoxemia_spo2_lt_92",
          "heart_failure_reduced_ef": "acute_hypoxemia_spo2_lt_90",
          "invasive_pulmonary_aspergillosis": "progressive_hypoxemia"
        },
        "target_propagation": {
          "community_acquired_pneumonia": "bidirectional",
          "heart_failure_reduced_ef": "bidirectional",
          "invasive_pulmonary_aspergillosis": "bidirectional"
        }
      },
      {
        "concept_id": "concept_fever",
        "label_es": "Fiebre (>=38.0 °C)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "abcde_general",
        "exam_technique": "vital_measurement",
        "domain": "infeccioso",
        "is_red_flag": false,
        "hpo_id": "HP:0001945",
        "snomed_ct": "386661006",
        "loinc_code": "8310-5",
        "matches_native_finding_ids": [
          "fever_gt_38",
          "fever"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:fever_gt_38"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "fever_gt_38"
        },
        "target_propagation": {}
      },
      {
        "concept_id": "concept_hypothermia",
        "label_es": "Hipotermia (<36.0 °C)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "abcde_general",
        "exam_technique": "vital_measurement",
        "domain": "infeccioso",
        "is_red_flag": true,
        "hpo_id": "HP:0002045",
        "snomed_ct": "386689009",
        "loinc_code": "8310-5",
        "matches_native_finding_ids": [
          "hypothermia_lt_36",
          "hypothermia"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:hypothermia_lt_36"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "hypothermia_lt_36"
        },
        "target_propagation": {}
      },
      {
        "concept_id": "concept_tachypnea",
        "label_es": "Taquipnea severa (FR >=30 rpm)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "respiratory",
        "exam_technique": "vital_measurement",
        "domain": "respiratorio",
        "is_red_flag": true,
        "hpo_id": "HP:0002789",
        "snomed_ct": "271823003",
        "loinc_code": "9279-1",
        "matches_native_finding_ids": [
          "tachypnea_ge_30",
          "tachypnea"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:tachypnea_ge_30"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "tachypnea_ge_30"
        },
        "target_propagation": {}
      },
      {
        "concept_id": "concept_hypotension",
        "label_es": "Hipotensión arterial (PAS <90 mmHg, PAD <=60 o PAM <65)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "cardiovascular",
        "exam_technique": "vital_measurement",
        "domain": "cardiovascular",
        "is_red_flag": true,
        "hpo_id": "HP:0002615",
        "snomed_ct": "45007003",
        "loinc_code": "8480-6",
        "matches_native_finding_ids": [
          "hypotension_sbp_lt_90",
          "hypotension"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:hypotension_sbp_lt_90"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "hypotension_sbp_lt_90"
        },
        "target_propagation": {}
      },
      {
        "concept_id": "concept_acute_confusion",
        "label_es": "Confusión aguda / alteración nueva del sensorio (GCS <15)",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "neurological",
        "exam_technique": "neuro_focal",
        "domain": "neurologico",
        "is_red_flag": true,
        "hpo_id": "HP:0001289",
        "snomed_ct": "40917007",
        "loinc_code": "9269-2",
        "matches_native_finding_ids": [
          "acute_confusion"
        ],
        "replaces_native_keys": [
          "community_acquired_pneumonia:acute_confusion"
        ],
        "disease_targets": {
          "community_acquired_pneumonia": "acute_confusion"
        },
        "target_propagation": {}
      },
      {
        "concept_id": "concept_fever_refractory",
        "label_es": "Fiebre persistente >72–96 h refractaria a antibióticos de amplio espectro",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "abcde_general",
        "exam_technique": "vital_measurement",
        "domain": "infeccioso",
        "is_red_flag": true,
        "hpo_id": "HP:0001945",
        "snomed_ct": "386661006",
        "matches_native_finding_ids": [
          "fever_refractory_antibiotics"
        ],
        "replaces_native_keys": [
          "invasive_pulmonary_aspergillosis:fever_refractory_antibiotics"
        ],
        "disease_targets": {
          "invasive_pulmonary_aspergillosis": "fever_refractory_antibiotics"
        },
        "target_propagation": {
          "invasive_pulmonary_aspergillosis": "bidirectional"
        }
      },
      {
        "concept_id": "concept_tachycardia",
        "label_es": "Taquicardia sinusal sostenida (FC >100 lpm)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "cardiovascular",
        "exam_technique": "vital_measurement",
        "domain": "cardiovascular",
        "is_red_flag": false,
        "hpo_id": "HP:0001649",
        "snomed_ct": "3424008",
        "loinc_code": "8867-4",
        "matches_native_finding_ids": [
          "tachycardia_gt_100",
          "tachycardia"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_hyperglycemia_ge_200",
        "label_es": "Hiperglucemia capilar o venosa (>=200 mg/dL)",
        "kind": "finding",
        "semiology_layer": "objective_vitals",
        "exam_system": "abcde_general",
        "exam_technique": "vital_measurement",
        "domain": "endocrino_metabolico",
        "is_red_flag": true,
        "hpo_id": "HP:0003074",
        "snomed_ct": "80394007",
        "loinc_code": "2339-0",
        "matches_native_finding_ids": [
          "hyperglycemia_ge_200"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_pleuritic_chest_pain",
        "label_es": "Dolor torácico pleurítico agudo (puntada de costado)",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "respiratorio",
        "is_red_flag": false,
        "hpo_id": "HP:0033777",
        "snomed_ct": "2237002",
        "matches_native_finding_ids": [
          "pleuritic_chest_pain"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_hemoptysis",
        "label_es": "Hemoptisis (expectoración con sangre)",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "respiratorio",
        "is_red_flag": true,
        "hpo_id": "HP:0002105",
        "snomed_ct": "66857006",
        "matches_native_finding_ids": [
          "hemoptysis"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_focal_neuro_weakness",
        "label_es": "Hemiparesia o caída súbita unilateral de brazo/pierna (FAST / Cincinnati)",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "neurological",
        "exam_technique": "neuro_focal",
        "domain": "neurologico",
        "is_red_flag": true,
        "hpo_id": "HP:0001269",
        "snomed_ct": "50582007",
        "matches_native_finding_ids": [
          "sudden_unilateral_arm_leg_weakness"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_facial_droop",
        "label_es": "Asimetría facial central aguda (paresia facial inferior unilateral)",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "neurological",
        "exam_technique": "neuro_focal",
        "domain": "neurologico",
        "is_red_flag": true,
        "hpo_id": "HP:0010628",
        "snomed_ct": "398979000",
        "matches_native_finding_ids": [
          "acute_facial_droop"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_speech_deficit",
        "label_es": "Afasia o disartria aguda de instalación súbita",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "neurological",
        "exam_technique": "neuro_focal",
        "domain": "neurologico",
        "is_red_flag": true,
        "hpo_id": "HP:0002381",
        "snomed_ct": "87486003",
        "matches_native_finding_ids": [
          "acute_aphasia_or_dysarthria"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_orthopnea",
        "label_es": "Ortopnea (disnea en decúbito que alivia al incorporarse)",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "cardiovascular",
        "is_red_flag": false,
        "hpo_id": "HP:0012764",
        "snomed_ct": "62744007",
        "matches_native_finding_ids": [
          "orthopnea"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_paroxysmal_nocturnal_dyspnea",
        "label_es": "Disnea paroxística nocturna (despertar súbito con ahogo)",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "cardiovascular",
        "is_red_flag": false,
        "hpo_id": "HP:0031161",
        "snomed_ct": "55442000",
        "matches_native_finding_ids": [
          "paroxysmal_nocturnal_dyspnea"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_elevated_jvp",
        "label_es": "Ingurgitación yugular (PVY >8 cm H2O) o reflujo hepatoyugular positivo",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "cardiovascular",
        "exam_technique": "bedside_maneuver",
        "domain": "cardiovascular",
        "is_red_flag": true,
        "hpo_id": "HP:0001053",
        "snomed_ct": "271653009",
        "matches_native_finding_ids": [
          "elevated_jvp_hepatojugular"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_pulmonary_crackles",
        "label_es": "Estertores crepitantes bilaterales bibasales",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "respiratory",
        "exam_technique": "auscultation",
        "domain": "cardiovascular",
        "is_red_flag": false,
        "hpo_id": "HP:0030830",
        "snomed_ct": "48409008",
        "matches_native_finding_ids": [
          "pulmonary_crackles"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_peripheral_edema",
        "label_es": "Edema bimaleolar simétrico con fóvea y aumento rápido de peso (>2 kg en 3 días)",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "perfusion_abdomen_skin",
        "exam_technique": "palpation",
        "domain": "cardiovascular",
        "is_red_flag": false,
        "hpo_id": "HP:0000969",
        "snomed_ct": "271809000",
        "matches_native_finding_ids": [
          "peripheral_edema_weight_gain"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_depressed_mood",
        "label_es": "Ánimo deprimido persistente la mayor parte del día (>=2 semanas)",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "psiquiatrico",
        "is_red_flag": false,
        "hpo_id": "HP:0000716",
        "snomed_ct": "366979004",
        "matches_native_finding_ids": [
          "depressed_mood_2w"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_suicidal_ideation",
        "label_es": "Ideación suicida recurrente, plan estructurado o conducta autolesiva",
        "kind": "finding",
        "semiology_layer": "subjective_anamnesis",
        "exam_system": "history",
        "exam_technique": "interview",
        "domain": "psiquiatrico",
        "is_red_flag": true,
        "hpo_id": "HP:0031589",
        "snomed_ct": "6471006",
        "matches_native_finding_ids": [
          "suicidal_ideation_or_plan"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "concept_psychotic_features",
        "label_es": "Síntomas psicóticos (delirios/alucinaciones), catatonía o agitación grave",
        "kind": "finding",
        "semiology_layer": "objective_physical_exam",
        "exam_system": "mental_status",
        "exam_technique": "mental_status_exam",
        "domain": "psiquiatrico",
        "is_red_flag": true,
        "hpo_id": "HP:0000709",
        "snomed_ct": "69322001",
        "matches_native_finding_ids": [
          "psychotic_features_or_catatonia"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      },
      {
        "concept_id": "nt_probnp",
        "label_es": "NT-proBNP sérico (>=125 pg/mL ambulatorio; >=300 agudo / corte etario)",
        "kind": "test",
        "semiology_layer": "diagnostic_test",
        "exam_system": "diagnostic_test",
        "exam_technique": "diagnostic_test",
        "domain": "laboratorio_y_biomarcadores",
        "is_red_flag": false,
        "loinc_code": "33762-6",
        "matches_native_test_ids": [
          "nt_probnp"
        ],
        "replaces_native_keys": [],
        "disease_targets": {},
        "target_propagation": {}
      }
    ],
    "concept_aliases": {
      "fever_gt_38": "concept_fever",
      "hypothermia_lt_36": "concept_hypothermia",
      "tachypnea_ge_30": "concept_tachypnea",
      "tachycardia_gt_100": "concept_tachycardia",
      "hypotension_sbp_lt_90": "concept_hypotension",
      "acute_confusion": "concept_acute_confusion",
      "hyperglycemia_ge_200": "concept_hyperglycemia_ge_200",
      "pleuritic_chest_pain": "concept_pleuritic_chest_pain",
      "hemoptysis": "concept_hemoptysis",
      "sudden_unilateral_arm_leg_weakness": "concept_focal_neuro_weakness",
      "acute_facial_droop": "concept_facial_droop",
      "acute_aphasia_or_dysarthria": "concept_speech_deficit",
      "orthopnea": "concept_orthopnea",
      "paroxysmal_nocturnal_dyspnea": "concept_paroxysmal_nocturnal_dyspnea",
      "elevated_jvp_hepatojugular": "concept_elevated_jvp",
      "pulmonary_crackles": "concept_pulmonary_crackles",
      "peripheral_edema_weight_gain": "concept_peripheral_edema",
      "depressed_mood_2w": "concept_depressed_mood",
      "suicidal_ideation_or_plan": "concept_suicidal_ideation",
      "psychotic_features_or_catatonia": "concept_psychotic_features"
    },
    "concept_relations": {
      "implies": [
        {
          "from": "concept_fever_refractory",
          "to": "concept_fever",
          "rationale": "Fiebre refractaria implica fiebre presente; ausencia de fiebre (contrapositiva) implica ausencia de fiebre refractaria; ausencia de fiebre refractaria NO implica ausencia de fiebre."
        }
      ],
      "mutually_exclusive": [
        [
          "concept_fever",
          "concept_hypothermia"
        ]
      ]
    },
    "exam_system_overrides": {
      "concept_fever": "abcde_general",
      "concept_hypothermia": "abcde_general",
      "concept_hypotension": "cardiovascular",
      "concept_tachycardia": "cardiovascular",
      "concept_hyperglycemia_ge_200": "abcde_general",
      "concept_tachypnea": "respiratory",
      "concept_acute_confusion": "neurological",
      "unilateral_leg_swelling_dvt_signs": "perfusion_abdomen_skin",
      "diaphoresis_autonomic": "abcde_general",
      "chest_wall_reproducible_tenderness": "cardiovascular",
      "mottled_skin_cap_refill_gt_3s": "perfusion_abdomen_skin",
      "nuchal_rigidity_meningismus": "neurological",
      "petechial_purpuric_rash": "perfusion_abdomen_skin",
      "kernig_or_brudzinski_sign": "neurological",
      "focal_neuro_deficit_or_new_seizure": "neurological",
      "fever_gt_38": "abcde_general",
      "hypothermia_lt_36": "abcde_general",
      "hypotension_sbp_lt_90": "cardiovascular",
      "tachypnea_ge_30": "respiratory",
      "focal_crackles_or_consolidation": "respiratory",
      "pulmonary_crackles": "respiratory",
      "elevated_jvp_hepatojugular": "cardiovascular",
      "s3_gallop": "cardiovascular",
      "peripheral_edema_weight_gain": "perfusion_abdomen_skin",
      "acute_confusion": "neurological",
      "continuous_gtc_ge_5min": "neurological",
      "unresponsive_coma_post_motor": "neurological",
      "lateral_tongue_biting_cyanosis": "neurological",
      "airway_hypoxia_autonomic_instability": "abcde_general",
      "psychotic_features_or_catatonia": "mental_status",
      "concept_focal_neuro_weakness": "neurological",
      "concept_facial_droop": "neurological",
      "concept_speech_deficit": "neurological",
      "sudden_visual_field_cut_or_ataxia": "neurological",
      "severe_hypertension_sbp_gt_220": "cardiovascular",
      "diffuse_expiratory_wheezing_prolonged_exp": "respiratory",
      "accessory_muscle_use_or_hypercapnic_drowsiness": "respiratory",
      "atrial_fibrillation_or_cardiometabolic_phenotype": "cardiovascular",
      "pressured_speech_racing_thoughts_impulsivity": "mental_status"
    },
    "exam_technique_overrides": {
      "concept_fever": "vital_measurement",
      "concept_hypothermia": "vital_measurement",
      "concept_hypotension": "vital_measurement",
      "concept_tachycardia": "vital_measurement",
      "concept_hyperglycemia_ge_200": "vital_measurement",
      "concept_tachypnea": "vital_measurement",
      "concept_acute_confusion": "neuro_focal",
      "unilateral_leg_swelling_dvt_signs": "palpation",
      "diaphoresis_autonomic": "inspection",
      "chest_wall_reproducible_tenderness": "palpation",
      "mottled_skin_cap_refill_gt_3s": "inspection",
      "nuchal_rigidity_meningismus": "bedside_maneuver",
      "petechial_purpuric_rash": "inspection",
      "kernig_or_brudzinski_sign": "bedside_maneuver",
      "focal_neuro_deficit_or_new_seizure": "neuro_focal",
      "fever_gt_38": "vital_measurement",
      "hypothermia_lt_36": "vital_measurement",
      "hypotension_sbp_lt_90": "vital_measurement",
      "tachypnea_ge_30": "vital_measurement",
      "airway_hypoxia_autonomic_instability": "vital_measurement",
      "focal_crackles_or_consolidation": "auscultation",
      "pulmonary_crackles": "auscultation",
      "s3_gallop": "auscultation",
      "elevated_jvp_hepatojugular": "bedside_maneuver",
      "peripheral_edema_weight_gain": "palpation",
      "acute_confusion": "neuro_focal",
      "continuous_gtc_ge_5min": "inspection",
      "unresponsive_coma_post_motor": "neuro_focal",
      "lateral_tongue_biting_cyanosis": "inspection",
      "psychotic_features_or_catatonia": "mental_status_exam",
      "concept_focal_neuro_weakness": "neuro_focal",
      "concept_facial_droop": "neuro_focal",
      "concept_speech_deficit": "neuro_focal",
      "sudden_visual_field_cut_or_ataxia": "neuro_focal",
      "severe_hypertension_sbp_gt_220": "vital_measurement",
      "diffuse_expiratory_wheezing_prolonged_exp": "auscultation",
      "accessory_muscle_use_or_hypercapnic_drowsiness": "inspection",
      "atrial_fibrillation_or_cardiometabolic_phenotype": "auscultation",
      "pressured_speech_racing_thoughts_impulsivity": "mental_status_exam"
    },
    "colloquial_synonyms_es": {
      "concept_hypoxemia": [
        "desaturacion",
        "baja saturacion",
        "spo2",
        "falta de oxigeno",
        "cianosis"
      ],
      "concept_fever_refractory": [
        "fiebre persistente",
        "fiebre neutropenica",
        "no responde a antibioticos"
      ],
      "concept_fever": [
        "fiebre",
        "temperatura",
        "febril",
        "hipertermia",
        "chuchos"
      ],
      "concept_hypothermia": [
        "hipotermia",
        "frio",
        "temperatura baja",
        "sepsis fria"
      ],
      "concept_tachypnea": [
        "taquipnea",
        "respiracion rapida",
        "fr",
        "polipnea",
        "agitacion respiratoria"
      ],
      "concept_hypotension": [
        "hipotension",
        "presion baja",
        "shock",
        "ta baja",
        "hipotenso"
      ],
      "concept_tachycardia": [
        "taquicardia",
        "pulso rapido",
        "fc alta",
        "palpitaciones"
      ],
      "concept_hyperglycemia_ge_200": [
        "hiperglucemia",
        "glucemia alta",
        "azucar alto",
        "hgt alto",
        "cetoacidosis"
      ],
      "concept_pleuritic_chest_pain": [
        "puntada de costado",
        "dolor al respirar",
        "dolor pleuritico"
      ],
      "concept_hemoptysis": [
        "tos con sangre",
        "esputo hemoptoico",
        "hemoptisis"
      ],
      "unilateral_leg_swelling_dvt_signs": [
        "tvp",
        "pierna hinchada",
        "pantorrilla",
        "trombosis venosa"
      ],
      "substernal_pressure_chest_pain": [
        "dolor pecho",
        "opresion precordial",
        "angina",
        "infarto",
        "dolor toracico"
      ],
      "radiating_chest_pain_both_arms": [
        "irradia brazo",
        "mandibula",
        "cuello",
        "hombro"
      ],
      "diaphoresis_autonomic": [
        "sudoracion fria",
        "transpiracion",
        "diaforesis"
      ],
      "mottled_skin_cap_refill_gt_3s": [
        "livideces",
        "relleno capilar",
        "piel moteada",
        "hipoperfusion"
      ],
      "nuchal_rigidity_meningismus": [
        "rigidez de nuca",
        "cuello duro",
        "meningismo"
      ],
      "severe_acute_headache_photophobia": [
        "cefalea",
        "dolor de cabeza",
        "fotofobia"
      ],
      "petechial_purpuric_rash": [
        "petequias",
        "purpura",
        "manchas rojas",
        "meningococo"
      ],
      "polyuria_polydipsia_dehydration": [
        "mucha sed",
        "orina mucho",
        "poliuria",
        "polidipsia",
        "deshidratacion"
      ],
      "ddimer_age_adjusted": [
        "dimero d",
        "d-dimer",
        "tep"
      ],
      "ctpa_pulmonary_angiography": [
        "angiotac",
        "angio tc",
        "ctpa",
        "tep"
      ],
      "hs_ctn_0h_1h": [
        "troponina",
        "hscnt",
        "infarto",
        "iam"
      ],
      "ecg_12lead_ischemic_st_t": [
        "ecg",
        "electrocardiograma",
        "supradesnivel st",
        "iamcest"
      ],
      "serum_lactate_mmol": [
        "lactato",
        "acido lactico",
        "sepsis",
        "shock"
      ],
      "csf_cytochemistry_profile": [
        "puncion lumbar",
        "lcr",
        "liquido cefalorraquideo"
      ],
      "capillary_beta_hydroxybutyrate": [
        "cetonemia",
        "beta hidroxibutirato",
        "cetonas",
        "cad"
      ],
      "vbg_ph_bicarbonate_anion_gap": [
        "gasometria",
        "eag",
        "ebv",
        "acidosis",
        "bicarbonato"
      ],
      "concept_acute_confusion": [
        "confusion",
        "delirium",
        "desorientado",
        "obnubilado",
        "sensorio alterado",
        "encefalopatia"
      ],
      "focal_crackles_or_consolidation": [
        "rales",
        "crepitantes",
        "soplo tubario",
        "matidez",
        "egofonia",
        "condensacion"
      ],
      "pulmonary_crackles": [
        "rales bilaterales",
        "crepitantes bibasales",
        "encharcado",
        "edema pulmonar"
      ],
      "productive_cough_dyspnea": [
        "flema",
        "esputo",
        "catarro purulento",
        "tos con moco"
      ],
      "nonproductive_cough": [
        "tos seca",
        "tos irritativa"
      ],
      "orthopnea": [
        "ahogo al acostarse",
        "duerme con almohadas",
        "disnea decubito"
      ],
      "paroxysmal_nocturnal_dyspnea": [
        "ahogo nocturno",
        "dpn",
        "se despierta ahogado"
      ],
      "elevated_jvp_hepatojugular": [
        "pvy",
        "yugular",
        "reflujo hepatoyugular",
        "ingurgitacion"
      ],
      "s3_gallop": [
        "galope",
        "tercer ruido",
        "r3"
      ],
      "peripheral_edema_weight_gain": [
        "tobillos hinchados",
        "piernas hinchadas",
        "fovea",
        "retencion de liquido",
        "subio de peso"
      ],
      "continuous_gtc_ge_5min": [
        "convulsion",
        "ataque epileptico",
        "sacudidas",
        "estatus",
        "crisis tonico clonica"
      ],
      "unresponsive_coma_post_motor": [
        "coma",
        "no despierta",
        "postictal",
        "estatus no convulsivo"
      ],
      "lateral_tongue_biting_cyanosis": [
        "mordedura lengua",
        "se mordio la lengua"
      ],
      "pleuritic_chest_pain": [
        "puntada de costado",
        "dolor al respirar",
        "dolor toracico"
      ],
      "hemoptysis": [
        "tos con sangre",
        "esputo hemoptoico",
        "sangrado pulmonar"
      ],
      "depressed_mood_2w": [
        "tristeza",
        "bajon",
        "llanto",
        "animo bajo",
        "deprimido"
      ],
      "anhedonia_2w": [
        "sin ganas",
        "apatia",
        "no disfruta",
        "perdida de placer"
      ],
      "suicidal_ideation_or_plan": [
        "suicidio",
        "matarse",
        "autolesion",
        "ideas de muerte"
      ],
      "sleep_appetite_energy_disturbance": [
        "insomnio",
        "fatiga",
        "cansancio",
        "sin apetito",
        "bajo de peso"
      ],
      "psychotic_features_or_catatonia": [
        "delirios",
        "alucinaciones",
        "catatonia",
        "mutismo"
      ],
      "nt_probnp": [
        "bnp",
        "peptido natriuretico",
        "probnp"
      ],
      "crp_or_procalcitonin": [
        "pcr",
        "proteina c reactiva",
        "procalcitonina"
      ],
      "lung_ultrasound_consolidation": [
        "eco pulmonar",
        "ecografia torax",
        "pocus"
      ],
      "lung_ultrasound_b_lines": [
        "lineas b",
        "eco pulmonar",
        "pocus"
      ],
      "chest_xray_pa_lat": [
        "rx torax",
        "placa de torax",
        "radiografia"
      ],
      "transthoracic_echocardiogram": [
        "ecocardiograma",
        "fevi",
        "ecott",
        "fraccion de eyeccion"
      ],
      "hrct_chest": [
        "tac torax",
        "tomografia",
        "signo del halo"
      ],
      "bal_galactomannan": [
        "lba",
        "lavado broncoalveolar",
        "galactomanano",
        "aspergillus"
      ],
      "serum_galactomannan": [
        "galactomanano sangre",
        "gm serico"
      ],
      "phq9_screen": [
        "phq9",
        "phq-9",
        "cuestionario depresion"
      ],
      "structured_clinical_interview_dsm_icd": [
        "entrevista dsm",
        "tamizaje bipolar",
        "mdq"
      ],
      "concept_focal_neuro_weakness": [
        "hemiparesia",
        "paralisis brazo",
        "debilidad mitad cuerpo",
        "acv",
        "stroke",
        "fast",
        "cincinnati"
      ],
      "concept_facial_droop": [
        "boca torcida",
        "paralisis facial",
        "asimetria facial",
        "acv"
      ],
      "concept_speech_deficit": [
        "afasia",
        "disartria",
        "habla arrastrada",
        "no puede hablar",
        "acv"
      ],
      "severe_thunderclap_headache_vomiting_ich": [
        "cefalea explosiva",
        "dolor cabeza intenso",
        "vomitos",
        "hemorragia cerebral",
        "hic"
      ],
      "severe_hypertension_sbp_gt_220": [
        "presion muy alta",
        "crisis hipertensiva",
        "pas 220",
        "hipertension severa"
      ],
      "ct_head_noncontrast_stroke": [
        "tc cerebro",
        "tomografia craneo",
        "tac sin contraste",
        "acv"
      ],
      "ct_head_noncontrast_ich": [
        "tc cerebro",
        "hematoma cerebral",
        "hemorragia intracerebral",
        "tac craneo"
      ],
      "diffuse_expiratory_wheezing_prolonged_exp": [
        "sibilancias",
        "silbido pecho",
        "broncoespasmo",
        "epoc"
      ],
      "worsening_dyspnea_and_sputum_purulence": [
        "epoc exacerbado",
        "esputo purulento",
        "flema verde",
        "catarro epoc"
      ],
      "abg_hypercapnia_respiratory_acidosis": [
        "gasometria arterial",
        "eag",
        "paco2",
        "hipercapnia",
        "vni",
        "bipap"
      ],
      "transthoracic_echocardiogram_hfpef": [
        "ecocardiograma diastolico",
        "fevi preservada",
        "icfep",
        "h2fpef"
      ],
      "prior_or_current_mania_hypomania": [
        "mania",
        "hipomania",
        "euforia",
        "bipolar",
        "antecedente bipolar"
      ],
      "decreased_need_for_sleep_grandiosity": [
        "no duerme",
        "grandiosidad",
        "hiperenergia",
        "mania"
      ],
      "pressured_speech_racing_thoughts_impulsivity": [
        "verborrea",
        "habla rapido",
        "gastos impulsivos",
        "fuga de ideas",
        "mania"
      ],
      "mdq_bipolar_screen": [
        "mdq",
        "tamizaje bipolar",
        "cuestionario bipolar"
      ],
      "structured_bipolar_dsm_interview": [
        "entrevista bipolar",
        "dsm bipolar",
        "informante familiar"
      ]
    },
    "modality_bundles": [
      {
        "bundle_id": "bundle_bedside_lung_ultrasound",
        "label_es": "Ecografía pulmonar bedside (consolidación y/o líneas B bilaterales)",
        "domain": "imagenes",
        "turnaround_hours": 0.25,
        "invasiveness": "non_invasive",
        "disease_targets": {
          "community_acquired_pneumonia": "lung_ultrasound_consolidation",
          "heart_failure_reduced_ef": "lung_ultrasound_b_lines",
          "heart_failure_preserved_ef": "lung_ultrasound_b_lines_hfpef"
        }
      },
      {
        "bundle_id": "bundle_ct_head_noncontrast",
        "label_es": "TC craneal sin contraste STAT <=20 min (diferencia ACV isquémico vs Hemorragia Intracerebral)",
        "domain": "imagenes",
        "turnaround_hours": 0.35,
        "invasiveness": "non_invasive",
        "disease_targets": {
          "acute_ischemic_stroke": "ct_head_noncontrast_stroke",
          "intracerebral_hemorrhage": "ct_head_noncontrast_ich"
        }
      },
      {
        "bundle_id": "bundle_structured_mood_dsm_interview",
        "label_es": "Entrevista clínica estructurada DSM-5-TR / CIE-11 (TDM unipolar + tamizaje vital de manía/bipolaridad)",
        "domain": "escalas_y_neurofisiologia",
        "turnaround_hours": 0.75,
        "invasiveness": "non_invasive",
        "disease_targets": {
          "major_depressive_disorder": "structured_clinical_interview_dsm_icd",
          "bipolar_disorder": "structured_bipolar_dsm_interview"
        }
      },
      {
        "bundle_id": "bundle_vbg_lactate_ketones_bmp",
        "label_es": "Panel metabólico STAT: Gasometría venosa (pH/HCO3/AG) + Lactato sérico",
        "domain": "laboratorio_y_biomarcadores",
        "turnaround_hours": 0.25,
        "invasiveness": "minimally_invasive",
        "disease_targets": {
          "sepsis_septic_shock": "serum_lactate_mmol",
          "diabetic_ketoacidosis": "vbg_ph_bicarbonate_anion_gap"
        }
      }
    ]
  }
};
export default cube;
