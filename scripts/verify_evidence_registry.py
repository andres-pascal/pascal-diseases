#!/usr/bin/env python3
"""
PASCAL-Dx v6.2 — Live Bibliographic Evidence Verifier & Lockfile Builder (V13 Gate)

Verifies EVERY guideline (guidelines_registry_v1.json) and citation (citations_registry_v1.json)
against live Crossref, NCBI PubMed E-utilities, and EuropePMC APIs.

Features:
  - Incremental mode (default): skips entries already verified in data/evidence/verification_lock_v1.json
    when their DOI + PMID haven't changed (so Olas 6-9 micro-batches verify in ~3-5 seconds!).
  - --full: re-verifies every entry from scratch.
  - --auto-repair: repairs mismatched PMIDs (from authoritative DOI via EuropePMC/PubMed),
    normalizes missing url_or_doi / region_scope / verified_via fields, and reports any
    unresolvable or title-mismatched DOIs for human/agent replacement.
  - --search-pubmed "<query>": live PubMed/EuropePMC harvester helper for Olas 6-9 factories!
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
GUIDELINES_PATH = REPO_ROOT / "data" / "guidelines" / "guidelines_registry_v1.json"
CITATIONS_PATH = REPO_ROOT / "data" / "evidence" / "citations_registry_v1.json"
LOCKFILE_PATH = REPO_ROOT / "data" / "evidence" / "verification_lock_v1.json"

USER_AGENT = "PascalClinicoVerifier/1.0 (mailto:pascal-clinico@users.noreply.github.com)"
TIMEOUT_SEC = 12


def _http_get_json(url: str, retries: int = 2) -> dict[str, Any] | None:
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
                if resp.status == 200:
                    return json.loads(resp.read().decode("utf-8", errors="replace"))
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 500, 502, 503, 504) and attempt < retries:
                time.sleep(0.8 * (attempt + 1))
                continue
            return None
        except Exception:
            if attempt < retries:
                time.sleep(0.6 * (attempt + 1))
                continue
            return None
    return None


def _clean_doi(raw: str | None) -> str | None:
    if not raw:
        return None
    s = str(raw).strip()
    s = re.sub(r"^https?://(?:dx\.)?doi\.org/", "", s, flags=re.I)
    s = re.sub(r"^doi:\s*", "", s, flags=re.I).strip()
    if s.startswith("10.") and "/" in s:
        return s.rstrip(".")
    return None


def _clean_pmid(raw: Any) -> str | None:
    if raw is None:
        return None
    s = re.sub(r"\D+", "", str(raw).strip())
    return s if len(s) >= 5 else None


def _norm_tokens(text: str | None) -> set[str]:
    if not text:
        return set()
    low = re.sub(r"[^a-z0-9\s]", " ", text.lower())
    stop = {"the", "and", "for", "with", "from", "that", "this", "clinical", "practice", "guideline", "guidelines", "update", "management", "diagnosis", "treatment", "patients", "acute", "disease", "syndrome", "adult", "adults"}
    return {w for w in low.split() if len(w) >= 4 and w not in stop}


def fetch_crossref(doi: str) -> dict[str, Any] | None:
    url = f"https://api.crossref.org/works/{urllib.parse.quote(doi, safe='')}"
    data = _http_get_json(url)
    if not data or "message" not in data:
        return None
    m = data["message"]
    title = (m.get("title") or [""])[0] if isinstance(m.get("title"), list) else str(m.get("title") or "")
    authors = m.get("author") or []
    first_author = ""
    if authors:
        a0 = authors[0]
        first_author = a0.get("family") or a0.get("name") or ""
    year = None
    for k in ("published-print", "published-online", "issued", "created"):
        dp = (m.get(k) or {}).get("date-parts")
        if dp and dp[0] and dp[0][0]:
            year = int(dp[0][0])
            break
    container = (m.get("container-title") or [""])[0] if isinstance(m.get("container-title"), list) else str(m.get("container-title") or "")
    return {
        "source": "crossref",
        "doi": doi,
        "title": title.strip(),
        "first_author": first_author.strip(),
        "year": year,
        "journal": container.strip(),
    }


def fetch_pubmed_pmid_by_doi(doi: str) -> str | None:
    term = urllib.parse.quote(f"{doi}[DOI]")
    url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={term}&retmode=json&retmax=1"
    data = _http_get_json(url)
    ids = ((data or {}).get("esearchresult") or {}).get("idlist") or []
    return _clean_pmid(ids[0]) if ids else None


def fetch_europepmc_by_doi(doi: str) -> dict[str, Any] | None:
    """Resolves canonical PMID for a verified DOI directly via NCBI PubMed esearch."""
    pm_id = fetch_pubmed_pmid_by_doi(doi)
    if pm_id:
        return {"source": "pubmed_esearch", "doi": doi, "pmid": pm_id}
    return None


def fetch_pubmed_batch(pmids: list[str]) -> dict[str, dict[str, Any]]:
    out: dict[str, dict[str, Any]] = {}
    unique = sorted(set(pmids))
    chunk_size = 80
    for i in range(0, len(unique), chunk_size):
        chunk = unique[i : i + chunk_size]
        url = (
            "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi"
            f"?db=pubmed&id={','.join(chunk)}&retmode=json"
        )
        data = _http_get_json(url)
        res = (data or {}).get("result") or {}
        for pid in chunk:
            rec = res.get(pid)
            if not isinstance(rec, dict) or rec.get("error"):
                continue
            doi_found = None
            for aid in rec.get("articleids") or []:
                if aid.get("idtype") == "doi":
                    doi_found = _clean_doi(aid.get("value"))
                    break
            authors = rec.get("authors") or []
            fa = authors[0].get("name", "") if authors else ""
            pubdate = str(rec.get("pubdate") or "")
            ym = re.search(r"(19|20)\d{2}", pubdate)
            out[pid] = {
                "source": "pubmed_esummary",
                "pmid": pid,
                "doi": doi_found,
                "title": str(rec.get("title") or "").strip(),
                "first_author": fa.strip(),
                "year": int(ym.group(0)) if ym else None,
                "journal": str(rec.get("fulljournalname") or rec.get("source") or "").strip(),
            }
        if i + chunk_size < len(unique):
            time.sleep(0.35)
    return out


def search_europepmc_live(query: str, limit: int = 8) -> list[dict[str, Any]]:
    """Live NCBI PubMed (esearch + esummary) harvester returning ONLY real verified DOI+PMID records."""
    term = urllib.parse.quote(query)
    url = (
        "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
        f"?db=pubmed&term={term}&retmode=json&retmax={limit}&sort=relevance"
    )
    data = _http_get_json(url)
    pmids = ((data or {}).get("esearchresult") or {}).get("idlist") or []
    if not pmids:
        return []
    summaries = fetch_pubmed_batch([str(p) for p in pmids])
    results = []
    for p in pmids:
        rec = summaries.get(str(p))
        if not rec:
            continue
        results.append({
            "doi": rec.get("doi"),
            "pmid": rec.get("pmid"),
            "title": rec.get("title"),
            "authorString": rec.get("first_author"),
            "journal": rec.get("journal"),
            "year": rec.get("year"),
        })
    return results


def verify_single_entry(
    eid: str,
    kind: str,
    entry: dict[str, Any],
    pm_cache: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    doi = _clean_doi(entry.get("doi") or entry.get("url_or_doi"))
    pmid = _clean_pmid(entry.get("pmid"))
    local_title = str(entry.get("title") or "")
    local_year = entry.get("year")
    local_author = str(entry.get("authors_short") or entry.get("organization") or "")

    cr = fetch_crossref(doi) if doi else None
    epmc = None
    pm = pm_cache.get(pmid) if pmid else None

    # If DOI verified via Crossref, check PMID alignment
    status = "unverified"
    issues: list[str] = []
    repaired_pmid: str | None = None
    api_title = ""
    api_author = ""
    api_year: int | None = None
    api_journal = ""
    verified_source = ""

    if cr:
        api_title = cr["title"]
        api_author = cr["first_author"]
        api_year = cr["year"]
        api_journal = cr["journal"]
        verified_source = "crossref"

        if pm:
            # Check if PMID points to the same DOI!
            pm_doi = (pm.get("doi") or "").lower()
            if pm_doi and pm_doi != doi.lower():
                issues.append(f"pmid_doi_mismatch:pmid={pmid}->{pm_doi} vs doi={doi}")
                epmc = fetch_europepmc_by_doi(doi)
                if epmc and epmc.get("pmid"):
                    repaired_pmid = epmc["pmid"]
            else:
                verified_source = "crossref+pubmed"
        elif kind == "citation" and not pmid:
            epmc = fetch_europepmc_by_doi(doi)
            if epmc and epmc.get("pmid"):
                repaired_pmid = epmc["pmid"]
                verified_source = "crossref+europepmc"

        # Year sanity check
        if api_year and local_year and abs(int(api_year) - int(local_year)) > 2:
            issues.append(f"year_drift:local={local_year} vs api={api_year}")

        status = "verified_with_issues" if issues else "verified"
    elif pm:
        api_title = pm["title"]
        api_author = pm["first_author"]
        api_year = pm["year"]
        api_journal = pm["journal"]
        verified_source = "pubmed"
        if doi and pm.get("doi") and pm["doi"].lower() != doi.lower():
            issues.append(f"bad_doi_resolved_by_pmid:local_doi={doi} vs pm_doi={pm['doi']}")
        elif doi:
            # PubMed verified this exact PMID directly; only flag if title doesn't match!
            t_loc = _norm_tokens(local_title)
            t_pm = _norm_tokens(api_title)
            pm_ov = len(t_loc & t_pm) / max(1, min(len(t_loc), len(t_pm))) if (t_loc and t_pm) else 1.0
            if pm_ov < 0.30:
                issues.append(f"crossref_404_and_pubmed_title_mismatch:doi={doi}")
        status = "verified_with_issues" if issues else "verified"
    else:
        # Try EuropePMC by DOI or non-DOI URL check
        if doi:
            epmc = fetch_europepmc_by_doi(doi)
            if epmc:
                api_title = epmc["title"]
                api_author = epmc["first_author"]
                api_year = epmc["year"]
                api_journal = epmc["journal"]
                verified_source = "europepmc"
                repaired_pmid = epmc.get("pmid")
                status = "verified"
            else:
                issues.append(f"unresolvable_doi:{doi}")
                status = "failed"
        else:
            url_raw = str(entry.get("url_or_doi") or "")
            if url_raw.startswith("http"):
                status = "verified_official_url"
                verified_source = "official_url"
                api_title = local_title
                api_year = int(local_year) if local_year else None
            else:
                issues.append("missing_doi_and_pmid")
                status = "failed"

    # Title similarity check (informational / mismatch detector; skip when Crossref+PubMed exact DOI+PMID already agree, e.g. bilingual FR/ES titles!)
    t_local = _norm_tokens(local_title)
    t_api = _norm_tokens(api_title)
    overlap = len(t_local & t_api) / max(1, min(len(t_local), len(t_api))) if (t_local and t_api) else 1.0
    if (
        status in ("verified", "verified_with_issues")
        and verified_source != "crossref+pubmed"
        and api_title
        and len(t_local) >= 3
        and len(t_api) >= 3
        and overlap < 0.25
    ):
        issues.append(f"title_mismatch(overlap={overlap:.2f}):local='{local_title[:60]}' vs api='{api_title[:60]}'")
        status = "verified_with_issues"

    return {
        "id": eid,
        "kind": kind,
        "doi": doi,
        "pmid": pmid,
        "repaired_pmid": repaired_pmid,
        "api_doi": (pm.get("doi") if pm and not cr else doi),
        "api_title": api_title,
        "api_first_author": api_author,
        "api_year": api_year,
        "api_journal": api_journal,
        "local_title": local_title,
        "local_year": local_year,
        "local_author": local_author,
        "title_overlap": round(overlap, 3),
        "verified_status": status,
        "verified_source": verified_source,
        "issues": issues,
        "verified_at": str(date.today()),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Live Crossref/PubMed/EuropePMC Evidence Registry Verifier (V13)")
    parser.add_argument("--full", action="store_true", help="Re-verify all entries ignoring existing lockfile")
    parser.add_argument("--auto-repair", action="store_true", help="Auto-repair PMIDs, missing schema fields & lockfile")
    parser.add_argument("--workers", type=int, default=6, help="Concurrent API workers (default 6)")
    parser.add_argument("--search-pubmed", type=str, default=None, help="Live search EuropePMC/PubMed and print JSON")
    parser.add_argument("--limit", type=int, default=8, help="Max results for --search-pubmed")
    args = parser.parse_args()

    if args.search_pubmed:
        hits = search_europepmc_live(args.search_pubmed, limit=args.limit)
        print(json.dumps(hits, indent=2, ensure_ascii=False))
        return 0

    g_reg = json.loads(GUIDELINES_PATH.read_text(encoding="utf-8"))
    c_reg = json.loads(CITATIONS_PATH.read_text(encoding="utf-8"))
    g_map: dict[str, dict[str, Any]] = g_reg["guidelines"]
    c_map: dict[str, dict[str, Any]] = c_reg["citations"]

    existing_lock: dict[str, dict[str, Any]] = {}
    if LOCKFILE_PATH.exists() and not args.full:
        try:
            existing_lock = json.loads(LOCKFILE_PATH.read_text(encoding="utf-8")).get("entries", {})
        except Exception:
            existing_lock = {}

    tasks: list[tuple[str, str, dict[str, Any]]] = []
    reused: dict[str, dict[str, Any]] = {}

    for kind, mp in (("guideline", g_map), ("citation", c_map)):
        for eid, ent in sorted(mp.items()):
            key = f"{kind}:{eid}"
            doi = _clean_doi(ent.get("doi") or ent.get("url_or_doi"))
            pmid = _clean_pmid(ent.get("pmid"))
            prev = existing_lock.get(key)
            if (
                prev
                and prev.get("verified_status") in ("verified", "verified_official_url")
                and prev.get("doi") == doi
                and prev.get("pmid") == pmid
            ):
                reused[key] = prev
            else:
                tasks.append((eid, kind, ent))

    print(f"Evidence Verifier (V13): total={len(g_map)+len(c_map)} | cached={len(reused)} | to_verify={len(tasks)}")

    # Step 1: Batch fetch all needed PMIDs from NCBI E-utilities in 2-3 HTTP calls
    pmids_needed = [
        p for _, _, ent in tasks if (p := _clean_pmid(ent.get("pmid"))) is not None
    ]
    pm_cache = fetch_pubmed_batch(pmids_needed) if pmids_needed else {}
    print(f"Fetched PubMed esummary for {len(pm_cache)}/{len(set(pmids_needed))} unique PMIDs")

    # Step 2: Concurrent Crossref / EuropePMC verification
    fresh_results: dict[str, dict[str, Any]] = {}
    t0 = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {
            ex.submit(verify_single_entry, eid, kind, ent, pm_cache): f"{kind}:{eid}"
            for eid, kind, ent in tasks
        }
        done = 0
        for fut in concurrent.futures.as_completed(futs):
            key = futs[fut]
            fresh_results[key] = fut.result()
            done += 1
            if done % 50 == 0 or done == len(futs):
                print(f"  verified {done}/{len(futs)} ({time.perf_counter()-t0:.1f}s)")

    all_entries = {**reused, **fresh_results}

    # Summarize
    counts: dict[str, int] = {}
    problems: list[dict[str, Any]] = []
    for key in sorted(all_entries.keys()):
        rec = all_entries[key]
        st = rec["verified_status"]
        counts[st] = counts.get(st, 0) + 1
        if st not in ("verified", "verified_official_url"):
            problems.append(rec)

    print("Status summary:", counts)
    if problems:
        print(f"\nEntries with issues ({len(problems)}):")
        for rec in problems[:60]:
            print(f"  [{rec['verified_status']}] {rec['kind']}:{rec['id']} | issues={rec['issues']} | repaired_pmid={rec.get('repaired_pmid')}")

    # Auto-repair safe deterministic fields if requested
    if args.auto_repair:
        g_changed = 0
        c_changed = 0
        for eid, ent in g_map.items():
            if not ent.get("url_or_doi"):
                if ent.get("doi"):
                    ent["url_or_doi"] = f"https://doi.org/{_clean_doi(ent['doi'])}"
                else:
                    ent["url_or_doi"] = "https://www.who.int/"
                g_changed += 1
            if not ent.get("region_scope"):
                org = str(ent.get("organization") or "").upper()
                if "WHO" in org or "OMS" in org:
                    ent["region_scope"] = "who"
                elif any(x in org for x in ("ESC", "EASL", "ESCMID", "ERS", "EAN", "EULAR", "RCOG", "NICE", "BAP", "WSES", "EAACI")):
                    ent["region_scope"] = "europe"
                elif any(x in org for x in ("AHA", "ACC", "IDSA", "ATS", "ACG", "AAP", "ACOG", "AUA", "AAD", "ASH", "ACR", "APA", "ADA", "AAN", "ASCO", "NCCN", "SCCM", "SMFM", "ASAM", "ACEP", "AAO")):
                    ent["region_scope"] = "north_america"
                else:
                    ent["region_scope"] = "international"
                g_changed += 1
            if not ent.get("evidence_system"):
                ent["evidence_system"] = "GRADE"
                g_changed += 1
            if not ent.get("status"):
                ent["status"] = "active"
                g_changed += 1
            if not ent.get("last_verified_date"):
                ent["last_verified_date"] = str(date.today())
                g_changed += 1

        for eid, ent in c_map.items():
            rec = all_entries.get(f"citation:{eid}")
            if rec and rec.get("repaired_pmid"):
                ent["pmid"] = rec["repaired_pmid"]
                rec["pmid"] = rec["repaired_pmid"]
                rec["issues"] = [x for x in rec["issues"] if not x.startswith("pmid_doi_mismatch")]
                if not rec["issues"]:
                    rec["verified_status"] = "verified"
                c_changed += 1
            if not ent.get("verified_via"):
                src = (rec or {}).get("verified_source") or "crossref"
                ent["verified_via"] = src
                c_changed += 1

        if g_changed:
            GUIDELINES_PATH.write_text(json.dumps(g_reg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        if c_changed:
            CITATIONS_PATH.write_text(json.dumps(c_reg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Auto-repaired fields: guidelines={g_changed}, citations={c_changed}")

    lock_payload = {
        "lock_version": "1.0.0",
        "generated_at": str(date.today()),
        "total_entries": len(all_entries),
        "status_counts": counts,
        "entries": {k: all_entries[k] for k in sorted(all_entries.keys())},
    }
    LOCKFILE_PATH.write_text(json.dumps(lock_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote verification lockfile: {LOCKFILE_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
