#!/usr/bin/env python3
"""
PASCAL-Dx v6.2 — Standalone Worker Shard Validator (V1-V16 + Maturity + Vignettes)

Run by every parallel specialty worker BEFORE finishing:
  python scripts/validate_shard.py <path/to/shard.json> --harvest <path/to/harvest.json>

Validates:
  1. Strict JSON structure: {guidelines, citations, diseases, vignettes}
  2. Zero hallucinated DOIs/PMIDs: every new guideline/citation DOI or PMID MUST exist in
     the live-harvested dossier (--harvest) or already in data/guidelines / data/evidence!
  3. All V1-V16 rules (validate_disease_entry_v2) including Se/Sp->LR closure, SSLR marginals,
     DAG acyclicity, zero Grade A/B on expert_calibrated, valid Rx routes, zero lookbehinds,
     fn_catastrophic_k in [10,100], canonical temporal_pattern/labs/stat_actions/eligibility/tags.
  4. Vectorial Maturity (audit_disease_maturity_v2): tier matches declared_maturity_tier!
  5. Every disease has >= 3 vignettes (including >= 1 concomitant_bridge) AND every vignette passes!
  6. Auto-seals V10 clinical_payload_sha256 in-place when --fix-sha is passed.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "scripts"))

import verify_cube_v2 as vc

GUIDELINES_PATH = REPO_ROOT / "data" / "guidelines" / "guidelines_registry_v1.json"
CITATIONS_PATH = REPO_ROOT / "data" / "evidence" / "citations_registry_v1.json"


def _norm_doi(raw: str | None) -> str | None:
    if not raw:
        return None
    s = str(raw).strip().lower()
    for pref in ("https://doi.org/", "http://doi.org/", "https://dx.doi.org/", "doi:"):
        if s.startswith(pref):
            s = s[len(pref) :]
    return s.rstrip(".") if s.startswith("10.") else None


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate a specialty worker shard (V1-V16 + maturity + vignettes)")
    parser.add_argument("shard", type=str, help="Path to worker shard JSON")
    parser.add_argument("--harvest", type=str, default=None, help="Path to live harvest dossier JSON for zero-hallucination DOI/PMID check")
    parser.add_argument("--fix-sha", action="store_true", help="Auto-seal V10 clinical_payload_sha256 & write shard back")
    args = parser.parse_args()

    shard_path = Path(args.shard)
    payload = json.loads(shard_path.read_text(encoding="utf-8"))

    base_g = json.loads(GUIDELINES_PATH.read_text(encoding="utf-8"))["guidelines"]
    base_c = json.loads(CITATIONS_PATH.read_text(encoding="utf-8"))["citations"]
    pascal_rx_kb = vc.load_pascal_rx_kb_if_available()

    # Collect allowed verified DOIs & PMIDs from harvest + existing registries
    allowed_dois: set[str] = set()
    allowed_pmids: set[str] = set()
    for reg in (base_g, base_c):
        for ent in reg.values():
            if (d := _norm_doi(ent.get("doi") or ent.get("url_or_doi"))):
                allowed_dois.add(d)
            if ent.get("pmid"):
                allowed_pmids.add(str(ent["pmid"]).strip())

    if args.harvest:
        hdata = json.loads(Path(args.harvest).read_text(encoding="utf-8"))
        for ent in hdata.get("entities", []):
            for ref in ent.get("verified_references", []):
                if (d := _norm_doi(ref.get("doi"))):
                    allowed_dois.add(d)
                if ref.get("pmid"):
                    allowed_pmids.add(str(ref["pmid"]).strip())

    errors: list[str] = []
    new_g = payload.get("guidelines") or {}
    new_c = payload.get("citations") or {}
    diseases = payload.get("diseases") or []
    vignettes = payload.get("vignettes") or []

    # 1. Check zero hallucinated DOIs/PMIDs on new guidelines & citations
    if args.harvest:
        for gid, gent in new_g.items():
            if gid in base_g:
                continue
            d = _norm_doi(gent.get("doi") or gent.get("url_or_doi"))
            p = str(gent.get("pmid") or "").strip() or None
            if not d and not p:
                errors.append(f"guideline.{gid}: V13 missing both doi and pmid")
            elif d and d not in allowed_dois and (not p or p not in allowed_pmids):
                errors.append(f"guideline.{gid}: V13 unverified doi '{d}' not in live harvest dossier!")
            elif p and p not in allowed_pmids and (not d or d not in allowed_dois):
                errors.append(f"guideline.{gid}: V13 unverified pmid '{p}' not in live harvest dossier!")
        for cid, cent in new_c.items():
            if cid in base_c:
                continue
            d = _norm_doi(cent.get("doi"))
            p = str(cent.get("pmid") or "").strip() or None
            if not d and not p:
                errors.append(f"citation.{cid}: V13 missing both doi and pmid")
            elif d and d not in allowed_dois:
                errors.append(f"citation.{cid}: V13 unverified doi '{d}' not in live harvest dossier!")
            elif p and p not in allowed_pmids:
                errors.append(f"citation.{cid}: V13 unverified pmid '{p}' not in live harvest dossier!")

    gmap = {**base_g, **new_g}
    cmap = {**base_c, **new_c}

    # Normalize & optionally seal SHA-256
    d_by_id: dict[str, dict[str, Any]] = {}
    for d in diseases:
        did = d.get("id", "<missing>")
        d_by_id[did] = d
        if args.fix_sha:
            eg = d.setdefault("editorial_governance", {})
            eg.setdefault("status", "verified_l4")
            eg["last_verified_at"] = str(date.today())
            eg.setdefault("next_review_due", "2028-12-16")
            eg["clinical_payload_sha256"] = vc.compute_clinical_payload_sha256(d)
        v_errs = vc.validate_disease_entry_v2(d, gmap, pascal_rx_kb, cmap)
        errors.extend(v_errs)
        mat = vc.audit_disease_maturity_v2(d, gmap, pascal_rx_kb, True, cmap)
        if not mat["tier_matches_declared"]:
            errors.append(
                f"{did}: maturity mismatch declared={mat['declared_tier']} vs computed={mat['computed_tier']} ({mat['vector_maturity']}, val_errs={mat['validation_error_count']}, rx_linked={mat['rx_linked_drug_count']}, rx_t2={mat['rx_tier2_covered_drug_count']})"
            )

    # Validate vignettes
    v_by_did: dict[str, list[dict[str, Any]]] = {}
    rx_catalog = vc.PASCAL_RX_DRUG_CATALOG
    mini_cube = {
        "cube_version": vc.CUBE_VERSION,
        "rx_contract": {"snapshot": vc.RX_CONTRACT_SNAPSHOT, "atc_class_matrix": vc.ATC_CLASS_SAFETY_MATRIX},
        "diseases": d_by_id,
    }
    for v in vignettes:
        vid = v.get("vignette_id", "<missing>")
        did = v.get("disease_id")
        if did not in d_by_id:
            errors.append(f"vignette.{vid}: unknown disease_id '{did}' in shard")
            continue
        v_by_did.setdefault(did, []).append(v)
        d = d_by_id[did]
        try:
            if v["kind"] == "hypothesis":
                res = vc.evaluate_hypothesis_v2(
                    d, v["setting"], v.get("test_results") or {}, v.get("finding_results") or {},
                    v.get("patient_modifiers"), v.get("criteria_answers"),
                    age_years=v.get("patient_age"), cube_version=vc.CUBE_VERSION,
                )
                if v.get("expected_decision") and res["decision"] != v["expected_decision"]:
                    errors.append(f"vignette.{vid}: expected decision {v['expected_decision']}, got {res['decision']} (p_mid={res['posterior_mid']:.3f}, reason={res['reason_code']})")
                if v.get("expected_decision_not") and res["decision"] == v["expected_decision_not"]:
                    errors.append(f"vignette.{vid}: unexpected decision {res['decision']}")
            elif v["kind"] == "concomitant_bridge":
                base_orders = []
                for bid in v.get("baseline_drug_ids") or []:
                    if bid not in rx_catalog:
                        errors.append(f"vignette.{vid}: unknown PASCAL-Rx baseline drug_id '{bid}'")
                        continue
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
                pkg = vc.compile_treatment_line_for_pascal_rx_py(
                    d, v["scenario_id"], v["line_id"],
                    baseline_orders=base_orders, cube_version=vc.CUBE_VERSION, cube=mini_cube,
                )
                fired = {a["id"] for a in pkg["disease_drug_alerts"]}
                for exp in v.get("expected_alert_ids") or []:
                    if exp not in fired:
                        errors.append(f"vignette.{vid}: expected alert '{exp}' not in {sorted(fired)}")
        except Exception as exc:
            errors.append(f"vignette.{vid}: runtime error: {exc}")

    for did in sorted(d_by_id.keys()):
        vs = v_by_did.get(did, [])
        if len(vs) < 3:
            errors.append(f"{did}: needs >= 3 vignettes, got {len(vs)}")
        if not any(x.get("kind") == "concomitant_bridge" for x in vs):
            errors.append(f"{did}: missing at least 1 concomitant_bridge vignette")

    if args.fix_sha:
        shard_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if errors:
        print(f"FAIL ({len(errors)} errors) in {shard_path.name}:")
        for e in errors[:50]:
            print("  -", e)
        return 1

    print(f"PASS: {shard_path.name} — {len(diseases)} diseases, {len(new_g)} guidelines, {len(new_c)} citations, {len(vignettes)} vignettes (0 V1-V16 errors!)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
