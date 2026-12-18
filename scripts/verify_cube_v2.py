#!/usr/bin/env python3
"""
PASCAL-Dx (Pascal_Diseases) v2.0.0 — Unified Clinical-Statistical Reference Engine
Implements:
  - Capa 0: 4 Diagnostic Paradigms, Evidence Provenance, Zero-Evidence & Definitional Gates
  - Capa 1: H-CCLR v2.0 (SSLR + Subsumption + Spectrum Overrides + SKJ Shrinkage + Kish L_p Norm + L2/L1 Credal)
  - Capa 2: 4-Action CLU Decision Theorem unified with PASCAL-Rx v2.1 (J_Pascal + Minimax Regret + 3 Endogenous Cuts)
  - Capa 3: Blackwell Credal EVSI / ENBS (1-step exact multi-stratum trapezoids + 2-step Bellman) for Signs & Tests
  - Capa 4: Multi-Hypothesis Differential Syndrome Engine (Joint ENBS across all candidate diagnoses)
  - Vectorial Maturity Auditor (D x E x Rx) + 30 Formal Axioms + Golden Vectors v2.0 Generator

Zero external dependencies (Python 3.10+ stdlib only).
"""

from __future__ import annotations

import copy
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
from pathlib import Path
from typing import Any

# =============================================================================
# 1. CANONICAL CONSTANTS (1:1 with @pascal-dx/core v2.0.0 & @pascal-rx/core v2.1.0)
# =============================================================================

ENGINE_VERSION = "2.2.0"
SCHEMA_VERSION = "2.0.0"
CUBE_VERSION = "10.3.0-copilot-3layer-oncology-pulls"
PASCAL_RX_CONTRACT_VERSION = "2.1.0"

LOG_ODDS_CLAMP = 20.0
KAPPA_LAMBDA_CLU = 1.0
VOI_AMBIGUITY_GAP_CLU = 0.50
VOI_REGRET_THRESHOLD_CLU = 0.80

SKJ_BETA_SEMIOLOGY = 0.70
SKJ_BETA_TEST = 0.95
SKJ_BETA_GOLD = 1.00

AXIS_CORRELATION_MAP: dict[str, float] = {
    "independent": 0.00,
    "same_organ_system": 0.35,
    "same_pathophysiology": 0.55,
    "same_analyte_or_target": 0.75,
}

GRADE_EPIST_ETA: dict[str, float] = {
    "A": 0.00,
    "B": 0.08,
    "C": 0.16,
    "D": 0.25,
}

GRADE_CAT_WEIGHT: dict[str, float] = {
    "A": 0.15,
    "B": 0.25,
    "C": 0.35,
    "D": 0.45,
}

BASE_PROCEDURAL_CLU: dict[str, float] = {
    "bedside_sign": 0.01,
    "non_invasive": 0.05,
    "minimally_invasive": 0.10,
    "invasive": 1.20,
}

VALID_ICD11_CHAPTERS: set[str] = {f"{i:02d}" for i in range(1, 27)}
VALID_CARE_SETTINGS: set[str] = {"outpatient", "emergency", "ward", "icu"}
VALID_ROUTES_RX: set[str] = {
    "oral", "enteral_tube", "iv", "sc", "im", "transdermal", "inhaled", "sublingual",
}
VALID_INFUSION_MODES_RX: set[str] = {"bolus", "extended", "continuous"}
VALID_THERAPY_STATUS_RX: set[str] = {"chronic", "new_start", "days_known"}
VALID_EVIDENCE_GRADES: set[str] = {"A", "B", "C", "D"}
VALID_EVIDENCE_ORIGINS: set[str] = {
    "meta_analysis_dta", "cohort_study_dta", "guideline_derived", "expert_calibrated",
}
VALID_DIAGNOSTIC_PARADIGMS: set[str] = {
    "bayesian_probabilistic", "criteria_driven", "definitional_gold_standard", "clinical_pattern_recognition",
}
VALID_RX_LAB_FIELDS: set[str] = {
    "gfr_ml_min", "crp_mg_l", "albumin_g_dl", "qtc_ms",
    "potassium_meq_l", "magnesium_mg_dl", "sodium_meq_l",
    "platelets_k", "heart_rate_bpm",
}

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"
DISEASES_DIR = DATA_DIR / "diseases"
GUIDELINES_PATH = DATA_DIR / "guidelines" / "guidelines_registry_v1.json"
CITATIONS_PATH = DATA_DIR / "evidence" / "citations_registry_v1.json"
SYNDROMES_PATH = DATA_DIR / "syndromes" / "syndromes_seed_v2.json"
EXPLORER_CONCEPTS_PATH = DATA_DIR / "concepts" / "explorer_concepts_v2.json"
SEMIOLOGY_DICT_PATH = DATA_DIR / "concepts" / "semiology_dictionary_v1.json"
CORE_SEMIOLOGY_DICT_PATH = REPO_ROOT / "packages" / "core" / "src" / "semiology_dictionary_v1.json"
TAXONOMY_PATH = DATA_DIR / "taxonomy" / "icd11_chapters_skeleton.json"
RX_SNAPSHOT_PATH = DATA_DIR / "rx_contract" / "pascal_rx_snapshot_v21.json"
ATC_MATRIX_PATH = DATA_DIR / "rx_contract" / "atc_class_guardrails_v1.json"
VIGNETTES_PATH = DATA_DIR / "vignettes" / "pilot_vignettes_v2.json"
VERIFICATION_LOCK_PATH = DATA_DIR / "evidence" / "verification_lock_v1.json"
RX_TAXONOMY_PATH = DATA_DIR / "rx_contract" / "rx_tag_taxonomy_v1.json"
VALID_TEMPORAL_PATTERNS = {
    "hyperacute", "acute", "subacute", "chronic", "relapsing_remitting", "episodic_recurrent", "acute_on_chronic",
}
VALID_GUARDRAIL_SEVERITIES = {"CONTRAINDICATED", "AVOID", "CAUTION_MONITOR"}
REGIONAL_OVERLAYS_DIR = DATA_DIR / "regional_overlays"
CUBE_SEED_V2_PATH = DATA_DIR / "cube_seed_v2.json"
CORE_BUNDLED_CUBE_V2_PATH = REPO_ROOT / "packages" / "core" / "src" / "cube_seed_v2.json"
CORE_RX_CONTRACT_PATH = REPO_ROOT / "packages" / "core" / "src" / "rx_contract_v21.json"
SHARDS_DIR = DATA_DIR / "shards"
GOLDEN_V2_PATH = DATA_DIR / "golden_vectors_v2.json"
SIBLING_PASCAL_RX_KB_PATH = Path(r"D:\pascaldrugsapproach\data\kb_seed_v2.json")

# Single-source PASCAL-Rx v2.1 contract snapshot & Tier-2 ATC Class Safety Matrix (zero hardcoded drift!)
RX_CONTRACT_SNAPSHOT: dict[str, Any] = json.loads(RX_SNAPSHOT_PATH.read_text(encoding="utf-8"))
ATC_CLASS_SAFETY_MATRIX: dict[str, Any] = json.loads(ATC_MATRIX_PATH.read_text(encoding="utf-8"))
PASCAL_RX_DRUG_CATALOG: dict[str, dict[str, Any]] = RX_CONTRACT_SNAPSHOT["drugs"]
PASCAL_RX_HARD_GUARDRAILS_EMBEDDED: list[dict[str, Any]] = RX_CONTRACT_SNAPSHOT["hard_guardrails"]
VALID_RX_TAGS: set[str] = (
    set(json.loads(RX_TAXONOMY_PATH.read_text(encoding="utf-8")).get("canonical_tags", []))
    if RX_TAXONOMY_PATH.exists()
    else {t for dr in PASCAL_RX_DRUG_CATALOG.values() for t in dr.get("tags", [])}
    | {t for r in ATC_CLASS_SAFETY_MATRIX.get("atc_tag_rules", []) for t in r.get("inferred_tags", [])}
)

ALLERGY_ATC_PREFIX_MAP: dict[str, tuple[str, list[str]]] = {
    "betalactam": ("Alergia a betalactámicos", ["J01C", "J01D"]),
    "macrolide": ("Alergia a macrólidos", ["J01FA"]),
    "fluoroquinolone": ("Alergia a fluoroquinolonas", ["J01MA"]),
    "azole": ("Alergia / hepatotoxicidad severa a azoles", ["J02AC"]),
    "acei_angioedema": ("Antecedente de angioedema por IECA/ARNI", ["C09A", "C09D"]),
    "nsaid": ("Alergia / hipersensibilidad a AINEs", ["M01A"]),
    "ssri_snri": ("Intolerancia severa a ISRS/IRSN", ["N06AB", "N06AX"]),
}

PASCAL_RX_SEED_DRUGS_FALLBACK: set[str] = set(PASCAL_RX_DRUG_CATALOG.keys())

PASCAL_BADGE_MAP: dict[str, dict[str, str]] = {
    "RULED_OUT_EXCLUDE": {
        "level_id": "PASCAL_BAJA_SOSPECHA",
        "title_es": "Pascal · Baja sospecha",
        "subtitle_es": "Poco probable con los datos actuales",
        "bandana_color": "mint_green",
        "color_hex": "#0F766E",
        "bg_tint_hex": "#F0FDFA",
        "posture_id": "relaxed_sit",
        "asset_key": "pascal_clinical_mint",
    },
    "TEST_TO_VALIDATE": {
        "level_id": "PASCAL_RASTREADOR",
        "title_es": "Pascal · Rastreador",
        "subtitle_es": "Hipótesis abierta — validar con próximo estudio",
        "bandana_color": "amber",
        "color_hex": "#D97706",
        "bg_tint_hex": "#FFFBEB",
        "posture_id": "tracking_alert",
        "asset_key": "pascal_clinical_amber",
    },
    "RULED_IN_TREAT": {
        "level_id": "PASCAL_CONFIRMADO",
        "title_es": "Pascal · Confirmado",
        "subtitle_es": "Hipótesis sustentada — pasar a esquema terapéutico",
        "bandana_color": "clinical_blue",
        "color_hex": "#1D4ED8",
        "bg_tint_hex": "#EFF6FF",
        "posture_id": "pointer_firm",
        "asset_key": "pascal_clinical_blue",
    },
    "EMPIRIC_TREAT_AND_TEST": {
        "level_id": "PASCAL_GUARDIAN_CLINICO",
        "title_es": "Pascal · Guardián Clínico",
        "subtitle_es": "Asimetría de Pascal: actuar hoy y confirmar",
        "bandana_color": "crimson_red",
        "color_hex": "#DC2626",
        "bg_tint_hex": "#FEF2F2",
        "posture_id": "guardian_urgent",
        "asset_key": "pascal_clinical_crimson",
    },
}


def infer_tags_from_atc(
    atcs: list[str] | tuple[str, ...] | None,
    atc_matrix: dict[str, Any] | None = None,
) -> set[str]:
    """Tier-2 ATC/RxClass tag inference respecting explicit ATC-7 exclusions (e.g., J01FA10 Azithromycin)."""
    matrix = atc_matrix or ATC_CLASS_SAFETY_MATRIX
    tags: set[str] = set()
    if not atcs:
        return tags
    for rule in matrix.get("atc_tag_rules", []):
        pref = rule["atc_prefix"]
        excl = set(rule.get("exclude_atc_codes") or [])
        if any(code.startswith(pref) and code not in excl for code in atcs):
            tags.update(rule.get("inferred_tags") or [])
    return tags


# =============================================================================
# 2. DETERMINISTIC HELPERS & SHA-256 AUDIT ENVELOPE
# =============================================================================

def fmt6(val: float) -> str:
    if abs(val) < 5e-7:
        val = 0.0
    return f"{val:.6f}"


def round1_half_up(x: float) -> float:
    return math.floor(x * 10.0 + 0.5) / 10.0


def logit(p: float) -> float:
    pc = min(1.0 - 1e-12, max(1e-12, p))
    return math.log(pc / (1.0 - pc))


def sigmoid(x: float) -> float:
    xc = max(-LOG_ODDS_CLAMP, min(LOG_ODDS_CLAMP, x))
    return 1.0 / (1.0 + math.exp(-xc))


def compute_audit_envelope(payload: dict[str, Any], cube_version: str = CUBE_VERSION) -> dict[str, str]:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]
    return {
        "engine_version": ENGINE_VERSION,
        "cube_version": cube_version,
        "schema_version": SCHEMA_VERSION,
        "pascal_rx_contract_version": PASCAL_RX_CONTRACT_VERSION,
        "output_sha256_prefix": digest,
    }


def _normalize_for_canonical_hash(obj: Any) -> Any:
    if obj is None or isinstance(obj, (bool, str)):
        return obj
    if isinstance(obj, (int, float)):
        return fmt6(float(obj))
    if isinstance(obj, list):
        return [_normalize_for_canonical_hash(x) for x in obj]
    if isinstance(obj, dict):
        return {k: _normalize_for_canonical_hash(v) for k, v in obj.items()}
    return str(obj)


def compute_clinical_payload_sha256(disease: dict[str, Any]) -> str:
    payload = {k: v for k, v in disease.items() if k != "editorial_governance"}
    norm = _normalize_for_canonical_hash(payload)
    canonical = json.dumps(norm, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]


def load_pascal_rx_kb_if_available() -> dict[str, Any] | None:
    if SIBLING_PASCAL_RX_KB_PATH.exists():
        return json.loads(SIBLING_PASCAL_RX_KB_PATH.read_text(encoding="utf-8"))
    return None


def build_cube_seed_v2() -> dict[str, Any]:
    guidelines_registry = json.loads(GUIDELINES_PATH.read_text(encoding="utf-8"))
    citations_registry = json.loads(CITATIONS_PATH.read_text(encoding="utf-8")) if CITATIONS_PATH.exists() else {"registry_version": "1.0.0", "citations": {}}
    syndromes_data = json.loads(SYNDROMES_PATH.read_text(encoding="utf-8"))
    explorer_concepts_data = json.loads(EXPLORER_CONCEPTS_PATH.read_text(encoding="utf-8"))
    regional_overlays: dict[str, Any] = {}
    if REGIONAL_OVERLAYS_DIR.exists():
        for ov_path in sorted(REGIONAL_OVERLAYS_DIR.glob("*.json")):
            ov = json.loads(ov_path.read_text(encoding="utf-8"))
            regional_overlays[ov["region_id"]] = ov

    diseases: dict[str, Any] = {}
    chapters: set[str] = set()
    for path in sorted(DISEASES_DIR.glob("*.json")):
        entry = json.loads(path.read_text(encoding="utf-8"))
        did = entry["id"]
        if did in diseases:
            raise ValueError(f"Duplicate disease id '{did}'")
        diseases[did] = entry
        chapters.add(entry["taxonomy"]["icd11"]["chapter_code"])

    return {
        "cube_version": CUBE_VERSION,
        "schema_version": SCHEMA_VERSION,
        "pascal_rx_contract_version": PASCAL_RX_CONTRACT_VERSION,
        "last_reviewed_at": "2026-12-15",
        "language": "es",
        "disclaimer": (
            "Cubo clínico computable PASCAL-Dx v2.2.0 (Nivel Pascal Clínico — Cimientos de Escala) con motor estadístico "
            "unificado H-CCLR + 4-Acciones CLU + EVSI/ENBS Credal + Diferencial Multi-Hipótesis + Explorador Global 2-Etapas "
            "+ Matriz Tier-2 ATC. Requiere revisión editorial institucional antes de despliegue asistencial."
        ),
        "guidelines_registry": guidelines_registry,
        "citations_registry": citations_registry,
        "rx_contract": {
            "snapshot": RX_CONTRACT_SNAPSHOT,
            "atc_class_matrix": ATC_CLASS_SAFETY_MATRIX,
        },
        "regional_overlays": regional_overlays,
        "icd11_chapters_covered": sorted(chapters),
        "diseases": diseases,
        "syndromes": syndromes_data["syndromes"],
        "explorer_concepts": explorer_concepts_data,
    }


# =============================================================================
# 3. VALIDATOR v2.0 (SCHEMA + SSLR + EVIDENCE ORIGIN + PASCAL-RX CONTRACT)
# =============================================================================

def _check_iv(iv: Any, label: str, errors: list[str], *, min_v: float | None = None, max_v: float | None = None, strict_pos: bool = False) -> None:
    if not isinstance(iv, dict) or "low" not in iv or "high" not in iv:
        errors.append(f"{label}: invalid interval")
        return
    lo, hi = iv["low"], iv["high"]
    if not isinstance(lo, (int, float)) or not isinstance(hi, (int, float)) or math.isnan(lo) or math.isnan(hi):
        errors.append(f"{label}: non-finite interval")
        return
    if lo > hi:
        errors.append(f"{label}: low ({lo}) > high ({hi})")
    if strict_pos and lo <= 0:
        errors.append(f"{label}: low ({lo}) <= 0")
    if min_v is not None and lo < min_v:
        errors.append(f"{label}: low ({lo}) < {min_v}")
    if max_v is not None and hi > max_v:
        errors.append(f"{label}: high ({hi}) > {max_v}")


def _has_directed_cycle(adj: dict[str, list[str]]) -> bool:
    state: dict[str, int] = {}

    def dfs(node: str) -> bool:
        st = state.get(node, 0)
        if st == 1:
            return True
        if st == 2:
            return False
        state[node] = 1
        for nxt in adj.get(node, []):
            if dfs(nxt):
                return True
        state[node] = 2
        return False

    for n in sorted(adj.keys()):
        if state.get(n, 0) == 0 and dfs(n):
            return True
    return False


def _check_se_sp_lr_closure(item: dict[str, Any], label: str, errors: list[str]) -> None:
    """V1: Mathematical closure between Se/Sp midpoints and LR+/LR- intervals (when both declared)."""
    se = item.get("sensitivity")
    sp = item.get("specificity")
    lp = item.get("lr_pos")
    ln = item.get("lr_neg")
    if not (isinstance(se, dict) and isinstance(sp, dict) and isinstance(lp, dict) and isinstance(ln, dict)):
        return
    if abs(float(lp["low"]) - 1.0) < 1e-9 and abs(float(lp["high"]) - 1.0) < 1e-9:
        return
    se_mid = 0.5 * (float(se["low"]) + float(se["high"]))
    sp_mid = 0.5 * (float(sp["low"]) + float(sp["high"]))
    if not (0.0 < se_mid < 1.0 and 0.0 < sp_mid < 1.0):
        return
    calc_pos = se_mid / (1.0 - sp_mid)
    calc_neg = (1.0 - se_mid) / sp_mid
    if not (float(lp["low"]) * 0.70 <= calc_pos <= float(lp["high"]) * 1.45):
        errors.append(f"{label}: V1 Se/Sp->LR+ ({calc_pos:.2f}) inconsistent with lr_pos [{lp['low']}, {lp['high']}]")
    if not (float(ln["low"]) * 0.70 <= calc_neg <= float(ln["high"]) * 1.45):
        errors.append(f"{label}: V1 Se/Sp->LR- ({calc_neg:.2f}) inconsistent with lr_neg [{ln['low']}, {ln['high']}]")


def validate_disease_entry_v2(
    disease: dict[str, Any],
    guidelines_map: dict[str, Any],
    pascal_rx_kb: dict[str, Any] | None = None,
    citations_map: dict[str, Any] | None = None,
) -> list[str]:
    errors: list[str] = []
    did = disease.get("id", "<missing>")
    if not isinstance(did, str) or not re.match(r"^[a-z][a-z0-9_]{2,63}$", did):
        errors.append(f"{did}: invalid snake_case id")
    paradigm = disease.get("diagnostic_paradigm")
    if paradigm not in VALID_DIAGNOSTIC_PARADIGMS:
        errors.append(f"{did}: invalid diagnostic_paradigm '{paradigm}'")

    tax = disease.get("taxonomy", {})
    if tax.get("icd11", {}).get("chapter_code") not in VALID_ICD11_CHAPTERS:
        errors.append(f"{did}: invalid ICD-11 chapter")
    if not tax.get("icd11", {}).get("code"):
        errors.append(f"{did}: missing ICD-11 code")
    if tax.get("is_rare_disease") and not tax.get("cross_maps", {}).get("orpha"):
        errors.append(f"{did}: rare disease missing ORPHA cross-map")

    for s, iv in (disease.get("pretest_priors_by_setting") or {}).items():
        if s not in VALID_CARE_SETTINGS:
            errors.append(f"{did}: unknown setting '{s}' in priors")
        _check_iv(iv, f"{did}.priors.{s}", errors, min_v=1e-6, max_v=1 - 1e-6, strict_pos=True)

    # Validate Clinical Loss Profile
    clp = disease.get("clinical_loss_profile")
    if clp is not None:
        for s, val in clp.get("l_fn_clu_by_setting", {}).items():
            if s not in VALID_CARE_SETTINGS or not (0 < val <= 100):
                errors.append(f"{did}.clp.l_fn.{s}: invalid CLU value {val}")
        for s, val in clp.get("delay_rate_per_hour_by_setting", {}).items():
            if s not in VALID_CARE_SETTINGS or val < 0:
                errors.append(f"{did}.clp.delay_rate.{s}: invalid rate {val}")
        if clp.get("l_anchor_emp_clu", 0) > clp.get("l_anchor_full_clu", 0):
            errors.append(f"{did}.clp: l_anchor_emp_clu > l_anchor_full_clu")

    def _check_guideline_ref(gref: str, loc: str) -> None:
        if gref not in guidelines_map:
            errors.append(f"{loc}: unknown guideline_ref '{gref}'")
        elif guidelines_map[gref].get("status") == "withdrawn":
            errors.append(f"{loc}: V8 withdrawn guideline_ref '{gref}'")

    # Findings
    finding_ids: set[str] = set()
    for f in disease.get("signs_and_symptoms", []):
        fid = f.get("id", "")
        if fid in finding_ids:
            errors.append(f"{did}: duplicate finding '{fid}'")
        finding_ids.add(fid)
        if f.get("lr_pos") is not None:
            _check_iv(f["lr_pos"], f"{did}.finding.{fid}.lr_pos", errors, strict_pos=True)
        if f.get("lr_neg") is not None:
            _check_iv(f["lr_neg"], f"{did}.finding.{fid}.lr_neg", errors, strict_pos=True)
        if f.get("lr_pos") and f.get("lr_neg"):
            is_standard = f["lr_pos"]["low"] > f["lr_neg"]["high"]
            is_inverse = f["lr_pos"]["high"] < 1.0 and f["lr_neg"]["low"] > 1.0 and f["lr_pos"]["high"] < f["lr_neg"]["low"]
            is_neutral = f["lr_pos"]["high"] == 1.0 and f["lr_neg"]["low"] == 1.0
            if not (is_standard or is_inverse or is_neutral):
                errors.append(f"{did}.finding.{fid}: overlapping or invalid lr_pos/lr_neg")
        _check_se_sp_lr_closure(f, f"{did}.finding.{fid}", errors)
        if "evidence_origin" in f and f["evidence_origin"] not in VALID_EVIDENCE_ORIGINS:
            errors.append(f"{did}.finding.{fid}: invalid evidence_origin")
        if "evidence_grade" in f and f["evidence_grade"] not in VALID_EVIDENCE_GRADES:
            errors.append(f"{did}.finding.{fid}: invalid evidence_grade")
        if f.get("evidence_origin") == "expert_calibrated" and f.get("evidence_grade") in ("A", "B"):
            errors.append(f"{did}.finding.{fid}: V4 expert_calibrated cannot claim Grade A/B")
        if f.get("evidence_grade") in ("A", "B"):
            sr = f.get("source_ref")
            if not sr:
                errors.append(f"{did}.finding.{fid}: Grade A/B finding missing source_ref")
            elif citations_map is not None and sr not in guidelines_map and sr not in citations_map:
                errors.append(f"{did}.finding.{fid}: V4 unresolved Grade A/B source_ref '{sr}'")

    # Tests + SSLR marginal & V2 coherence closure
    test_ids: set[str] = set()
    for t in disease.get("hypothesis_validation_tests", []):
        tid = t.get("id", "")
        if tid in test_ids:
            errors.append(f"{did}: duplicate test '{tid}'")
        test_ids.add(tid)
        _check_iv(t.get("lr_pos"), f"{did}.test.{tid}.lr_pos", errors, strict_pos=True)
        _check_iv(t.get("lr_neg"), f"{did}.test.{tid}.lr_neg", errors, strict_pos=True)
        _check_se_sp_lr_closure(t, f"{did}.test.{tid}", errors)
        if t.get("evidence_origin") not in VALID_EVIDENCE_ORIGINS:
            errors.append(f"{did}.test.{tid}: invalid or missing evidence_origin")
        if t.get("evidence_origin") == "expert_calibrated" and t.get("evidence_grade") in ("A", "B"):
            errors.append(f"{did}.test.{tid}: V4 expert_calibrated cannot claim Grade A/B")
        if t.get("evidence_grade") in ("A", "B"):
            sr = t.get("source_ref")
            if not sr:
                errors.append(f"{did}.test.{tid}: Grade A/B test missing source_ref")
            elif citations_map is not None and sr not in guidelines_map and sr not in citations_map:
                errors.append(f"{did}.test.{tid}: V4 unresolved Grade A/B source_ref '{sr}'")
        if t.get("result_mode") in ("ordinal_strata", "continuous_cutoffs", "dynamic_delta"):
            strata = t.get("strata", [])
            if len(strata) < 3:
                errors.append(f"{did}.test.{tid}: ordinal/continuous/dynamic_delta test needs >=3 strata")
            else:
                sum_d1 = sum(float(st["p_given_disease"]) for st in strata)
                sum_d0 = sum(float(st["p_given_no_disease"]) for st in strata)
                if abs(sum_d1 - 1.0) > 1e-4 or abs(sum_d0 - 1.0) > 1e-4:
                    errors.append(f"{did}.test.{tid}: SSLR strata marginals do not sum to 1.0 ({sum_d1:.4f}, {sum_d0:.4f})")
                for st in strata:
                    _check_iv(st["sslr"], f"{did}.test.{tid}.{st['stratum_id']}.sslr", errors, strict_pos=True)
                    p1 = float(st["p_given_disease"])
                    p0 = float(st["p_given_no_disease"])
                    if p0 <= 0.0:
                        errors.append(f"{did}.test.{tid}.{st['stratum_id']}: p_given_no_disease <= 0")
                    else:
                        ratio = p1 / p0
                        if ratio < float(st["sslr"]["low"]) - 1e-6 or ratio > float(st["sslr"]["high"]) + 1e-6:
                            errors.append(
                                f"{did}.test.{tid}.{st['stratum_id']}: V2 p1/p0 ({ratio:.3f}) outside sslr [{st['sslr']['low']}, {st['sslr']['high']}]"
                            )
        for gref in t.get("guideline_refs", []):
            _check_guideline_ref(gref, f"{did}.test.{tid}")
        for nr in t.get("narrative_numeric_prefixes", []) or []:
            p_re = str(nr.get("prefix_re") or "")
            if "(?<=" in p_re or "(?<!" in p_re:
                errors.append(f"{did}.test.{tid}: V11 iOS Safari lookbehind banned in prefix_re '{p_re}'")
            else:
                try:
                    re.compile(rf"\b(?:{p_re})\b", re.IGNORECASE)
                except re.error:
                    errors.append(f"{did}.test.{tid}: V11 invalid regex in prefix_re '{p_re}'")

    # V3: Subsumption DAG check (valid targets, superior_modality_supersedes targets, and DFS acyclicity)
    all_node_ids = finding_ids | test_ids
    subsumes_adj: dict[str, list[str]] = {}
    for t in disease.get("hypothesis_validation_tests", []):
        tid = t["id"]
        subsumes_adj[tid] = []
        for sid in t.get("subsumes_ids", []):
            if sid == tid or sid not in all_node_ids:
                errors.append(f"{did}.test.{tid}: invalid subsumes_ids target '{sid}'")
            else:
                subsumes_adj[tid].append(sid)
        for sup_id in t.get("superior_modality_supersedes", []):
            if sup_id == tid or sup_id not in test_ids:
                errors.append(f"{did}.test.{tid}: V3 invalid superior_modality_supersedes target '{sup_id}'")
    if _has_directed_cycle(subsumes_adj):
        errors.append(f"{did}: V3 cycle detected in subsumes_ids DAG")

    # Criteria & Drug-Disease Guardrail Guideline Referential Integrity (GL-3 & V8)
    for c in disease.get("diagnostic_criteria", []):
        sg = c.get("source_guideline_ref")
        if sg:
            _check_guideline_ref(sg, f"{did}.criteria.{c.get('id')}")
    for gr in disease.get("drug_disease_guardrails", []):
        gref = gr.get("guideline_ref")
        if gref:
            _check_guideline_ref(gref, f"{did}.guardrail.{gr.get('id')}")

    # Definitional Gate check
    dgate = disease.get("definitional_gate")
    if dgate:
        crit = next((c for c in disease.get("diagnostic_criteria", []) if c["id"] == dgate["criteria_id"]), None)
        if crit is None:
            errors.append(f"{did}.definitional_gate: unknown criteria_id '{dgate['criteria_id']}'")
        else:
            c_item_ids = {it["id"] for it in crit["items"]}
            for req in dgate.get("required_item_ids", []):
                if req not in c_item_ids:
                    errors.append(f"{did}.definitional_gate: unknown item '{req}'")

    # V5 & V6: Treatment Schemes & PASCAL-Rx v2.1 Contract
    rx_drugs_map = pascal_rx_kb["drugs"] if pascal_rx_kb else None
    valid_rx_ids = set(rx_drugs_map.keys()) if rx_drugs_map else PASCAL_RX_SEED_DRUGS_FALLBACK
    for sc in disease.get("treatment_schemes", []):
        for ln in sc.get("lines", []):
            if sc.get("has_applicable_guidelines") and not ln.get("guideline_recommendations"):
                errors.append(f"{did}.{sc['scenario_id']}.{ln['line_id']}: missing guideline_recommendations")
            for gr in ln.get("guideline_recommendations", []):
                _check_guideline_ref(gr["guideline_id"], f"{did}.{ln['line_id']}")
            for dr in ln.get("regimen_drugs", []):
                link = dr["pascal_concomitant_link"]
                tpl = link["medication_order_template"]
                if tpl["route"] not in VALID_ROUTES_RX:
                    errors.append(f"{did}.{dr['drug_name_es']}: invalid route '{tpl['route']}'")
                if tpl.get("infusion_mode") not in VALID_INFUSION_MODES_RX:
                    errors.append(f"{did}.{dr['drug_name_es']}: V5 invalid infusion_mode '{tpl.get('infusion_mode')}'")
                if tpl.get("therapy_status") not in VALID_THERAPY_STATUS_RX:
                    errors.append(f"{did}.{dr['drug_name_es']}: V5 invalid therapy_status '{tpl.get('therapy_status')}'")
                icrit = tpl.get("indication_criticality")
                if not isinstance(icrit, (int, float)) or not (0.0 <= float(icrit) <= 100.0):
                    errors.append(f"{did}.{dr['drug_name_es']}: V5 indication_criticality out of [0,100]: {icrit}")
                pos_route = (dr.get("posology") or {}).get("route")
                if pos_route is not None and pos_route != tpl["route"]:
                    errors.append(f"{did}.{dr['drug_name_es']}: V5 posology.route '{pos_route}' != template.route '{tpl['route']}'")
                if link["link_status"] == "linked_verified":
                    rx_id = link["pascal_rx_drug_id"]
                    if not rx_id or rx_id not in valid_rx_ids:
                        errors.append(f"{did}.{dr['drug_name_es']}: unknown PASCAL-Rx id '{rx_id}'")
                    elif rx_drugs_map and tpl["route"] not in rx_drugs_map[rx_id]["available_routes"]:
                        errors.append(f"{did}.{dr['drug_name_es']}: route '{tpl['route']}' unavailable for '{rx_id}'")
                elif link["link_status"] == "pending_rx_monograph" and link["pascal_rx_drug_id"] is not None:
                    errors.append(f"{did}.{dr['drug_name_es']}: pending_rx_monograph must have null id")

    # V14–V16: Calibration, Anti-Template, Canonical Schema & Closed Rx Tag Taxonomy
    clp = disease.get("clinical_loss_profile")
    if isinstance(clp, dict) and clp.get("fn_catastrophic_k") is not None:
        fk = float(clp["fn_catastrophic_k"])
        if not (10.0 <= fk <= 100.0):
            errors.append(f"{did}.clp: V14 fn_catastrophic_k ({fk}) outside calibrated [10, 100] scale")
    if tax.get("etiology_category") != "infectious":
        ov_evo = (json.dumps(disease.get("clinical_overview") or {}, ensure_ascii=False) + json.dumps(disease.get("evolution") or {}, ensure_ascii=False)).lower()
        if "control de foco" in ov_evo:
            errors.append(f"{did}: V14 non-infectious boilerplate 'control de foco' detected")
    tp = tax.get("temporal_pattern")
    if tp and tp not in VALID_TEMPORAL_PATTERNS:
        errors.append(f"{did}: V15 invalid temporal_pattern '{tp}'")
    for t in disease.get("hypothesis_validation_tests", []):
        for lb in t.get("feeds_pascal_rx_labs", []):
            if lb not in VALID_RX_LAB_FIELDS:
                errors.append(f"{did}.test.{t['id']}: V15 invalid feeds_pascal_rx_labs field '{lb}'")
    for sa in disease.get("mandatory_stat_actions", []):
        if not sa.get("name") or not sa.get("category") or not sa.get("reason_es") or not isinstance(sa.get("turnaround_hours"), (int, float)):
            errors.append(f"{did}.stat.{sa.get('id')}: V15 malformed mandatory_stat_actions schema")
        for lb in sa.get("feeds_pascal_rx_labs", []):
            if lb not in VALID_RX_LAB_FIELDS:
                errors.append(f"{did}.stat.{sa.get('id')}: V15 invalid feeds_pascal_rx_labs field '{lb}'")
    el = disease.get("eligibility")
    if isinstance(el, dict) and el.get("age_days_min") is not None and el.get("age_days_max") is not None:
        if float(el["age_days_min"]) > float(el["age_days_max"]):
            errors.append(f"{did}.eligibility: V15 age_days_min > age_days_max")
    for gr in disease.get("drug_disease_guardrails", []):
        if gr.get("severity") not in VALID_GUARDRAIL_SEVERITIES:
            errors.append(f"{did}.guardrail.{gr.get('id')}: V15 invalid severity '{gr.get('severity')}'")
        for rtag in gr.get("trigger_rx_tags") or []:
            if rtag not in VALID_RX_TAGS:
                errors.append(f"{did}.guardrail.{gr.get('id')}: V16 unknown trigger_rx_tag '{rtag}' not in closed Rx taxonomy")

    # V10: Editorial governance cryptographic seal verification (when present)
    eg = disease.get("editorial_governance")
    if isinstance(eg, dict) and eg.get("clinical_payload_sha256"):
        expected_sha = compute_clinical_payload_sha256(disease)
        if eg["clinical_payload_sha256"] != expected_sha:
            errors.append(
                f"{did}: V10 editorial_governance.clinical_payload_sha256 mismatch "
                f"(stored={eg['clinical_payload_sha256']} vs computed={expected_sha})"
            )

    return errors


def validate_cube_v2(cube: dict[str, Any], pascal_rx_kb: dict[str, Any] | None = None) -> list[str]:
    errors: list[str] = []
    if cube.get("schema_version") != SCHEMA_VERSION:
        errors.append(f"schema_version mismatch: {cube.get('schema_version')}")
    gmap = cube.get("guidelines_registry", {}).get("guidelines", {})
    cmap = (cube.get("citations_registry") or {}).get("citations")
    diseases = cube.get("diseases", {})
    for did, entry in diseases.items():
        if entry.get("id") != did:
            errors.append(f"key '{did}' != id '{entry.get('id')}'")
        errors.extend(validate_disease_entry_v2(entry, gmap, pascal_rx_kb, cmap))
    # V13: API-Verified Bibliographic Lockfile Gate (zero hallucinated DOIs/PMIDs!)
    if VERIFICATION_LOCK_PATH.exists():
        vlock = json.loads(VERIFICATION_LOCK_PATH.read_text(encoding="utf-8")).get("entries", {})
        for gid in gmap:
            rec = vlock.get(f"guideline:{gid}")
            if not rec or rec.get("verified_status") not in ("verified", "verified_official_url"):
                errors.append(f"guideline.{gid}: V13 not API-verified in verification_lock_v1.json")
        for cid in (cmap or {}):
            rec = vlock.get(f"citation:{cid}")
            if not rec or rec.get("verified_status") not in ("verified", "verified_official_url"):
                errors.append(f"citation.{cid}: V13 not API-verified in verification_lock_v1.json")

    for sid, syn in cube.get("syndromes", {}).items():
        for cid in syn.get("candidate_disease_ids", []):
            if cid not in diseases:
                errors.append(f"syndrome.{sid}: unknown candidate disease '{cid}'")
    ec = cube.get("explorer_concepts") or {}
    for sc in ec.get("shared_concepts", []):
        if sc.get("semiology_layer") == "objective_vitals" and sc.get("concept_id", "").startswith("concept_"):
            if not sc.get("hpo_id") and not sc.get("snomed_ct"):
                errors.append(f"explorer_concepts.{sc['concept_id']}: canonical vital missing hpo_id/snomed_ct")
        for did, target_id in sc.get("disease_targets", {}).items():
            if did not in diseases:
                errors.append(f"explorer_concepts.{sc['concept_id']}: unknown disease '{did}'")
                continue
            d = diseases[did]
            valid_ids = {f["id"] for f in d.get("signs_and_symptoms", [])} if sc["kind"] == "finding" else {t["id"] for t in d.get("hypothesis_validation_tests", [])}
            if target_id not in valid_ids:
                errors.append(f"explorer_concepts.{sc['concept_id']}: unknown target '{did}:{target_id}'")
        # V12: Coarse evidence targets calibration, non-red-flag & subsumption integrity gate
        if sc.get("coarse_evidence_targets"):
            if sc.get("is_red_flag"):
                errors.append(f"explorer_concepts.{sc['concept_id']}: V12 coarse_evidence_targets concept must have is_red_flag=false")
            for did, ct in sc["coarse_evidence_targets"].items():
                if did not in diseases:
                    errors.append(f"explorer_concepts.{sc['concept_id']}: V12 unknown coarse target disease '{did}'")
                    continue
                d = diseases[did]
                _check_iv(ct["lr_pos"], f"explorer_concepts.{sc['concept_id']}.coarse.{did}.lr_pos", errors, strict_pos=True)
                lo_c, hi_c = float(ct["lr_pos"]["low"]), float(ct["lr_pos"]["high"])
                gm_c = math.sqrt(lo_c * hi_c)
                if lo_c <= 1.0 or hi_c > 2.5 or gm_c > 2.1:
                    errors.append(
                        f"explorer_concepts.{sc['concept_id']}.coarse.{did}: V12 lr_pos [{lo_c}, {hi_c}] exceeds coarse calibration bounds (1.0 < low <= high <= 2.5, GM <= 2.1)"
                    )
                if ct.get("lr_neg"):
                    _check_iv(ct["lr_neg"], f"explorer_concepts.{sc['concept_id']}.coarse.{did}.lr_neg", errors, strict_pos=True)
                nf_list = d.get("signs_and_symptoms", [])
                nf_ids = {f["id"] for f in nf_list}
                nf_axes = {f.get("independence_group") for f in nf_list}
                if ct.get("axis") not in nf_axes:
                    errors.append(f"explorer_concepts.{sc['concept_id']}.coarse.{did}: V12 axis '{ct.get('axis')}' not aligned to any native independence_group")
                for nf in ct.get("subsumed_by_native_findings", []) or []:
                    if nf not in nf_ids:
                        errors.append(f"explorer_concepts.{sc['concept_id']}.coarse.{did}: V12 unknown subsumed_by_native_finding '{nf}'")
    # V3: Concept relations implies DAG acyclicity
    implies_adj: dict[str, list[str]] = {}
    for edge in (ec.get("concept_relations") or {}).get("implies", []):
        src = edge.get("from", "")
        dst = edge.get("to", "")
        if not src or not dst or src == dst:
            errors.append(f"explorer_concepts.concept_relations.implies: invalid edge {src}->{dst}")
            continue
        implies_adj.setdefault(src, []).append(dst)
    if _has_directed_cycle(implies_adj):
        errors.append("explorer_concepts.concept_relations.implies: V3 cycle detected in concept implies DAG")

    for b in ec.get("modality_bundles", []):
        for did, target_id in b.get("disease_targets", {}).items():
            if did not in diseases:
                errors.append(f"explorer_concepts.bundle.{b['bundle_id']}: unknown disease '{did}'")
                continue
            valid_tids = {t["id"] for t in diseases[did].get("hypothesis_validation_tests", [])}
            if target_id not in valid_tids:
                errors.append(f"explorer_concepts.bundle.{b['bundle_id']}: unknown test '{did}:{target_id}'")
    for cc in ec.get("chief_complaints", []):
        for did in cc.get("focus_disease_ids", []):
            if did not in diseases:
                errors.append(f"explorer_concepts.chief_complaint.{cc['complaint_id']}: unknown disease '{did}'")

    # V18: Ontology & Coarse-Binding Hygiene Gate (prevent bare fever/coarse hijack by refractory or invalid parent bindings)
    known_shared_cids = {sc.get("concept_id") for sc in ec.get("shared_concepts", []) if sc.get("concept_id")}
    for did, entry in diseases.items():
        for f in entry.get("signs_and_symptoms", []):
            cid_can = f.get("canonical_concept_id")
            if cid_can == "concept_fever":
                fname_low = unicodedata.normalize("NFD", str(f.get("name", ""))).encode("ascii", "ignore").decode("ascii").lower()
                if "fiebre refractaria" in fname_low or "refractaria a antibioticos" in fname_low:
                    errors.append(
                        f"{did}.finding.{f['id']}: V18 refractory fever finding must bind to 'concept_fever_refractory', not 'concept_fever'"
                    )
            for cpid in f.get("coarse_parent_ids") or []:
                if cpid not in known_shared_cids:
                    errors.append(f"{did}.finding.{f['id']}: V18 unknown coarse_parent_id '{cpid}'")
    return errors


# =============================================================================
# 4. CAPA 1: H-CCLR v2.0 (SSLR + SUBSUMPTION + SPECTRUM + SKJ + KISH L_p)
# =============================================================================

def _modifier_matches(modifiers: dict[str, Any], ov: dict[str, Any]) -> bool:
    key = ov["modifier_key"]
    if key not in modifiers or modifiers[key] is None or modifiers[key] == "unknown":
        return False
    return modifiers[key] == ov["modifier_value"]


def _fmt_mod_val(val: Any) -> str:
    if isinstance(val, bool):
        return "true" if val else "false"
    return str(val)


def _resolve_prior(
    disease: dict[str, Any],
    setting: str,
    modifiers: dict[str, Any],
    pretest_override: dict[str, float] | None,
) -> tuple[dict[str, float], list[str]]:
    applied_overrides: list[str] = []
    if pretest_override is not None:
        if not (0 < pretest_override["low"] <= pretest_override["high"] < 1):
            raise ValueError("pretest_override must satisfy 0 < low <= high < 1")
        return {"low": float(pretest_override["low"]), "high": float(pretest_override["high"])}, applied_overrides

    for ov in disease.get("prior_spectrum_overrides", []):
        if _modifier_matches(modifiers, ov) and ov.get("override_prior"):
            applied_overrides.append(f"prior:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")
            iv = ov["override_prior"]
            return {"low": float(iv["low"]), "high": float(iv["high"])}, applied_overrides

    priors = disease.get("pretest_priors_by_setting", {})
    if setting not in priors:
        raise ValueError(f"Disease '{disease['id']}' has no prior for setting '{setting}'")
    iv = priors[setting]
    return {"low": float(iv["low"]), "high": float(iv["high"])}, applied_overrides


def _resolve_cutoff_policy_stratum(
    policy: dict[str, Any],
    strata: list[dict[str, Any]],
    val_num: float,
    setting: str | None,
    age_years: float | None,
) -> dict[str, Any] | None:
    kind = policy.get("kind")
    if kind == "setting_age_strata":
        ro_map = policy.get("rule_out_by_setting") or {}
        default_ro = float(ro_map.get("emergency", 300.0))
        rule_out = float(ro_map.get(setting, default_ro)) if setting else default_ro
        age_cut = float(policy.get("default_age_cutoff", 900.0))
        if age_years is not None:
            for band in policy.get("age_bands", []):
                max_ex = band.get("max_age_exclusive")
                if max_ex is None or age_years < float(max_ex):
                    age_cut = float(band["cutoff"])
                    break
        high_cut = float(policy.get("high_cutoff", 5000.0))
        sids = policy["stratum_ids"]
        if val_num < rule_out:
            sid_target = sids["below_rule_out"]
        elif val_num < age_cut:
            sid_target = sids["gray_zone"]
        elif val_num < high_cut:
            sid_target = sids["above_age_cutoff"]
        else:
            sid_target = sids["very_high"]
        return next((s for s in strata if s["stratum_id"] == sid_target), strata[-1])
    if kind == "age_linear_floor":
        floor = float(policy["floor"])
        slope = float(policy["slope_per_year"])
        min_age = float(policy.get("min_age_for_linear", 50.0))
        eff_cut = max(floor, age_years * slope) if (age_years is not None and age_years >= min_age) else floor
        high_cut = policy.get("high_cutoff")
        sids = policy["stratum_ids"]
        if val_num < eff_cut:
            sid_target = sids["below_cutoff"]
        elif high_cut is not None and val_num >= float(high_cut):
            sid_target = sids.get("very_high", sids["above_cutoff"])
        else:
            sid_target = sids["above_cutoff"]
        return next((s for s in strata if s["stratum_id"] == sid_target), strata[-1])
    return None


def _match_delta_rule(rule: dict[str, Any], t0: float, t1: float | None, abs_delta: float | None) -> bool:
    if rule.get("require_t1") and t1 is None:
        return False
    if rule.get("lt_t0") is not None and not (t0 < float(rule["lt_t0"])):
        return False
    if rule.get("max_t0") is not None and not (t0 <= float(rule["max_t0"])):
        return False
    if rule.get("min_t0") is not None and not (t0 >= float(rule["min_t0"])):
        return False
    if rule.get("gt_t0") is not None and not (t0 > float(rule["gt_t0"])):
        return False
    if rule.get("lt_abs_delta") is not None:
        if abs_delta is None or not (abs_delta < float(rule["lt_abs_delta"])):
            return False
    if rule.get("max_abs_delta") is not None:
        if abs_delta is None or not (abs_delta <= float(rule["max_abs_delta"])):
            return False
    if rule.get("min_abs_delta") is not None:
        if abs_delta is None or not (abs_delta >= float(rule["min_abs_delta"])):
            return False
    if rule.get("gt_abs_delta") is not None:
        if abs_delta is None or not (abs_delta > float(rule["gt_abs_delta"])):
            return False
    return True


def _resolve_test_observation(
    test: dict[str, Any],
    raw_val: Any,
    modifiers: dict[str, Any],
    setting: str | None = None,
    age_years: float | None = None,
) -> tuple[dict[str, float] | None, float, str, list[str]]:
    """
    Returns (lr_interval_or_None, e_spec, normalized_state_label, overrides_fired).
    100% declarative: evaluates test.cutoff_policy (setting_age_strata, age_linear_floor)
    and result_mode == 'dynamic_delta' ({t0, t1?, delta_hours?}) with zero hardcoded test IDs.
    """
    overrides_fired: list[str] = []
    if raw_val in ("not_done", "unknown", None):
        return None, 0.0, str(raw_val or "not_done"), overrides_fired

    mode = test.get("result_mode", "binary")
    lr_iv: dict[str, float] | None = None
    state_label = str(raw_val)
    matched_stratum: dict[str, Any] | None = None
    is_neg_branch = False

    if mode in ("ordinal_strata", "continuous_cutoffs", "dynamic_delta") and test.get("strata"):
        strata = test["strata"]
        if mode == "dynamic_delta" and isinstance(raw_val, dict):
            if raw_val.get("t0") is None:
                return None, 0.0, "indeterminate", overrides_fired
            t0 = float(raw_val["t0"])
            t1 = float(raw_val["t1"]) if raw_val.get("t1") is not None else None
            abs_delta = abs(t1 - t0) if t1 is not None else None
            matched_rule = next(
                (r for r in test.get("delta_rules", []) if _match_delta_rule(r, t0, t1, abs_delta)),
                None,
            )
            if matched_rule is None:
                return None, 0.0, "indeterminate", overrides_fired
            matched_stratum = next((s for s in strata if s["stratum_id"] == matched_rule["stratum_id"]), None)
            if matched_stratum is None:
                raise ValueError(f"Unknown delta stratum '{matched_rule['stratum_id']}' for test '{test['id']}'")
            t1_str = f",t1={raw_val['t1']}" if t1 is not None else ""
            state_label = f"{matched_stratum['stratum_id']}(t0={raw_val['t0']}{t1_str})"
        elif isinstance(raw_val, (int, float)) and not isinstance(raw_val, bool):
            val_num = float(raw_val)
            policy = test.get("cutoff_policy")
            if isinstance(policy, dict):
                matched_stratum = _resolve_cutoff_policy_stratum(policy, strata, val_num, setting, age_years)
            if matched_stratum is None:
                for idx, st in enumerate(strata):
                    lo = st.get("numeric_min")
                    hi = st.get("numeric_max")
                    in_lo = lo is None or val_num >= float(lo)
                    in_hi = hi is None or val_num < float(hi) or (idx == len(strata) - 1 and val_num <= float(hi))
                    if in_lo and in_hi:
                        matched_stratum = st
                        break
                if matched_stratum is None:
                    matched_stratum = strata[-1] if val_num >= float(strata[-1].get("numeric_min") or 0) else strata[0]
            state_label = f"{matched_stratum['stratum_id']}({raw_val})"
        elif raw_val == "indeterminate":
            return None, 0.0, "indeterminate", overrides_fired
        elif raw_val == "positive":
            sid = test.get("default_positive_stratum")
            matched_stratum = next((s for s in strata if s["stratum_id"] == sid), strata[-1])
            state_label = matched_stratum["stratum_id"]
        elif raw_val == "negative":
            sid = test.get("default_negative_stratum")
            matched_stratum = next((s for s in strata if s["stratum_id"] == sid), strata[0])
            state_label = matched_stratum["stratum_id"]
        else:
            matched_stratum = next((s for s in strata if s["stratum_id"] == raw_val), None)
            if matched_stratum is None:
                raise ValueError(f"Unknown stratum '{raw_val}' for test '{test['id']}'")
            state_label = matched_stratum["stratum_id"]

        lr_iv = {"low": float(matched_stratum["sslr"]["low"]), "high": float(matched_stratum["sslr"]["high"])}
        is_neg_branch = lr_iv["high"] < 1.0
    else:
        if raw_val == "indeterminate":
            return None, 0.0, "indeterminate", overrides_fired
        if raw_val == "positive":
            lr_iv = {"low": float(test["lr_pos"]["low"]), "high": float(test["lr_pos"]["high"])}
            is_neg_branch = False
        elif raw_val == "negative":
            lr_iv = {"low": float(test["lr_neg"]["low"]), "high": float(test["lr_neg"]["high"])}
            is_neg_branch = True
        else:
            raise ValueError(f"Invalid binary test value '{raw_val}' for '{test['id']}'")

    # Apply spectrum overrides (stratum-level first, then test-level)
    e_spec = 0.0
    ov_candidates = list((matched_stratum or {}).get("spectrum_overrides", [])) + list(test.get("spectrum_overrides", []))
    for ov in ov_candidates:
        if not _modifier_matches(modifiers, ov):
            continue
        if is_neg_branch and ov.get("override_lr_neg"):
            lr_iv = {"low": float(ov["override_lr_neg"]["low"]), "high": float(ov["override_lr_neg"]["high"])}
            overrides_fired.append(f"test:{test['id']}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")
        elif (not is_neg_branch) and ov.get("override_lr_pos"):
            lr_iv = {"low": float(ov["override_lr_pos"]["low"]), "high": float(ov["override_lr_pos"]["high"])}
            overrides_fired.append(f"test:{test['id']}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")
        elif ov.get("kappa_reliability") is not None or ov.get("epistemic_margin") is not None:
            kappa = float(ov.get("kappa_reliability", 1.0))
            mu = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"])) * kappa
            s = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"])) * kappa
            lr_iv = {"low": math.exp(mu - s), "high": math.exp(mu + s)}
            e_spec += float(ov.get("epistemic_margin", 0.0))
            overrides_fired.append(f"test:{test['id']}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")

    return lr_iv, e_spec, state_label, overrides_fired


def _kish_lp_exponent(r_g: float) -> float:
    if r_g <= 1e-9:
        return 1.0
    r_c = min(0.95, r_g)
    return 1.0 / (1.0 - math.log2(1.0 + r_c))


def _lp_norm_and_euler_weights(vals: list[float], p_g: float) -> tuple[float, list[float]]:
    if not vals:
        return 0.0, []
    if len(vals) == 1:
        return vals[0], [1.0]
    if p_g <= 1.0 + 1e-9:
        return sum(vals), [1.0] * len(vals)
    v_max = max(vals)
    if v_max <= 1e-15:
        return 0.0, [0.0] * len(vals)
    norm = v_max * (sum((v / v_max) ** p_g for v in vals) ** (1.0 / p_g))
    weights = [(v / norm) ** (p_g - 1.0) for v in vals]
    return norm, weights


def run_hcclr(
    disease: dict[str, Any],
    setting: str,
    test_results: dict[str, Any],
    finding_results: dict[str, str] | None = None,
    patient_modifiers: dict[str, Any] | None = None,
    pretest_override: dict[str, float] | None = None,
    age_years: float | None = None,
    informant_reliability: str = "unknown",
    extra_evidence_items: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    if setting not in VALID_CARE_SETTINGS:
        raise ValueError(f"Invalid setting '{setting}'")

    modifiers = dict(patient_modifiers or {})
    pretest, applied_overrides = _resolve_prior(disease, setting, modifiers, pretest_override)
    l0_mid = 0.5 * (logit(pretest["low"]) + logit(pretest["high"]))
    h0_stat = 0.5 * (logit(pretest["high"]) - logit(pretest["low"]))
    h0_epist = 0.0

    findings_by_id = {f["id"]: f for f in disease.get("signs_and_symptoms", [])}
    tests_by_id = {t["id"]: t for t in disease.get("hypothesis_validation_tests", [])}

    # 1. Resolve raw test observations first (for subsumption and modality dominance)
    resolved_tests: dict[str, tuple[dict[str, float], float, str, list[str]]] = {}
    ignored: list[str] = []
    for tid in sorted(test_results.keys()):
        if tid not in tests_by_id:
            raise ValueError(f"Unknown test_id '{tid}' for '{disease['id']}'")
        t = tests_by_id[tid]
        lr_iv, e_spec, st_label, ovs = _resolve_test_observation(t, test_results[tid], modifiers, setting=setting, age_years=age_years)
        if lr_iv is None:
            ignored.append(f"test:{tid}:{st_label}")
            continue
        if abs(lr_iv["low"] - 1.0) < 1e-9 and abs(lr_iv["high"] - 1.0) < 1e-9:
            ignored.append(f"test:{tid}:neutral_lr")
            continue
        resolved_tests[tid] = (lr_iv, e_spec, st_label, ovs)

    # 2. Structural subsumption (subsumes_ids + superior_modality_supersedes)
    subsumed_by: dict[str, str] = {}
    for tid in sorted(resolved_tests.keys()):
        t = tests_by_id[tid]
        lr_iv = resolved_tests[tid][0]
        mu_t = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"]))
        for child_id in t.get("subsumes_ids", []):
            if child_id not in subsumed_by:
                subsumed_by[child_id] = tid
        if mu_t > 0.0:
            for inf_id in t.get("superior_modality_supersedes", []):
                if inf_id in resolved_tests:
                    inf_lr = resolved_tests[inf_id][0]
                    inf_mu = 0.5 * (math.log(inf_lr["low"]) + math.log(inf_lr["high"]))
                    if inf_mu < 0.0:
                        subsumed_by[inf_id] = tid

    # 3. Collect active red flags BEFORE subsumption + build active H-CCLR items
    active_red_flags: list[str] = []
    raw_items: list[dict[str, Any]] = []
    subsumed_log: list[dict[str, str]] = []

    if finding_results:
        for fid in sorted(finding_results.keys()):
            if fid not in findings_by_id:
                raise ValueError(f"Unknown finding_id '{fid}' for '{disease['id']}'")
            st = finding_results[fid]
            if st == "unknown":
                ignored.append(f"finding:{fid}:unknown")
                continue
            if st not in ("present", "absent"):
                raise ValueError(f"Invalid finding state '{st}' for '{fid}'")
            f = findings_by_id[fid]
            if st == "present" and f.get("is_red_flag"):
                active_red_flags.append(fid)
            if fid in subsumed_by:
                subsumed_log.append({"id": fid, "source_kind": "finding", "subsumed_by": subsumed_by[fid]})
                continue
            lr_raw = f.get("lr_pos") if st == "present" else f.get("lr_neg")
            if lr_raw is None:
                ignored.append(f"finding:{fid}:no_lr")
                continue
            lr_iv = {"low": float(lr_raw["low"]), "high": float(lr_raw["high"])}
            e_spec = 0.0
            for ov in f.get("spectrum_overrides", []):
                if not _modifier_matches(modifiers, ov):
                    continue
                if st == "absent" and ov.get("override_lr_neg"):
                    lr_iv = {"low": float(ov["override_lr_neg"]["low"]), "high": float(ov["override_lr_neg"]["high"])}
                    applied_overrides.append(f"finding:{fid}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")
                elif st == "present" and ov.get("override_lr_pos"):
                    lr_iv = {"low": float(ov["override_lr_pos"]["low"]), "high": float(ov["override_lr_pos"]["high"])}
                    applied_overrides.append(f"finding:{fid}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")
                elif ov.get("kappa_reliability") is not None or ov.get("epistemic_margin") is not None:
                    kappa = float(ov.get("kappa_reliability", 1.0))
                    mu_o = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"])) * kappa
                    s_o = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"])) * kappa
                    lr_iv = {"low": math.exp(mu_o - s_o), "high": math.exp(mu_o + s_o)}
                    e_spec += float(ov.get("epistemic_margin", 0.0))
                    applied_overrides.append(f"finding:{fid}:{ov['modifier_key']}={_fmt_mod_val(ov['modifier_value'])}")

            # MI-9: Altered sensorium / limited informant damps negative subjective LR-
            if informant_reliability == "limited_altered_sensorium" and f.get("kind") == "symptom" and st == "absent":
                kappa_inf = 0.45
                mu_i = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"])) * kappa_inf
                s_i = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"])) * kappa_inf
                lr_iv = {"low": math.exp(mu_i - s_i), "high": math.exp(mu_i + s_i)}
                e_spec += 0.20
                applied_overrides.append(f"finding:{fid}:informant_reliability=limited_altered_sensorium")

            mu = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"]))
            s = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"]))
            beta = SKJ_BETA_SEMIOLOGY
            grade = f.get("evidence_grade", "B")
            origin = f.get("evidence_origin", "cohort_study_dta")
            eta = GRADE_EPIST_ETA[grade]
            if origin == "expert_calibrated":
                eta = max(eta, GRADE_EPIST_ETA["C"])
            tier = f.get("axis_correlation_tier", "same_pathophysiology")
            raw_items.append({
                "source_kind": "finding",
                "id": fid,
                "state": st,
                "axis": f.get("independence_group", "semiology"),
                "r_g": AXIS_CORRELATION_MAP.get(tier, 0.55),
                "mu_tilde": beta * mu,
                "s_prime": beta * s,
                "eta": eta,
                "e_spec": e_spec,
                "lr_used": lr_iv,
                "beta": beta,
            })

    for tid in sorted(resolved_tests.keys()):
        if tid in subsumed_by:
            subsumed_log.append({"id": tid, "source_kind": "test", "subsumed_by": subsumed_by[tid]})
            continue
        t = tests_by_id[tid]
        lr_iv, e_spec, st_label, ovs = resolved_tests[tid]
        applied_overrides.extend(ovs)
        mu = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"]))
        s = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"]))
        beta = SKJ_BETA_GOLD if t.get("is_gold_standard") else SKJ_BETA_TEST
        grade = t.get("evidence_grade", "B")
        origin = t.get("evidence_origin", "cohort_study_dta")
        eta = GRADE_EPIST_ETA[grade]
        if origin == "expert_calibrated":
            eta = max(eta, GRADE_EPIST_ETA["C"])
        tier = t.get("axis_correlation_tier", "same_pathophysiology")
        raw_items.append({
            "source_kind": "test",
            "id": tid,
            "state": st_label,
            "axis": t.get("independence_group", tid),
            "r_g": AXIS_CORRELATION_MAP.get(tier, 0.55),
            "mu_tilde": beta * mu,
            "s_prime": beta * s,
            "eta": eta,
            "e_spec": e_spec,
            "lr_used": lr_iv,
            "beta": beta,
        })

    # Optional cross-cutting evidence items (e.g. HPI onset tempo in independent temporal_course axis)
    for ex_item in extra_evidence_items or []:
        lr_iv = {"low": float(ex_item["lr_used"]["low"]), "high": float(ex_item["lr_used"]["high"])}
        mu = 0.5 * (math.log(lr_iv["low"]) + math.log(lr_iv["high"]))
        s = 0.5 * (math.log(lr_iv["high"]) - math.log(lr_iv["low"]))
        beta = float(ex_item.get("beta", SKJ_BETA_SEMIOLOGY))
        eta = float(ex_item.get("eta", GRADE_EPIST_ETA["B"]))
        raw_items.append({
            "source_kind": ex_item.get("source_kind", "finding"),
            "id": ex_item["id"],
            "state": ex_item["state"],
            "axis": ex_item.get("axis", "temporal_course"),
            "r_g": float(ex_item.get("r_g", 0.0)),
            "mu_tilde": beta * mu,
            "s_prime": beta * s,
            "eta": eta,
            "e_spec": float(ex_item.get("e_spec", 0.0)),
            "lr_used": lr_iv,
            "beta": beta,
        })

    # 4. Aggregate per shared pathophysiological axis via Signed Kish L_p Norm
    by_axis: dict[str, list[dict[str, Any]]] = {}
    for it in raw_items:
        by_axis.setdefault(it["axis"], []).append(it)

    delta_l_mid = 0.0
    sum_sg_sq = 0.0
    sum_epist = 0.0
    applied_evidence: list[dict[str, Any]] = []
    axis_state: dict[str, tuple[float, float, float]] = {}

    for axis in sorted(by_axis.keys()):
        g_items = sorted(by_axis[axis], key=lambda x: (x["source_kind"], x["id"]))
        r_g = max(it["r_g"] for it in g_items)
        p_g = _kish_lp_exponent(r_g)

        pos_idx = [i for i, it in enumerate(g_items) if it["mu_tilde"] > 0.0]
        neg_idx = [i for i, it in enumerate(g_items) if it["mu_tilde"] < 0.0]

        m_pos, w_pos = _lp_norm_and_euler_weights([g_items[i]["mu_tilde"] for i in pos_idx], p_g)
        m_neg, w_neg = _lp_norm_and_euler_weights([abs(g_items[i]["mu_tilde"]) for i in neg_idx], p_g)
        axis_state[axis] = (m_pos, m_neg, r_g)

        w_effs = [1.0] * len(g_items)
        for k_pos, idx in enumerate(pos_idx):
            w_effs[idx] = w_pos[k_pos]
        for k_neg, idx in enumerate(neg_idx):
            w_effs[idx] = w_neg[k_neg]
        for idx, it in enumerate(g_items):
            if abs(it["mu_tilde"]) <= 1e-15:
                w_effs[idx] = 1.0

        m_g = m_pos - m_neg
        e_conf_g = r_g * min(m_pos, m_neg)

        # Delta-method correlated sampling variance within axis g
        ws = [w_effs[i] * g_items[i]["s_prime"] for i in range(len(g_items))]
        var_g = sum(x * x for x in ws)
        for i in range(len(ws)):
            for j in range(len(ws)):
                if i != j:
                    var_g += r_g * ws[i] * ws[j]
        sum_sg_sq += max(0.0, var_g)

        e_grade_g = sum(g_items[i]["eta"] * w_effs[i] * abs(g_items[i]["mu_tilde"]) for i in range(len(g_items)))
        e_spec_g = sum(w_effs[i] * g_items[i]["e_spec"] for i in range(len(g_items)))
        sum_epist += e_conf_g + e_grade_g + e_spec_g
        delta_l_mid += m_g

        for i, it in enumerate(g_items):
            applied_evidence.append({
                "source_kind": it["source_kind"],
                "id": it["id"],
                "state": it["state"],
                "independence_group": axis,
                "r_g": r_g,
                "beta_skj": it["beta"],
                "weight_euler": w_effs[i],
                "lr_used": it["lr_used"],
            })

    l_mid = l0_mid + delta_l_mid
    h_total = math.sqrt(h0_stat * h0_stat + sum_sg_sq) + h0_epist + sum_epist
    post_lo = sigmoid(l_mid - h_total)
    post_hi = sigmoid(l_mid + h_total)
    post_mid = sigmoid(l_mid)
    eff_bf = math.exp(max(-LOG_ODDS_CLAMP, min(LOG_ODDS_CLAMP, delta_l_mid)))

    return {
        "pretest_probability": pretest,
        "posterior_probability": {"low": post_lo, "high": post_hi},
        "posterior_mid": post_mid,
        "effective_bayes_factor": eff_bf,
        "l_mid": l_mid,
        "h_total": h_total,
        "applied_evidence": applied_evidence,
        "subsumed_evidence": subsumed_log,
        "ignored": sorted(ignored),
        "active_red_flags": sorted(set(active_red_flags)),
        "applied_spectrum_overrides": sorted(set(applied_overrides)),
        "axis_state": axis_state,
    }


# =============================================================================
# 5. CAPA 2 & 3: 4-ACTION CLU DECISION THEOREM + BLACKWELL CREDAL EVSI/ENBS
# =============================================================================

def invert_lr_to_se_sp(lr_pos: float, lr_neg: float) -> tuple[float, float] | None:
    if not (lr_pos > 1.0 + 1e-9 and lr_neg < 1.0 - 1e-9):
        return None
    denom = lr_pos - lr_neg
    sp = (lr_pos - 1.0) / denom
    se = (lr_pos * (1.0 - lr_neg)) / denom
    return se, sp


def _kish_marginal_log_lr(curr_mag: float, cand_mag: float, p_g: float) -> float:
    """Exact marginal gain ((curr^p + cand^p)^(1/p) - curr) on the same polarity of an axis."""
    if cand_mag <= 1e-15:
        return 0.0
    if curr_mag <= 1e-15 or p_g <= 1.0 + 1e-9:
        return cand_mag
    v_max = max(curr_mag, cand_mag)
    combined = v_max * (((curr_mag / v_max) ** p_g + (cand_mag / v_max) ** p_g) ** (1.0 / p_g))
    return max(0.0, combined - curr_mag)


def _extract_test_channels(
    item: dict[str, Any],
    source_kind: str,
    axis_state: dict[str, tuple[float, float, float]],
    modifiers: dict[str, Any],
) -> tuple[list[tuple[float, float]], list[tuple[float, float]], float, float, float, float] | None:
    """
    Returns (strata_pess, strata_opt, se_pess, sp_pess, se_opt, sp_opt)
    using the EXACT closed-form Kish L_p marginal shift on the item's pathophysiological axis.
    """
    beta = SKJ_BETA_SEMIOLOGY if source_kind == "finding" else (SKJ_BETA_GOLD if item.get("is_gold_standard") else SKJ_BETA_TEST)
    axis = item.get("independence_group", "semiology" if source_kind == "finding" else item["id"])
    tier = item.get("axis_correlation_tier", "same_pathophysiology")
    r_item = AXIS_CORRELATION_MAP.get(tier, 0.55)
    m_pos_curr, m_neg_curr, r_prev = axis_state.get(axis, (0.0, 0.0, 0.0))
    r_g = max(r_item, r_prev) if axis in axis_state else r_item
    p_g = _kish_lp_exponent(r_g)

    if source_kind == "test" and item.get("result_mode") in ("ordinal_strata", "continuous_cutoffs", "dynamic_delta") and item.get("strata"):
        strata = item["strata"]
        st_pess: list[tuple[float, float]] = []
        st_opt: list[tuple[float, float]] = []
        for st in strata:
            p1 = float(st["p_given_disease"])
            p0 = float(st["p_given_no_disease"])
            lo = float(st["sslr"]["low"])
            hi = float(st["sslr"]["high"])
            r_nom = p1 / max(1e-9, p0)
            is_neg_st = hi < 1.0 or r_nom < 1.0
            ov_list = list(st.get("spectrum_overrides", [])) + list(item.get("spectrum_overrides", []))
            for ov in ov_list:
                if not _modifier_matches(modifiers, ov):
                    continue
                if is_neg_st and ov.get("override_lr_neg"):
                    lo = float(ov["override_lr_neg"]["low"])
                    hi = float(ov["override_lr_neg"]["high"])
                elif (not is_neg_st) and ov.get("override_lr_pos"):
                    lo = float(ov["override_lr_pos"]["low"])
                    hi = float(ov["override_lr_pos"]["high"])
                elif ov.get("kappa_reliability") is not None:
                    kp = float(ov["kappa_reliability"])
                    mu_s = 0.5 * (math.log(lo) + math.log(hi)) * kp
                    sd_s = 0.5 * (math.log(hi) - math.log(lo)) * kp
                    lo, hi = math.exp(mu_s - sd_s), math.exp(mu_s + sd_s)
            if r_nom >= 1.0:
                d_p = _kish_marginal_log_lr(m_pos_curr, beta * max(0.0, math.log(lo)), p_g)
                d_o = _kish_marginal_log_lr(m_pos_curr, beta * max(0.0, math.log(hi)), p_g)
                r_pess, r_opt = math.exp(d_p), math.exp(d_o)
            else:
                d_p = _kish_marginal_log_lr(m_neg_curr, beta * max(0.0, -math.log(hi)), p_g)
                d_o = _kish_marginal_log_lr(m_neg_curr, beta * max(0.0, -math.log(lo)), p_g)
                r_pess, r_opt = math.exp(-d_p), math.exp(-d_o)
            st_pess.append((p0 * r_pess, p0))
            st_opt.append((p0 * r_opt, p0))
        s1_p = sum(x[0] for x in st_pess)
        s1_o = sum(x[0] for x in st_opt)
        if s1_p <= 1e-12 or s1_o <= 1e-12:
            return None
        st_pess = [(a / s1_p, b) for a, b in st_pess]
        st_opt = [(a / s1_o, b) for a, b in st_opt]

        se_p = sum(a for a, b in st_pess if a >= b)
        sp_p = sum(b for a, b in st_pess if a < b)
        se_o = sum(a for a, b in st_opt if a >= b)
        sp_o = sum(b for a, b in st_opt if a < b)
        if se_p + sp_p <= 1.0 + 1e-6:
            return None
        return st_pess, st_opt, se_p, sp_p, se_o, sp_o

    lr_p_raw = item.get("lr_pos")
    lr_n_raw = item.get("lr_neg")
    if not lr_p_raw or not lr_n_raw:
        return None
    lr_p_lo = float(lr_p_raw["low"])
    lr_p_hi = float(lr_p_raw["high"])
    lr_n_lo = float(lr_n_raw["low"])
    lr_n_hi = float(lr_n_raw["high"])
    for ov in item.get("spectrum_overrides", []):
        if not _modifier_matches(modifiers, ov):
            continue
        if ov.get("override_lr_neg"):
            lr_n_lo = float(ov["override_lr_neg"]["low"])
            lr_n_hi = float(ov["override_lr_neg"]["high"])
        if ov.get("override_lr_pos"):
            lr_p_lo = float(ov["override_lr_pos"]["low"])
            lr_p_hi = float(ov["override_lr_pos"]["high"])
        if ov.get("kappa_reliability") is not None:
            kp = float(ov["kappa_reliability"])
            mp, sp_l = 0.5 * (math.log(lr_p_lo) + math.log(lr_p_hi)) * kp, 0.5 * (math.log(lr_p_hi) - math.log(lr_p_lo)) * kp
            mn, sn_l = 0.5 * (math.log(lr_n_lo) + math.log(lr_n_hi)) * kp, 0.5 * (math.log(lr_n_hi) - math.log(lr_n_lo)) * kp
            lr_p_lo, lr_p_hi = math.exp(mp - sp_l), math.exp(mp + sp_l)
            lr_n_lo, lr_n_hi = math.exp(mn - sn_l), math.exp(mn + sn_l)

    # MI-5: Support inverse / excluding findings (LR+ < 1, LR- > 1) by symmetric Blackwell channel inversion
    if lr_p_hi < 1.0 and lr_n_lo > 1.0:
        lr_p_lo, lr_p_hi, lr_n_lo, lr_n_hi = lr_n_lo, lr_n_hi, lr_p_lo, lr_p_hi

    r_p_pess = math.exp(_kish_marginal_log_lr(m_pos_curr, beta * max(0.0, math.log(lr_p_lo)), p_g))
    r_p_opt = math.exp(_kish_marginal_log_lr(m_pos_curr, beta * max(0.0, math.log(lr_p_hi)), p_g))
    r_n_pess = math.exp(-_kish_marginal_log_lr(m_neg_curr, beta * max(0.0, -math.log(lr_n_hi)), p_g))
    r_n_opt = math.exp(-_kish_marginal_log_lr(m_neg_curr, beta * max(0.0, -math.log(lr_n_lo)), p_g))

    ch_p = invert_lr_to_se_sp(r_p_pess, r_n_pess)
    ch_o = invert_lr_to_se_sp(r_p_opt, r_n_opt)
    if ch_p is None and ch_o is None:
        return None
    if ch_p is None:
        ch_p = ch_o
    if ch_o is None:
        ch_o = ch_p
    se_p, sp_p = ch_p
    se_o, sp_o = ch_o
    st_pess = [(se_p, 1.0 - sp_p), (1.0 - se_p, sp_p)]
    st_opt = [(se_o, 1.0 - sp_o), (1.0 - se_o, sp_o)]
    return st_pess, st_opt, se_p, sp_p, se_o, sp_o


def evsi_multistratum_point(p: float, strata: list[tuple[float, float]], l_fn: float, l_fp: float) -> float:
    r_no_test = min(p * l_fn, (1.0 - p) * l_fp)
    r_with_test = sum(min(p * p1 * l_fn, (1.0 - p) * p0 * l_fp) for p1, p0 in strata)
    diff = r_no_test - r_with_test
    return 0.0 if diff <= 1e-12 else diff


def evsi_multistratum_credal_integral(
    p_lo: float,
    p_hi: float,
    strata: list[tuple[float, float]],
    l_fn: float,
    l_fp: float,
) -> float:
    """Exact analytical integral of piecewise-linear multi-stratum EVSI over [p_lo, p_hi]."""
    if p_hi - p_lo < 1e-12:
        return evsi_multistratum_point(p_lo, strata, l_fn, l_fp)

    bps: list[float] = [p_lo, p_hi]
    p_star = l_fp / (l_fn + l_fp)
    if p_lo < p_star < p_hi:
        bps.append(p_star)
    for p1, p0 in strata:
        denom = p1 * l_fn + p0 * l_fp
        if denom > 1e-15:
            pj = (p0 * l_fp) / denom
            if p_lo < pj < p_hi:
                bps.append(pj)
    bps.sort()

    area = 0.0
    for i in range(len(bps) - 1):
        a, b = bps[i], bps[i + 1]
        if b - a <= 1e-15:
            continue
        fa = evsi_multistratum_point(a, strata, l_fn, l_fp)
        fb = evsi_multistratum_point(b, strata, l_fn, l_fp)
        area += 0.5 * (b - a) * (fa + fb)
    return area / (p_hi - p_lo)


def resolve_loss_stakes(
    disease: dict[str, Any],
    setting: str,
    active_red_flags: list[str],
    rx_line_harm_full_clu: float | None = None,
    rx_line_harm_emp_clu: float | None = None,
    abcde_critical: bool = False,
) -> dict[str, float]:
    clp = disease["clinical_loss_profile"]
    l_fn_map = clp["l_fn_clu_by_setting"]
    l_fn = float(l_fn_map.get(setting, next(iter(l_fn_map.values()))))

    delay_map = clp["delay_rate_per_hour_by_setting"]
    delay_rate = float(delay_map.get(setting, next(iter(delay_map.values()))))
    acute_flags = set(clp.get("acute_instability_red_flag_ids", []))
    acute_rate = clp.get("acute_instability_delay_rate_per_hour")
    has_acute_instability = any(f in acute_flags for f in active_red_flags) or (
        abcde_critical and acute_rate is not None and float(acute_rate) > 0.0
    )
    if has_acute_instability and acute_rate is not None:
        delay_rate = max(delay_rate, float(acute_rate))

    tx_full = float(rx_line_harm_full_clu) if rx_line_harm_full_clu is not None else float(clp["default_tx_harm_full_clu"])
    tx_emp = float(rx_line_harm_emp_clu) if rx_line_harm_emp_clu is not None else float(clp["default_tx_harm_emp_clu"])
    l_fp_full = max(0.2, tx_full + float(clp["l_anchor_full_clu"]))
    l_fp_emp = max(0.05, min(l_fp_full * 0.85, tx_emp + float(clp["l_anchor_emp_clu"])))
    gamma_stop = float(clp.get("gamma_stop", 1.0))

    # Default clinical horizon for parallel-treatment delay discount
    scen = next((s for s in disease.get("treatment_schemes", []) if setting in s["care_settings"]), None)
    if scen is None and disease.get("treatment_schemes"):
        scen = disease["treatment_schemes"][0]
    horizon_hours = 24.0 * float(scen["default_horizon_days"]) if scen else 168.0

    return {
        "l_fn": l_fn,
        "l_fp_full": l_fp_full,
        "l_fp_emp": l_fp_emp,
        "p_star": l_fp_full / (l_fn + l_fp_full),
        "delay_rate_per_hour": delay_rate,
        "fn_k": float(clp.get("fn_catastrophic_k", 70.0)),
        "fp_k": float(clp.get("fp_catastrophic_k", 45.0)),
        "gamma_stop": gamma_stop,
        "horizon_hours": horizon_hours,
        "has_acute_instability": 1.0 if has_acute_instability else 0.0,
    }


def _hurwicz_pascal(l_low: float, l_high: float, k_star: float) -> tuple[float, float]:
    delta = max(0.0, l_high - l_low)
    lam = 0.50 + 0.45 * min(1.0, k_star / 100.0) * (delta / (delta + KAPPA_LAMBDA_CLU))
    return l_low + lam * delta, lam


def compute_4_action_cuts_nominal(
    se: float,
    sp: float,
    l_test: float,
    tau_hours: float,
    stakes: dict[str, float],
) -> dict[str, Any]:
    """Exact closed-form endogenous cuts (T_test, T_emp, T_conf, p_star) for the 4 Clinical Pascal bandanas."""
    l_fn = stakes["l_fn"]
    l_fp = stakes["l_fp_full"]
    l_fp_emp = stakes["l_fp_emp"]
    gamma = stakes["gamma_stop"]
    l_delay = l_fn * (1.0 - math.exp(-stakes["delay_rate_per_hour"] * tau_hours))
    p_star = stakes["p_star"]

    # T_test_wait (a0 <-> a_wait)
    den_tw = se * (l_fn - l_delay) + (1.0 - sp) * l_fp
    t_test_wait = ((1.0 - sp) * l_fp + l_test) / den_tw if den_tw > 1e-12 else 1.0

    # T_emp (a_wait <-> a_emp)
    den_emp = se * l_delay + (1.0 - se) * (1.0 - gamma) * l_fn + sp * l_fp_emp
    t_emp_raw = (sp * l_fp_emp) / den_emp if den_emp > 1e-12 else 1.0

    # T_conf (a_emp <-> a1)
    den_conf = sp * (l_fp - l_fp_emp) + (1.0 - se) * gamma * l_fn
    t_conf_emp = (sp * (l_fp - l_fp_emp) - l_test) / den_conf if den_conf > 1e-12 else 0.0

    # T_treat_wait (a_wait <-> a1 when a_emp is dominated)
    den_trw = sp * l_fp + (1.0 - se) * l_fn + se * l_delay
    t_treat_wait = (sp * l_fp - l_test) / den_trw if den_trw > 1e-12 else 0.0

    # T_test_emp (a0 <-> a_emp when a_wait is dominated in hyperacute regime)
    den_te = se * l_fn + (1.0 - sp) * l_fp + sp * l_fp_emp
    t_test_emp = ((1.0 - sp) * l_fp + sp * l_fp_emp + l_test) / den_te if den_te > 1e-12 else 1.0

    # Determine active regime of lower envelope
    if t_test_wait >= t_treat_wait and t_test_emp >= t_conf_emp:
        # Testing never optimal -> direct binary cut at p_star
        return {
            "regime": "NO_TEST_BINARY_CUT",
            "p_star": p_star,
            "t_test": p_star,
            "t_emp": None,
            "t_conf": p_star,
            "l_delay_clu": l_delay,
        }
    if t_emp_raw >= t_treat_wait:
        # Non-time-critical regime: Guardián Clínico (a_emp) is strictly dominated (empty)
        return {
            "regime": "NON_TIME_CRITICAL_3_ZONES",
            "p_star": p_star,
            "t_test": max(0.0, min(1.0, t_test_wait)),
            "t_emp": None,
            "t_conf": max(0.0, min(1.0, t_treat_wait)),
            "l_delay_clu": l_delay,
        }
    if t_emp_raw <= t_test_wait:
        # Hyperacute regime: Rastreador-wait (a_wait) is strictly dominated; direct Mint -> Crimson -> Blue
        return {
            "regime": "HYPERACUTE_DIRECT_EMPIRIC",
            "p_star": p_star,
            "t_test": max(0.0, min(1.0, t_test_emp)),
            "t_emp": max(0.0, min(1.0, t_test_emp)),
            "t_conf": max(0.0, min(1.0, t_conf_emp)),
            "l_delay_clu": l_delay,
        }
    return {
        "regime": "FULL_4_ZONES",
        "p_star": p_star,
        "t_test": max(0.0, min(1.0, t_test_wait)),
        "t_emp": max(0.0, min(1.0, t_emp_raw)),
        "t_conf": max(0.0, min(1.0, t_conf_emp)),
        "l_delay_clu": l_delay,
    }


def compute_candidate_voi_1step(
    posterior: dict[str, float],
    treating_now: bool,
    item: dict[str, Any],
    source_kind: str,
    axis_state: dict[str, tuple[float, float, float]],
    modifiers: dict[str, Any],
    stakes: dict[str, float],
) -> dict[str, Any] | None:
    ch = _extract_test_channels(item, source_kind, axis_state, modifiers)
    if ch is None:
        return None
    st_pess, st_opt, se_p, sp_p, se_o, sp_o = ch
    l_fn = stakes["l_fn"]
    l_fp = stakes["l_fp_full"]

    v_lo = evsi_multistratum_credal_integral(posterior["low"], posterior["high"], st_pess, l_fn, l_fp)
    v_hi = evsi_multistratum_credal_integral(posterior["low"], posterior["high"], st_opt, l_fn, l_fp)
    if v_lo > v_hi:
        v_lo, v_hi = v_hi, v_lo
    delta_v = max(0.0, v_hi - v_lo)
    grade = item.get("evidence_grade", "B")
    lam_t = 0.50 + GRADE_CAT_WEIGHT[grade] * (delta_v / (delta_v + KAPPA_LAMBDA_CLU))
    evsi_pascal = lam_t * v_lo + (1.0 - lam_t) * v_hi

    if source_kind == "finding":
        tau_h = 0.02
        c_proc = BASE_PROCEDURAL_CLU["bedside_sign"]
        invasiveness = "non_invasive"
    else:
        tau_h = float(item.get("turnaround_hours", 1.0))
        invasiveness = item.get("invasiveness", "non_invasive")
        c_proc = float(item.get("procedural_harm_clu", BASE_PROCEDURAL_CLU[invasiveness]))

    p_bar = 0.5 * (posterior["low"] + posterior["high"])
    if treating_now:
        delay_frac = min(1.0, max(0.0, tau_h / max(1.0, stakes["horizon_hours"])))
        eff = 1.0 - delay_frac
        enbs_lo = v_lo * eff - c_proc
        enbs_hi = v_hi * eff - c_proc
        enbs_pascal = evsi_pascal * eff - c_proc
        burden_clu = c_proc + evsi_pascal * delay_frac
    else:
        c_delay = p_bar * l_fn * (1.0 - math.exp(-stakes["delay_rate_per_hour"] * tau_h))
        burden_clu = c_proc + c_delay
        enbs_lo = v_lo - burden_clu
        enbs_hi = v_hi - burden_clu
        enbs_pascal = evsi_pascal - burden_clu

    se_mid = 0.5 * (se_p + se_o)
    sp_mid = 0.5 * (sp_p + sp_o)
    q_pos = p_bar * se_mid + (1.0 - p_bar) * (1.0 - sp_mid)

    return {
        "source_kind": source_kind,
        "id": item["id"],
        "name": item["name"],
        "turnaround_hours": tau_h,
        "invasiveness": invasiveness,
        "evsi_interval_clu": {"low": v_lo, "high": v_hi},
        "evsi_pascal_clu": evsi_pascal,
        "test_burden_clu": burden_clu,
        "enbs_interval_clu": {"low": enbs_lo, "high": enbs_hi},
        "enbs_1step_clu": enbs_pascal,
        "enbs_2step_clu": enbs_pascal,
        "enbs_per_hour_clu": enbs_pascal / max(0.02, tau_h),
        "delta_net_benefit": evsi_pascal / max(1e-6, l_fn),
        "predicted_p_pos": q_pos,
        "is_actionable": enbs_pascal > 0.0,
        "_se_p": se_p,
        "_sp_p": sp_p,
        "_se_o": se_o,
        "_sp_o": sp_o,
        "_c_proc": c_proc,
    }


def evaluate_hypothesis_v2(
    disease: dict[str, Any],
    setting: str,
    test_results: dict[str, Any],
    finding_results: dict[str, str] | None = None,
    patient_modifiers: dict[str, Any] | None = None,
    criteria_answers: dict[str, str] | None = None,
    pretest_override: dict[str, float] | None = None,
    rx_line_harm_full_clu: float | None = None,
    rx_line_harm_emp_clu: float | None = None,
    cube_version: str = CUBE_VERSION,
    age_years: float | None = None,
    informant_reliability: str = "unknown",
    abcde_critical: bool = False,
    extra_evidence_items: list[dict[str, Any]] | None = None,
    *,
    skip_voi: bool = False,
    skip_audit: bool = False,
) -> dict[str, Any]:
    modifiers = dict(patient_modifiers or {})
    hc = run_hcclr(
        disease,
        setting,
        test_results,
        finding_results,
        modifiers,
        pretest_override,
        age_years=age_years,
        informant_reliability=informant_reliability,
        extra_evidence_items=extra_evidence_items,
    )
    posterior = hc["posterior_probability"]
    active_red_flags = hc["active_red_flags"]
    stakes = resolve_loss_stakes(
        disease,
        setting,
        active_red_flags,
        rx_line_harm_full_clu,
        rx_line_harm_emp_clu,
        abcde_critical=abcde_critical,
    )

    # Check definitional gate & gold standard confirmation from criteria_answers
    dgate = disease.get("definitional_gate")
    c_ans = dict(criteria_answers or {})
    gold_confirmed = False
    definitional_excluded = False
    missing_definitional: list[str] = []
    if dgate:
        for gid in dgate.get("gold_standard_item_ids", []):
            if c_ans.get(gid) == "true":
                gold_confirmed = True
        if not gold_confirmed:
            for req_id in dgate.get("required_item_ids", []):
                ans = c_ans.get(req_id, "unknown")
                if ans == "false":
                    definitional_excluded = True
                elif ans != "true":
                    missing_definitional.append(req_id)

    if gold_confirmed:
        posterior = {"low": max(posterior["low"], 0.95), "high": max(posterior["high"], 0.99)}

    # Collect unperformed discriminative tests available in setting (excluding tests already subsumed by done tests!)
    tests_by_id = {t["id"]: t for t in disease.get("hypothesis_validation_tests", [])}
    done_tests = {tid for tid, v in test_results.items() if v not in ("not_done", "unknown", "indeterminate", None)}
    done_findings = {fid for fid, v in (finding_results or {}).items() if v in ("present", "absent")}
    subsumed_by_done = {
        sid
        for tid in done_tests
        if tid in tests_by_id
        for sid in tests_by_id[tid].get("subsumes_ids", [])
    }

    avail_tests = [
        t for t in disease.get("hypothesis_validation_tests", [])
        if t["id"] not in done_tests
        and t["id"] not in subsumed_by_done
        and setting in t["care_settings"]
        and not (t["lr_pos"]["high"] <= 1.0001 and t["lr_neg"]["low"] >= 0.9999)
    ]

    # 4-Action CLU Credal Optimization on coherent vertices V = {p_lo, p_hi} x {theta_pess, theta_opt}
    p_lo, p_hi = posterior["low"], posterior["high"]
    l_fn = stakes["l_fn"]
    l_fp = stakes["l_fp_full"]
    l_fp_emp = stakes["l_fp_emp"]
    gamma = stakes["gamma_stop"]
    fn_k = stakes["fn_k"]
    fp_k = stakes["fp_k"]

    action_specs: list[dict[str, Any]] = []

    def add_action(aid: str, kind: str, decision_map: str, test_id: str | None, vertex_losses: list[float], k_star: float) -> None:
        lo_v = min(vertex_losses)
        hi_v = max(vertex_losses)
        j_p, lam = _hurwicz_pascal(lo_v, hi_v, k_star)
        action_specs.append({
            "action_id": aid,
            "kind": kind,
            "decision": decision_map,
            "test_id": test_id,
            "L_low": lo_v,
            "L_high": hi_v,
            "lambda": lam,
            "J_pascal": j_p,
            "minimax_regret": 0.0,
            "_vertices": vertex_losses,
        })

    # Vertices order: (p_lo, pess), (p_lo, opt), (p_hi, pess), (p_hi, opt)
    add_action("a0_exclude", "EXCLUDE", "RULED_OUT_EXCLUDE", None, [p_lo * l_fn, p_lo * l_fn, p_hi * l_fn, p_hi * l_fn], fn_k)
    add_action("a1_confirm", "CONFIRM", "RULED_IN_TREAT", None, [(1.0 - p_lo) * l_fp, (1.0 - p_lo) * l_fp, (1.0 - p_hi) * l_fp, (1.0 - p_hi) * l_fp], fp_k)

    test_channel_cache: dict[str, tuple[float, float, float, float, float, float]] = {}
    for t in avail_tests:
        ch = _extract_test_channels(t, "test", hc["axis_state"], modifiers)
        if ch is None:
            continue
        _, _, se_p, sp_p, se_o, sp_o = ch
        tau_h = float(t["turnaround_hours"])
        l_test = float(t.get("procedural_harm_clu", BASE_PROCEDURAL_CLU[t["invasiveness"]]))
        l_delay = l_fn * (1.0 - math.exp(-stakes["delay_rate_per_hour"] * tau_h))
        test_channel_cache[t["id"]] = (se_p, sp_p, se_o, sp_o, l_test, tau_h)

        v_wait: list[float] = []
        v_emp: list[float] = []
        for p_v in (p_lo, p_hi):
            for (se_v, sp_v) in ((se_p, sp_p), (se_o, sp_o)):
                lw = l_test + p_v * ((1.0 - se_v) * l_fn + se_v * l_delay) + (1.0 - p_v) * (1.0 - sp_v) * l_fp
                le = l_test + p_v * (1.0 - se_v) * gamma * l_fn + (1.0 - p_v) * ((1.0 - sp_v) * l_fp + sp_v * l_fp_emp)
                v_wait.append(lw)
                v_emp.append(le)
        add_action(f"a_wait:{t['id']}", "WAIT_AND_TEST", "TEST_TO_VALIDATE", t["id"], v_wait, max(fn_k, fp_k))
        # Only add empiric action if delay loss > 0 (meaningful time-criticality)
        if l_delay > 1e-6:
            add_action(f"a_emp:{t['id']}", "EMPIRIC_AND_TEST", "EMPIRIC_TREAT_AND_TEST", t["id"], v_emp, max(fn_k, fp_k))

    # Coherent Minimax Regret across the 4 shared vertices
    for a in action_specs:
        mr = 0.0
        for b in action_specs:
            if a["action_id"] == b["action_id"]:
                continue
            for v_idx in range(4):
                diff = a["_vertices"][v_idx] - b["_vertices"][v_idx]
                if diff > mr:
                    mr = diff
        a["minimax_regret"] = mr

    action_specs.sort(key=lambda x: (x["J_pascal"], x["minimax_regret"], x["action_id"]))
    best = action_specs[0]

    # Strict interval dominance check
    strict_dom = len(action_specs) > 1 and all(best["L_high"] < other["L_low"] for other in action_specs[1:])
    reason_code = "CLU_STRICT_INTERVAL_DOMINANCE" if strict_dom else "CLU_MIN_PASCALIAN_LOSS"

    # Ambiguity VOI tie-break (exact mirror of PASCAL-Rx v2.1: 0.50 / 0.80 CLU)
    if best["kind"] in ("EXCLUDE", "CONFIRM") and best["minimax_regret"] > VOI_REGRET_THRESHOLD_CLU:
        test_acts = [a for a in action_specs if a["kind"] in ("WAIT_AND_TEST", "EMPIRIC_AND_TEST")]
        if test_acts and (test_acts[0]["J_pascal"] - best["J_pascal"]) < VOI_AMBIGUITY_GAP_CLU:
            best = test_acts[0]
            reason_code = "CLU_AMBIGUITY_VOI_TIE_VALIDATE"

    decision = best["decision"]

    # Apply Capa 0 Hard Clinical Guardrails
    non_temporal_applied = [ae for ae in hc["applied_evidence"] if not str(ae["id"]).startswith("hpi_temporal_course:")]
    is_zero_evidence = (len(non_temporal_applied) == 0) and (not gold_confirmed) and (not definitional_excluded)
    if gold_confirmed:
        decision = "RULED_IN_TREAT"
        reason_code = "DEFINITIONAL_GOLD_STANDARD_CONFIRMED"
    elif definitional_excluded:
        decision = "RULED_OUT_EXCLUDE"
        reason_code = "DEFINITIONAL_EXCLUSION"
    elif is_zero_evidence:
        decision = "TEST_TO_VALIDATE"
        reason_code = "ZERO_EVIDENCE_INITIAL_WORKUP"
    elif decision == "RULED_IN_TREAT" and missing_definitional:
        emp_acts = [a for a in action_specs if a["kind"] == "EMPIRIC_AND_TEST"]
        wait_acts = [a for a in action_specs if a["kind"] == "WAIT_AND_TEST"]
        if emp_acts and (not wait_acts or emp_acts[0]["J_pascal"] < wait_acts[0]["J_pascal"]):
            decision = "EMPIRIC_TREAT_AND_TEST"
        else:
            decision = "TEST_TO_VALIDATE"
        reason_code = "AWAITING_DEFINITIONAL_CRITERION"

    # Capa 0B: Coarse-Evidence & Weak Non-Red-Flag Empiric-Red Specificity Gate (anti-alarm-fatigue)
    if (
        (not gold_confirmed)
        and (not definitional_excluded)
        and (not is_zero_evidence)
        and decision == "EMPIRIC_TREAT_AND_TEST"
        and len(active_red_flags) == 0
        and (not abcde_critical)
        and len(done_tests) == 0
    ):
        all_coarse_only = len(non_temporal_applied) > 0 and all(str(ae["id"]).startswith("coarse_symptom:") for ae in non_temporal_applied)
        weak_single_non_rf = False
        non_temporal_log_bf = 0.0
        all_coarse_or_weak = len(non_temporal_applied) > 0
        for ae in non_temporal_applied:
            ae_log_bf = (
                float(ae["beta_skj"]) * float(ae["weight_euler"]) * 0.5 * (math.log(float(ae["lr_used"]["low"])) + math.log(float(ae["lr_used"]["high"])))
            )
            non_temporal_log_bf += ae_log_bf
            if (not str(ae["id"]).startswith("coarse_symptom:")) and math.exp(ae_log_bf) >= 1.8:
                all_coarse_or_weak = False
        non_temporal_bf = math.exp(non_temporal_log_bf)
        if len(non_temporal_applied) == 1:
            weak_single_non_rf = non_temporal_bf < 2.0
        multi_weak_non_rf = all_coarse_or_weak and non_temporal_bf < 2.5
        emp_anchor_tid = best["test_id"] or next((a["test_id"] for a in action_specs if a["kind"] == "EMPIRIC_AND_TEST"), None)
        emp_anchor_t_emp: float | None = None
        if emp_anchor_tid and emp_anchor_tid in test_channel_cache:
            se_p, sp_p, se_o, sp_o, l_test, tau_h = test_channel_cache[emp_anchor_tid]
            emp_anchor_t_emp = compute_4_action_cuts_nominal(0.5 * (se_p + se_o), 0.5 * (sp_p + sp_o), l_test, tau_h, stakes)["t_emp"]
        epistemic_width_only_red = (emp_anchor_t_emp is not None) and (hc["posterior_mid"] < emp_anchor_t_emp) and (non_temporal_bf < 3.0)
        if all_coarse_only or weak_single_non_rf or multi_weak_non_rf or epistemic_width_only_red:
            decision = "TEST_TO_VALIDATE"
            reason_code = "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR"

    treating_now = decision in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")

    # Capa 3: Unified Blackwell Credal EVSI / ENBS (1-step + 2-step Bellman for tests, 1-step for signs)
    next_tests_raw: list[dict[str, Any]] = []
    next_findings_raw: list[dict[str, Any]] = []
    if not skip_voi:
        for t in avail_tests:
            v1 = compute_candidate_voi_1step(posterior, treating_now, t, "test", hc["axis_state"], modifiers, stakes)
            if v1 is not None:
                next_tests_raw.append(v1)

        # 2-Step Bellman Lookahead for sequential protocols (e.g. HRCT -> BAL only if HRCT+)
        if len(next_tests_raw) >= 2:
            for v1 in next_tests_raw:
                tid = v1["id"]
                hc_pos = run_hcclr(
                    disease, setting, {**test_results, tid: "positive"}, finding_results, modifiers, pretest_override,
                    age_years=age_years, informant_reliability=informant_reliability, extra_evidence_items=extra_evidence_items,
                )
                hc_neg = run_hcclr(
                    disease, setting, {**test_results, tid: "negative"}, finding_results, modifiers, pretest_override,
                    age_years=age_years, informant_reliability=informant_reliability, extra_evidence_items=extra_evidence_items,
                )
                best_after_pos = 0.0
                best_after_neg = 0.0
                for other in avail_tests:
                    if other["id"] == tid:
                        continue
                    vp = compute_candidate_voi_1step(hc_pos["posterior_probability"], treating_now, other, "test", hc_pos["axis_state"], modifiers, stakes)
                    vn = compute_candidate_voi_1step(hc_neg["posterior_probability"], treating_now, other, "test", hc_neg["axis_state"], modifiers, stakes)
                    if vp and vp["enbs_1step_clu"] > best_after_pos:
                        best_after_pos = vp["enbs_1step_clu"]
                    if vn and vn["enbs_1step_clu"] > best_after_neg:
                        best_after_neg = vn["enbs_1step_clu"]
                q_pos = v1["predicted_p_pos"]
                v1["enbs_2step_clu"] = v1["enbs_1step_clu"] + q_pos * best_after_pos + (1.0 - q_pos) * best_after_neg

        next_tests_raw.sort(key=lambda x: (-x["enbs_2step_clu"], -x["enbs_1step_clu"], x["id"]))

        for f in disease.get("signs_and_symptoms", []):
            if f["id"] in done_findings or f["id"] in subsumed_by_done:
                continue
            v1 = compute_candidate_voi_1step(posterior, treating_now, f, "finding", hc["axis_state"], modifiers, stakes)
            if v1 is not None:
                next_findings_raw.append(v1)
        next_findings_raw.sort(key=lambda x: (-x["enbs_1step_clu"], x["id"]))

    # Compute nominal 3 cuts (T_test, T_emp, T_conf) anchored on best candidate test (or p_star if none)
    anchor_tid = best["test_id"] or (next_tests_raw[0]["id"] if next_tests_raw else (avail_tests[0]["id"] if (skip_voi and avail_tests) else None))
    if anchor_tid and anchor_tid in test_channel_cache:
        se_p, sp_p, se_o, sp_o, l_test, tau_h = test_channel_cache[anchor_tid]
        clu_cuts = compute_4_action_cuts_nominal(0.5 * (se_p + se_o), 0.5 * (sp_p + sp_o), l_test, tau_h, stakes)
        clu_cuts["anchor_test_id"] = anchor_tid
    else:
        clu_cuts = {
            "regime": "NO_TEST_BINARY_CUT",
            "p_star": stakes["p_star"],
            "t_test": stakes["p_star"],
            "t_emp": None,
            "t_conf": stakes["p_star"],
            "l_delay_clu": 0.0,
            "anchor_test_id": None,
        }

    # Build 4-Bandana Clinical Pascal Badge (with persistent urgency + zero-evidence + definitional gate clarity)
    spec = PASCAL_BADGE_MAP[decision]
    p_lo_pct = round1_half_up(posterior["low"] * 100.0)
    p_hi_pct = round1_half_up(posterior["high"] * 100.0)
    t_test_pct = round1_half_up(clu_cuts["t_test"] * 100.0)
    t_emp_pct = round1_half_up(clu_cuts["t_emp"] * 100.0) if clu_cuts["t_emp"] is not None else None
    t_conf_pct = round1_half_up(clu_cuts["t_conf"] * 100.0)
    width_pct = round1_half_up(max(0.0, p_hi_pct - p_lo_pct))
    is_urgent_confirmed = (decision == "RULED_IN_TREAT") and (stakes["delay_rate_per_hour"] >= 0.05 or stakes["has_acute_instability"] > 0.5)

    top_next = next_tests_raw[0]["name"] if next_tests_raw else (next_findings_raw[0]["name"] if next_findings_raw else None)
    def_gate = disease.get("definitional_gate") or {}
    def_crit_id = def_gate.get("criteria_id")
    def_label_by_id: dict[str, str] = {}
    for c_spec in disease.get("diagnostic_criteria") or []:
        if c_spec.get("id") == def_crit_id:
            for it in c_spec.get("items") or []:
                if it.get("id") and it.get("label"):
                    def_label_by_id[str(it["id"])] = str(it["label"])
    missing_def_sorted = sorted(missing_definitional)
    missing_def_labels = [def_label_by_id.get(mid, mid) for mid in missing_def_sorted]

    if reason_code == "ZERO_EVIDENCE_INITIAL_WORKUP":
        action_summary = f"Ingresá signos o estudios iniciales (próximo paso sugerido: {top_next or 'examen clínico'})."
    elif reason_code == "COARSE_EVIDENCE_AWAITING_DISCRIMINATOR":
        action_summary = f"Evidencia clínica basal [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%]: caracterizar signos discriminadores o solicitar {top_next or 'evaluación clínica'} antes de escalar a empírico."
    elif reason_code == "AWAITING_DEFINITIONAL_CRITERION":
        extra_next = f" · Estudio sugerido: {top_next}" if top_next else ""
        action_summary = f"Alta sospecha [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%], pero requiere confirmar criterio(s) definitorio(s): {'; '.join(missing_def_labels)}{extra_next}."
    elif decision == "RULED_OUT_EXCLUDE":
        action_summary = f"Probabilidad [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%] bajo corte CLU ({t_test_pct:.1f}%): explorar diferenciales."
    elif decision == "RULED_IN_TREAT":
        urg_txt = " [URGENTE]" if is_urgent_confirmed else ""
        action_summary = f"Diagnóstico sustentado{urg_txt} [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%] (> {t_conf_pct:.1f}%): pasar a líneas terapéuticas y Concomitant Pascal."
    elif decision == "EMPIRIC_TREAT_AND_TEST":
        action_summary = f"Asimetría de Pascal [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%]: iniciar empírico hoy y confirmar con {top_next or 'estudio confirmatorio'}."
    else:
        action_summary = f"Zona de validación [{p_lo_pct:.1f}%-{p_hi_pct:.1f}%] (meta confirmación >= {t_conf_pct:.1f}%): próximo paso de mayor impacto -> {top_next or 'reevaluación clínica'}."

    pascal_badge = {
        "level_id": spec["level_id"],
        "title_es": spec["title_es"],
        "subtitle_es": spec["subtitle_es"],
        "action_summary_es": action_summary,
        "bandana_color": spec["bandana_color"],
        "color_hex": spec["color_hex"],
        "bg_tint_hex": spec["bg_tint_hex"],
        "posture_id": spec["posture_id"],
        "asset_key": spec["asset_key"],
        "probability_interval_pct": {"low": p_lo_pct, "high": p_hi_pct},
        "threshold_markers_pct": {"test": t_test_pct, "emp": t_emp_pct, "conf": t_conf_pct},
        "certainty_width_pct": width_pct,
        "active_red_flags": active_red_flags,
        "has_red_flag_alert": len(active_red_flags) > 0,
        "is_urgent_confirmed": is_urgent_confirmed,
        "is_zero_evidence": is_zero_evidence,
        "missing_definitional_items": sorted(missing_definitional),
    }

    def strip_internal(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        return [{k: v for k, v in r.items() if not k.startswith("_")} for r in rows]

    action_evals_clean = strip_internal(action_specs)
    next_tests_clean = strip_internal(next_tests_raw)
    next_findings_clean = strip_internal(next_findings_raw)

    audit = (
        {
            "engine_version": ENGINE_VERSION,
            "cube_version": cube_version,
            "schema_version": SCHEMA_VERSION,
            "pascal_rx_contract_version": PASCAL_RX_CONTRACT_VERSION,
            "output_sha256_prefix": "skipped_stage1",
        }
        if skip_audit
        else compute_audit_envelope(
            {
                "kind": "hypothesis_v2",
                "disease_id": disease["id"],
                "setting": setting,
                "decision": decision,
                "reason": reason_code,
                "badge": pascal_badge["level_id"],
                "p_lo": fmt6(posterior["low"]),
                "p_mid": fmt6(hc["posterior_mid"]),
                "p_hi": fmt6(posterior["high"]),
                "t_test": fmt6(clu_cuts["t_test"]),
                "t_emp": fmt6(clu_cuts["t_emp"]) if clu_cuts["t_emp"] is not None else "null",
                "t_conf": fmt6(clu_cuts["t_conf"]),
                "top_test": next_tests_clean[0]["id"] if next_tests_clean else "none",
                "top_enbs2": fmt6(next_tests_clean[0]["enbs_2step_clu"]) if next_tests_clean else "0.000000",
            },
            cube_version=cube_version,
        )
    )

    active_rf_set = set(active_red_flags)
    stat_filtered: list[dict[str, Any]] = []
    if not is_zero_evidence:
        for sa in disease.get("mandatory_stat_actions", []):
            if sa.get("trigger_red_flag_ids"):
                if any(rf in active_rf_set for rf in sa["trigger_red_flag_ids"]):
                    stat_filtered.append(sa)
            elif isinstance(sa.get("trigger_min_posterior"), (int, float)):
                if hc["posterior_mid"] >= float(sa["trigger_min_posterior"]):
                    stat_filtered.append(sa)
            else:
                stat_filtered.append(sa)

    return {
        "disease_id": disease["id"],
        "setting": setting,
        "diagnostic_paradigm": disease["diagnostic_paradigm"],
        "pretest_probability": hc["pretest_probability"],
        "posterior_probability": posterior,
        "posterior_mid": hc["posterior_mid"],
        "effective_bayes_factor": hc["effective_bayes_factor"],
        "stakes_clu": {
            "l_fn_clu": stakes["l_fn"],
            "l_fp_full_clu": stakes["l_fp_full"],
            "l_fp_emp_clu": stakes["l_fp_emp"],
            "p_star": stakes["p_star"],
            "delay_rate_per_hour": stakes["delay_rate_per_hour"],
        },
        "clu_cuts": clu_cuts,
        "action_evaluations": action_evals_clean,
        "decision": decision,
        "reason_code": reason_code,
        "pascal_badge": pascal_badge,
        "applied_evidence": hc["applied_evidence"],
        "subsumed_evidence": hc["subsumed_evidence"],
        "ignored_unknown_or_indeterminate": hc["ignored"],
        "applied_spectrum_overrides": hc["applied_spectrum_overrides"],
        "mandatory_stat_actions": stat_filtered,
        "recommended_next_findings": next_findings_clean,
        "recommended_next_tests": next_tests_clean,
        "audit_envelope": audit,
    }


# =============================================================================
# 6. CAPA 4: MULTI-HYPOTHESIS DIFFERENTIAL SYNDROME ENGINE
# =============================================================================

def evaluate_differential_panel(
    cube: dict[str, Any],
    syndrome_id: str,
    setting: str,
    shared_concept_results: dict[str, Any] | None = None,
    per_disease_findings: dict[str, dict[str, str]] | None = None,
    per_disease_tests: dict[str, dict[str, Any]] | None = None,
    patient_modifiers: dict[str, Any] | None = None,
    per_disease_criteria: dict[str, dict[str, str]] | None = None,
) -> dict[str, Any]:
    syn = cube["syndromes"].get(syndrome_id)
    if syn is None:
        raise ValueError(f"Unknown syndrome_id '{syndrome_id}'")
    if setting not in syn["care_settings"]:
        raise ValueError(f"Syndrome '{syndrome_id}' does not support setting '{setting}'")

    shared = dict(shared_concept_results or {})
    pdf = {k: dict(v) for k, v in (per_disease_findings or {}).items()}
    pdt = {k: dict(v) for k, v in (per_disease_tests or {}).items()}

    # Fan-out shared syndrome concepts into each candidate disease's native finding/test IDs
    for cmap in syn.get("shared_concept_mappings", []):
        cid = cmap["concept_id"]
        if cid not in shared:
            continue
        val = shared[cid]
        for did, target_id in cmap["disease_targets"].items():
            if cmap["kind"] == "finding":
                pdf.setdefault(did, {})[target_id] = val
            else:
                pdt.setdefault(did, {})[target_id] = val

    # Evaluate every candidate disease independently via H-CCLR + 4-Action CLU
    evals: dict[str, dict[str, Any]] = {}
    for did in syn["candidate_disease_ids"]:
        d = cube["diseases"][did]
        if setting not in d.get("pretest_priors_by_setting", {}):
            continue
        evals[did] = evaluate_hypothesis_v2(
            d,
            setting,
            pdt.get(did, {}),
            pdf.get(did, {}),
            patient_modifiers,
            (per_disease_criteria or {}).get(did),
            cube_version=cube["cube_version"],
        )

    # Competitive normalization inside declared mutually exclusive clusters
    comp_probs: dict[str, float] = {}
    other_w = float(syn.get("other_causes_prior_weight", 0.25))
    for cluster in syn.get("mutually_exclusive_clusters", []):
        active_c = [did for did in cluster if did in evals]
        if len(active_c) < 2:
            continue
        raw_scores: dict[str, float] = {}
        for did in active_c:
            p0 = 0.5 * (evals[did]["pretest_probability"]["low"] + evals[did]["pretest_probability"]["high"])
            raw_scores[did] = p0 * evals[did]["effective_bayes_factor"]
        denom = sum(raw_scores.values()) + other_w
        for did, sc in raw_scores.items():
            comp_probs[did] = sc / max(1e-12, denom)

    # Coexistence alerts across compatible pairs
    coexistence_alerts: list[dict[str, Any]] = []
    for pair in syn.get("coexistence_pairs", []):
        d1, d2 = pair["diseases"]
        if d1 in evals and d2 in evals:
            e1, e2 = evals[d1], evals[d2]
            active1 = e1["posterior_mid"] >= e1["stakes_clu"]["p_star"] or e1["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
            active2 = e2["posterior_mid"] >= e2["stakes_clu"]["p_star"] or e2["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
            if active1 and active2:
                coexistence_alerts.append({
                    "diseases": [d1, d2],
                    "clinical_note_es": pair["clinical_note_es"],
                })

    # Total unresolved EVPI across all candidate diagnoses
    total_evpi_clu = 0.0
    for ev in evals.values():
        p_m = ev["posterior_mid"]
        st = ev["stakes_clu"]
        total_evpi_clu += min(p_m * st["l_fn_clu"], (1.0 - p_m) * st["l_fp_full_clu"])

    # Joint Multi-Hypothesis ENBS for every shared unperformed concept (or unperformed single-disease tests)
    joint_actions: list[dict[str, Any]] = []
    for cmap in syn.get("shared_concept_mappings", []):
        cid = cmap["concept_id"]
        if cid in shared and shared[cid] not in ("not_done", "unknown", None):
            continue
        sum_evsi = 0.0
        max_burden = 0.0
        covered: list[str] = []
        for did, target_id in sorted(cmap["disease_targets"].items()):
            if did not in evals:
                continue
            lst = evals[did]["recommended_next_findings"] if cmap["kind"] == "finding" else evals[did]["recommended_next_tests"]
            match = next((r for r in lst if r["id"] == target_id), None)
            if match:
                sum_evsi += match["evsi_pascal_clu"]
                max_burden = max(max_burden, match["test_burden_clu"])
                covered.append(did)
        if covered:
            joint_enbs = sum_evsi - max_burden
            joint_actions.append({
                "concept_id": cid,
                "label_es": cmap["label_es"],
                "kind": cmap["kind"],
                "diseases_informed": covered,
                "joint_evsi_clu": sum_evsi,
                "shared_burden_clu": max_burden,
                "joint_enbs_clu": joint_enbs,
                "is_actionable": joint_enbs > 0.0,
            })
    joint_actions.sort(key=lambda x: (-x["joint_enbs_clu"], x["concept_id"]))

    # Aggregate unique mandatory stat actions across active hypotheses
    seen_stat: set[str] = set()
    stat_actions: list[dict[str, Any]] = []
    for did in sorted(evals.keys()):
        for sa in evals[did]["mandatory_stat_actions"]:
            if sa["id"] not in seen_stat:
                seen_stat.add(sa["id"])
                stat_actions.append(sa)

    cant_miss = set(syn.get("cant_miss_disease_ids", []))
    ranked_hypotheses: list[dict[str, Any]] = []
    for did, ev in evals.items():
        ranked_hypotheses.append({
            "disease_id": did,
            "name_es": cube["diseases"][did]["name_es"],
            "icd11_code": cube["diseases"][did]["taxonomy"]["icd11"]["code"],
            "is_cant_miss": did in cant_miss,
            "posterior_probability": ev["posterior_probability"],
            "posterior_mid": ev["posterior_mid"],
            "competitive_probability": comp_probs.get(did),
            "decision": ev["decision"],
            "reason_code": ev["reason_code"],
            "pascal_badge": ev["pascal_badge"],
            "clu_cuts": ev["clu_cuts"],
        })
    # Rank by urgency/decision priority, then posterior_mid descending
    dec_prio = {"EMPIRIC_TREAT_AND_TEST": 0, "RULED_IN_TREAT": 1, "TEST_TO_VALIDATE": 2, "RULED_OUT_EXCLUDE": 3}
    ranked_hypotheses.sort(key=lambda x: (dec_prio[x["decision"]], -x["posterior_mid"], x["disease_id"]))

    audit = compute_audit_envelope(
        {
            "kind": "differential_v2",
            "syndrome_id": syndrome_id,
            "setting": setting,
            "ranked": [(h["disease_id"], h["decision"], fmt6(h["posterior_mid"])) for h in ranked_hypotheses],
            "top_joint": joint_actions[0]["concept_id"] if joint_actions else "none",
            "evpi": fmt6(total_evpi_clu),
        },
        cube_version=cube["cube_version"],
    )

    return {
        "syndrome_id": syndrome_id,
        "syndrome_name_es": syn["name_es"],
        "setting": setting,
        "ranked_hypotheses": ranked_hypotheses,
        "coexistence_alerts": coexistence_alerts,
        "joint_next_actions": joint_actions,
        "mandatory_stat_actions": stat_actions,
        "total_diagnostic_evpi_clu": total_evpi_clu,
        "audit_envelope": audit,
    }


# =============================================================================
# 6B. CAPA 4B: GLOBAL OPEN-POOL EXPLORER ENGINE (ALL DISEASES IN CUBE)
# =============================================================================

CHAPTER_DOMAIN_MAP: dict[str, str] = {
    "01": "infeccioso",
    "02": "oncologico",
    "03": "hematologico",
    "04": "inmunologico",
    "05": "endocrino_metabolico",
    "06": "psiquiatrico",
    "07": "sueno_vigilia",
    "08": "neurologico",
    "09": "oftalmologico",
    "10": "otorrinolaringologico",
    "11": "cardiovascular",
    "12": "respiratorio",
    "13": "digestivo",
    "14": "dermatologico",
    "15": "musculoesqueletico",
    "16": "genitourinario",
    "17": "salud_sexual",
    "18": "obstetrico",
    "19": "perinatal",
    "20": "congenito",
    "21": "sintomas_generales",
    "22": "trauma_toxicologia",
    "23": "causas_externas",
    "24": "factores_salud",
    "25": "codigos_especiales",
    "26": "medicina_tradicional",
}


def _infer_test_domain(test: dict[str, Any]) -> str:
    cat = str(test.get("category", test.get("test_type", ""))).lower()
    tid = str(test.get("id", "")).lower()
    if cat == "imaging" or any(k in tid for k in ("xray", "hrct", "ct_", "_ct", "ultrasound", "echocardiogram")):
        return "imagenes"
    if cat in ("clinical_scale", "structured_interview", "neurophysiology", "functional_score") or any(k in tid for k in ("phq9", "interview", "eeg")):
        return "escalas_y_neurofisiologia"
    return "laboratorio_y_biomarcadores"


def _default_exam_system(domain: str, layer: str) -> str:
    if layer == "diagnostic_test":
        return "diagnostic_test"
    if layer == "subjective_anamnesis":
        return "history"
    if layer == "objective_vitals":
        return "abcde_general"
    mapping = {
        "respiratorio": "respiratory",
        "cardiovascular": "cardiovascular",
        "neurologico": "neurological",
        "psiquiatrico": "mental_status",
    }
    return mapping.get(domain, "abcde_general")


def _default_exam_technique(layer: str) -> str:
    if layer == "diagnostic_test":
        return "diagnostic_test"
    if layer == "subjective_anamnesis":
        return "interview"
    if layer == "objective_vitals":
        return "vital_measurement"
    return "inspection"


def _finding_semiology_layer(finding: dict[str, Any]) -> str:
    k = finding.get("kind", "sign")
    if k == "symptom":
        return "subjective_anamnesis"
    if k == "vital_sign":
        return "objective_vitals"
    return "objective_physical_exam"


def build_explorer_concept_catalog(cube: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Auto-compiles a deterministic, unified clinical concept catalog across ALL diseases in the cube.
    Supports anti-collision canonical auto-binding via `matches_native_finding_ids` / `matches_native_test_ids`
    and `canonical_concept_id`, plus HPO/SNOMED/LOINC metadata and propedeutic semiology layers.
    """
    diseases = cube.get("diseases", {})
    ec = cube.get("explorer_concepts") or {}
    shared_concepts = ec.get("shared_concepts", [])
    sys_overrides = ec.get("exam_system_overrides") or {}
    tech_overrides = ec.get("exam_technique_overrides") or {}
    syn_map = ec.get("colloquial_synonyms_es") or {}

    replaced_keys: set[str] = set()
    resolved_shared_targets: list[dict[str, str]] = []
    resolved_coarse_targets: list[dict[str, dict[str, Any]]] = []
    f_id_to_sc: dict[str, list[int]] = {}
    t_id_to_sc: dict[str, list[int]] = {}
    f_canon_to_sc: dict[str, int] = {}
    t_canon_to_sc: dict[str, int] = {}
    for idx_sc, sc in enumerate(shared_concepts):
        cid = sc["concept_id"]
        targets = dict(sc.get("disease_targets") or {})
        for rk in sc.get("replaces_native_keys", []):
            replaced_keys.add(rk)
        for did, tid in targets.items():
            replaced_keys.add(f"{did}:{tid}")
        if sc["kind"] == "finding":
            f_canon_to_sc[cid] = idx_sc
            for nid in sc.get("matches_native_finding_ids") or []:
                f_id_to_sc.setdefault(nid, []).append(idx_sc)
        else:
            t_canon_to_sc[cid] = idx_sc
            for nid in sc.get("matches_native_test_ids") or []:
                t_id_to_sc.setdefault(nid, []).append(idx_sc)
        resolved_shared_targets.append(targets)
        coarse_copy: dict[str, dict[str, Any]] = {}
        for k, spec in (sc.get("coarse_evidence_targets") or {}).items():
            sc_spec = dict(spec)
            if "subsumed_by_native_findings" in sc_spec and sc_spec["subsumed_by_native_findings"] is not None:
                sc_spec["subsumed_by_native_findings"] = list(sc_spec["subsumed_by_native_findings"])
            coarse_copy[k] = sc_spec
        resolved_coarse_targets.append(coarse_copy)

    def _is_eligible_for_dynamic_coarse(sc_obj: dict[str, Any], f_obj: dict[str, Any]) -> bool:
        if bool(sc_obj.get("is_red_flag")):
            return False
        if bool(f_obj.get("is_red_flag")):
            return False
        if f_obj.get("phase") == "severe_complicated" or f_obj.get("frequency") == "rare":
            return False
        r_lo = float((f_obj.get("lr_pos") or {}).get("low", 1.0))
        r_hi = float((f_obj.get("lr_pos") or {}).get("high", 1.0))
        if r_lo < 1.0 or r_hi <= 1.08:
            return False
        return True

    for did in sorted(diseases.keys()):
        d = diseases[did]
        for f in d.get("signs_and_symptoms", []):
            for sc_idx in f_id_to_sc.get(f["id"], ()):
                if did not in resolved_shared_targets[sc_idx]:
                    resolved_shared_targets[sc_idx][did] = f["id"]
                replaced_keys.add(f"{did}:{f['id']}")
            canon = f.get("canonical_concept_id")
            if canon in f_canon_to_sc:
                sc_idx = f_canon_to_sc[canon]
                sc = shared_concepts[sc_idx]
                raw_lo = float((f.get("lr_pos") or {}).get("low", 1.0))
                raw_hi = float((f.get("lr_pos") or {}).get("high", 1.0))
                should_demote = (
                    sc.get("granularity") == "coarse_symptom"
                    or (bool(f.get("is_red_flag")) and not bool(sc.get("is_red_flag")))
                    or sc.get("concept_id") in ("concept_fever", "concept_tachycardia")
                )
                if should_demote:
                    if did not in resolved_shared_targets[sc_idx] and f.get("lr_pos") and _is_eligible_for_dynamic_coarse(sc, f):
                        cmap = resolved_coarse_targets[sc_idx]
                        if did not in cmap:
                            c_lo = math.floor(min(raw_lo, min(1.25, max(1.02, raw_lo * 0.65))) * 100.0 + 0.5) / 100.0
                            c_hi = math.floor(min(raw_hi, min(1.80, max(c_lo + 0.05, raw_hi * 0.65))) * 100.0 + 0.5) / 100.0
                            if c_lo * c_hi > 1.001:
                                cmap[did] = {
                                    "lr_pos": {"low": c_lo, "high": c_hi},
                                    "axis": f.get("independence_group", "semiology"),
                                    "r_g": 0.55,
                                    "evidence_grade": f.get("evidence_grade", "C"),
                                    "subsumed_by_native_findings": [f["id"]],
                                }
                        else:
                            subs = list(cmap[did].get("subsumed_by_native_findings") or [])
                            if f["id"] not in subs:
                                subs.append(f["id"])
                            cmap[did] = {**cmap[did], "subsumed_by_native_findings": subs}
                else:
                    if did not in resolved_shared_targets[sc_idx]:
                        resolved_shared_targets[sc_idx][did] = f["id"]
                    replaced_keys.add(f"{did}:{f['id']}")
            for parent_cid in f.get("coarse_parent_ids") or []:
                if parent_cid not in f_canon_to_sc:
                    continue
                sc_idx = f_canon_to_sc[parent_cid]
                if did in resolved_shared_targets[sc_idx]:
                    continue
                sc = shared_concepts[sc_idx]
                if not _is_eligible_for_dynamic_coarse(sc, f):
                    continue
                cmap = resolved_coarse_targets[sc_idx]
                if did not in cmap:
                    raw_lo = float((f.get("lr_pos") or {}).get("low", 1.3))
                    raw_hi = float((f.get("lr_pos") or {}).get("high", 1.8))
                    lr_lo = math.floor(min(raw_lo, min(1.25, max(1.02, raw_lo * 0.65))) * 100.0 + 0.5) / 100.0
                    lr_hi = math.floor(min(raw_hi, min(1.80, max(lr_lo + 0.05, raw_hi * 0.65))) * 100.0 + 0.5) / 100.0
                    if lr_lo * lr_hi <= 1.001:
                        continue
                    cmap[did] = {
                        "lr_pos": {"low": lr_lo, "high": lr_hi},
                        "axis": f.get("independence_group", "semiology"),
                        "r_g": 0.55,
                        "evidence_grade": f.get("evidence_grade", "C"),
                        "subsumed_by_native_findings": [f["id"]],
                    }
                else:
                    subs = list(cmap[did].get("subsumed_by_native_findings") or [])
                    if f["id"] not in subs:
                        subs.append(f["id"])
                    cmap[did] = {**cmap[did], "subsumed_by_native_findings": subs}
        for t in d.get("hypothesis_validation_tests", []):
            for sc_idx in t_id_to_sc.get(t["id"], ()):
                if did not in resolved_shared_targets[sc_idx]:
                    resolved_shared_targets[sc_idx][did] = t["id"]
                replaced_keys.add(f"{did}:{t['id']}")
            canon = t.get("canonical_concept_id")
            if canon in t_canon_to_sc:
                sc_idx = t_canon_to_sc[canon]
                if did not in resolved_shared_targets[sc_idx]:
                    resolved_shared_targets[sc_idx][did] = t["id"]
                replaced_keys.add(f"{did}:{t['id']}")

    finding_id_counts: dict[str, int] = {}
    test_id_counts: dict[str, int] = {}
    for did in sorted(diseases.keys()):
        d = diseases[did]
        for f in d.get("signs_and_symptoms", []):
            if f"{did}:{f['id']}" in replaced_keys:
                continue
            if f.get("lr_pos") is None and f.get("lr_neg") is None:
                continue
            finding_id_counts[f["id"]] = finding_id_counts.get(f["id"], 0) + 1
        for t in d.get("hypothesis_validation_tests", []):
            if f"{did}:{t['id']}" in replaced_keys:
                continue
            if t["lr_pos"]["high"] <= 1.0001 and t["lr_neg"]["low"] >= 0.9999:
                continue
            test_id_counts[t["id"]] = test_id_counts.get(t["id"], 0) + 1

    catalog: list[dict[str, Any]] = []
    for idx_sc, sc in enumerate(shared_concepts):
        targets = resolved_shared_targets[idx_sc]
        coarse_targets = resolved_coarse_targets[idx_sc]
        settings_union: set[str] = set()
        for did in targets.keys():
            if did in diseases:
                settings_union.update(diseases[did].get("pretest_priors_by_setting", {}).keys())
        for did in coarse_targets.keys():
            if did in diseases:
                settings_union.update(diseases[did].get("pretest_priors_by_setting", {}).keys())
        default_layer = "objective_physical_exam" if sc["kind"] == "finding" else "diagnostic_test"
        layer = sc.get("semiology_layer", default_layer)
        cid = sc["concept_id"]
        sorted_targets = dict(sorted(targets.items()))
        res_mode = "binary"
        strata_summary: list[dict[str, Any]] = []
        turnaround_hours = 0.02 if sc["kind"] == "finding" else 1.0
        invasiveness = "non_invasive"
        if sc["kind"] == "test" and sorted_targets:
            first_did = next(iter(sorted_targets.keys()))
            first_tid = sorted_targets[first_did]
            first_t = next((t for t in diseases.get(first_did, {}).get("hypothesis_validation_tests", []) if t["id"] == first_tid), None)
            if first_t is not None:
                res_mode = first_t.get("result_mode", "binary")
                turnaround_hours = float(first_t.get("turnaround_hours", 1.0))
                invasiveness = first_t.get("invasiveness", "non_invasive")
                if res_mode in ("ordinal_strata", "continuous_cutoffs", "dynamic_delta") and first_t.get("strata"):
                    for st in first_t["strata"]:
                        strata_summary.append({
                            "stratum_id": st["stratum_id"],
                            "label": st["label"],
                            "numeric_min": st.get("numeric_min"),
                            "numeric_max": st.get("numeric_max"),
                        })
        sc_entry: dict[str, Any] = {
            "concept_id": cid,
            "label_es": sc["label_es"],
            "kind": sc["kind"],
            "semiology_layer": layer,
            "exam_system": sc.get("exam_system", sys_overrides.get(cid, _default_exam_system(sc["domain"], layer))),
            "exam_technique": sc.get("exam_technique", tech_overrides.get(cid, _default_exam_technique(layer))),
            "domain": sc["domain"],
            "is_red_flag": bool(sc.get("is_red_flag", False)),
            "hpo_id": sc.get("hpo_id"),
            "snomed_ct": sc.get("snomed_ct"),
            "loinc_code": sc.get("loinc_code"),
            "lr_pos": None,
            "lr_neg": None,
            "result_mode": res_mode,
            "strata": strata_summary,
            "turnaround_hours": turnaround_hours,
            "invasiveness": invasiveness,
            "care_settings": sorted(settings_union),
            "disease_targets": sorted_targets,
            "target_propagation": dict(sorted((sc.get("target_propagation") or {}).items())),
            "synonyms_es": list(syn_map.get(cid, [])),
        }
        if sc.get("granularity"):
            sc_entry["granularity"] = sc["granularity"]
        if coarse_targets:
            sc_entry["coarse_evidence_targets"] = coarse_targets
        catalog.append(sc_entry)

    for did in sorted(diseases.keys()):
        d = diseases[did]
        ch = d["taxonomy"]["icd11"]["chapter_code"]
        f_domain = CHAPTER_DOMAIN_MAP.get(ch, "clinico_general")
        d_settings = sorted(d.get("pretest_priors_by_setting", {}).keys())

        for f in d.get("signs_and_symptoms", []):
            if f"{did}:{f['id']}" in replaced_keys:
                continue
            if f.get("lr_pos") is None and f.get("lr_neg") is None:
                continue
            cid = f["id"] if finding_id_counts.get(f["id"], 0) == 1 else f"{did}:{f['id']}"
            layer = _finding_semiology_layer(f)
            catalog.append({
                "concept_id": cid,
                "label_es": f["name"],
                "kind": "finding",
                "semiology_layer": layer,
                "exam_system": sys_overrides.get(cid, sys_overrides.get(f["id"], _default_exam_system(f_domain, layer))),
                "exam_technique": tech_overrides.get(cid, tech_overrides.get(f["id"], _default_exam_technique(layer))),
                "domain": f_domain,
                "is_red_flag": bool(f.get("is_red_flag", False)),
                "hpo_id": f.get("hpo_id"),
                "snomed_ct": f.get("snomed_ct"),
                "loinc_code": f.get("loinc_code"),
                "lr_pos": f.get("lr_pos"),
                "lr_neg": f.get("lr_neg"),
                "result_mode": "binary",
                "strata": [],
                "turnaround_hours": 0.02,
                "invasiveness": "non_invasive",
                "care_settings": d_settings,
                "disease_targets": {did: f["id"]},
                "target_propagation": {},
                "synonyms_es": list(syn_map.get(cid, syn_map.get(f["id"], []))),
            })

        for t in d.get("hypothesis_validation_tests", []):
            if f"{did}:{t['id']}" in replaced_keys:
                continue
            if t["lr_pos"]["high"] <= 1.0001 and t["lr_neg"]["low"] >= 0.9999:
                continue
            cid = t["id"] if test_id_counts.get(t["id"], 0) == 1 else f"{did}:{t['id']}"
            mode = t.get("result_mode", "binary")
            strata_summary = []
            if mode in ("ordinal_strata", "continuous_cutoffs", "dynamic_delta") and t.get("strata"):
                for st in t["strata"]:
                    strata_summary.append({
                        "stratum_id": st["stratum_id"],
                        "label": st["label"],
                        "numeric_min": st.get("numeric_min"),
                        "numeric_max": st.get("numeric_max"),
                    })
            catalog.append({
                "concept_id": cid,
                "label_es": t["name"],
                "kind": "test",
                "semiology_layer": "diagnostic_test",
                "exam_system": "diagnostic_test",
                "exam_technique": "diagnostic_test",
                "domain": _infer_test_domain(t),
                "is_red_flag": False,
                "hpo_id": t.get("hpo_id"),
                "snomed_ct": t.get("snomed_ct"),
                "loinc_code": t.get("loinc_code"),
                "lr_pos": t.get("lr_pos"),
                "lr_neg": t.get("lr_neg"),
                "result_mode": mode,
                "strata": strata_summary,
                "turnaround_hours": float(t.get("turnaround_hours", 1.0)),
                "invasiveness": t.get("invasiveness", "non_invasive"),
                "care_settings": sorted(t.get("care_settings", d_settings)),
                "disease_targets": {did: t["id"]},
                "target_propagation": {},
                "synonyms_es": list(syn_map.get(cid, syn_map.get(t["id"], []))),
            })

    catalog.sort(key=lambda c: (0 if c["kind"] == "finding" else 1, c["domain"], c["concept_id"]))
    return catalog


def _eval_categorical_rule_bounds_py(
    rule: dict[str, Any],
    items: list[dict[str, Any]],
    pess_map: dict[str, bool],
    opt_map: dict[str, bool],
    min_score: float,
    max_score: float,
) -> tuple[bool, bool]:
    """
    Exact interval-sound evaluation for monotone AND non-monotonic categorical rules
    (supporting required_item_ids, excluded_item_ids, group_requirements, min_score, max_score).
    Returns (guaranteed_met, possibly_met).
    """
    req_ids = set(rule.get("required_item_ids") or [])
    excl_ids = set(rule.get("excluded_item_ids") or [])
    if req_ids & excl_ids:
        return False, False

    guaranteed = True
    possible = True

    for req_id in req_ids:
        if not pess_map.get(req_id, False):
            guaranteed = False
        if not opt_map.get(req_id, False):
            possible = False

    # Anti-monotone: excluded item MUST be False!
    # Guaranteed false iff opt_map[id] == False (i.e. answer == "false").
    # Possibly false iff pess_map[id] == False (i.e. answer != "true").
    for ex_id in excl_ids:
        if opt_map.get(ex_id, False):
            guaranteed = False
        if pess_map.get(ex_id, False):
            possible = False

    for greq in rule.get("group_requirements") or []:
        grp = greq["group"]
        mc = int(greq["min_count"])
        cnt_pess = sum(1 for it in items if it.get("group") == grp and pess_map.get(it["id"], False))
        cnt_opt = sum(1 for it in items if it.get("group") == grp and opt_map.get(it["id"], False))
        if cnt_pess < mc:
            guaranteed = False
        if cnt_opt < mc:
            possible = False

    if rule.get("min_score") is not None:
        r_min = float(rule["min_score"])
        if min_score < r_min:
            guaranteed = False
        if max_score < r_min:
            possible = False

    if rule.get("max_score") is not None:
        r_max = float(rule["max_score"])
        if max_score > r_max:
            guaranteed = False
        if min_score > r_max:
            possible = False

    return guaranteed, possible


def evaluate_diagnostic_criteria_py(
    disease: dict[str, Any],
    criteria_id: str,
    answers: dict[str, str],
    cube_version: str = CUBE_VERSION,
) -> dict[str, Any]:
    crit = next((c for c in disease.get("diagnostic_criteria", []) if c["id"] == criteria_id), None)
    if crit is None:
        raise ValueError(f"Unknown criteria_id '{criteria_id}' for disease '{disease['id']}'")

    items = crit["items"]
    valid_ids = {it["id"] for it in items}
    for k, v in answers.items():
        if k not in valid_ids:
            raise ValueError(f"Unknown criteria item '{k}' in '{criteria_id}'")
        if v not in ("true", "false", "unknown"):
            raise ValueError(f"Invalid answer '{v}' for criteria item '{k}'")

    missing: list[str] = []
    pess_map: dict[str, bool] = {}
    opt_map: dict[str, bool] = {}
    has_points = any(it.get("points") is not None for it in items)
    min_score = 0.0
    max_score = 0.0

    for it in items:
        ans = answers.get(it["id"], "unknown")
        pts = float(it.get("points") or 0.0)
        if ans == "true":
            pess_map[it["id"]] = True
            opt_map[it["id"]] = True
            min_score += pts
            max_score += pts
        elif ans == "false":
            pess_map[it["id"]] = False
            opt_map[it["id"]] = False
        else:
            pess_map[it["id"]] = False
            opt_map[it["id"]] = True
            if pts >= 0.0:
                max_score += pts
            else:
                min_score += pts
            missing.append(it["id"])

    score_interval = {"low": min_score, "high": max_score} if has_points else None
    matched: list[str] = []
    possible: list[str] = []
    actions: list[str] = []

    if crit["criteria_type"] == "point_score":
        for rule in crit["evaluation_rules"]:
            r_lo = float(rule["min_score"]) if rule.get("min_score") is not None else -1e9
            r_hi = float(rule["max_score"]) if rule.get("max_score") is not None else 1e9
            if min_score >= r_lo and max_score <= r_hi:
                matched.append(rule["classification"])
                possible.append(rule["classification"])
                actions.append(rule["clinical_action"])
            elif max_score >= r_lo and min_score <= r_hi:
                possible.append(rule["classification"])
        if len(matched) >= 1 and matched == possible:
            status = "DETERMINATE"
        elif len(possible) >= 1:
            status = "INDETERMINATE_MISSING_ITEMS"
        else:
            status = "NOT_MET"
    else:
        for rule in crit["evaluation_rules"]:
            guaranteed, poss = _eval_categorical_rule_bounds_py(rule, items, pess_map, opt_map, min_score, max_score)
            if guaranteed and poss:
                matched.append(rule["classification"])
                possible.append(rule["classification"])
                actions.append(rule["clinical_action"])
            elif poss:
                possible.append(rule["classification"])
        if len(matched) >= 1 and len(matched) == len(possible):
            status = "DETERMINATE"
        elif len(possible) > len(matched):
            status = "INDETERMINATE_MISSING_ITEMS"
        elif len(matched) >= 1:
            status = "DETERMINATE"
        else:
            status = "NOT_MET"

    missing_sorted = sorted(missing)
    audit = compute_audit_envelope(
        {
            "kind": "criteria",
            "disease_id": disease["id"],
            "criteria_id": criteria_id,
            "status": status,
            "matched": matched,
            "possible": possible,
            "missing": missing_sorted,
        },
        cube_version=cube_version,
    )
    return {
        "disease_id": disease["id"],
        "criteria_id": criteria_id,
        "criteria_name": crit["name"],
        "criteria_type": crit["criteria_type"],
        "status": status,
        "score_interval": score_interval,
        "matched_classifications": matched,
        "possible_classifications": possible,
        "missing_item_ids": missing_sorted,
        "recommended_actions": actions,
        "audit_envelope": audit,
    }


def _clean_num(val: Any) -> float | None:
    if val is None or isinstance(val, bool):
        return None
    if isinstance(val, (int, float)):
        return float(val) if math.isfinite(float(val)) else None
    return None


def _resolve_effective_age_days(demo: dict[str, Any] | None) -> float | None:
    if not demo:
        return None
    age_days = _clean_num(demo.get("age_days"))
    if age_days is not None and age_days >= 0.0:
        return age_days
    age_years = _clean_num(demo.get("age_years"))
    if age_years is not None and age_years >= 0.0:
        return age_years * 365.25
    return None


def _get_pediatric_vital_cutoffs(eff_age_days: float | None) -> dict[str, float] | None:
    if eff_age_days is None or eff_age_days >= 18.0 * 365.25:
        return None
    age_y = eff_age_days / 365.25
    if eff_age_days < 28.0:
        return {"hr_high": 180.0, "hr_norm_max": 160.0, "rr_high": 60.0, "rr_norm_max": 50.0, "rr_crit_high": 65.0, "rr_crit_low": 25.0, "sbp_hypo": 60.0, "sbp_norm_min": 65.0, "dbp_hypo": 30.0, "map_hypo": 35.0, "si_crit": 2.2, "glu_hypo": 45.0}
    if eff_age_days < 365.25:
        return {"hr_high": 160.0, "hr_norm_max": 150.0, "rr_high": 50.0, "rr_norm_max": 40.0, "rr_crit_high": 55.0, "rr_crit_low": 20.0, "sbp_hypo": 70.0, "sbp_norm_min": 75.0, "dbp_hypo": 35.0, "map_hypo": 45.0, "si_crit": 1.9, "glu_hypo": 60.0}
    if eff_age_days < 3.0 * 365.25:
        return {"hr_high": 150.0, "hr_norm_max": 135.0, "rr_high": 40.0, "rr_norm_max": 32.0, "rr_crit_high": 45.0, "rr_crit_low": 16.0, "sbp_hypo": 70.0 + 2.0 * age_y, "sbp_norm_min": 80.0, "dbp_hypo": 40.0, "map_hypo": 50.0, "si_crit": 1.5, "glu_hypo": 60.0}
    if eff_age_days < 6.0 * 365.25:
        return {"hr_high": 140.0, "hr_norm_max": 125.0, "rr_high": 34.0, "rr_norm_max": 28.0, "rr_crit_high": 38.0, "rr_crit_low": 14.0, "sbp_hypo": 70.0 + 2.0 * age_y, "sbp_norm_min": 85.0, "dbp_hypo": 45.0, "map_hypo": 55.0, "si_crit": 1.3, "glu_hypo": 60.0}
    if eff_age_days < 12.0 * 365.25:
        return {"hr_high": 120.0, "hr_norm_max": 110.0, "rr_high": 30.0, "rr_norm_max": 24.0, "rr_crit_high": 32.0, "rr_crit_low": 12.0, "sbp_hypo": min(90.0, 70.0 + 2.0 * age_y), "sbp_norm_min": 95.0, "dbp_hypo": 50.0, "map_hypo": 60.0, "si_crit": 1.15, "glu_hypo": 60.0}
    return {"hr_high": 110.0, "hr_norm_max": 100.0, "rr_high": 26.0, "rr_norm_max": 20.0, "rr_crit_high": 30.0, "rr_crit_low": 10.0, "sbp_hypo": 90.0, "sbp_norm_min": 100.0, "dbp_hypo": 55.0, "map_hypo": 65.0, "si_crit": 1.0, "glu_hypo": 60.0}


def _is_disease_biologically_eligible(
    disease: dict[str, Any],
    demographics: dict[str, Any] | None = None,
    modifiers: dict[str, Any] | None = None,
) -> bool:
    el = disease.get("eligibility")
    if not isinstance(el, dict):
        return True
    eff_age_days = _resolve_effective_age_days(demographics)
    if eff_age_days is not None:
        if el.get("age_days_min") is not None and eff_age_days < float(el["age_days_min"]):
            return False
        if el.get("age_days_max") is not None and eff_age_days > float(el["age_days_max"]):
            return False
    sex = (demographics or {}).get("sex")
    if el.get("sex") == "female" and sex == "male":
        return False
    if el.get("sex") == "male" and sex == "female":
        return False
    preg_mod = (modifiers or {}).get("pregnancy")
    if el.get("pregnancy") in ("required", "postpartum_or_pregnant"):
        if sex == "male":
            return False
        if eff_age_days is not None and (eff_age_days < 9.0 * 365.25 or eff_age_days > 60.0 * 365.25):
            return False
        if preg_mod is False:
            return False
    elif el.get("pregnancy") == "excluded" and preg_mod is True:
        return False
    return True


def _is_eligibility_prior_scaled(disease: dict[str, Any]) -> bool:
    el = disease.get("eligibility")
    if not isinstance(el, dict):
        return False
    if el.get("age_days_max") is not None and float(el["age_days_max"]) <= 6600.0:
        return True
    if el.get("pregnancy") in ("required", "postpartum_or_pregnant"):
        return True
    return False


def _resolve_subpop_prior_override(
    disease: dict[str, Any],
    setting: str,
    demographics: dict[str, Any] | None = None,
    modifiers: dict[str, Any] | None = None,
) -> dict[str, float] | None:
    el = disease.get("eligibility")
    if not isinstance(el, dict):
        return None
    base = (disease.get("pretest_priors_by_setting") or {}).get(setting)
    if not isinstance(base, dict):
        return None
    if modifiers:
        for ov in disease.get("prior_spectrum_overrides", []):
            mv = modifiers.get(ov.get("modifier_key"))
            if mv is not None and mv == ov.get("modifier_value") and ov.get("override_prior"):
                return None
    cap_hi = 1.0
    eff_age_days = _resolve_effective_age_days(demographics)
    if eff_age_days is None and el.get("age_days_max") is not None:
        amax = float(el["age_days_max"])
        if amax <= 35.0:
            cap_hi = min(cap_hi, 0.015)
        elif amax <= 750.0:
            cap_hi = min(cap_hi, 0.025)
        elif amax <= 6600.0:
            cap_hi = min(cap_hi, 0.035)
    preg_mod = (modifiers or {}).get("pregnancy")
    if el.get("pregnancy") in ("required", "postpartum_or_pregnant") and preg_mod is not True:
        cap_hi = min(cap_hi, 0.025)
    b_hi = float(base["high"])
    b_lo = float(base["low"])
    if b_hi <= cap_hi + 1e-9:
        return None
    factor = cap_hi / b_hi
    lo = max(0.0005, min(b_lo, b_lo * factor))
    hi = max(lo + 0.0005, cap_hi)
    return {"low": lo, "high": hi}


def compile_bedside_vitals(
    bedside_vitals: dict[str, Any] | None = None,
    abcde_flags: dict[str, Any] | None = None,
    demographics: dict[str, Any] | None = None,
    existing_modifiers: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Pure, No-Imputation bedside vital signs & ABCDE compiler (SM-1, SM-2, SM-3, MI-2).
    - Prevents false thermal eConfG conflicts (fever >=38 does NOT emit hypothermia=absent)
    - Respects gray zones (RR 20-29, SBP 90-99, SpO2 92-94 RA) so no spurious LR- penalty occurs
    - Computes BMI, MAP, Pulse Pressure %, Shock Index, S/F ratio, qSOFA [low,high], NEWS2 [low,high]
    - Emits minute-0 STAT alerts for hypoglycemia (<70 mg/dL), hemodynamic shock, or airway compromise
    """
    v = dict(bedside_vitals or {})
    ab = dict(abcde_flags or {})
    demo = dict(demographics or {})
    mods = dict(existing_modifiers or {})

    temp_c = _clean_num(v.get("temp_c"))
    hr_bpm = _clean_num(v.get("hr_bpm"))
    rr_bpm = _clean_num(v.get("rr_bpm"))
    sbp_mmhg = _clean_num(v.get("sbp_mmhg"))
    dbp_mmhg = _clean_num(v.get("dbp_mmhg"))
    spo2_pct = _clean_num(v.get("spo2_pct"))
    fio2_pct = _clean_num(v.get("fio2_pct"))
    on_supp_o2 = bool(v.get("on_supplemental_o2")) if v.get("on_supplemental_o2") is not None else False
    gcs_total = _clean_num(v.get("gcs_total"))
    avpu = str(v.get("avpu")).upper() if v.get("avpu") in ("A", "V", "P", "U", "a", "v", "p", "u") else None
    glucose = _clean_num(v.get("capillary_glucose_mg_dl"))

    age_years = _clean_num(demo.get("age_years"))
    eff_age_days = _resolve_effective_age_days(demo)
    pals = _get_pediatric_vital_cutoffs(eff_age_days)
    weight_kg = _clean_num(demo.get("weight_kg"))
    height_cm = _clean_num(demo.get("height_cm"))

    bmi: float | None = None
    if weight_kg is not None and weight_kg > 0 and height_cm is not None and height_cm > 0:
        bmi = weight_kg / ((height_cm / 100.0) ** 2)

    map_mmhg: float | None = None
    pulse_pressure_pct: float | None = None
    if sbp_mmhg is not None and dbp_mmhg is not None:
        map_mmhg = (sbp_mmhg + 2.0 * dbp_mmhg) / 3.0
        if sbp_mmhg > 0:
            pulse_pressure_pct = ((sbp_mmhg - dbp_mmhg) / sbp_mmhg) * 100.0

    shock_index: float | None = None
    if hr_bpm is not None and sbp_mmhg is not None and sbp_mmhg > 0:
        shock_index = hr_bpm / sbp_mmhg

    sf_ratio: float | None = None
    if spo2_pct is not None:
        eff_fio2 = fio2_pct if (fio2_pct is not None and fio2_pct >= 21.0) else (None if on_supp_o2 else 21.0)
        if eff_fio2 is not None:
            sf_ratio = spo2_pct / (eff_fio2 / 100.0)

    # Altered mental status determination
    ams_state: bool | None = None
    if gcs_total is not None:
        ams_state = gcs_total < 15
    elif avpu is not None:
        ams_state = avpu in ("V", "P", "U")
    elif bool(ab.get("disability_acute_altered_mental")):
        ams_state = True

    # qSOFA [low, high] (No-Imputation)
    q_known = 0
    q_lo = 0
    q_hi = 0
    if rr_bpm is not None:
        q_known += 1
        if rr_bpm >= 22:
            q_lo += 1
            q_hi += 1
    else:
        q_hi += 1
    if sbp_mmhg is not None:
        q_known += 1
        if sbp_mmhg <= 100:
            q_lo += 1
            q_hi += 1
    else:
        q_hi += 1
    if ams_state is not None:
        q_known += 1
        if ams_state:
            q_lo += 1
            q_hi += 1
    else:
        q_hi += 1
    qsofa_interval = {"low": q_lo, "high": q_hi} if (pals is None and q_known >= 1) else None

    # NEWS2 partial interval [low, high] (7 parameters; max 20)
    n_entered = 0
    n_lo = 0
    n_hi = 0
    if rr_bpm is not None:
        n_entered += 1
        pts = 3 if (rr_bpm <= 8 or rr_bpm >= 25) else (2 if rr_bpm >= 21 else (1 if rr_bpm <= 11 else 0))
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    if spo2_pct is not None:
        n_entered += 1
        pts = 3 if spo2_pct <= 91 else (2 if spo2_pct <= 93 else (1 if spo2_pct <= 95 else 0))
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    if v.get("on_supplemental_o2") is not None or fio2_pct is not None:
        n_entered += 1
        o2_on = on_supp_o2 or (fio2_pct is not None and fio2_pct > 21.5)
        pts = 2 if o2_on else 0
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 2
    if sbp_mmhg is not None:
        n_entered += 1
        pts = 3 if (sbp_mmhg <= 90 or sbp_mmhg >= 220) else (2 if sbp_mmhg <= 100 else (1 if sbp_mmhg <= 110 else 0))
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    if hr_bpm is not None:
        n_entered += 1
        pts = 3 if (hr_bpm <= 40 or hr_bpm >= 131) else (2 if hr_bpm >= 111 else (1 if (hr_bpm <= 50 or hr_bpm >= 91) else 0))
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    if ams_state is not None:
        n_entered += 1
        pts = 3 if ams_state else 0
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    if temp_c is not None:
        n_entered += 1
        pts = 3 if temp_c <= 35.0 else (2 if temp_c >= 39.1 else (1 if (temp_c <= 36.0 or temp_c >= 38.1) else 0))
        n_lo += pts
        n_hi += pts
    else:
        n_hi += 3
    news2_interval = {"low": n_lo, "high": n_hi, "entered_params": n_entered} if (pals is None and n_entered >= 1) else None

    # Derived canonical vital concept findings (anti-conflict, gray-zone safe & PALS age-stratified for <18y)
    derived_findings: dict[str, str] = {}
    if temp_c is not None:
        if temp_c >= 38.0:
            derived_findings["concept_fever"] = "present"
        elif temp_c < 36.0:
            derived_findings["concept_hypothermia"] = "present"
        else:
            derived_findings["concept_fever"] = "absent"

    hr_high = pals["hr_high"] if pals else 100.0
    hr_norm_max = pals["hr_norm_max"] if pals else 90.0
    if hr_bpm is not None:
        if hr_bpm > hr_high:
            derived_findings["concept_tachycardia"] = "present"
        elif hr_bpm <= hr_norm_max:
            derived_findings["concept_tachycardia"] = "absent"

    rr_high = pals["rr_high"] if pals else 30.0
    rr_norm_max = pals["rr_norm_max"] if pals else 19.9999
    if rr_bpm is not None:
        if rr_bpm >= rr_high:
            derived_findings["concept_tachypnea"] = "present"
        elif (rr_bpm <= rr_norm_max) if pals else (rr_bpm < 20.0):
            derived_findings["concept_tachypnea"] = "absent"

    sbp_hypo = pals["sbp_hypo"] if pals else 90.0
    sbp_norm_min = pals["sbp_norm_min"] if pals else 100.0
    dbp_hypo = pals["dbp_hypo"] if pals else 60.0
    map_hypo = pals["map_hypo"] if pals else 65.0
    if sbp_mmhg is not None or dbp_mmhg is not None:
        is_hypotensive = (
            (sbp_mmhg is not None and sbp_mmhg < sbp_hypo)
            or (dbp_mmhg is not None and (dbp_mmhg < dbp_hypo if pals else dbp_mmhg <= 60.0))
            or (map_mmhg is not None and map_mmhg < map_hypo)
        )
        if is_hypotensive:
            derived_findings["concept_hypotension"] = "present"
        elif sbp_mmhg is not None and sbp_mmhg >= sbp_norm_min and (dbp_mmhg is None or dbp_mmhg > dbp_hypo):
            derived_findings["concept_hypotension"] = "absent"

    if spo2_pct is not None or on_supp_o2:
        is_hypoxemic = (
            (spo2_pct is not None and spo2_pct < 92.0)
            or (sf_ratio is not None and sf_ratio < 438.0)
            or (on_supp_o2 and (spo2_pct is None or spo2_pct <= 94.0))
        )
        if is_hypoxemic:
            derived_findings["concept_hypoxemia"] = "present"
        elif spo2_pct is not None and spo2_pct >= 95.0 and not on_supp_o2 and (fio2_pct is None or fio2_pct <= 22.0):
            derived_findings["concept_hypoxemia"] = "absent"

    if ams_state is True:
        derived_findings["concept_acute_confusion"] = "present"
    elif ams_state is False:
        derived_findings["concept_acute_confusion"] = "absent"

    if glucose is not None:
        if glucose >= 200.0:
            derived_findings["concept_hyperglycemia_ge_200"] = "present"
        elif glucose < 140.0:
            derived_findings["concept_hyperglycemia_ge_200"] = "absent"

    # Derived patient modifiers from demographics (manual False takes precedence)
    derived_modifiers: dict[str, Any] = {}
    if age_years is not None and age_years >= 75.0 and mods.get("age_ge_75_or_frail") is None:
        derived_modifiers["age_ge_75_or_frail"] = True
    if bmi is not None and bmi >= 30.0 and mods.get("obesity_bmi_ge_30") is None:
        derived_modifiers["obesity_bmi_ge_30"] = True

    # ABCDE instability & immediate STAT alerts (PALS age-adjusted for <18y)
    rr_crit_high = pals["rr_crit_high"] if pals else 30.0
    rr_crit_low = pals["rr_crit_low"] if pals else 8.0
    si_crit = pals["si_crit"] if pals else 1.0
    glu_hypo = pals["glu_hypo"] if pals else 70.0
    airway_crit = bool(ab.get("airway_compromised")) or (gcs_total is not None and gcs_total <= 8) or (avpu == "U")
    breathing_crit = (
        bool(ab.get("breathing_distress"))
        or (spo2_pct is not None and spo2_pct < 90.0)
        or (sf_ratio is not None and sf_ratio < 315.0)
        or (rr_bpm is not None and (rr_bpm >= rr_crit_high or rr_bpm <= rr_crit_low))
    )
    circulation_crit = (
        bool(ab.get("circulation_shock_or_hypoperfusion"))
        or (sbp_mmhg is not None and sbp_mmhg < sbp_hypo)
        or (map_mmhg is not None and map_mmhg < map_hypo)
        or (shock_index is not None and shock_index >= si_crit)
    )
    disability_crit = (
        bool(ab.get("disability_acute_altered_mental"))
        or (gcs_total is not None and gcs_total <= 12)
        or (avpu in ("P", "U"))
    )
    hypoglycemia_crit = glucose is not None and glucose < glu_hypo
    abcde_critical = airway_crit or breathing_crit or circulation_crit or disability_crit or hypoglycemia_crit

    stat_vital_alerts: list[dict[str, Any]] = []
    if hypoglycemia_crit:
        stat_vital_alerts.append({
            "id": "stat_hypoglycemia_dextrose_rescue",
            "name": "Hipoglucemia aguda (<70 mg/dL): administrar dextrosa IV / glucagón INMEDIATO",
            "category": "life_saving_stat",
            "reason_es": "Glucemia capilar <70 mg/dL registrada en signos vitales: corregir hipoglucemia de inmediato antes de escalar antiepilépticos o atribuir alteración del sensorio a otra etiología.",
            "turnaround_hours": 0.02,
            "feeds_pascal_rx_labs": [],
        })
    if glucose is not None and glucose >= 250.0:
        stat_vital_alerts.append({
            "id": "stat_hyperglycemia_ketones_vbg",
            "name": "Hiperglucemia crítica (>=250 mg/dL): medir cetonemia beta-OHB, gasometría venosa y K+ ANTES de insulina",
            "category": "rx_safety_baseline",
            "reason_es": "Glucemia capilar >=250 mg/dL: descartar cetoacidosis diabética (CAD) o estado hiperosmolar y verificar K+ sérico previo a iniciar insulina IV para evitar hipokalemia fatal.",
            "turnaround_hours": 0.1,
            "feeds_pascal_rx_labs": ["potassium_meq_l", "sodium_meq_l"],
        })
    if airway_crit:
        stat_vital_alerts.append({
            "id": "stat_abcde_airway_protection",
            "name": "Vía aérea comprometida / GCS ≤8: permeabilizar vía aérea, O2 alto flujo y preparar vía aérea avanzada",
            "category": "life_saving_stat",
            "reason_es": "Depresión severa del sensorio o compromiso de vía aérea: estabilización ABCDE paralela al estudio diagnóstico.",
            "turnaround_hours": 0.02,
            "feeds_pascal_rx_labs": [],
        })
    if circulation_crit:
        stat_vital_alerts.append({
            "id": "stat_abcde_hemodynamic_stabilization",
            "name": "Inestabilidad hemodinámica / shock: acceso vascular, monitorización continua y soporte ABCDE",
            "category": "life_saving_stat",
            "reason_es": "PAS <90 mmHg, PAM <65 mmHg, índice de shock ≥1.0 o signos clínicos de hipoperfusión: el retraso diagnóstico-terapéutico incrementa severamente la mortalidad (motor eleva tasa de demora aguda).",
            "turnaround_hours": 0.05,
            "feeds_pascal_rx_labs": ["heart_rate_bpm"],
        })

    vitals_entered_count = sum(
        1 for x in (temp_c, hr_bpm, rr_bpm, sbp_mmhg, spo2_pct, gcs_total if gcs_total is not None else avpu, glucose)
        if x is not None
    )

    return {
        "vitals_entered_count": vitals_entered_count,
        "bmi": bmi,
        "map_mmhg": map_mmhg,
        "pulse_pressure_pct": pulse_pressure_pct,
        "shock_index": shock_index,
        "sf_ratio": sf_ratio,
        "qsofa_interval": qsofa_interval,
        "news2_interval": news2_interval,
        "abcde_critical": abcde_critical,
        "abcde_triggered_axes": [
            ax for ax, active in (
                ("A", airway_crit),
                ("B", breathing_crit),
                ("C", circulation_crit),
                ("D", disability_crit),
                ("G", hypoglycemia_crit),
            ) if active
        ],
        "derived_concept_findings": derived_findings,
        "derived_modifiers": derived_modifiers,
        "stat_vital_alerts": stat_vital_alerts,
    }


def _compare_num(actual: float, op: str, target: float) -> bool:
    if op == "<":
        return actual < target
    if op == "<=":
        return actual <= target
    if op == ">":
        return actual > target
    if op == ">=":
        return actual >= target
    if op == "==":
        return abs(actual - target) <= 1e-12
    return False


def _eval_prefill_expr(
    expr: dict[str, Any],
    setting: str,
    fmap: dict[str, str],
    tmap: dict[str, Any],
    modifiers: dict[str, Any],
    demo: dict[str, Any],
    vit: dict[str, Any],
    disease: dict[str, Any] | None = None,
) -> bool:
    op = expr.get("op")
    if op == "any_of":
        return any(_eval_prefill_expr(sub, setting, fmap, tmap, modifiers, demo, vit, disease) for sub in expr.get("rules", []))
    if op == "all_of":
        return all(_eval_prefill_expr(sub, setting, fmap, tmap, modifiers, demo, vit, disease) for sub in expr.get("rules", []))
    if op == "finding":
        return fmap.get(expr["id"]) == expr["state"]
    if op == "test_state":
        val = tmap.get(expr["id"])
        return isinstance(val, str) and val in expr.get("values", [])
    if op == "test_stratum":
        raw_val = tmap.get(expr["id"])
        if raw_val in ("not_done", "unknown", None):
            return False
        allowed = [str(x) for x in (expr.get("strata") or expr.get("values") or [])]
        if isinstance(raw_val, str) and raw_val in allowed:
            return True
        if disease is None:
            return False
        t_obj = next((t for t in disease.get("hypothesis_validation_tests", []) if t["id"] == expr["id"]), None)
        if t_obj is None:
            return False
        _, _, st_label, _ = _resolve_test_observation(t_obj, raw_val, modifiers, setting, _clean_num(demo.get("age_years")))
        matched_id = st_label.split("(")[0]
        return matched_id in allowed
    if op == "test_numeric_setting_cutoff":
        val = tmap.get(expr["id"])
        if not isinstance(val, (int, float)) or isinstance(val, bool):
            return False
        by_s = expr.get("by_setting") or {}
        cutoff = float(by_s.get(setting, expr["default_cutoff"]))
        return _compare_num(float(val), expr["compare"], cutoff)
    if op == "vital":
        v_num = _clean_num(vit.get(expr["field"]))
        return v_num is not None and _compare_num(v_num, expr["compare"], float(expr["value"]))
    if op == "vital_absent_or":
        v_num = _clean_num(vit.get(expr["field"]))
        return v_num is None or _compare_num(v_num, expr["compare"], float(expr["value"]))
    if op == "demographic":
        d_num = _clean_num(demo.get(expr["field"]))
        return d_num is not None and _compare_num(d_num, expr["compare"], float(expr["value"]))
    if op == "modifier_bool":
        return modifiers.get(expr["key"]) is bool(expr["value"])
    if op == "modifier_in":
        return modifiers.get(expr["key"]) in expr.get("values", [])
    return False


def derive_criteria_prefill_for_disease(
    disease: dict[str, Any],
    setting: str,
    fmap: dict[str, str],
    tmap: dict[str, Any],
    modifiers: dict[str, Any],
    demo: dict[str, Any],
    vit: dict[str, Any],
    manual_ans: dict[str, str] | None = None,
) -> dict[str, str]:
    """100% declarative per-disease criteria prefill evaluating diagnostic_criteria[].items[].prefill_rule."""
    auto: dict[str, str] = {}
    for crit in disease.get("diagnostic_criteria", []):
        for it in crit.get("items", []):
            rule = it.get("prefill_rule")
            if not isinstance(rule, dict):
                continue
            if rule.get("true_when") and _eval_prefill_expr(rule["true_when"], setting, fmap, tmap, modifiers, demo, vit, disease):
                auto[it["id"]] = "true"
            elif rule.get("false_when") and _eval_prefill_expr(rule["false_when"], setting, fmap, tmap, modifiers, demo, vit, disease):
                auto[it["id"]] = "false"
    merged = dict(auto)
    for k, v in (manual_ans or {}).items():
        merged[k] = v
    return merged


def derive_criteria_prefill(
    cube: dict[str, Any],
    setting: str,
    pdf: dict[str, dict[str, str]],
    pdt: dict[str, dict[str, Any]],
    modifiers: dict[str, Any],
    demographics: dict[str, Any] | None = None,
    bedside_vitals: dict[str, Any] | None = None,
    manual_per_disease_criteria: dict[str, dict[str, str]] | None = None,
    target_disease_ids: list[str] | set[str] | None = None,
) -> dict[str, dict[str, str]]:
    """
    Zero-hardcoded-ID, No-Imputation declarative mapping from Explorer findings, vitals, tests & demographics
    into each disease's diagnostic_criteria answers. Manual overrides always take precedence.
    """
    demo = dict(demographics or {})
    vit = dict(bedside_vitals or {})
    manual = manual_per_disease_criteria or {}
    diseases = cube.get("diseases", {})
    ids = sorted(target_disease_ids) if target_disease_ids is not None else sorted(diseases.keys())

    out: dict[str, dict[str, str]] = {}
    for did in ids:
        d = diseases.get(did)
        if not d:
            continue
        merged = derive_criteria_prefill_for_disease(
            d, setting, pdf.get(did, {}), pdt.get(did, {}), modifiers, demo, vit, manual.get(did)
        )
        if merged:
            out[did] = merged
    return out


def _resolve_rx_contract(cube: dict[str, Any] | None = None) -> tuple[dict[str, dict[str, Any]], list[dict[str, Any]], dict[str, Any]]:
    rx_c = (cube or {}).get("rx_contract") or {}
    snap = rx_c.get("snapshot") or RX_CONTRACT_SNAPSHOT
    atc_m = rx_c.get("atc_class_matrix") or ATC_CLASS_SAFETY_MATRIX
    return snap["drugs"], snap["hard_guardrails"], atc_m


def estimate_disease_rx_coupling(
    disease: dict[str, Any],
    setting: str,
    baseline_drug_ids: list[str] | None = None,
    allergies: list[str] | None = None,
    *,
    baseline_external_drugs: list[dict[str, Any]] | None = None,
    cube: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Couples baseline concomitant medications (Tier-1 PASCAL-Rx v2.1 snapshot + Tier-2 ATC Class Safety Matrix)
    and patient allergies into the disease's CLU decision thresholds (rx_line_harm_full_clu / rx_line_harm_emp_clu)
    and surfaces disease-wide, Tier-1 PK/PD, and Tier-2 ATC class safety alerts (including pending_rx_monograph drugs!).
    """
    rx_catalog, hard_guardrails, atc_matrix = _resolve_rx_contract(cube)
    lp = disease["clinical_loss_profile"]
    base_full = float(lp["default_tx_harm_full_clu"])
    base_emp = float(lp["default_tx_harm_emp_clu"])
    b_ids = sorted({d for d in (baseline_drug_ids or []) if d in rx_catalog})
    ext_drugs = [dict(x) for x in (baseline_external_drugs or []) if x.get("drug_id") or x.get("atc")]
    a_ids = sorted({a for a in (allergies or []) if a in ALLERGY_ATC_PREFIX_MAP})

    if not b_ids and not ext_drugs and not a_ids:
        return {
            "effective_rx_line_harm_full_clu": base_full,
            "effective_rx_line_harm_emp_clu": base_emp,
            "harm_delta_full_clu": 0.0,
            "harm_delta_emp_clu": 0.0,
            "alerts": [],
            "safe_alternative_line_label_es": None,
            "all_1l_blocked": False,
        }

    b_set = set(b_ids)
    b_tags_tier1: set[str] = set()
    b_tags_tier2: set[str] = set()
    b_tag_sources: dict[str, list[str]] = {}
    b_atcs: list[tuple[str, list[str]]] = []
    for bid in b_ids:
        info = rx_catalog[bid]
        b_atcs.append((bid, list(info["atc"])))
        for t in info["tags"]:
            b_tags_tier1.add(t)
            b_tag_sources.setdefault(t, []).append(bid)
        for t in infer_tags_from_atc(info["atc"], atc_matrix):
            if t not in info["tags"]:
                b_tags_tier2.add(t)
                b_tag_sources.setdefault(t, []).append(bid)

    for ex in ext_drugs:
        eid = str(ex.get("drug_id") or ex.get("name_es") or "external_rx")
        e_atcs = list(ex.get("atc") or [])
        b_set.add(eid)
        b_atcs.append((eid, e_atcs))
        inferred = infer_tags_from_atc(e_atcs, atc_matrix) | set(ex.get("tags") or [])
        for t in inferred:
            b_tags_tier2.add(t)
            b_tag_sources.setdefault(t, []).append(eid)

    b_tags = b_tags_tier1 | b_tags_tier2

    schemes = disease.get("treatment_schemes") or []
    scenario = next((s for s in schemes if setting in (s.get("care_settings") or [])), schemes[0] if schemes else None)
    lines = scenario.get("lines", []) if scenario else []

    seen_alert_ids: set[str] = set()
    all_alerts: list[dict[str, Any]] = []

    def _add_alert(
        aid: str,
        sev: str,
        msg: str,
        drugs: list[str],
        gref: str | None = None,
        resolution_tier: str = "tier1_monograph",
    ) -> None:
        if aid in seen_alert_ids:
            return
        seen_alert_ids.add(aid)
        all_alerts.append({
            "id": aid,
            "severity": sev,
            "matched_drugs": sorted(set(drugs)),
            "message": msg,
            "guideline_ref": gref,
            "resolution_tier": resolution_tier,
        })

    # 1. Disease-wide guardrails (no requires_proposed_drug_ids) — supports trigger_drug_ids, trigger_atc_prefixes, trigger_rx_tags
    for gr in disease.get("drug_disease_guardrails", []):
        if gr.get("requires_proposed_drug_ids"):
            continue
        matched: list[str] = []
        used_tier2 = False
        for tid in gr.get("trigger_drug_ids", []):
            if tid in b_set:
                matched.append(tid)
        for bid, atcs in b_atcs:
            for pref in gr.get("trigger_atc_prefixes", []):
                if any(code.startswith(pref) for code in atcs):
                    matched.append(bid)
        for rtag in gr.get("trigger_rx_tags", []):
            if rtag in b_tags:
                matched.extend(b_tag_sources.get(rtag, []))
                if rtag not in b_tags_tier1:
                    used_tier2 = True
        if matched:
            tier_lbl = "atc_class_fallback" if used_tier2 else "disease_guardrail"
            _add_alert(gr["id"], gr["severity"], gr["message"], matched, gr.get("guideline_ref"), tier_lbl)

    # 2. Evaluate each line in the setting's scenario (Tier-1 + Tier-2 ATC fallback for unlinked pending_rx_monograph!)
    line_severities: list[tuple[dict[str, Any], str]] = []
    for ln in lines:
        prop_ids: set[str] = set()
        prop_labels: list[str] = []
        prop_atcs: list[tuple[str, list[str]]] = []
        prop_tags_tier1: set[str] = set()
        prop_tags_tier2: set[str] = set()
        prop_tag_sources: dict[str, list[str]] = {}

        for dr in ln.get("regimen_drugs", []):
            link = dr["pascal_concomitant_link"]
            pid = link.get("pascal_rx_drug_id")
            d_atcs = list(dr.get("atc", []))
            prop_atcs.append((dr["drug_name_es"], d_atcs))
            if link["link_status"] == "linked_verified" and pid and pid in rx_catalog:
                prop_ids.add(pid)
                prop_labels.append(pid)
                for t in rx_catalog[pid]["tags"]:
                    prop_tags_tier1.add(t)
                    prop_tag_sources.setdefault(t, []).append(pid)
                for t in infer_tags_from_atc(d_atcs, atc_matrix):
                    if t not in rx_catalog[pid]["tags"]:
                        prop_tags_tier2.add(t)
                        prop_tag_sources.setdefault(t, []).append(pid)
            else:
                lbl = str(dr.get("inn_en") or dr["drug_name_es"])
                prop_labels.append(lbl)
                for t in infer_tags_from_atc(d_atcs, atc_matrix):
                    prop_tags_tier2.add(t)
                    prop_tag_sources.setdefault(t, []).append(lbl)

        prop_tags = prop_tags_tier1 | prop_tags_tier2
        ln_sev = "CLEAN"

        # 2a. Disease-specific guardrails requiring a proposed drug in this line
        for gr in disease.get("drug_disease_guardrails", []):
            req = gr.get("requires_proposed_drug_ids") or []
            if not req or not any(r in prop_ids for r in req):
                continue
            matched = []
            used_tier2 = False
            for tid in gr.get("trigger_drug_ids", []):
                if tid in b_set:
                    matched.append(tid)
            for bid, atcs in b_atcs:
                for pref in gr.get("trigger_atc_prefixes", []):
                    if any(code.startswith(pref) for code in atcs):
                        matched.append(bid)
            for rtag in gr.get("trigger_rx_tags", []):
                if rtag in b_tags:
                    matched.extend(b_tag_sources.get(rtag, []))
                    if rtag not in b_tags_tier1:
                        used_tier2 = True
            if matched:
                tier_lbl = "atc_class_fallback" if used_tier2 else "disease_guardrail"
                _add_alert(gr["id"], gr["severity"], gr["message"], matched + sorted(prop_ids & set(req)), gr.get("guideline_ref"), tier_lbl)
                if gr["severity"] in ("CONTRAINDICATED", "AVOID"):
                    ln_sev = "BLOCKED"
                elif ln_sev == "CLEAN":
                    ln_sev = "CAUTION"

        # 2b. PASCAL-Rx Tier-1 Hard Guardrails (also catches Tier-2 unlinked drugs via inferred ATC tags!)
        combined_tags = b_tags | prop_tags
        for hgr in hard_guardrails:
            req_t = hgr["required_tags"]
            if all(t in combined_tags for t in req_t) and any(t in prop_tags for t in req_t) and any(t in b_tags for t in req_t):
                all_in_tier1 = all(t in (b_tags_tier1 | prop_tags_tier1) for t in req_t)
                tier_lbl = "tier1_monograph" if all_in_tier1 else "atc_class_fallback"
                involved = [d for t in req_t for d in (prop_tag_sources.get(t, []) + b_tag_sources.get(t, []))]
                _add_alert(hgr["id"], hgr["severity"], hgr["message"], involved or (prop_labels + sorted(b_set)), None, tier_lbl)
                ln_sev = "BLOCKED"

        # 2c. Tier-2 ATC Class Safety Matrix Guardrails (cross baseline <-> proposed)
        for cgr in atc_matrix.get("class_guardrails", []):
            req_t = cgr["required_tags"]
            if all(t in combined_tags for t in req_t) and any(t in prop_tags for t in req_t) and any(t in b_tags for t in req_t):
                involved = [d for t in req_t for d in (prop_tag_sources.get(t, []) + b_tag_sources.get(t, []))]
                _add_alert(
                    cgr["id"],
                    cgr["severity"],
                    cgr["message"],
                    involved or (prop_labels + sorted(b_set)),
                    cgr.get("guideline_ref"),
                    "atc_class_fallback",
                )
                if cgr["severity"] in ("CONTRAINDICATED", "AVOID"):
                    ln_sev = "BLOCKED"
                elif ln_sev == "CLEAN":
                    ln_sev = "CAUTION"

        # 2d. QT stacking caution (proposed QT_KNOWN + baseline QT_KNOWN)
        if "QT_KNOWN" in prop_tags and "QT_KNOWN" in b_tags:
            qt_base = sorted(set(b_tag_sources.get("QT_KNOWN", [])))
            qt_prop = sorted(set(prop_tag_sources.get("QT_KNOWN", [])))
            qt_tier = "tier1_monograph" if ("QT_KNOWN" in prop_tags_tier1 and "QT_KNOWN" in b_tags_tier1) else "atc_class_fallback"
            _add_alert(
                f"RX_QT_STACKING_{ln['line_id']}",
                "CAUTION_MONITOR",
                f"Suma de prolongación QTc en {ln['line_label']} ({', '.join(qt_prop)} + {', '.join(qt_base)}): monitorizar ECG/K+/Mg2+ o preferir alternativa sin efecto QTc.",
                qt_prop + qt_base,
                None,
                qt_tier,
            )
            if ln_sev == "CLEAN":
                ln_sev = "CAUTION"

        # 2e. Patient allergies vs proposed drug ATC prefixes
        for al in a_ids:
            al_label, prefs = ALLERGY_ATC_PREFIX_MAP[al]
            al_matched = [name for name, atcs in prop_atcs if any(c.startswith(p) for c in atcs for p in prefs)]
            if al_matched:
                _add_alert(
                    f"ALLERGY_{al.upper()}_{ln['line_id']}",
                    "CONTRAINDICATED",
                    f"{al_label}: bloquea {', '.join(al_matched)} en {ln['line_label']}.",
                    al_matched,
                    None,
                    "allergy_guardrail",
                )
                ln_sev = "BLOCKED"

        line_severities.append((ln, ln_sev))

    # 3. Compute deterministic CLU harm shift
    first_lines = [
        (ln, sev) for ln, sev in line_severities
        if str(ln.get("line_kind", "")).startswith("1L") or "1L" in ln["line_id"]
    ]
    if not first_lines and line_severities:
        first_lines = [line_severities[0]]

    preferred_1l = [(ln, sev) for ln, sev in first_lines if str(ln.get("line_kind", "")) == "1L_preferred"]
    preferred_1l_clean = bool(preferred_1l) and all(sev == "CLEAN" for _, sev in preferred_1l)

    all_1l_blocked = bool(first_lines) and all(sev == "BLOCKED" for _, sev in first_lines)
    any_1l_blocked = (not preferred_1l_clean) and any(sev == "BLOCKED" for _, sev in first_lines)
    any_1l_caution = (not preferred_1l_clean) and any(sev == "CAUTION" for _, sev in first_lines)
    clean_alt = next((ln["line_label"] for ln, sev in line_severities if sev == "CLEAN"), None)

    delta_full = 0.0
    delta_emp = 0.0
    if all_1l_blocked:
        delta_full = 8.0
        delta_emp = 2.0
    elif any_1l_blocked:
        delta_full = 2.5
        delta_emp = 0.5
    elif any_1l_caution:
        delta_full = 1.5
        delta_emp = 0.3

    return {
        "effective_rx_line_harm_full_clu": base_full + delta_full,
        "effective_rx_line_harm_emp_clu": base_emp + delta_emp,
        "harm_delta_full_clu": delta_full,
        "harm_delta_emp_clu": delta_emp,
        "alerts": all_alerts,
        "safe_alternative_line_label_es": clean_alt if (any_1l_blocked or any_1l_caution) else None,
        "all_1l_blocked": all_1l_blocked,
    }


def compile_treatment_line_for_pascal_rx_py(
    disease: dict[str, Any],
    scenario_id: str,
    line_id: str,
    *,
    baseline_orders: list[dict[str, Any]] | None = None,
    patient_weight_kg: float | None = None,
    cube_version: str = CUBE_VERSION,
    cube: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    1:1 Python mirror of `@pascal-dx/core`'s `compileTreatmentLineForPascalRx`:
    Validates baselineOrders enums/indication_criticality, evaluates Tier-1 + Tier-2 ATC guardrails
    and trigger_rx_tags (protecting unlinked pending_rx_monograph drugs), and emits SHA-256 audit envelope.
    """
    rx_catalog, hard_guardrails, atc_matrix = _resolve_rx_contract(cube)
    scenario = next((s for s in disease.get("treatment_schemes", []) if s["scenario_id"] == scenario_id), None)
    if scenario is None:
        raise ValueError(f"Unknown scenario_id '{scenario_id}' for disease '{disease['id']}'")
    line = next((ln for ln in scenario["lines"] if ln["line_id"] == line_id), None)
    if line is None:
        raise ValueError(f"Unknown line_id '{line_id}' in scenario '{scenario_id}'")
    if patient_weight_kg is not None and patient_weight_kg <= 0:
        raise ValueError("patient_weight_kg must be > 0")

    base_orders = [dict(o) for o in (baseline_orders or [])]
    for bo in base_orders:
        if bo.get("route") not in VALID_ROUTES_RX:
            raise ValueError(f"Invalid baseline route '{bo.get('route')}' for '{bo.get('drug_id')}'")
        if bo.get("infusion_mode") not in VALID_INFUSION_MODES_RX:
            raise ValueError(f"Invalid baseline infusion_mode '{bo.get('infusion_mode')}' for '{bo.get('drug_id')}'")
        if bo.get("therapy_status") not in VALID_THERAPY_STATUS_RX:
            raise ValueError(f"Invalid baseline therapy_status '{bo.get('therapy_status')}' for '{bo.get('drug_id')}'")
        icrit = bo.get("indication_criticality")
        if not isinstance(icrit, (int, float)) or not (0.0 <= float(icrit) <= 100.0):
            raise ValueError(f"indication_criticality out of [0, 100] for '{bo.get('drug_id')}': {icrit}")

    base_ids = {o["drug_id"] for o in base_orders}
    proposed_orders: list[dict[str, Any]] = []
    unlinked_drugs: list[dict[str, Any]] = []
    duplicate_ids: list[str] = []
    proposed_atcs: list[tuple[str, list[str]]] = []
    prop_tags_tier1: set[str] = set()
    prop_tags_tier2: set[str] = set()
    prop_tag_sources: dict[str, list[str]] = {}

    for dr in line["regimen_drugs"]:
        link = dr["pascal_concomitant_link"]
        tpl = link["medication_order_template"]
        d_atcs = list(dr.get("atc", []))
        proposed_atcs.append((dr["drug_name_es"], d_atcs))

        if link["link_status"] == "linked_verified" and link.get("pascal_rx_drug_id"):
            rx_id = link["pascal_rx_drug_id"]
            dose = tpl["daily_dose_mg"]
            if patient_weight_kg is not None and tpl.get("dose_mg_per_kg_day") is not None:
                dose = round(float(tpl["dose_mg_per_kg_day"]) * float(patient_weight_kg), 2)
            order = {
                "drug_id": rx_id,
                "daily_dose_mg": float(dose) if dose is not None else None,
                "route": tpl["route"],
                "infusion_mode": tpl["infusion_mode"],
                "therapy_status": tpl["therapy_status"],
                "days_on_therapy": float(tpl["days_on_therapy"]),
                "loading_dose_given": bool(tpl["loading_dose_given"]),
                "indication": tpl["indication"],
                "indication_criticality": float(tpl["indication_criticality"]),
                "relapse_daily_hazard": float(tpl["relapse_daily_hazard"]),
            }
            proposed_orders.append(order)
            if rx_id in base_ids:
                duplicate_ids.append(rx_id)
            if rx_id in rx_catalog:
                for t in rx_catalog[rx_id]["tags"]:
                    prop_tags_tier1.add(t)
                    prop_tag_sources.setdefault(t, []).append(rx_id)
                for t in infer_tags_from_atc(d_atcs, atc_matrix):
                    if t not in rx_catalog[rx_id]["tags"]:
                        prop_tags_tier2.add(t)
                        prop_tag_sources.setdefault(t, []).append(rx_id)
        else:
            unlinked_drugs.append({
                "drug_name_es": dr["drug_name_es"],
                "inn_en": dr["inn_en"],
                "rxcui": dr.get("rxcui"),
                "atc": list(d_atcs),
                "reason": "Monografía PK/PD pendiente en PASCAL-Rx v2.1.0-seed (cubierto parcialmente por Matriz Tier-2 de clase ATC; confirmar PK manualmente).",
            })
            lbl = str(dr.get("inn_en") or dr["drug_name_es"])
            for t in infer_tags_from_atc(d_atcs, atc_matrix):
                prop_tags_tier2.add(t)
                prop_tag_sources.setdefault(t, []).append(lbl)

    combined_orders = list(base_orders)
    for po in proposed_orders:
        if po["drug_id"] not in base_ids:
            combined_orders.append(po)

    total_drugs = len(line["regimen_drugs"])
    rx_coverage_ratio = (len(proposed_orders) / total_drugs) if total_drugs > 0 else 1.0

    all_rx_ids = {o["drug_id"] for o in combined_orders}
    proposed_ids = {o["drug_id"] for o in proposed_orders}
    base_tags_tier1: set[str] = set()
    base_tags_tier2: set[str] = set()
    base_tag_sources: dict[str, list[str]] = {}
    baseline_atcs: list[tuple[str, list[str]]] = []

    for bo in base_orders:
        bid = bo["drug_id"]
        if bid in rx_catalog:
            b_atcs = list(rx_catalog[bid]["atc"])
            baseline_atcs.append((bid, b_atcs))
            for t in rx_catalog[bid]["tags"]:
                base_tags_tier1.add(t)
                base_tag_sources.setdefault(t, []).append(bid)
            for t in infer_tags_from_atc(b_atcs, atc_matrix):
                if t not in rx_catalog[bid]["tags"]:
                    base_tags_tier2.add(t)
                    base_tag_sources.setdefault(t, []).append(bid)
        elif bo.get("atc"):
            b_atcs = list(bo["atc"])
            baseline_atcs.append((bid, b_atcs))
            for t in infer_tags_from_atc(b_atcs, atc_matrix):
                base_tags_tier2.add(t)
                base_tag_sources.setdefault(t, []).append(bid)

    all_atcs = proposed_atcs + baseline_atcs
    prop_tags = prop_tags_tier1 | prop_tags_tier2
    base_tags = base_tags_tier1 | base_tags_tier2
    combined_tags = prop_tags | base_tags
    all_tag_sources: dict[str, list[str]] = {}
    for src_map in (prop_tag_sources, base_tag_sources):
        for k, vals in src_map.items():
            all_tag_sources.setdefault(k, []).extend(vals)

    alerts: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    def _push_alert(aid: str, sev: str, matched: list[str], msg: str, gref: str | None = None, tier: str = "disease_guardrail") -> None:
        if aid in seen_ids:
            return
        seen_ids.add(aid)
        row: dict[str, Any] = {
            "id": aid,
            "severity": sev,
            "matched_drugs": sorted(set(matched)),
            "message": msg,
            "resolution_tier": tier,
        }
        if gref is not None:
            row["guideline_ref"] = gref
        else:
            row["guideline_ref"] = None
        alerts.append(row)

    # 1. Disease-specific guardrails (trigger_drug_ids, trigger_atc_prefixes, trigger_rx_tags)
    for gr in disease.get("drug_disease_guardrails", []):
        req_prop = gr.get("requires_proposed_drug_ids") or []
        if req_prop and not any(r in proposed_ids for r in req_prop):
            continue
        matched: set[str] = set()
        used_t2 = False
        for tid in gr.get("trigger_drug_ids", []):
            if tid in all_rx_ids:
                matched.add(tid)
        for name, atcs in all_atcs:
            for pref in gr.get("trigger_atc_prefixes", []):
                if any(code.startswith(pref) for code in atcs):
                    matched.add(name)
        for rtag in gr.get("trigger_rx_tags", []):
            if rtag in combined_tags:
                matched.update(all_tag_sources.get(rtag, []))
                if rtag not in (prop_tags_tier1 | base_tags_tier1):
                    used_t2 = True
        if matched:
            _push_alert(
                gr["id"],
                gr["severity"],
                sorted(matched),
                gr["message"],
                gr.get("guideline_ref"),
                "atc_class_fallback" if used_t2 else "disease_guardrail",
            )

    # 2. Tier-1 PASCAL-Rx Hard Guardrails (also firing via Tier-2 ATC on pending_rx_monograph drugs!)
    for hgr in hard_guardrails:
        req_t = hgr["required_tags"]
        if all(t in combined_tags for t in req_t) and any(t in prop_tags for t in req_t) and any(t in base_tags for t in req_t):
            all_t1 = all(t in (prop_tags_tier1 | base_tags_tier1) for t in req_t)
            involved = [d for t in req_t for d in all_tag_sources.get(t, [])]
            _push_alert(
                hgr["id"],
                hgr["severity"],
                involved,
                hgr["message"],
                None,
                "tier1_monograph" if all_t1 else "atc_class_fallback",
            )

    # 3. Tier-2 ATC Class Guardrails (crossing baseline <-> proposed)
    for cgr in atc_matrix.get("class_guardrails", []):
        req_t = cgr["required_tags"]
        if all(t in combined_tags for t in req_t) and any(t in prop_tags for t in req_t) and any(t in base_tags for t in req_t):
            involved = [d for t in req_t for d in all_tag_sources.get(t, [])]
            _push_alert(
                cgr["id"],
                cgr["severity"],
                involved,
                cgr["message"],
                cgr.get("guideline_ref"),
                "atc_class_fallback",
            )

    if unlinked_drugs:
        alerts.append({
            "id": "COVERAGE_GAP_UNLINKED_DRUGS",
            "severity": "COVERAGE_GAP",
            "matched_drugs": [u["inn_en"] for u in unlinked_drugs],
            "message": f"{len(unlinked_drugs)} de {total_drugs} fármaco(s) de esta línea aún no tienen monografía PK en PASCAL-Rx v2.1.0-seed; protegidos por Matriz Tier-2 ATC pero confirmar PK manualmente.",
            "guideline_ref": None,
            "resolution_tier": "atc_class_fallback",
        })

    labs = sorted({lab for t in disease.get("hypothesis_validation_tests", []) for lab in t.get("feeds_pascal_rx_labs", [])})
    audit = compute_audit_envelope(
        {
            "kind": "concomitant_bridge",
            "disease_id": disease["id"],
            "scenario_id": scenario_id,
            "line_id": line_id,
            "proposed": [o["drug_id"] for o in proposed_orders],
            "combined": [o["drug_id"] for o in combined_orders],
            "coverage": fmt6(rx_coverage_ratio),
            "alerts": [a["id"] for a in alerts],
        },
        cube_version=cube_version,
    )
    return {
        "disease_id": disease["id"],
        "scenario_id": scenario_id,
        "line_id": line_id,
        "line_label": line["line_label"],
        "pascal_rx_contract_version": PASCAL_RX_CONTRACT_VERSION,
        "proposed_orders": proposed_orders,
        "combined_regimen_orders": combined_orders,
        "duplicate_drug_ids": sorted(set(duplicate_ids)),
        "unlinked_drugs": unlinked_drugs,
        "rx_coverage_ratio": rx_coverage_ratio,
        "disease_drug_alerts": alerts,
        "suggested_rx_labs_from_dx": labs,
        "guideline_recommendations": line["guideline_recommendations"],
        "audit_envelope": audit,
    }


def _collect_prefill_deps(expr: Any, mod_keys: set[str], has_vital_or_demo: list[bool]) -> None:
    if not isinstance(expr, dict):
        return
    op = expr.get("op")
    if op in ("any_of", "all_of"):
        for sub in expr.get("rules", []):
            _collect_prefill_deps(sub, mod_keys, has_vital_or_demo)
    elif op in ("modifier_bool", "modifier_in") and expr.get("key"):
        mod_keys.add(str(expr["key"]))
    elif op in ("vital", "vital_absent_or", "demographic"):
        has_vital_or_demo[0] = True


def _resolve_tempo_sslr_for_disease(disease: dict[str, Any], active_tempo: dict[str, Any]) -> dict[str, float] | None:
    tid = active_tempo["tempo_id"]
    overrides = disease.get("onset_tempo_overrides") or {}
    if tid in overrides:
        return overrides[tid]
    tp = (disease.get("taxonomy") or {}).get("temporal_pattern")
    tp_map = active_tempo.get("temporal_pattern_sslr") or {}
    if tp and tp in tp_map:
        return tp_map[tp]
    # Legacy fallback for custom cubes using disease_sslr
    legacy = active_tempo.get("disease_sslr") or {}
    return legacy.get(disease["id"])


_CUBE_INDEX_CACHE: dict[tuple[int, str, int], dict[str, Any]] = {}


def compile_cube_index(cube: dict[str, Any]) -> dict[str, Any]:
    """
    Compiles inverted indices, DAG relations, aliases, and lazy per-setting zero-evidence baselines
    for O(1) untouched-disease screening and exact 2-stage Explorer evaluation at N=1,000+ diseases.
    """
    ec = cube.get("explorer_concepts") or {}
    catalog = build_explorer_concept_catalog(cube)
    cat_by_id = {c["concept_id"]: c for c in catalog}
    aliases: dict[str, str] = dict(ec.get("concept_aliases") or {})
    implies_edges: list[tuple[str, str, str]] = [
        (e["from"], e["to"], "modus_ponens_only" if e.get("propagation") == "modus_ponens_only" else "bidirectional")
        for e in (ec.get("concept_relations") or {}).get("implies", [])
        if e.get("from") and e.get("to")
    ]
    cc_map = {cc["complaint_id"]: cc for cc in ec.get("chief_complaints", [])}
    tempo_map = {t["tempo_id"]: t for t in ec.get("onset_tempo_strata", [])}

    diseases = cube.get("diseases", {})
    modifier_to_diseases: dict[str, set[str]] = {}
    vital_prefill_diseases: set[str] = set()
    abcde_sensitive_diseases: set[str] = set()
    eligibility_scaled_diseases: set[str] = set()
    diseases_by_setting: dict[str, list[str]] = {s: [] for s in VALID_CARE_SETTINGS}

    for did in sorted(diseases.keys()):
        d = diseases[did]
        for s in d.get("pretest_priors_by_setting", {}).keys():
            if s in diseases_by_setting:
                diseases_by_setting[s].append(did)
        clp = d.get("clinical_loss_profile") or {}
        if clp.get("acute_instability_delay_rate_per_hour") and float(clp["acute_instability_delay_rate_per_hour"]) > 0.0:
            abcde_sensitive_diseases.add(did)
        if _is_eligibility_prior_scaled(d):
            eligibility_scaled_diseases.add(did)

        mod_keys: set[str] = set()
        for ov in d.get("prior_spectrum_overrides", []):
            mod_keys.add(ov["modifier_key"])
        for f in d.get("signs_and_symptoms", []):
            for ov in f.get("spectrum_overrides", []):
                mod_keys.add(ov["modifier_key"])
        for t in d.get("hypothesis_validation_tests", []):
            for ov in t.get("spectrum_overrides", []):
                mod_keys.add(ov["modifier_key"])
            for st in t.get("strata", []):
                for ov in st.get("spectrum_overrides", []):
                    mod_keys.add(ov["modifier_key"])
        has_vd = [False]
        for crit in d.get("diagnostic_criteria", []):
            for it in crit.get("items", []):
                rule = it.get("prefill_rule")
                if isinstance(rule, dict):
                    _collect_prefill_deps(rule.get("true_when"), mod_keys, has_vd)
                    _collect_prefill_deps(rule.get("false_when"), mod_keys, has_vd)
        if has_vd[0]:
            vital_prefill_diseases.add(did)
        for mk in mod_keys:
            modifier_to_diseases.setdefault(mk, set()).add(did)

    # Deduplicate coexistence pairs once
    seen_pairs: set[tuple[str, str]] = set()
    coexistence_pairs_unique: list[tuple[str, str, str]] = []
    for sid in sorted(cube.get("syndromes", {}).keys()):
        for pair in cube["syndromes"][sid].get("coexistence_pairs", []):
            d1, d2 = pair["diseases"]
            key = (min(d1, d2), max(d1, d2))
            if key not in seen_pairs:
                seen_pairs.add(key)
                coexistence_pairs_unique.append((d1, d2, pair["clinical_note_es"]))

    return {
        "cube_version": cube.get("cube_version", CUBE_VERSION),
        "disease_count": len(diseases),
        "catalog": catalog,
        "cat_by_id": cat_by_id,
        "aliases": aliases,
        "implies_edges": implies_edges,
        "cc_map": cc_map,
        "tempo_map": tempo_map,
        "diseases_by_setting": diseases_by_setting,
        "modifier_to_diseases": modifier_to_diseases,
        "vital_prefill_diseases": vital_prefill_diseases,
        "abcde_sensitive_diseases": abcde_sensitive_diseases,
        "eligibility_scaled_diseases": eligibility_scaled_diseases,
        "coexistence_pairs_unique": coexistence_pairs_unique,
        "zero_baseline_by_setting": {},
    }


def _get_or_compile_index(cube: dict[str, Any], compiled_index: dict[str, Any] | None = None) -> dict[str, Any]:
    if compiled_index is not None:
        return compiled_index
    key = (id(cube), str(cube.get("cube_version", "")), len(cube.get("diseases", {})))
    cached = _CUBE_INDEX_CACHE.get(key)
    if cached is not None:
        return cached
    idx = compile_cube_index(cube)
    if len(_CUBE_INDEX_CACHE) > 16:
        _CUBE_INDEX_CACHE.clear()
    _CUBE_INDEX_CACHE[key] = idx
    return idx


def _get_zero_baseline_for_setting(
    cube: dict[str, Any],
    idx: dict[str, Any],
    setting: str,
    active_tempo: dict[str, Any] | None = None,
) -> dict[str, dict[str, Any]]:
    cache = idx["zero_baseline_by_setting"]
    cache_key = f"{setting}:{active_tempo['tempo_id']}" if active_tempo is not None else setting
    if cache_key in cache:
        return cache[cache_key]
    diseases = cube["diseases"]
    large_pool = len(diseases) > 50
    setting_cache: dict[str, dict[str, Any]] = {}
    for did in idx["diseases_by_setting"].get(setting, []):
        d = diseases[did]
        extra_items: list[dict[str, Any]] | None = None
        if active_tempo is not None:
            sslr = _resolve_tempo_sslr_for_disease(d, active_tempo)
            if sslr is not None:
                extra_items = [{
                    "id": f"hpi_temporal_course:{active_tempo['tempo_id']}",
                    "source_kind": "finding",
                    "state": active_tempo["tempo_id"],
                    "axis": "temporal_course",
                    "r_g": 0.0,
                    "lr_used": {"low": float(sslr["low"]), "high": float(sslr["high"])},
                    "beta": SKJ_BETA_SEMIOLOGY,
                    "eta": GRADE_EPIST_ETA["C"],
                    "e_spec": 0.0,
                }]
        ev = evaluate_hypothesis_v2(
            d,
            setting,
            {},
            {},
            {},
            None,
            pretest_override=_resolve_subpop_prior_override(d, setting, None, None),
            cube_version=cube["cube_version"],
            extra_evidence_items=extra_items,
            skip_voi=large_pool,
            skip_audit=large_pool,
        )
        csums = [
            evaluate_diagnostic_criteria_py(d, crit["id"], {}, cube_version=cube["cube_version"])
            for crit in d.get("diagnostic_criteria", [])
        ]
        lp = d["clinical_loss_profile"]
        rx_c = {
            "effective_rx_line_harm_full_clu": float(lp["default_tx_harm_full_clu"]),
            "effective_rx_line_harm_emp_clu": float(lp["default_tx_harm_emp_clu"]),
            "harm_delta_full_clu": 0.0,
            "harm_delta_emp_clu": 0.0,
            "alerts": [],
            "safe_alternative_line_label_es": None,
            "all_1l_blocked": False,
        }
        row = _build_explorer_row(d, ev, ev["posterior_probability"], ev["effective_bayes_factor"], csums, rx_c)
        setting_cache[did] = {
            "eval": ev,
            "has_voi": not large_pool,
            "sem_prob": ev["posterior_probability"],
            "sem_eff_bf": ev["effective_bayes_factor"],
            "criteria_summaries": csums,
            "rx_coupling": rx_c,
            "extra_items": extra_items,
            "row": row,
        }
    cache[cache_key] = setting_cache
    return setting_cache


def _build_explorer_row(
    d: dict[str, Any],
    ev: dict[str, Any],
    sem_prob: dict[str, float],
    sem_eff_bf: float,
    criteria_summaries: list[dict[str, Any]],
    rx_coupling: dict[str, Any],
    cat_by_id: dict[str, dict[str, Any]] | None = None,
) -> dict[str, Any]:
    f_layer_by_id = {f["id"]: _finding_semiology_layer(f) for f in d.get("signs_and_symptoms", [])}
    ev_by_layer = {
        "antecedents_overrides": len(ev["applied_spectrum_overrides"]),
        "subjective_anamnesis": 0,
        "objective_vitals": 0,
        "objective_physical_exam": 0,
        "diagnostic_test": 0,
    }
    clinical_ev_count = len(ev["subsumed_evidence"])
    for ae in ev["applied_evidence"]:
        ae_id = str(ae["id"])
        if ae["source_kind"] == "test":
            ev_by_layer["diagnostic_test"] += 1
            clinical_ev_count += 1
        elif ae_id.startswith("hpi_temporal_course:"):
            ev_by_layer["subjective_anamnesis"] += 1
        elif ae_id.startswith("coarse_symptom:"):
            cid = ae_id[len("coarse_symptom:"):]
            lay = (cat_by_id.get(cid) or {}).get("semiology_layer", "subjective_anamnesis") if cat_by_id else "subjective_anamnesis"
            ev_by_layer[lay] += 1
            clinical_ev_count += 1
        else:
            lay = f_layer_by_id.get(ae_id, "objective_physical_exam")
            ev_by_layer[lay] += 1
            clinical_ev_count += 1

    ev_count = len(ev["applied_evidence"]) + len(ev["subsumed_evidence"])
    has_evidence = (
        clinical_ev_count > 0
        or len(ev["pascal_badge"]["active_red_flags"]) > 0
        or ev["reason_code"] in ("DEFINITIONAL_GOLD_STANDARD_CONFIRMED", "DEFINITIONAL_EXCLUSION")
    )
    p_m = ev["posterior_mid"]
    st = ev["stakes_clu"]
    evpi_clu = min(p_m * st["l_fn_clu"], (1.0 - p_m) * st["l_fp_full_clu"])
    log_bf = math.log(max(1e-12, ev["effective_bayes_factor"]))
    sem_log_bf = math.log(max(1e-12, sem_eff_bf))
    status = (
        "UNEXPLORED_BACKGROUND"
        if not has_evidence
        else ("RULED_OUT_BY_EVIDENCE" if ev["decision"] == "RULED_OUT_EXCLUDE" else "ACTIVE_MATCH")
    )
    return {
        "disease_id": d["id"],
        "name_es": d["name_es"],
        "icd11_code": d["taxonomy"]["icd11"]["code"],
        "chapter_code": d["taxonomy"]["icd11"]["chapter_code"],
        "diagnostic_paradigm": d["diagnostic_paradigm"],
        "pool_status": status,
        "evidence_match_count": ev_count,
        "evidence_by_layer": ev_by_layer,
        "log_bayes_factor": log_bf,
        "semiology_log_bayes_factor": sem_log_bf,
        "evpi_clu": evpi_clu,
        "pretest_probability": ev["pretest_probability"],
        "after_semiology_probability": sem_prob,
        "posterior_probability": ev["posterior_probability"],
        "posterior_mid": p_m,
        "decision": ev["decision"],
        "reason_code": ev["reason_code"],
        "pascal_badge": ev["pascal_badge"],
        "clu_cuts": ev["clu_cuts"],
        "stakes_clu": ev["stakes_clu"],
        "applied_evidence": ev["applied_evidence"],
        "subsumed_evidence": ev["subsumed_evidence"],
        "applied_spectrum_overrides": ev["applied_spectrum_overrides"],
        "criteria_summaries": criteria_summaries,
        "rx_coupling": rx_coupling,
    }


def evaluate_explorer_pool(
    cube: dict[str, Any],
    setting: str,
    concept_findings: dict[str, str] | None = None,
    concept_tests: dict[str, Any] | None = None,
    patient_modifiers: dict[str, Any] | None = None,
    per_disease_criteria: dict[str, dict[str, str]] | None = None,
    disease_filter_ids: list[str] | None = None,
    chief_complaint_id: str | None = None,
    *,
    demographics: dict[str, Any] | None = None,
    bedside_vitals: dict[str, Any] | None = None,
    abcde_flags: dict[str, Any] | None = None,
    onset_tempo: str | None = None,
    informant_reliability: str = "reliable",
    baseline_drug_ids: list[str] | None = None,
    baseline_external_drugs: list[dict[str, Any]] | None = None,
    allergies: list[str] | None = None,
    compiled_index: dict[str, Any] | None = None,
    use_fast_index: bool = True,
) -> dict[str, Any]:
    """
    Modo Explorador Global Semiológico v2.2 (Exact 2-Stage Open-Pool Differential Engine):
    - Canonical vital concepts + concept_aliases + formal DAG concept_relations (implies Modus Ponens & Tollens)
    - Temporal course via taxonomy.temporal_pattern_sslr (no false active-match flood at N=1,000)
    - 100% declarative criteria prefill & Tier-2 ATC Rx coupling
    - CompiledCubeIndex O(1) untouched baseline + Stage-2 VoI/Bellman on target_set (0.0 drift vs naive)
    - Deduplicated shared-test joint ENBS aggregation
    """
    if setting not in VALID_CARE_SETTINGS:
        raise ValueError(f"Invalid setting '{setting}'")

    ec = cube.get("explorer_concepts") or {}
    if use_fast_index:
        idx = _get_or_compile_index(cube, compiled_index)
        catalog = idx["catalog"]
        cat_by_id = idx["cat_by_id"]
        aliases = idx["aliases"]
        implies_edges = idx["implies_edges"]
        cc_map = idx["cc_map"]
        tempo_map = idx["tempo_map"]
        coexistence_pairs = idx["coexistence_pairs_unique"]
    else:
        idx = None
        catalog = build_explorer_concept_catalog(cube)
        cat_by_id = {c["concept_id"]: c for c in catalog}
        aliases = dict(ec.get("concept_aliases") or {})
        implies_edges = [
            (e["from"], e["to"], "modus_ponens_only" if e.get("propagation") == "modus_ponens_only" else "bidirectional")
            for e in (ec.get("concept_relations") or {}).get("implies", [])
            if e.get("from") and e.get("to")
        ]
        cc_map = {cc["complaint_id"]: cc for cc in ec.get("chief_complaints", [])}
        tempo_map = {t["tempo_id"]: t for t in ec.get("onset_tempo_strata", [])}
        seen_p: set[tuple[str, str]] = set()
        coexistence_pairs = []
        for sid in sorted(cube.get("syndromes", {}).keys()):
            for pair in cube["syndromes"][sid].get("coexistence_pairs", []):
                d1, d2 = pair["diseases"]
                pk = (min(d1, d2), max(d1, d2))
                if pk not in seen_p:
                    seen_p.add(pk)
                    coexistence_pairs.append((d1, d2, pair["clinical_note_es"]))

    active_cc: dict[str, Any] | None = None
    if chief_complaint_id and chief_complaint_id != "cc_open_pool":
        if chief_complaint_id not in cc_map:
            raise ValueError(f"Unknown chief_complaint_id '{chief_complaint_id}'")
        active_cc = cc_map[chief_complaint_id]
    normalized_cc_id = active_cc["complaint_id"] if active_cc else "cc_open_pool"

    active_tempo: dict[str, Any] | None = None
    if onset_tempo and onset_tempo != "unknown":
        if onset_tempo not in tempo_map:
            raise ValueError(f"Unknown onset_tempo '{onset_tempo}'")
        active_tempo = tempo_map[onset_tempo]
    normalized_tempo = active_tempo["tempo_id"] if active_tempo else "unknown"

    # 0. Compile continuous bedside vitals, ABCDE primary survey & demographics
    vitals_summary = compile_bedside_vitals(bedside_vitals, abcde_flags, demographics, patient_modifiers)
    eff_modifiers = dict(patient_modifiers or {})
    for mk, mv in vitals_summary["derived_modifiers"].items():
        if eff_modifiers.get(mk) is None:
            eff_modifiers[mk] = mv

    # Resolve concept_aliases and merge derived vital findings (explicit concept_findings override derived vitals)
    c_findings: dict[str, str] = {}
    for k, v in vitals_summary["derived_concept_findings"].items():
        ck = aliases.get(k, k)
        c_findings[ck] = v
    for k, v in (concept_findings or {}).items():
        ck = aliases.get(k, k)
        if v not in ("unknown", None):
            c_findings[ck] = v

    # 0B. Formal DAG concept_relations.implies expansion (Modus Ponens & optional Modus Tollens; asymmetric!)
    if implies_edges:
        for _ in range(len(implies_edges) + 1):
            changed = False
            for src, dst, prop_mode in implies_edges:
                s_val = c_findings.get(src)
                d_val = c_findings.get(dst)
                if s_val == "present" and d_val not in ("present", "absent"):
                    c_findings[dst] = "present"
                    changed = True
                elif prop_mode != "modus_ponens_only" and d_val == "absent" and s_val not in ("present", "absent"):
                    c_findings[src] = "absent"
                    changed = True
            if not changed:
                break

    c_tests: dict[str, Any] = {}
    for k, v in (concept_tests or {}).items():
        ck = aliases.get(k, k)
        if v not in ("not_done", "unknown", None):
            c_tests[ck] = v
    pdf: dict[str, dict[str, str]] = {}
    pdt: dict[str, dict[str, Any]] = {}
    coarse_by_did: dict[str, list[tuple[str, str, dict[str, Any]]]] = {}

    # 1. Fan-out findings: shared concepts first, then specific concepts
    for cid in sorted(c_findings.keys(), key=lambda k: (0 if len(cat_by_id.get(k, {}).get("disease_targets", {})) > 1 else 1, k)):
        val = c_findings[cid]
        if val in ("unknown", None):
            continue
        if cid not in cat_by_id or cat_by_id[cid]["kind"] != "finding":
            raise ValueError(f"Unknown explorer finding concept '{cid}'")
        prop_rules = cat_by_id[cid].get("target_propagation") or {}
        for did, native_id in cat_by_id[cid]["disease_targets"].items():
            prop = prop_rules.get(did, "bidirectional")
            if prop == "present_only" and val != "present":
                continue
            pdf.setdefault(did, {})[native_id] = val
        coarse_targets = cat_by_id[cid].get("coarse_evidence_targets") or {}
        if coarse_targets:
            for did in sorted(coarse_targets.keys()):
                spec = coarse_targets[did]
                if val == "absent" and not spec.get("lr_neg"):
                    continue
                coarse_by_did.setdefault(did, []).append((cid, val, spec))

    # 2. Fan-out tests (skip incompatible result_mode on mixed shared test concepts instead of crashing pool)
    for cid in sorted(c_tests.keys()):
        val = c_tests[cid]
        if val in ("not_done", "unknown", None):
            continue
        if cid not in cat_by_id or cat_by_id[cid]["kind"] != "test":
            raise ValueError(f"Unknown explorer test concept '{cid}'")
        for did, native_id in cat_by_id[cid]["disease_targets"].items():
            target_test = next(
                (t for t in cube["diseases"][did].get("hypothesis_validation_tests", []) if t["id"] == native_id),
                None,
            )
            t_mode = (target_test or {}).get("result_mode", "binary")
            if isinstance(val, (int, float)) and not isinstance(val, bool) and t_mode == "binary":
                continue
            if isinstance(val, dict) and t_mode != "dynamic_delta":
                continue
            if isinstance(val, str) and val not in ("positive", "negative", "indeterminate"):
                if t_mode == "binary" or not any(st.get("stratum_id") == val for st in (target_test or {}).get("strata", [])):
                    continue
            pdt.setdefault(did, {})[native_id] = val

    age_years = _clean_num((demographics or {}).get("age_years"))
    abcde_critical = bool(vitals_summary["abcde_critical"])
    diseases = cube["diseases"]
    allowed_set = set(disease_filter_ids) if disease_filter_ids is not None else None
    has_rx_inputs = bool(baseline_drug_ids or baseline_external_drugs or allergies)
    candidate_ids = [
        did for did in (idx["diseases_by_setting"].get(setting, []) if idx is not None else sorted(diseases.keys()))
        if (allowed_set is None or did in allowed_set)
        and setting in diseases[did].get("pretest_priors_by_setting", {})
        and _is_disease_biologically_eligible(diseases[did], demographics, eff_modifiers)
    ]

    # 2B. Determine touched diseases & declarative criteria prefill
    if use_fast_index and idx is not None:
        touched_ids: set[str] = set(pdf.keys()) | set(pdt.keys()) | set(coarse_by_did.keys()) | set((per_disease_criteria or {}).keys())
        for mk, mv in eff_modifiers.items():
            if mv is not None and mv != "unknown":
                touched_ids.update(idx["modifier_to_diseases"].get(mk, ()))
        if bedside_vitals or demographics:
            touched_ids.update(idx["vital_prefill_diseases"])
        if abcde_critical:
            touched_ids.update(idx["abcde_sensitive_diseases"])
        if _resolve_effective_age_days(demographics) is not None or eff_modifiers.get("pregnancy") is True:
            touched_ids.update(idx["eligibility_scaled_diseases"])
        prefill_targets = touched_ids & set(candidate_ids)
        merged_criteria = derive_criteria_prefill(
            cube, setting, pdf, pdt, eff_modifiers, demographics, bedside_vitals, per_disease_criteria,
            target_disease_ids=prefill_targets,
        )
        touched_ids.update(merged_criteria.keys())
    else:
        touched_ids = set(candidate_ids)
        merged_criteria = derive_criteria_prefill(
            cube, setting, pdf, pdt, eff_modifiers, demographics, bedside_vitals, per_disease_criteria,
        )

    # 3. Stage 1: Exact screening across all candidate diseases (O(1) baseline hit incl. cached tempo & Rx-clean!)
    zero_base = _get_zero_baseline_for_setting(cube, idx, setting, active_tempo) if (use_fast_index and idx is not None) else {}
    large_pool = len(diseases) > 50
    evals: dict[str, dict[str, Any]] = {}
    eval_has_voi: dict[str, bool] = {}
    sem_probs: dict[str, dict[str, float]] = {}
    sem_bfs: dict[str, float] = {}
    rx_couplings: dict[str, dict[str, Any]] = {}
    criteria_summaries_by_did: dict[str, list[dict[str, Any]]] = {}
    extra_items_by_did: dict[str, list[dict[str, Any]] | None] = {}
    rx_args_by_did: dict[str, tuple[float | None, float | None]] = {}

    for did in candidate_ids:
        d = diseases[did]
        precomputed_rx_c: dict[str, Any] | None = None
        if use_fast_index and did not in touched_ids and did in zero_base:
            zb = zero_base[did]
            if not has_rx_inputs:
                evals[did] = zb["eval"]
                eval_has_voi[did] = zb["has_voi"]
                sem_probs[did] = zb["sem_prob"]
                sem_bfs[did] = zb["sem_eff_bf"]
                criteria_summaries_by_did[did] = zb["criteria_summaries"]
                rx_couplings[did] = zb["rx_coupling"]
                extra_items_by_did[did] = zb["extra_items"]
                rx_args_by_did[did] = (None, None)
                continue
            precomputed_rx_c = estimate_disease_rx_coupling(
                d, setting, baseline_drug_ids, allergies,
                baseline_external_drugs=baseline_external_drugs, cube=cube,
            )
            if (
                not precomputed_rx_c["alerts"]
                and precomputed_rx_c["harm_delta_full_clu"] == 0.0
                and precomputed_rx_c["harm_delta_emp_clu"] == 0.0
                and not precomputed_rx_c["all_1l_blocked"]
                and precomputed_rx_c["safe_alternative_line_label_es"] is None
            ):
                evals[did] = zb["eval"]
                eval_has_voi[did] = zb["has_voi"]
                sem_probs[did] = zb["sem_prob"]
                sem_bfs[did] = zb["sem_eff_bf"]
                criteria_summaries_by_did[did] = zb["criteria_summaries"]
                rx_couplings[did] = zb["rx_coupling"]
                extra_items_by_did[did] = zb["extra_items"]
                rx_args_by_did[did] = (None, None)
                continue

        extra_items: list[dict[str, Any]] | None = None
        if active_tempo is not None:
            sslr = _resolve_tempo_sslr_for_disease(d, active_tempo)
            if sslr is not None:
                extra_items = [{
                    "id": f"hpi_temporal_course:{active_tempo['tempo_id']}",
                    "source_kind": "finding",
                    "state": active_tempo["tempo_id"],
                    "axis": "temporal_course",
                    "r_g": 0.0,
                    "lr_used": {"low": float(sslr["low"]), "high": float(sslr["high"])},
                    "beta": SKJ_BETA_SEMIOLOGY,
                    "eta": GRADE_EPIST_ETA["C"],
                    "e_spec": 0.0,
                }]
        d_coarse = coarse_by_did.get(did)
        if d_coarse:
            d_native_present = pdf.get(did, {})
            for c_cid, c_val, c_spec in d_coarse:
                if c_val == "present" and any(d_native_present.get(nf) == "present" for nf in (c_spec.get("subsumed_by_native_findings") or [])):
                    continue
                lr_raw = c_spec["lr_pos"] if c_val == "present" else c_spec.get("lr_neg")
                if not lr_raw:
                    continue
                if extra_items is None:
                    extra_items = []
                extra_items.append({
                    "id": f"coarse_symptom:{c_cid}",
                    "source_kind": "finding",
                    "state": c_val,
                    "axis": c_spec["axis"],
                    "r_g": float(c_spec.get("r_g", 0.0)),
                    "lr_used": {"low": float(lr_raw["low"]), "high": float(lr_raw["high"])},
                    "beta": SKJ_BETA_SEMIOLOGY,
                    "eta": GRADE_EPIST_ETA[c_spec.get("evidence_grade", "B")],
                    "e_spec": 0.0,
                })
        extra_items_by_did[did] = extra_items

        if has_rx_inputs:
            rx_c = precomputed_rx_c if precomputed_rx_c is not None else estimate_disease_rx_coupling(
                d, setting, baseline_drug_ids, allergies,
                baseline_external_drugs=baseline_external_drugs, cube=cube,
            )
            rx_full: float | None = rx_c["effective_rx_line_harm_full_clu"]
            rx_emp: float | None = rx_c["effective_rx_line_harm_emp_clu"]
        elif did in zero_base:
            rx_c = zero_base[did]["rx_coupling"]
            rx_full, rx_emp = None, None
        else:
            lp = d["clinical_loss_profile"]
            rx_c = {
                "effective_rx_line_harm_full_clu": float(lp["default_tx_harm_full_clu"]),
                "effective_rx_line_harm_emp_clu": float(lp["default_tx_harm_emp_clu"]),
                "harm_delta_full_clu": 0.0,
                "harm_delta_emp_clu": 0.0,
                "alerts": [],
                "safe_alternative_line_label_es": None,
                "all_1l_blocked": False,
            }
            rx_full, rx_emp = None, None
        rx_couplings[did] = rx_c
        rx_args_by_did[did] = (rx_full, rx_emp)

        subpop_prior = _resolve_subpop_prior_override(d, setting, demographics, eff_modifiers)
        stage1_skip_voi = use_fast_index and (large_pool or len(touched_ids) > 15)
        ev = evaluate_hypothesis_v2(
            d,
            setting,
            pdt.get(did, {}),
            pdf.get(did, {}),
            eff_modifiers,
            merged_criteria.get(did),
            pretest_override=subpop_prior,
            rx_line_harm_full_clu=rx_full,
            rx_line_harm_emp_clu=rx_emp,
            cube_version=cube["cube_version"],
            age_years=age_years,
            informant_reliability=informant_reliability,
            abcde_critical=abcde_critical,
            extra_evidence_items=extra_items,
            skip_voi=stage1_skip_voi,
            skip_audit=stage1_skip_voi,
        )
        evals[did] = ev
        eval_has_voi[did] = not stage1_skip_voi

        # Reuse Stage-1 H-CCLR posterior directly when no tests entered for this disease (eliminates 50% of H-CCLR calls!)
        if pdt.get(did):
            sem_hc = run_hcclr(
                d,
                setting,
                {},
                pdf.get(did, {}),
                eff_modifiers,
                pretest_override=subpop_prior,
                age_years=age_years,
                informant_reliability=informant_reliability,
                extra_evidence_items=extra_items,
            )
            sem_probs[did] = sem_hc["posterior_probability"]
            sem_bfs[did] = sem_hc["effective_bayes_factor"]
        else:
            sem_probs[did] = ev["posterior_probability"]
            sem_bfs[did] = ev["effective_bayes_factor"]

        d_crit_ans = merged_criteria.get(did, {})
        if not d_crit_ans and did in zero_base:
            criteria_summaries_by_did[did] = zero_base[did]["criteria_summaries"]
        else:
            csums: list[dict[str, Any]] = []
            for crit in d.get("diagnostic_criteria", []):
                valid_c_ids = {it["id"] for it in crit["items"]}
                scoped_ans = {k: v for k, v in d_crit_ans.items() if k in valid_c_ids}
                csums.append(evaluate_diagnostic_criteria_py(d, crit["id"], scoped_ans, cube_version=cube["cube_version"]))
            criteria_summaries_by_did[did] = csums

    # 4. Preliminary partition to identify Stage-2 VoI target_set
    active_ids_pre: list[str] = []
    ruled_out_ids_pre: set[str] = set()
    evpi_by_did: dict[str, float] = {}
    for did in candidate_ids:
        ev = evals[did]
        clinical_ev_count = sum(
            1 for ae in ev["applied_evidence"] if not str(ae["id"]).startswith("hpi_temporal_course:")
        ) + len(ev["subsumed_evidence"])
        has_ev = (
            clinical_ev_count > 0
            or len(ev["pascal_badge"]["active_red_flags"]) > 0
            or ev["reason_code"] in ("DEFINITIONAL_GOLD_STANDARD_CONFIRMED", "DEFINITIONAL_EXCLUSION")
        )
        p_m = ev["posterior_mid"]
        st = ev["stakes_clu"]
        evpi_by_did[did] = min(p_m * st["l_fn_clu"], (1.0 - p_m) * st["l_fp_full_clu"])
        if has_ev:
            if ev["decision"] == "RULED_OUT_EXCLUDE":
                ruled_out_ids_pre.add(did)
            else:
                active_ids_pre.append(did)

    if active_cc and active_cc.get("focus_disease_ids"):
        cc_open = [did for did in active_cc["focus_disease_ids"] if did in evals and did not in ruled_out_ids_pre]
        combined_targets = sorted(set(active_ids_pre) | set(cc_open))
        target_ids = combined_targets if combined_targets else sorted(evals.keys())
    elif active_ids_pre:
        target_ids = sorted(set(active_ids_pre))
    else:
        target_ids = sorted(evals.keys())

    # Evidence-specificity tiering (mirrors explorer.ts 1:1 for clean ranking & relevance-weighted ENBS)
    active_cc_focus_set = set(
        active_cc.get("focus_disease_ids", []) if (active_cc and active_cc.get("complaint_id") != "cc_open_pool") else []
    )
    evidence_tier_by_did: dict[str, int] = {}
    clinical_log_bf_by_did: dict[str, float] = {}
    active_ids_pre_set = set(active_ids_pre)
    non_specific_systemic_ids = {"fever_gt_38", "tachycardia_gt_100", "fever_or_hypothermia"}
    tier0_active_count = 0
    for did in candidate_ids:
        ev = evals[did]
        has_specific_pos = ev["reason_code"] == "DEFINITIONAL_GOLD_STANDARD_CONFIRMED"
        clin_log_bf = 0.0
        pos_clinical_ev_count = 0
        for ae in ev["applied_evidence"]:
            ae_id = str(ae["id"])
            if ae_id.startswith("hpi_temporal_course:"):
                continue
            ae_log = float(ae["beta_skj"]) * float(ae["weight_euler"]) * 0.5 * (
                math.log(float(ae["lr_used"]["low"])) + math.log(float(ae["lr_used"]["high"]))
            )
            clin_log_bf += ae_log
            if float(ae["lr_used"]["low"]) * float(ae["lr_used"]["high"]) > 1.01:
                pos_clinical_ev_count += 1
                if (not ae_id.startswith("coarse_symptom:")) and (ae_id not in non_specific_systemic_ids):
                    has_specific_pos = True
        is_tier0 = (
            has_specific_pos
            or len(ev["pascal_badge"]["active_red_flags"]) > 0
            or (pos_clinical_ev_count >= 2 and clin_log_bf >= 0.60)
            or clin_log_bf >= 0.95
            or did in active_cc_focus_set
            or ev["decision"] in ("EMPIRIC_TREAT_AND_TEST", "RULED_IN_TREAT")
        )
        evidence_tier_by_did[did] = 0 if is_tier0 else 1
        clinical_log_bf_by_did[did] = clin_log_bf
        if is_tier0 and did in active_ids_pre_set:
            tier0_active_count += 1

    max_target_log_bf = 0.85
    for did in target_ids:
        lb = clinical_log_bf_by_did.get(did, 0.0)
        if lb > max_target_log_bf:
            max_target_log_bf = lb
    rel_weight_by_did: dict[str, float] = {}
    for did in target_ids:
        if tier0_active_count == 0 or evidence_tier_by_did.get(did, 1) == 0:
            rel_weight_by_did[did] = 1.0
        else:
            lb = max(0.0, clinical_log_bf_by_did.get(did, 0.0))
            rel_weight_by_did[did] = 0.20 * min(1.0, max(0.05, lb) / max_target_log_bf)

    # Stage 2: Exact VoI + 2-Step Bellman on Relevance-Weighted Top-8 Posterior U Top-12 EVPI (bounded <=20 targets even at N=1,211!)
    if len(target_ids) > 15 and large_pool:
        top_by_post = sorted(target_ids, key=lambda d_id: (-(evals[d_id]["posterior_mid"] * rel_weight_by_did.get(d_id, 1.0)), d_id))[:8]
        top_by_evpi = sorted(target_ids, key=lambda d_id: (-(evpi_by_did.get(d_id, 0.0) * rel_weight_by_did.get(d_id, 1.0)), d_id))[:12]
        voi_target_ids = sorted(set(top_by_post) | set(top_by_evpi))
    else:
        voi_target_ids = target_ids
    target_set = set(voi_target_ids)

    if use_fast_index:
        for did in voi_target_ids:
            if not eval_has_voi.get(did, False):
                rx_full, rx_emp = rx_args_by_did[did]
                evals[did] = evaluate_hypothesis_v2(
                    diseases[did],
                    setting,
                    pdt.get(did, {}),
                    pdf.get(did, {}),
                    eff_modifiers,
                    merged_criteria.get(did),
                    pretest_override=_resolve_subpop_prior_override(diseases[did], setting, demographics, eff_modifiers),
                    rx_line_harm_full_clu=rx_full,
                    rx_line_harm_emp_clu=rx_emp,
                    cube_version=cube["cube_version"],
                    age_years=age_years,
                    informant_reliability=informant_reliability,
                    abcde_critical=abcde_critical,
                    extra_evidence_items=extra_items_by_did[did],
                    skip_voi=False,
                    skip_audit=False,
                )
                eval_has_voi[did] = True

    # 4B. Build final partitioned rows
    active_hypotheses: list[dict[str, Any]] = []
    ruled_out_hypotheses: list[dict[str, Any]] = []
    background_hypotheses: list[dict[str, Any]] = []

    for did in candidate_ids:
        zb = zero_base.get(did)
        if use_fast_index and did not in touched_ids and did not in target_set and zb is not None:
            row = zb["row"]
        else:
            row = _build_explorer_row(
                diseases[did],
                evals[did],
                sem_probs[did],
                sem_bfs[did],
                criteria_summaries_by_did[did],
                rx_couplings[did],
                cat_by_id,
            )
        if row["pool_status"] == "ACTIVE_MATCH":
            active_hypotheses.append(row)
        elif row["pool_status"] == "RULED_OUT_BY_EVIDENCE":
            ruled_out_hypotheses.append(row)
        else:
            background_hypotheses.append(row)

    dec_prio = {"EMPIRIC_TREAT_AND_TEST": 0, "RULED_IN_TREAT": 1, "TEST_TO_VALIDATE": 2, "RULED_OUT_EXCLUDE": 3}
    active_hypotheses.sort(key=lambda x: (dec_prio[x["decision"]], evidence_tier_by_did.get(x["disease_id"], 1), -x["posterior_mid"], x["disease_id"]))
    ruled_out_hypotheses.sort(key=lambda x: (-x["posterior_mid"], x["disease_id"]))
    background_hypotheses.sort(key=lambda x: (-x["posterior_mid"], x["disease_id"]))

    # 5. Coexistence alerts across all declared syndrome pairs (strictly active evidence-supported pairs only!)
    active_by_id = {h["disease_id"]: h for h in active_hypotheses}
    coexistence_alerts: list[dict[str, Any]] = []
    for d1, d2, note_es in coexistence_pairs:
        h1 = active_by_id.get(d1)
        h2 = active_by_id.get(d2)
        if h1 is not None and h2 is not None and d1 in evals and d2 in evals and h1["log_bayes_factor"] > 0.0 and h2["log_bayes_factor"] > 0.0:
            e1, e2 = evals[d1], evals[d2]
            a1 = e1["posterior_mid"] >= e1["stakes_clu"]["p_star"] or e1["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
            a2 = e2["posterior_mid"] >= e2["stakes_clu"]["p_star"] or e2["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
            if a1 and a2:
                coexistence_alerts.append({
                    "diseases": [d1, d2],
                    "clinical_note_es": note_es,
                })

    # 6. Pool-Wide Joint ENBS for Next Discriminating Subjective, Objective & Test Actions
    done_finding_cids = {k for k, v in c_findings.items() if v in ("present", "absent")}
    done_test_cids = {k for k, v in c_tests.items() if v not in ("not_done", "unknown", "indeterminate", None)}

    # Build fast lookup maps for target_set recommendations
    target_finding_voi: dict[str, dict[str, dict[str, Any]]] = {
        did: {r["id"]: r for r in evals[did]["recommended_next_findings"]}
        for did in target_set
    }
    target_test_voi: dict[str, dict[str, dict[str, Any]]] = {
        did: {r["id"]: r for r in evals[did]["recommended_next_tests"]}
        for did in target_set
    }

    recommended_pool_findings: list[dict[str, Any]] = []
    for c in catalog:
        if c["kind"] != "finding" or c["concept_id"] in done_finding_cids:
            continue
        sum_evsi = 0.0
        max_burden = 0.0
        covered: list[str] = []
        for did, native_id in sorted(c["disease_targets"].items()):
            if did not in target_set:
                continue
            match = target_finding_voi[did].get(native_id)
            if match:
                w_rel = rel_weight_by_did.get(did, 1.0)
                sum_evsi += w_rel * match["evsi_pascal_clu"]
                max_burden = max(max_burden, match["test_burden_clu"])
                covered.append(did)
        if covered:
            enbs = sum_evsi - max_burden
            recommended_pool_findings.append({
                "concept_id": c["concept_id"],
                "label_es": c["label_es"],
                "kind": "finding",
                "semiology_layer": c["semiology_layer"],
                "exam_system": c["exam_system"],
                "exam_technique": c["exam_technique"],
                "domain": c["domain"],
                "is_bundle": False,
                "diseases_informed": covered,
                "joint_evsi_clu": sum_evsi,
                "shared_burden_clu": max_burden,
                "joint_enbs_clu": enbs,
                "turnaround_hours": 0.02,
                "invasiveness": "non_invasive",
                "is_actionable": enbs > 0.0,
            })
    recommended_pool_findings.sort(key=lambda x: (-x["joint_enbs_clu"], x["concept_id"]))

    recommended_pool_subjective = [r for r in recommended_pool_findings if r["semiology_layer"] == "subjective_anamnesis"]
    recommended_pool_objective = [
        r for r in recommended_pool_findings
        if r["semiology_layer"] in ("objective_vitals", "objective_physical_exam")
    ]

    recommended_pool_tests: list[dict[str, Any]] = []
    for b in ec.get("modality_bundles", []):
        sum_evsi = 0.0
        max_burden = 0.0
        covered = []
        for did, native_id in sorted(b["disease_targets"].items()):
            if did not in target_set:
                continue
            match = target_test_voi[did].get(native_id)
            if match:
                w_rel = rel_weight_by_did.get(did, 1.0)
                sum_evsi += w_rel * match["evsi_pascal_clu"]
                max_burden = max(max_burden, match["test_burden_clu"])
                covered.append(did)
        if len(covered) >= 2:
            enbs = sum_evsi - max_burden
            recommended_pool_tests.append({
                "concept_id": b["bundle_id"],
                "label_es": b["label_es"],
                "kind": "test",
                "semiology_layer": "diagnostic_test",
                "exam_system": "diagnostic_test",
                "exam_technique": "diagnostic_test",
                "domain": b["domain"],
                "is_bundle": True,
                "diseases_informed": covered,
                "joint_evsi_clu": sum_evsi,
                "shared_burden_clu": max_burden,
                "joint_enbs_clu": enbs,
                "turnaround_hours": float(b["turnaround_hours"]),
                "invasiveness": b["invasiveness"],
                "is_actionable": enbs > 0.0,
            })

    # Shared-test deduplication & joint ENBS aggregation (fixes multi-disease duplicate concept_id bug!)
    for c in catalog:
        if c["kind"] != "test" or c["concept_id"] in done_test_cids:
            continue
        sum_evsi = 0.0
        max_burden = 0.0
        sum_enbs2 = 0.0
        covered = []
        turnaround_h = c["turnaround_hours"]
        invasiveness = c["invasiveness"]
        for did, native_id in sorted(c["disease_targets"].items()):
            if did not in target_set:
                continue
            match = target_test_voi[did].get(native_id)
            if match:
                w_rel = rel_weight_by_did.get(did, 1.0)
                sum_evsi += w_rel * match["evsi_pascal_clu"]
                max_burden = max(max_burden, match["test_burden_clu"])
                sum_enbs2 += w_rel * match["enbs_2step_clu"]
                covered.append(did)
                turnaround_h = match["turnaround_hours"]
                invasiveness = match["invasiveness"]
        if covered:
            joint_enbs = sum_enbs2 if len(covered) == 1 else (sum_evsi - max_burden)
            recommended_pool_tests.append({
                "concept_id": c["concept_id"],
                "label_es": c["label_es"],
                "kind": "test",
                "semiology_layer": "diagnostic_test",
                "exam_system": "diagnostic_test",
                "exam_technique": "diagnostic_test",
                "domain": c["domain"],
                "is_bundle": len(covered) >= 2,
                "diseases_informed": covered,
                "joint_evsi_clu": sum_evsi,
                "shared_burden_clu": max_burden,
                "joint_enbs_clu": joint_enbs,
                "turnaround_hours": turnaround_h,
                "invasiveness": invasiveness,
                "is_actionable": joint_enbs > 0.0,
            })
    recommended_pool_tests.sort(key=lambda x: (-x["joint_enbs_clu"], x["concept_id"]))

    # Semiology coverage counters across entered data
    rx_catalog, _, atc_matrix = _resolve_rx_contract(cube)
    active_antecedents = sum(
        1 for k, v in eff_modifiers.items()
        if (isinstance(v, bool) and v) or (isinstance(v, str) and v not in ("", "none", "unknown", "immunocompetent"))
    )
    active_antecedents += len([d for d in (baseline_drug_ids or []) if d in rx_catalog])
    active_antecedents += len(baseline_external_drugs or [])
    active_antecedents += len([a for a in (allergies or []) if a in ALLERGY_ATC_PREFIX_MAP])
    subjective_entered = sum(
        1 for cid in done_finding_cids if cat_by_id.get(cid, {}).get("semiology_layer") == "subjective_anamnesis"
    ) + (1 if active_tempo else 0)
    vitals_entered = max(
        vitals_summary["vitals_entered_count"],
        sum(1 for cid in done_finding_cids if cat_by_id.get(cid, {}).get("semiology_layer") == "objective_vitals"),
    )
    physical_entered = sum(
        1 for cid in done_finding_cids if cat_by_id.get(cid, {}).get("semiology_layer") == "objective_physical_exam"
    )
    semiology_coverage = {
        "active_antecedents_count": active_antecedents,
        "subjective_count": subjective_entered,
        "objective_vitals_count": vitals_entered,
        "objective_physical_count": physical_entered,
        "tests_count": len(done_test_cids),
    }

    # 7. Unique mandatory STAT actions across active hypotheses + ABCDE / vital sign STAT alerts + oncology rx_safety_baseline
    seen_stat: set[str] = set()
    stat_actions: list[dict[str, Any]] = []
    for va in vitals_summary["stat_vital_alerts"]:
        if va["id"] not in seen_stat:
            seen_stat.add(va["id"])
            stat_actions.append(va)
    has_myelo_therapy_mod = eff_modifiers.get("antineoplastic_therapy") in (
        "cdk4_6_inhibitor", "cytotoxic_chemo", "targeted_tki_her2_vegf", "other_antineoplastic"
    )
    has_myelo_external_rx = False
    for ext in (baseline_external_drugs or []):
        inferred_ext = infer_tags_from_atc(ext.get("atc"), atc_matrix)
        ext_tags = set(ext.get("tags") or [])
        if "MYELOSUPPRESSIVE" in inferred_ext or "CDK4_6_INHIBITOR" in inferred_ext or "MYELOSUPPRESSIVE" in ext_tags or "CDK4_6_INHIBITOR" in ext_tags:
            has_myelo_external_rx = True
            break
    has_acute_gi_or_fever = any(
        c_findings.get(cid) == "present"
        for cid in ("concept_diarrhea_acute", "concept_dehydration_signs", "concept_fever", "concept_fever_refractory")
    )
    if (has_myelo_therapy_mod or has_myelo_external_rx) and has_acute_gi_or_fever:
        onco_stat_id = "stat_oncology_myelosuppressive_workup"
        if onco_stat_id not in seen_stat:
            seen_stat.add(onco_stat_id)
            stat_actions.append({
                "id": onco_stat_id,
                "name": "Terapia antineoplásica mielosupresora: solicitar hemograma con RAN + creatinina/ionograma (K+/Mg2+)",
                "category": "rx_safety_baseline",
                "reason_es": (
                    "Paciente bajo tratamiento antineoplásico mielosupresor (ej. inhibidor CDK4/6 o citotóxico) con diarrea/deshidratación o fiebre: "
                    "verificar recuento absoluto de neutrófilos (RAN) para descartar neutropenia, evaluar función renal/electrolitos y evitar inhibidores/inductores potentes de CYP3A4."
                ),
                "turnaround_hours": 0.5,
                "feeds_pascal_rx_labs": ["gfr_ml_min", "potassium_meq_l", "magnesium_mg_dl", "platelets_k"],
            })
    for h in active_hypotheses:
        for sa in evals[h["disease_id"]]["mandatory_stat_actions"]:
            if sa["id"] not in seen_stat:
                seen_stat.add(sa["id"])
                stat_actions.append(sa)
    stat_actions.sort(key=lambda s: s["id"])

    total_active_evpi = sum(h["evpi_clu"] for h in active_hypotheses)
    total_pool_evpi = total_active_evpi + sum(h["evpi_clu"] for h in ruled_out_hypotheses) + sum(h["evpi_clu"] for h in background_hypotheses)

    audit = compute_audit_envelope(
        {
            "kind": "explorer_pool_v2",
            "setting": setting,
            "chief_complaint": normalized_cc_id,
            "onset_tempo": normalized_tempo,
            "abcde_critical": abcde_critical,
            "active": [(h["disease_id"], h["decision"], fmt6(h["posterior_mid"])) for h in active_hypotheses],
            "ruled_out": [(h["disease_id"], fmt6(h["posterior_mid"])) for h in ruled_out_hypotheses],
            "top_finding": recommended_pool_findings[0]["concept_id"] if recommended_pool_findings else "none",
            "top_test": recommended_pool_tests[0]["concept_id"] if recommended_pool_tests else "none",
            "active_evpi": fmt6(total_active_evpi),
        },
        cube_version=cube["cube_version"],
    )

    return {
        "setting": setting,
        "chief_complaint_id": normalized_cc_id,
        "onset_tempo": normalized_tempo,
        "informant_reliability": informant_reliability,
        "evaluated_pool_size": len(evals),
        "vitals_summary": vitals_summary,
        "derived_criteria_prefill": merged_criteria,
        "semiology_coverage": semiology_coverage,
        "active_hypotheses": active_hypotheses,
        "ruled_out_hypotheses": ruled_out_hypotheses,
        "background_hypotheses": background_hypotheses,
        "coexistence_alerts": coexistence_alerts,
        "recommended_pool_findings": recommended_pool_findings,
        "recommended_pool_subjective": recommended_pool_subjective,
        "recommended_pool_objective": recommended_pool_objective,
        "recommended_pool_tests": recommended_pool_tests,
        "mandatory_stat_actions": stat_actions,
        "total_active_evpi_clu": total_active_evpi,
        "total_pool_evpi_clu": total_pool_evpi,
        "audit_envelope": audit,
    }


# =============================================================================
# 7. VECTORIAL MATURITY AUDITOR v2.0 (D x E x Rx — ANTI-HALLUCINATION)
# =============================================================================

def audit_disease_maturity_v2(
    disease: dict[str, Any],
    guidelines_map: dict[str, Any],
    pascal_rx_kb: dict[str, Any] | None = None,
    has_golden_parity: bool = True,
    citations_map: dict[str, Any] | None = None,
) -> dict[str, Any]:
    val_errors = validate_disease_entry_v2(disease, guidelines_map, pascal_rx_kb, citations_map)
    paradigm = disease.get("diagnostic_paradigm", "bayesian_probabilistic")

    # Axis D (Diagnostic rigor tailored to paradigm — never forces invented LRs!)
    has_l0 = bool(disease.get("id") and disease.get("taxonomy", {}).get("icd11", {}).get("code"))
    ov = disease.get("clinical_overview") or {}
    findings = disease.get("signs_and_symptoms") or []
    tests = disease.get("hypothesis_validation_tests") or []
    criteria = disease.get("diagnostic_criteria") or []
    has_d1 = has_l0 and bool(ov.get("resumen_clinico")) and len(findings) >= 4
    has_d2 = has_d1 and (
        (paradigm == "bayesian_probabilistic" and len(tests) >= 3 and bool(disease.get("clinical_loss_profile")))
        or (paradigm == "criteria_driven" and len(criteria) >= 1 and bool(disease.get("clinical_loss_profile")))
        or (paradigm in ("definitional_gold_standard", "clinical_pattern_recognition") and len(tests) >= 1)
    )
    has_d3 = has_d2 and len(val_errors) == 0 and all(t.get("evidence_origin") in VALID_EVIDENCE_ORIGINS for t in tests)
    d_level = "D3" if has_d3 else ("D2" if has_d2 else ("D1" if has_d1 else "D0"))

    # Axis E (Evolution)
    evo = disease.get("evolution") or {}
    has_e1 = bool(evo.get("natural_history_untreated") and evo.get("expected_course_treated") and len(evo.get("response_milestones", [])) >= 2 and len(evo.get("complications", [])) >= 2)
    e_level = "E1" if has_e1 else "E0"

    # Axis Rx (Therapeutics & PASCAL Concomitant: Tier-1 PK monograph OR verified Tier-2 ATC-7 class coverage)
    schemes = disease.get("treatment_schemes") or []
    all_drugs = [dr for sc in schemes for ln in sc.get("lines", []) for dr in ln.get("regimen_drugs", [])]
    linked_drugs = [dr for dr in all_drugs if dr["pascal_concomitant_link"]["link_status"] == "linked_verified"]
    tier2_covered = [
        dr for dr in all_drugs
        if dr["pascal_concomitant_link"]["link_status"] == "linked_verified"
        or len(infer_tags_from_atc(dr.get("atc"))) > 0
    ]
    has_non_pharm = any(bool(sc.get("non_pharmacologic_modality")) for sc in schemes)
    has_rx1 = len(schemes) >= 1 and sum(len(sc["lines"]) for sc in schemes) >= 2 and (len(all_drugs) >= 1 or has_non_pharm)
    has_rx2 = has_rx1 and (len(linked_drugs) >= 1 or len(tier2_covered) >= 1 or has_non_pharm) and len(disease.get("drug_disease_guardrails", [])) >= 1
    rx_level = "Rx2" if has_rx2 else ("Rx1" if has_rx1 else "Rx0")

    if d_level == "D3" and e_level == "E1" and rx_level == "Rx2" and has_golden_parity:
        tier = "L4_PASCAL_CLINICO_VERIFIED"
    elif d_level in ("D2", "D3") and e_level == "E1" and rx_level in ("Rx1", "Rx2"):
        tier = "L3_THERAPEUTIC_GUIDELINE"
    elif d_level in ("D2", "D3") and e_level == "E1":
        tier = "L2_DIAGNOSTIC_EVOLUTION"
    elif d_level in ("D1", "D2", "D3"):
        tier = "L1_CLINICAL_CORE"
    else:
        tier = "L0_TAXONOMY"

    return {
        "disease_id": disease["id"],
        "diagnostic_paradigm": paradigm,
        "vector_maturity": f"{d_level}-{e_level}-{rx_level}",
        "d_level": d_level,
        "e_level": e_level,
        "rx_level": rx_level,
        "declared_tier": disease["declared_maturity_tier"],
        "computed_tier": tier,
        "tier_matches_declared": tier == disease["declared_maturity_tier"],
        "validation_error_count": len(val_errors),
        "rx_linked_drug_count": len(linked_drugs),
        "rx_tier2_covered_drug_count": len(tier2_covered),
        "rx_total_drug_count": len(all_drugs),
    }


# =============================================================================
# 8. 30 FORMAL CLINICAL & MATHEMATICAL AXIOMS (CLOSING D1-D8) + GOLDEN VECTORS
# =============================================================================

_VIGNETTE_RUN_CACHE: dict[str, dict[str, Any]] = {}


def run_declarative_vignettes_v2(cube: dict[str, Any]) -> dict[str, Any]:
    """Executes all declarative per-disease clinical vignettes from data/vignettes/pilot_vignettes_v2.json (memoized per cube build)."""
    cache_key = f"{cube.get('cube_version')}:{len(cube.get('diseases', {}))}"
    if cache_key in _VIGNETTE_RUN_CACHE:
        return _VIGNETTE_RUN_CACHE[cache_key]
    ds = cube["diseases"]
    rx_catalog, _, _ = _resolve_rx_contract(cube)
    vdata = json.loads(VIGNETTES_PATH.read_text(encoding="utf-8"))
    results: dict[str, Any] = {}
    for v in vdata.get("vignettes", []):
        vid = v["vignette_id"]
        d = ds[v["disease_id"]]
        if v["kind"] == "hypothesis":
            res = evaluate_hypothesis_v2(
                d,
                v["setting"],
                v.get("test_results") or {},
                v.get("finding_results") or {},
                v.get("patient_modifiers"),
                v.get("criteria_answers"),
                age_years=v.get("patient_age"),
                cube_version=cube["cube_version"],
            )
            if v.get("expected_decision") and res["decision"] != v["expected_decision"]:
                raise AssertionError(f"Vignette {vid}: expected {v['expected_decision']}, got {res['decision']}")
            if v.get("expected_decision_not") and res["decision"] == v["expected_decision_not"]:
                raise AssertionError(f"Vignette {vid}: unexpected {res['decision']}")
            results[vid] = {
                "decision": res["decision"],
                "reason_code": res["reason_code"],
                "posterior_mid": res["posterior_mid"],
                "output_sha256_prefix": res["audit_envelope"]["output_sha256_prefix"],
            }
        elif v["kind"] == "concomitant_bridge":
            base_orders: list[dict[str, Any]] = []
            for bid in v.get("baseline_drug_ids", []):
                info = rx_catalog[bid]
                base_orders.append({
                    "drug_id": bid,
                    "daily_dose_mg": float(info["daily_dose_mg"]),
                    "route": info["route"],
                    "infusion_mode": "bolus",
                    "therapy_status": "chronic",
                    "days_on_therapy": 30,
                    "loading_dose_given": False,
                    "indication": "baseline_concomitant",
                    "indication_criticality": 70,
                    "relapse_daily_hazard": 0.01,
                })
            pkg = compile_treatment_line_for_pascal_rx_py(
                d,
                v["scenario_id"],
                v["line_id"],
                baseline_orders=base_orders,
                cube_version=cube["cube_version"],
                cube=cube,
            )
            fired_ids = {a["id"] for a in pkg["disease_drug_alerts"]}
            for exp_aid in v.get("expected_alert_ids", []):
                if exp_aid not in fired_ids:
                    raise AssertionError(f"Vignette {vid}: expected alert '{exp_aid}' not in {sorted(fired_ids)}")
            results[vid] = {
                "rx_coverage_ratio": pkg["rx_coverage_ratio"],
                "alert_ids": [a["id"] for a in pkg["disease_drug_alerts"]],
                "output_sha256_prefix": pkg["audit_envelope"]["output_sha256_prefix"],
            }
    _VIGNETTE_RUN_CACHE[cache_key] = results
    return results


def summarize_explorer_for_golden(res: dict[str, Any]) -> dict[str, Any]:
    """
    Compresses `background_hypotheses` into a cryptographic digest `{background_count, background_sha256}`
    while keeping 100% of active_hypotheses, ruled_out_hypotheses, VoI recommendations, coexistence alerts,
    STAT actions, and audit_envelope intact so golden_vectors_v2.json stays <1 MB even at N=1,211+.
    """
    out = dict(res)
    bg = out.pop("background_hypotheses", [])
    bg_digest_rows = [
        [h["disease_id"], h["decision"], fmt6(float(h["posterior_mid"])), fmt6(float(h["evpi_clu"]))]
        for h in bg
    ]
    out["background_count"] = len(bg)
    out["background_sha256"] = hashlib.sha256(
        json.dumps(bg_digest_rows, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode("utf-8")
    ).hexdigest()[:16]
    return out


def generate_golden_vectors_v2(cube: dict[str, Any], pascal_rx_kb: dict[str, Any] | None) -> dict[str, Any]:
    ds = cube["diseases"]
    gmap = cube["guidelines_registry"]["guidelines"]
    cmap = (cube.get("citations_registry") or {}).get("citations")
    return {
        "schema_version": SCHEMA_VERSION,
        "engine_version": ENGINE_VERSION,
        "cube_version": cube["cube_version"],
        "gv1_ipa_ward_hrct_then_bal_protocol": {
            "basal_ward_2step": evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "ward", {}, {"fever_refractory_antibiotics": "present"}),
            "post_hrct_pos_empiric": evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "ward", {"hrct_chest": "positive"}, {"fever_refractory_antibiotics": "present"}),
            "post_bal_ge_3_confirmed": evaluate_hypothesis_v2(
                ds["invasive_pulmonary_aspergillosis"], "icu",
                {"hrct_chest": "positive", "bal_galactomannan": "ge_3_0"},
                {"fever_refractory_antibiotics": "present"},
                criteria_answers={"host_factor_present": "true"},
            ),
            "voriconazole_high_rx_harm_cuts": evaluate_hypothesis_v2(
                ds["invasive_pulmonary_aspergillosis"], "icu",
                {"hrct_chest": "positive"}, {"fever_refractory_antibiotics": "present"},
                rx_line_harm_full_clu=20.0, rx_line_harm_emp_clu=3.8,
            ),
        },
        "gv2_hfref_sslr_obese_and_definitional_gate": {
            "outpatient_4_signs_no_echo": evaluate_hypothesis_v2(
                ds["heart_failure_reduced_ef"], "outpatient", {},
                {"orthopnea": "present", "elevated_jvp_hepatojugular": "present", "pulmonary_crackles": "present", "peripheral_edema_weight_gain": "present"},
            ),
            "obese_ntprobnp_lt_300": evaluate_hypothesis_v2(
                ds["heart_failure_reduced_ef"], "outpatient",
                {"nt_probnp": "lt_300"},
                patient_modifiers={"obesity_bmi_ge_30": True},
            ),
            "non_obese_ntprobnp_lt_300_ruleout": evaluate_hypothesis_v2(
                ds["heart_failure_reduced_ef"], "outpatient",
                {"nt_probnp": "lt_300"},
            ),
            "er_acute_pulmonary_edema_guardian": evaluate_hypothesis_v2(
                ds["heart_failure_reduced_ef"], "emergency",
                {"nt_probnp": "gt_5000"},
                {"acute_hypoxemia_spo2_lt_90": "present", "pulmonary_crackles": "present"},
            ),
        },
        "gv3_cap_outpatient_vs_icu_and_elderly": {
            "mild_outpatient_no_guardian": evaluate_hypothesis_v2(
                ds["community_acquired_pneumonia"], "outpatient", {},
                {"fever_gt_38": "present", "focal_crackles_or_consolidation": "present"},
            ),
            "elderly_afebrile_override": evaluate_hypothesis_v2(
                ds["community_acquired_pneumonia"], "emergency", {},
                {"fever_gt_38": "absent", "acute_confusion": "present", "tachypnea_ge_30": "present"},
                patient_modifiers={"age_ge_75_or_frail": True},
            ),
        },
        "gv4_mdd_subsumption_and_bipolar_gate": {
            "phq9_subsumes_symptoms_no_double_count": evaluate_hypothesis_v2(
                ds["major_depressive_disorder"], "outpatient",
                {"phq9_screen": 12},
                {"depressed_mood_2w": "present", "anhedonia_2w": "present", "sleep_appetite_energy_disturbance": "present", "suicidal_ideation_or_plan": "present"},
            ),
            "confirmed_with_dsm_gate": evaluate_hypothesis_v2(
                ds["major_depressive_disorder"], "outpatient",
                {"structured_clinical_interview_dsm_icd": "positive"},
                {"depressed_mood_2w": "present"},
                criteria_answers={"duration_2w_and_impairment": "true", "no_prior_mania_or_organic": "true"},
            ),
        },
        "gv5_cse_zero_evidence_and_stat_glucose": {
            "zero_evidence_safe": evaluate_hypothesis_v2(ds["convulsive_status_epilepticus"], "emergency", {}),
            "active_seizure_confirmed_urgent": evaluate_hypothesis_v2(
                ds["convulsive_status_epilepticus"], "emergency", {},
                {"continuous_gtc_ge_5min": "present"},
            ),
        },
        "gv6_differential_acute_dyspnea": evaluate_differential_panel(
            cube, "acute_dyspnea_adult", "emergency",
            shared_concept_results={"concept_hypoxemia": "present"},
            per_disease_findings={
                "community_acquired_pneumonia": {"fever_gt_38": "present", "focal_crackles_or_consolidation": "present"},
                "heart_failure_reduced_ef": {"orthopnea": "present", "elevated_jvp_hepatojugular": "present"},
            },
            patient_modifiers={"host_immune_status": "immunocompetent"},
        ),
        "gv7_vectorial_maturity": {
            did: audit_disease_maturity_v2(entry, gmap, pascal_rx_kb, True, cmap)
            for did, entry in sorted(ds.items())
        },
        "gv8_global_explorer_pool": {
            "er_mixed_dyspnea_immunocompetent": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={
                    "concept_hypoxemia": "present",
                    "focal_crackles_or_consolidation": "present",
                    "orthopnea": "present",
                    "elevated_jvp_hepatojugular": "present",
                },
                patient_modifiers={"host_immune_status": "immunocompetent"},
            )),
            "outpatient_depression_phq9_14": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "outpatient",
                concept_findings={"depressed_mood_2w": "present", "suicidal_ideation_or_plan": "present"},
                concept_tests={"phq9_screen": 14},
            )),
            "er_active_seizure_stat_lane": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={"continuous_gtc_ge_5min": "present"},
            )),
            "ward_febrile_ic_hrct_pos": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "ward",
                concept_findings={"concept_fever_refractory": "present"},
                concept_tests={"hrct_chest": "positive"},
                chief_complaint_id="cc_fever_infection",
            )),
            "er_dyspnea_cc_with_seizure_no_tunnel_vision": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={"continuous_gtc_ge_5min": "present"},
                chief_complaint_id="cc_dyspnea_respiratory",
            )),
        },
        "gv9_sprint12_propedeutics_and_rx_coupling": {
            "er_vitals_grayzone_hypoglycemia_stat": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                bedside_vitals={"temp_c": 38.6, "hr_bpm": 112, "rr_bpm": 26, "sbp_mmhg": 108, "dbp_mmhg": 66, "spo2_pct": 90, "capillary_glucose_mg_dl": 52},
                demographics={"age_years": 78, "weight_kg": 92, "height_cm": 170},
                chief_complaint_id="cc_dyspnea_respiratory",
            )),
            "ward_ipa_rifampin_rx_coupling": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "ward",
                concept_findings={"concept_fever_refractory": "present"},
                concept_tests={"hrct_chest": "positive"},
                patient_modifiers={"host_immune_status": "severe_neutropenia_hsct"},
                onset_tempo="subacute_weeks",
                baseline_drug_ids=["rifampin"],
                chief_complaint_id="cc_fever_infection",
            )),
            "outpatient_hfref_echo_unlocks_blue": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "outpatient",
                concept_findings={"orthopnea": "present", "elevated_jvp_hepatojugular": "present"},
                concept_tests={"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"},
                demographics={"age_years": 68},
                onset_tempo="chronic_months",
                chief_complaint_id="cc_edema_congestion",
            )),
            "er_hfref_abcde_shock_and_limited_informant": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={"orthopnea": "absent", "pulmonary_crackles": "present"},
                concept_tests={"nt_probnp": 1100},
                demographics={"age_years": 82},
                abcde_flags={"circulation_shock_or_hypoperfusion": True},
                informant_reliability="limited_altered_sensorium",
                chief_complaint_id="cc_dyspnea_respiratory",
            )),
        },
        "gv10_declarative_vignettes": run_declarative_vignettes_v2(cube),
        "gv11_coarse_subsumption_and_empiric_cap": {
            "er_80yo_coarse_multisystem": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={
                    "concept_dyspnea_progressive": "present",
                    "concept_acute_worsening_dyspnea": "present",
                    "concept_productive_cough": "present",
                    "concept_fever": "present",
                    "concept_bilateral_peripheral_edema": "present",
                    "concept_gait_mobility_limitation": "present",
                },
                demographics={"age_years": 80},
                onset_tempo="acute_on_chronic",
            )),
            "er_hfref_coarse_plus_fine_subsumption": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={
                    "concept_dyspnea_progressive": "present",
                    "concept_orthopnea": "present",
                    "concept_bilateral_peripheral_edema": "present",
                    "concept_peripheral_edema": "present",
                },
            )),
            "er_isolated_fever_cap_no_red": summarize_explorer_for_golden(evaluate_explorer_pool(
                cube,
                "emergency",
                concept_findings={"concept_fever": "present"},
            )),
        },
    }


def run_30_axioms_v2(cube: dict[str, Any], pascal_rx_kb: dict[str, Any] | None) -> tuple[int, int]:
    ds = cube["diseases"]
    gmap = cube["guidelines_registry"]["guidelines"]
    cmap = (cube.get("citations_registry") or {}).get("citations")
    passed = 0
    total = 0

    def check(code: str, desc: str, cond: bool) -> None:
        nonlocal passed, total
        total += 1
        if cond:
            passed += 1
            print(f"  [PASS] {code}: {desc}")
        else:
            print(f"  [FAIL] {code}: {desc}")
            raise AssertionError(f"Axiom failed: {code} — {desc}")

    # A01-A04: Cube & Provenance Integrity
    check("A01", "Zero v2.2 schema, V1-V10 closure, DAG, editorial SHA-256, and PASCAL-Rx route errors", len(validate_cube_v2(cube, pascal_rx_kb)) == 0)
    skel = json.loads(TAXONOMY_PATH.read_text(encoding="utf-8"))
    check("A02", "ICD-11 skeleton covers all 26 official WHO chapters (01-26)", len(skel["chapters"]) == 26)
    check("A03", "Seed diseases (>=5) span >=5 chapters and >=2 diagnostic paradigms (bayesian + criteria_driven)",
          len(ds) >= 5
          and len({d["taxonomy"]["icd11"]["chapter_code"] for d in ds.values()}) >= 5
          and {"bayesian_probabilistic", "criteria_driven"}.issubset({d["diagnostic_paradigm"] for d in ds.values()}))
    bad_g = copy.deepcopy(ds["community_acquired_pneumonia"])
    bad_g["hypothesis_validation_tests"][0]["source_ref"] = ""
    check("A04", "Anti-hallucination gate rejects Grade A test without source_ref", len(validate_disease_entry_v2(bad_g, gmap, pascal_rx_kb, cmap)) >= 1)

    # A05-A10: H-CCLR v2.0 Exact Mathematical Laws (closing D1 & D2)
    # A05: Kish L_p exactness for 2 equal items: M_g == (2 / (1 + r_g)) * mu
    p55 = _kish_lp_exponent(0.55)
    m2, w2 = _lp_norm_and_euler_weights([2.0, 2.0], p55)
    check("A05", "Kish L_p norm exactness: 2 equal items yield (2/(1+r_g))*mu and Euler weights sum to M_g",
          abs(m2 - (2.0 / 1.55) * 2.0) < 1e-12 and abs(sum(w * 2.0 for w in w2) - m2) < 1e-12)

    # A06: Strict monotonicity on the v1.0 counterexample! A=[5,6], adding strictly positive B=[1.5,21] NEVER reduces M_g^+
    m_a, _ = _lp_norm_and_euler_weights([math.log(5.0)], p55)
    m_ab, _ = _lp_norm_and_euler_weights([math.log(5.0), math.log(1.5)], p55)
    check("A06", "Closes D1 counterexample: Kish L_p strictly increases when adding positive test B to A", m_ab > m_a)

    # A07: Exact permutation invariance (0.0 drift & identical SHA-256)
    r_p1 = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"bal_galactomannan": "1_0_to_2_99", "serum_galactomannan": "positive", "hrct_chest": "positive"}, {"pleuritic_chest_pain": "present", "hemoptysis": "present"})
    r_p2 = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"hrct_chest": "positive", "serum_galactomannan": "positive", "bal_galactomannan": "1_0_to_2_99"}, {"hemoptysis": "present", "pleuritic_chest_pain": "present"})
    check("A07", "Exact permutation invariance (0.0 drift and identical SHA-256)",
          r_p1["posterior_probability"] == r_p2["posterior_probability"] and r_p1["audit_envelope"]["output_sha256_prefix"] == r_p2["audit_envelope"]["output_sha256_prefix"])

    # A08: Discordant tests within same axis widen epistemic uncertainty via e_conf = r_g * min(M+, M-)
    r_conc = run_hcclr(ds["invasive_pulmonary_aspergillosis"], "icu", {"bal_galactomannan": "1_0_to_2_99", "serum_galactomannan": "positive"})
    r_disc = run_hcclr(ds["invasive_pulmonary_aspergillosis"], "icu", {"bal_galactomannan": "1_0_to_2_99", "serum_galactomannan": "negative"})
    check("A08", "Discordant tests on same axis widen epistemic half-width H_total via conflict penalty", r_disc["h_total"] > r_conc["h_total"])

    # A09: No-Imputation Axiom
    r_z1 = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "emergency", {})
    r_z2 = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "emergency", {"chest_xray_pa_lat": "not_done", "crp_or_procalcitonin": "indeterminate"}, {"fever_gt_38": "unknown"})
    check("A09", "No-Imputation Axiom: not_done/indeterminate/unknown leaves posterior strictly unchanged", r_z1["posterior_probability"] == r_z2["posterior_probability"])

    # A10: Structural Subsumption in MDD eliminates double-counting while keeping suicidal red flag active!
    r_phq_only = evaluate_hypothesis_v2(ds["major_depressive_disorder"], "outpatient", {"phq9_screen": 12})
    r_phq_plus_sym = evaluate_hypothesis_v2(
        ds["major_depressive_disorder"], "outpatient", {"phq9_screen": 12},
        {"depressed_mood_2w": "present", "anhedonia_2w": "present", "sleep_appetite_energy_disturbance": "present", "suicidal_ideation_or_plan": "present"},
    )
    check("A10", "MDD PHQ-9 subsumes symptoms (zero double-counting) while preserving suicidal_ideation red flag",
          abs(r_phq_only["posterior_mid"] - r_phq_plus_sym["posterior_mid"]) < 1e-12
          and len(r_phq_plus_sym["subsumed_evidence"]) == 4
          and "suicidal_ideation_or_plan" in r_phq_plus_sym["pascal_badge"]["active_red_flags"]
          and r_phq_plus_sym["decision"] == "TEST_TO_VALIDATE")

    # A11-A15: SSLR & Spectrum Overrides Safety (closing D6)
    r_bnp_gray = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {"nt_probnp": 500})
    r_bnp_high = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {"nt_probnp": 8000})
    check("A11", "SSLR numeric mapping distinguishes gray zone NT-proBNP (500) from severe (>5000)",
          r_bnp_gray["posterior_mid"] < 0.45 and r_bnp_high["posterior_mid"] > 0.70)

    r_obese = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": "lt_300"}, patient_modifiers={"obesity_bmi_ge_30": True})
    r_lean = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": "lt_300"})
    check("A12", "Spectrum override: Obese patient with NT-proBNP <300 is NOT falsely ruled out (Amber vs Mint in lean)",
          r_lean["decision"] == "RULED_OUT_EXCLUDE" and r_obese["decision"] != "RULED_OUT_EXCLUDE" and r_obese["posterior_mid"] > r_lean["posterior_mid"] * 2.5)

    r_eld_afeb = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "emergency", {}, {"fever_gt_38": "absent"}, patient_modifiers={"age_ge_75_or_frail": True})
    r_yng_afeb = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "emergency", {}, {"fever_gt_38": "absent"})
    check("A13", "Spectrum override: Elderly frail afebrile CAP neutralizes absence of fever LR-", r_eld_afeb["posterior_mid"] > r_yng_afeb["posterior_mid"])

    r_ic_icu = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {}, {"nonproductive_cough": "present", "progressive_hypoxemia": "present"}, patient_modifiers={"host_immune_status": "immunocompetent"})
    check("A14", "Spectrum override: Immunocompetent ICU patient with cough+hypoxemia NEVER triggers Red Voriconazole",
          r_ic_icu["decision"] == "RULED_OUT_EXCLUDE" and r_ic_icu["posterior_mid"] < 0.03)

    r_non_neut_gm = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"serum_galactomannan": "negative"}, patient_modifiers={"host_immune_status": "non_neutropenic_ic"})
    r_neut_gm = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"serum_galactomannan": "negative"})
    check("A15", "Spectrum override: Non-neutropenic negative serum GM does NOT falsely rule out IPA", r_non_neut_gm["posterior_mid"] > r_neut_gm["posterior_mid"] * 1.5)

    # A16-A22: 4-Action CLU Decision Theorem & Hard Guardrails (closing D3, D4, D7)
    r_cse0 = evaluate_hypothesis_v2(ds["convulsive_status_epilepticus"], "emergency", {})
    r_cap0 = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "icu", {})
    check("A16", "Zero-Evidence Guardrail: CSE ER and CAP ICU with 0 findings NEVER fire Blue or Red",
          r_cse0["decision"] == "TEST_TO_VALIDATE" and r_cse0["reason_code"] == "ZERO_EVIDENCE_INITIAL_WORKUP"
          and r_cap0["decision"] == "TEST_TO_VALIDATE" and r_cap0["pascal_badge"]["is_zero_evidence"] is True)

    r_hf_no_echo = evaluate_hypothesis_v2(
        ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": "gt_5000"},
        {"orthopnea": "present", "elevated_jvp_hepatojugular": "present", "s3_gallop": "present", "pulmonary_crackles": "present"},
    )
    r_hf_with_echo = evaluate_hypothesis_v2(
        ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": "gt_5000", "transthoracic_echocardiogram": "positive"},
        {"orthopnea": "present", "elevated_jvp_hepatojugular": "present"},
        criteria_answers={"lvef_le_40": "true"},
    )
    check("A17", "Definitional Gate: HFrEF cannot turn Blue Confirmado without lvef_le_40=true; turns Blue once confirmed",
          r_hf_no_echo["decision"] != "RULED_IN_TREAT" and "lvef_le_40" in r_hf_no_echo["pascal_badge"]["missing_definitional_items"]
          and r_hf_with_echo["decision"] == "RULED_IN_TREAT")

    r_mdd_bipolar = evaluate_hypothesis_v2(
        ds["major_depressive_disorder"], "outpatient", {"structured_clinical_interview_dsm_icd": "positive"},
        criteria_answers={"duration_2w_and_impairment": "true", "no_prior_mania_or_organic": "false"},
    )
    check("A18", "Definitional Exclusion: prior mania (no_prior_mania=false) excludes Unipolar MDD deterministically",
          r_mdd_bipolar["decision"] == "RULED_OUT_EXCLUDE" and r_mdd_bipolar["reason_code"] == "DEFINITIONAL_EXCLUSION")

    r_cap_mild = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "outpatient", {}, {"fever_gt_38": "present", "focal_crackles_or_consolidation": "present"})
    check("A19", "Endogenous cuts: Mild outpatient CAP has Guardián Clínico = empty (no false Red alert)",
          r_cap_mild["clu_cuts"]["t_emp"] is None and r_cap_mild["decision"] != "EMPIRIC_TREAT_AND_TEST")

    r_hf_eap = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {"nt_probnp": "gt_5000"}, {"acute_hypoxemia_spo2_lt_90": "present", "pulmonary_crackles": "present"})
    check("A20", "Dynamic urgency: HFrEF with acute hypoxemia/EAP automatically activates Guardián Clínico (Red) without static boolean",
          r_hf_eap["decision"] == "EMPIRIC_TREAT_AND_TEST" and r_hf_eap["pascal_badge"]["bandana_color"] == "crimson_red")

    # PASCAL-Rx Coupling Monotonicity: raising rx_line_harm_full_clu raises T_conf strictly!
    r_ipa_isavu = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"hrct_chest": "positive"}, rx_line_harm_full_clu=6.0, rx_line_harm_emp_clu=0.4)
    r_ipa_vori_amio = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "icu", {"hrct_chest": "positive"}, rx_line_harm_full_clu=20.0, rx_line_harm_emp_clu=3.8)
    check("A21", "PASCAL-Rx CLU Coupling: higher Concomitant Rx harm (Vori+Amio vs Isavu) strictly raises T_conf and T_emp",
          r_ipa_vori_amio["clu_cuts"]["t_conf"] > r_ipa_isavu["clu_cuts"]["t_conf"]
          and (r_ipa_vori_amio["clu_cuts"]["t_emp"] or 0) > (r_ipa_isavu["clu_cuts"]["t_emp"] or 0))

    r_cse_act = evaluate_hypothesis_v2(ds["convulsive_status_epilepticus"], "emergency", {}, {"continuous_gtc_ge_5min": "present"})
    check("A22", "Persistent Urgency + Stat Lane: Active CSE confirms with is_urgent_confirmed=True AND exposes bedside_capillary_glucose",
          r_cse_act["decision"] == "RULED_IN_TREAT" and r_cse_act["pascal_badge"]["is_urgent_confirmed"] is True
          and any(s["id"] == "bedside_capillary_glucose" for s in r_cse_act["mandatory_stat_actions"]))

    # A23-A26: Blackwell Credal EVSI / ENBS (1-step & 2-step Bellman) (closing D5)
    # A23: Already ruled out HFrEF -> TTE has EVSI_1step ~ 0 and ENBS <= 0 (or collapses >90%)
    r_hf_pre = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "outpatient", {})
    tte_pre = next(t for t in r_hf_pre["recommended_next_tests"] if t["id"] == "transthoracic_echocardiogram")
    tte_post = next(t for t in r_lean["recommended_next_tests"] if t["id"] == "transthoracic_echocardiogram")
    check("A23", "EVSI collapses >85% after HFrEF rule-out by NT-proBNP <300 (fixing v1.0 +6.50 bug)",
          tte_post["evsi_pascal_clu"] < 0.15 * tte_pre["evsi_pascal_clu"])

    # A24: 2-Step Bellman in IPA Ward ranks HRCT (non-invasive 2h) ahead of invasive BAL GM (18h)
    r_ipa_basal = evaluate_hypothesis_v2(ds["invasive_pulmonary_aspergillosis"], "ward", {}, {"fever_refractory_antibiotics": "present"})
    check("A24", "Bellman 2-step ENBS in IPA ward prioritizes non-invasive HRCT (2h) before invasive BAL (18h)",
          r_ipa_basal["recommended_next_tests"][0]["id"] == "hrct_chest")

    # A25: Unperformed bedside signs receive positive ENBS and are ranked natively
    check("A25", "Unified VoI ranks unperformed bedside physical signs natively (e.g. S3/JVP in HFrEF)",
          len(r_hf_pre["recommended_next_findings"]) >= 4 and r_hf_pre["recommended_next_findings"][0]["enbs_1step_clu"] > 0)

    # A26: Superior modality dominance: positive Lung Ultrasound supersedes negative portable CXR in CAP
    r_lus_cxr = evaluate_hypothesis_v2(ds["community_acquired_pneumonia"], "emergency", {"lung_ultrasound_consolidation": "positive", "chest_xray_pa_lat": "negative"})
    check("A26", "Superior modality dominance: positive bedside Lung US supersedes negative portable CXR",
          any(s["id"] == "chest_xray_pa_lat" and s["subsumed_by"] == "lung_ultrasound_consolidation" for s in r_lus_cxr["subsumed_evidence"])
          and r_lus_cxr["posterior_mid"] > 0.70)

    # A27-A30: Multi-Hypothesis Differential Panel + Vectorial Maturity + Real PASCAL-Rx Cross-Check (closing D8)
    diff_res = evaluate_differential_panel(
        cube, "acute_dyspnea_adult", "emergency",
        shared_concept_results={"concept_hypoxemia": "present"},
        per_disease_findings={
            "community_acquired_pneumonia": {"fever_gt_38": "present", "focal_crackles_or_consolidation": "present"},
            "heart_failure_reduced_ef": {"orthopnea": "present", "elevated_jvp_hepatojugular": "present"},
        },
        patient_modifiers={"host_immune_status": "immunocompetent"},
    )
    check("A27", "Multi-Hypothesis Differential evaluates CAP + HFrEF simultaneously, detects CAP+HFrEF coexistence, and ranks joint ENBS",
          len(diff_res["ranked_hypotheses"]) >= 2
          and len(diff_res["coexistence_alerts"]) == 1
          and diff_res["joint_next_actions"][0]["concept_id"] == "concept_lung_ultrasound"
          and diff_res["joint_next_actions"][0]["joint_enbs_clu"] > 0)

    # A28: Bounded CLU invariant across all action evaluations (0 <= L_low <= J_pascal <= L_high)
    all_bounded = all(
        0.0 <= a["L_low"] <= a["J_pascal"] + 1e-12 and a["J_pascal"] <= a["L_high"] + 1e-12
        for a in r_ipa_isavu["action_evaluations"] + r_hf_eap["action_evaluations"] + r_cap_mild["action_evaluations"]
    )
    check("A28", "Exact Hurwicz CLU bounding invariant: 0 <= L_low <= J_pascal <= L_high across all 4 actions", all_bounded)

    # A29: Vectorial maturity D3-E1-Rx2 for all 5 L4 pilot diseases AND non-Bayesian definitional disease can achieve D3 without invented LRs!
    mat_reports = [audit_disease_maturity_v2(d, gmap, pascal_rx_kb, True, cmap) for d in ds.values()]
    synth_rare = copy.deepcopy(ds["major_depressive_disorder"])
    synth_rare["diagnostic_paradigm"] = "definitional_gold_standard"
    synth_rare["hypothesis_validation_tests"] = [synth_rare["hypothesis_validation_tests"][1]]  # Only 1 gold-standard test, no 3 LRs!
    synth_rare["hypothesis_validation_tests"][0]["subsumes_ids"] = []
    synth_rare.pop("editorial_governance", None)
    rep_rare = audit_disease_maturity_v2(synth_rare, gmap, pascal_rx_kb, True, cmap)
    check("A29", f"Vectorial maturity validates all {len(ds)} L4 diseases (D3-E1-Rx2) AND allows definitional/rare diseases to reach D3 without fake LRs",
          all(r["vector_maturity"] == "D3-E1-Rx2" and r["computed_tier"] == "L4_PASCAL_CLINICO_VERIFIED" for r in mat_reports)
          and rep_rare["d_level"] == "D3")

    # A30: All 5 diseases cross-verified against real PASCAL-Rx v2.1 KB routes
    check("A30", "Real PASCAL-Rx v2.1 KB cross-check verified (30 drugs loaded & all routes valid)",
          pascal_rx_kb is None or (len(pascal_rx_kb["drugs"]) == 30 and len(validate_cube_v2(cube, pascal_rx_kb)) == 0))

    # A31-A35: Global Open-Pool Explorer Engine Axioms
    cat = build_explorer_concept_catalog(cube)
    cat_ids = {c["concept_id"] for c in cat}
    check("A31", "Global Explorer catalog auto-indexes findings/tests, deduplicates hypoxemia, and excludes neutral baseline labs",
          "concept_hypoxemia" in cat_ids
          and "hypoxemia_spo2_lt_92" not in cat_ids
          and "nt_probnp" in cat_ids
          and "cap_severity_and_rx_baseline_labs" not in cat_ids)

    ex_dysp = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={
            "concept_hypoxemia": "present",
            "focal_crackles_or_consolidation": "present",
            "orthopnea": "present",
            "elevated_jvp_hepatojugular": "present",
        },
        patient_modifiers={"host_immune_status": "immunocompetent"},
    )
    active_ids = {h["disease_id"] for h in ex_dysp["active_hypotheses"]}
    bg_ids = {h["disease_id"] for h in ex_dysp["background_hypotheses"]}
    check("A32", "Global Explorer mixed dyspnea activates CAP+HFrEF (+PE/Sepsis hypoxemia), detects CAP+HFrEF coexistence, isolates CSE/MDD in background, and surfaces joint Lung US bundle",
          {"community_acquired_pneumonia", "heart_failure_reduced_ef"}.issubset(active_ids)
          and "convulsive_status_epilepticus" in bg_ids
          and "major_depressive_disorder" in bg_ids
          and any(set(ca["diseases"]) == {"community_acquired_pneumonia", "heart_failure_reduced_ef"} for ca in ex_dysp["coexistence_alerts"])
          and any(t["concept_id"] == "bundle_bedside_lung_ultrasound" and t["joint_enbs_clu"] > 0 for t in ex_dysp["recommended_pool_tests"]))

    ex_mdd = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"depressed_mood_2w": "present", "suicidal_ideation_or_plan": "present"},
        concept_tests={"phq9_screen": 14},
    )
    check("A33", "Global Explorer outpatient depression puts MDD #1 with Bipolar differential active, suicidal red flag & joint DSM mood interview #1",
          ex_mdd["active_hypotheses"][0]["disease_id"] == "major_depressive_disorder"
          and any(h["disease_id"] == "bipolar_disorder" for h in ex_mdd["active_hypotheses"])
          and "suicidal_ideation_or_plan" in ex_mdd["active_hypotheses"][0]["pascal_badge"]["active_red_flags"]
          and ex_mdd["recommended_pool_tests"][0]["concept_id"] == "bundle_structured_mood_dsm_interview")

    ex_cse = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"continuous_gtc_ge_5min": "present"},
    )
    check("A34", "Global Explorer active seizure confirms CSE [URGENTE] #1 and exposes bedside_capillary_glucose STAT lane",
          ex_cse["active_hypotheses"][0]["disease_id"] == "convulsive_status_epilepticus"
          and ex_cse["active_hypotheses"][0]["decision"] == "RULED_IN_TREAT"
          and ex_cse["active_hypotheses"][0]["pascal_badge"]["is_urgent_confirmed"] is True
          and any(sa["id"] == "bedside_capillary_glucose" for sa in ex_cse["mandatory_stat_actions"]))

    ex_sep = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_hypoxemia": "present", "focal_crackles_or_consolidation": "present", "orthopnea": "present"},
        concept_tests={"lung_ultrasound_consolidation": "positive", "lung_ultrasound_b_lines": "negative"},
        patient_modifiers={"host_immune_status": "immunocompetent"},
    )
    cap_p = next(h["posterior_mid"] for h in ex_sep["active_hypotheses"] + ex_sep["ruled_out_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    hf_p = next(h["posterior_mid"] for h in ex_sep["active_hypotheses"] + ex_sep["ruled_out_hypotheses"] if h["disease_id"] == "heart_failure_reduced_ef")
    check("A35", "Global Explorer bedside Lung US (consolidation+ / B-lines-) cleanly separates CAP from HFrEF without false cross-positive",
          cap_p > 0.80 and hf_p < 0.25)

    # A36-A38: Semiology-First Propedeutic Layers, Trajectory & Anti-Tunnel-Vision Axioms
    valid_layers = {"subjective_anamnesis", "objective_vitals", "objective_physical_exam", "diagnostic_test"}
    check("A36", "Every explorer concept carries exact propedeutic semiology_layer and VoI partitions subjective vs objective",
          all(c["semiology_layer"] in valid_layers for c in cat)
          and all(r["semiology_layer"] == "subjective_anamnesis" for r in ex_dysp["recommended_pool_subjective"])
          and all(r["semiology_layer"] in ("objective_vitals", "objective_physical_exam") for r in ex_dysp["recommended_pool_objective"])
          and len(ex_dysp["recommended_pool_subjective"]) + len(ex_dysp["recommended_pool_objective"]) == len(ex_dysp["recommended_pool_findings"]))

    # A37: Semiology-only checkpoint equals posterior when 0 tests, and stays strictly separate once tests are added
    cap_no_test = next(h for h in ex_dysp["active_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    cap_with_test = next(h for h in ex_sep["active_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    check("A37", "Semiology checkpoint matches posterior with 0 tests and isolates pre-test -> semiology -> +tests jump once Lung US is added",
          cap_no_test["after_semiology_probability"] == cap_no_test["posterior_probability"]
          and cap_with_test["posterior_probability"]["low"] > cap_with_test["after_semiology_probability"]["low"] + 0.15)

    # A38: Chief complaint focuses initial empty-state questioning without causing tunnel-vision bias on out-of-complaint red flags
    ex_cc_empty = evaluate_explorer_pool(cube, "emergency", chief_complaint_id="cc_mood_suicidal")
    ex_cc_tunnel = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"continuous_gtc_ge_5min": "present"},
        chief_complaint_id="cc_dyspnea_respiratory",
    )
    cc_mood_focus = next(
        set(c["focus_disease_ids"])
        for c in cube["explorer_concepts"]["chief_complaints"]
        if c["complaint_id"] == "cc_mood_suicidal"
    )
    check("A38", "Chief complaint focuses initial semiology without tunnel vision (out-of-complaint seizure still triggers CSE #1)",
          len(ex_cc_empty["recommended_pool_subjective"]) >= 1
          and all(set(r["diseases_informed"]).issubset(cc_mood_focus) for r in ex_cc_empty["recommended_pool_subjective"])
          and ex_cc_tunnel["active_hypotheses"][0]["disease_id"] == "convulsive_status_epilepticus"
          and ex_cc_tunnel["active_hypotheses"][0]["decision"] == "RULED_IN_TREAT")

    # A39-A44: Sprint 1+2 Propedeutics, Continuous Vitals, ABCDE, Rx-Coupling & Guideline Integrity
    ex_vit = evaluate_explorer_pool(
        cube, "emergency",
        bedside_vitals={"temp_c": 38.6, "hr_bpm": 112, "rr_bpm": 26, "sbp_mmhg": 108, "dbp_mmhg": 66, "spo2_pct": 90, "capillary_glucose_mg_dl": 52},
        demographics={"age_years": 78, "weight_kg": 92, "height_cm": 170},
        chief_complaint_id="cc_dyspnea_respiratory",
    )
    cap_vit = next(h for h in ex_vit["active_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    cap_vit_ev_ids = {ae["id"] for ae in cap_vit["applied_evidence"]}
    check("A39", "Continuous vitals avoid thermal eConfG & RR=26 false LR-, compute S/F & BMI, and fire minute-0 hypoglycemia STAT alert",
          "fever_gt_38" in cap_vit_ev_ids
          and "hypothermia_lt_36" not in cap_vit_ev_ids
          and "tachypnea_ge_30" not in cap_vit_ev_ids
          and ex_vit["vitals_summary"]["sf_ratio"] is not None and ex_vit["vitals_summary"]["sf_ratio"] < 438.0
          and ex_vit["vitals_summary"]["bmi"] is not None and ex_vit["vitals_summary"]["bmi"] >= 30.0
          and any(s["id"] == "stat_hypoglycemia_dextrose_rescue" for s in ex_vit["mandatory_stat_actions"]))

    r_bnp_out200 = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": 200})
    r_bnp_er42 = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {"nt_probnp": 1100}, age_years=42)
    r_bnp_er82 = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {"nt_probnp": 1100}, age_years=82)
    ex_ref_abs = evaluate_explorer_pool(cube, "ward", concept_findings={"concept_fever_refractory": "absent"})
    cap_ref_abs = next(h for h in ex_ref_abs["active_hypotheses"] + ex_ref_abs["ruled_out_hypotheses"] + ex_ref_abs["background_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    check("A40", "Age/setting NT-proBNP cutoffs (outpatient >=125; ER age-stratified) + present_only propagation of concept_fever_refractory",
          r_bnp_out200["decision"] != "RULED_OUT_EXCLUDE"
          and r_bnp_er42["posterior_mid"] > r_bnp_er82["posterior_mid"]
          and cap_ref_abs["evidence_match_count"] == 0)

    ex_hyper = evaluate_explorer_pool(cube, "emergency", onset_tempo="hyperacute_min")
    ex_chron = evaluate_explorer_pool(cube, "emergency", onset_tempo="chronic_months")
    cse_hyper = next(h["posterior_mid"] for h in ex_hyper["active_hypotheses"] + ex_hyper["ruled_out_hypotheses"] + ex_hyper["background_hypotheses"] if h["disease_id"] == "convulsive_status_epilepticus")
    cse_chron = next(h["posterior_mid"] for h in ex_chron["active_hypotheses"] + ex_chron["ruled_out_hypotheses"] + ex_chron["background_hypotheses"] if h["disease_id"] == "convulsive_status_epilepticus")
    r_inf_rel = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {}, {"orthopnea": "absent"}, informant_reliability="reliable")
    r_inf_lim = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {}, {"orthopnea": "absent"}, informant_reliability="limited_altered_sensorium")
    ex_shock = evaluate_explorer_pool(cube, "emergency", concept_findings={"pulmonary_crackles": "present"}, abcde_flags={"circulation_shock_or_hypoperfusion": True})
    hf_shock = next(h for h in ex_shock["active_hypotheses"] if h["disease_id"] == "heart_failure_reduced_ef")
    hf_noshock = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {}, {"pulmonary_crackles": "present"})
    check("A41", "ALICIA onset tempo shifts priors, limited informant damps negative subjective LR-, and ABCDE shock elevates acute delay rate",
          cse_hyper > cse_chron * 4.0
          and r_inf_lim["posterior_mid"] > r_inf_rel["posterior_mid"]
          and hf_shock["stakes_clu"]["delay_rate_per_hour"] > hf_noshock["stakes_clu"]["delay_rate_per_hour"]
          and any(s["id"] == "stat_abcde_hemodynamic_stabilization" for s in ex_shock["mandatory_stat_actions"]))

    ex_ipa_clean = evaluate_explorer_pool(
        cube, "ward", concept_findings={"concept_fever_refractory": "present"}, concept_tests={"hrct_chest": "positive"},
        patient_modifiers={"host_immune_status": "severe_neutropenia_hsct"},
    )
    ex_ipa_rif = evaluate_explorer_pool(
        cube, "ward", concept_findings={"concept_fever_refractory": "present"}, concept_tests={"hrct_chest": "positive"},
        patient_modifiers={"host_immune_status": "severe_neutropenia_hsct"}, baseline_drug_ids=["rifampin"],
    )
    ipa_c = next(h for h in ex_ipa_clean["active_hypotheses"] if h["disease_id"] == "invasive_pulmonary_aspergillosis")
    ipa_r = next(h for h in ex_ipa_rif["active_hypotheses"] if h["disease_id"] == "invasive_pulmonary_aspergillosis")
    cse_mero = estimate_disease_rx_coupling(ds["convulsive_status_epilepticus"], "emergency", ["meropenem"], [])
    check("A42", "PASCAL-Rx Explorer coupling raises IPA T_conf on Rifampin (all 1L azoles blocked) and offers clean CSE alternative on Meropenem",
          ipa_r["clu_cuts"]["t_conf"] > ipa_c["clu_cuts"]["t_conf"]
          and ipa_r["rx_coupling"]["all_1l_blocked"] is True
          and any(a["id"] == "DXGR_IPA_STRONG_CYP3A4_INDUCER" for a in ipa_r["rx_coupling"]["alerts"])
          and cse_mero["all_1l_blocked"] is False)

    ex_hf_echo = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"orthopnea": "present", "elevated_jvp_hepatojugular": "present"},
        concept_tests={"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"},
        chief_complaint_id="cc_edema_congestion",
    )
    hf_echo_row = next(h for h in ex_hf_echo["active_hypotheses"] if h["disease_id"] == "heart_failure_reduced_ef")
    ex_anti_prem = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"focal_crackles_or_consolidation": "present"},
        chief_complaint_id="cc_dyspnea_respiratory",
    )
    cap_curb = next(h for h in ex_anti_prem["active_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")["criteria_summaries"][0]
    check("A43", "Positive Echo auto-unlocks HFrEF Blue Confirmado, CURB-65 interval tracks No-Imputation, and VoI prevents premature closure",
          hf_echo_row["decision"] == "RULED_IN_TREAT"
          and cap_curb["criteria_id"] == "curb65_cap_severity" and cap_curb["score_interval"] == {"low": 0.0, "high": 5.0}
          and any(t["concept_id"] == "bundle_bedside_lung_ultrasound" for t in ex_anti_prem["recommended_pool_tests"]))

    r_mdd_nosuic = evaluate_hypothesis_v2(ds["major_depressive_disorder"], "outpatient", {}, {"depressed_mood_2w": "present"})
    r_mdd_suic = evaluate_hypothesis_v2(ds["major_depressive_disorder"], "outpatient", {}, {"depressed_mood_2w": "present", "suicidal_ideation_or_plan": "present"})
    valid_systems = {"abcde_general", "respiratory", "cardiovascular", "neurological", "perfusion_abdomen_skin", "mental_status", "history", "diagnostic_test"}
    valid_techs = {"vital_measurement", "inspection", "palpation", "percussion", "auscultation", "bedside_maneuver", "neuro_focal", "mental_status_exam", "interview", "diagnostic_test"}
    check("A44", "Conditional suicide STAT protocol fires only with red flags + full catalog exam_system/exam_technique/category domains verified",
          not any(s["id"] == "suicide_crisis_safety_protocol" for s in r_mdd_nosuic["mandatory_stat_actions"])
          and any(s["id"] == "suicide_crisis_safety_protocol" for s in r_mdd_suic["mandatory_stat_actions"])
          and all(c["exam_system"] in valid_systems and c["exam_technique"] in valid_techs for c in cat)
          and any(c["concept_id"] == "chest_xray_pa_lat" and c["domain"] == "imagenes" for c in cat)
          and any(c["concept_id"] == "phq9_screen" and c["domain"] == "escalas_y_neurofisiologia" for c in cat))

    # =========================================================================
    # A45-A56: FASE 0 ("Cimientos de Escala") FORMAL SCALING & SAFETY AXIOMS
    # =========================================================================

    # A45: Disease ID rename invariance (ZERO hardcoded disease IDs in engine!)
    clone_hf = copy.deepcopy(ds["heart_failure_reduced_ef"])
    clone_hf["id"] = "synth_clone_hfref"
    clone_hf.pop("editorial_governance", None)
    r_orig_hf = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "outpatient", {"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"}, {"orthopnea": "present"}, age_years=68)
    r_cln_hf = evaluate_hypothesis_v2(clone_hf, "outpatient", {"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"}, {"orthopnea": "present"}, age_years=68)
    pf_orig = derive_criteria_prefill_for_disease(ds["heart_failure_reduced_ef"], "outpatient", {"orthopnea": "present"}, {"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"}, {}, {"age_years": 68}, {})
    pf_cln = derive_criteria_prefill_for_disease(clone_hf, "outpatient", {"orthopnea": "present"}, {"nt_probnp": 2400, "transthoracic_echocardiogram": "positive"}, {}, {"age_years": 68}, {})
    check("A45", "Disease ID rename invariance: cloned HFrEF yields identical posterior, CLU cuts (<1e-12), and declarative criteria prefill",
          abs(r_orig_hf["posterior_mid"] - r_cln_hf["posterior_mid"]) < 1e-12
          and abs(r_orig_hf["clu_cuts"]["t_conf"] - r_cln_hf["clu_cuts"]["t_conf"]) < 1e-12
          and pf_orig == pf_cln and pf_cln.get("lvef_le_40") == "true" and pf_cln.get("elevated_natriuretic_peptides") == "true")

    # A46: Disease #6 vital-concept collision resilience (canonical auto-binding prevents Day-0 crash!)
    cube_d6 = copy.deepcopy(cube)
    sepsis_d6 = copy.deepcopy(ds["community_acquired_pneumonia"])
    sepsis_d6["id"] = "synth_sepsis_disease6"
    sepsis_d6["name_es"] = "Sepsis bacteriana (Prueba Enfermedad #6)"
    sepsis_d6.pop("editorial_governance", None)
    cube_d6["diseases"]["synth_sepsis_disease6"] = sepsis_d6
    ex_d6 = evaluate_explorer_pool(
        cube_d6, "emergency",
        bedside_vitals={"temp_c": 39.1, "rr_bpm": 32, "sbp_mmhg": 84, "spo2_pct": 89, "gcs_total": 13},
        use_fast_index=True,
    )
    active_d6 = {h["disease_id"] for h in ex_d6["active_hypotheses"]}
    check("A46", "Disease #6 sharing fever/hypotension/tachypnea/confusion auto-binds to canonical vital concepts without collision",
          "community_acquired_pneumonia" in active_d6
          and "synth_sepsis_disease6" in active_d6
          and "concept_fever" in ex_d6["vitals_summary"]["derived_concept_findings"]
          and "concept_hypotension" in ex_d6["vitals_summary"]["derived_concept_findings"])

    # A47: Negative-point criteria (Wells -2 unknown -> low <= high) & non-monotonic excluded_item_ids
    synth_wells = copy.deepcopy(ds["community_acquired_pneumonia"])
    synth_wells["diagnostic_criteria"] = [
        {
            "id": "synth_wells_dvt",
            "name": "Wells DVT (prueba puntos negativos)",
            "criteria_type": "point_score",
            "items": [
                {"id": "active_cancer", "label": "Cáncer activo", "points": 1},
                {"id": "calf_swelling", "label": "Edema pantorrilla >3 cm", "points": 1},
                {"id": "alt_dx_likely", "label": "Diagnóstico alternativo más probable", "points": -2},
            ],
            "evaluation_rules": [
                {"classification": "Wells >=2 (Probable)", "min_score": 2, "clinical_action": "Eco Doppler"},
                {"classification": "Wells <2 (Improbable)", "max_score": 1, "clinical_action": "Dímero-D"},
            ],
        },
        {
            "id": "synth_non_mono",
            "name": "Criterio con exclusión (non-monotonic)",
            "criteria_type": "categorical_rules",
            "items": [
                {"id": "core_sign", "label": "Signo nuclear"},
                {"id": "exclusion_factor", "label": "Factor excluyente"},
            ],
            "evaluation_rules": [
                {"classification": "Cumple sin exclusión", "required_item_ids": ["core_sign"], "excluded_item_ids": ["exclusion_factor"], "clinical_action": "Confirmar"},
            ],
        },
    ]
    w_res = evaluate_diagnostic_criteria_py(synth_wells, "synth_wells_dvt", {"active_cancer": "true", "calf_swelling": "true"})
    nm_unk = evaluate_diagnostic_criteria_py(synth_wells, "synth_non_mono", {"core_sign": "true"})
    nm_excl = evaluate_diagnostic_criteria_py(synth_wells, "synth_non_mono", {"core_sign": "true", "exclusion_factor": "true"})
    nm_ok = evaluate_diagnostic_criteria_py(synth_wells, "synth_non_mono", {"core_sign": "true", "exclusion_factor": "false"})
    check("A47", "Negative-point criteria preserve low <= high on unknown (-2 -> [0, 2]) and non-monotonic excluded_item_ids stay sound",
          w_res["score_interval"] == {"low": 0.0, "high": 2.0}
          and w_res["status"] == "INDETERMINATE_MISSING_ITEMS"
          and nm_unk["status"] == "INDETERMINATE_MISSING_ITEMS"
          and nm_excl["status"] == "NOT_MET"
          and nm_ok["status"] == "DETERMINATE")

    # A48: Acyclic DAG validation (V3), V2 SSLR coherence, V4 expert_calibrated grade gate, V8 withdrawn guideline, V10 tamper seal
    bad_cyc = copy.deepcopy(ds["major_depressive_disorder"])
    bad_cyc.pop("editorial_governance", None)
    bad_cyc["hypothesis_validation_tests"][0]["subsumes_ids"] = ["structured_clinical_interview_dsm_icd"]
    bad_cyc["hypothesis_validation_tests"][1]["subsumes_ids"] = ["phq9_screen"]
    bad_tamper = copy.deepcopy(ds["community_acquired_pneumonia"])
    bad_tamper["pretest_priors_by_setting"]["emergency"]["low"] = 0.09
    bad_sslr = copy.deepcopy(ds["community_acquired_pneumonia"])
    bad_sslr.pop("editorial_governance", None)
    bad_sslr["hypothesis_validation_tests"][2]["strata"][2]["p_given_no_disease"] = 0.05  # p1/p0 = 6.8 outside [1.8, 3.0]
    bad_gmap = copy.deepcopy(gmap)
    bad_gmap["ATS_IDSA_CAP_2019"]["status"] = "withdrawn"
    bad_cube_cyc = copy.deepcopy(cube)
    bad_cube_cyc["explorer_concepts"]["concept_relations"]["implies"].append({"from": "concept_fever", "to": "concept_fever_refractory"})
    check("A48", "Validator V2/V3/V8/V10 blocks subsumes & implies cycles, SSLR incoherence, withdrawn guidelines, and editorial payload tamper",
          any("V3 cycle" in e for e in validate_disease_entry_v2(bad_cyc, gmap, pascal_rx_kb, cmap))
          and any("V10 editorial_governance" in e for e in validate_disease_entry_v2(bad_tamper, gmap, pascal_rx_kb, cmap))
          and any("V2 p1/p0" in e for e in validate_disease_entry_v2(bad_sslr, gmap, pascal_rx_kb, cmap))
          and any("V8 withdrawn" in e for e in validate_disease_entry_v2(ds["community_acquired_pneumonia"], bad_gmap, pascal_rx_kb, cmap))
          and any("implies DAG" in e for e in validate_cube_v2(bad_cube_cyc, pascal_rx_kb))
          and all(c.get("hpo_id") and c.get("snomed_ct") for c in cat if c["concept_id"] in ("concept_hypoxemia", "concept_fever", "concept_hypothermia", "concept_tachypnea", "concept_hypotension")))

    # A49: Formal DAG implies modal laws (Modus Ponens, Contrapositive Modus Tollens, and Asymmetry)
    ex_mp = evaluate_explorer_pool(cube, "ward", concept_findings={"concept_fever_refractory": "present"})
    cap_mp = next(h for h in ex_mp["active_hypotheses"] + ex_mp["ruled_out_hypotheses"] + ex_mp["background_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    ex_mt = evaluate_explorer_pool(cube, "ward", concept_findings={"concept_fever": "absent"})
    ipa_mt = next(h for h in ex_mt["active_hypotheses"] + ex_mt["ruled_out_hypotheses"] + ex_mt["background_hypotheses"] if h["disease_id"] == "invasive_pulmonary_aspergillosis")
    ex_asym = evaluate_explorer_pool(cube, "ward", concept_findings={"concept_fever_refractory": "absent"})
    cap_asym = next(h for h in ex_asym["active_hypotheses"] + ex_asym["ruled_out_hypotheses"] + ex_asym["background_hypotheses"] if h["disease_id"] == "community_acquired_pneumonia")
    check("A49", "Formal DAG implies: refractory=present -> CAP fever=present; fever=absent -> contrapositive IPA absent; refractory=absent leaves CAP untouched",
          any(ae["id"] == "fever_gt_38" and ae["state"] == "present" for ae in cap_mp["applied_evidence"])
          and any(ae["id"] == "fever_refractory_antibiotics" and ae["state"] == "absent" for ae in ipa_mt["applied_evidence"])
          and cap_asym["evidence_match_count"] == 0)

    # A50: Declarative cutoff_policy (age_linear_floor D-dimer) + result_mode=dynamic_delta (hs-cTn 0h/1h) + symmetric VoI spectrum_overrides
    synth_pe_acs = copy.deepcopy(ds["heart_failure_reduced_ef"])
    synth_pe_acs.pop("editorial_governance", None)
    synth_pe_acs["hypothesis_validation_tests"].append({
        "id": "age_adj_ddimer",
        "name": "Dímero-D ajustado por edad",
        "category": "laboratory",
        "role": "screening_rule_out",
        "lr_pos": {"low": 1.6, "high": 2.4},
        "lr_neg": {"low": 0.05, "high": 0.14},
        "result_mode": "continuous_cutoffs",
        "cutoff_policy": {
            "kind": "age_linear_floor",
            "floor": 500.0,
            "slope_per_year": 10.0,
            "min_age_for_linear": 50.0,
            "high_cutoff": 2000.0,
            "stratum_ids": {"below_cutoff": "below_cut", "above_cutoff": "above_cut", "very_high": "very_high"},
        },
        "strata": [
            {"stratum_id": "below_cut", "label": "<corte", "sslr": {"low": 0.05, "high": 0.14}, "p_given_disease": 0.05, "p_given_no_disease": 0.55},
            {"stratum_id": "above_cut", "label": ">=corte", "sslr": {"low": 1.3, "high": 2.1}, "p_given_disease": 0.60, "p_given_no_disease": 0.38},
            {"stratum_id": "very_high", "label": ">=2000", "sslr": {"low": 3.5, "high": 6.5}, "p_given_disease": 0.35, "p_given_no_disease": 0.07},
        ],
        "evidence_grade": "A",
        "evidence_origin": "meta_analysis_dta",
        "source_ref": "ESC_HF_2021_2023",
        "turnaround_hours": 1.0,
        "invasiveness": "minimally_invasive",
        "care_settings": ["emergency"],
        "independence_group": "fibrinolysis",
        "axis_correlation_tier": "independent",
    })
    synth_pe_acs["hypothesis_validation_tests"].append({
        "id": "hs_ctn_0h_1h",
        "name": "Troponina ultrasensible protocolo 0h/1h",
        "category": "laboratory",
        "role": "confirmatory_rule_in",
        "lr_pos": {"low": 8.0, "high": 18.0},
        "lr_neg": {"low": 0.02, "high": 0.08},
        "result_mode": "dynamic_delta",
        "delta_rules": [
            {"stratum_id": "rule_out_0h1h", "lt_t0": 12.0, "lt_abs_delta": 3.0, "require_t1": True},
            {"stratum_id": "rule_in_0h1h", "min_t0": 52.0},
            {"stratum_id": "rule_in_0h1h", "min_abs_delta": 5.0, "require_t1": True},
            {"stratum_id": "observe_zone", "min_t0": 0.0},
        ],
        "strata": [
            {"stratum_id": "rule_out_0h1h", "label": "Descarte 0h/1h", "sslr": {"low": 0.02, "high": 0.08}, "p_given_disease": 0.02, "p_given_no_disease": 0.62},
            {"stratum_id": "observe_zone", "label": "Observación", "sslr": {"low": 0.50, "high": 1.20}, "p_given_disease": 0.23, "p_given_no_disease": 0.32},
            {"stratum_id": "rule_in_0h1h", "label": "Rule-in 0h/1h", "sslr": {"low": 9.0, "high": 16.0}, "p_given_disease": 0.75, "p_given_no_disease": 0.06},
        ],
        "evidence_grade": "A",
        "evidence_origin": "meta_analysis_dta",
        "source_ref": "ESC_HF_2021_2023",
        "turnaround_hours": 1.5,
        "invasiveness": "minimally_invasive",
        "care_settings": ["emergency"],
        "independence_group": "myocardial_necrosis",
        "axis_correlation_tier": "independent",
    })
    dd_40 = evaluate_hypothesis_v2(synth_pe_acs, "emergency", {"age_adj_ddimer": 680}, age_years=40)
    dd_78 = evaluate_hypothesis_v2(synth_pe_acs, "emergency", {"age_adj_ddimer": 680}, age_years=78)
    tn_ro = evaluate_hypothesis_v2(synth_pe_acs, "emergency", {"hs_ctn_0h_1h": {"t0": 8.0, "t1": 9.5, "delta_hours": 1.0}})
    tn_ri = evaluate_hypothesis_v2(synth_pe_acs, "emergency", {"hs_ctn_0h_1h": {"t0": 14.0, "t1": 24.0, "delta_hours": 1.0}})
    bnp_clean_voi = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {})
    bnp_ckd_voi = evaluate_hypothesis_v2(ds["heart_failure_reduced_ef"], "emergency", {}, patient_modifiers={"ckd_gfr_lt_30": True})
    evsi_bnp_clean = next(t["evsi_pascal_clu"] for t in bnp_clean_voi["recommended_next_tests"] if t["id"] == "nt_probnp")
    evsi_bnp_ckd = next(t["evsi_pascal_clu"] for t in bnp_ckd_voi["recommended_next_tests"] if t["id"] == "nt_probnp")
    check("A50", "Declarative age_linear_floor D-dimer + dynamic_delta hs-cTn 0h/1h + symmetric VoI kappa override on CKD NT-proBNP",
          dd_40["posterior_mid"] > dd_78["posterior_mid"] * 3.0
          and tn_ri["posterior_mid"] > 0.75 and tn_ro["posterior_mid"] < 0.08
          and evsi_bnp_ckd < evsi_bnp_clean)

    # A51: onset_tempo alone never promotes 0-finding diseases into ACTIVE_MATCH while shifting background probabilities via taxonomy.temporal_pattern
    check("A51", "onset_tempo alone keeps 0 diseases in ACTIVE_MATCH (zero alarm flood) while updating background posterior via temporal_pattern_sslr",
          len(ex_hyper["active_hypotheses"]) == 0
          and len(ex_chron["active_hypotheses"]) == 0
          and cse_hyper > cse_chron * 4.0)

    # A52: Anti-alarm-fatigue scalable stress test (N>=100 ER pool: all real ER diseases + >=20 low-prior clones + isolated fever 38.4C -> 0 false Red/Blue)
    cube_50 = copy.deepcopy(cube)
    base_er_count = sum(1 for d in ds.values() if "emergency" in (d.get("pretest_priors_by_setting") or {}))
    target_pool_a52 = max(100, base_er_count + 20)
    clones_50 = target_pool_a52 - base_er_count
    for k in range(clones_50):
        cl = copy.deepcopy(ds["community_acquired_pneumonia"])
        cl["id"] = f"synth_lowprior_{k:02d}"
        cl["name_es"] = f"Entidad febril rara #{k:02d}"
        cl["pretest_priors_by_setting"]["emergency"] = {"low": 0.005, "high": 0.015}
        cl.pop("editorial_governance", None)
        cube_50["diseases"][cl["id"]] = cl
    ex_50 = evaluate_explorer_pool(cube_50, "emergency", bedside_vitals={"temp_c": 38.4}, use_fast_index=True)
    false_red_blue = [
        h["disease_id"] for h in ex_50["active_hypotheses"]
        if h["disease_id"].startswith("synth_lowprior_") and h["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
    ]
    check("A52", f"Anti-alarm-fatigue stress (N={target_pool_a52} ER pool, isolated fever 38.4C): ZERO false Blue/Red alerts on {clones_50} low-prior diseases",
          ex_50["evaluated_pool_size"] == target_pool_a52 and len(false_red_blue) == 0)

    # A53: Shared-test deduplication & joint ENBS aggregation (no duplicate concept_id in recommended_pool_tests!)
    cube_sh_test = copy.deepcopy(cube)
    cube_sh_test["explorer_concepts"]["shared_concepts"].append({
        "concept_id": "concept_shared_thoracic_pocus",
        "label_es": "POCUS torácico compartido (consolidación + líneas B)",
        "kind": "test",
        "semiology_layer": "diagnostic_test",
        "exam_system": "diagnostic_test",
        "exam_technique": "diagnostic_test",
        "domain": "imagenes",
        "is_red_flag": False,
        "replaces_native_keys": [
            "community_acquired_pneumonia:lung_ultrasound_consolidation",
            "heart_failure_reduced_ef:lung_ultrasound_b_lines",
        ],
        "disease_targets": {
            "community_acquired_pneumonia": "lung_ultrasound_consolidation",
            "heart_failure_reduced_ef": "lung_ultrasound_b_lines",
        },
        "target_propagation": {},
    })
    ex_sht = evaluate_explorer_pool(
        cube_sh_test, "emergency",
        concept_findings={"concept_hypoxemia": "present", "focal_crackles_or_consolidation": "present", "orthopnea": "present"},
        patient_modifiers={"host_immune_status": "immunocompetent"},
        use_fast_index=False,
    )
    sh_rows = [t for t in ex_sht["recommended_pool_tests"] if t["concept_id"] == "concept_shared_thoracic_pocus"]
    all_t_cids = [t["concept_id"] for t in ex_sht["recommended_pool_tests"]]
    check("A53", "Shared-test aggregation deduplicates concept_id and computes joint ENBS across both informed diseases",
          len(sh_rows) == 1
          and sh_rows[0]["diseases_informed"] == ["community_acquired_pneumonia", "heart_failure_reduced_ef"]
          and len(all_t_cids) == len(set(all_t_cids)))

    # A54: Exact bit-for-bit SHA-256 & <1e-12 parity between CompiledCubeIndex 2-stage fast path and naive evaluation
    fast_idx = compile_cube_index(cube)
    r_fast = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"concept_fever_refractory": "present"},
        concept_tests={"hrct_chest": "positive"},
        patient_modifiers={"host_immune_status": "severe_neutropenia_hsct"},
        onset_tempo="subacute_weeks",
        baseline_drug_ids=["rifampin"],
        chief_complaint_id="cc_fever_infection",
        compiled_index=fast_idx,
        use_fast_index=True,
    )
    r_naive = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"concept_fever_refractory": "present"},
        concept_tests={"hrct_chest": "positive"},
        patient_modifiers={"host_immune_status": "severe_neutropenia_hsct"},
        onset_tempo="subacute_weeks",
        baseline_drug_ids=["rifampin"],
        chief_complaint_id="cc_fever_infection",
        use_fast_index=False,
    )
    check("A54", "Exact bit-for-bit SHA-256 and <1e-12 numerical parity between 2-stage CompiledCubeIndex and naive evaluation",
          r_fast["audit_envelope"]["output_sha256_prefix"] == r_naive["audit_envelope"]["output_sha256_prefix"]
          and abs(r_fast["total_active_evpi_clu"] - r_naive["total_active_evpi_clu"]) < 1e-12
          and [t["concept_id"] for t in r_fast["recommended_pool_tests"]] == [t["concept_id"] for t in r_naive["recommended_pool_tests"]])

    # A55: Scale latency benchmark (N=200 synthetic ER pool with CompiledCubeIndex warm query << 100ms in Python)
    cube_200 = copy.deepcopy(cube)
    clones_200 = max(0, 200 - base_er_count)
    for k in range(clones_200):
        cl = copy.deepcopy(ds["major_depressive_disorder"])
        cl["id"] = f"synth_scale_{k:03d}"
        cl["name_es"] = f"Entidad escala #{k:03d}"
        cl["pretest_priors_by_setting"]["emergency"] = {"low": 0.01, "high": 0.03}
        cl.pop("editorial_governance", None)
        cube_200["diseases"][cl["id"]] = cl
    idx_200 = compile_cube_index(cube_200)
    # Warm up zero-baseline cache once
    evaluate_explorer_pool(cube_200, "emergency", concept_findings={"focal_crackles_or_consolidation": "present"}, compiled_index=idx_200, use_fast_index=True)
    t_s = time.perf_counter()
    res_200 = evaluate_explorer_pool(
        cube_200, "emergency",
        concept_findings={"focal_crackles_or_consolidation": "present", "orthopnea": "present"},
        compiled_index=idx_200,
        use_fast_index=True,
    )
    dt_ms = (time.perf_counter() - t_s) * 1000.0
    check("A55", f"CompiledCubeIndex 2-stage query at N={res_200['evaluated_pool_size']} finishes fast ({dt_ms:.2f} ms < 100 ms in Python)",
          res_200["evaluated_pool_size"] >= 200 and dt_ms < 100.0)

    # A56: Zero PASCAL-Rx drift + Tier-2 ATC_CLASS_SAFETY_MATRIX protects pending_rx_monograph & excludes Azithromycin J01FA10 from CYP3A4
    mdd_lin = estimate_disease_rx_coupling(ds["major_depressive_disorder"], "outpatient", ["linezolid"], [], cube=cube)
    cse_fent = estimate_disease_rx_coupling(ds["convulsive_status_epilepticus"], "emergency", ["fentanyl"], [], cube=cube)
    azithro_tags = infer_tags_from_atc(["J01FA10"])
    clarithro_tags = infer_tags_from_atc(["J01FA09"])
    snap_ok = (pascal_rx_kb is None) or (
        len(PASCAL_RX_DRUG_CATALOG) == len(pascal_rx_kb["drugs"])
        and abs(PASCAL_RX_DRUG_CATALOG["acetaminophen"]["daily_dose_mg"] - float(pascal_rx_kb["drugs"]["acetaminophen"]["reference_daily_dose_mg"])) < 1e-9
    )
    v_run = run_declarative_vignettes_v2(cube)
    check("A56", f"Zero PASCAL-Rx drift + Tier-2 ATC protects unlinked Sertraline+Linezolid & Lorazepam+Fentanyl + Azithromycin J01FA10 excluded + {len(v_run)} vignettes PASS",
          snap_ok
          and any(a["id"] == "GR_LINEZOLID_SSRI" and a["resolution_tier"] == "atc_class_fallback" for a in mdd_lin["alerts"])
          and any(a["id"] == "GR_CLASS_BZD_OPIOID_RESP_DEP" and a["resolution_tier"] == "atc_class_fallback" for a in cse_fent["alerts"])
          and "CYP3A4_STRONG_INH" not in azithro_tags and "QT_KNOWN" in azithro_tags
          and "CYP3A4_STRONG_INH" in clarithro_tags
          and len(v_run) >= 3 * len(ds))

    # A57: Ola 1A-1 PE — Real age-adjusted D-dimer (76yo ruled out vs 42yo active at 680 ng/mL), Wells No-Imputation & Apixaban+Rifampin guardrail
    pe_76 = evaluate_hypothesis_v2(ds["pulmonary_embolism"], "emergency", {"ddimer_age_adjusted": 680}, age_years=76)
    pe_42 = evaluate_hypothesis_v2(ds["pulmonary_embolism"], "emergency", {"ddimer_age_adjusted": 680}, age_years=42)
    wells_unk = evaluate_diagnostic_criteria_py(ds["pulmonary_embolism"], "wells_pe_score", {
        "dvt_clinical_signs": "true",
        "alternative_dx_less_likely": "unknown",
        "heart_rate_gt_100": "true",
        "immobilization_or_surgery_4w": "false",
        "prior_dvt_or_pe": "false",
        "hemoptysis_item": "false",
        "active_malignancy": "false",
    })
    pe_rif = estimate_disease_rx_coupling(ds["pulmonary_embolism"], "emergency", ["rifampin"], [], cube=cube)
    check("A57", "Ola 1A-1 PE: Real age-adjusted D-dimer (76yo rule-out vs 42yo active at 680 ng/mL), Wells No-Imputation & Apixaban+Rifampin guardrail",
          pe_76["decision"] == "RULED_OUT_EXCLUDE"
          and pe_42["posterior_mid"] > pe_76["posterior_mid"] * 5.0
          and wells_unk["score_interval"] == {"low": 4.5, "high": 7.5}
          and any(a["id"] == "GR_RIFAMPIN_DOAC" for a in pe_rif["alerts"]))

    # A58: Ola 1A-1 ACS — Real hs-cTn 0h/1h dynamic_delta (rule-in vs rule-out), inverse chest-wall tenderness LR, cc_chest_pain & Omeprazole+Clopidogrel Tier-2
    acs_in = evaluate_hypothesis_v2(
        ds["acute_coronary_syndrome"], "emergency",
        {"ecg_12lead_ischemic_st_t": "st_depression_or_t_inversion", "hs_ctn_0h_1h": {"t0": 18.0, "t1": 31.0, "delta_hours": 1.0}},
        {"substernal_pressure_chest_pain": "present", "radiating_chest_pain_both_arms": "present"},
    )
    acs_out = evaluate_hypothesis_v2(
        ds["acute_coronary_syndrome"], "emergency",
        {"ecg_12lead_ischemic_st_t": "normal_non_ischemic", "hs_ctn_0h_1h": {"t0": 6.0, "t1": 7.0, "delta_hours": 1.0}},
    )
    acs_base = evaluate_hypothesis_v2(ds["acute_coronary_syndrome"], "emergency", {})
    acs_msk = evaluate_hypothesis_v2(ds["acute_coronary_syndrome"], "emergency", {}, {"chest_wall_reproducible_tenderness": "present"})
    ex_cp = evaluate_explorer_pool(cube, "emergency", chief_complaint_id="cc_chest_pain")
    check("A58", "Ola 1A-1 ACS: Real hs-cTn 0h/1h dynamic_delta (rule-in vs rule-out), inverse chest-wall LR, cc_chest_pain & Omeprazole+Clopidogrel Tier-2",
          acs_in["decision"] == "RULED_IN_TREAT"
          and acs_out["decision"] == "RULED_OUT_EXCLUDE"
          and acs_msk["posterior_mid"] < acs_base["posterior_mid"] * 0.5
          and any("acute_coronary_syndrome" in r["diseases_informed"] for r in ex_cp["recommended_pool_subjective"]))

    # A59: Ola 1A-1 Sepsis + Bacterial Meningitis — Multi-disease vitals without collision, STAT bundles & Meropenem+Valproate guardrail
    ex_sm = evaluate_explorer_pool(
        cube, "emergency",
        bedside_vitals={"temp_c": 39.2, "sbp_mmhg": 82, "gcs_total": 12, "hr_bpm": 118, "rr_bpm": 31},
        concept_findings={"nuchal_rigidity_meningismus": "present", "suspected_or_documented_infection_focus": "present"},
    )
    sm_active = {h["disease_id"] for h in ex_sm["active_hypotheses"]}
    sm_stats = {sa["id"] for sa in ex_sm["mandatory_stat_actions"]}
    sep_valp = estimate_disease_rx_coupling(ds["sepsis_septic_shock"], "emergency", ["valproate"], [], cube=cube)
    check("A59", "Ola 1A-1 Sepsis+ABM: Multi-disease vitals activate Sepsis+ABM+CAP cleanly, expose STAT Hour-1/ABM-before-CT lanes & Meropenem+Valproate guardrail",
          {"sepsis_septic_shock", "acute_bacterial_meningitis", "community_acquired_pneumonia"}.issubset(sm_active)
          and "sepsis_hour1_bundle_cultures_lactate_abx" in sm_stats
          and "abm_stat_abx_dexamethasone_before_ct" in sm_stats
          and any(a["id"] == "GR_CARBAPENEM_VALPROATE" for a in sep_valp["alerts"]))

    # A60: Ola 1A-1 DKA — Bedside glucose 420 auto-fires concept_hyperglycemia_ge_200, STAT K+ before insulin, VBG+Lactate bundle & beta-OHB supersedes urine dipstick
    ex_dka = evaluate_explorer_pool(
        cube, "emergency",
        bedside_vitals={"capillary_glucose_mg_dl": 420, "rr_bpm": 32, "hr_bpm": 122, "sbp_mmhg": 86},
        concept_findings={"polyuria_polydipsia_dehydration": "present"},
    )
    dka_active = {h["disease_id"] for h in ex_dka["active_hypotheses"]}
    dka_stats = {sa["id"] for sa in ex_dka["mandatory_stat_actions"]}
    dka_sup = evaluate_hypothesis_v2(
        ds["diabetic_ketoacidosis"], "emergency",
        {"capillary_beta_hydroxybutyrate": 4.4, "urine_ketones_dipstick": "negative"},
        {"hyperglycemia_ge_200": "present"},
    )
    dka_alone = evaluate_hypothesis_v2(
        ds["diabetic_ketoacidosis"], "emergency",
        {"capillary_beta_hydroxybutyrate": 4.4},
        {"hyperglycemia_ge_200": "present"},
    )
    check("A60", "Ola 1A-1 DKA: Glucose 420 ranks DKA #1 + STAT K+ before insulin + VBG/Lactate bundle + beta-OHB supersedes negative urine dipstick (0.0 drift)",
          ex_dka["active_hypotheses"][0]["disease_id"] == "diabetic_ketoacidosis"
          and "stat_hyperglycemia_ketones_vbg" in dka_stats
          and "dka_stat_potassium_before_insulin" in dka_stats
          and any(t["concept_id"] == "bundle_vbg_lactate_ketones_bmp" and t["joint_enbs_clu"] > 0 for t in ex_dka["recommended_pool_tests"])
          and abs(dka_sup["posterior_mid"] - dka_alone["posterior_mid"]) < 1e-12
          and not any(ae["id"] == "urine_ketones_dipstick" for ae in dka_sup["applied_evidence"]))

    # A61: Ola 1A-2 AIS vs ICH — Mutually exclusive CT gate, cc_headache_focal_neuro CT bundle & Alteplase+Apixaban Tier-2
    diff_stroke = evaluate_differential_panel(
        cube, "acute_focal_neurologic_deficit", "emergency",
        shared_concept_results={"concept_focal_neuro_weakness": "present", "concept_facial_droop": "present"},
        per_disease_tests={
            "acute_ischemic_stroke": {"ct_head_noncontrast_stroke": "intracerebral_hemorrhage_detected"},
            "intracerebral_hemorrhage": {"ct_head_noncontrast_ich": "positive"},
        },
        per_disease_criteria={
            "acute_ischemic_stroke": {"noncontrast_ct_no_hemorrhage": "false"},
            "intracerebral_hemorrhage": {"ct_head_confirmed_parenchymal_blood": "true"},
        },
    )
    ais_row = next(h for h in diff_stroke["ranked_hypotheses"] if h["disease_id"] == "acute_ischemic_stroke")
    ich_row = next(h for h in diff_stroke["ranked_hypotheses"] if h["disease_id"] == "intracerebral_hemorrhage")
    ex_stroke = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_focal_neuro_weakness": "present", "concept_facial_droop": "present"},
        chief_complaint_id="cc_headache_focal_neuro",
    )
    ais_pkg_doac = compile_treatment_line_for_pascal_rx_py(
        ds["acute_ischemic_stroke"], "ais_hyperacute_reperfusion", "ais_1L_iv_thrombolysis_alteplase",
        baseline_orders=[{"drug_id": "apixaban", "daily_dose_mg": 10.0, "route": "oral", "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 60, "loading_dose_given": False, "indication": "AF", "indication_criticality": 85, "relapse_daily_hazard": 0.01}],
        cube=cube,
    )
    check("A61", "Ola 1A-2 AIS vs ICH: CT blood excludes AIS & confirms ICH (mutually_exclusive_clusters), cc_headache_focal_neuro surfaces CT bundle & Alteplase+Apixaban Tier-2",
          ich_row["decision"] == "RULED_IN_TREAT"
          and ais_row["decision"] == "RULED_OUT_EXCLUDE" and ais_row["reason_code"] == "DEFINITIONAL_EXCLUSION"
          and (ich_row["competitive_probability"] or 0.0) > (ais_row["competitive_probability"] or 0.0) * 5.0
          and any(t["concept_id"] == "bundle_ct_head_noncontrast" and t["joint_enbs_clu"] > 0 for t in ex_stroke["recommended_pool_tests"])
          and any(sa["id"] == "ais_stat_glucose_and_ct_within_20min" for sa in ex_stroke["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_AIS_THROMBOLYSIS_ON_DOAC" for a in ais_pkg_doac["disease_drug_alerts"])
          and any(a["id"] == "GR_CLASS_THROMBOLYTIC_DOAC_BLEED" and a["resolution_tier"] == "atc_class_fallback" for a in ais_pkg_doac["disease_drug_alerts"]))

    # A62: Ola 1A-2 AECOPD — Hypercapnic acidosis confirms + Rome severe NIV + Doxy+Calcium chelation & Opioid respiratory depression
    copd_sev = evaluate_hypothesis_v2(
        ds["copd_acute_exacerbation"], "emergency",
        {"abg_hypercapnia_respiratory_acidosis": "acute_respiratory_acidosis_ph_le_7_35"},
        {"known_copd_or_smoking_biomass_history": "present", "worsening_dyspnea_and_sputum_purulence": "present", "diffuse_expiratory_wheezing_prolonged_exp": "present", "accessory_muscle_use_or_hypercapnic_drowsiness": "present"},
    )
    rome_sev = evaluate_diagnostic_criteria_py(ds["copd_acute_exacerbation"], "rome_gold_aecopd_severity", {
        "rome_rr_ge_24": "true",
        "rome_hr_ge_95": "true",
        "rome_spo2_lt_92": "true",
        "rome_crp_ge_10": "unknown",
        "rome_acidosis_hypercapnia": "true",
    })
    copd_pkg = compile_treatment_line_for_pascal_rx_py(
        ds["copd_acute_exacerbation"], "aecopd_moderate_severe_acute", "aecopd_1L_saba_prednisone_doxycycline",
        baseline_orders=[
            {"drug_id": "calcium_carbonate", "daily_dose_mg": 1500.0, "route": "oral", "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 90, "loading_dose_given": False, "indication": "Osteopenia", "indication_criticality": 20, "relapse_daily_hazard": 0.001},
            {"drug_id": "fentanyl", "daily_dose_mg": 1.2, "route": "iv", "infusion_mode": "continuous", "therapy_status": "new_start", "days_on_therapy": 1, "loading_dose_given": False, "indication": "Pain", "indication_criticality": 40, "relapse_daily_hazard": 0.01},
        ],
        cube=cube,
    )
    check("A62", "Ola 1A-2 AECOPD: Hypercapnic ABG confirms + STAT O2/NIV lane + Rome AECOPD_SEVERE_NIV + Doxy/Calcium & Opioid guardrails",
          copd_sev["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "aecopd_stat_controlled_o2_and_niv_eval" for sa in copd_sev["mandatory_stat_actions"])
          and "AECOPD_SEVERE_NIV" in rome_sev["matched_classifications"]
          and any(a["id"] == "DXGR_AECOPD_DOXY_CATION_CHELATION" for a in copd_pkg["disease_drug_alerts"])
          and any(a["id"] == "DXGR_AECOPD_OPIOID_BZD_RESP_DEPRESSION" for a in copd_pkg["disease_drug_alerts"]))

    # A63: Ola 1A-2 HFpEF vs HFrEF — Shared nt_probnp informs both, HFpEF echo unlocks HFpEF while keeping HFrEF blocked, obesity override & NSAID harm
    ex_hfpef = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"orthopnea": "present", "elevated_jvp_hepatojugular": "present", "atrial_fibrillation_or_cardiometabolic_phenotype": "present"},
        concept_tests={"nt_probnp": 1600, "transthoracic_echocardiogram_hfpef": "positive"},
        demographics={"age_years": 72, "weight_kg": 96, "height_cm": 168},
        chief_complaint_id="cc_edema_congestion",
    )
    hfpef_row = next(h for h in ex_hfpef["active_hypotheses"] if h["disease_id"] == "heart_failure_preserved_ef")
    hfref_row = next(h for h in ex_hfpef["active_hypotheses"] if h["disease_id"] == "heart_failure_reduced_ef")
    hfpef_obese = evaluate_hypothesis_v2(
        ds["heart_failure_preserved_ef"], "outpatient",
        {"nt_probnp": "lt_300"},
        {"orthopnea": "present", "atrial_fibrillation_or_cardiometabolic_phenotype": "present"},
        patient_modifiers={"obesity_bmi_ge_30": True},
    )
    hfpef_nsaid = estimate_disease_rx_coupling(ds["heart_failure_preserved_ef"], "outpatient", ["ibuprofen"], [], cube=cube)
    check("A63", "Ola 1A-2 HFpEF vs HFrEF: Shared NT-proBNP activates both, Echo HFpEF unlocks HFpEF while HFrEF awaits LVEF<=40%, obese override & NSAID harm",
          hfpef_row["decision"] == "RULED_IN_TREAT"
          and hfref_row["decision"] != "RULED_IN_TREAT" and "lvef_le_40" in hfref_row["pascal_badge"]["missing_definitional_items"]
          and hfpef_obese["decision"] != "RULED_OUT_EXCLUDE"
          and any(c["criteria_id"] == "h2fpef_score" and c["score_interval"]["low"] >= 7.0 for c in hfpef_row["criteria_summaries"])
          and any(a["id"] == "DXGR_HFPEF_NSAIDS_HARM" for a in hfpef_nsaid["alerts"]))

    # A64: Ola 1A-2 Bipolar vs MDD — Mutually exclusive mania confirms Bipolar & excludes unipolar MDD + Antidepressant switch & Lithium+NSAID Tier-2
    diff_mood = evaluate_differential_panel(
        cube, "depressive_mood_spectrum", "outpatient",
        shared_concept_results={"concept_depressed_mood": "present", "concept_suicidal_ideation": "present"},
        per_disease_findings={"bipolar_disorder": {"prior_or_current_mania_hypomania": "present", "decreased_need_for_sleep_grandiosity": "present"}},
        per_disease_tests={"bipolar_disorder": {"structured_bipolar_dsm_interview": "positive"}},
        per_disease_criteria={
            "bipolar_disorder": {"lifetime_mania_or_hypomania_criterion": "true", "no_substance_or_medical_cause": "true"},
            "major_depressive_disorder": {"no_prior_mania_or_organic": "false"},
        },
    )
    bip_row = next(h for h in diff_mood["ranked_hypotheses"] if h["disease_id"] == "bipolar_disorder")
    mdd_row = next(h for h in diff_mood["ranked_hypotheses"] if h["disease_id"] == "major_depressive_disorder")
    bip_pkg = compile_treatment_line_for_pascal_rx_py(
        ds["bipolar_disorder"], "bipolar_acute_and_maintenance", "bipolar_1L_quetiapine_and_lithium",
        baseline_orders=[
            {"drug_id": "ibuprofen", "daily_dose_mg": 1200.0, "route": "oral", "infusion_mode": "bolus", "therapy_status": "new_start", "days_on_therapy": 2, "loading_dose_given": False, "indication": "Pain", "indication_criticality": 20, "relapse_daily_hazard": 0.001},
            {"drug_id": "venlafaxine", "daily_dose_mg": 75.0, "route": "oral", "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 30, "loading_dose_given": False, "indication": "Depression", "indication_criticality": 40, "relapse_daily_hazard": 0.002},
        ],
        cube=cube,
    )
    check("A64", "Ola 1A-2 Bipolar vs MDD: Prior mania confirms Bipolar & excludes MDD (mutually_exclusive_clusters) + Antidepressant switch & Lithium+NSAID Tier-2",
          bip_row["decision"] == "RULED_IN_TREAT"
          and mdd_row["decision"] == "RULED_OUT_EXCLUDE" and mdd_row["reason_code"] == "DEFINITIONAL_EXCLUSION"
          and (bip_row["competitive_probability"] or 0.0) > (mdd_row["competitive_probability"] or 0.0) * 3.0
          and any(a["id"] == "DXGR_BIPOLAR_ANTIDEPRESSANT_MONOTHERAPY_SWITCH" for a in bip_pkg["disease_drug_alerts"])
          and any(a["id"] == "GR_CLASS_LITHIUM_NSAID_TOXICITY" and a["resolution_tier"] == "atc_class_fallback" for a in bip_pkg["disease_drug_alerts"]))

    # A65: Ola 1A Full Closure — 15/15 L4 diseases, 45/45 declarative vignettes & 3 real mutually_exclusive_clusters panels
    syn_map = cube.get("syndromes") or {}
    me_clusters_ok = all(
        sid in syn_map and len(syn_map[sid].get("mutually_exclusive_clusters") or []) >= 1
        for sid in ("acute_focal_neurologic_deficit", "acute_heart_failure_phenotype", "depressive_mood_spectrum")
    )
    check("A65", f"Ola 1A Full Closure: {len(ds)} (>=15) L4 diseases (D3-E1-Rx2), {len(v_run)} (>=45) declarative vignettes & 3 mutually_exclusive_clusters panels verified",
          len(ds) >= 15
          and len(v_run) >= 45
          and me_clusters_ok)

    # A66: Base de Escala v3 — Declarative Narrative Fields Preserved Through Validation & Engine-Core Stripping
    synth_narr = copy.deepcopy(ds["acute_ischemic_stroke"])
    synth_narr["id"] = "synth_acute_cholecystitis"
    synth_narr["signs_and_symptoms"][0]["narrative_phrases_es"] = ["signo de murphy positivo", "dolor en hipocondrio derecho"]
    synth_narr["signs_and_symptoms"][0]["narrative_intrinsic_absent_es"] = ["murphy negativo"]
    synth_narr["hypothesis_validation_tests"][0]["narrative_numeric_prefixes"] = [
        {"label_es": "Lipasa", "unit": " U/L", "prefix_re": "lipasa", "min": 5, "max": 20000}
    ]
    synth_narr["hypothesis_validation_tests"][0]["narrative_qualitative_rules"] = [
        {"value": "positive", "label_es": "Eco vesicular positiva", "phrases": ["litiasis vesicular con pared engrosada"]}
    ]
    synth_narr["editorial_governance"]["clinical_payload_sha256"] = compute_clinical_payload_sha256(synth_narr)
    stripped_narr = strip_disease_for_engine_core(synth_narr)
    check("A66", "Scale v3 Declarative Narrative: validator & engine-core stripper preserve narrative_phrases_es, intrinsic_absent & dynamic test extractors",
          len(validate_disease_entry_v2(synth_narr, gmap, pascal_rx_kb, cmap)) == 0
          and stripped_narr["signs_and_symptoms"][0].get("narrative_phrases_es") == ["signo de murphy positivo", "dolor en hipocondrio derecho"]
          and stripped_narr["signs_and_symptoms"][0].get("narrative_intrinsic_absent_es") == ["murphy negativo"]
          and len(stripped_narr["hypothesis_validation_tests"][0].get("narrative_numeric_prefixes") or []) == 1
          and len(stripped_narr["hypothesis_validation_tests"][0].get("narrative_qualitative_rules") or []) == 1)

    # A67: Base de Escala v3 — Zero-Drift Engine-Core Sharding Parity (<1e-12 & identical SHA-256 + <45% payload + full shard reconstruction)
    ec_path = SHARDS_DIR / "engine_core_v3.json"
    mf_path = SHARDS_DIR / "manifest_v3.json"
    ec_cube = json.loads(ec_path.read_text(encoding="utf-8"))
    mf_v3 = json.loads(mf_path.read_text(encoding="utf-8"))
    ex_full_s = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_hypoxemia": "present", "orthopnea": "present", "focal_crackles_or_consolidation": "present"},
        concept_tests={"nt_probnp": 2400},
        bedside_vitals={"temp_c": 38.7, "rr_bpm": 28, "spo2_pct": 89},
        demographics={"age_years": 74},
        baseline_drug_ids=["ibuprofen", "rifampin"],
    )
    ex_core_s = evaluate_explorer_pool(
        ec_cube, "emergency",
        concept_findings={"concept_hypoxemia": "present", "orthopnea": "present", "focal_crackles_or_consolidation": "present"},
        concept_tests={"nt_probnp": 2400},
        bedside_vitals={"temp_c": 38.7, "rr_bpm": 28, "spo2_pct": 89},
        demographics={"age_years": 74},
        baseline_drug_ids=["ibuprofen", "rifampin"],
    )
    reconstructed_ids: set[str] = set()
    for ch_code, ch_meta in mf_v3["chapters"].items():
        ch_data = json.loads((SHARDS_DIR / ch_meta["file"]).read_text(encoding="utf-8"))
        for did, d_obj in ch_data["diseases"].items():
            assert d_obj["evolution"]["prognosis"] == ds[did]["evolution"]["prognosis"]
            reconstructed_ids.add(did)
    max_shard_drift = max(
        abs(a["posterior_mid"] - b["posterior_mid"])
        for a, b in zip(ex_full_s["active_hypotheses"], ex_core_s["active_hypotheses"])
    )
    check("A67", f"Scale v3 Sharding Parity: engine_core_v3 ({mf_v3['compression_ratio']*100:.1f}% size) matches full cube with 0.0 drift, identical SHA-256 & {len(reconstructed_ids)}/{len(ds)} shards reconstructed",
          mf_v3["compression_ratio"] < 0.45
          and max_shard_drift < 1e-12
          and ex_full_s["audit_envelope"]["output_sha256_prefix"] == ex_core_s["audit_envelope"]["output_sha256_prefix"]
          and reconstructed_ids == set(ds.keys()))

    # A68: Base de Escala v3 — Tier-2 WHO Essential ATC Rx2 Maturity & New Class Guardrails (0 Tier-1 drugs -> still D3-E1-Rx2!)
    synth_asthma = copy.deepcopy(ds["copd_acute_exacerbation"])
    synth_asthma["id"] = "synth_tier2_asthma"
    # Keep 2 clinical lines with ONLY Tier-2 WHO Essential ATC drugs (salbutamol R03AC02, prednisone H02AB07, ipratropium R03BB01, MgSO4 B05XA05 — 0 Tier-1 linked drugs)
    base_l0 = synth_asthma["treatment_schemes"][0]["lines"][0]
    base_l1 = synth_asthma["treatment_schemes"][0]["lines"][1]
    d_tpl = base_l0["regimen_drugs"][0]
    synth_asthma["treatment_schemes"] = [{
        **synth_asthma["treatment_schemes"][0],
        "lines": [
            {
                **base_l0,
                "regimen_drugs": [
                    {
                        **d_tpl,
                        "drug_name_es": "Salbutamol",
                        "inn_en": "salbutamol",
                        "rxcui": "435",
                        "atc": ["R03AC02"],
                        "pascal_concomitant_link": {
                            **d_tpl["pascal_concomitant_link"],
                            "link_status": "pending_rx_monograph",
                            "pascal_rx_drug_id": None,
                        },
                    },
                    {
                        **base_l0["regimen_drugs"][1],
                        "drug_name_es": "Prednisona",
                        "inn_en": "prednisone",
                        "rxcui": "8640",
                        "atc": ["H02AB07"],
                        "pascal_concomitant_link": {
                            **base_l0["regimen_drugs"][1]["pascal_concomitant_link"],
                            "link_status": "pending_rx_monograph",
                            "pascal_rx_drug_id": None,
                        },
                    },
                ],
            },
            {
                **base_l1,
                "regimen_drugs": [
                    {
                        **d_tpl,
                        "drug_name_es": "Bromuro de ipratropio",
                        "inn_en": "ipratropium",
                        "rxcui": "7213",
                        "atc": ["R03BB01"],
                        "pascal_concomitant_link": {
                            **d_tpl["pascal_concomitant_link"],
                            "link_status": "pending_rx_monograph",
                            "pascal_rx_drug_id": None,
                        },
                    },
                ],
            },
        ],
    }]
    synth_asthma["editorial_governance"]["clinical_payload_sha256"] = compute_clinical_payload_sha256(synth_asthma)
    mat_t2 = audit_disease_maturity_v2(synth_asthma, gmap, pascal_rx_kb, True, cmap)
    pkg_t2_bb = compile_treatment_line_for_pascal_rx_py(
        synth_asthma,
        synth_asthma["treatment_schemes"][0]["scenario_id"],
        synth_asthma["treatment_schemes"][0]["lines"][0]["line_id"],
        baseline_orders=[{
            "drug_id": "propranolol", "atc": ["C07AA05"], "daily_dose_mg": 80.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 180,
            "loading_dose_given": False, "indication": "Migraine", "indication_criticality": 30, "relapse_daily_hazard": 0.002,
        }],
        cube=cube,
    )
    check("A68", "Scale v3 Tier-2 WHO Essential ATC: 0 Tier-1 drugs + 2 ATC-7 drugs reaches D3-E1-Rx2 transparently & fires GR_CLASS_NONSEL_BB_BETA2_ANTAGONISM",
          mat_t2["vector_maturity"] == "D3-E1-Rx2"
          and mat_t2["computed_tier"] == "L4_PASCAL_CLINICO_VERIFIED"
          and mat_t2["rx_linked_drug_count"] == 0
          and mat_t2["rx_tier2_covered_drug_count"] >= 2
          and any(a["id"] == "GR_CLASS_NONSEL_BB_BETA2_ANTAGONISM" and a["resolution_tier"] == "atc_class_fallback" for a in pkg_t2_bb["disease_drug_alerts"]))

    # A69: Ola 1B-1 Real Acute Severe Asthma (pure Tier-2 ATC Rx2) & Acute Pancreatitis (Atlanta 2/3 gate + WATERFALL + Valproate)
    mat_asthma_real = audit_disease_maturity_v2(ds["acute_severe_asthma"], gmap, pascal_rx_kb, True, cmap)
    asthma_bb = compile_treatment_line_for_pascal_rx_py(
        ds["acute_severe_asthma"], "acute_severe_asthma_gina_2024", "asthma_1L_saba_ipratropium_prednisone",
        baseline_orders=[{
            "drug_id": "propranolol", "atc": ["C07AA05"], "daily_dose_mg": 80.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 180,
            "loading_dose_given": False, "indication": "Migraine", "indication_criticality": 30, "relapse_daily_hazard": 0.002,
        }],
        cube=cube,
    )
    panc_blocked = evaluate_hypothesis_v2(
        ds["acute_pancreatitis"], "emergency", {},
        {"epigastric_pain_radiating_to_back": "present", "persistent_nausea_vomiting_pancreatitis": "present", "gallstones_alcohol_or_hypertriglyceridemia_risk": "present"},
    )
    panc_conf = evaluate_hypothesis_v2(
        ds["acute_pancreatitis"], "emergency", {"serum_lipase_u_l": 1200},
        {"epigastric_pain_radiating_to_back": "present", "persistent_nausea_vomiting_pancreatitis": "present"},
        criteria_answers={"atlanta_typical_epigastric_pain": "true", "atlanta_2_of_3_met_or_lipase_3x": "true"},
    )
    check("A69", "Ola 1B-1 Asthma & Pancreatitis: Real Asthma hits D3-E1-Rx2 via pure Tier-2 ATC (0 Tier-1) + Beta-blocker antagonism; Pancreatitis Atlanta gate unlocks at Lipase 1200",
          mat_asthma_real["vector_maturity"] == "D3-E1-Rx2"
          and mat_asthma_real["rx_linked_drug_count"] == 0
          and mat_asthma_real["rx_tier2_covered_drug_count"] >= 4
          and any(a["id"] == "GR_CLASS_NONSEL_BB_BETA2_ANTAGONISM" for a in asthma_bb["disease_drug_alerts"])
          and panc_blocked["decision"] != "RULED_IN_TREAT"
          and panc_conf["decision"] == "RULED_IN_TREAT")

    # A70: Ola 1B-1 Pyelonephritis + UGIB + Acute AF (Nitrofurantoin block, GBS + Apixaban/NSAID block, ECG gate + CHA2DS2-VA)
    pyelo_nitro = compile_treatment_line_for_pascal_rx_py(
        ds["acute_pyelonephritis"], "pyelonephritis_inpatient_and_outpatient", "pyelo_1L_ceftriaxone_iv",
        baseline_orders=[{
            "drug_id": "nitrofurantoin", "atc": ["J01XE01"], "daily_dose_mg": 200.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "new_start", "days_on_therapy": 1,
            "loading_dose_given": False, "indication": "UTI", "indication_criticality": 40, "relapse_daily_hazard": 0.01,
        }],
        cube=cube,
    )
    ex_af_no_ecg = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"irregularly_irregular_pulse": "present", "acute_palpitations_and_exertional_dyspnea": "present"},
        bedside_vitals={"hr_bpm": 136},
        demographics={"age_years": 77},
    )
    af_no_ecg_row = next(h for h in ex_af_no_ecg["active_hypotheses"] if h["disease_id"] == "acute_atrial_fibrillation")
    ex_af_ecg = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"irregularly_irregular_pulse": "present", "acute_palpitations_and_exertional_dyspnea": "present"},
        concept_tests={"ecg_12lead_af_confirmation": "positive"},
        bedside_vitals={"hr_bpm": 136},
        demographics={"age_years": 77},
    )
    af_ecg_row = next(h for h in ex_af_ecg["active_hypotheses"] if h["disease_id"] == "acute_atrial_fibrillation")
    check("A70", "Ola 1B-1 Pyelo + UGIB + AF: Nitrofurantoin contraindicated in Pyelonephritis; AF blocked until ECG confirms & auto-scores CHA2DS2-VA >=2 for 77yo",
          any(a["id"] == "DXGR_PYELO_NITROFURANTOIN_CONTRAINDICATED" for a in pyelo_nitro["disease_drug_alerts"])
          and af_no_ecg_row["decision"] != "RULED_IN_TREAT"
          and af_ecg_row["decision"] == "RULED_IN_TREAT"
          and any(c["criteria_id"] == "esc_2024_af_diagnosis_and_cha2ds2va" and c["score_interval"]["low"] >= 2.0 for c in af_ecg_row["criteria_summaries"]))

    # A71: Ola 1B-2 Appendicitis + Necrotizing SSTI (CT supersedes negative US; NSTI STAT surgical lane + Meropenem/Valproate & Linezolid/Venlafaxine)
    app_sup = evaluate_hypothesis_v2(
        ds["acute_appendicitis"], "emergency",
        {"rlq_ultrasound_appendix": "negative", "ct_abdomen_pelvis_appendicitis": "positive"},
        {"rlq_pain_mcburney_tenderness": "present", "pain_migration_periumbilical_to_rlq": "present"},
    )
    app_ct_only = evaluate_hypothesis_v2(
        ds["acute_appendicitis"], "emergency",
        {"ct_abdomen_pelvis_appendicitis": "positive"},
        {"rlq_pain_mcburney_tenderness": "present", "pain_migration_periumbilical_to_rlq": "present"},
    )
    ex_nsti = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"expanding_unilateral_erythema_warmth_edema": "present", "nsti_pain_out_of_proportion_bullae_crepitus": "present"},
        bedside_vitals={"sbp_mmhg": 84, "hr_bpm": 124, "temp_c": 38.9},
        baseline_drug_ids=["valproate", "venlafaxine"],
    )
    check("A71", "Ola 1B-2 Appendicitis + NSTI: Positive CT supersedes negative RLQ US (0.0 drift); NSTI triggers STAT surgical debridement lane",
          app_sup["decision"] == "RULED_IN_TREAT"
          and abs(app_sup["posterior_mid"] - app_ct_only["posterior_mid"]) < 1e-12
          and any(sa["id"] == "nsti_stat_surgical_debridement_and_broad_abx" for sa in ex_nsti["mandatory_stat_actions"]))

    # A72: Ola 1B-2 DVT+PE Spectrum + Hypertensive Emergency TOD Gate + AKI KDIGO Gate & STAT Hyperkalemia
    wells_dvt_unk = evaluate_diagnostic_criteria_py(ds["deep_vein_thrombosis"], "wells_dvt_score", {
        "wells_dvt_asymmetric_swelling": "true",
        "wells_dvt_deep_tenderness_pitting": "true",
        "wells_dvt_cancer_immob_prior": "false",
        "wells_dvt_alternative_dx_more_likely": "unknown",
    })
    diff_vte = evaluate_differential_panel(
        cube, "venous_thromboembolism_spectrum", "emergency",
        shared_concept_results={"concept_unilateral_leg_swelling": "present"},
        per_disease_tests={
            "deep_vein_thrombosis": {"compression_venous_ultrasound_dvt": "positive"},
            "pulmonary_embolism": {"ctpa_pulmonary_angiography": "positive"},
        },
    )
    ex_htn_asymp = evaluate_explorer_pool(
        cube, "emergency",
        bedside_vitals={"sbp_mmhg": 196, "dbp_mmhg": 118},
        concept_findings={"severe_bp_ge_180_120_crisis": "present"},
        concept_tests={"target_organ_damage_screen_ecg_trop_renal_tma": "negative"},
    )
    htn_asymp_row = next((h for h in ex_htn_asymp["active_hypotheses"] + ex_htn_asymp["ruled_out_hypotheses"] if h["disease_id"] == "hypertensive_emergency"), None)
    ex_aki = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"oliguria_or_anuria_lt_0_5_ml_kg_h": "present", "volume_overload_uremia_or_hyperkalemia_signs": "present"},
        concept_tests={"serum_creatinine_kdigo_rise": 4.2},
        baseline_drug_ids=["ibuprofen", "spironolactone"],
    )
    aki_row = next(h for h in ex_aki["active_hypotheses"] if h["disease_id"] == "acute_kidney_injury")
    check("A72", "Ola 1B-2 DVT+PE + HTN Emergency + AKI: Wells DVT -2 No-Imputation [1,3] + PE/DVT coexistence; HTN TOD gate excludes asymptomatic BP 196/118; AKI Cr 4.2 confirms + STAT K+ + NSAID/MRA pause",
          wells_dvt_unk["score_interval"] == {"low": 1.0, "high": 3.0}
          and any("deep_vein_thrombosis" in al["diseases"] and "pulmonary_embolism" in al["diseases"] for al in diff_vte["coexistence_alerts"])
          and htn_asymp_row is not None and htn_asymp_row["decision"] == "RULED_OUT_EXCLUDE"
          and aki_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "aki_stat_ecg_hyperkalemia_and_stop_nephrotoxins" for sa in ex_aki["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_AKI_NSAIDS_CONTRAINDICATED" for a in aki_row["rx_coupling"]["alerts"]))

    # A73: Ola 1B Full Closure (v3.0.0-ola1b) — >=25 L4 diseases, >=75 vignettes, 9 ICD-11 chapter shards & <40% compact engine core
    check("A73", f"Ola 1B Full Closure (v3.0): {len(ds)} (>=25) L4 diseases (D3-E1-Rx2), {len(v_run)} (>=75) vignettes, {len(mf_v3['chapters'])} ICD-11 chapter shards & {mf_v3['compression_ratio']*100:.1f}% compact core",
          len(ds) >= 25
          and len(v_run) >= 75
          and len(mf_v3["chapters"]) >= 9
          and mf_v3["compression_ratio"] < 0.40
          and "venous_thromboembolism_spectrum" in syn_map)

    # A74: Ola 2A Acute Aortic Dissection — ADD-RS No-Imputation [1,2], CTA confirms, STAT anti-impulse lane, Apixaban+Thrombolytic+Vasodilator contraindications & 5-Killer Chest Pain panel
    addrs_unk = evaluate_diagnostic_criteria_py(ds["acute_aortic_dissection"], "acc_aha_add_rs_score", {
        "addrs_high_risk_condition": "false",
        "addrs_high_risk_pain": "true",
        "addrs_high_risk_exam": "unknown",
    })
    ex_aortic = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"abrupt_tearing_chest_back_pain": "present", "pulse_or_sbp_differential_gt20": "present"},
        concept_tests={"cta_aorta_dissection": "positive"},
        baseline_drug_ids=["apixaban", "amlodipine"],
    )
    aortic_row = next(h for h in ex_aortic["active_hypotheses"] if h["disease_id"] == "acute_aortic_dissection")
    aortic_tpa = compile_treatment_line_for_pascal_rx_py(
        ds["acute_aortic_dissection"], "acute_aortic_dissection_anti_impulse_2022", "aortic_1L_beta_blocker_plus_fentanyl",
        baseline_orders=[{
            "drug_id": "alteplase", "atc": ["B01AD02"], "daily_dose_mg": 90.0, "route": "iv",
            "infusion_mode": "extended", "therapy_status": "new_start", "days_on_therapy": 1,
            "loading_dose_given": True, "indication": "Suspected STEMI", "indication_criticality": 95, "relapse_daily_hazard": 0.05,
        }],
        cube=cube,
    )
    check("A74", "Ola 2A Aortic Dissection: ADD-RS No-Imputation [1,2], CTA confirms + STAT anti-impulse lane + Apixaban/Thrombolytic/Vasodilator contraindications + 5-killer chest pain panel",
          addrs_unk["score_interval"] == {"low": 1.0, "high": 2.0}
          and aortic_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "aortic_stat_anti_impulse_and_ct_surgery" for sa in ex_aortic["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_AORTIC_ANTICOAGULANT_CONTRAINDICATED" for a in aortic_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_AORTIC_VASODILATOR_BEFORE_BB" for a in aortic_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_AORTIC_THROMBOLYTIC_CONTRAINDICATED" for a in aortic_tpa["disease_drug_alerts"])
          and "acute_catastrophic_chest_pain" in syn_map)

    # A75: Ola 2A Tension Pneumothorax — STAT decompression lane BEFORE CXR & POCUS Lung US supersedes negative portable supine CXR (0.0 drift)
    ptx_sup = evaluate_hypothesis_v2(
        ds["tension_pneumothorax"], "emergency",
        {"portable_supine_cxr_pneumothorax": "negative", "pocus_lung_ultrasound_pneumothorax": "positive"},
        {"absent_unilateral_breath_sounds": "present", "pneumothorax_obstructive_shock_hypoxemia": "present"},
    )
    ptx_us_only = evaluate_hypothesis_v2(
        ds["tension_pneumothorax"], "emergency",
        {"pocus_lung_ultrasound_pneumothorax": "positive"},
        {"absent_unilateral_breath_sounds": "present", "pneumothorax_obstructive_shock_hypoxemia": "present"},
    )
    ex_ptx = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"absent_unilateral_breath_sounds": "present", "pneumothorax_obstructive_shock_hypoxemia": "present"},
        bedside_vitals={"sbp_mmhg": 78, "spo2_pct": 84, "hr_bpm": 134},
    )
    check("A75", "Ola 2A Tension Pneumothorax: STAT needle/finger decompression lane BEFORE CXR + POCUS Lung US supersedes negative supine CXR (0.0 drift)",
          ptx_sup["decision"] == "RULED_IN_TREAT"
          and abs(ptx_sup["posterior_mid"] - ptx_us_only["posterior_mid"]) < 1e-12
          and any(sa["id"] == "tension_ptx_stat_needle_finger_decompression" for sa in ex_ptx["mandatory_stat_actions"]))

    # A76: Ola 2A Pericarditis & Tamponade — ESC 2-of-4 criteria, STAT pericardiocentesis & Colchicine+Clarithromycin Tier-2 CONTRAINDICATED + Furosemide/Apixaban tamponade blocks
    peri_crit = evaluate_diagnostic_criteria_py(ds["acute_pericarditis_tamponade"], "esc_2015_pericarditis_2of4_criteria", {
        "esc_peri_typical_pain": "true",
        "esc_peri_friction_rub": "true",
        "esc_peri_ecg_changes": "unknown",
        "esc_peri_effusion": "unknown",
    })
    ex_tamp = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"pulsus_paradoxus_gt10_or_beck_triad": "present", "tamponade_jvd_and_hypotension": "present"},
        concept_tests={"transthoracic_echo_pocus_pericardial_effusion": "positive"},
        baseline_drug_ids=["clarithromycin", "furosemide", "apixaban"],
    )
    tamp_row = next(h for h in ex_tamp["active_hypotheses"] if h["disease_id"] == "acute_pericarditis_tamponade")
    check("A76", "Ola 2A Pericarditis & Tamponade: ESC 2-of-4 confirmed [2,4], STAT pericardiocentesis + Tier-2 Colchicine+Clarithromycin CONTRAINDICATED + Furosemide/Apixaban blocks",
          peri_crit["score_interval"] == {"low": 2.0, "high": 4.0}
          and "ESC_PERICARDITIS_CONFIRMED" in peri_crit["matched_classifications"]
          and any(sa["id"] == "tamponade_stat_urgent_pericardiocentesis" for sa in ex_tamp["mandatory_stat_actions"])
          and any(a["id"] == "GR_CLASS_COLCHICINE_STRONG_3A4_PGP" and a["resolution_tier"] == "atc_class_fallback" for a in tamp_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_TAMPONADE_DIURETIC_PRELOAD_COLLAPSE" for a in tamp_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_TAMPONADE_ANTICOAGULANT_HEMOPERICARDIUM" for a in tamp_row["rx_coupling"]["alerts"]))

    # A77: Ola 2A Cholecystitis/Cholangitis (TG18 Grade III STAT ERCP) & SBO (CT supersedes plain X-ray + Strangulation STAT surgery)
    ex_chol = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"murphy_sign_ruq_tenderness": "present", "jaundice_cholestasis_charcot": "present", "reynolds_pentad_shock_confusion": "present"},
        concept_tests={"ruq_biliary_ultrasound": "positive"},
    )
    sbo_sup = evaluate_hypothesis_v2(
        ds["acute_bowel_obstruction"], "emergency",
        {"plain_abdominal_xray_sbo": "negative", "ct_abdomen_contrast_sbo": "positive"},
        {"abdominal_distension_sbo": "present", "bilious_or_feculent_vomiting_obstipation": "present", "prior_abdominal_surgery_or_hernia": "present"},
    )
    sbo_ct_only = evaluate_hypothesis_v2(
        ds["acute_bowel_obstruction"], "emergency",
        {"ct_abdomen_contrast_sbo": "positive"},
        {"abdominal_distension_sbo": "present", "bilious_or_feculent_vomiting_obstipation": "present", "prior_abdominal_surgery_or_hernia": "present"},
    )
    ex_sbo_strang = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"abdominal_distension_sbo": "present", "sbo_strangulation_peritonitis_red_flag": "present"},
        concept_tests={"ct_abdomen_contrast_sbo": "positive"},
    )
    check("A77", "Ola 2A Biliary TG18 + Bologna SBO: Reynolds pentad fires STAT ERCP lane; SBO CT supersedes negative plain X-ray (0.0 drift) + strangulation fires STAT laparotomy",
          any(sa["id"] == "cholangitis_stat_biliary_decompression_ercp" for sa in ex_chol["mandatory_stat_actions"])
          and sbo_sup["decision"] == "RULED_IN_TREAT"
          and abs(sbo_sup["posterior_mid"] - sbo_ct_only["posterior_mid"]) < 1e-12
          and any(sa["id"] == "sbo_stat_emergency_laparotomy_strangulation" for sa in ex_sbo_strang["mandatory_stat_actions"])
          and "acute_surgical_abdomen_panel" in syn_map)

    # A78: Ola 2A & Master Nosology Index Closure (v3.1.0-ola2a) — 30/30 L4, 90/90 vignettes, Master Index >=1200 across 26/26 chapters & manifest telemetry
    noso_path = DATA_DIR / "catalog" / "nosology_master_index_v3.json"
    noso = json.loads(noso_path.read_text(encoding="utf-8"))
    noso_live_ids = {e["id"] for e in noso["entities"] if e["status"] == "L4_VERIFIED"}
    noso_cov = mf_v3.get("nosology_coverage") or {}
    check("A78", f"Ola 2A & Master Nosology Closure (v3.1): {len(ds)} (>=30) L4 (D3-E1-Rx2), {len(v_run)} (>=90) vignettes, Master Index {len(noso['entities'])} entities / {noso['summary']['icd11_chapters_mapped']}/26 ICD-11 chapters ({len(noso_live_ids)} L4) & {mf_v3['compression_ratio']*100:.1f}% core",
          len(ds) >= 30
          and len(v_run) >= 90
          and len(noso["entities"]) >= 1200
          and noso["summary"]["icd11_chapters_mapped"] == 26
          and noso_live_ids == set(ds.keys())
          and noso_cov.get("l4_verified_count") == len(ds)
          and noso_cov.get("total_target_entities") == len(noso["entities"])
          and mf_v3["compression_ratio"] < 0.40)

    # A79: Ola 2B OB/GYN Closure (v3.2.0-ola2b) — Cap. 18 live, Preeclampsia MgSO4 STAT + ACEI/NSAID blocks, Ectopic MTX+NSAID Tier-2, PPH E-MOTIVE STAT, Ovarian Torsion normal Doppler never rules out!
    pe_acei = compile_treatment_line_for_pascal_rx_py(
        ds["preeclampsia_eclampsia_hellp"], "preeclampsia_eclampsia_acog_2020", "pe_1L_mgso4_plus_labetalol_iv",
        baseline_orders=[{
            "drug_id": "enalapril", "atc": ["C09AA02"], "daily_dose_mg": 20.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 90,
            "loading_dose_given": False, "indication": "HTN", "indication_criticality": 50, "relapse_daily_hazard": 0.01,
        }],
        cube=cube,
    )
    ect_mtx = compile_treatment_line_for_pascal_rx_py(
        ds["ectopic_pregnancy"], "ectopic_pregnancy_acog_2018", "ectopic_1L_methotrexate_im_unruptured",
        baseline_orders=[{
            "drug_id": "ibuprofen", "daily_dose_mg": 1200.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "new_start", "days_on_therapy": 1,
            "loading_dose_given": False, "indication": "Pelvic pain", "indication_criticality": 30, "relapse_daily_hazard": 0.005,
        }],
        cube=cube,
    )
    ex_pph = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"pph_excessive_bleeding_ge_500_1000ml": "present", "uterine_atony_boggy_uterus": "present"},
        concept_tests={"quantitative_blood_loss_calibrated_drape": "positive"},
    )
    tor_norm_doppler = evaluate_hypothesis_v2(
        ds["ovarian_torsion"], "emergency",
        {"ovarian_color_doppler_flow": "negative", "pelvic_tvus_whirlpool_enlarged_ovary": "positive"},
        {"sudden_severe_unilateral_adnexal_pain": "present", "known_ovarian_cyst_ge_5cm_or_palpable_mass": "present"},
    )
    check("A79", f"Ola 2B OB/GYN Closure (v3.2): {len(ds)} (>=35) L4, {len(v_run)} (>=105) vignettes, Cap. 18 active, Preeclampsia ACEI block, Ectopic MTX+NSAID Tier-2, PPH E-MOTIVE STAT & Ovarian Torsion NOT falsely excluded by normal Doppler",
          len(ds) >= 35
          and len(v_run) >= 105
          and "18" in mf_v3["chapters"]
          and any(a["id"] == "DXGR_PREECLAMPSIA_RAAS_TERATOGEN_CONTRAINDICATED" for a in pe_acei["disease_drug_alerts"])
          and any(a["id"] == "GR_CLASS_MTX_NSAID_TOXICITY" and a["resolution_tier"] == "atc_class_fallback" for a in ect_mtx["disease_drug_alerts"])
          and any(sa["id"] == "pph_stat_emotive_bundle_oxytocin_txa" for sa in ex_pph["mandatory_stat_actions"])
          and tor_norm_doppler["decision"] != "RULED_OUT_EXCLUDE")

    # A80: Ola 2C Global/ID Closure (v3.3.0-ola2c) — 40 L4, 120 vignettes, IE ETE supersedes ETT, Dengue NSAID block + STAT fluid, Malaria Artesunate STAT, TB Xpert supersedes AFB + Rifampin/Apixaban Tier-1, SBP PMN >=250 gate + NSAID/HRS block
    ie_sup = evaluate_hypothesis_v2(
        ds["infective_endocarditis"], "ward",
        {"tte_endocarditis_screen": "negative", "tee_endocarditis_vegetations": "positive", "ie_blood_cultures_3sets_typical": "positive"},
        {"ie_new_regurgitant_heart_murmur": "present"},
    )
    ie_ete_only = evaluate_hypothesis_v2(
        ds["infective_endocarditis"], "ward",
        {"tee_endocarditis_vegetations": "positive", "ie_blood_cultures_3sets_typical": "positive"},
        {"ie_new_regurgitant_heart_murmur": "present"},
    )
    tb_sup = evaluate_hypothesis_v2(
        ds["pulmonary_tuberculosis"], "outpatient",
        {"sputum_afb_smear_zn": "negative", "xpert_mtb_rif_ultra": "positive"},
        {"tb_chronic_cough_ge_2_3_weeks": "present"},
    )
    tb_xpert_only = evaluate_hypothesis_v2(
        ds["pulmonary_tuberculosis"], "outpatient",
        {"xpert_mtb_rif_ultra": "positive"},
        {"tb_chronic_cough_ge_2_3_weeks": "present"},
    )
    tb_doac = estimate_disease_rx_coupling(ds["pulmonary_tuberculosis"], "outpatient", ["apixaban"], [], cube=cube)
    ex_sbp = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"cirrhosis_ascites_decompensation": "present", "sbp_hepatic_encephalopathy_or_aki_shock": "present"},
        concept_tests={"ascitic_fluid_pmn_count": 580},
        baseline_drug_ids=["ibuprofen"],
    )
    sbp_row = next(h for h in ex_sbp["active_hypotheses"] if h["disease_id"] == "spontaneous_bacterial_peritonitis")
    check("A80", f"Ola 2C Global/ID Closure (v3.3): {len(ds)} (>=40) L4, {len(v_run)} (>=120) vignettes, IE ETE>ETT & TB Xpert>AFB (0.0 drift), TB Rifampin+Apixaban Tier-1, SBP PMN 580 gate & Tropical panel",
          len(ds) >= 40
          and len(v_run) >= 120
          and abs(ie_sup["posterior_mid"] - ie_ete_only["posterior_mid"]) < 1e-12
          and abs(tb_sup["posterior_mid"] - tb_xpert_only["posterior_mid"]) < 1e-12
          and any(a["id"] == "GR_RIFAMPIN_DOAC" for a in tb_doac["alerts"])
          and sbp_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_SBP_NSAIDS_AMINOGLYCOSIDES_HRS_CONTRAINDICATED" for a in sbp_row["rx_coupling"]["alerts"])
          and "tropical_hemorrhagic_febrile_syndrome" in syn_map)

    # A81: Ola 2D Endocrine/Anaphylaxis/Tox Closure (v3.4.0-ola2d) — 46 L4, 138 vignettes, Cap. 04 & Cap. 22 live (12 chapters), Anaphylaxis STAT IM Epi + BB/Glucagon guardrail, APAP 4h >=300 high-risk NAC + APAP duplicate block, Adrenal Crisis STAT Hydrocortisone + Rifampin guardrail, Hypoglycemia <54 STAT, Thyroid Storm Amiodarone/AAS block
    anaph_bb = compile_treatment_line_for_pascal_rx_py(
        ds["anaphylaxis_acute"], "anaphylaxis_wao_2020_protocol", "anaph_1L_im_epinephrine_and_crystalloid",
        baseline_orders=[{
            "drug_id": "propranolol", "atc": ["C07AA05"], "daily_dose_mg": 80.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 90,
            "loading_dose_given": False, "indication": "HTN", "indication_criticality": 50, "relapse_daily_hazard": 0.01,
        }],
        cube=cube,
    )
    ex_apap = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"apap_toxic_ingestion_history_ge_10g": "present"},
        concept_tests={"acetaminophen_4h_level_mcg_ml": 340},
        baseline_drug_ids=["acetaminophen"],
    )
    apap_row = next(h for h in ex_apap["active_hypotheses"] if h["disease_id"] == "acetaminophen_overdose")
    ex_ac = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"adrenal_crisis_refractory_shock_vasopressors": "present", "adrenal_crisis_hyponatremia_hyperkalemia_hypoglycemia_triad": "present"},
        baseline_drug_ids=["rifampin"],
    )
    ac_row = next(h for h in ex_ac["active_hypotheses"] if h["disease_id"] == "adrenal_crisis")
    ex_hypo = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hypoglycemia_neuroglycopenia_coma_seizure_focal": "present"},
        concept_tests={"capillary_glucose_hypoglycemia_mg_dl": 38},
    )
    hypo_row = next(h for h in ex_hypo["active_hypotheses"] if h["disease_id"] == "severe_hypoglycemia")
    check("A81", f"Ola 2D Endocrine/Anaphylaxis/Tox Closure (v3.4): {len(ds)} (>=46) L4, {len(v_run)} (>=138) vignettes, Cap. 04 & 22 shards live, Anaphylaxis BB/Glucagon, APAP 340 NAC & duplicate block, Adrenal Crisis STAT + Rifampin, Hypo 38 mg/dL",
          len(ds) >= 46
          and len(v_run) >= 138
          and "04" in mf_v3["chapters"]
          and "22" in mf_v3["chapters"]
          and any(a["id"] == "DXGR_ANAPHYLAXIS_BETA_BLOCKER_GLUCAGON_PATHWAY" for a in anaph_bb["disease_drug_alerts"])
          and apap_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_APAP_DUPLICATE_ACETAMINOPHEN_CONTRAINDICATED" for a in apap_row["rx_coupling"]["alerts"])
          and any(sa["id"] == "adrenal_crisis_stat_hydrocortisone_100mg_and_ns" for sa in ex_ac["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_ADRENAL_CYP3A4_INDUCER_RIFAMPIN_CRISIS" for a in ac_row["rx_coupling"]["alerts"])
          and hypo_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "hypoglycemia_stat_iv_dextrose_or_glucagon_min0" for sa in ex_hypo["mandatory_stat_actions"])
          and "hyperglycemic_and_endocrine_crises" in syn_map)

    # A82: Ola 2E-1 Cardio/Neumo/GI Closure (v3.5a) — 55 L4, 165 vignettes, AMI CTA supersedes normal lactate (0.0 drift), PPU CT supersedes negative upright CXR (0.0 drift), VT Verapamil Tier-2 block, ARDS PaFi 110 + bilateral imaging gate, Cardiogenic Shock BB/CCB block
    ami_sup = evaluate_hypothesis_v2(
        ds["mesenteric_ischemia_acute"], "emergency",
        {"ami_lactate_ddimer_screen": "negative", "cta_abdomen_triphasic_mesenteric": "positive"},
        {"ami_pain_out_of_proportion_to_exam": "present"},
    )
    ami_cta_only = evaluate_hypothesis_v2(
        ds["mesenteric_ischemia_acute"], "emergency",
        {"cta_abdomen_triphasic_mesenteric": "positive"},
        {"ami_pain_out_of_proportion_to_exam": "present"},
    )
    ppu_sup = evaluate_hypothesis_v2(
        ds["peptic_ulcer_perforation"], "emergency",
        {"upright_chest_xray_free_air": "negative", "ct_abdomen_pneumoperitoneum_ppu": "positive"},
        {"ppu_board_like_abdominal_rigidity_peritonitis": "present"},
    )
    ppu_ct_only = evaluate_hypothesis_v2(
        ds["peptic_ulcer_perforation"], "emergency",
        {"ct_abdomen_pneumoperitoneum_ppu": "positive"},
        {"ppu_board_like_abdominal_rigidity_peritonitis": "present"},
    )
    vt_verap = compile_treatment_line_for_pascal_rx_py(
        ds["ventricular_tachycardia_storm"], "vt_storm_esc_2022", "vt_1L_amiodarone_iv_plus_propranolol",
        baseline_orders=[{
            "drug_id": "verapamil", "atc": ["C08DA01"], "daily_dose_mg": 240.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "chronic", "days_on_therapy": 60,
            "loading_dose_given": False, "indication": "HTN", "indication_criticality": 50, "relapse_daily_hazard": 0.01,
        }],
        cube=cube,
    )
    ex_ards = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"concept_hypoxemia": "present", "ards_acute_insult_within_7_days": "present"},
        concept_tests={"ards_pao2_fio2_ratio_mmhg": 110, "ards_chest_imaging_bilateral_opacities": "positive"},
    )
    ards_row = next(h for h in ex_ards["active_hypotheses"] if h["disease_id"] == "ards_acute_respiratory_distress")
    check("A82", f"Ola 2E-1 Cardio/Neumo/GI Closure: {len(ds)} (>=55) L4, {len(v_run)} (>=165) vignettes, AMI CTA>Lactate & PPU CT>CXR (0.0 drift), VT Verapamil block & ARDS PaFi 110 gate",
          len(ds) >= 55
          and len(v_run) >= 165
          and abs(ami_sup["posterior_mid"] - ami_cta_only["posterior_mid"]) < 1e-12
          and abs(ppu_sup["posterior_mid"] - ppu_ct_only["posterior_mid"]) < 1e-12
          and any(a["id"] == "DXGR_VT_NON_DHP_CCB_VERAPAMIL_CONTRAINDICATED" for a in vt_verap["disease_drug_alerts"])
          and ards_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST"))

    # A83: Ola 2E-2 Hepa/Uro/Neuro/Hem/Reum/Tox Closure — Cap. 15 live (Septic Arthritis FA10), SAH Nimodipine+Phenytoin/Apixaban blocks, ALF INR+Encephalopathy gate, Febrile Neutropenia RAN 80 STAT, Septic Arthritis WBC 120k + Steroid block, Torsion TWIST >=5 STAT, Opioid Naloxone & Organophosphate Doubling Atropine STAT
    ex_sa = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"sa_acute_monoarticular_pain_swelling_warmth": "present", "sa_severe_passive_rom_restriction_pseudoparalysis": "present"},
        concept_tests={"synovial_fluid_wbc_count_per_ul": 120000},
    )
    sa_row = next(h for h in ex_sa["active_hypotheses"] if h["disease_id"] == "septic_arthritis")
    sa_steroid = compile_treatment_line_for_pascal_rx_py(
        ds["septic_arthritis"], "septic_arthritis_empiric_iv_and_drainage", "sa_1L_vancomycin_plus_ceftriaxone_and_drainage",
        baseline_orders=[{
            "drug_id": "prednisone", "atc": ["H02AB07"], "daily_dose_mg": 40.0, "route": "oral",
            "infusion_mode": "bolus", "therapy_status": "new_start", "days_on_therapy": 1,
            "loading_dose_given": False, "indication": "Joint pain", "indication_criticality": 20, "relapse_daily_hazard": 0.01,
        }],
        cube=cube,
    )
    ex_fn = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"fn_fever_ge_38_3_in_oncology_chemo_patient": "present", "fn_recent_cytotoxic_chemo_or_hematologic_malignancy": "present"},
        concept_tests={"neutrophil_count_anc_per_ul": 80},
    )
    fn_row = next(h for h in ex_fn["active_hypotheses"] if h["disease_id"] == "febrile_neutropenia")
    ex_op = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"op_killer_bs_bronchorrhea_bronchospasm_bradycardia": "present", "op_dumbels_miosis_salivation_diaphoresis_diarrhea": "present"},
    )
    ex_sah = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_thunderclap_headache": "present", "sah_neck_stiffness_photophobia_vomiting": "present"},
        concept_tests={"ct_head_noncontrast_sah_6h": "positive"},
        baseline_drug_ids=["phenytoin", "apixaban"],
    )
    sah_row = next(h for h in ex_sah["active_hypotheses"] if h["disease_id"] == "subarachnoid_hemorrhage")
    check("A83", f"Ola 2E-2 Closure: Cap. 15 live (Septic Arthritis WBC 120k + Steroid block), FN RAN 80 STAT, SAH CT+Phenytoin/Apixaban blocks & Organophosphate Atropine STAT",
          "15" in mf_v3["chapters"]
          and sa_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(a["id"] == "DXGR_SA_CORTICOSTEROIDS_DESTRUCTION_CONTRAINDICATED" for a in sa_steroid["disease_drug_alerts"])
          and fn_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "fn_stat_antipseudomonal_iv_within_60min_idsa" for sa in ex_fn["mandatory_stat_actions"])
          and any(sa["id"] == "op_stat_ppe_decon_doubling_atropine_pralidoxime" for sa in ex_op["mandatory_stat_actions"])
          and sah_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(a["id"] == "DXGR_SAH_PHENYTOIN_CYP3A4_NIMODIPINE_CONTRAINDICATED" for a in sah_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_SAH_ANTICOAGULANTS_THROMBOLYTICS_CONTRAINDICATED" for a in sah_row["rx_coupling"]["alerts"]))

    # A84: FULL OLA 2 CLOSURE (v3.5.0-ola2-complete) — 63/63 L4 (D3-E1-Rx2), 189 vignettes, 13 ICD-11 chapter shards, 1211 Master Nosology synced, <40% engine_core_v3
    check("A84", f"FULL OLA 2 CLOSURE (v3.5): {len(ds)} (>=63) L4 (D3-E1-Rx2), {len(v_run)} (>=189) vignettes, {len(mf_v3['chapters'])} (>=13) ICD-11 shards, Master Index {noso_cov.get('l4_verified_count')}/{noso_cov.get('total_target_entities')} ({noso_cov.get('p0_verified')}/{noso_cov.get('p0_total')} P0) & {mf_v3['compression_ratio']*100:.1f}% core",
          len(ds) >= 63
          and len(v_run) >= 189
          and len(mf_v3["chapters"]) >= 13
          and noso_cov.get("l4_verified_count") == len(ds)
          and noso_cov.get("p0_verified", 0) >= 63
          and mf_v3["compression_ratio"] < 0.40
          and "acute_thunderclap_headache_sah" in syn_map
          and "acute_toxicology_antidotes_panel" in syn_map)

    # A85: Specialty Catalog Architecture (16 clinical specialty tracks combining P0 Urgent + P1 Hospital/APS)
    spec_cat_path = DATA_DIR / "catalog" / "specialty_catalog_v1.json"
    spec_cat_ok = False
    if spec_cat_path.exists():
        sc_disk = json.loads(spec_cat_path.read_text(encoding="utf-8"))
        mf_specs = mf_v3.get("specialty_catalog") or []
        mf_d2s = mf_v3.get("disease_to_specialty") or {}
        mf_d2p = mf_v3.get("disease_to_priority") or {}
        spec_cat_ok = (
            sc_disk.get("total_specialties") == 16
            and len(mf_specs) == 16
            and len(mf_d2s) == len(ds)
            and len(mf_d2p) == len(ds)
            and all(did in mf_d2s and did in mf_d2p for did in ds)
            and noso_cov.get("p0_p1_total", 0) >= 750
            and sum(s["l4_verified"] for s in mf_specs) == len(ds)
        )
    check("A85", f"Specialty Catalog v1: 16 clinical specialties mapped in catalog & manifest_v3 (100% of {len(ds)} L4 mapped to specialty + P0/P1 tier, A+B core={noso_cov.get('p0_p1_verified')}/{noso_cov.get('p0_p1_total')})",
          spec_cat_ok)

    # A86: Ola 3A Cardio + Endocrino P0/P1 (63 -> 73 L4)
    ex_htn_p1 = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"htn_repeated_office_bp_ge_140_90": "present"},
        baseline_drug_ids=["ibuprofen"],
    )
    htn_p1_row = next(h for h in ex_htn_p1["active_hypotheses"] if h["disease_id"] == "essential_hypertension")
    ex_t2d = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"t2d_polyuria_polydipsia_fatigue_or_metabolic_risk": "present"},
        concept_tests={"hba1c_percent_t2d": 8.4},
        baseline_drug_ids=["ciprofloxacin"],
    )
    t2d_row = next(h for h in ex_t2d["active_hypotheses"] if h["disease_id"] == "type2_diabetes_mellitus")
    ex_hyperk = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hyperk_ecg_peaked_t_prolonged_pr_wide_qrs_sine_wave": "present"},
        concept_tests={"serum_potassium_meq_l": 7.1},
        baseline_drug_ids=["spironolactone", "ibuprofen"],
    )
    hyperk_row = next(h for h in ex_hyperk["active_hypotheses"] if h["disease_id"] == "severe_hyperkalemia")
    ex_ali = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"ali_six_ps_acute_pain_pallor_cold_pulseless_limb": "present", "ali_rutherford_2b_sensory_loss_or_motor_paralysis": "present"},
    )
    check("A86", f"Ola 3A Cardio+Endocrino P0/P1 (v3.7): {len(ds)} (>=73) L4, {len(v_run)} (>=219) vignettes, P1 HTA awaits ABPM gate (no false Red) + DM2 HbA1c 8.4 + HyperK 7.1 STAT Calcium/MRA block + ALI STAT Heparin",
          len(ds) >= 73
          and len(v_run) >= 219
          and noso_cov.get("p1_verified", 0) >= 6
          and htn_p1_row["decision"] == "TEST_TO_VALIDATE"
          and any(a["id"] == "DXGR_HTN_NSAIDS_BLUNT_ANTIHYPERTENSIVES_AVOID" for a in htn_p1_row["rx_coupling"]["alerts"])
          and t2d_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_T2D_FLUOROQUINOLONES_DYSGLYCEMIA_CAUTION" for a in t2d_row["rx_coupling"]["alerts"])
          and hyperk_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "hyperk_stat_calcium_gluconate_insulin_dextrose_ecg" for sa in ex_hyperk["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_HYPERK_SPIRONOLACTONE_MRA_CONTRAINDICATED" for a in hyperk_row["rx_coupling"]["alerts"])
          and any(sa["id"] == "ali_stat_iv_heparin_and_vascular_revascularization" for sa in ex_ali["mandatory_stat_actions"]))

    # A87: Ola 3B Neumo + Gastro + Nefro P0/P1 (73 -> 83 L4)
    emp_both = evaluate_hypothesis_v2(
        ds["pleural_effusion_empyema"], "ward",
        {"pleural_pocus_ultrasound_effusion_septations": "positive", "pleural_chest_xray_blunting": "negative"},
        {"pleural_dullness_absent_breath_sounds_decreased_fremitus": "present"},
    )
    emp_pocus = evaluate_hypothesis_v2(
        ds["pleural_effusion_empyema"], "ward",
        {"pleural_pocus_ultrasound_effusion_septations": "positive"},
        {"pleural_dullness_absent_breath_sounds_decreased_fremitus": "present"},
    )
    ex_ckd = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"ckd_known_dm_htn_proteinuria_foamy_urine_chronic": "present"},
        concept_tests={"egfr_ml_min_ckd_epi": 34.0},
        baseline_drug_ids=["ibuprofen"],
    )
    ckd_row = next(h for h in ex_ckd["active_hypotheses"] if h["disease_id"] == "chronic_kidney_disease")
    ex_rhabdo = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"rhabdo_severe_myalgias_muscle_swelling_weakness": "present", "rhabdo_dark_tea_colored_urine_myoglobinuria": "present"},
        concept_tests={"serum_creatine_kinase_ck_u_l": 24000.0},
        baseline_drug_ids=["simvastatin", "clarithromycin", "ibuprofen"],
    )
    rhabdo_row = next(h for h in ex_rhabdo["active_hypotheses"] if h["disease_id"] == "rhabdomyolysis")
    ex_he = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"he_asterixis_flapping_tremor_and_west_haven_confusion": "present", "he_known_cirrhosis_tips_or_fetor_hepaticus": "present"},
        baseline_drug_ids=["valproate", "fentanyl"],
    )
    he_row = next(h for h in ex_he["active_hypotheses"] if h["disease_id"] == "hepatic_encephalopathy")
    check("A87", f"Ola 3B Neumo+Gastro+Nefro P0/P1 (v3.8): {len(ds)} (>=83) L4, {len(v_run)} (>=249) vignettes, Empyema POCUS>CXR (0.0 drift), CKD eGFR 34 + NSAID block, Rhabdo CK 24k STAT + Statin/Claritro block & HE Valproate/Fentanyl block",
          len(ds) >= 83
          and len(v_run) >= 249
          and noso_cov.get("p1_verified", 0) >= 13
          and abs(emp_both["posterior_mid"] - emp_pocus["posterior_mid"]) < 1e-12
          and ckd_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_CKD_NSAIDS_NEPHROTOXIC_CONTRAINDICATED" for a in ckd_row["rx_coupling"]["alerts"])
          and rhabdo_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "rhabdo_stat_isotonic_iv_fluids_and_ecg_potassium" for sa in ex_rhabdo["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_RHABDO_STATINS_CLARITHROMYCIN_MYOTOXIC_CONTRAINDICATED" for a in rhabdo_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_HE_VALPROATE_HYPERAMMONEMIA_CONTRAINDICATED" for a in he_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_HE_OPIOIDS_BZD_PRECIPITATE_COMA_CONTRAINDICATED" for a in he_row["rx_coupling"]["alerts"]))

    # A88: Ola 3C Neuro + Psiq + Reuma + Infecto P0/P1 (83 -> 95 L4)
    ex_gbs = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"gbs_ascending_symmetric_limb_weakness_and_areflexia": "present", "gbs_bulbar_weakness_dysphagia_respiratory_fvc_drop": "present"},
        baseline_drug_ids=["fentanyl"],
    )
    gbs_row = next(h for h in ex_gbs["active_hypotheses"] if h["disease_id"] == "guillain_barre_syndrome")
    ex_aw = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"aw_autonomic_hyperactivity_tremor_diaphoresis_tachycardia": "present", "aw_delirium_tremens_hallucinations_severe_agitation": "present"},
        concept_tests={"ciwa_ar_alcohol_withdrawal_score": 24.0},
        baseline_drug_ids=["phenytoin"],
    )
    aw_row = next(h for h in ex_aw["active_hypotheses"] if h["disease_id"] == "alcohol_withdrawal_delirium_tremens")
    ex_gca = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"gca_new_headache_age_ge_50_scalp_temporal_tenderness": "present", "gca_jaw_claudication_or_pmr_shoulder_girdle_stiffness": "present", "gca_visual_loss_amaurosis_fugax_diplopia_emergency": "present"},
    )
    gca_row = next(h for h in ex_gca["active_hypotheses"] if h["disease_id"] == "giant_cell_arteritis")
    ex_gout = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"gout_podagra_first_mtp_or_rapid_peak_lt_24h": "present"},
        concept_tests={"synovial_fluid_msu_crystals_neg_birefringent": "positive"},
        baseline_drug_ids=["clarithromycin"],
    )
    gout_row = next(h for h in ex_gout["active_hypotheses"] if h["disease_id"] == "acute_gout_flare")
    ex_hsv = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hsv_fever_plus_acute_behavior_personality_aphasia_encephalopathy": "present", "hsv_new_onset_focal_or_generalized_febrile_seizures": "present"},
        baseline_drug_ids=["ibuprofen"],
    )
    hsv_row = next(h for h in ex_hsv["active_hypotheses"] if h["disease_id"] == "viral_encephalitis_hsv")
    ex_hiv = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"hiv_opportunistic_clues_oral_thrush_zoster_pjp_tb": "present"},
        concept_tests={"hiv_4th_gen_ag_ab_and_viral_load_confirmation": "positive", "cd4_t_cell_count_per_ul": 140.0},
        baseline_drug_ids=["rifampin", "calcium_carbonate"],
    )
    hiv_row = next(h for h in ex_hiv["active_hypotheses"] if h["disease_id"] == "hiv_aids_antiretroviral_core")
    check("A88", f"Ola 3C Neuro+Psiq+Reuma+Infecto P0/P1 (v3.9): {len(ds)} (>=95) L4, {len(v_run)} (>=285) vignettes, GBS STAT FVC/no-steroid, DT CIWA 24 Thiamine/BZD, GCA STAT steroids, Gout Claritro block, HSV Acyclovir STAT & HIV CD4 140 Rifampin/Ca guardrails",
          len(ds) >= 95
          and len(v_run) >= 285
          and noso_cov.get("p1_verified", 0) >= 19
          and any(sa["id"] == "gbs_stat_fvc_respiratory_monitoring_icu_and_avoid_succinylcholine" for sa in ex_gbs["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_GBS_OPIOIDS_RESPIRATORY_DEPRESSION_AVOID" for a in gbs_row["rx_coupling"]["alerts"])
          and any(g["id"] == "DXGR_GBS_CORTICOSTEROIDS_INEFFECTIVE_AVOID" and "H02AB" in g.get("trigger_atc_prefixes", []) for g in ds["guillain_barre_syndrome"]["drug_disease_guardrails"])
          and aw_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "aw_stat_thiamine_before_dextrose_and_iv_benzodiazepines" for sa in ex_aw["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_AW_PHENYTOIN_INEFFECTIVE_SEIZURES_AVOID" for a in aw_row["rx_coupling"]["alerts"])
          and gca_row["decision"] == "EMPIRIC_TREAT_AND_TEST"
          and any(sa["id"] == "gca_stat_high_dose_steroids_before_biopsy_vision_saving" for sa in ex_gca["mandatory_stat_actions"])
          and gout_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_GOUT_CLARITHROMYCIN_COLCHICINE_FATAL_CONTRAINDICATED" for a in gout_row["rx_coupling"]["alerts"])
          and hsv_row["decision"] == "EMPIRIC_TREAT_AND_TEST"
          and any(sa["id"] == "hsv_stat_iv_acyclovir_10mg_kg_before_lp_pcr_and_hydration" for sa in ex_hsv["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_HSV_NSAIDS_ACYCLOVIR_CRYSTAL_AKI_CONTRAINDICATED" for a in hsv_row["rx_coupling"]["alerts"])
          and hiv_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_HIV_RIFAMPIN_PHENYTOIN_INSTI_FAILURE_AVOID" for a in hiv_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_HIV_CALCIUM_CATIONS_INSTI_CHELATION_CAUTION" for a in hiv_row["rx_coupling"]["alerts"]))

    # A89: Ola 3D — Opening Cap. 03, 09, 10, 14 + ALL 16/16 clinical specialties
    ex_ttp = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"ttp_maha_schistocytes_hemolysis_severe_thrombocytopenia": "present", "ttp_fluctuating_neuro_deficits_headache_confusion_seizure": "present"},
        concept_tests={"plasmic_score_ttp": 7.0},
        baseline_drug_ids=["ibuprofen", "apixaban"],
    )
    ttp_row = next(h for h in ex_ttp["active_hypotheses"] if h["disease_id"] == "ttp_hus_microangiopathy")
    ex_sjs = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"sjsten_painful_dusky_skin_blisters_positive_nikolsky": "present", "sjsten_severe_erosive_mucositis_ge_2_sites": "present"},
        concept_tests={"scorten_severity_score_sjsten": 4.0},
        baseline_drug_ids=["phenytoin"],
    )
    sjs_row = next(h for h in ex_sjs["active_hypotheses"] if h["disease_id"] == "stevens_johnson_ten")
    ex_aacg = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"aacg_severe_unilateral_eye_pain_halos_nausea_vomiting": "present", "aacg_fixed_mid_dilated_pupil_hazy_cornea_ciliary_flush": "present"},
        concept_tests={"intraocular_pressure_iop_mmhg": 62.0},
        baseline_drug_ids=["paroxetine", "quetiapine"],
    )
    aacg_row = next(h for h in ex_aacg["active_hypotheses"] if h["disease_id"] == "acute_angle_closure_glaucoma")
    ex_co = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"co_enclosed_combustion_source_or_cohabitants_ill": "present", "co_syncope_confusion_seizure_coma_or_pregnancy": "present"},
        concept_tests={"carboxyhemoglobin_cohb_pct": 32.0},
    )
    co_row = next(h for h in ex_co["active_hypotheses"] if h["disease_id"] == "carbon_monoxide_poisoning")
    ex_bronch = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"bronch_infant_lt_24m_uri_prodrome_wheeze_crackles": "present", "bronch_apnea_young_infant_lt_2m_or_spo2_lt_90": "present"},
        baseline_drug_ids=["clarithromycin"],
    )
    bronch_row = next(h for h in ex_bronch["active_hypotheses"] if h["disease_id"] == "pediatric_bronchiolitis_rsv")
    ex_falls = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"falls_recurrent_falls_ge_2_yr_or_injurious_fall": "present", "falls_polypharmacy_frids_benzos_anticholinergics_opioids": "present"},
        concept_tests={"timed_up_and_go_tug_seconds": 22.0},
        baseline_drug_ids=["quetiapine", "fentanyl", "furosemide"],
    )
    falls_row = next(h for h in ex_falls["active_hypotheses"] if h["disease_id"] == "geriatric_falls_frailty")
    check("A89", "Ola 3D Hemato/Peds/Derm/Oftalmo/Gine/Tox/Geriatría: Caps. 03/09/10/14 live, TTP PLASMIC 7 STAT PEX, SJS/TEN SCORTEN 4 Phenytoin block, Glaucoma PIO 62 Paroxetine block, CO COHb 32 STAT O2, Bronchiolitis stewardship & Geriatric Falls TUG 22 Beers FRIDs",
          {"03", "09", "10", "14"}.issubset(set(mf_v3["chapters"].keys()))
          and ttp_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "ttp_stat_urgent_plasma_exchange_steroids_and_avoid_platelets" for sa in ex_ttp["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_TTP_NSAIDS_ANTIPLATELETS_SEVERE_THROMBOCYTOPENIA_CONTRAINDICATED" for a in ttp_row["rx_coupling"]["alerts"])
          and sjs_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "sjsten_stat_stop_culprit_drug_burn_unit_and_ophtho_24h" for sa in ex_sjs["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_SJSTEN_CULPRIT_DRUGS_REEXPOSURE_FATAL_CONTRAINDICATED" for a in sjs_row["rx_coupling"]["alerts"])
          and aacg_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "aacg_stat_acetazolamide_timolol_pilocarpine_and_laser_iridotomy" for sa in ex_aacg["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_AACG_ANTICHOLINERGICS_TCAS_MYDRIATICS_BLINDNESS_CONTRAINDICATED" for a in aacg_row["rx_coupling"]["alerts"])
          and co_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "co_stat_100pct_nonrebreather_oxygen_cooximetry_ecg_and_hbo2_eval" for sa in ex_co["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_BRONCH_NO_ALBUTEROL_STEROIDS_ANTIBIOTICS_AVOID" for a in bronch_row["rx_coupling"]["alerts"])
          and falls_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_FALLS_FRIDS_BEERS_ANTICHOLINERGICS_OPIOIDS_BZD_AVOID" for a in falls_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_FALLS_LOOP_DIURETICS_ORTHOSTATISM_CAUTION" for a in falls_row["rx_coupling"]["alerts"]))

    # A90: FULL OLA 3 CLOSURE (v4.0 — Specialty-Catalog Hybrid A+B across ALL 16/16 Clinical Specialties)
    active_specs = sum(1 for s in mf_v3.get("specialty_catalog", []) if s.get("l4_verified", 0) >= 1)
    check("A90", f"FULL OLA 3 CLOSURE (v4.0): {len(ds)} (>=108) L4 (D3-E1-Rx2), {len(v_run)} (>=324) vignettes, {len(mf_v3['chapters'])} (>=17) ICD-11 shards, {active_specs}/16 active clinical specialties, P0={noso_cov.get('p0_verified',0)} + P1={noso_cov.get('p1_verified',0)} & {mf_v3['compression_ratio']*100:.1f}% compact core",
          len(ds) >= 108
          and len(v_run) >= 324
          and len(mf_v3["chapters"]) >= 17
          and active_specs == 16
          and noso_cov.get("p0_verified", 0) >= 84
          and noso_cov.get("p1_verified", 0) >= 24
          and mf_v3["compression_ratio"] < 0.40)

    # A91: Ola 4A — Medicina Interna Gral (>=55% P0+P1, opens Cap. 24) + Psiquiatría (>=50% P0+P1) (108 -> 121 L4)
    sc_by_id = {s["specialty_id"]: s for s in mf_v3.get("specialty_catalog", [])}
    ex_cat = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"cat_stupor_mutism_staring_posturing_waxy_flexibility": "present", "cat_malignant_autonomic_instability_rigidity_ck_high": "present"},
        concept_tests={"bush_francis_catatonia_screening_score": 7.0},
        baseline_drug_ids=["quetiapine"],
    )
    cat_row = next(h for h in ex_cat["active_hypotheses"] if h["disease_id"] == "catatonia_acute")
    ex_suic = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"suic_active_ideation_intent_plan_or_recent_attempt": "present", "suic_lethal_means_access_and_prior_attempt": "present"},
        concept_tests={"cssrs_suicidality_severity_score": 5.0},
    )
    suic_row = next(h for h in ex_suic["active_hypotheses"] if h["disease_id"] == "suicide_crisis_acute_assessment")
    ex_bzdw = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"bzdw_abrupt_cessation_chronic_benzodiazepine": "present", "bzdw_withdrawal_seizures_delirium_perceptual_distortions": "present"},
        concept_tests={"ciwa_b_benzodiazepine_withdrawal_score": 52.0},
        baseline_drug_ids=["phenytoin"],
    )
    bzdw_row = next(h for h in ex_bzdw["active_hypotheses"] if h["disease_id"] == "benzodiazepine_withdrawal")
    ex_oud = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"oud_withdrawal_mydriasis_piloerection_rhinorrhea_diarrhea": "present", "oud_compulsive_use_craving_loss_of_control_tolerance": "present"},
        concept_tests={"cows_clinical_opiate_withdrawal_scale": 16.0},
        baseline_drug_ids=["amiodarone", "rifampin"],
    )
    oud_row = next(h for h in ex_oud["active_hypotheses"] if h["disease_id"] == "opioid_use_disorder_withdrawal")
    ex_poly = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"poly_ge_5_chronic_meds_and_beers_pim": "present", "poly_anticholinergic_sedative_burden_confusion_dry_mouth": "present"},
        concept_tests={"chronic_medication_count_polypharmacy": 11.0, "beers_stopp_concomitant_interaction_audit": "positive"},
        baseline_drug_ids=["ibuprofen", "paroxetine", "omeprazole"],
    )
    poly_row = next(h for h in ex_poly["active_hypotheses"] if h["disease_id"] == "polypharmacy_deprescribing")
    check("A91", f"Ola 4A Med.Interna>=55% & Psiquiatría>=50% (v4.1): {len(ds)} (>=121) L4, {len(v_run)} (>=363) vignettes, Cap.24 live, Catatonia BFCRS 7/no-AP, Suicide C-SSRS 5 1:1, BZD-W CIWA-B 52, OUD COWS 16 & Polypharmacy Beers",
          len(ds) >= 121
          and len(v_run) >= 363
          and "24" in mf_v3["chapters"]
          and sc_by_id["medicina_interna_gral"]["p0_p1_coverage_pct"] >= 55.0
          and sc_by_id["psiquiatria"]["p0_p1_coverage_pct"] >= 50.0
          and cat_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "catatonia_stat_lorazepam_challenge_stop_antipsychotics_dvt_prophylaxis" for sa in ex_cat["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_CATATONIA_ANTIPSYCHOTICS_PRECIPITATE_MALIGNANT_NMS_CONTRAINDICATED" for a in cat_row["rx_coupling"]["alerts"])
          and suic_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "suicide_stat_1to1_safe_room_lethal_means_and_tox_screen" for sa in ex_suic["mandatory_stat_actions"])
          and bzdw_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "bzdw_stat_iv_diazepam_lorazepam_and_never_flumazenil" for sa in ex_bzdw["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_BZDW_PHENYTOIN_ANTIPSYCHOTICS_LOWER_SEIZURE_THRESHOLD_AVOID" for a in bzdw_row["rx_coupling"]["alerts"])
          and oud_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_OUD_QT_AND_CYP_INDUCER_METHADONE_BZD_CAUTION" for a in oud_row["rx_coupling"]["alerts"])
          and poly_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_POLY_BEERS_HIGH_RISK_NSAID_ANTICHOLINERGIC_OPIOID_AVOID" for a in poly_row["rx_coupling"]["alerts"]))

    # A92: Ola 4B — Cardiología (>=50% P0+P1!) + Neumonología & Cap. 07 Sueño live (121 -> 135 L4)
    ex_pvt = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"pvt_mechanical_valve_muffled_absent_click_and_new_dyspnea": "present", "pvt_subtherapeutic_inr_or_inappropriate_doac_use": "present"},
        concept_tests={"pvt_tee_and_cinefluoroscopy_stuck_mechanical_leaflet": "positive"},
        baseline_drug_ids=["apixaban", "rifampin"],
    )
    pvt_row = next(h for h in ex_pvt["active_hypotheses"] if h["disease_id"] == "prosthetic_valve_thrombosis")
    ex_raaa = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"raaa_sudden_severe_abdominal_flank_or_back_pain_age_gt_60": "present", "raaa_hypotension_syncope_or_hemorrhagic_shock": "present"},
        concept_tests={"raaa_bedside_pocus_abdominal_aorta_ge_3cm": "positive"},
        baseline_drug_ids=["apixaban"],
    )
    raaa_row = next(h for h in ex_raaa["active_hypotheses"] if h["disease_id"] == "ruptured_abdominal_aortic_aneurysm")
    ex_ppcm = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"ppcm_late_pregnancy_or_postpartum_orthopnea_pnd_dyspnea": "present", "ppcm_pulmonary_crackles_s3_gallop_jvd_cardiogenic_shock": "present"},
        concept_tests={"ppcm_transthoracic_echo_lvef_lt_45_no_other_cause": "positive"},
        baseline_drug_ids=["spironolactone"],
    )
    ppcm_row = next(h for h in ex_ppcm["active_hypotheses"] if h["disease_id"] == "peripartum_cardiomyopathy")
    ex_osa = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"osa_loud_habitual_snoring_and_witnessed_apneas_gasping": "present", "osa_excessive_daytime_sleepiness_morning_headache_fatigue": "present"},
        concept_tests={"stop_bang_osa_screening_score": 6.0, "ahi_apnea_hypopnea_index_events_hr": 36.0},
        baseline_drug_ids=["fentanyl"],
    )
    osa_row = next(h for h in ex_osa["active_hypotheses"] if h["disease_id"] == "obstructive_sleep_apnea")
    ex_pad = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"pad_intermittent_claudication_exertional_calf_pain_relieved_rest": "present", "pad_diminished_absent_pedal_pulses_bruit_cool_shiny_skin": "present"},
        concept_tests={"abi_ankle_brachial_index": 0.62},
        baseline_drug_ids=["omeprazole", "clarithromycin"],
    )
    pad_row = next(h for h in ex_pad["active_hypotheses"] if h["disease_id"] == "peripheral_artery_disease")
    ex_hap = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"hapvap_onset_ge_48h_hospital_or_mechanical_ventilation": "present", "hapvap_purulent_tracheal_secretions_worsening_oxygenation_fio2": "present"},
        concept_tests={"hapvap_cxr_ct_new_infiltrate_plus_endotracheal_culture": "positive"},
        baseline_drug_ids=["valproate", "venlafaxine"],
    )
    hap_row = next(h for h in ex_hap["active_hypotheses"] if h["disease_id"] == "hospital_acquired_pneumonia_vap")
    check("A92", f"Ola 4B Cardio>=50% & Neumo/Cap.07 Sueño (v4.2): {len(ds)} (>=135) L4, {len(v_run)} (>=405) vignettes, Cap.07 live, PVT DOAC CONTRAINDICATED, rAAA POCUS STAT, PPCM BOARD, OSA STOP-BANG 6/AHI 36 Fentanyl block, PAD ABI 0.62 & HAP/VAP Valproate/Venla block",
          len(ds) >= 135
          and len(v_run) >= 405
          and "07" in mf_v3["chapters"]
          and sc_by_id["cardiologia"]["p0_p1_coverage_pct"] >= 50.0
          and pvt_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "pvt_stat_iv_ufh_urgent_tee_fluoroscopy_and_heart_team_lysis_vs_surgery" for sa in ex_pvt["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_PVT_DOACS_MECHANICAL_VALVE_FATAL_THROMBOSIS_CONTRAINDICATED" for a in pvt_row["rx_coupling"]["alerts"])
          and raaa_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "raaa_stat_bedside_pocus_vascular_surgery_permissive_hypotension" for sa in ex_raaa["mandatory_stat_actions"])
          and ppcm_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_PPCM_RAAS_BLOCKERS_SPIRONOLACTONE_TERATOGENIC_IN_PREGNANCY_CONTRAINDICATED" for a in ppcm_row["rx_coupling"]["alerts"])
          and osa_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_OSA_OPIOIDS_BENZODIAZEPINES_FATAL_NOCTURNAL_APNEA_CONTRAINDICATED" for a in osa_row["rx_coupling"]["alerts"])
          and pad_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_PAD_OMEPRAZOLE_CLOPIDOGREL_AND_CLARITHROMYCIN_STATIN_DDI_AVOID" for a in pad_row["rx_coupling"]["alerts"])
          and hap_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_HAPVAP_MEROPENEM_VALPROATE_SEIZURES_CONTRAINDICATED" for a in hap_row["rx_coupling"]["alerts"])
          and any(a["id"] == "DXGR_HAPVAP_LINEZOLID_SEROTONERGICS_SYNDROME_CONTRAINDICATED" for a in hap_row["rx_coupling"]["alerts"]))

    # A93: Ola 4C — Endocrinología (>40% P0+P1!) + Hemato-Oncología & Cap. 02 Neoplasias live (135 -> 148 L4)
    ex_hit = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"hit_platelet_drop_gt_50pct_day_5_to_10_after_heparin": "present", "hit_new_venous_or_arterial_thrombosis_skin_necrosis_on_heparin": "present"},
        concept_tests={"hit_4ts_pretest_score": 7.0, "hit_anti_pf4_elisa_and_sra_functional_assay": "positive"},
        baseline_drug_ids=["rifampin", "ibuprofen"],
    )
    hit_row = next(h for h in ex_hit["active_hypotheses"] if h["disease_id"] == "heparin_induced_thrombocytopenia")
    ex_tls = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"tls_high_grade_hematologic_malignancy_post_chemo_or_steroids": "present", "tls_hyperkalemia_peaked_t_waves_or_arrhythmia": "present", "tls_oliguria_acute_kidney_injury_and_fluid_overload": "present"},
        concept_tests={"tls_cairo_bishop_metabolic_panel_uric_k_phos_ca": "positive"},
        baseline_drug_ids=["spironolactone", "calcium_carbonate"],
    )
    tls_row = next(h for h in ex_tls["active_hypotheses"] if h["disease_id"] == "tumor_lysis_syndrome")
    ex_hk = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hypok_profound_proximal_muscle_weakness_cramps_or_paralysis": "present", "hypok_ecg_u_waves_t_flattening_st_depression_or_torsades": "present"},
        concept_tests={"serum_potassium_hypok_meq_l": 2.1},
        baseline_drug_ids=["furosemide", "ondansetron"],
    )
    hk_row = next(h for h in ex_hk["active_hypotheses"] if h["disease_id"] == "severe_hypokalemia")
    ex_hca = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hca_altered_mental_status_lethargy_stupor_or_coma": "present", "hca_severe_polyuria_polydipsia_dehydration_and_aki": "present"},
        concept_tests={"corrected_serum_calcium_mg_dl": 15.4},
        baseline_drug_ids=["calcium_carbonate", "ibuprofen"],
    )
    hca_row = next(h for h in ex_hca["active_hypotheses"] if h["disease_id"] == "hypercalcemic_crisis")
    ex_wern = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"wern_malnutrition_alcohol_hyperemesis_or_bariatric_surgery": "present", "wern_oculomotor_nystagmus_sixth_nerve_palsy_ophthalmoplegia": "present"},
        baseline_drug_ids=["fentanyl"],
    )
    wern_row = next(h for h in ex_wern["active_hypotheses"] if h["disease_id"] == "wernicke_korsakoff_thiamine")
    ex_mm = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"mm_bone_pain_back_ribs_lytic_lesions_or_pathologic_fracture": "present", "mm_normocytic_anemia_fatigue_and_high_protein_gap_rouleaux": "present", "mm_hypercalcemia_or_renal_insufficiency_light_chain_cast": "present"},
        concept_tests={"mm_spep_ife_serum_flc_and_bone_marrow_ge_10pct_plasma_cells": "positive"},
        baseline_drug_ids=["ibuprofen"],
    )
    mm_row = next(h for h in ex_mm["active_hypotheses"] if h["disease_id"] == "multiple_myeloma")
    check("A93", f"Ola 4C Endocrino>40% & Hemato-Onco/Cap.02 Neoplasias (v4.3): {len(ds)} (>=148) L4, {len(v_run)} (>=444) vignettes, Cap.02 live, HIT 4Ts 7 NO-Heparin/Warfarin, TLS Rasburicase/G6PD, HipoK 2.1 Mg2+/QT, HiperCa 15.4, Wernicke Thiamine STAT & Myeloma SLiM-CRAB NSAID block",
          len(ds) >= 148
          and len(v_run) >= 444
          and "02" in mf_v3["chapters"]
          and sc_by_id["endocrinologia"]["p0_p1_coverage_pct"] >= 40.0
          and hit_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "hit_stat_stop_all_heparin_start_non_heparin_anticoag_no_warfarin_no_platelets" for sa in ex_hit["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_HIT_HEPARINS_LMWH_AND_ACUTE_WARFARIN_GANGRENE_CONTRAINDICATED" for a in hit_row["rx_coupling"]["alerts"])
          and tls_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "tls_stat_iv_hydration_no_k_rasburicase_g6pd_check_telemetry_and_q4h_labs" for sa in ex_tls["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_TLS_NSAIDS_POTASSIUM_SPARING_AND_ASYMPTOMATIC_CALCIUM_CONTRAINDICATED" for a in tls_row["rx_coupling"]["alerts"])
          and hk_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_HYPOK_LOOP_DIURETICS_QT_DRUGS_TORSADES_CONTRAINDICATED" for a in hk_row["rx_coupling"]["alerts"])
          and hca_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_HCA_CALCIUM_SUPPLEMENTS_THIAZIDES_NSAIDS_WORSEN_CRISIS_CONTRAINDICATED" for a in hca_row["rx_coupling"]["alerts"])
          and wern_row["decision"] in ("RULED_IN_TREAT", "EMPIRIC_TREAT_AND_TEST")
          and any(sa["id"] == "wern_stat_high_dose_iv_thiamine_500mg_before_dextrose_plus_mgso4" for sa in ex_wern["mandatory_stat_actions"])
          and mm_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_MM_NSAIDS_CAST_NEPHROPATHY_AKI_CONTRAINDICATED" for a in mm_row["rx_coupling"]["alerts"]))

    # A94: Ola 4D — Pediatría (opens Cap. 19 Perinatal/Neonatal!) + Dermatología + Oftalmo/ORL (148 -> 162 L4)
    ex_neosep = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"neosep_thermal_instability_hypothermia_or_neonatal_fever_le_28d": "present", "neosep_respiratory_distress_grunting_apnea_or_desaturation": "present", "neosep_lethargy_poor_feeding_hypotonia_or_poor_perfusion": "present"},
        concept_tests={"neosep_blood_culture_and_csf_lp_analysis": "positive"},
        baseline_drug_ids=["calcium_carbonate", "ciprofloxacin"],
    )
    neosep_row = next(h for h in ex_neosep["active_hypotheses"] if h["disease_id"] == "neonatal_sepsis")
    ex_neoj = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"neoj_early_jaundice_lt_24h_or_cephalocaudal_progression": "present", "neoj_acute_bilirubin_encephalopathy_lethargy_high_cry_opisthotonos": "present"},
        concept_tests={"neonatal_total_serum_bilirubin_mg_dl": 26.0},
        baseline_drug_ids=["ibuprofen"],
    )
    neoj_row = next(h for h in ex_neoj["active_hypotheses"] if h["disease_id"] == "neonatal_jaundice_hyperbilirubinemia")
    ex_croup = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"croup_barking_seal_cough_hoarseness_night_onset": "present", "croup_inspiratory_stridor_at_rest_and_suprasternal_retractions": "present"},
        concept_tests={"westley_croup_severity_score": 9.0},
        baseline_drug_ids=["fentanyl"],
    )
    croup_row = next(h for h in ex_croup["active_hypotheses"] if h["disease_id"] == "pediatric_croup_laryngotracheitis")
    ex_dress = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"dress_culprit_drug_exposure_2_to_6_weeks_phenytoin_allopurinol_vanco": "present", "dress_extensive_morbilliform_rash_gt_50pct_bsa_and_facial_edema": "present", "dress_internal_organ_involvement_hepatitis_aki_myocarditis": "present"},
        concept_tests={"regiscar_dress_validation_score": 7.0},
        baseline_drug_ids=["phenytoin", "ibuprofen"],
    )
    dress_row = next(h for h in ex_dress["active_hypotheses"] if h["disease_id"] == "dress_syndrome")
    ex_crao = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"crao_sudden_painless_profound_monocular_vision_loss": "present", "crao_relative_afferent_pupillary_defect_rapd_marcus_gunn": "present"},
        concept_tests={"crao_dilated_fundoscopy_cherry_red_spot_retinal_whitening_oct": "positive"},
        baseline_drug_ids=["apixaban"],
    )
    crao_row = next(h for h in ex_crao["active_hypotheses"] if h["disease_id"] == "central_retinal_artery_occlusion")
    ex_bppv = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"bppv_brief_spinning_vertigo_lt_60s_triggered_by_head_turn_bed": "present", "bppv_normal_neurologic_exam_normal_gait_no_central_red_flags": "present"},
        concept_tests={"bppv_dix_hallpike_maneuver_torsional_upbeating_nystagmus": "positive"},
        baseline_drug_ids=["quetiapine"],
    )
    bppv_row = next(h for h in ex_bppv["active_hypotheses"] if h["disease_id"] == "bppv_benign_vertigo")
    check("A94", f"Ola 4D Pediatría/Cap.19 + Derm + Oftalmo/ORL: {len(ds)} (>=162) L4, {len(v_run)} (>=486) vignettes, Cap.19 live, Neonatal Sepsis NO-Ceftriaxone, Jaundice TSB 26 STAT, Croup Westley 9 + Fentanyl block, DRESS RegiSCAR 7 + Phenytoin block, CRAO Apixaban tPA block & BPPV Dix-Hallpike NO-suppressants",
          len(ds) >= 162
          and len(v_run) >= 486
          and "19" in mf_v3["chapters"]
          and neosep_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "neosep_stat_blood_culture_lp_glucose_ampicillin_gentamicin_never_ceftriaxone" for sa in ex_neosep["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_NEOSEP_CEFTRIAXONE_KERNICTERUS_AND_CALCIUM_PRECIPITATION_CONTRAINDICATED" for a in neosep_row["rx_coupling"]["alerts"])
          and neoj_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "neoj_stat_tsb_dat_intensive_led_phototherapy_and_exchange_if_abe_or_ge25" for sa in ex_neoj["mandatory_stat_actions"])
          and croup_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_CROUP_OPIOIDS_SEDATIVES_AND_UNNECESSARY_ANTIBIOTICS_AVOID" for a in croup_row["rx_coupling"]["alerts"])
          and dress_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "dress_stat_stop_culprit_drug_visceral_panel_troponin_and_systemic_steroids" for sa in ex_dress["mandatory_stat_actions"])
          and any(a["id"] == "DXGR_DRESS_CULPRIT_AROMATIC_AEDS_ALLOPURINOL_REEXPOSURE_CONTRAINDICATED" for a in dress_row["rx_coupling"]["alerts"])
          and crao_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_CRAO_ACTIVE_DOACS_CONTRAINDICATE_IV_THROMBOLYSIS_CONTRAINDICATED" for a in crao_row["rx_coupling"]["alerts"])
          and bppv_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_BPPV_VESTIBULAR_SUPPRESSANTS_BENZOS_ANTIHISTAMINES_STRONG_AGAINST" for a in bppv_row["rx_coupling"]["alerts"]))

    # A95: FULL OLA 4 CLOSURE (v5.0 Option 1+2): 162 L4 D3-E1-Rx2, 486 vignettes, 21/26 ICD-11 chapters, 16/16 specialties, Core milestones & compact <40% core
    active_spec_count = sum(1 for s in mf_v3.get("specialty_catalog", []) if s.get("l4_verified", 0) >= 1)
    check("A95", f"FULL OLA 4 CLOSURE (v5.0 Option 1+2): {len(ds)} L4 D3-E1-Rx2, {len(v_run)} vignettes, {len(mf_v3['chapters'])}/26 ICD-11 shards (02/07/19/24 live), {active_spec_count}/16 specialties, MI {sc_by_id['medicina_interna_gral']['p0_p1_coverage_pct']}% >=55%, Psiq {sc_by_id['psiquiatria']['p0_p1_coverage_pct']}% >=50%, Cardio {sc_by_id['cardiologia']['p0_p1_coverage_pct']}% >=50%, Endo {sc_by_id['endocrinologia']['p0_p1_coverage_pct']}% >=40%, core ratio {mf_v3['compression_ratio']:.3f} <0.40",
          len(ds) >= 162
          and len(v_run) >= 486
          and len(mf_v3["chapters"]) >= 21
          and all(ch in mf_v3["chapters"] for ch in ("02", "07", "19", "24"))
          and active_spec_count >= 16
          and sc_by_id["medicina_interna_gral"]["p0_p1_coverage_pct"] >= 55.0
          and sc_by_id["psiquiatria"]["p0_p1_coverage_pct"] >= 50.0
          and sc_by_id["cardiologia"]["p0_p1_coverage_pct"] >= 50.0
          and sc_by_id["endocrinologia"]["p0_p1_coverage_pct"] >= 40.0
          and sc_by_id["pediatria"]["l4_verified"] >= 9
          and sc_by_id["hemato_oncologia"]["l4_verified"] >= 9
          and sc_by_id["dermatologia"]["l4_verified"] >= 6
          and sc_by_id["oftalmo_orl"]["l4_verified"] >= 6
          and mf_v3["compression_ratio"] < 0.40)

    # A96: Ola 5A — Gastro/Cirugía >=30% P0+P1 + Infecto Hospitalaria + Cap. 20 & Cap. 25 live (162 -> 176 L4)
    ex_hrs = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"hrs_cirrhosis_with_ascites_and_rapid_aki_rise": "present", "hrs_oliguria_hyponatremia_and_low_urine_sodium": "present"},
        concept_tests={"hrs_ica_easl_criteria_nonresponse_albumin_normal_us_bland_ua": "positive"},
        baseline_drug_ids=["ibuprofen", "furosemide"],
    )
    hrs_row = next(h for h in ex_hrs["active_hypotheses"] if h["disease_id"] == "hepatorenal_syndrome")
    ex_sah = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"sah_recent_heavy_alcohol_and_rapid_jaundice_bili_gt_3": "present", "sah_ast_alt_ratio_gt_1_5_both_lt_400_and_neutrophilia": "present"},
        concept_tests={"maddrey_df_alcoholic_hepatitis": 48.0},
        baseline_drug_ids=["acetaminophen", "valproate"],
    )
    sah_row = next(h for h in ex_sah["active_hypotheses"] if h["disease_id"] == "alcoholic_hepatitis_severe")
    ex_tmeg = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"tmeg_bloody_diarrhea_ibd_or_cdiff_with_abdominal_distension": "present", "tmeg_jalan_systemic_toxicity_fever_tachy_leukocytosis": "present"},
        concept_tests={"tmeg_ct_or_abdominal_xray_transverse_colon_ge_6cm": "positive"},
        baseline_drug_ids=["fentanyl"],
    )
    tmeg_row = next(h for h in ex_tmeg["active_hypotheses"] if h["disease_id"] == "toxic_megacolon")
    ex_pjp = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"pjp_hiv_cd4_lt_200_or_steroids_chemo_immunocompromised": "present", "pjp_subacute_dry_cough_exertional_desaturation_clear_lungs": "present"},
        concept_tests={"pjp_bal_or_induced_sputum_pcr_dfa_and_hrct_ggo": "positive"},
        baseline_drug_ids=["spironolactone"],
    )
    pjp_row = next(h for h in ex_pjp["active_hypotheses"] if h["disease_id"] == "pneumocystis_jirovecii_pneumonia")
    ex_malr = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"malr_bilious_green_vomiting_neonate_or_infant": "present", "malr_inconsolable_crying_lethargy_or_shock_hypoperfusion": "present"},
        concept_tests={"malr_upper_gi_series_corkscrew_duodenum_or_doppler_whirlpool": "positive"},
        baseline_drug_ids=["ondansetron"],
    )
    malr_row = next(h for h in ex_malr["active_hypotheses"] if h["disease_id"] == "malrotation_midgut_volvulus")
    ex_misc = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"misc_persistent_fever_and_recent_sarscov2_2_to_6w": "present", "misc_gi_abdominal_pain_mucocutaneous_kawasaki_like": "present", "misc_shock_myocardial_dysfunction_high_troponin_bnp": "present"},
        concept_tests={"misc_echo_cardiac_biomarkers_and_sarscov2_serology_panel": "positive"},
        baseline_drug_ids=["ibuprofen"],
    )
    misc_row = next(h for h in ex_misc["active_hypotheses"] if h["disease_id"] == "mis_c_pediatric_hyperinflammatory")
    check("A96", f"Ola 5A Gastro>=30% + Infecto + Caps.20/25 (v5.1): {len(ds)} (>=176) L4, {len(v_run)} (>=528) vignettes, Caps.20/25 live, Gastro {sc_by_id['gastro_cirugia']['p0_p1_coverage_pct']}%, HRS NSAID/diuretic block, Maddrey 48 APAP block, Megacolon Opioid block, PJP TMP-SMX+MRA block, Malrotation Ladd STAT & MIS-C IGIV/AAS",
          len(ds) >= 176
          and len(v_run) >= 528
          and "20" in mf_v3["chapters"]
          and "25" in mf_v3["chapters"]
          and sc_by_id["gastro_cirugia"]["p0_p1_coverage_pct"] >= 30.0
          and hrs_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_HRS_NSAIDS_DIURETICS_ACEI_NEPHROTOXIC_CONTRAINDICATED" for a in hrs_row["rx_coupling"]["alerts"])
          and sah_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_SAH_ACETAMINOPHEN_NSAIDS_VALPROATE_HEPATOTOXIC_CONTRAINDICATED" for a in sah_row["rx_coupling"]["alerts"])
          and tmeg_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_TMEG_OPIOIDS_LOPERAMIDE_ANTICHOLINERGICS_NSAIDS_PERFORATION_CONTRAINDICATED" for a in tmeg_row["rx_coupling"]["alerts"])
          and pjp_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_PJP_TMPSMX_SPIRONOLACTONE_WARFARIN_HYPERK_BLEED_CONTRAINDICATED" for a in pjp_row["rx_coupling"]["alerts"])
          and malr_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "malr_stat_npo_og_tube_iv_resuscitation_urgent_ugi_and_ladd_procedure_surgery" for sa in ex_malr["mandatory_stat_actions"])
          and misc_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "misc_stat_echo_troponin_bnp_ivig_methylpred_aspirin_and_empiric_sepsis_cover" for sa in ex_misc["mandatory_stat_actions"]))

    # A97: Ola 5B — Infecto Hospitalaria + Nefro-Urología (>=30% P0+P1) & Cap. 17 Salud Sexual live (176 -> 190 L4)
    ex_cryp = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"cryp_hiv_cd4_lt_100_subacute_progressive_headache": "present", "cryp_raised_icp_diplopia_vision_loss_papilledema": "present"},
        concept_tests={"cryp_csf_crag_lfa_and_opening_pressure_culture": "positive"},
        baseline_drug_ids=["rifampin", "amiodarone"],
    )
    cryp_row = next(h for h in ex_cryp["active_hypotheses"] if h["disease_id"] == "cryptococcal_meningitis")
    ex_tss = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"tss_acute_high_fever_hypotension_and_sunburn_erythroderma": "present", "tss_multiorgan_ge3_gi_aki_liver_coag_platelets_ck": "present"},
        concept_tests={"tss_cdc_clinical_organ_panel_and_source_blood_cultures": "positive"},
        baseline_drug_ids=["venlafaxine", "valproate"],
    )
    tss_row = next(h for h in ex_tss["active_hypotheses"] if h["disease_id"] == "toxic_shock_syndrome")
    ex_ed = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"ed_persistent_difficulty_achieving_maintaining_erection_ge3m": "present", "ed_loss_of_morning_nocturnal_erections_organic": "present"},
        concept_tests={"iief5_shim_erectile_score": 9.0},
        baseline_drug_ids=["clarithromycin", "paroxetine"],
    )
    ed_row = next(h for h in ex_ed["active_hypotheses"] if h["disease_id"] == "erectile_dysfunction")
    ex_priap = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"priap_painful_rigid_erection_gt_4h_soft_glans": "present", "priap_dark_deoxygenated_aspirated_cavernosal_blood": "present"},
        concept_tests={"cavernosal_blood_gas_ph_priapism": 7.10},
        baseline_drug_ids=["quetiapine"],
    )
    priap_row = next(h for h in ex_priap["active_hypotheses"] if h["disease_id"] == "priapism_ischemic")
    ex_four = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"four_severe_disproportionate_perineal_scrotal_pain_rapid_spread": "present", "four_subcutaneous_crepitus_ecchymosis_bullae_or_dishwater_exudate": "present"},
        concept_tests={"four_surgical_exploration_fascial_necrosis_or_ct_subcutaneous_gas": "positive"},
        baseline_drug_ids=["valproate", "apixaban"],
    )
    four_row = next(h for h in ex_four["active_hypotheses"] if h["disease_id"] == "fournier_gangrene")
    ex_rpgn = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"rpgn_rapidly_rising_creatinine_days_weeks_and_active_nephritic_sediment": "present", "rpgn_positive_anca_anti_gbm_or_low_complement": "present"},
        concept_tests={"rpgn_renal_biopsy_crescents_if_and_urgent_serology_panel": "positive"},
        baseline_drug_ids=["ibuprofen", "apixaban"],
    )
    rpgn_row = next(h for h in ex_rpgn["active_hypotheses"] if h["disease_id"] == "rapidly_progressive_gn")
    check("A97", f"Ola 5B Infecto + Nefro-Uro>=30% + Cap.17 Salud Sexual (v5.2): {len(ds)} (>=190) L4, {len(v_run)} (>=570) vignettes, Cap.17 live (24/26 ch), Nefro {sc_by_id['nefro_urologia']['p0_p1_coverage_pct']}%, Crypto AMBITION, TSS Clinda/Linezolid, ED IIEF-5 9, Priapism pH 7.10 STAT, Fournier STAT & RPGN KDIGO",
          len(ds) >= 190
          and len(v_run) >= 570
          and "17" in mf_v3["chapters"]
          and sc_by_id["nefro_urologia"]["p0_p1_coverage_pct"] >= 30.0
          and cryp_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_CRYP_RIFAMPIN_AMIODARONE_NSAIDS_QT_NEPHROTOX_CONTRAINDICATED" for a in cryp_row["rx_coupling"]["alerts"])
          and tss_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_TSS_LINEZOLID_SEROTONIN_VALPROATE_MEROPENEM_NSAIDS_CONTRAINDICATED" for a in tss_row["rx_coupling"]["alerts"])
          and ed_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_ED_NITRATES_CYP3A4_INH_AND_SSRI_MRA_IATROGENIC_CONTRAINDICATED" for a in ed_row["rx_coupling"]["alerts"])
          and priap_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "priap_stat_dorsal_penile_block_cavernosal_abg_aspiration_and_phenylephrine_200mcg_q5m" for sa in ex_priap["mandatory_stat_actions"])
          and four_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "four_stat_emergent_surgical_debridement_meropenem_vancomycin_clindamycin_without_delaying_for_ct" for sa in ex_four["mandatory_stat_actions"])
          and rpgn_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_RPGN_NSAIDS_CONTRAST_ANTICOAG_BIOPSY_AND_LIVE_VACCINES_CONTRAINDICATED" for a in rpgn_row["rx_coupling"]["alerts"]))

    # A98: Ola 5C — Neurología (>=30% P0+P1) + Nefro-Urología (>=40% P0+P1) (190 -> 204 L4)
    ex_mg = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"mg_fluctuating_ptosis_diplopia_bulbar_weakness_fatigue": "present", "mg_respiratory_impairment_single_breath_count_lt_20_orthopnea": "present"},
        concept_tests={"mg_achr_musk_antibodies_or_rns_decrement_and_fvc_nif": "positive"},
        baseline_drug_ids=["ciprofloxacin", "clarithromycin"],
    )
    mg_row = next(h for h in ex_mg["active_hypotheses"] if h["disease_id"] == "myasthenic_crisis")
    ex_tia = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"tia_transient_focal_weakness_aphasia_or_amaurosis_resolved": "present", "tia_vascular_risk_htn_age60_dm_afib_or_carotid_stenosis": "present"},
        concept_tests={"abcd2_tia_stroke_risk_score": 6.0},
        baseline_drug_ids=["omeprazole"],
    )
    tia_row = next(h for h in ex_tia["active_hypotheses"] if h["disease_id"] == "transient_ischemic_attack")
    ex_sero = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"sero_spontaneous_inducible_or_ocular_clonus_hyperreflexia": "present", "sero_serotonergic_drug_combo_linezolid_ssri_snri_fentanyl": "present"},
        concept_tests={"sero_hunter_toxicity_criteria_bedside_eval": "positive"},
        baseline_drug_ids=["linezolid", "venlafaxine"],
    )
    sero_row = next(h for h in ex_sero["active_hypotheses"] if h["disease_id"] == "serotonin_syndrome")
    ex_ces = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"ces_saddle_anesthesia_perineal_sensory_loss": "present", "ces_acute_urinary_retention_overflow_or_fecal_incontinence": "present"},
        concept_tests={"ces_emergency_lumbosacral_or_whole_spine_mri": "positive"},
        baseline_drug_ids=["apixaban"],
    )
    ces_row = next(h for h in ex_ces["active_hypotheses"] if h["disease_id"] == "cauda_equina_spinal_compression")
    ex_neph = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"neph_periorbital_anasarca_edema_and_foamy_urine": "present", "neph_hypoalbuminemia_lt_3_and_hyperlipidemia": "present"},
        concept_tests={"urine_protein_24h_nephrotic_g_day": 6.5},
        baseline_drug_ids=["ibuprofen"],
    )
    neph_row = next(h for h in ex_neph["active_hypotheses"] if h["disease_id"] == "nephrotic_syndrome")
    ex_ain = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"ain_unexplained_aki_after_ppi_nsaid_antibiotic_or_ici": "present", "ain_sterile_pyuria_wbc_casts_and_subnephrotic_proteinuria": "present"},
        concept_tests={"ain_renal_biopsy_interstitial_lymphocytic_eosinophilic_infiltrate": "positive"},
        baseline_drug_ids=["omeprazole", "ibuprofen"],
    )
    ain_row = next(h for h in ex_ain["active_hypotheses"] if h["disease_id"] == "acute_interstitial_nephritis")
    check("A98", f"Ola 5C Neurología>=30% + Nefro-Uro>=40% (v5.3): {len(ds)} (>=204) L4, {len(v_run)} (>=612) vignettes, Neuro {sc_by_id['neurologia']['p0_p1_coverage_pct']}%, Nefro {sc_by_id['nefro_urologia']['p0_p1_coverage_pct']}%, MG FQ/Macrolide block, TIA ABCD2 6, Serotonin Hunter/Linezolid, Cauda Equina STAT, Nephrotic 6.5g & AIN PPI stop",
          len(ds) >= 204
          and len(v_run) >= 612
          and sc_by_id["neurologia"]["p0_p1_coverage_pct"] >= 30.0
          and sc_by_id["nefro_urologia"]["p0_p1_coverage_pct"] >= 40.0
          and mg_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_MG_FLUOROQUINOLONES_MACROLIDES_AMINOGLYCOSIDES_MGSO4_CONTRAINDICATED" for a in mg_row["rx_coupling"]["alerts"])
          and tia_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_TIA_OMEPRAZOLE_CLOPIDOGREL_AND_NSAIDS_CONTRAINDICATED" for a in tia_row["rx_coupling"]["alerts"])
          and sero_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_SEROTONIN_LINEZOLID_VENLAFAXINE_PAROXETINE_FENTANYL_ONDANSETRON_CONTRAINDICATED" for a in sero_row["rx_coupling"]["alerts"])
          and ces_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "ces_stat_emergency_spine_mri_neurosurgery_consult_and_reverse_anticoag" for sa in ex_ces["mandatory_stat_actions"])
          and neph_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_NEPHROTIC_NSAIDS_CONTRAINDICATED_AKI_AND_EDEMA" for a in neph_row["rx_coupling"]["alerts"])
          and ain_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_AIN_PPI_OMEPRAZOLE_NSAIDS_RIFAMPIN_CULPRITS_CONTRAINDICATED" for a in ain_row["rx_coupling"]["alerts"]))

    # A99: Ola 5D — Gineco-Obstetricia (>=30% P0+P1) + Reuma + Caps. 23 & 26 live (204 -> 218 L4)
    ex_prev = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"prev_painless_bright_red_bleeding_gt_20w_soft_uterus": "present", "prev_risk_prior_cesarean_hypertension_trauma_or_cocaine": "present"},
        concept_tests={"prev_obstetric_ultrasound_placental_location_and_ctg": "positive"},
        baseline_drug_ids=["apixaban", "ibuprofen"],
    )
    prev_row = next(h for h in ex_prev["active_hypotheses"] if h["disease_id"] == "placenta_previa_abruption")
    ex_aflp = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"aflp_third_trimester_vomiting_epigastric_pain_polydipsia_jaundice": "present", "aflp_severe_hypoglycemia_coagulopathy_and_encephalopathy": "present"},
        concept_tests={"swansea_aflp_criteria_score": 8.0},
        baseline_drug_ids=["acetaminophen", "valproate"],
    )
    aflp_row = next(h for h in ex_aflp["active_hypotheses"] if h["disease_id"] == "acute_fatty_liver_of_pregnancy")
    ex_hg = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"hg_intractable_vomiting_weight_loss_gt_5pct_first_trimester": "present", "hg_dehydration_ketonuria_hypokalemia_metabolic_alkalosis": "present"},
        concept_tests={"puqe_hyperemesis_score": 14.0},
        baseline_drug_ids=["amiodarone"],
    )
    hg_row = next(h for h in ex_hg["active_hypotheses"] if h["disease_id"] == "hyperemesis_gravidarum")
    ex_icp = evaluate_explorer_pool(
        cube, "ward",
        concept_findings={"icp_severe_nocturnal_palmoplantar_pruritus_without_primary_rash": "present", "icp_elevated_transaminases_or_mild_jaundice_without_coagulopathy": "present"},
        concept_tests={"maternal_serum_bile_acids_umol_l": 110.0},
        baseline_drug_ids=["ibuprofen"],
    )
    icp_row = next(h for h in ex_icp["active_hypotheses"] if h["disease_id"] == "intrahepatic_cholestasis_pregnancy")
    ex_ipv = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"ipv_disclosure_sexual_or_physical_assault_within_72_120h": "present", "ipv_strangulation_red_flags_hoarseness_petechiae_neck_pain": "present"},
        concept_tests={"ipv_clinical_forensic_safety_strangulation_and_sti_baseline_panel": "positive"},
        baseline_drug_ids=["rifampin"],
    )
    ipv_row = next(h for h in ex_ipv["active_hypotheses"] if h["disease_id"] == "intimate_partner_violence_clinical")
    ex_hae = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"hae_recurrent_nonpruritic_angioedema_without_urticaria_refractory_epi": "present", "hae_laryngeal_airway_edema_stridor_hoarseness_dysphagia": "present"},
        concept_tests={"hae_low_c4_and_c1_inhibitor_antigen_function_panel": "positive"},
        baseline_drug_ids=["tamoxifen"],
    )
    hae_row = next(h for h in ex_hae["active_hypotheses"] if h["disease_id"] == "hereditary_angioedema")
    ex_sjw = evaluate_explorer_pool(
        cube, "outpatient",
        concept_findings={"sjw_undisclosed_st_johns_wort_hypericum_or_herbal_supplement_use": "present", "sjw_subtherapeutic_anticoagulant_immunosuppressant_or_contraceptive_failure": "present"},
        concept_tests={"sjw_structured_herbal_reconciliation_and_tdm_inr_interaction_audit": "positive"},
        baseline_drug_ids=["apixaban", "venlafaxine", "linezolid"],
    )
    sjw_row = next(h for h in ex_sjw["active_hypotheses"] if h["disease_id"] == "herb_drug_st_johns_wort_toxicity")
    check("A99", f"Ola 5D Gineco>=30% + Reuma + Caps.23/26 (v6.0): {len(ds)} (>=218) L4, {len(v_run)} (>=654) vignettes, Caps.23 & 26 live, Gineco {sc_by_id['gineco_obstetricia']['p0_p1_coverage_pct']}%, Previa no-VE STAT, AFLP Swansea 8, HG PUQE 14 Thiamine STAT, ICP BA 110, IPV PEP, HAE Icatibant & SJW CYP3A4/Serotonin block",
          len(ds) >= 218
          and len(v_run) >= 654
          and "23" in mf_v3["chapters"]
          and "26" in mf_v3["chapters"]
          and sc_by_id["gineco_obstetricia"]["p0_p1_coverage_pct"] >= 30.0
          and prev_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "prev_stat_no_digital_vaginal_exam_usg_two_iv_lines_type_cross_ctg_and_cesarean_if_unstable" for sa in ex_prev["mandatory_stat_actions"])
          and aflp_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_AFLP_ACETAMINOPHEN_VALPROATE_NSAIDS_AND_ANTICOAG_CONTRAINDICATED" for a in aflp_row["rx_coupling"]["alerts"])
          and hg_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "hg_stat_thiamine_100mg_iv_before_dextrose_saline_kcl_repletion_and_antiemetics" for sa in ex_hg["mandatory_stat_actions"])
          and icp_row["decision"] == "RULED_IN_TREAT"
          and ipv_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "ipv_stat_private_safety_strangulation_check_hiv_pep_lt72h_ec_lt120h_and_sti_prophylaxis" for sa in ex_ipv["mandatory_stat_actions"])
          and hae_row["decision"] == "RULED_IN_TREAT"
          and any(sa["id"] == "hae_stat_icatibant_sc_or_c1inh_iv_airway_protection_and_stop_acei_estrogens" for sa in ex_hae["mandatory_stat_actions"])
          and sjw_row["decision"] == "RULED_IN_TREAT"
          and any(a["id"] == "DXGR_SJW_APIXABAN_VENLAFAXINE_PAROXETINE_LINEZOLID_SIMVASTATIN_TAMOXIFEN_CONTRAINDICATED" for a in sjw_row["rx_coupling"]["alerts"]))

    # A100: FULL OLA 5 CLOSURE (v6.0) — 218 L4 (D3-E1-Rx2), 654 vignettes, ALL 26/26 OFFICIAL WHO ICD-11 CHAPTERS COMPLETE!
    all_26_ch = [f"{i:02d}" for i in range(1, 27)]
    live_chapters = sorted(mf_v3["chapters"].keys())
    all_d3_e1_rx2_v6 = all(audit_disease_maturity_v2(d, cube["guidelines_registry"]["guidelines"], pascal_rx_kb, True, cube["citations_registry"]["citations"])["vector_maturity"] == "D3-E1-Rx2" for d in ds.values())
    check("A100", f"FULL OLA 5 CLOSURE (v6.0): {len(ds)} (>=218) L4 D3-E1-Rx2, {len(v_run)} (>=654) vignettes, ALL {len(live_chapters)}/26 OFFICIAL WHO ICD-11 CHAPTERS LIVE, 16/16 specialties (Gastro {sc_by_id['gastro_cirugia']['p0_p1_coverage_pct']}%, Infecto {sc_by_id['infectologia']['p0_p1_coverage_pct']}%, Neuro {sc_by_id['neurologia']['p0_p1_coverage_pct']}%, Nefro {sc_by_id['nefro_urologia']['p0_p1_coverage_pct']}%, Gineco {sc_by_id['gineco_obstetricia']['p0_p1_coverage_pct']}%) & core ratio {mf_v3['compression_ratio']:.3f} (<0.40)",
          len(ds) >= 218
          and len(v_run) >= 654
          and all_d3_e1_rx2_v6
          and all(ch in mf_v3["chapters"] for ch in all_26_ch)
          and len(live_chapters) == 26
          and len(sc_by_id) == 16
          and all(s["l4_verified"] >= 4 for s in sc_by_id.values())
          and sc_by_id["medicina_interna_gral"]["p0_p1_coverage_pct"] >= 55.0
          and sc_by_id["cardiologia"]["p0_p1_coverage_pct"] >= 50.0
          and sc_by_id["psiquiatria"]["p0_p1_coverage_pct"] >= 50.0
          and sc_by_id["endocrinologia"]["p0_p1_coverage_pct"] >= 40.0
          and sc_by_id["nefro_urologia"]["p0_p1_coverage_pct"] >= 40.0
          and sc_by_id["neumonologia"]["p0_p1_coverage_pct"] >= 34.0
          and sc_by_id["gineco_obstetricia"]["p0_p1_coverage_pct"] >= 30.0
          and sc_by_id["neurologia"]["p0_p1_coverage_pct"] >= 30.0
          and sc_by_id["gastro_cirugia"]["p0_p1_coverage_pct"] >= 30.0
          and sc_by_id["infectologia"]["p0_p1_coverage_pct"] >= 28.0
          and mf_v3["compression_ratio"] < 0.40)

    # A101: 80yo Coarse Multi-System Pool + Empiric-Red Specificity Gate (0 false Red/Blue alarms!)
    ex_80 = evaluate_explorer_pool(
        cube,
        "emergency",
        concept_findings={
            "concept_dyspnea_progressive": "present",
            "concept_acute_worsening_dyspnea": "present",
            "concept_productive_cough": "present",
            "concept_fever": "present",
            "concept_bilateral_peripheral_edema": "present",
            "concept_gait_mobility_limitation": "present",
        },
        demographics={"age_years": 80},
        onset_tempo="acute_on_chronic",
    )
    act_80 = {h["disease_id"]: h for h in ex_80["active_hypotheses"]}
    reds_80 = [h["disease_id"] for h in ex_80["active_hypotheses"] if h["decision"] == "EMPIRIC_TREAT_AND_TEST"]
    blues_80 = [h["disease_id"] for h in ex_80["active_hypotheses"] if h["decision"] == "RULED_IN_TREAT"]
    rfs_80 = sum(len(h["pascal_badge"]["active_red_flags"]) for h in ex_80["active_hypotheses"])
    has_cap_hf_coex = any(
        set(al["diseases"]) == {"community_acquired_pneumonia", "heart_failure_reduced_ef"}
        for al in ex_80["coexistence_alerts"]
    )
    check(
        "A101",
        f"Coarse Multi-System 80yo Pool + Empiric-Red Cap: HFrEF({act_80.get('heart_failure_reduced_ef', {}).get('posterior_mid', 0)*100:.1f}%), CAP({act_80.get('community_acquired_pneumonia', {}).get('posterior_mid', 0)*100:.1f}%), AECOPD, Frailty, PE all active Amber, CAP+HFrEF coex, 0 Red/0 Blue/0 RF",
        all(k in act_80 for k in ("heart_failure_reduced_ef", "heart_failure_preserved_ef", "community_acquired_pneumonia", "copd_acute_exacerbation", "geriatric_falls_frailty", "pulmonary_embolism"))
        and act_80["heart_failure_reduced_ef"]["posterior_mid"] > act_80["geriatric_falls_frailty"]["posterior_mid"]
        and act_80["community_acquired_pneumonia"]["posterior_mid"] > act_80["geriatric_falls_frailty"]["posterior_mid"]
        and has_cap_hf_coex
        and len(reds_80) == 0
        and len(blues_80) == 0
        and rfs_80 == 0,
    )

    # A102: Exact Zero Double-Counting Invariant across ALL (coarseConcept, did, fineFinding) pairs
    shared_c = (cube.get("explorer_concepts") or {}).get("shared_concepts") or []
    cat_v6 = build_explorer_concept_catalog(cube)
    native_to_cid_v6: dict[str, str] = {}
    for c_ent in cat_v6:
        if c_ent["kind"] != "finding":
            continue
        for t_did, t_nid in (c_ent.get("disease_targets") or {}).items():
            native_to_cid_v6[f"{t_did}:{t_nid}"] = c_ent["concept_id"]
    subsumption_pairs_checked = 0
    subsumption_ok = True
    for sc in shared_c:
        cet = sc.get("coarse_evidence_targets") or {}
        cid = sc["concept_id"]
        for did, spec in cet.items():
            d_obj = ds[did]
            setting_use = "emergency" if "emergency" in d_obj["pretest_priors_by_setting"] else next(iter(d_obj["pretest_priors_by_setting"]))
            r_prior = evaluate_explorer_pool(cube, setting_use, concept_findings={})
            r_coarse = evaluate_explorer_pool(cube, setting_use, concept_findings={cid: "present"})
            p_prior = next(
                h["posterior_mid"]
                for h in (r_prior["active_hypotheses"] + r_prior["ruled_out_hypotheses"] + r_prior["background_hypotheses"])
                if h["disease_id"] == did
            )
            p_coarse = next(
                h["posterior_mid"]
                for h in (r_coarse["active_hypotheses"] + r_coarse["ruled_out_hypotheses"] + r_coarse["background_hypotheses"])
                if h["disease_id"] == did
            )
            for fine_fid in spec.get("subsumed_by_native_findings") or []:
                subsumption_pairs_checked += 1
                fine_cid = native_to_cid_v6.get(f"{did}:{fine_fid}", fine_fid)
                r_fine = evaluate_explorer_pool(cube, setting_use, concept_findings={fine_cid: "present"})
                r_both = evaluate_explorer_pool(cube, setting_use, concept_findings={cid: "present", fine_cid: "present"})
                p_fine = next(
                    h["posterior_mid"]
                    for h in (r_fine["active_hypotheses"] + r_fine["ruled_out_hypotheses"] + r_fine["background_hypotheses"])
                    if h["disease_id"] == did
                )
                p_both = next(
                    h["posterior_mid"]
                    for h in (r_both["active_hypotheses"] + r_both["ruled_out_hypotheses"] + r_both["background_hypotheses"])
                    if h["disease_id"] == did
                )
                if not (abs(p_both - p_fine) < 1e-12 and p_prior < p_coarse and p_coarse <= p_fine + 1e-12):
                    subsumption_ok = False
    check(
        "A102",
        f"Exact Zero Double-Counting Invariant across all {subsumption_pairs_checked} coarse->fine pairs (|p(coarse+fine)-p(fine)|<1e-12 & p_prior<p_coarse<=p_fine)",
        subsumption_pairs_checked >= 20 and subsumption_ok,
    )

    # A103: Engine Core v3 prior_spectrum_overrides parity (IPA immunocompetent -> RULED_OUT_EXCLUDE) + V11 lookbehind ban
    ec_v3 = build_engine_core_v3(cube)
    ex_ipa_full = evaluate_explorer_pool(
        cube, "icu",
        concept_findings={"nonproductive_cough": "present", "concept_hypoxemia": "present"},
        patient_modifiers={"host_immune_status": "immunocompetent"},
    )
    ex_ipa_core = evaluate_explorer_pool(
        ec_v3, "icu",
        concept_findings={"nonproductive_cough": "present", "concept_hypoxemia": "present"},
        patient_modifiers={"host_immune_status": "immunocompetent"},
    )
    ipa_full_row = next(
        h for h in (ex_ipa_full["active_hypotheses"] + ex_ipa_full["ruled_out_hypotheses"])
        if h["disease_id"] == "invasive_pulmonary_aspergillosis"
    )
    ipa_core_row = next(
        h for h in (ex_ipa_core["active_hypotheses"] + ex_ipa_core["ruled_out_hypotheses"])
        if h["disease_id"] == "invasive_pulmonary_aspergillosis"
    )
    bad_lb_disease = copy.deepcopy(ds["community_acquired_pneumonia"])
    bad_lb_disease["hypothesis_validation_tests"][0]["narrative_numeric_prefixes"] = [
        {"label_es": "Bad", "unit": "", "prefix_re": "(?<!no )badtest", "min": 0, "max": 10}
    ]
    lb_errs = validate_disease_entry_v2(bad_lb_disease, gmap, pascal_rx_kb)
    check(
        "A103",
        f"Engine Core v3 preserves prior_spectrum_overrides (IPA immunocompetent={ipa_core_row['decision']}, SHA parity) & V11 rejects lookbehind ({len(lb_errs)} err)",
        ipa_full_row["decision"] == "RULED_OUT_EXCLUDE"
        and ipa_core_row["decision"] == "RULED_OUT_EXCLUDE"
        and ex_ipa_full["audit_envelope"]["output_sha256_prefix"] == ex_ipa_core["audit_envelope"]["output_sha256_prefix"]
        and any("lookbehind" in e.lower() for e in lb_errs),
    )

    # A104: Biological Eligibility Pre-Filter (80yo male excludes neonatal/obstetric/gyn; 30yo female excludes male-uro)
    ex_elig_80m = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_fever": "present"},
        demographics={"age_years": 80, "sex": "male"},
        onset_tempo="acute_on_chronic",
    )
    all_80m_ids = {h["disease_id"] for h in (ex_elig_80m["active_hypotheses"] + ex_elig_80m["ruled_out_hypotheses"] + ex_elig_80m["background_hypotheses"])}
    ex_elig_30f = evaluate_explorer_pool(
        cube, "emergency",
        concept_findings={"concept_fever": "present"},
        demographics={"age_years": 30, "sex": "female"},
    )
    all_30f_ids = {h["disease_id"] for h in (ex_elig_30f["active_hypotheses"] + ex_elig_30f["ruled_out_hypotheses"] + ex_elig_30f["background_hypotheses"])}
    check(
        "A104",
        "Biological Eligibility Pre-Filter: 80yo male excludes neonatal/obstetric/gyn & 0 neonatal coexistence; 30yo female excludes male urology",
        "neonatal_sepsis" not in all_80m_ids
        and "neonatal_jaundice_hyperbilirubinemia" not in all_80m_ids
        and "ectopic_pregnancy" not in all_80m_ids
        and "ovarian_torsion" not in all_80m_ids
        and not any("neonatal_sepsis" in al["diseases"] for al in ex_elig_80m["coexistence_alerts"])
        and "testicular_torsion" not in all_30f_ids
        and "acute_bacterial_prostatitis" not in all_30f_ids
        and "ectopic_pregnancy" in all_30f_ids,
    )

    # A105: PALS Age-Stratified Pediatric Vitals (healthy 3mo infant = zero shock/tachy/tachypnea; adult qSOFA/NEWS2 disabled <18y)
    vit_3mo_healthy = compile_bedside_vitals(
        {"temp_c": 37.0, "hr_bpm": 138, "rr_bpm": 36, "sbp_mmhg": 82, "dbp_mmhg": 50, "spo2_pct": 99},
        None,
        {"age_days": 90},
    )
    vit_3mo_shock = compile_bedside_vitals(
        {"temp_c": 39.1, "hr_bpm": 182, "rr_bpm": 58, "sbp_mmhg": 62, "dbp_mmhg": 32, "spo2_pct": 88},
        None,
        {"age_days": 90},
    )
    check(
        "A105",
        "PALS Pediatric Vitals: healthy 3mo infant (HR 138, RR 36, SBP 82) triggers 0 shock/tachy/tachypnea & disables adult qSOFA/NEWS2; septic 3mo triggers ABCDE",
        not vit_3mo_healthy["abcde_critical"]
        and vit_3mo_healthy["qsofa_interval"] is None
        and vit_3mo_healthy["news2_interval"] is None
        and vit_3mo_healthy["derived_concept_findings"].get("concept_tachycardia") == "absent"
        and vit_3mo_healthy["derived_concept_findings"].get("concept_tachypnea") == "absent"
        and vit_3mo_healthy["derived_concept_findings"].get("concept_hypotension") == "absent"
        and vit_3mo_shock["abcde_critical"]
        and vit_3mo_shock["derived_concept_findings"].get("concept_hypotension") == "present",
    )

    # A106: Tempo-Only Zero-Evidence Guard + Active-Only Coexistence + test_stratum Prefill (Neonatal Jaundice TSB 26)
    ex_tempo_only = evaluate_explorer_pool(cube, "emergency", onset_tempo="hyperacute_min")
    tempo_reds = [h for h in (ex_tempo_only["active_hypotheses"] + ex_tempo_only["background_hypotheses"]) if h["decision"] in ("EMPIRIC_TREAT_AND_TEST", "RULED_IN_TREAT")]
    ex_neoj_tsb = evaluate_explorer_pool(
        cube, "emergency",
        concept_tests={"neonatal_total_serum_bilirubin_mg_dl": 26},
        demographics={"age_days": 4},
    )
    neoj_row = next(h for h in ex_neoj_tsb["active_hypotheses"] if h["disease_id"] == "neonatal_jaundice_hyperbilirubinemia")
    nj_crit = neoj_row["criteria_summaries"][0] if neoj_row["criteria_summaries"] else None
    check(
        "A106",
        f"Tempo-Only Zero-Evidence Guard (0 Red/Blue, 0 coexistence on tempo-only) + test_stratum prefill (Neonatal TSB=26 prefills nj_c_tsb)",
        len(tempo_reds) == 0
        and len(ex_tempo_only["coexistence_alerts"]) == 0
        and nj_crit is not None
        and "nj_c_tsb" not in nj_crit["missing_item_ids"],
    )

    # A107: V17 Curated Spanish Clinical Semiology Dictionary Integrity Gate (733 terms, 0 dangling refs, 0 lookbehinds)
    sem_dict_data = json.loads(SEMIOLOGY_DICT_PATH.read_text(encoding="utf-8")) if SEMIOLOGY_DICT_PATH.exists() else {}
    v17_errs = validate_semiology_dictionary_v1(sem_dict_data, cube)
    sem_entries = sem_dict_data.get("entries", [])
    err_preview = f" [{'; '.join(v17_errs[:3])}]" if v17_errs else ""
    check(
        "A107",
        f"V17 Semiology Dictionary v1 integrity ({len(sem_entries)} terms, {sum(1 for e in sem_entries if e.get('engine_linked'))} engine-linked, {len(v17_errs)} errors){err_preview}",
        len(sem_entries) >= 600 and len(v17_errs) == 0,
    )

    # A108: Clinician Real UTI Vignette Hygiene (Pyelonephritis #1 ER, Cystitis #1 Outpatient, 0 Splenic Abscess, clean ENBS)
    uti_er = evaluate_explorer_pool(
        cube,
        "emergency",
        concept_findings={"concept_dysuria_luts": "present", "concept_abdominal_pain_acute": "present", "concept_fever": "present"},
        onset_tempo="acute_hours_days",
    )
    uti_op = evaluate_explorer_pool(
        cube,
        "outpatient",
        concept_findings={"concept_dysuria_luts": "present", "concept_abdominal_pain_acute": "present", "concept_fever": "present"},
        onset_tempo="acute_hours_days",
    )
    uti_er_top3 = [h["disease_id"] for h in uti_er["active_hypotheses"][:3]]
    uti_op_top3 = [h["disease_id"] for h in uti_op["active_hypotheses"][:3]]
    uti_er_ids = {h["disease_id"] for h in uti_er["active_hypotheses"]}
    uti_enbs_top5 = [f["concept_id"] for f in uti_er["recommended_pool_findings"][:5]]
    check(
        "A108",
        f"UTI Vignette Hygiene: ER top3={uti_er_top3}, OP top3={uti_op_top3}, splenic_abscess absent, ENBS urinary-focused",
        uti_er_top3[0] == "acute_pyelonephritis"
        and "uncomplicated_cystitis" in uti_er_top3
        and uti_op_top3[0] == "uncomplicated_cystitis"
        and "splenic_abscess" not in uti_er_ids
        and any("dysuria" in c or "cys_" in c for c in uti_enbs_top5)
        and all("clozap" not in c and "delir" not in c for c in uti_enbs_top5),
    )

    # A109: Bare Fever Clinical Hygiene + V18 Red-Flag Coarse Exclusion + Coarse Layer Attribution + 1L-Preferred Rx Guard
    bare_fev_er = evaluate_explorer_pool(cube, "emergency", concept_findings={"concept_fever": "present"})
    bare_fev_ids = {h["disease_id"] for h in bare_fev_er["active_hypotheses"]}
    absurd_fever_dids = [
        "patellofemoral_meniscal_tear",
        "substance_induced_psychosis",
        "acute_calcific_tendinitis",
        "acute_respiratory_alkalosis",
        "antipsychotic_extrapyramidal_akathisia",
        "clozapine_myocarditis_neutropenia",
        "hemorrhoidal_disease",
        "syncope_brugada_arrhythmic",
        "aorto_caval_fistula",
        "splenic_abscess",
    ]
    bad_hits = [d for d in absurd_fever_dids if d in bare_fev_ids]
    cat_v18 = build_explorer_concept_catalog(cube)
    rf_with_coarse = [c["concept_id"] for c in cat_v18 if c.get("is_red_flag") and c.get("coarse_evidence_targets")]
    # Verify coarse layer attribution (coarse_symptom:concept_fever -> objective_vitals, coarse_symptom:concept_abdominal_pain_acute -> subjective_anamnesis)
    fev_coarse_row = next(
        (h for h in bare_fev_er["active_hypotheses"] if any(ae["id"] == "coarse_symptom:concept_fever" for ae in h["applied_evidence"])),
        None,
    )
    abd_only_er = evaluate_explorer_pool(cube, "emergency", concept_findings={"concept_abdominal_pain_acute": "present"})
    abd_coarse_row = next(
        (h for h in abd_only_er["active_hypotheses"] if any(ae["id"] == "coarse_symptom:concept_abdominal_pain_acute" for ae in h["applied_evidence"])),
        None,
    )
    # Verify 1L_preferred clean Rx guard (splenic_abscess 1L_preferred Meropenem+Vanco is clean with Amiodarone!)
    spl_rx_amio = estimate_disease_rx_coupling(cube["diseases"]["splenic_abscess"], "emergency", ["amiodarone"], [], cube=cube)
    check(
        "A109",
        f"Bare Fever Hygiene (0/10 absurd hits, active={len(bare_fev_ids)}), 0 RF coarse concepts, exact coarse layer attribution & clean 1L_preferred Rx guard",
        len(bad_hits) == 0
        and len(rf_with_coarse) == 0
        and fev_coarse_row is not None
        and fev_coarse_row["evidence_by_layer"]["objective_vitals"] >= 1
        and fev_coarse_row["evidence_by_layer"]["objective_physical_exam"] == 0
        and abd_coarse_row is not None
        and abd_coarse_row["evidence_by_layer"]["subjective_anamnesis"] >= 1
        and abd_coarse_row["evidence_by_layer"]["objective_physical_exam"] == 0
        and spl_rx_amio["harm_delta_emp_clu"] == 0.0
        and spl_rx_amio["harm_delta_full_clu"] == 0.0,
    )

    # A110: Engine Core v3 Exact Parity on Dynamic Coarse Filtering (frequency/phase preserved)
    ec_v3_path = SHARDS_DIR / "engine_core_v3.json"
    ec_v3 = json.loads(ec_v3_path.read_text(encoding="utf-8"))
    uti_ec_v3 = evaluate_explorer_pool(
        ec_v3,
        "emergency",
        concept_findings={"concept_dysuria_luts": "present", "concept_abdominal_pain_acute": "present", "concept_fever": "present"},
        onset_tempo="acute_hours_days",
    )
    fev_ec_v3 = evaluate_explorer_pool(ec_v3, "emergency", concept_findings={"concept_fever": "present"})
    check(
        "A110",
        "Engine Core v3 exact SHA-256 & count parity with Full Cube on UTI and Bare Fever pools (frequency/phase preserved)",
        len(uti_ec_v3["active_hypotheses"]) == len(uti_er["active_hypotheses"])
        and uti_ec_v3["audit_envelope"]["output_sha256_prefix"] == uti_er["audit_envelope"]["output_sha256_prefix"]
        and len(fev_ec_v3["active_hypotheses"]) == len(bare_fev_er["active_hypotheses"])
        and fev_ec_v3["audit_envelope"]["output_sha256_prefix"] == bare_fev_er["audit_envelope"]["output_sha256_prefix"],
    )

    # A111: Real Oncology Case #3 (Palbociclib L01EF01 + Metastatic Breast Cancer + Acute Diarrhea + Dehydration) + Engine Core v3 SHA parity
    palbo_ext = [{"drug_id": "palbociclib", "name_es": "Palbociclib", "atc": ["L01EF01"]}]
    onco_mods = {"active_cancer": True, "metastatic_cancer": True, "antineoplastic_therapy": "cdk4_6_inhibitor"}
    onco_case_full = evaluate_explorer_pool(
        cube,
        "emergency",
        concept_findings={"concept_diarrhea_acute": "present", "concept_dehydration_signs": "present"},
        patient_modifiers=onco_mods,
        baseline_external_drugs=palbo_ext,
        onset_tempo="acute_hours_days",
    )
    onco_case_core = evaluate_explorer_pool(
        ec_v3,
        "emergency",
        concept_findings={"concept_diarrhea_acute": "present", "concept_dehydration_signs": "present"},
        patient_modifiers=onco_mods,
        baseline_external_drugs=palbo_ext,
        onset_tempo="acute_hours_days",
    )
    onco_active_ids = [h["disease_id"] for h in onco_case_full["active_hypotheses"]]
    onco_reds = [h["disease_id"] for h in onco_case_full["active_hypotheses"] if h["decision"] == "EMPIRIC_TREAT_AND_TEST"]
    onco_stat_ids = {s["id"] for s in onco_case_full["mandatory_stat_actions"]}
    check(
        "A111",
        f"Oncology Case #3 (Palbociclib+Diarrhea+Dehydration): #1={onco_active_ids[0] if onco_active_ids else 'none'}, 0 Red, 0 Opioid hijack, STAT myelo lane & exact Engine Core v3 SHA parity",
        len(onco_active_ids) >= 3
        and onco_active_ids[0] == "antineoplastic_induced_diarrhea"
        and "adult_dehydration_volume_depletion" in onco_active_ids[:5]
        and "opioid_overdose_naloxone_buprenorphine" not in onco_active_ids
        and len(onco_reds) == 0
        and "stat_oncology_myelosuppressive_workup" in onco_stat_ids
        and onco_case_full["semiology_coverage"]["active_antecedents_count"] == 4
        and onco_case_core["audit_envelope"]["output_sha256_prefix"] == onco_case_full["audit_envelope"]["output_sha256_prefix"],
    )

    # A112: Leaky Guardrail Closure + CDK4/6 Tier-2 ATC Precision (L01EF01 != QT_KNOWN, L01EF02 == QT_KNOWN, CYP3A4 strong inh CONTRAINDICATED)
    palbo_tags = infer_tags_from_atc(["L01EF01"])
    ribo_tags = infer_tags_from_atc(["L01EF02"])
    leaky_dxgr_ids = {
        "DXGR_STI_DOXYCYCLINE_RETINOID_PSEUDOTUMOR",
        "DXGR_PV_AZOLE_SIMVASTATIN_RHABDO",
        "DXGR_MALT_CLARITHRO_SIMVASTATIN_CYP3A4_RHABDO",
        "DXGR_GILB_IRINOTECAN_UGT1A1_TOX",
    }
    leaky_dids = ["gonorrhea_chlamydia_sti", "pityriasis_versicolor", "helicobacter_malt_lymphoma", "gilbert_crigler_najjar"]
    leaky_alerts = []
    malt_alerts = []
    for ldid in leaky_dids:
        rc = estimate_disease_rx_coupling(cube["diseases"][ldid], "emergency", [], [], baseline_external_drugs=palbo_ext, cube=cube)
        if ldid == "helicobacter_malt_lymphoma":
            malt_alerts = rc["alerts"]
        leaky_alerts.extend([(ldid, a["id"]) for a in rc["alerts"] if a["id"] in leaky_dxgr_ids])
    aid_clarithro = estimate_disease_rx_coupling(
        cube["diseases"]["antineoplastic_induced_diarrhea"],
        "emergency",
        ["clarithromycin"],
        [],
        baseline_external_drugs=palbo_ext,
        cube=cube,
    )
    check(
        "A112",
        f"Leaky Guardrail Closure (0/4 leaky DXGR on palbociclib) + TRUE CDK4/6 CYP3A4 CONTRAINDICATED on clarithromycin + L01EF01 no QT vs L01EF02 QT_KNOWN",
        len(leaky_alerts) == 0
        and any(a["id"] == "GR_CLASS_CDK46_STRONG_3A4_INH" for a in malt_alerts)
        and "CDK4_6_INHIBITOR" in palbo_tags
        and "QT_KNOWN" not in palbo_tags
        and "QT_KNOWN" in ribo_tags
        and any(a["severity"] == "CONTRAINDICATED" for a in aid_clarithro["alerts"]),
    )

    # A113: Acute vs Chronic Diarrhea Separation + Canonical Dehydration Ontology (Modus Ponens & Oliguria binding)
    acute_d_er = evaluate_explorer_pool(cube, "emergency", concept_findings={"concept_diarrhea_acute": "present"})
    acute_d_ids = {h["disease_id"] for h in acute_d_er["active_hypotheses"]}
    chronic_d_op = evaluate_explorer_pool(cube, "outpatient", concept_findings={"concept_diarrhea_chronic": "present"})
    chronic_d_ids = {h["disease_id"] for h in chronic_d_op["active_hypotheses"]}
    ortho_er = evaluate_explorer_pool(cube, "emergency", concept_findings={"concept_orthostatic_hypotension": "present"})
    ortho_ids = {h["disease_id"] for h in ortho_er["active_hypotheses"]}
    olig_er = evaluate_explorer_pool(cube, "emergency", concept_findings={"concept_oliguria_anuria": "present"})
    olig_ids = {h["disease_id"] for h in olig_er["active_hypotheses"]}
    check(
        "A113",
        f"Acute vs Chronic Diarrhea Hygiene (0 chronic/opioid/dysmenorrhea bleed) + Dehydration/Orthostasis/Oliguria canonical ontology",
        "opioid_overdose_naloxone_buprenorphine" not in acute_d_ids
        and "primary_dysmenorrhea" not in acute_d_ids
        and "celiac_disease" not in acute_d_ids
        and "microscopic_colitis" not in acute_d_ids
        and "celiac_disease" in chronic_d_ids
        and "microscopic_colitis" in chronic_d_ids
        and "adult_dehydration_volume_depletion" in ortho_ids
        and "vasovagal_and_orthostatic_syncope" in ortho_ids
        and "acute_kidney_injury" in olig_ids
        and "adult_dehydration_volume_depletion" in olig_ids,
    )

    # A114: Wells PE & DVT active_cancer declarative prefill + 1,213 L4 / 743-term dictionary closure
    pe_prefill = derive_criteria_prefill_for_disease(cube["diseases"]["pulmonary_embolism"], "emergency", {}, {}, {"active_cancer": True}, {}, {})
    dvt_prefill = derive_criteria_prefill_for_disease(cube["diseases"]["deep_vein_thrombosis"], "emergency", {}, {}, {"active_cancer": True}, {}, {})
    check(
        "A114",
        f"v10.3 Closure: Wells PE/DVT active_cancer prefill verified + {len(ds)} L4 D3-E1-Rx2 + {len(sem_dict_data.get('entries', []))} semiology dictionary terms",
        pe_prefill.get("active_malignancy") == "true"
        and dvt_prefill.get("wells_dvt_cancer_immob_prior") == "true"
        and len(ds) >= 1213
        and len(sem_dict_data.get("entries", [])) >= 743,
    )

    return passed, total


def validate_semiology_dictionary_v1(dict_data: dict[str, Any], cube: dict[str, Any]) -> list[str]:
    """V17 Gate (mirrors TS validateSemiologyDictionaryV1): validates curated Spanish semiology dictionary."""
    import unicodedata

    errors: list[str] = []
    if not isinstance(dict_data, dict):
        return ["V17: dictionary object missing"]
    if dict_data.get("schema_version") != "1.0.0":
        errors.append(f"V17: expected schema_version '1.0.0', got {dict_data.get('schema_version')!r}")
    entries = dict_data.get("entries", [])
    if not isinstance(entries, list) or len(entries) < 600:
        errors.append(f"V17: expected >=600 dictionary entries, got {len(entries) if isinstance(entries, list) else 0}")
        return errors

    valid_cats = {"symptom", "physical_sign", "syndrome", "diagnostic_test", "vital_sign", "antecedent", "drug"}
    valid_maps = {"finding", "test", "vital", "modifier", "drug", "semiology"}
    valid_vitals = {"spo2_pct", "sbp_mmhg", "temp_c", "rr_bpm", "hr_bpm", "gcs_total", "capillary_glucose_mg_dl"}
    valid_mods = {
        "obesity_bmi_ge_30", "pregnancy", "ckd_gfr_lt_30", "atrial_fibrillation",
        "prior_antimicrobial_or_antifungal", "active_cancer", "metastatic_cancer",
        "antineoplastic_therapy:cdk4_6_inhibitor", "antineoplastic_therapy:cytotoxic_chemo",
        "antineoplastic_therapy:checkpoint_inhibitor", "antineoplastic_therapy:targeted_tki_her2_vegf",
        "antineoplastic_therapy:endocrine_only", "antineoplastic_therapy:other_antineoplastic",
        "host_immune_status:severe_neutropenia_hsct",
        "host_immune_status:non_neutropenic_ic", "host_immune_status:immunocompetent",
    }
    bare_block = {
        "malaria", "paludismo", "migrana", "pericarditis", "diseccion", "neumotorax", "urticaria",
        "dolor lumbar", "epilepsia", "neumonia", "meningitis", "apendicitis", "pancreatitis",
        "anafilaxia", "cirrosis",
    }
    valid_findings: set[str] = set()
    valid_tests: set[str] = set()
    for sc in cube.get("explorer_concepts", {}).get("shared_concepts", []):
        if sc.get("kind") == "finding":
            valid_findings.add(sc["concept_id"])
        elif sc.get("kind") == "test":
            valid_tests.add(sc["concept_id"])
    for d in cube.get("diseases", {}).values():
        for f in d.get("signs_and_symptoms", []):
            valid_findings.add(f["id"])
        for t in d.get("hypothesis_validation_tests", []):
            valid_tests.add(t["id"])

    def _fold(s: str) -> str:
        return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower().strip()

    seen_ids: set[str] = set()
    id_re = re.compile(r"^[a-z][a-z0-9_]{2,63}$")
    neg_pref_re = re.compile(r"^(?:sin|niega|no)\s+", re.IGNORECASE)
    lb_re = re.compile(r"\(\?<[=!]")

    for e in entries:
        eid = e.get("id", "")
        if not id_re.match(str(eid)):
            errors.append(f"V17.{eid}: invalid snake_case id")
            continue
        if eid in seen_ids:
            errors.append(f"V17.{eid}: duplicate id")
        seen_ids.add(eid)
        if e.get("category") not in valid_cats:
            errors.append(f"V17.{eid}: invalid category {e.get('category')!r}")
        m_kind = e.get("maps_to_kind")
        if m_kind not in valid_maps:
            errors.append(f"V17.{eid}: invalid maps_to_kind {m_kind!r}")
        for fld, lo, hi in (("term_es", 2, 90), ("insert_text_es", 2, 80), ("brief_def_es", 15, 320), ("exam_cue_es", 10, 300)):
            val = str(e.get(fld) or "").strip()
            if not (lo <= len(val) <= hi):
                errors.append(f"V17.{eid}: {fld} length {len(val)} not in [{lo}..{hi}]")
        ineg = e.get("insert_negated_es")
        if ineg and neg_pref_re.match(str(ineg).strip()):
            errors.append(f"V17.{eid}: insert_negated_es must not start with sin/niega/no")
        tpl = e.get("insert_template_es")
        if tpl is not None:
            off = e.get("cursor_offset")
            if not isinstance(off, int) or isinstance(off, bool) or not (0 <= off <= len(tpl)):
                errors.append(f"V17.{eid}: invalid cursor_offset {off!r} for template length {len(tpl)}")
        blob = f"{e.get('term_es','')} {e.get('insert_text_es','')} {e.get('brief_def_es','')} {e.get('exam_cue_es','')} {e.get('red_flag_note_es') or ''}"
        if lb_re.search(blob):
            errors.append(f"V17.{eid}: forbidden ES2018 lookbehind")
        cid = e.get("maps_to_concept_id")
        if m_kind == "semiology":
            if cid is not None or e.get("engine_linked") is not False:
                errors.append(f"V17.{eid}: semiology entry must have maps_to_concept_id=None & engine_linked=False")
        else:
            if not cid:
                errors.append(f"V17.{eid}: mapped entry missing maps_to_concept_id")
            elif m_kind == "finding":
                if cid not in valid_findings:
                    errors.append(f"V17.{eid}: unknown finding concept '{cid}'")
                if _fold(str(e.get("insert_text_es", ""))) in bare_block:
                    errors.append(f"V17.{eid}: bare disease name forbidden in finding insert_text_es")
            elif m_kind == "test" and cid not in valid_tests:
                errors.append(f"V17.{eid}: unknown test concept '{cid}'")
            elif m_kind == "vital" and cid not in valid_vitals:
                errors.append(f"V17.{eid}: unknown vital '{cid}'")
            elif m_kind == "modifier" and cid not in valid_mods:
                errors.append(f"V17.{eid}: unknown modifier '{cid}'")
            elif m_kind == "drug" and cid not in PASCAL_RX_DRUG_CATALOG:
                errors.append(f"V17.{eid}: unknown PASCAL-Rx drug '{cid}'")
            if e.get("engine_linked") is not True:
                errors.append(f"V17.{eid}: mapped entry must have engine_linked=True")
    return errors


def strip_disease_for_engine_core(d: dict[str, Any]) -> dict[str, Any]:
    """
    Mirrors packages/core/src/shards.ts `stripDiseaseForEngineCore`: removes heavy editorial/library prose
    and unused display/ontology metadata while keeping 100% of fields needed for exact 0.0-drift inference,
    criteria prefill, narrative parsing, and Tier-1/Tier-2 ATC Rx coupling.
    """
    tax = d["taxonomy"]
    compact_findings: list[dict[str, Any]] = []
    for f in d.get("signs_and_symptoms", []):
        fc = {
            k: v
            for k, v in f.items()
            if k not in ("clinical_pearl", "source_ref", "hpo_id", "snomed_ct")
            and not (k == "evidence_origin" and v != "expert_calibrated")
        }
        compact_findings.append(fc)

    compact_tests: list[dict[str, Any]] = []
    for t in d.get("hypothesis_validation_tests", []):
        tc = {
            k: v
            for k, v in t.items()
            if k not in (
                "hypothesis_purpose", "expected_findings", "limitations_and_pitfalls",
                "source_ref", "guideline_refs", "sensitivity", "specificity", "loinc_code",
            )
            and not (k == "evidence_origin" and v != "expert_calibrated")
        }
        compact_tests.append(tc)

    compact_criteria: list[dict[str, Any]] = []
    for c in d.get("diagnostic_criteria", []):
        cc = {k: v for k, v in c.items() if k not in ("summary", "source_guideline_ref")}
        compact_criteria.append(cc)

    compact_schemes: list[dict[str, Any]] = []
    for sc in d.get("treatment_schemes", []):
        compact_lines: list[dict[str, Any]] = []
        for ln in sc.get("lines", []):
            compact_drugs: list[dict[str, Any]] = []
            for dr in ln.get("regimen_drugs", []):
                pcl = dr.get("pascal_concomitant_link", {})
                compact_drugs.append({
                    "drug_name_es": dr["drug_name_es"],
                    "inn_en": dr["inn_en"],
                    "atc": dr["atc"],
                    "pascal_concomitant_link": {
                        "link_status": pcl.get("link_status"),
                        "pascal_rx_drug_id": pcl.get("pascal_rx_drug_id"),
                    },
                })
            compact_lines.append({
                "line_id": ln["line_id"],
                "line_kind": ln["line_kind"],
                "line_rank": ln["line_rank"],
                "line_label": ln["line_label"],
                "regimen_drugs": compact_drugs,
            })
        compact_schemes.append({
            "scenario_id": sc["scenario_id"],
            "care_settings": sc["care_settings"],
            "default_horizon_days": sc.get("default_horizon_days", 7),
            "lines": compact_lines,
        })

    out: dict[str, Any] = {
        "id": d["id"],
        "name_es": d["name_es"],
        "declared_maturity_tier": d["declared_maturity_tier"],
        "diagnostic_paradigm": d["diagnostic_paradigm"],
        "taxonomy": {
            "icd11": {
                "code": tax["icd11"]["code"],
                "chapter_code": tax["icd11"]["chapter_code"],
            },
            "etiology_category": tax["etiology_category"],
            "temporal_pattern": tax["temporal_pattern"],
        },
        "clinical_overview": {
            "contextos_atencion": d.get("clinical_overview", {}).get("contextos_atencion", []),
        },
        "signs_and_symptoms": compact_findings,
        "diagnostic_thresholds": {
            "test_threshold": d["diagnostic_thresholds"]["test_threshold"],
            "treat_threshold": d["diagnostic_thresholds"]["treat_threshold"],
            "is_time_critical_empiric": d["diagnostic_thresholds"]["is_time_critical_empiric"],
        },
        "pretest_priors_by_setting": d["pretest_priors_by_setting"],
        "clinical_loss_profile": d["clinical_loss_profile"],
        "hypothesis_validation_tests": compact_tests,
        "diagnostic_criteria": compact_criteria,
        "treatment_schemes": compact_schemes,
        "drug_disease_guardrails": d.get("drug_disease_guardrails", []),
    }
    if "eligibility" in d and d["eligibility"]:
        out["eligibility"] = d["eligibility"]
    if "prior_spectrum_overrides" in d and d["prior_spectrum_overrides"]:
        out["prior_spectrum_overrides"] = d["prior_spectrum_overrides"]
    if "onset_tempo_overrides" in d and d["onset_tempo_overrides"]:
        out["onset_tempo_overrides"] = d["onset_tempo_overrides"]
    if "definitional_gate" in d and d["definitional_gate"]:
        out["definitional_gate"] = d["definitional_gate"]
    if "mandatory_stat_actions" in d and d["mandatory_stat_actions"]:
        out["mandatory_stat_actions"] = d["mandatory_stat_actions"]
    return out


def build_engine_core_v3(cube: dict[str, Any]) -> dict[str, Any]:
    compact_diseases = {
        did: strip_disease_for_engine_core(cube["diseases"][did])
        for did in sorted(cube.get("diseases", {}).keys())
    }
    g_reg = cube.get("guidelines_registry", {})
    return {
        "cube_version": cube["cube_version"],
        "schema_version": cube["schema_version"],
        "pascal_rx_contract_version": cube["pascal_rx_contract_version"],
        "last_reviewed_at": cube["last_reviewed_at"],
        "language": cube["language"],
        "disclaimer": cube["disclaimer"],
        "guidelines_registry": {
            "registry_version": g_reg.get("registry_version", "1.0.0"),
            "last_updated": g_reg.get("last_updated", cube["last_reviewed_at"]),
            "guidelines": {},
        },
        "rx_contract": cube.get("rx_contract"),
        "regional_overlays": cube.get("regional_overlays"),
        "icd11_chapters_covered": cube.get("icd11_chapters_covered", []),
        "diseases": compact_diseases,
        "syndromes": cube.get("syndromes", {}),
        "explorer_concepts": cube.get("explorer_concepts"),
    }


def export_sharded_cube_v3(cube: dict[str, Any], full_cube_bytes: int) -> dict[str, Any]:
    """
    Exports:
      - data/shards/engine_core_v3.json (compact inference core, minified)
      - data/shards/ch<XX>.json (per-chapter full clinical prose shards, minified)
      - data/shards/manifest_v3.json (chapter inventory + SHA-256 + lightweight library_index)
    """
    SHARDS_DIR.mkdir(parents=True, exist_ok=True)
    # Remove stale chapter shards if chapters changed
    for old_f in SHARDS_DIR.glob("ch*.json"):
        old_f.unlink()

    engine_core = build_engine_core_v3(cube)
    engine_core_str = json.dumps(engine_core, separators=(",", ":"), ensure_ascii=False)
    engine_core_bytes = len(engine_core_str.encode("utf-8"))
    engine_core_sha = hashlib.sha256(engine_core_str.encode("utf-8")).hexdigest()[:16]
    (SHARDS_DIR / "engine_core_v3.json").write_text(engine_core_str, encoding="utf-8")

    diseases = cube.get("diseases", {})
    all_guidelines = cube.get("guidelines_registry", {}).get("guidelines", {})
    all_citations = cube.get("citations_registry", {}).get("citations", {})

    by_chapter: dict[str, list[str]] = {}
    chapter_names: dict[str, str] = {}
    disease_to_chapter: dict[str, str] = {}
    library_index: list[dict[str, Any]] = []

    for did in sorted(diseases.keys()):
        d = diseases[did]
        icd = d["taxonomy"]["icd11"]
        ch = icd["chapter_code"]
        by_chapter.setdefault(ch, []).append(did)
        chapter_names[ch] = icd["chapter_name_es"]
        disease_to_chapter[did] = ch
        mat = audit_disease_maturity_v2(d, all_guidelines, None, True, all_citations)
        g_seen: list[str] = []
        def _add_gid(gid: str | None) -> None:
            if gid and gid not in g_seen and gid in all_guidelines:
                g_seen.append(gid)
        for p in d.get("provenance", []):
            if p.get("type") == "GUIDELINE":
                _add_gid(p.get("id"))
        for t in d.get("hypothesis_validation_tests", []):
            for gid in t.get("guideline_refs", []):
                _add_gid(gid)
        for sc in d.get("treatment_schemes", []):
            for ln in sc.get("lines", []):
                for gr in ln.get("guideline_recommendations", []):
                    _add_gid(gr.get("guideline_id"))
        for gr in d.get("drug_disease_guardrails", []):
            _add_gid(gr.get("guideline_ref"))
        g_badges = [
            f"{all_guidelines[gid]['organization']} {all_guidelines[gid]['year']}"
            for gid in g_seen[:2]
        ]
        library_index.append({
            "id": d["id"],
            "name_es": d["name_es"],
            "name_en": d["name_en"],
            "icd11_code": icd["code"],
            "chapter_code": ch,
            "chapter_name_es": icd["chapter_name_es"],
            "declared_maturity_tier": d["declared_maturity_tier"],
            "diagnostic_paradigm": d["diagnostic_paradigm"],
            "etiology_category": d["taxonomy"]["etiology_category"],
            "temporal_pattern": d["taxonomy"]["temporal_pattern"],
            "specialties": d["taxonomy"].get("specialties", []),
            "synonyms_es": d["taxonomy"].get("synonyms_es", []),
            "care_settings": d.get("clinical_overview", {}).get("contextos_atencion", []),
            "summary_es": d.get("clinical_overview", {}).get("resumen_clinico", "")[:220],
            "vector_maturity": mat["vector_maturity"],
            "signs_count": len(d.get("signs_and_symptoms", [])),
            "tests_count": len(d.get("hypothesis_validation_tests", [])),
            "guideline_badges": g_badges,
        })

    chapters_meta: dict[str, Any] = {}
    for ch in sorted(by_chapter.keys()):
        dids = by_chapter[ch]
        ch_diseases = {did: diseases[did] for did in dids}
        # Collect only guidelines/citations referenced in this chapter
        ref_gids: set[str] = set()
        ref_cids: set[str] = set()
        for d in ch_diseases.values():
            for p in d.get("provenance", []):
                if p.get("type") == "GUIDELINE" and p.get("id") in all_guidelines:
                    ref_gids.add(p["id"])
            for f in d.get("signs_and_symptoms", []):
                if f.get("source_ref") in all_citations:
                    ref_cids.add(f["source_ref"])
            for t in d.get("hypothesis_validation_tests", []):
                if t.get("source_ref") in all_citations:
                    ref_cids.add(t["source_ref"])
                for gid in t.get("guideline_refs", []):
                    if gid in all_guidelines:
                        ref_gids.add(gid)
            for sc in d.get("treatment_schemes", []):
                for ln in sc.get("lines", []):
                    for gr in ln.get("guideline_recommendations", []):
                        if gr.get("guideline_id") in all_guidelines:
                            ref_gids.add(gr["guideline_id"])
            for gr in d.get("drug_disease_guardrails", []):
                if gr.get("guideline_ref") in all_guidelines:
                    ref_gids.add(gr["guideline_ref"])

        shard_payload = {
            "shard_version": "3.0.0",
            "cube_version": cube["cube_version"],
            "chapter_code": ch,
            "chapter_name_es": chapter_names[ch],
            "disease_count": len(dids),
            "disease_ids": dids,
            "diseases": ch_diseases,
            "guidelines_subset": {k: all_guidelines[k] for k in sorted(ref_gids)},
            "citations_subset": {k: all_citations[k] for k in sorted(ref_cids)},
        }
        shard_str = json.dumps(shard_payload, separators=(",", ":"), ensure_ascii=False)
        shard_bytes = len(shard_str.encode("utf-8"))
        shard_sha = hashlib.sha256(shard_str.encode("utf-8")).hexdigest()[:16]
        fname = f"ch{ch}.json"
        (SHARDS_DIR / fname).write_text(shard_str, encoding="utf-8")
        chapters_meta[ch] = {
            "chapter_code": ch,
            "chapter_name_es": chapter_names[ch],
            "file": fname,
            "sha256": shard_sha,
            "bytes": shard_bytes,
            "disease_count": len(dids),
            "disease_ids": dids,
        }

    nosology_coverage = None
    specialty_catalog_compact: list[dict[str, Any]] = []
    disease_to_specialty: dict[str, str] = {}
    disease_to_priority: dict[str, str] = {}
    noso_path = DATA_DIR / "catalog" / "nosology_master_index_v3.json"
    if noso_path.exists():
        import audit_nosology_coverage as anc
        noso_idx = json.loads(noso_path.read_text(encoding="utf-8"))
        noso_ents = noso_idx.get("entities", [])
        live_set = set(diseases.keys())
        p0_ents = [e for e in noso_ents if e.get("priority_tier") == "P0_CRITICAL_ER"]
        p1_ents = [e for e in noso_ents if e.get("priority_tier") == "P1_CORE_HOSPITAL_APS"]
        p0_live = sum(1 for e in p0_ents if e.get("id") in live_set)
        p1_live = sum(1 for e in p1_ents if e.get("id") in live_set)
        p0_p1_total = len(p0_ents) + len(p1_ents)
        p0_p1_live = p0_live + p1_live
        l4_live = sum(1 for e in noso_ents if e.get("id") in live_set)
        full_sc = anc.build_specialty_catalog(noso_idx, live_set)
        (DATA_DIR / "catalog" / "specialty_catalog_v1.json").write_text(
            json.dumps(full_sc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
        disease_to_specialty = full_sc["disease_to_specialty"]
        disease_to_priority = full_sc["disease_to_priority"]
        for s in full_sc["specialties"]:
            specialty_catalog_compact.append(
                {
                    "specialty_id": s["specialty_id"],
                    "order": s["order"],
                    "name_es": s["name_es"],
                    "short_es": s["short_es"],
                    "focus_es": s["focus_es"],
                    "icd11_chapters": s["icd11_chapters"],
                    "total_entities": s["total_entities"],
                    "l4_verified": s["l4_verified"],
                    "total_coverage_pct": s["total_coverage_pct"],
                    "p0_total": s["p0_total"],
                    "p0_verified": s["p0_verified"],
                    "p1_total": s["p1_total"],
                    "p1_verified": s["p1_verified"],
                    "p0_p1_total": s["p0_p1_total"],
                    "p0_p1_verified": s["p0_p1_verified"],
                    "p0_p1_coverage_pct": s["p0_p1_coverage_pct"],
                    "l4_disease_ids": s["l4_disease_ids"],
                    "next_p0_targets": s["planned_p0_entities"][:10],
                    "next_p1_targets": s["planned_p1_entities"][:10],
                }
            )
        nosology_coverage = {
            "total_target_entities": len(noso_ents),
            "l4_verified_count": l4_live,
            "coverage_pct": round(100.0 * l4_live / max(1, len(noso_ents)), 2),
            "p0_total": len(p0_ents),
            "p0_verified": p0_live,
            "p0_coverage_pct": round(100.0 * p0_live / max(1, len(p0_ents)), 2),
            "p1_total": len(p1_ents),
            "p1_verified": p1_live,
            "p1_coverage_pct": round(100.0 * p1_live / max(1, len(p1_ents)), 2),
            "p0_p1_total": p0_p1_total,
            "p0_p1_verified": p0_p1_live,
            "p0_p1_coverage_pct": round(100.0 * p0_p1_live / max(1, p0_p1_total), 2),
            "icd11_chapters_mapped": len({e.get("icd11_chapter") for e in noso_ents}),
            "specialty_tracks_mapped": len({e.get("specialty_track") for e in noso_ents}),
            "active_specialties_count": full_sc["active_specialties_count"],
        }

    manifest = {
        "manifest_version": "3.0.0",
        "cube_version": cube["cube_version"],
        "last_reviewed_at": cube["last_reviewed_at"],
        "total_diseases": len(diseases),
        "engine_core_file": "engine_core_v3.json",
        "engine_core_sha256": engine_core_sha,
        "engine_core_bytes": engine_core_bytes,
        "full_cube_bytes": full_cube_bytes,
        "compression_ratio": round(engine_core_bytes / max(1, full_cube_bytes), 4),
        "nosology_coverage": nosology_coverage,
        "specialty_catalog": specialty_catalog_compact,
        "disease_to_specialty": disease_to_specialty,
        "disease_to_priority": disease_to_priority,
        "chapters": chapters_meta,
        "disease_to_chapter": disease_to_chapter,
        "library_index": library_index,
    }
    manifest_str = json.dumps(manifest, separators=(",", ":"), ensure_ascii=False)
    (SHARDS_DIR / "manifest_v3.json").write_text(manifest_str, encoding="utf-8")
    return manifest


def main() -> int:
    t0 = time.perf_counter()
    print("=" * 80)
    print(f"PASCAL-Dx v{ENGINE_VERSION} — H-CCLR + 4-Action CLU + Credal ENBS + Differential Panel")
    print("=" * 80)

    pascal_rx_kb = load_pascal_rx_kb_if_available()
    if pascal_rx_kb:
        print(f"Loaded sibling PASCAL-Rx KB: {SIBLING_PASCAL_RX_KB_PATH} ({len(pascal_rx_kb['drugs'])} drugs)")

    cube = build_cube_seed_v2()
    cube_str = json.dumps(cube, indent=2, ensure_ascii=False) + "\n"
    full_cube_bytes = len(cube_str.encode("utf-8"))
    CUBE_SEED_V2_PATH.write_text(cube_str, encoding="utf-8")
    CORE_BUNDLED_CUBE_V2_PATH.parent.mkdir(parents=True, exist_ok=True)
    CORE_BUNDLED_CUBE_V2_PATH.write_text(cube_str, encoding="utf-8")
    CORE_RX_CONTRACT_PATH.write_text(
        json.dumps(cube["rx_contract"], separators=(",", ":"), ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    if SEMIOLOGY_DICT_PATH.exists():
        sem_dict = json.loads(SEMIOLOGY_DICT_PATH.read_text(encoding="utf-8"))
        CORE_SEMIOLOGY_DICT_PATH.write_text(
            json.dumps(sem_dict, separators=(",", ":"), ensure_ascii=False),
            encoding="utf-8",
        )
    print(f"Wrote consolidated v2 cube: {CUBE_SEED_V2_PATH} (+ synced {CORE_BUNDLED_CUBE_V2_PATH}, {CORE_RX_CONTRACT_PATH} & {CORE_SEMIOLOGY_DICT_PATH})")

    manifest_v3 = export_sharded_cube_v3(cube, full_cube_bytes)
    print(
        f"Exported Sharded Cube v3: engine_core_v3.json={manifest_v3['engine_core_bytes']/1024:.1f} KB "
        f"({manifest_v3['compression_ratio']*100:.1f}% of full {full_cube_bytes/1024:.1f} KB) "
        f"+ {len(manifest_v3['chapters'])} ICD-11 chapter shards -> {SHARDS_DIR}"
    )

    passed, total = run_30_axioms_v2(cube, pascal_rx_kb)

    gv = generate_golden_vectors_v2(cube, pascal_rx_kb)
    gv_str = json.dumps(gv, separators=(",", ":"), ensure_ascii=False) + "\n"
    GOLDEN_V2_PATH.write_text(gv_str, encoding="utf-8")
    print(f"Wrote v2 golden vectors: {GOLDEN_V2_PATH} ({len(gv_str.encode('utf-8'))/1024:.1f} KB)")

    elapsed = time.perf_counter() - t0
    print("-" * 80)
    print(f"RESULT: {passed}/{total} AXIOMS PASSED in {elapsed:.3f}s")
    print("=" * 80)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
