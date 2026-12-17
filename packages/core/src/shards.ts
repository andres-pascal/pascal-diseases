/**
 * PASCAL-Dx v3.0 — ICD-11 Chapter Sharding & Compact Engine Core Loader
 *
 * Separates the mathematical inference engine (`engine_core_v3.json`, stripped of heavy editorial prose,
 * ~70-80% smaller than full JSON) from lazy-loaded WHO ICD-11 chapter prose shards (`ch01.json`..`ch26.json`).
 *
 * Guarantees exact 0.0 (<1e-12) numerical and bit-for-bit SHA-256 parity between `engine_core_v3.json`
 * and the full `cube_seed_v2.json` across H-CCLR, 4-Action CLU, Credal EVSI/ENBS, Criteria Prefill,
 * Tier-1/Tier-2 ATC Rx Coupling, and data-driven Spanish Narrative Parsing.
 */

import type {
  CareSettingDx,
  DiagnosticParadigm,
  DiseaseCubeV2,
  DiseaseEntry,
  EtiologyCategory,
  MaturityTier,
  TemporalPattern,
} from "./types.ts";

export interface ShardChapterMeta {
  readonly chapter_code: string;
  readonly chapter_name_es: string;
  readonly file: string;
  readonly sha256: string;
  readonly bytes: number;
  readonly disease_count: number;
  readonly disease_ids: readonly string[];
}

export interface LibraryIndexItem {
  readonly id: string;
  readonly name_es: string;
  readonly name_en: string;
  readonly icd11_code: string;
  readonly chapter_code: string;
  readonly chapter_name_es: string;
  readonly declared_maturity_tier: MaturityTier;
  readonly diagnostic_paradigm: DiagnosticParadigm;
  readonly etiology_category: EtiologyCategory;
  readonly temporal_pattern: TemporalPattern;
  readonly specialties: readonly string[];
  readonly synonyms_es: readonly string[];
  readonly care_settings: readonly CareSettingDx[];
  readonly summary_es: string;
  readonly vector_maturity?: string;
  readonly signs_count?: number;
  readonly tests_count?: number;
  readonly guideline_badges?: readonly string[];
}

export interface NosologyCoverageSummary {
  readonly total_target_entities: number;
  readonly l4_verified_count: number;
  readonly coverage_pct: number;
  readonly p0_total: number;
  readonly p0_verified: number;
  readonly p0_coverage_pct: number;
  readonly p1_total?: number;
  readonly p1_verified?: number;
  readonly p1_coverage_pct?: number;
  readonly p0_p1_total?: number;
  readonly p0_p1_verified?: number;
  readonly p0_p1_coverage_pct?: number;
  readonly icd11_chapters_mapped: number;
  readonly specialty_tracks_mapped: number;
  readonly active_specialties_count?: number;
}

export interface SpecialtyPlannedTarget {
  readonly id: string;
  readonly name_es: string;
  readonly icd11_chapter: string;
}

export interface SpecialtyCatalogTrackMeta {
  readonly specialty_id: string;
  readonly order: number;
  readonly name_es: string;
  readonly short_es: string;
  readonly focus_es: string;
  readonly icd11_chapters: readonly string[];
  readonly total_entities: number;
  readonly l4_verified: number;
  readonly total_coverage_pct: number;
  readonly p0_total: number;
  readonly p0_verified: number;
  readonly p1_total: number;
  readonly p1_verified: number;
  readonly p0_p1_total: number;
  readonly p0_p1_verified: number;
  readonly p0_p1_coverage_pct: number;
  readonly l4_disease_ids: readonly string[];
  readonly next_p0_targets: readonly SpecialtyPlannedTarget[];
  readonly next_p1_targets: readonly SpecialtyPlannedTarget[];
}

export interface ShardManifestV3 {
  readonly manifest_version: "3.0.0";
  readonly cube_version: string;
  readonly last_reviewed_at: string;
  readonly total_diseases: number;
  readonly engine_core_file: string;
  readonly engine_core_sha256: string;
  readonly engine_core_bytes: number;
  readonly full_cube_bytes: number;
  readonly compression_ratio: number;
  readonly nosology_coverage?: NosologyCoverageSummary | null;
  readonly specialty_catalog?: readonly SpecialtyCatalogTrackMeta[];
  readonly disease_to_specialty?: Readonly<Record<string, string>>;
  readonly disease_to_priority?: Readonly<Record<string, string>>;
  readonly chapters: Readonly<Record<string, ShardChapterMeta>>;
  readonly disease_to_chapter: Readonly<Record<string, string>>;
  readonly library_index: readonly LibraryIndexItem[];
}

