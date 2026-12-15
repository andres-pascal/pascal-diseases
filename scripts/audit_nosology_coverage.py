#!/usr/bin/env python3
"""
PASCAL Clínico — Master Nosology Coverage Auditor
-------------------------------------------------
Compares live L4 diseases in data/diseases/*.json against the legal, open
WHO ICD-11 Master Nosology Index (data/catalog/nosology_master_index_v3.json),
refreshes status counts if requested, and prints a concise coverage report by
priority tier, specialty track, and ICD-11 chapter.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "data" / "catalog" / "nosology_master_index_v3.json"
DISEASES_DIR = ROOT / "data" / "diseases"


def compute_coverage(refresh_file: bool = False) -> dict:
    if not INDEX_PATH.exists():
        raise FileNotFoundError(f"Master Nosology Index not found: {INDEX_PATH}")
    idx = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    live_ids = {p.stem for p in DISEASES_DIR.glob("*.json")}
    index_ids = {e["id"] for e in idx["entities"]}
    unregistered_live = sorted(live_ids - index_ids)

    by_priority: dict[str, dict[str, int]] = {}
    by_specialty: dict[str, dict[str, int]] = {}
    by_chapter: dict[str, dict[str, int]] = {}
    l4_count = 0

    for e in idx["entities"]:
        is_live = e["id"] in live_ids
        if refresh_file:
            e["status"] = "L4_VERIFIED" if is_live else "PLANNED_L4"
        if is_live:
            l4_count += 1
        pt = e["priority_tier"]
        sp = e["specialty_track"]
        ch = e["icd11_chapter"]
        for bucket, key in ((by_priority, pt), (by_specialty, sp), (by_chapter, ch)):
            bucket.setdefault(key, {"total": 0, "l4_verified": 0})
            bucket[key]["total"] += 1
            if is_live:
                bucket[key]["l4_verified"] += 1

    total = len(idx["entities"])
    p0 = by_priority.get("P0_CRITICAL_ER", {"total": 0, "l4_verified": 0})
    p0_pct = round(100.0 * p0["l4_verified"] / max(1, p0["total"]), 2)
    summary = {
        "total_target_entities": total,
        "l4_verified_count": l4_count,
        "coverage_pct": round(100.0 * l4_count / max(1, total), 2),
        "p0_total": p0["total"],
        "p0_verified": p0["l4_verified"],
        "p0_coverage_pct": p0_pct,
        "icd11_chapters_mapped": len(by_chapter),
        "specialty_tracks_mapped": len(by_specialty),
        "unregistered_live_ids": unregistered_live,
        "by_priority": by_priority,
        "by_specialty": dict(sorted(by_specialty.items())),
        "by_chapter": dict(sorted(by_chapter.items())),
    }

    if refresh_file:
        idx["summary"] = summary
        INDEX_PATH.write_text(
            json.dumps(idx, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit PASCAL Clinical Nosology Coverage")
    parser.add_argument("--refresh", action="store_true", help="Refresh status & summary in nosology_master_index_v3.json")
    parser.add_argument("--json", action="store_true", help="Emit JSON summary only")
    args = parser.parse_args()

    summary = compute_coverage(refresh_file=args.refresh)
    if args.json:
        print(json.dumps(summary, indent=2, ensure_ascii=False))
        return 0 if not summary["unregistered_live_ids"] else 1

    print("=" * 72)
    print(f"PASCAL Clínico — Master Nosology Coverage ({summary['l4_verified_count']} / {summary['total_target_entities']} = {summary['coverage_pct']}%)")
    print(f"  P0 Críticas/Urgencias: {summary['p0_verified']} / {summary['p0_total']} ({summary['p0_coverage_pct']}%)")
    print(f"  Capítulos CIE-11: {summary['icd11_chapters_mapped']}/26 · Especialidades: {summary['specialty_tracks_mapped']}")
    print("=" * 72)
    print("Por prioridad:")
    for pt, v in summary["by_priority"].items():
        pct = 100.0 * v["l4_verified"] / max(1, v["total"])
        print(f"  - {pt:<22}: {v['l4_verified']:>3} / {v['total']:>4} ({pct:5.1f}%)")
    print("Top especialidades con L4:")
    for sp, v in sorted(summary["by_specialty"].items(), key=lambda kv: (-kv[1]["l4_verified"], kv[0])):
        if v["l4_verified"] > 0:
            pct = 100.0 * v["l4_verified"] / max(1, v["total"])
            print(f"  - {sp:<22}: {v['l4_verified']:>3} / {v['total']:>3} ({pct:5.1f}%)")
    if summary["unregistered_live_ids"]:
        print(f"ERROR: Live diseases missing from Master Nosology Index: {summary['unregistered_live_ids']}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
