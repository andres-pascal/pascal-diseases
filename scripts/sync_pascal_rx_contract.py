#!/usr/bin/env python3
"""
PASCAL-Dx <-> PASCAL-Rx Contract Synchronizer (v2.1.0)
Reads the sibling PASCAL-Rx KB (D:\\pascaldrugsapproach\\data\\kb_seed_v2.json)
and emits a deterministic, SHA-256 sealed contract snapshot at:
  data/rx_contract/pascal_rx_snapshot_v21.json

Eliminates manual drug catalog drift between PASCAL-Dx and Concomitant Pascal.
Run with --check in CI to verify zero drift when the sibling KB is present.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
SIBLING_KB_PATH = Path(r"D:\pascaldrugsapproach\data\kb_seed_v2.json")
SNAPSHOT_PATH = REPO_ROOT / "data" / "rx_contract" / "pascal_rx_snapshot_v21.json"


def _pick_default_route(routes: list[str]) -> str:
    if "oral" in routes:
        return "oral"
    if "iv" in routes:
        return "iv"
    return routes[0] if routes else "oral"


def build_snapshot_from_kb(kb: dict[str, Any]) -> dict[str, Any]:
    drugs_out: dict[str, Any] = {}
    for did in sorted(kb.get("drugs", {}).keys()):
        d = kb["drugs"][did]
        routes = list(d.get("available_routes") or ["oral"])
        drugs_out[did] = {
            "name_es": str(d["name"]),
            "rxcui": str(d.get("rxcui") or ""),
            "atc": list(d.get("atc") or []),
            "tags": list(d.get("tags") or []),
            "available_routes": routes,
            "route": _pick_default_route(routes),
            "daily_dose_mg": float(d.get("reference_daily_dose_mg") or 0.0),
        }

    hard_guardrails_out: list[dict[str, Any]] = []
    for gr in kb.get("hard_guardrails", []):
        hard_guardrails_out.append({
            "id": str(gr["id"]),
            "severity": str(gr["severity"]),
            "required_tags": list(gr["required_tags"]),
            "message": str(gr["message"]),
        })
    hard_guardrails_out.sort(key=lambda x: x["id"])

    core_payload = {
        "contract_version": "2.1.0",
        "source_kb_version": str(kb.get("kb_version", "2.1.0-seed")),
        "source_last_reviewed_at": str(kb.get("last_reviewed_at", "")),
        "drug_count": len(drugs_out),
        "drugs": drugs_out,
        "hard_guardrails": hard_guardrails_out,
    }
    digest = hashlib.sha256(
        json.dumps(core_payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode("utf-8")
    ).hexdigest()[:16]
    return {**core_payload, "snapshot_sha256": digest}


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync PASCAL-Rx v2.1.0 contract snapshot.")
    parser.add_argument("--check", action="store_true", help="Exit non-zero if snapshot drifts from sibling KB.")
    parser.add_argument("--kb-path", type=Path, default=SIBLING_KB_PATH)
    args = parser.parse_args()

    if not args.kb_path.exists():
        if args.check and SNAPSHOT_PATH.exists():
            print(f"[SKIP] Sibling KB not found at {args.kb_path}; keeping sealed snapshot {SNAPSHOT_PATH}")
            return 0
        print(f"[ERROR] PASCAL-Rx KB not found at {args.kb_path}", file=sys.stderr)
        return 1

    kb = json.loads(args.kb_path.read_text(encoding="utf-8"))
    snapshot = build_snapshot_from_kb(kb)
    rendered = json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n"

    if args.check:
        if not SNAPSHOT_PATH.exists():
            print(f"[FAIL] Snapshot missing: {SNAPSHOT_PATH}", file=sys.stderr)
            return 1
        current = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
        if current.get("snapshot_sha256") != snapshot["snapshot_sha256"]:
            print(
                f"[FAIL] PASCAL-Rx contract drift detected! snapshot={current.get('snapshot_sha256')} "
                f"vs live KB={snapshot['snapshot_sha256']}. Run `python scripts/sync_pascal_rx_contract.py`.",
                file=sys.stderr,
            )
            return 1
        print(f"[PASS] PASCAL-Rx contract in sync ({snapshot['drug_count']} drugs, sha256={snapshot['snapshot_sha256']})")
        return 0

    SNAPSHOT_PATH.parent.mkdir(parents=True, exist_ok=True)
    SNAPSHOT_PATH.write_text(rendered, encoding="utf-8")
    print(f"[OK] Wrote {SNAPSHOT_PATH} ({snapshot['drug_count']} drugs, sha256={snapshot['snapshot_sha256']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