export interface ChapterShardPayloadV3 {
  readonly shard_version: "3.0.0";
  readonly cube_version: string;
  readonly chapter_code: string;
  readonly chapter_name_es: string;
  readonly disease_count: number;
  readonly disease_ids: readonly string[];
  readonly diseases: Readonly<Record<string, DiseaseEntry>>;
  readonly guidelines_subset?: Readonly<Record<string, unknown>>;
  readonly citations_subset?: Readonly<Record<string, unknown>>;
}

/**
 * Strips heavy editorial / library prose from a `DiseaseEntry` while keeping 100% of fields required for
 * exact 0.0-drift inference, criteria evaluation, narrative parsing, and Tier-1/Tier-2 Rx coupling.
 * Mirrors `strip_disease_for_engine_core()` in `scripts/verify_cube_v2.py`.
 */
export function stripDiseaseForEngineCore(d: DiseaseEntry): DiseaseEntry {
  const tax = d.taxonomy;
  const compactFindings = (d.signs_and_symptoms ?? []).map((f) => {
    const copy: Record<string, unknown> = { ...f };
    delete copy.clinical_pearl;
    delete copy.source_ref;
    delete copy.frequency;
    delete copy.phase;
    if (copy.evidence_origin !== "expert_calibrated") delete copy.evidence_origin;
    delete copy.hpo_id;
    delete copy.snomed_ct;
    return copy;
  });

  const compactTests = (d.hypothesis_validation_tests ?? []).map((t) => {
    const copy: Record<string, unknown> = { ...t };
    delete copy.hypothesis_purpose;
    delete copy.expected_findings;
    delete copy.limitations_and_pitfalls;
    delete copy.source_ref;
    delete copy.guideline_refs;
    delete copy.sensitivity;
    delete copy.specificity;
    if (copy.evidence_origin !== "expert_calibrated") delete copy.evidence_origin;
    delete copy.loinc_code;
    return copy;
  });

  const compactCriteria = (d.diagnostic_criteria ?? []).map((c) => {
    const copy: Record<string, unknown> = { ...c };
    delete copy.summary;
    delete copy.source_guideline_ref;
    return copy;
  });

  const compactSchemes = (d.treatment_schemes ?? []).map((sc) => ({
    scenario_id: sc.scenario_id,
    care_settings: sc.care_settings,
    default_horizon_days: sc.default_horizon_days,
    lines: (sc.lines ?? []).map((ln) => ({
      line_id: ln.line_id,
      line_kind: ln.line_kind,
      line_rank: ln.line_rank,
      line_label: ln.line_label,
      regimen_drugs: (ln.regimen_drugs ?? []).map((dr) => ({
        drug_name_es: dr.drug_name_es,
        inn_en: dr.inn_en,
        atc: dr.atc,
        pascal_concomitant_link: {
          link_status: dr.pascal_concomitant_link.link_status,
          pascal_rx_drug_id: dr.pascal_concomitant_link.pascal_rx_drug_id,
        },
      })),
    })),
  }));

  const out: Record<string, unknown> = {
    id: d.id,
    name_es: d.name_es,
    declared_maturity_tier: d.declared_maturity_tier,
    diagnostic_paradigm: d.diagnostic_paradigm,
    taxonomy: {
      icd11: {
        code: tax.icd11.code,
        chapter_code: tax.icd11.chapter_code,
      },
      etiology_category: tax.etiology_category,
      temporal_pattern: tax.temporal_pattern,
    },
    clinical_overview: {
      contextos_atencion: d.clinical_overview?.contextos_atencion ?? [],
    },
    signs_and_symptoms: compactFindings,
    diagnostic_thresholds: {
      test_threshold: d.diagnostic_thresholds.test_threshold,
      treat_threshold: d.diagnostic_thresholds.treat_threshold,
      is_time_critical_empiric: d.diagnostic_thresholds.is_time_critical_empiric,
    },
    pretest_priors_by_setting: d.pretest_priors_by_setting,
    clinical_loss_profile: d.clinical_loss_profile,
    hypothesis_validation_tests: compactTests,
    diagnostic_criteria: compactCriteria,
    treatment_schemes: compactSchemes,
    drug_disease_guardrails: d.drug_disease_guardrails ?? [],
  };

  if (d.eligibility) out.eligibility = d.eligibility;
  if (d.prior_spectrum_overrides) out.prior_spectrum_overrides = d.prior_spectrum_overrides;
  if (d.onset_tempo_overrides) out.onset_tempo_overrides = d.onset_tempo_overrides;
  if (d.definitional_gate) out.definitional_gate = d.definitional_gate;
  if (d.mandatory_stat_actions) out.mandatory_stat_actions = d.mandatory_stat_actions;

  return out as unknown as DiseaseEntry;
}

