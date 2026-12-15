/**
 * PASCAL-Dx v2.0.0 — Multidimensional Disease Cube Loader & Query Engine
 */

import cubeSeedRaw from "./cube_seed_v2.json" with { type: "json" };
import { validateCubeV2 } from "./validator.ts";
import type {
  CareSettingDx,
  DiagnosticParadigm,
  DiseaseCubeV2,
  DiseaseEntry,
  MaturityTier,
  SyndromePanelSpec,
} from "./types.ts";

export function loadValidatedCubeV2(rawCube: DiseaseCubeV2): DiseaseCubeV2 {
  const errors = validateCubeV2(rawCube);
  if (errors.length > 0) {
    throw new Error(`Invalid DiseaseCubeV2 (${errors.length} error(s)): ${errors[0]}`);
  }
  return rawCube;
}

/** Bundled, validated PASCAL-Dx v2.0.0-seed clinical cube (5 L4 pilot diseases + 2 differential syndromes). */
export const DEFAULT_CUBE_V2: DiseaseCubeV2 = loadValidatedCubeV2(
  cubeSeedRaw as unknown as DiseaseCubeV2,
);

export interface CubeQueryFilter {
  readonly chapterCode?: string;
  readonly specialty?: string;
  readonly careSetting?: CareSettingDx;
  readonly diagnosticParadigm?: DiagnosticParadigm;
  readonly minMaturityTier?: MaturityTier;
  readonly pascalRxDrugId?: string;
  readonly textQuery?: string;
}

const TIER_ORDER: Readonly<Record<MaturityTier, number>> = {
  L0_TAXONOMY: 0,
  L1_CLINICAL_CORE: 1,
  L2_DIAGNOSTIC_EVOLUTION: 2,
  L3_THERAPEUTIC_GUIDELINE: 3,
  L4_PASCAL_CLINICO_VERIFIED: 4,
};

function normalizeSearchText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function queryCube(cube: DiseaseCubeV2, filter: CubeQueryFilter = {}): DiseaseEntry[] {
  const q = filter.textQuery?.trim() ? normalizeSearchText(filter.textQuery.trim()) : "";
  const minTierRank = filter.minMaturityTier ? TIER_ORDER[filter.minMaturityTier] : 0;

  return Object.values(cube.diseases).filter((d) => {
    if (filter.chapterCode && d.taxonomy.icd11.chapter_code !== filter.chapterCode) return false;
    if (filter.diagnosticParadigm && d.diagnostic_paradigm !== filter.diagnosticParadigm) return false;
    if (
      filter.specialty &&
      !d.taxonomy.specialties.some((s) => normalizeSearchText(s) === normalizeSearchText(filter.specialty!))
    ) {
      return false;
    }
    if (
      filter.careSetting &&
      !(d.clinical_overview?.contextos_atencion ?? []).includes(filter.careSetting)
    ) {
      return false;
    }
    if (TIER_ORDER[d.declared_maturity_tier] < minTierRank) return false;
    if (filter.pascalRxDrugId) {
      const hasDrug = (d.treatment_schemes ?? []).some((sc) =>
        sc.lines.some((ln) =>
          ln.regimen_drugs.some(
            (dr) => dr.pascal_concomitant_link.pascal_rx_drug_id === filter.pascalRxDrugId,
          ),
        ),
      );
      if (!hasDrug) return false;
    }
    if (q) {
      const haystack = normalizeSearchText(
        [
          d.id,
          d.name_es,
          d.name_en,
          d.taxonomy.icd11.code,
          ...(d.taxonomy.synonyms_es ?? []),
          ...(d.taxonomy.synonyms_en ?? []),
          ...(d.taxonomy.cross_maps.icd10 ?? []),
        ].join(" "),
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getDiseaseByIcd11(cube: DiseaseCubeV2, icd11Code: string): DiseaseEntry | undefined {
  return Object.values(cube.diseases).find((d) => d.taxonomy.icd11.code === icd11Code);
}

export function getSyndromePanel(cube: DiseaseCubeV2, syndromeId: string): SyndromePanelSpec | undefined {
  return cube.syndromes[syndromeId];
}
