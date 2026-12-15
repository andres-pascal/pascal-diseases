#!/usr/bin/env python3
"""
PASCAL Clínico — Master Nosology & Specialty Catalog Auditor
------------------------------------------------------------
Compares live L4 diseases in data/diseases/*.json against the legal, open
WHO ICD-11 Master Nosology Index (data/catalog/nosology_master_index_v3.json),
generates the structured 16-specialty clinical catalog (data/catalog/specialty_catalog_v1.json),
refreshes status counts if requested, and prints a concise coverage report by
priority tier (P0 Urgent + P1 Hospital/APS), specialty track, and ICD-11 chapter.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "data" / "catalog" / "nosology_master_index_v3.json"
SPECIALTY_CATALOG_PATH = ROOT / "data" / "catalog" / "specialty_catalog_v1.json"
DISEASES_DIR = ROOT / "data" / "diseases"

SPECIALTY_METADATA: dict[str, dict[str, str | int]] = {
    "cardiologia": {
        "order": 1,
        "name_es": "Cardiología",
        "short_es": "Cardio",
        "focus_es": "SCA, IC-FEr/FEp, arritmias, aorta, valvulopatías, HTA y vascular",
    },
    "neumonologia": {
        "order": 2,
        "name_es": "Neumonología",
        "short_es": "Neumo",
        "focus_es": "NAC, EPOC, asma aguda/crónica, TEP, derrame/empiema y SDRA",
    },
    "gastro_cirugia": {
        "order": 3,
        "name_es": "Gastroenterología y Cirugía",
        "short_es": "Gastro/Cir",
        "focus_es": "Abdomen agudo, HDA/HDB, cirrosis, pancreatitis, ERGE y vía biliar",
    },
    "endocrinologia": {
        "order": 4,
        "name_es": "Endocrinología y Metabolismo",
        "short_es": "Endocrino",
        "focus_es": "DM2/DM1, CAD/EHH, hipoglucemia, tiroides, suprarrenal y electrolitos",
    },
    "infectologia": {
        "order": 5,
        "name_es": "Infectología",
        "short_es": "Infecto",
        "focus_es": "Sepsis, meningitis, endocarditis, TB, VIH, C. difficile y tropicales",
    },
    "neurologia": {
        "order": 6,
        "name_es": "Neurología",
        "short_es": "Neuro",
        "focus_es": "ACV isquémico, HIC/HSA, estatus, epilepsia, migraña y neuromuscular",
    },
    "gineco_obstetricia": {
        "order": 7,
        "name_es": "Gineco-Obstetricia",
        "short_es": "Gineco-Obs",
        "focus_es": "Preeclampsia/HELLP, HPP, ectópico, DMG, EPI y urgencias ginecológicas",
    },
    "nefro_urologia": {
        "order": 8,
        "name_es": "Nefrología y Urología",
        "short_es": "Nefro/Uro",
        "focus_es": "LRA, ERC, nefrolitiasis, pielonefritis, rabdomiólisis y torsión",
    },
    "hemato_oncologia": {
        "order": 9,
        "name_es": "Hemato-Oncología",
        "short_es": "Hemato-Onco",
        "focus_es": "Neutropenia febril, CID, PTT/SHU, anemias, trombocitopenia y mieloma",
    },
    "psiquiatria": {
        "order": 10,
        "name_es": "Psiquiatría",
        "short_es": "Psiquiatría",
        "focus_es": "TDM, bipolar, delirium, abstinencia alcohólica, TAG y psicosis aguda",
    },
    "reuma_inmuno": {
        "order": 11,
        "name_es": "Reumatología e Inmunología",
        "short_es": "Reuma/Inmuno",
        "focus_es": "Anafilaxia, artritis séptica, arteritis temporal, gota, AR y LES",
    },
    "toxicologia_trauma": {
        "order": 12,
        "name_es": "Toxicología y Trauma",
        "short_es": "Tox/Trauma",
        "focus_es": "Paracetamol, opioides, organofosforados, CO, sobredosis y trauma",
    },
    "pediatria": {
        "order": 13,
        "name_es": "Pediatría y Neonatología",
        "short_es": "Pediatría",
        "focus_es": "Bronquiolitis VSR, crup, Kawasaki, OMA, invaginación y sepsis neonatal",
    },
    "oftalmo_orl": {
        "order": 14,
        "name_es": "Oftalmología y ORL",
        "short_es": "Oftalmo/ORL",
        "focus_es": "Glaucoma agudo, OACR, celulitis orbitaria, desprendimiento y ORL",
    },
    "dermatologia": {
        "order": 15,
        "name_es": "Dermatología",
        "short_es": "Dermato",
        "focus_es": "SSJ/NET, DRESS, dermatitis atópica, psoriasis y urticaria/angioedema",
    },
    "medicina_interna_gral": {
        "order": 16,
        "name_es": "Medicina Interna y Geriatría",
        "short_es": "Med. Interna",
        "focus_es": "Fragilidad y caídas, FOD, polifarmacia y cuidados paliativos",
    },
}


def build_specialty_catalog(idx: dict, live_ids: set[str]) -> dict:
    """Build structured 16-specialty clinical catalog combining P0 Urgent + P1 Hospital/APS."""
    entities = idx.get("entities", [])
    buckets: dict[str, dict] = {}
    disease_to_specialty: dict[str, str] = {}
    disease_to_priority: dict[str, str] = {}

    for e in entities:
        did = e["id"]
        sp = e["specialty_track"]
        pr = e["priority_tier"]
        ch = e["icd11_chapter"]
        is_live = did in live_ids
        if is_live:
            disease_to_specialty[did] = sp
            disease_to_priority[did] = pr

        meta = SPECIALTY_METADATA.get(
            sp,
            {"order": 99, "name_es": sp.replace("_", " ").title(), "short_es": sp, "focus_es": ""},
        )
        b = buckets.setdefault(
            sp,
            {
                "specialty_id": sp,
                "order": int(meta["order"]),
                "name_es": str(meta["name_es"]),
                "short_es": str(meta["short_es"]),
                "focus_es": str(meta["focus_es"]),
                "chapters": set(),
                "total_entities": 0,
                "l4_verified": 0,
                "p0_total": 0,
                "p0_verified": 0,
                "p1_total": 0,
                "p1_verified": 0,
                "l4_disease_ids": [],
                "planned_p0_entities": [],
                "planned_p1_entities": [],
            },
        )
        b["chapters"].add(ch)
        b["total_entities"] += 1
        if is_live:
            b["l4_verified"] += 1
            b["l4_disease_ids"].append(did)
        if pr == "P0_CRITICAL_ER":
            b["p0_total"] += 1
            if is_live:
                b["p0_verified"] += 1
            else:
                b["planned_p0_entities"].append({"id": did, "name_es": e["name_es"], "icd11_chapter": ch})
        elif pr == "P1_CORE_HOSPITAL_APS":
            b["p1_total"] += 1
            if is_live:
                b["p1_verified"] += 1
            else:
                b["planned_p1_entities"].append({"id": did, "name_es": e["name_es"], "icd11_chapter": ch})

    specialties_list = []
    for b in sorted(buckets.values(), key=lambda x: (x["order"], x["specialty_id"])):
        p0_p1_total = b["p0_total"] + b["p1_total"]
        p0_p1_verified = b["p0_verified"] + b["p1_verified"]
        specialties_list.append(
            {
                "specialty_id": b["specialty_id"],
                "order": b["order"],
                "name_es": b["name_es"],
                "short_es": b["short_es"],
                "focus_es": b["focus_es"],
                "icd11_chapters": sorted(b["chapters"]),
                "total_entities": b["total_entities"],
                "l4_verified": b["l4_verified"],
                "total_coverage_pct": round(100.0 * b["l4_verified"] / max(1, b["total_entities"]), 1),
                "p0_total": b["p0_total"],
                "p0_verified": b["p0_verified"],
                "p1_total": b["p1_total"],
                "p1_verified": b["p1_verified"],
                "p0_p1_total": p0_p1_total,
                "p0_p1_verified": p0_p1_verified,
                "p0_p1_coverage_pct": round(100.0 * p0_p1_verified / max(1, p0_p1_total), 1),
                "l4_disease_ids": sorted(b["l4_disease_ids"]),
                "planned_p0_entities": b["planned_p0_entities"],
                "planned_p1_entities": b["planned_p1_entities"],
            }
        )

    active_specialties = sum(1 for s in specialties_list if s["l4_verified"] > 0)
    return {
        "catalog_version": "1.0.0",
        "last_updated": idx.get("last_updated", "2026-12-15"),
        "description_es": (
            "Catálogo clínico estructurado por 16 especialidades médicas combinando Opción A "
            "(P0 Críticas/Urgencias) y Opción B (P1 Medicina Interna/Hospital/APS) sobre CIE-11 OMS."
        ),
        "total_specialties": len(specialties_list),
        "active_specialties_count": active_specialties,
        "specialties": specialties_list,
        "disease_to_specialty": dict(sorted(disease_to_specialty.items())),
        "disease_to_priority": dict(sorted(disease_to_priority.items())),
    }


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
    p1 = by_priority.get("P1_CORE_HOSPITAL_APS", {"total": 0, "l4_verified": 0})
    p0_p1_total = p0["total"] + p1["total"]
    p0_p1_verified = p0["l4_verified"] + p1["l4_verified"]
    p0_pct = round(100.0 * p0["l4_verified"] / max(1, p0["total"]), 2)
    p1_pct = round(100.0 * p1["l4_verified"] / max(1, p1["total"]), 2)
    p0_p1_pct = round(100.0 * p0_p1_verified / max(1, p0_p1_total), 2)
    active_specialties = sum(1 for v in by_specialty.values() if v["l4_verified"] > 0)

    summary = {
        "total_target_entities": total,
        "l4_verified_count": l4_count,
        "coverage_pct": round(100.0 * l4_count / max(1, total), 2),
        "p0_total": p0["total"],
        "p0_verified": p0["l4_verified"],
        "p0_coverage_pct": p0_pct,
        "p1_total": p1["total"],
        "p1_verified": p1["l4_verified"],
        "p1_coverage_pct": p1_pct,
        "p0_p1_total": p0_p1_total,
        "p0_p1_verified": p0_p1_verified,
        "p0_p1_coverage_pct": p0_p1_pct,
        "icd11_chapters_mapped": len(by_chapter),
        "specialty_tracks_mapped": len(by_specialty),
        "active_specialties_count": active_specialties,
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
        spec_catalog = build_specialty_catalog(idx, live_ids)
        SPECIALTY_CATALOG_PATH.write_text(
            json.dumps(spec_catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit PASCAL Clinical Nosology & Specialty Catalog Coverage")
    parser.add_argument("--refresh", action="store_true", help="Refresh status, summary & specialty_catalog_v1.json")
    parser.add_argument("--json", action="store_true", help="Emit JSON summary only")
    args = parser.parse_args()

    summary = compute_coverage(refresh_file=args.refresh)
    if args.json:
        print(json.dumps(summary, indent=2, ensure_ascii=False))
        return 0 if not summary["unregistered_live_ids"] else 1

    print("=" * 76)
    print(f"PASCAL Clínico — Master Nosology Coverage ({summary['l4_verified_count']} / {summary['total_target_entities']} = {summary['coverage_pct']}%)")
    print(f"  P0 Críticas/Urgencias : {summary['p0_verified']:>3} / {summary['p0_total']:<3} ({summary['p0_coverage_pct']}%)")
    print(f"  P1 Hospital/APS       : {summary['p1_verified']:>3} / {summary['p1_total']:<3} ({summary['p1_coverage_pct']}%)")
    print(f"  Núcleo A+B (P0 + P1)  : {summary['p0_p1_verified']:>3} / {summary['p0_p1_total']:<3} ({summary['p0_p1_coverage_pct']}%)")
    print(f"  Capítulos CIE-11: {summary['icd11_chapters_mapped']}/26 · Especialidades activas: {summary['active_specialties_count']}/{summary['specialty_tracks_mapped']}")
    print("=" * 76)
    print("Por prioridad:")
    for pt, v in summary["by_priority"].items():
        pct = 100.0 * v["l4_verified"] / max(1, v["total"])
        print(f"  - {pt:<22}: {v['l4_verified']:>3} / {v['total']:>4} ({pct:5.1f}%)")
    print("Especialidades (ordenadas por L4):")
    for sp, v in sorted(summary["by_specialty"].items(), key=lambda kv: (-kv[1]["l4_verified"], kv[0])):
        pct = 100.0 * v["l4_verified"] / max(1, v["total"])
        print(f"  - {sp:<22}: {v['l4_verified']:>3} / {v['total']:>3} ({pct:5.1f}%)")
    if summary["unregistered_live_ids"]:
        print(f"ERROR: Live diseases missing from Master Nosology Index: {summary['unregistered_live_ids']}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