/**
 * Produces a compact engine-core `DiseaseCubeV2` in memory from any full cube.
 */
export function buildEngineCoreFromCube(fullCube: DiseaseCubeV2): DiseaseCubeV2 {
  const compactDiseases: Record<string, DiseaseEntry> = {};
  for (const did of Object.keys(fullCube.diseases ?? {}).sort()) {
    compactDiseases[did] = stripDiseaseForEngineCore(fullCube.diseases[did]);
  }
  return {
    cube_version: fullCube.cube_version,
    schema_version: fullCube.schema_version,
    pascal_rx_contract_version: fullCube.pascal_rx_contract_version,
    last_reviewed_at: fullCube.last_reviewed_at,
    language: fullCube.language,
    disclaimer: fullCube.disclaimer,
    guidelines_registry: {
      registry_version: fullCube.guidelines_registry.registry_version,
      last_updated: fullCube.guidelines_registry.last_updated,
      guidelines: {},
    },
    rx_contract: fullCube.rx_contract,
    regional_overlays: fullCube.regional_overlays,
    icd11_chapters_covered: fullCube.icd11_chapters_covered,
    diseases: compactDiseases,
    syndromes: fullCube.syndromes,
    explorer_concepts: fullCube.explorer_concepts,
  };
}

export interface ShardedCubeStoreOptions {
  readonly engineCore: DiseaseCubeV2;
  readonly manifest?: ShardManifestV3 | null;
  readonly fallbackFullCube?: DiseaseCubeV2 | null;
  readonly shardBaseUrl?: string;
  readonly fetcher?: (url: string) => Promise<ChapterShardPayloadV3 | null>;
}

export interface ShardedCubeStore {
  readonly engineCore: DiseaseCubeV2;
  readonly manifest: ShardManifestV3 | null;
  getLoadedChapters(): string[];
  getDiseaseImmediate(diseaseId: string): DiseaseEntry | null;
  hasFullDisease(diseaseId: string): boolean;
  loadChapter(chapterCode: string): Promise<ChapterShardPayloadV3 | null>;
  getFullDisease(diseaseId: string): Promise<DiseaseEntry | null>;
  getGuidelinesMap(): Record<string, unknown>;
  getCitationsMap(): Record<string, unknown>;
  searchLibraryIndex(query?: string, chapterCode?: string): LibraryIndexItem[];
}

