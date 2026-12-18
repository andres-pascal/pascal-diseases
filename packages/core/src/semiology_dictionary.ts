/**
 * @pascal-dx/core — Curated Spanish Clinical Semiology Dictionary v1 (VS Code Quick-Docs Companion Module)
 * Zero runtime dependencies; ships as a compact JSON.parse()-wrapped ESM module alongside engine_core_v3.
 */

import semiologyDictRaw from "./semiology_dictionary_v1.json" with { type: "json" };
import type { SemiologyDictionaryCategory, SemiologyDictionaryEntry, SemiologyDictionaryV1 } from "./types.ts";

export const SEMIOLOGY_DICTIONARY_V1: SemiologyDictionaryV1 = semiologyDictRaw as unknown as SemiologyDictionaryV1;

export const SEMIOLOGY_CATEGORY_LABELS_ES: Readonly<Record<SemiologyDictionaryCategory, string>> = {
  symptom: "Síntoma",
  physical_sign: "Signo",
  syndrome: "Síndrome",
  diagnostic_test: "Examen",
  vital_sign: "Signo vital",
  antecedent: "Antecedente",
  drug: "Fármaco",
};

export const SEMIOLOGY_DICTIONARY_BY_ID: ReadonlyMap<string, SemiologyDictionaryEntry> = new Map(
  SEMIOLOGY_DICTIONARY_V1.entries.map((e) => [e.id, e]),
);

const byConcept = new Map<string, SemiologyDictionaryEntry>();
for (const e of SEMIOLOGY_DICTIONARY_V1.entries) {
  if (e.maps_to_concept_id && !byConcept.has(`${e.maps_to_kind}:${e.maps_to_concept_id}`)) {
    byConcept.set(`${e.maps_to_kind}:${e.maps_to_concept_id}`, e);
  }
}

export const SEMIOLOGY_DICTIONARY_BY_CONCEPT_KEY: ReadonlyMap<string, SemiologyDictionaryEntry> = byConcept;

export function lookupSemiologyDoc(kind: string, id: string): SemiologyDictionaryEntry | undefined {
  return SEMIOLOGY_DICTIONARY_BY_ID.get(id) ?? SEMIOLOGY_DICTIONARY_BY_CONCEPT_KEY.get(`${kind}:${id}`);
}