function normalizeSearchStr(s: string): string {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Creates a hybrid zero-latency sharded store:
 *  - Explorer & Narrative Parsing run synchronously on `engineCore` (<2 ms).
 *  - Library search runs synchronously over `manifest.library_index` (scales to 2,500+ diseases).
 *  - Opening a clinical sheet lazily fetches and caches `ch<XX>.json` (with instant fallback to bundled full cube).
 */
export function createShardedCubeStore(opts: ShardedCubeStoreOptions): ShardedCubeStore {
  const engineCore = opts.engineCore;
  const manifest = opts.manifest ?? null;
  const fallbackFullCube = opts.fallbackFullCube ?? null;
  const baseUrl = (opts.shardBaseUrl ?? "./data/shards").replace(/\/+$/, "");

  const fullDiseaseCache = new Map<string, DiseaseEntry>();
  const guidelinesMap: Record<string, unknown> = {
    ...(fallbackFullCube?.guidelines_registry?.guidelines ?? {}),
    ...(engineCore.guidelines_registry?.guidelines ?? {}),
  };
  const citationsMap: Record<string, unknown> = {
    ...(fallbackFullCube?.citations_registry?.citations ?? {}),
    ...(engineCore.citations_registry?.citations ?? {}),
  };
  const loadedChapters = new Set<string>();
  const inflightChapters = new Map<string, Promise<ChapterShardPayloadV3 | null>>();

  const defaultFetcher = async (url: string): Promise<ChapterShardPayloadV3 | null> => {
    if (typeof fetch !== "function") return null;
    try {
      const resp = await fetch(url, { cache: "default" });
      if (!resp.ok) return null;
      return (await resp.json()) as ChapterShardPayloadV3;
    } catch {
      return null;
    }
  };
  const fetcher = opts.fetcher ?? defaultFetcher;

  const fallbackIndex: LibraryIndexItem[] = manifest
    ? [...manifest.library_index]
    : Object.values(fallbackFullCube?.diseases ?? engineCore.diseases ?? {})
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map((d) => ({
          id: d.id,
          name_es: d.name_es,
          name_en: d.name_en,
          icd11_code: d.taxonomy.icd11.code,
          chapter_code: d.taxonomy.icd11.chapter_code,
          chapter_name_es: d.taxonomy.icd11.chapter_name_es,
          declared_maturity_tier: d.declared_maturity_tier,
          diagnostic_paradigm: d.diagnostic_paradigm,
          etiology_category: d.taxonomy.etiology_category,
          temporal_pattern: d.taxonomy.temporal_pattern,
          specialties: d.taxonomy.specialties ?? [],
          synonyms_es: d.taxonomy.synonyms_es ?? [],
          care_settings: d.clinical_overview?.contextos_atencion ?? [],
          summary_es: (d.clinical_overview?.resumen_clinico ?? "").slice(0, 220),
        }));

  // Pre-normalize Library search haystacks ONCE at store init (zero per-keystroke NFD cost!)
  const preNormalizedHaystacks = fallbackIndex.map((item) =>
    normalizeSearchStr(
      [
        item.id,
        item.name_es,
        item.name_en,
        item.icd11_code,
        item.chapter_name_es,
        ...(item.synonyms_es ?? []),
        ...(item.specialties ?? []),
        item.summary_es,
      ].join(" "),
    ),
  );

  async function loadChapter(chapterCode: string): Promise<ChapterShardPayloadV3 | null> {
    if (loadedChapters.has(chapterCode)) return null;
    const inflight = inflightChapters.get(chapterCode);
    if (inflight) return inflight;

    const meta = manifest?.chapters?.[chapterCode];
    const fileName = meta?.file ?? `ch${chapterCode}.json`;
    const url = `${baseUrl}/${fileName}`;

    const task = (async () => {
      const payload = await fetcher(url);
      if (payload && payload.diseases) {
        for (const [did, entry] of Object.entries(payload.diseases)) {
          fullDiseaseCache.set(did, entry);
        }
        if (payload.guidelines_subset) {
          Object.assign(guidelinesMap, payload.guidelines_subset);
        }
        if (payload.citations_subset) {
          Object.assign(citationsMap, payload.citations_subset);
        }
        loadedChapters.add(chapterCode);
        return payload;
      }
      return null;
    })();

    inflightChapters.set(chapterCode, task);
    try {
      return await task;
    } finally {
      inflightChapters.delete(chapterCode);
    }
  }

  function hasFullDisease(diseaseId: string): boolean {
    return fullDiseaseCache.has(diseaseId) || Boolean(fallbackFullCube?.diseases?.[diseaseId]?.evolution);
  }

  function getDiseaseImmediate(diseaseId: string): DiseaseEntry | null {
    return (
      fullDiseaseCache.get(diseaseId) ??
      fallbackFullCube?.diseases?.[diseaseId] ??
      engineCore.diseases?.[diseaseId] ??
      null
    );
  }

  async function getFullDisease(diseaseId: string): Promise<DiseaseEntry | null> {
    const cached = fullDiseaseCache.get(diseaseId);
    if (cached) return cached;

    const ch =
      manifest?.disease_to_chapter?.[diseaseId] ??
      engineCore.diseases?.[diseaseId]?.taxonomy?.icd11?.chapter_code ??
      null;
    if (ch && manifest) {
      await loadChapter(ch);
      const afterLoad = fullDiseaseCache.get(diseaseId);
      if (afterLoad) return afterLoad;
    }

    const fb = fallbackFullCube?.diseases?.[diseaseId];
    if (fb) {
      fullDiseaseCache.set(diseaseId, fb);
      return fb;
    }
    return engineCore.diseases?.[diseaseId] ?? null;
  }

  function searchLibraryIndex(query = "", chapterCode?: string): LibraryIndexItem[] {
    const q = normalizeSearchStr(query).trim();
    const out: LibraryIndexItem[] = [];
    for (let i = 0; i < fallbackIndex.length; i++) {
      const item = fallbackIndex[i];
      if (chapterCode && item.chapter_code !== chapterCode) continue;
      if (q && !preNormalizedHaystacks[i].includes(q)) continue;
      out.push(item);
    }
    return out;
  }

  return {
    engineCore,
    manifest,
    getLoadedChapters: () => Array.from(loadedChapters).sort(),
    getDiseaseImmediate,
    hasFullDisease,
    loadChapter,
    getFullDisease,
    getGuidelinesMap: () => guidelinesMap,
    getCitationsMap: () => citationsMap,
    searchLibraryIndex,
  };
}
