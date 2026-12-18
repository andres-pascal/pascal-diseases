/**
 * PASCAL-Dx v3.0.0 — Offline Deterministic Spanish Clinical Narrative Engine + Clinical IntelliSense
 *
 * Zero-dependency, 100% offline, iOS-Safari-safe (ZERO ES2018 lookbehinds, ZERO \p{} escapes):
 *   - Fast 256-byte Latin-1 charCode folding + exact raw-offset mapping (zero NFD drift on iOS dictation)
 *   - Unified Word-Level Phrase Trie (findings, intrinsic absents, qualitative tests, PASCAL-Rx drugs)
 *     for O(W) parsing independent of disease count D (scales cleanly to N=1,211+ in <1–2 ms)
 *   - Anchor-token inverted index for numeric diagnostic tests (digit-gated, negative-score safe)
 *   - Compositional Spanish Frame Engine (bilateral vs unilateral edema, telegraphic cough+sputum,
 *     gait mobility limitation, acute worsening on progressive dyspnea)
 *   - Multi-Cue 2-Axis ALICIA Onset Tempo synthesis (progressive baseline + sudden inflection -> acute_on_chronic)
 *   - Full Spanish ConText 4-Flag Scoping (pseudo-negation shield, telegraphic "no <symptom>",
 *     comma-aware negation, intact "sin tos con esputo", hypothetical/rule-out -> unknown,
 *     family history exclusion, remote past acute-finding shield)
 *   - Strict Lexicon Separation: `colloquial_synonyms_es` powers `suggestClinicalTerms()` ONLY,
 *     NEVER auto-triggers H-CCLR assertions in `parseClinicalNarrative()`!
 *   - Sub-millisecond VS Code-style `suggestClinicalTerms()` using sorted vocab + flat CSR TypedArrays
 *     + vocab-only 3-gram index + epoch-stamped scratch buffers + bounded Damerau-Levenshtein
 *     + Blackwell ENBS contextual ranking + proactive zero-query mode.
 */

import { PASCAL_RX_DRUG_CATALOG } from "./constants.ts";
import { getOrCompileCubeIndex, type CompiledCubeIndex } from "./explorer.ts";
import { EXTERNAL_RX_LEXICON_V1, getExternalRxById, toExternalBaselineDrugSpec } from "./external_rx_lexicon.ts";
import { SEMIOLOGY_DICTIONARY_V1 } from "./semiology_dictionary.ts";
import {
  SEMIOLOGY_PULL_CLUSTERS_V1,
  getSemiologyPullClusterById,
  listAllPullClusterSummaries,
  matchPullClustersByDomain,
  summarizePullCluster,
} from "./semiology_pulls.ts";
import type {
  AntineoplasticTherapyClass,
  BedsideVitalsInput,
  CareSettingDx,
  ClinicalPullClusterSummary,
  DiseaseCubeV2,
  ExplorerConceptCatalogEntry,
  ExternalBaselineDrugSpec,
  FindingObservationState,
  OnsetTempoId,
  PatientDemographics,
  PatientModifiers,
  SecondLookSuggestion,
  SemiologyDictionaryCategory,
  SemiologyLayer,
  SemiologyPullCluster,
  TestResultInput,
} from "./types.ts";

// ============================================================================
// Public Interfaces (100% backward-compatible + IntelliSense v3 surface)
// ============================================================================

export interface NarrativeMentionSpan {
  readonly matched_text: string;
  readonly start: number;
  readonly end: number;
  readonly polarity: "present" | "absent";
}

export interface NarrativeHighlightSpan {
  readonly kind: "finding" | "test" | "vital" | "demographic" | "tempo" | "modifier" | "drug" | "external_drug" | "semiology_glossary";
  readonly id: string;
  readonly label_es: string;
  readonly matched_text: string;
  readonly start: number;
  readonly end: number;
  readonly polarity?: "present" | "absent";
  readonly granularity?: "coarse_symptom" | "atomic";
  readonly match_index?: number;
  readonly dictionary_id?: string;
  readonly superseded_by_vital?: boolean;
}

export interface RecordedGlossaryTerm {
  readonly dictionary_id: string;
  readonly label_es: string;
  readonly matched_text: string;
  readonly start: number;
  readonly end: number;
}

export interface NarrativeTokenMatch {
  readonly kind: "finding" | "test" | "vital" | "demographic" | "tempo" | "modifier" | "drug" | "external_drug";
  readonly id: string;
  readonly label_es: string;
  readonly value: string | number | boolean;
  readonly polarity?: "present" | "absent";
  readonly granularity?: "coarse_symptom" | "atomic";
  readonly source?: "narrative_auto" | "clinician_confirmed";
  readonly matched_text: string;
  readonly start: number;
  readonly end: number;
  readonly mentions?: readonly NarrativeMentionSpan[];
  readonly polarity_conflict?: boolean;
}

export interface ClinicalNarrativeParseResult {
  readonly raw_text: string;
  readonly concept_findings: Record<string, FindingObservationState>;
  readonly concept_tests: Record<string, TestResultInput>;
  readonly bedside_vitals: BedsideVitalsInput;
  readonly demographics: PatientDemographics;
  readonly patient_modifiers: PatientModifiers;
  readonly baseline_drug_ids: string[];
  readonly baseline_external_drugs: ExternalBaselineDrugSpec[];
  readonly onset_tempo: OnsetTempoId | null;
  readonly suggested_chief_complaint_ids: string[];
  readonly matches: NarrativeTokenMatch[];
  readonly highlight_spans: NarrativeHighlightSpan[];
  readonly recorded_glossary_terms: RecordedGlossaryTerm[];
}

export interface NormalizedSpanMap {
  readonly norm: string;
  readonly normToRawStart: Int32Array | null;
  readonly normToRawEnd: Int32Array | null;
}

export interface CompileNarrativeIndexOptions {
  readonly compiledCubeIndex?: CompiledCubeIndex | null;
}

export interface ParseClinicalNarrativeOptions {
  readonly compiledIndex?: CompiledCubeIndex | null;
  readonly narrativeIndex?: CompiledNarrativeIndex | null;
  readonly enableCompositional?: boolean;
  readonly enableStemFallback?: boolean;
}

export interface ClinicalSuggestionContext {
  readonly setting?: CareSettingDx;
  readonly activeDiseaseIds?: readonly string[];
  readonly chiefComplaintDiseaseIds?: readonly string[];
  readonly recommendedFindings?: ReadonlyArray<{ readonly concept_id: string; readonly joint_enbs_clu: number }>;
  readonly recommendedTests?: ReadonlyArray<{ readonly concept_id: string; readonly joint_enbs_clu: number }>;
  readonly alreadyEnteredIds?: ReadonlySet<string> | readonly string[];
  readonly maxResults?: number;
  readonly includeZeroQueryProactive?: boolean;
  readonly includeSpecificCatalog?: boolean;
  readonly allowedCategories?: readonly SemiologyDictionaryCategory[];
  readonly minQueryLength?: number;
  readonly narrativeIndex?: CompiledNarrativeIndex | null;
  readonly compiledIndex?: CompiledCubeIndex | null;
}

export interface ClinicalTermSuggestion {
  readonly kind: "finding" | "test" | "drug" | "vital" | "modifier" | "semiology";
  readonly id: string;
  readonly label_es: string;
  readonly insert_text_es: string;
  readonly matched_alias: string;
  readonly match_kind: "exact" | "prefix" | "multi_token" | "fuzzy" | "proactive_enbs";
  readonly semiology_layer?: SemiologyLayer;
  readonly domain?: string;
  readonly granularity?: "coarse_symptom" | "atomic";
  readonly is_red_flag: boolean;
  readonly score: number;
  readonly joint_enbs_clu: number | null;
  readonly informs_active_hypotheses: boolean;
  readonly already_entered: boolean;
  readonly dictionary_id?: string;
  readonly category?: SemiologyDictionaryCategory;
  readonly specialty?: string;
  readonly brief_def_es?: string;
  readonly exam_cue_es?: string;
  readonly red_flag_note_es?: string | null;
  readonly insert_negated_es?: string | null;
  readonly insert_template_es?: string | null;
  readonly cursor_offset?: number | null;
  readonly negatable?: boolean;
  readonly engine_linked?: boolean;
  readonly source_tier?: "semiology_dict" | "cube_catalog";
}

export interface ClinicalSuggestionResponse {
  readonly query: string;
  readonly replace_start: number;
  readonly replace_end: number;
  readonly in_negation_scope: boolean;
  readonly scope_used?: "semiology_dict" | "hybrid_catalog";
  readonly pull_mode?: "cluster_picker" | "domain_pull" | null;
  readonly active_pull_cluster?: ClinicalPullClusterSummary | null;
  readonly pull_clusters?: readonly ClinicalPullClusterSummary[];
  readonly pull_red_flags_only?: boolean;
  readonly suggestions: readonly ClinicalTermSuggestion[];
}

// ============================================================================
// Internal Data Structures
// ============================================================================

interface PhraseRule {
  readonly conceptId: string;
  readonly phrases: readonly string[];
  readonly intrinsicPolarity?: "present" | "absent";
  readonly allowNegation?: boolean;
}

interface TriePayload {
  readonly kind: "finding" | "qual_test" | "drug" | "external_drug" | "noop_shield";
  readonly id: string;
  readonly labelEs: string;
  readonly value: string;
  readonly intrinsicPolarity: "present" | "absent";
  readonly allowNegation: boolean;
  readonly matchTier: number; // 2 = exact, 1 = stemmed
  readonly ruleOrder: number;
  readonly alsoSet?: ReadonlyArray<readonly [string, string]>;
}

interface PhraseTrieNode {
  exact?: Map<string, PhraseTrieNode>;
  stem?: Map<string, PhraseTrieNode>;
  payloads?: TriePayload[];
}

interface CompiledNumTest {
  readonly testId: string;
  readonly labelPrefix: string;
  readonly unit: string;
  readonly re: RegExp;
  readonly min: number;
  readonly max: number;
  readonly uid: number;
}

interface CompiledQualRegex {
  readonly testId: string;
  readonly value: string;
  readonly label: string;
  readonly re: RegExp;
  readonly alsoSet?: ReadonlyArray<readonly [string, string]>;
}

interface AutocompleteEntry {
  readonly entryId: number;
  readonly kind: "finding" | "test" | "drug" | "vital" | "modifier" | "semiology";
  readonly id: string;
  readonly label_es: string;
  readonly insert_text_es: string;
  readonly semiology_layer?: SemiologyLayer;
  readonly domain?: string;
  readonly granularity?: "coarse_symptom" | "atomic";
  readonly is_red_flag: boolean;
  readonly care_settings_mask: number; // 1=outpatient, 2=emergency, 4=ward, 8=icu, 15=all
  readonly targetDiseaseIndices: Uint16Array;
  readonly normPrimary: string;
  readonly primaryTokens: readonly string[];
  readonly aliasesNorm: readonly string[];
  readonly aliasesRaw: readonly string[];
  readonly dictionary_id?: string;
  readonly category?: SemiologyDictionaryCategory;
  readonly specialty?: string;
  readonly brief_def_es?: string;
  readonly exam_cue_es?: string;
  readonly red_flag_note_es?: string | null;
  readonly insert_negated_es?: string | null;
  readonly insert_template_es?: string | null;
  readonly cursor_offset?: number | null;
  readonly negatable?: boolean;
  readonly engine_linked: boolean;
  readonly source_tier: "semiology_dict" | "cube_catalog";
}

interface AutocompleteSubIndex {
  readonly entries: AutocompleteEntry[];
  readonly entryByKindId: Map<string, AutocompleteEntry>;
  readonly sortedVocab: string[];
  readonly postingOffsets: Uint32Array;
  readonly postingData: Uint32Array; // packed (entryId << 3) | weightTier
  trigramToVocab: Map<string, Uint32Array> | null;
  readonly scratchEpoch: Uint32Array;
  readonly scratchScore: Float32Array;
  readonly scratchMatchKind: Uint8Array; // 1=exact, 2=prefix, 3=multi_token, 4=fuzzy
  readonly scratchTokenMask: Uint8Array;
  epochCounter: number;
}

export interface CompiledNarrativeIndex {
  readonly cube_version: string;
  readonly disease_count: number;
  readonly concept_count: number;
  readonly phrase_count: number;
  readonly vocab_size: number;
  readonly compiled_cube_index: CompiledCubeIndex;
  // Internal fast lookup structures
  readonly _phraseTrie: PhraseTrieNode;
  readonly _maxPhraseTokens: number;
  readonly _numTestsByAnchor: Map<string, CompiledNumTest[]>;
  readonly _unanchoredNumTests: CompiledNumTest[];
  readonly _numTestCount: number;
  readonly _coarseConceptIds: Set<string>;
  readonly _dictIndex: AutocompleteSubIndex;
  readonly _dictEntryByDictId: Map<string, AutocompleteEntry>;
  _catalogIndex: AutocompleteSubIndex | null;
  readonly _buildCatalogIndex: () => AutocompleteSubIndex;
  _secondLookIndex: SecondLookIndex | null;
  readonly _rawPhrasesByCid: Map<string, string[]>;
  readonly _testNumLabelHintByCid: Map<string, string>;
  readonly _entries: AutocompleteEntry[];
  readonly _entryByKindId: Map<string, AutocompleteEntry>;
  readonly _diseaseIdToIdx: Map<string, number>;
  readonly _sortedVocab: string[];
  readonly _postingOffsets: Uint32Array;
  readonly _postingData: Uint32Array; // packed (entryId << 3) | weightTier
  readonly _activeDiseaseEpoch: Uint32Array;
  readonly _ccDiseaseEpoch: Uint32Array;
  _diseaseEpochCounter: number;
}

// ============================================================================
// Stage 0: Fast 256-Byte Latin-1 Folding + Exact Raw-Offset Mapper
// ============================================================================

const LATIN1_FOLD = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  LATIN1_FOLD[i] = i;
}
for (let c = 65; c <= 90; c++) {
  LATIN1_FOLD[c] = c + 32; // A-Z -> a-z
}
for (const c of [192, 193, 194, 195, 196, 197, 224, 225, 226, 227, 228, 229]) LATIN1_FOLD[c] = 97; // a
for (const c of [200, 201, 202, 203, 232, 233, 234, 235]) LATIN1_FOLD[c] = 101; // e
for (const c of [204, 205, 206, 207, 236, 237, 238, 239]) LATIN1_FOLD[c] = 105; // i
for (const c of [210, 211, 212, 213, 214, 242, 243, 244, 245, 246]) LATIN1_FOLD[c] = 111; // o
for (const c of [217, 218, 219, 220, 249, 250, 251, 252]) LATIN1_FOLD[c] = 117; // u
for (const c of [209, 241]) LATIN1_FOLD[c] = 110; // n
for (const c of [199, 231]) LATIN1_FOLD[c] = 99; // c

function isWordCharCode(code: number): boolean {
  return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
}

function isDigitCode(code: number): boolean {
  return code >= 48 && code <= 57;
}

function isClauseBreakAt(norm: string, i: number): boolean {
  const ch = norm.charCodeAt(i);
  if (ch === 59 || ch === 58 || ch === 10 || ch === 33 || ch === 63) return true; // ; : \n ! ?
  if (ch === 46) {
    // Decimal point between digits (e.g. 38.8) is NOT a clause break!
    const prev = i > 0 ? norm.charCodeAt(i - 1) : 0;
    const next = i + 1 < norm.length ? norm.charCodeAt(i + 1) : 0;
    return !(isDigitCode(prev) && isDigitCode(next));
  }
  return false;
}

/**
 * Normalizes Spanish clinical text to lowercase ASCII with exact raw-offset tracking.
 * Fast path: single O(L) pass via 256-byte Latin-1 table (exact 1:1 offsets, zero NFD cost).
 * Fallback path: cluster-aware NFD mapper for iOS dictation combining marks, beta, >=, emojis.
 */
export function normalizeWithSpanMap(raw: string): NormalizedSpanMap {
  const len = raw.length;
  if (len === 0) return { norm: "", normToRawStart: null, normToRawEnd: null };

  let hasHighCode = false;
  let needsFold = false;
  for (let i = 0; i < len; i++) {
    const c = raw.charCodeAt(i);
    if (c >= 256) {
      hasHighCode = true;
      break;
    }
    if (LATIN1_FOLD[c] !== c) needsFold = true;
  }

  if (!hasHighCode) {
    if (!needsFold) {
      return { norm: raw, normToRawStart: null, normToRawEnd: null };
    }
    const out = new Array<number>(len);
    for (let i = 0; i < len; i++) {
      out[i] = LATIN1_FOLD[raw.charCodeAt(i)];
    }
    // Chunked String.fromCharCode avoids call-stack limits on long inputs
    if (len <= 4096) {
      return { norm: String.fromCharCode(...out), normToRawStart: null, normToRawEnd: null };
    }
    let s = "";
    for (let i = 0; i < len; i += 4096) {
      s += String.fromCharCode(...out.slice(i, i + 4096));
    }
    return { norm: s, normToRawStart: null, normToRawEnd: null };
  }

  // Slow path: preserve exact rawStart / rawEnd for NFD combining marks & Greek/math symbols
  let norm = "";
  const starts: number[] = [];
  const ends: number[] = [];

  for (let i = 0; i < len; i++) {
    const code = raw.charCodeAt(i);
    // Combining diacritic mark (0x0300..0x036f): attach to previous emitted char's end offset
    if (code >= 0x0300 && code <= 0x036f) {
      if (ends.length > 0) {
        ends[ends.length - 1] = i + 1;
      }
      continue;
    }
    if (code < 256) {
      norm += String.fromCharCode(LATIN1_FOLD[code]);
      starts.push(i);
      ends.push(i + 1);
      continue;
    }
    if (code === 0x03b2 || code === 0x0392) {
      // β / Β -> "beta"
      norm += "beta";
      for (let k = 0; k < 4; k++) {
        starts.push(i);
        ends.push(i + 1);
      }
      continue;
    }
    if (code === 0x2265) {
      norm += ">=";
      starts.push(i, i);
      ends.push(i + 1, i + 1);
      continue;
    }
    if (code === 0x2264) {
      norm += "<=";
      starts.push(i, i);
      ends.push(i + 1, i + 1);
      continue;
    }
    const folded = raw[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    for (let k = 0; k < folded.length; k++) {
      norm += folded[k];
      starts.push(i);
      ends.push(i + 1);
    }
  }

  return {
    norm,
    normToRawStart: Int32Array.from(starts),
    normToRawEnd: Int32Array.from(ends),
  };
}

/**
 * Backward-compatible Spanish clinical text normalization.
 */
export function normalizeNarrativeEs(raw: string): string {
  return normalizeWithSpanMap(String(raw ?? "")).norm;
}

// ============================================================================
// Stage 1: Clinical Tokenizer & Safe Inflectional Stemmer
// ============================================================================

interface NarrativeToken {
  readonly text: string;
  readonly stem: string;
  readonly start: number;
  readonly end: number;
  readonly clauseIdx: number;
  readonly hasDigit: boolean;
}

interface ClauseRange {
  readonly start: number;
  readonly end: number;
  readonly tokenStart: number;
  readonly tokenEnd: number;
}

const CLINICAL_LEMMA_MAP: Readonly<Record<string, string>> = {
  tosiendo: "tos",
  tosio: "tos",
  tose: "tos",
  expectorando: "expectoracion",
  expectora: "expectoracion",
  desaturando: "desaturacion",
  desatura: "desaturacion",
  empeorando: "empeoramiento",
  empeoro: "empeoramiento",
  empeora: "empeoramiento",
  descompensado: "descompensacion",
  descompensada: "descompensacion",
  caminando: "caminar",
  camina: "caminar",
  deambulando: "deambular",
  deambulacion: "deambular",
  vomitando: "vomito",
  vomitos: "vomito",
  vomita: "vomito",
  convulsionando: "convulsion",
  convulsiones: "convulsion",
  hinchados: "hinchado",
  hinchadas: "hinchado",
  hinchada: "hinchado",
  hinchazon: "hinchado",
  inflamados: "inflamado",
  inflamadas: "inflamado",
  inflamada: "inflamado",
  edemas: "edema",
  edematoso: "edema",
  edematosa: "edema",
  edematosos: "edema",
  edematosas: "edema",
  pies: "pie",
  tobillos: "tobillo",
  piernas: "pierna",
  pantorrillas: "pantorrilla",
  gemelos: "gemelo",
  ambas: "ambos",
  bilaterales: "bilateral",
  unilaterales: "unilateral",
  asimetrica: "asimetrico",
  asimetricos: "asimetrico",
  simetrica: "simetrico",
  simetricos: "simetrico",
  progresiva: "progresivo",
  progresivos: "progresivo",
  progresivas: "progresivo",
  subita: "subito",
  subitos: "subito",
  subitas: "subito",
  brusca: "brusco",
  bruscos: "brusco",
  repentina: "repentino",
  aguda: "agudo",
  agudos: "agudo",
  cronica: "cronico",
  cronicos: "cronico",
  purulenta: "purulento",
  purulentas: "purulento",
  purulentos: "purulento",
  mucopurulenta: "mucopurulento",
  verdosas: "verdoso",
  verdosa: "verdoso",
  verdes: "verde",
  amarillenta: "amarillento",
  amarilla: "amarillo",
  perifericos: "periferico",
  periferica: "periferico",
  perifericas: "periferico",
  febriles: "febril",
  sibilancia: "sibilancias",
  crepitante: "crepitantes",
  derecha: "derecho",
  izquierda: "izquierdo",
  alivia: "mejora",
  calma: "mejora",
  cede: "mejora",
  inferiores: "inferior",
  extremidades: "miembros",
  disneico: "disnea",
  disneica: "disnea",
};

const STEM_PROTECTED_TOKENS = new Set([
  "sepsis",
  "epoc",
  "sida",
  "dosis",
  "crisis",
  "ptosis",
  "hemoptisis",
  "hematemesis",
  "diuresis",
  "acidosis",
  "alcalosis",
  "cirrosis",
  "fibrosis",
  "necrosis",
  "trombosis",
  "estenosis",
  "psicosis",
  "paralisis",
  "midriasis",
  "miosis",
  "diaforesis",
  "cianosis",
  "asterixis",
  "equimosis",
  "anisocoria",
  "aplasia",
  "afasia",
  "ataxia",
  "anuria",
  "disuria",
  "poliuria",
  "oliguria",
  "melena",
  "disnea",
  "apnea",
  "ortopnea",
  "taquipnea",
  "polipnea",
  "cefalea",
  "ictericia",
  "ascitis",
  "meningitis",
  "pericarditis",
  "pancreatitis",
  "apendicitis",
  "colecistitis",
  "celulitis",
  "artritis",
  "hepatitis",
  "nefritis",
  "pielonefritis",
  "endocarditis",
  "miocarditis",
  "colangitis",
  "peritonitis",
  "sinusitis",
  "faringitis",
  "bronquitis",
  "epiglotitis",
  "dermatitis",
  "vasculitis",
  "hipotension",
  "hipertension",
  "hipoglucemia",
  "hiperglucemia",
  "hipokalemia",
  "hiperkalemia",
  "hiponatremia",
  "hipernatremia",
  "hipocalcemia",
  "hipercalcemia",
  "hipotermia",
  "hipertermia",
  "bradicardia",
  "taquicardia",
]);

function stemClinicalEs(tok: string): string {
  const mapped = CLINICAL_LEMMA_MAP[tok];
  if (mapped !== undefined) return mapped;
  if (tok.length < 6 || STEM_PROTECTED_TOKENS.has(tok)) return tok;
  const last = tok.charCodeAt(tok.length - 1);
  if (last === 115) {
    // Ends with 's' -> strip plural safely (avoid words ending in -is / -us)
    const prev = tok.charCodeAt(tok.length - 2);
    if (prev !== 105 && prev !== 117) {
      if (tok.endsWith("ces") && tok.length >= 6) return tok.slice(0, -3) + "z";
      if (tok.endsWith("es") && tok.length >= 7 && (tok.endsWith("ales") || tok.endsWith("ores") || tok.endsWith("ares"))) {
        return tok.slice(0, -2);
      }
      return tok.slice(0, -1);
    }
  }
  return tok;
}

/**
 * Tokenizes normalized text for both Phrase Trie indexing and narrative scanning.
 * Preserves decimal numbers (e.g. "38.5", "0.70"), ">72"/"<7", and "3+".
 */
function tokenizeClinicalEs(norm: string): {
  tokens: NarrativeToken[];
  clauses: ClauseRange[];
  digitTokenIndices: number[];
} {
  const tokens: NarrativeToken[] = [];
  const clauses: ClauseRange[] = [];
  const digitTokenIndices: number[] = [];

  const len = norm.length;
  let clauseIdx = 0;
  let clauseStart = 0;
  let clauseTokStart = 0;
  let i = 0;

  while (i < len) {
    const ch = norm.charCodeAt(i);
    if (isClauseBreakAt(norm, i)) {
      clauses.push({ start: clauseStart, end: i, tokenStart: clauseTokStart, tokenEnd: tokens.length });
      clauseIdx++;
      clauseStart = i + 1;
      clauseTokStart = tokens.length;
      i++;
      continue;
    }

    // Start of token: [a-z0-9] OR '>'/'<' followed immediately by a digit (e.g. ">72", ">220", "<7")
    const isComparisonNum = (ch === 62 || ch === 60) && i + 1 < len && isDigitCode(norm.charCodeAt(i + 1));
    if (isWordCharCode(ch) || isComparisonNum) {
      const start = i;
      let hasDigit = isDigitCode(ch);
      if (isComparisonNum) {
        i++;
        hasDigit = true;
      }
      let out = "";
      if (isComparisonNum) out += norm[start];
      while (i < len) {
        const c = norm.charCodeAt(i);
        if (isWordCharCode(c)) {
          if (isDigitCode(c)) hasDigit = true;
          out += norm[i];
          i++;
        } else if (
          (c === 46 || c === 44) && // '.' or ',' between digits (decimal number)
          i > start &&
          isDigitCode(norm.charCodeAt(i - 1)) &&
          i + 1 < len &&
          isDigitCode(norm.charCodeAt(i + 1))
        ) {
          out += ".";
          i++;
        } else if (c === 43 && i > start && isDigitCode(norm.charCodeAt(i - 1))) {
          // Trailing '+' after digit (e.g. "3+")
          out += "+";
          i++;
          break;
        } else {
          break;
        }
      }
      const end = i;
      if (hasDigit) digitTokenIndices.push(tokens.length);
      tokens.push({
        text: out,
        stem: hasDigit ? out : stemClinicalEs(out),
        start,
        end,
        clauseIdx,
        hasDigit,
      });
    } else {
      i++;
    }
  }

  clauses.push({ start: clauseStart, end: len, tokenStart: clauseTokStart, tokenEnd: tokens.length });
  return { tokens, clauses, digitTokenIndices };
}

function tokenizePhraseStrings(normPhrase: string): string[] {
  const out: string[] = [];
  const len = normPhrase.length;
  let i = 0;
  while (i < len) {
    const ch = normPhrase.charCodeAt(i);
    const isCmp = (ch === 62 || ch === 60) && i + 1 < len && isDigitCode(normPhrase.charCodeAt(i + 1));
    if (isWordCharCode(ch) || isCmp) {
      const start = i;
      if (isCmp) i++;
      let hasCommaDec = false;
      while (i < len) {
        const c = normPhrase.charCodeAt(i);
        if (isWordCharCode(c)) {
          i++;
        } else if (
          (c === 46 || c === 44) &&
          i > start &&
          isDigitCode(normPhrase.charCodeAt(i - 1)) &&
          i + 1 < len &&
          isDigitCode(normPhrase.charCodeAt(i + 1))
        ) {
          if (c === 44) hasCommaDec = true;
          i++;
        } else if (c === 43 && i > start && isDigitCode(normPhrase.charCodeAt(i - 1))) {
          i++;
          break;
        } else {
          break;
        }
      }
      const tok = normPhrase.slice(start, i);
      out.push(hasCommaDec ? tok.replace(",", ".") : tok);
    } else {
      i++;
    }
  }
  return out;
}

// ============================================================================
// Stage 2: Hoisted Static Patterns & Spanish ConText (ZERO lookbehinds!)
// ============================================================================

const LOOKBEHIND_DETECT_RE = /\(\?<[=!]/;

// Spanish ConText Scope Patterns (hoisted once, ZERO ES2018 lookbehinds)
const PSEUDO_NEGATION_RE =
  /\b(?:no\s+sol[oa](?:mente)?|sin\s+(?:mejoria|alivio|cambios?|respuesta|resolucion|causa\s+clara|explicacion)|no\s+(?:cede|calma|mejora|responde|descarta|se\s+descarta|excluye|se\s+excluye))\b/g;

const HYPOTHETICAL_SCOPE_RE =
  /\b(?:a\s+descartar|para\s+descartar|descartar|sospecha\s+de|probable|posible|d\/c|r\/o|diagnostico\s+diferencial\s+de)\b/g;

const FAMILY_HISTORY_SCOPE_RE =
  /\b(?:antecedentes?\s+(?:heredo)?familiares?\s+de|historia\s+familiar\s+de|madre\s+con|padre\s+con|herman[oa]\s+con|abuel[oa]\s+con|ahf)\b/g;

const REMOTE_PAST_SCOPE_RE =
  /\b(?:hace\s+\d+\s+anos?|en\s+(?:19|20)\d{2}|antecedente\s+remoto\s+de|secuela\s+de)\b/g;

const PATIENT_RETURN_RE =
  /\b(?:consulta\s+por|paciente\s+(?:presenta|refiere|con)|actualmente|hoy\s+(?:presenta|refiere|con)|pero\s+(?:presenta|refiere))\b/g;

const PRE_NEGATION_RE =
  /\b(?:sin(?:\s+antecedentes?\s+de|\s+evidencia\s+de|\s+historia\s+de)?|niega|negando|suspendio|no\s+(?:presenta|refiere|tiene|muestra|evidencia|se\s+evidencia|se\s+observa|impresiona|reporta|registra|cursa\s+con|hay|toma|recibe|usa|consume)|ausencia\s+de|carece\s+de|libre\s+de|negativ[oa]\s+para|descartad[oa]|excluid[oa]|ni|no)\b/g;

// Note: bare "con" is NOT a terminator! Only ", con" or "con presencia/hallazgo/evidencia de" terminates negation,
// preserving negation across "sin tos con esputo" and "niega edema con fovea".
const NEGATION_TERMINATOR_RE =
  /(?:,\s*con\b|\b(?:pero|aunque|sin\s+embargo|no\s+obstante|salvo|excepto|mientras\s+que|con\s+(?:presencia|hallazgo|evidencia)\s+de|presenta|refiere|evidencia|muestra|asociad[oa]\s+a|acompanad[oa]\s+de|ademas|cursa\s+con|consulta\s+por|toma|recibe|usa|en\s+tratamiento\s+con)\b)/g;

const POST_NEGATION_RE =
  /^\s*(?:es\s+|esta\s+|son\s+)?(?:ausente|ausentes|negativ[oa]s?|descartad[oa]s?|normal|normales|no\s+presente|no\s+evidenciad[oa])\b/;

const TELEGRAPHIC_NO_POSITIVE_VERB_RE =
  /^\s*(?:puede|logra|necesita|disfruta|despierta|responde|cede|calma|mejora|se\s+descarta|descarta|excluye|sol[oa])\b/;

const NUMERIC_VITAL_FOLLOW_RE = /^\s*(?:de\s+)?\d/;

// Demographics & Vitals (hoisted once — zero per-call allocation)
const AGE_RE = /\b(?:de\s+)?(\d{1,3})\s*(?:anos|a\b|yo\b)/g;
const AGE_DAYS_RE = /\b(?:(?:neonato|recien\s+nacid[oa]|rn|bebe|lactante|nino|nina)\s+(?:de\s+)?(\d{1,2})\s*(?:dias|horas)|(?:de\s+)?(\d{1,2})\s*(?:dias|horas|d)\s+de\s+(?:vida|edad|nacid[oa]))\b/g;
const AGE_WEEKS_RE = /\b(?:(?:neonato|recien\s+nacid[oa]|rn|bebe|lactante|nino|nina)\s+(?:de\s+)?(\d{1,2})\s*semanas|(?:de\s+)?(\d{1,2})\s*(?:semanas|sem)\s+de\s+(?:vida|edad))\b/g;
const AGE_MONTHS_RE = /\b(?:(?:bebe|lactante|nino|nina|infante)\s+(?:de\s+)?(\d{1,2})\s*meses|(?:de\s+)?(\d{1,2})\s*meses\s+de\s+(?:vida|edad))\b/g;
const NEONATE_CUE_RE = /\b(?:recien\s+nacid[oa]|neonato)\b/g;
const FEM_RE = /\b(?:mujer|femenin[oa]|paciente\s+femenina|senora|embarazada|gestante)\b/g;
const MALE_RE = /\b(?:varon|hombre|masculin[oa]|paciente\s+masculino|senor)\b/g;
const WT_RE = /\b(?:peso\s*(?:de|:)?\s*)?(\d{1,3}(?:[.,]\d)?)\s*kg\b/g;
const HT_RE = /\b(?:talla\s*(?:de|:)?\s*)?(\d{2,3})\s*cm\b/g;

const TEMP_RE = /\b(?:temp(?:eratura)?|t[°º]?|fiebre\s+de)\s*(?:de|:|=)?\s*(3[2-9]|4[0-3])(?:[.,](\d))?\s*(?:°?\s*c\b)?/g;
const SPO2_RE = /\b(?:spo2|sat(?:uracion)?(?:\s*o2)?)\s*(?:de|:|=|en)?\s*(\d{2,3})\s*%?/g;
const RR_RE = /\b(?:(?:fr|frecuencia\s+respiratoria)\s*(?:de|:|=)?\s*(\d{1,2})\s*(?:rpm)?|(\d{1,2})\s*rpm)\b/g;
const HR_RE = /\b(?:(?:fc|frecuencia\s+cardiaca|pulso)\s*(?:de|:|=)?\s*(\d{2,3})\s*(?:lpm)?|(\d{2,3})\s*lpm)\b/g;
const BP_RE = /\b(?:ta|pa|tension\s+arterial|presion\s+arterial|hta)\s*(?:de|:|=)?\s*(\d{2,3})\s*\/\s*(\d{2,3})\b/g;
const SBP_ONLY_RE = /\b(?:pas|sistolica)\s*(?:de|:|=)?\s*(\d{2,3})\b/g;
const GCS_RE = /\b(?:gcs|glasgow)\s*(?:de|:|=)?\s*(\d{1,2})(?:\s*\/\s*15)?\b/g;
const GLU_RE = /\b(?:glucemia|glicemia|hgt|glucosa\s+capilar|glucemia\s+capilar)\s*(?:de|:|=|en)?\s*(\d{2,4})\s*(?:mg\/?dl)?\b/g;
const LVEF_RE = /\bfevi\s*(?:de|:|=|en)?\s*(\d{2})\s*%?/i;
const ABG_PH_RE = /\bph\s*(?:de|:|=)?\s*(6[.,]\d{1,2}|7[.,]\d{1,2})\b/i;
const ABG_PACO2_RE = /\bpaco2\s*(?:de|:|=)?\s*(\d{2,3})\b/i;

// Multi-cue ALICIA Tempo patterns (hoisted)
interface TempoPattern {
  readonly tempoId: OnsetTempoId;
  readonly labelEs: string;
  readonly re: RegExp;
}

const TEMPO_EXPLICIT_AOC_RE =
  /\b(?:reagudizad[oa]|descompensad[oa]|exacerbacion|empeoramiento\s+agudo\s+de\s+su|sobre\s+su\s+(?:epoc|ic|insuficiencia)\s+basal)\b/i;

const TEMPO_BASELINE_PROGRESSIVE_RE =
  /\b(?:progresiv[oa]s?|gradual|paulatino|evolucion\s+cronica|de\s+larga\s+data|basal|hace\s+[1-8]\s*semanas?|hace\s+(?:[3-9]|\d{2})\s*meses)\b/i;

const TEMPO_ACUTE_INFLECTION_RE =
  /\b(?:empeoramiento\s+(?:subit[oa]|brusc[oa]|agud[oa]|repentin[oa]|rapido)|empeoro\s+(?:subitamente|bruscamente|hoy|ayer)|deterioro\s+(?:subit[oa]|brusc[oa]|agud[oa])|agudizacion(?:\s+subita|\s+brusca|\s+aguda)?)\b/i;

const TEMPO_PATTERNS: readonly TempoPattern[] = [
  {
    tempoId: "acute_on_chronic",
    labelEs: "Crónico reagudizado",
    re: TEMPO_EXPLICIT_AOC_RE,
  },
  {
    tempoId: "hyperacute_min",
    labelEs: "Hiperagudo (minutos)",
    re: /\b(?:inicio\s+subito|instalacion\s+subita|subitamente|bruscamente|de\s+golpe|hace\s+\d+\s*(?:min|minutos?|segundos?)|hace\s+[1234]\s*horas?)\b/i,
  },
  {
    tempoId: "acute_hours_days",
    labelEs: "Agudo (horas a <7 días)",
    re: /\b(?:hace\s+[1-6]\s*dias?|de\s+[1-6]\s*dias?|desde\s+ayer|(?:de\s+)?(?:24|36|48|72)\s*horas?|cuadro\s+agudo|evolucion\s+aguda|diarrea\s+aguda)\b/i,
  },
  {
    tempoId: "subacute_weeks",
    labelEs: "Subagudo (1–8 semanas)",
    re: /\b(?:hace\s+[1-8]\s*semanas?|desde\s+hace\s+(?:un|1|dos|2)\s*mes(?:es)?|evolucion\s+subaguda|hace\s+varias\s+semanas)\b/i,
  },
  {
    tempoId: "chronic_months",
    labelEs: "Crónico (>2–3 meses)",
    re: /\b(?:hace\s+(?:[3-9]|\d{2})\s*meses|de\s+larga\s+data|evolucion\s+cronica)\b/i,
  },
];

// Hoisted Antecedent Modifier patterns
interface ModifierCheck {
  readonly key: string;
  readonly val: boolean | string;
  readonly label: string;
  readonly insertText: string;
  readonly aliases: readonly string[];
  readonly re: RegExp;
}

const MODIFIER_CHECKS: readonly ModifierCheck[] = [
  {
    key: "obesity_bmi_ge_30",
    val: true,
    label: "Obesidad (IMC ≥30)",
    insertText: "obeso",
    aliases: ["obeso", "obesa", "obesidad", "imc 35"],
    re: /\b(?:obes[oa]|obesidad|imc\s*(?:de|:|=|>=|>)?\s*(?:3\d|4\d|5\d))\b/i,
  },
  {
    key: "pregnancy",
    val: true,
    label: "Embarazo",
    insertText: "embarazada",
    aliases: ["embarazada", "embarazo", "gestante", "gestacion"],
    re: /\b(?:embarazada|embarazo|gestante|gestacion)\b/i,
  },
  {
    key: "ckd_gfr_lt_30",
    val: true,
    label: "ERC avanzada (TFG <30)",
    insertText: "ERC avanzada",
    aliases: ["erc avanzada", "insuficiencia renal cronica", "hemodialisis", "dialisis", "tfg <30"],
    re: /\b(?:erc\s+avanzada|insuficiencia\s+renal\s+cronica|enfermedad\s+renal\s+cronica|en\s+dialisis|hemodialisis|tfg\s*<\s*30)\b/i,
  },
  {
    key: "atrial_fibrillation",
    val: true,
    label: "Fibrilación auricular",
    insertText: "fibrilación auricular",
    aliases: ["fibrilacion auricular", "fa cronica", "fa paroxistica", "fa persistente"],
    re: /\b(?:fibrilacion\s+auricular|fa\s+cronica|fa\s+paroxistica|fa\s+persistente)\b/i,
  },
  {
    key: "prior_antimicrobial_or_antifungal",
    val: true,
    label: "Antimicrobiano previo",
    insertText: "antibiótico previo",
    aliases: ["antibiotico previo", "antibioticos previos", "antimicrobiano previo"],
    re: /\b(?:antibiotico\s+previo|antibioticos\s+previos|recibio\s+antibiotico|tratamiento\s+antibiotico\s+previo|uso\s+previo\s+de\s+antibioticos?)\b/i,
  },
  {
    key: "host_immune_status",
    val: "severe_neutropenia_hsct",
    label: "Neutropenia / HSCT",
    insertText: "neutropenia febril tras quimioterapia",
    aliases: ["neutropenia", "neutropenico", "hsct", "trasplante medula", "quimioterapia intensiva"],
    re: /\b(?:neutropenia|neutropenic[oa]|trasplante\s+de\s+medula|hsct|leucemia\s+aguda|quimioterapia\s+intensiva)\b/i,
  },
  {
    key: "host_immune_status",
    val: "non_neutropenic_ic",
    label: "Inmunocomprometido",
    insertText: "inmunocomprometido",
    aliases: ["inmunocomprometido", "inmunodeprimido", "trasplantado renal", "corticoides cronicos"],
    re: /\b(?:inmunocomprometid[oa]|inmunocompromiso|inmunodeprimid[oa]|inmunodepresion|trasplantad[oa]\s+renal|corticoides\s+cronicos)\b/i,
  },
  {
    key: "host_immune_status",
    val: "immunocompetent",
    label: "Inmunocompetente",
    insertText: "inmunocompetente",
    aliases: ["inmunocompetente"],
    re: /\b(?:inmunocompetente)\b/i,
  },
];

// Built-in numeric test definitions (compiled once into anchor index)
interface BuiltinNumTestSpec {
  readonly testId: string;
  readonly labelPrefix: string;
  readonly unit: string;
  readonly prefixRe: string;
  readonly anchors: readonly string[];
  readonly min: number;
  readonly max: number;
}

const BUILTIN_NUM_TESTS: readonly BuiltinNumTestSpec[] = [
  { testId: "nt_probnp", labelPrefix: "NT-proBNP", unit: " pg/mL", prefixRe: "nt[\\s-]?pro[\\s-]?bnp|probnp", anchors: ["nt", "probnp", "bnp"], min: 1, max: 100000 },
  { testId: "serum_lactate_mmol", labelPrefix: "Lactato", unit: " mmol/L", prefixRe: "lactato|acido\\s+lactico", anchors: ["lactato", "lactico"], min: 0.2, max: 35 },
  { testId: "ddimer_age_adjusted", labelPrefix: "Dímero-D", unit: " ng/mL", prefixRe: "dimero[\\s-]?d|d[\\s-]?dimero?", anchors: ["dimero", "dimer"], min: 10, max: 50000 },
  { testId: "phq9_screen", labelPrefix: "PHQ-9", unit: " pts", prefixRe: "phq[\\s-]?9", anchors: ["phq", "phq9"], min: 0, max: 27 },
  { testId: "capillary_beta_hydroxybutyrate", labelPrefix: "β-hidroxibutirato", unit: " mmol/L", prefixRe: "beta[\\s-]?hidroxibutirato|beta[\\s-]?ohb|cetonemia", anchors: ["hidroxibutirato", "ohb", "cetonemia", "beta"], min: 0, max: 20 },
  { testId: "crp_or_procalcitonin", labelPrefix: "PCR", unit: " mg/L", prefixRe: "pcr|proteina\\s+c\\s+reactiva", anchors: ["pcr", "reactiva"], min: 0, max: 1000 },
];

// Built-in qualitative test regexes (only complex optional-word patterns; all disease literal rules go into Phrase Trie!)
const BUILTIN_QUAL_TEST_REGEXES: readonly CompiledQualRegex[] = [
  {
    testId: "ecg_12lead_ischemic_st_t",
    value: "st_elevation_or_new_lbbb",
    label: "ECG: Supradesnivel ST / BRIHH nuevo",
    re: /\b(?:supradesnivel\s+(?:del\s+)?(?:segmento\s+)?st|elevacion\s+(?:del\s+)?(?:segmento\s+)?st|iamcest|scacest)\b/i,
  },
  {
    testId: "ecg_12lead_ischemic_st_t",
    value: "st_depression_or_t_inversion",
    label: "ECG: Infradesnivel ST / T invertida",
    re: /\b(?:infradesnivel\s+(?:del\s+)?(?:segmento\s+)?st|depresion\s+(?:del\s+)?(?:segmento\s+)?st|inversion\s+(?:de\s+)?(?:onda\s+)?t)\b/i,
  },
  {
    testId: "ct_head_noncontrast_ich",
    value: "positive",
    label: "TC craneal: Hemorragia parenquimatosa",
    re: /\b(?:tc\s+(?:muestra|con)\s+(?:hemorragia|hematoma|sangrado)|hematoma\s+intraparenquimatoso|hemorragia\s+intraparenquimatosa|sangrado\s+intraparenquimatoso)\b/i,
    alsoSet: [["ct_head_noncontrast_stroke", "intracerebral_hemorrhage_detected"]],
  },
  {
    testId: "ct_head_noncontrast_stroke",
    value: "hyperdense_mca_or_early_ischemia",
    label: "TC craneal: Sin sangrado + signo ACM hiperdensa",
    re: /\b(?:acm\s+hiperdensa|arteria\s+cerebral\s+media\s+hiperdensa)\b/i,
    alsoSet: [["ct_head_noncontrast_ich", "negative"]],
  },
  {
    testId: "ct_head_noncontrast_stroke",
    value: "normal_early_or_hypodense_no_bleed",
    label: "TC craneal: Sin hemorragia aguda",
    re: /\b(?:tc\s+(?:craneal\s+|cerebral\s+)?sin\s+(?:hemorragia|sangrado|sangre)|tac\s+sin\s+(?:hemorragia|sangrado|sangre)|descarta\s+hemorragia\s+en\s+tc)\b/i,
    alsoSet: [["ct_head_noncontrast_ich", "negative"]],
  },
  {
    testId: "lung_ultrasound_b_lines",
    value: "positive",
    label: "Eco pulmonar: Líneas B bilaterales",
    re: /\b(?:lineas\s+b\s+(?:bilaterales|en\s+ecografia\s+pulmonar|pulmonares)|patron\s+intersticial\s+bilateral)\b/i,
    alsoSet: [["lung_ultrasound_b_lines_hfpef", "positive"]],
  },
  {
    testId: "lung_ultrasound_consolidation",
    value: "positive",
    label: "Eco pulmonar: Consolidación",
    re: /\b(?:consolidacion\s+en\s+eco|hepatizacion\s+pulmonar|broncograma\s+aereo\s+dinamico)\b/i,
  },
  {
    testId: "chest_xray_pa_lat",
    value: "positive",
    label: "Rx tórax: Consolidación / infiltrado",
    re: /\b(?:rx\s+(?:de\s+)?torax\s+con\s+(?:infiltrado|consolidacion)|infiltrado\s+alveolar|consolidacion\s+lobar)\b/i,
  },
  {
    testId: "mdq_bipolar_screen",
    value: "positive_ge_7_concurrent_impairment",
    label: "MDQ bipolar positivo",
    re: /\b(?:mdq\s+positivo|tamizaje\s+bipolar\s+positivo)\b/i,
  },
  {
    testId: "ctpa_pulmonary_angiography",
    value: "positive",
    label: "Angio-TC pulmonar: Positiva para TEP",
    re: /\b(?:angio[\s-]?tc\s+(?:pulmonar\s+)?positiva|defecto\s+de\s+relleno\s+en\s+arteria\s+pulmonar)\b/i,
  },
];

// Quick vital templates for Clinical IntelliSense
const VITAL_SUGGESTION_TEMPLATES: ReadonlyArray<{
  readonly id: string;
  readonly label_es: string;
  readonly insert_text_es: string;
  readonly aliases: readonly string[];
}> = [
  { id: "spo2_pct", label_es: "SpO2 (%) — Saturación O2", insert_text_es: "SpO2 ", aliases: ["spo2", "saturacion", "saturacion o2", "sat"] },
  { id: "sbp_mmhg", label_es: "TA (mmHg) — Tensión arterial", insert_text_es: "TA ", aliases: ["ta", "pa", "tension arterial", "presion arterial", "pas"] },
  { id: "temp_c", label_es: "Temp (°C) — Temperatura corporal", insert_text_es: "Temp ", aliases: ["temp", "temperatura"] },
  { id: "rr_bpm", label_es: "FR (rpm) — Frecuencia respiratoria", insert_text_es: "FR ", aliases: ["fr", "frecuencia respiratoria", "rpm"] },
  { id: "hr_bpm", label_es: "FC (lpm) — Frecuencia cardíaca", insert_text_es: "FC ", aliases: ["fc", "frecuencia cardiaca", "pulso", "lpm"] },
  { id: "gcs_total", label_es: "GCS (/15) — Escala de Glasgow", insert_text_es: "GCS ", aliases: ["gcs", "glasgow"] },
  { id: "capillary_glucose_mg_dl", label_es: "Glucemia capilar (mg/dL)", insert_text_es: "glucemia ", aliases: ["glucemia", "glicemia", "hgt", "glucosa capilar"] },
];

// ============================================================================
// High-Specificity Spanish Clinical Finding Rules (V11-hygienic, zero bare chest pain on ACS!)
// ============================================================================

const NARRATIVE_FINDING_RULES: readonly PhraseRule[] = [
  // Intrinsic negative clinical words
  { conceptId: "concept_fever", phrases: ["afebril", "apiretico", "apiretica", "normotermico", "normotermica"], intrinsicPolarity: "absent", allowNegation: false },
  { conceptId: "concept_hypotension", phrases: ["normotenso", "normotensa"], intrinsicPolarity: "absent", allowNegation: false },
  { conceptId: "concept_tachycardia", phrases: ["normocardico", "normocardica"], intrinsicPolarity: "absent", allowNegation: false },
  { conceptId: "concept_tachypnea", phrases: ["eupneico", "eupneica"], intrinsicPolarity: "absent", allowNegation: false },
  { conceptId: "concept_acute_confusion", phrases: ["lucido", "lucida", "vigil y orientado", "orientado en tiempo y espacio", "orientada en tiempo y espacio", "sensorio conservado"], intrinsicPolarity: "absent", allowNegation: false },
  { conceptId: "concept_focal_neuro_weakness", phrases: ["sin foco motor", "sin foco neurologico", "sin deficit focal"], intrinsicPolarity: "absent", allowNegation: false },

  // Shared canonical vital & systemic findings
  { conceptId: "concept_fever_refractory", phrases: ["fiebre refractaria", "fiebre neutropenica", "no responde a antibioticos", "fiebre >72", "fiebre de 4 dias pese a antibioticos"] },
  { conceptId: "concept_fever", phrases: ["fiebre alta", "fiebre", "picos febriles", "febril", "hipertermia", "chuchos de frio", "escalofrios febriles", "calentura"] },
  { conceptId: "concept_hypothermia", phrases: ["hipotermia", "temperatura baja", "sepsis fria"] },
  { conceptId: "concept_hypoxemia", phrases: ["hipoxemia", "desaturacion", "desaturando", "baja saturacion", "cianosis central", "cianosis", "falta de oxigeno"] },
  { conceptId: "concept_tachypnea", phrases: ["taquipnea severa", "taquipnea", "polipnea", "respiracion rapida", "respiracion agitada", "respiracion de kussmaul", "kussmaul"] },
  { conceptId: "concept_hypotension", phrases: ["hipotension arterial", "hipotension", "presion baja", "hipotenso", "hipotensa", "estado de shock", "en shock", "shock septico", "shock cardiogenico"] },
  { conceptId: "concept_tachycardia", phrases: ["taquicardia sinusal", "taquicardia", "pulso rapido", "palpitaciones rapidas"] },
  { conceptId: "concept_acute_confusion", phrases: ["confusion aguda", "confusion", "confuso", "confusa", "delirium", "desorientado", "desorientada", "obnubilado", "obnubilada", "sensorio alterado", "alteracion del sensorio", "deterioro del sensorio", "encefalopatia aguda", "somnoliento", "somnolienta", "estupor"] },
  { conceptId: "concept_hyperglycemia_ge_200", phrases: ["hiperglucemia", "glucemia alta", "glicemia alta", "azucar muy alto", "azucar alto", "hgt alto"] },

  // Respiratory / Pneumonia / COPD / PE / IPA
  { conceptId: "concept_pleuritic_chest_pain", phrases: ["dolor toracico pleuritico", "dolor pleuritico", "puntada de costado", "dolor al respirar", "dolor en puntada"] },
  { conceptId: "concept_hemoptysis", phrases: ["hemoptisis", "tos con sangre", "esputo hemoptoico", "expectoracion con sangre", "expectoracion hemoptoica"] },
  { conceptId: "focal_crackles_or_consolidation", phrases: ["crepitantes en base derecha", "crepitantes en base izquierda", "crepitantes focales", "crepitantes localizados", "rales focales", "rales en base", "soplo tubario", "sindrome de condensacion", "condensacion pulmonar", "matidez a la percusion", "egofonia"] },
  // Productive cough maps cleanly to calibrated coarse concept_productive_cough (targets CAP + AECOPD, subsumed by native findings)
  { conceptId: "concept_productive_cough", phrases: ["tos productiva", "tos con flema", "tos con esputo", "tos con moco", "tos esputo", "tos y esputo", "tos y flema", "tos con desgarro", "expectoracion mucopurulenta", "catarro purulento", "esputo", "flema"] },
  { conceptId: "nonproductive_cough", phrases: ["tos seca", "tos no productiva", "tos irritativa"] },
  { conceptId: "known_copd_or_smoking_biomass_history", phrases: ["antecedente de epoc", "epoc conocido", "epoc conocida", "epoc", "enfisema", "bronquitis cronica", "tabaquista pesado", "extabaquista", "fumador cronico", "fumadora cronica", "exposicion a humo de lena", "exposicion a biomasa", "humo de lena"] },
  { conceptId: "worsening_dyspnea_and_sputum_purulence", phrases: ["esputo purulento", "flema verde", "flema purulenta", "aumento de esputo", "aumento de la disnea basal", "aumento de disnea basal", "epoc exacerbado", "epoc reagudizado", "exacerbacion de epoc"] },
  { conceptId: "accessory_muscle_use_or_hypercapnic_drowsiness", phrases: ["uso de musculatura accesoria", "musculos accesorios", "tiraje intercostal", "tiraje supraclavicular", "flapping", "asterixis", "somnolencia hipercapnica", "fatiga respiratoria"] },

  // Cardiovascular: Heart Failure (HFrEF + HFpEF), ACS, Pericarditis, DVT, PE
  { conceptId: "concept_orthopnea", phrases: ["ortopnea", "ahogo al acostarse", "disnea en decubito", "duerme con almohadas", "duerme semisentado", "duerme semisentada"] },
  { conceptId: "concept_paroxysmal_nocturnal_dyspnea", phrases: ["disnea paroxistica nocturna", "ahogo nocturno", "se despierta ahogado", "se despierta ahogada", "dpn"] },
  { conceptId: "concept_elevated_jvp", phrases: ["ingurgitacion yugular", "reflujo hepatoyugular", "pvy elevada", "yugulares ingurgitadas"] },
  { conceptId: "s3_gallop", phrases: ["galope s3", "tercer ruido", "ritmo de galope", "ruido s3", "r3"] },
  { conceptId: "concept_pulmonary_crackles", phrases: ["crepitantes bilaterales", "crepitantes bibasales", "estertores crepitantes bilaterales", "estertores bibasales", "rales bilaterales", "rales bibasales", "edema agudo de pulmon", "edema pulmonar", "encharcado"] },
  { conceptId: "concept_peripheral_edema", phrases: ["edema bimaleolar", "edema en miembros inferiores", "edemas perifericos", "edema con fovea", "edema con godet", "tobillos hinchados", "piernas hinchadas", "aumento de peso rapido", "subio de peso"] },
  { conceptId: "atrial_fibrillation_or_cardiometabolic_phenotype", phrases: ["fibrilacion auricular", "arritmia completa por fa", "pulso irregularmente irregular", "hipertension de dificil control"] },
  // IMPORTANT: Bare "dolor toracico" / "dolor de pecho" REMOVED here — routed to coarse concept_chest_pain_unspecified + cc_chest_pain!
  { conceptId: "substernal_pressure_chest_pain", phrases: ["dolor toracico opresivo", "dolor precordial opresivo", "opresion precordial", "opresion toracica", "dolor opresivo en el pecho", "opresion en el pecho", "dolor retroesternal", "dolor precordial", "angina de pecho", "angina"] },
  { conceptId: "positional_pleuritic_chest_pain", phrases: ["dolor toracico que alivia al inclinarse hacia adelante", "dolor toracico que mejora al inclinarse hacia adelante", "dolor que alivia al inclinarse hacia adelante", "dolor que mejora al inclinarse hacia adelante"] },
  { conceptId: "radiating_chest_pain_both_arms", phrases: ["irradiado a ambos brazos", "irradia a ambos brazos", "irradiado a brazo izquierdo", "irradia a brazo", "irradiado a mandibula", "irradia a mandibula", "irradiado a hombro", "irradiado al cuello"] },
  { conceptId: "diaphoresis_autonomic", phrases: ["sudoracion fria", "diaforesis profusa", "diaforesis", "sudoracion profusa", "transpiracion fria"] },
  { conceptId: "exertional_angina_or_crescendo", phrases: ["angina en crescendo", "angina progresiva", "angina de esfuerzo", "dolor con esfuerzos"] },
  { conceptId: "nausea_vomiting_ischemic", phrases: ["nauseas con dolor toracico", "vomitos asociados al dolor precordial"] },
  { conceptId: "chest_wall_reproducible_tenderness", phrases: ["dolor reproducible a la palpacion", "dolor a la palpacion toracica", "palpacion costal dolorosa", "osteocondritis"] },
  { conceptId: "sudden_unexplained_dyspnea", phrases: ["disnea subita", "disnea brusca", "falta de aire subita", "falta de aire brusca", "ahogo subito"] },
  { conceptId: "syncope_or_rv_shock", phrases: ["sincope", "desmayo brusco", "perdida transitoria de conciencia", "colapso hemodinamico"] },
  { conceptId: "active_cancer_immobilization_or_prior_vte", phrases: ["cirugia de rodilla", "cirugia de cadera", "cirugia ortopedica", "postoperatorio reciente"] },

  // Sepsis & Bacterial Meningitis
  { conceptId: "suspected_or_documented_infection_focus", phrases: ["foco infeccioso", "sospecha de infeccion", "infeccion urinaria", "celulitis", "absceso", "colangitis", "peritonitis", "sospecha de sepsis", "infeccion respiratoria"] },
  { conceptId: "mottled_skin_cap_refill_gt_3s", phrases: ["piel moteada", "livideces", "relleno capilar prolongado", "relleno capilar >3", "relleno capilar lento", "hipoperfusion periferica", "extremidades frias"] },
  { conceptId: "nuchal_rigidity_meningismus", phrases: ["rigidez de nuca", "rigidez nucal", "cuello duro", "signos meningeos", "meningismo"] },
  { conceptId: "severe_acute_headache_photophobia", phrases: ["cefalea con fotofobia", "fotofobia", "cefalea intensa", "dolor de cabeza intenso", "cefalea holocraneana"] },
  { conceptId: "petechial_purpuric_rash", phrases: ["petequias", "rash purpurico", "lesiones purpuricas", "purpura", "manchas petequiales"] },
  { conceptId: "kernig_or_brudzinski_sign", phrases: ["signo de kernig", "signo de brudzinski", "kernig positivo", "brudzinski positivo", "kernig", "brudzinski"] },
  { conceptId: "focal_neuro_deficit_or_new_seizure", phrases: ["crisis convulsiva nueva", "convulsion de inicio reciente", "deficit focal febril"] },

  // DKA
  { conceptId: "polyuria_polydipsia_dehydration", phrases: ["poliuria y polidipsia", "poliuria", "polidipsia", "orina mucho"] },
  { conceptId: "nausea_vomiting_abdominal_pain_dka", phrases: ["dolor abdominal y vomitos", "nauseas y vomitos", "dolor abdominal difuso", "aliento cetonico", "aliento frutado"] },

  // Neurology: Stroke (AIS + ICH) & Convulsive Status Epilepticus
  { conceptId: "concept_focal_neuro_weakness", phrases: ["hemiparesia derecha", "hemiparesia izquierda", "hemiparesia", "hemiplejia", "plejia braquiocrural", "caida del brazo", "debilidad unilateral", "debilidad de brazo", "debilidad en mitad del cuerpo", "perdida de fuerza en brazo", "paralisis de brazo"] },
  { conceptId: "concept_facial_droop", phrases: ["asimetria facial", "paresia facial", "paralisis facial central", "boca torcida", "desviacion de la comisura labial", "comisura labial desviada"] },
  { conceptId: "concept_speech_deficit", phrases: ["afasia de expresion", "afasia global", "afasia", "disartria", "habla arrastrada", "dificultad para hablar", "no puede hablar", "lenguaje incoherente"] },
  { conceptId: "sudden_visual_field_cut_or_ataxia", phrases: ["hemianopsia", "perdida visual subita", "ataxia subita", "diplopia subita", "vertigo central"] },
  { conceptId: "known_onset_or_last_known_well_lt_4_5h", phrases: ["ventana trombolitica", "hace menos de 4 horas", "ultima vez visto normal hace"] },
  { conceptId: "concept_thunderclap_headache", phrases: ["cefalea en trueno", "cefalea explosiva", "peor dolor de cabeza de su vida", "cefalea subita con vomitos", "cefalea subita intensa"] },
  { conceptId: "severe_hypertension_sbp_gt_220", phrases: ["crisis hipertensiva severa", "emergencia hipertensiva", "hipertension severa", "pas mayor a 220", "pas >220"] },
  { conceptId: "continuous_gtc_ge_5min", phrases: ["convulsion continua", "convulsionando hace", "convulsion tonico clonica", "crisis tonico clonica", "estatus epileptico", "status epileptico", "convulsiones repetidas", "convulsion"] },
  { conceptId: "unresponsive_coma_post_motor", phrases: ["en coma", "coma profundo", "no despierta", "sin respuesta a estimulos", "estado postictal prolongado"] },
  { conceptId: "lateral_tongue_biting_cyanosis", phrases: ["mordedura lateral de lengua", "mordedura de lengua", "se mordio la lengua"] },
  { conceptId: "airway_hypoxia_autonomic_instability", phrases: ["compromiso de via aerea", "via aerea no protegida", "inestabilidad autonomica"] },

  // Psychiatry: MDD & Bipolar Disorder
  { conceptId: "concept_depressed_mood", phrases: ["animo deprimido", "estado de animo deprimido", "tristeza persistente", "tristeza profunda", "tristeza", "animo bajo", "llanto facil", "se siente deprimido", "se siente deprimida", "episodio depresivo", "depresion"] },
  { conceptId: "anhedonia_2w", phrases: ["anhedonia", "perdida de interes", "perdida de placer", "no disfruta", "sin ganas de nada", "apatia marcada"] },
  { conceptId: "concept_suicidal_ideation", phrases: ["ideacion suicida", "ideas suicidas", "plan suicida", "intento de suicidio", "intento autolitico", "ideas de muerte", "quiere matarse", "autolesion", "riesgo suicida"] },
  { conceptId: "sleep_appetite_energy_disturbance", phrases: ["insomnio de conciliacion", "insomnio", "hipersomnia", "fatiga cronica", "perdida de apetito", "bajo de peso", "astenia marcada"] },
  { conceptId: "concept_psychotic_features", phrases: ["delirios megalomaniacos", "delirios de culpa", "delirios", "alucinaciones auditivas", "alucinaciones", "sintomas psicoticos", "psicosis", "catatonia", "mutismo"] },
  { conceptId: "prior_or_current_mania_hypomania", phrases: ["antecedente de mania", "antecedente de hipomania", "episodio previo de mania", "episodio de mania", "episodio maniaco", "hipomania", "mania", "euforia anormal", "animo expansivo", "antecedente bipolar"] },
  { conceptId: "decreased_need_for_sleep_grandiosity", phrases: ["disminucion de la necesidad de sueno", "menor necesidad de sueno", "duerme 2 horas", "duerme 3 horas", "no necesita dormir", "no duerme y tiene energia", "grandiosidad", "ideas de grandeza"] },
  { conceptId: "pressured_speech_racing_thoughts_impulsivity", phrases: ["verborrea", "habla apresurada", "habla muy rapido", "fuga de ideas", "taquipsiquia", "gastos impulsivos", "conductas impulsivas", "desinhibicion"] },
];

// ============================================================================
// PASCAL-Rx Drug Lexicon (built once at module load)
// ============================================================================

interface DrugAliasEntry {
  readonly drugId: string;
  readonly nameEs: string;
  readonly terms: readonly string[];
}

function buildDrugLexicon(): DrugAliasEntry[] {
  const extraSpanishAliases: Readonly<Record<string, readonly string[]>> = {
    acetaminophen: ["paracetamol", "acetaminofen"],
    apixaban: ["apixaban", "eliquis"],
    ibuprofen: ["ibuprofeno", "aines", "aine"],
    valproate: ["acido valproico", "valproato", "divalproato", "depakote"],
    phenytoin: ["fenitoina", "difenilhidantoina"],
    calcium_carbonate: ["carbonato de calcio", "calcio oral", "suplemento de calcio"],
    fentanyl: ["fentanilo", "fentanyl"],
    rifampin: ["rifampicina", "rifampin"],
    omeprazole: ["omeprazol"],
    venlafaxine: ["venlafaxina"],
    paroxetine: ["paroxetina"],
    quetiapine: ["quetiapina"],
    furosemide: ["furosemida"],
    spironolactone: ["espironolactona"],
    meropenem: ["meropenem"],
    linezolid: ["linezolid"],
    amiodarone: ["amiodarona"],
    simvastatin: ["simvastatina"],
    atorvastatin: ["atorvastatina"],
    rosuvastatin: ["rosuvastatina"],
    tamoxifen: ["tamoxifeno"],
    clarithromycin: ["claritromicina"],
    doxycycline: ["doxiciclina"],
    levofloxacin: ["levofloxacino", "levofloxacina"],
    ciprofloxacin: ["ciprofloxacino", "ciprofloxacina"],
    voriconazole: ["voriconazol"],
    isavuconazole: ["isavuconazol"],
    posaconazole_susp: ["posaconazol"],
    ondansetron: ["ondansetron"],
    amlodipine: ["amlodipino", "amlodipina"],
  };

  return Object.entries(PASCAL_RX_DRUG_CATALOG).map(([drugId, info]) => {
    const terms = new Set<string>([
      normalizeNarrativeEs(info.name_es),
      normalizeNarrativeEs(drugId.replace(/_/g, " ")),
      ...(extraSpanishAliases[drugId] ?? []),
    ]);
    return {
      drugId,
      nameEs: info.name_es,
      terms: Array.from(terms).filter((t) => t.length >= 4),
    };
  });
}

const DRUG_LEXICON: readonly DrugAliasEntry[] = buildDrugLexicon();

// ============================================================================
// Compositional Semantic Word-Groups (Stage 2 Frame Rules)
// ============================================================================

const G_DYSPNEA = new Set(["disnea", "ahogo", "sofoco", "sofocacion", "asfixia"]);
const G_COUGH = new Set(["tos"]);
const G_SPUTUM = new Set(["esputo", "flema", "expectoracion", "desgarro", "catarro", "secreciones", "moco"]);
const G_EDEMA = new Set(["edema", "hinchado", "inflamado", "godet", "fovea", "tumefaccion", "anasarca"]);
const G_LOWER_LIMB = new Set(["pie", "tobillo", "maleolo", "maleolar", "bimaleolar", "pierna", "pantorrilla", "gemelo", "pretibial", "mmii", "eeii", "podal", "pedio"]);
const G_PLURAL_LOWER_LIMB_RAW = new Set(["pies", "tobillos", "piernas", "pantorrillas", "mmii", "eeii", "bimaleolar"]);
const G_BILATERAL = new Set(["ambos", "bilateral", "bimaleolar", "simetrico", "periferico", "declive", "bilat"]);
const G_UNILATERAL = new Set(["unilateral", "asimetrico", "derecho", "izquierdo", "mid", "mii"]);
const G_LIMITATION = new Set(["limitacion", "dificultad", "alteracion", "trastorno", "incapacidad", "imposibilidad", "inestabilidad", "torpeza", "lentitud", "perdida"]);
const G_GAIT = new Set(["marcha", "caminar", "deambular", "bipedestacion", "equilibrio"]);
const G_WORSENING = new Set(["empeoramiento", "deterioro", "agravamiento", "agudizacion", "reagudizacion", "descompensacion", "exacerbacion", "recrudecimiento"]);
const G_SUDDEN = new Set(["subito", "brusco", "repentino", "abrupto"]);

// Concept -> Chief Complaint deterministic hint mapping
const CONCEPT_TO_CC_HINT: Readonly<Record<string, string>> = {
  concept_chest_pain_unspecified: "cc_chest_pain",
  substernal_pressure_chest_pain: "cc_chest_pain",
  concept_pleuritic_chest_pain: "cc_chest_pain",
  positional_pleuritic_chest_pain: "cc_chest_pain",
  abrupt_tearing_chest_back_pain: "cc_chest_pain",
  concept_dyspnea_progressive: "cc_dyspnea_respiratory",
  concept_acute_worsening_dyspnea: "cc_dyspnea_respiratory",
  concept_productive_cough: "cc_dyspnea_respiratory",
  concept_cough_unspecified: "cc_dyspnea_respiratory",
  concept_orthopnea: "cc_dyspnea_respiratory",
  concept_paroxysmal_nocturnal_dyspnea: "cc_dyspnea_respiratory",
  concept_wheezing_bronchospasm: "cc_dyspnea_respiratory",
  sudden_unexplained_dyspnea: "cc_dyspnea_respiratory",
  concept_bilateral_peripheral_edema: "cc_edema_congestion",
  concept_peripheral_edema: "cc_edema_congestion",
  concept_elevated_jvp: "cc_edema_congestion",
  concept_fever: "cc_fever_infection",
  concept_fever_refractory: "cc_fever_infection",
  concept_focal_neuro_weakness: "cc_headache_focal_neuro",
  concept_facial_droop: "cc_headache_focal_neuro",
  concept_speech_deficit: "cc_headache_focal_neuro",
  concept_thunderclap_headache: "cc_headache_focal_neuro",
  continuous_gtc_ge_5min: "cc_seizure_altered_mental",
  concept_acute_confusion: "cc_seizure_altered_mental",
  concept_depressed_mood: "cc_mood_suicidal",
  concept_suicidal_ideation: "cc_mood_suicidal",
  // Urinary & Flank Pain
  concept_dysuria_luts: "cc_urinary_flank_pain",
  concept_dysuria_flank_pain: "cc_urinary_flank_pain",
  concept_hematuria: "cc_urinary_flank_pain",
  concept_oliguria_anuria: "cc_urinary_flank_pain",
  // Abdominal & GI Pain
  concept_abdominal_pain_acute: "cc_abdominal_gi_pain",
  concept_peritoneal_rebound_guarding: "cc_abdominal_gi_pain",
  concept_nausea_vomiting: "cc_abdominal_gi_pain",
  concept_diarrhea_acute: "cc_abdominal_gi_pain",
  concept_jaundice_icterus: "cc_abdominal_gi_pain",
  concept_gi_bleeding_hematemesis_melena: "cc_abdominal_gi_pain",
  // Obstetric & Gynecologic
  concept_vaginal_bleeding_pelvic_pain: "cc_obstetric_gynecologic",
};

function catToDictCategory(cat: ExplorerConceptCatalogEntry): SemiologyDictionaryCategory {
  if (cat.kind === "test") return "diagnostic_test";
  if (cat.semiology_layer === "objective_vitals") return "vital_sign";
  if (cat.semiology_layer === "objective_physical_exam") return "physical_sign";
  return "symptom";
}

// ============================================================================
// Index Builder Helpers (Trie, Numeric Anchors, CSR Postings, 3-grams)
// ============================================================================

function insertPhraseIntoTrie(
  root: PhraseTrieNode,
  tokens: readonly string[],
  payload: TriePayload,
): number {
  if (tokens.length === 0) return 0;
  // Insert exact path
  let node = root;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!node.exact) node.exact = new Map();
    let child = node.exact.get(t);
    if (!child) {
      child = {};
      node.exact.set(t, child);
    }
    node = child;
  }
  if (!node.payloads) node.payloads = [];
  if (!node.payloads.some((p) => p.kind === payload.kind && p.id === payload.id && p.value === payload.value && p.intrinsicPolarity === payload.intrinsicPolarity)) {
    node.payloads.push(payload);
  }

  // Insert stemmed fallback path when any token differs from its clinical stem (for findings/qual_test only, not drugs or noop_shield)
  if (payload.kind !== "drug" && payload.kind !== "noop_shield") {
    let anyDiff = false;
    const stemmed = new Array<string>(tokens.length);
    for (let i = 0; i < tokens.length; i++) {
      const s = stemClinicalEs(tokens[i]);
      stemmed[i] = s;
      if (s !== tokens[i]) anyDiff = true;
    }
    if (anyDiff) {
      let sNode = root;
      for (let i = 0; i < stemmed.length; i++) {
        const st = stemmed[i];
        if (!sNode.stem) sNode.stem = new Map();
        let child = sNode.stem.get(st);
        if (!child) {
          child = {};
          sNode.stem.set(st, child);
        }
        sNode = child;
      }
      if (!sNode.payloads) sNode.payloads = [];
      const stemPayload: TriePayload = { ...payload, matchTier: 1 };
      if (!sNode.payloads.some((p) => p.kind === stemPayload.kind && p.id === stemPayload.id && p.value === stemPayload.value)) {
        sNode.payloads.push(stemPayload);
      }
    }
  }
  return tokens.length;
}

/**
 * Splits a regex string by top-level `|` (respecting parentheses depth).
 */
function splitTopLevelAlternation(pattern: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let escaped = false;
  let inClass = false;
  let start = 0;
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (ch === "[") {
      inClass = true;
      continue;
    }
    if (ch === "]") {
      inClass = false;
      continue;
    }
    if (inClass) continue;
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === "|" && depth === 0) {
      parts.push(pattern.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(pattern.slice(start));
  return parts;
}

/**
 * Extracts guaranteed mandatory anchor tokens for a `prefix_re` so numeric tests
 * only execute when one of their anchor tokens precedes a digit.
 * Returns null if any alternation branch lacks a guaranteed static anchor (falls back to unanchored).
 */
function extractNumericAnchors(prefixRe: string): string[] | null {
  const branches = splitTopLevelAlternation(prefixRe.trim());
  const anchors = new Set<string>();

  const extractFromBranch = (branch: string): string[] | null => {
    let s = branch.trim();
    // Unwrap enclosing single non-capturing group `(?:...)` if NOT optional
    if (s.startsWith("(?:") && s.endsWith(")")) {
      // Check balanced
      let depth = 0;
      let wrapsWhole = true;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === "\\" && i + 1 < s.length) {
          i++;
          continue;
        }
        if (s[i] === "(") depth++;
        else if (s[i] === ")") {
          depth--;
          if (depth === 0 && i < s.length - 1) {
            wrapsWhole = false;
            break;
          }
        }
      }
      if (wrapsWhole) {
        const inner = s.slice(3, -1);
        const subBranches = splitTopLevelAlternation(inner);
        if (subBranches.length > 1) {
          const allSub: string[] = [];
          for (const sb of subBranches) {
            const subRes = extractFromBranch(sb);
            if (!subRes) return null;
            allSub.push(...subRes);
          }
          return allSub;
        }
        s = inner;
      }
    }

    // Strip optional parenthesized groups `(?:...)?` iteratively
    let prev = "";
    while (prev !== s) {
      prev = s;
      s = s.replace(/\(\?:[^()]*\)\?/g, " ");
    }

    // If a remaining mandatory `(?:a|b)` group exists without trailing `?`, check if outside has a literal anchor first
    const outsideNoGroups = s.replace(/\([^()]*\)[?*+]?/g, " ");
    const cleanOutside = outsideNoGroups
      .replace(/\\[sbdwSBDW][+*?]*/g, " ")
      .replace(/\\(.)/g, "$1")
      .replace(/\[[^\]]*\][+*?]?/g, " ");

    const literalMatches: string[] = [];
    let cur = "";
    for (let i = 0; i < cleanOutside.length; i++) {
      const ch = cleanOutside[i];
      const next = cleanOutside[i + 1];
      const code = ch.toLowerCase().charCodeAt(0);
      if (isWordCharCode(code)) {
        // Skip optional single char like `s?`
        if (next === "?" || next === "*") {
          if (cur.length >= 2) literalMatches.push(cur.toLowerCase());
          cur = "";
          i++;
          continue;
        }
        cur += ch.toLowerCase();
      } else {
        if (cur.length >= 2) literalMatches.push(cur.toLowerCase());
        cur = "";
      }
    }
    if (cur.length >= 2) literalMatches.push(cur.toLowerCase());

    if (literalMatches.length > 0) {
      // Pick the longest mandatory literal token as anchor for this branch
      literalMatches.sort((a, b) => b.length - a.length);
      return [literalMatches[0]];
    }

    // Otherwise check if there is a mandatory non-optional `(?:a|b)` inside the branch
    const grpM = /\(\?:([^()]+)\)(?![?*])/.exec(s);
    if (grpM) {
      const subs = splitTopLevelAlternation(grpM[1]);
      const subAnchors: string[] = [];
      for (const sb of subs) {
        const res = extractFromBranch(sb);
        if (!res) return null;
        subAnchors.push(...res);
      }
      return subAnchors.length > 0 ? subAnchors : null;
    }

    return null;
  };

  for (const b of branches) {
    const res = extractFromBranch(b);
    if (!res || res.length === 0) return null;
    for (const a of res) anchors.add(a);
  }
  return anchors.size > 0 ? Array.from(anchors) : null;
}

const SETTING_BIT: Readonly<Record<CareSettingDx, number>> = {
  outpatient: 1,
  emergency: 2,
  ward: 4,
  icu: 8,
};

function settingToBit(s: CareSettingDx | undefined): number {
  return s ? (SETTING_BIT[s] ?? 15) : 15;
}

function buildSettingMaskForConcept(
  c: ExplorerConceptCatalogEntry,
  diseases: DiseaseCubeV2["diseases"],
): number {
  let mask = 0;
  const targets = [
    ...Object.keys(c.disease_targets ?? {}),
    ...Object.keys(c.coarse_evidence_targets ?? {}),
  ];
  if (targets.length === 0) return 15;
  for (const did of targets) {
    const d = diseases[did];
    if (!d) continue;
    for (const s of Object.keys(d.pretest_priors_by_setting ?? {})) {
      if (s === "outpatient") mask |= 1;
      else if (s === "emergency") mask |= 2;
      else if (s === "ward") mask |= 4;
      else if (s === "icu") mask |= 8;
    }
  }
  return mask || 15;
}

function cmpStr(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function chooseCleanInsertText(
  kind: "finding" | "test",
  conceptId: string,
  labelEs: string,
  preferredPhrases: readonly string[],
  numericPrefixHint: string | null,
): string {
  if (kind === "test" && numericPrefixHint) {
    return `${numericPrefixHint} `;
  }
  // Prefer a short, natural Spanish phrase that round-trips cleanly through parseClinicalNarrative!
  let best: string | null = null;
  let bestPen = 1e9;
  for (let i = 0; i < preferredPhrases.length; i++) {
    const p = preferredPhrases[i].trim();
    if (p.length < 3 || p.length > 52) continue;
    const pen = p.length < 6 ? 40 : p.length > 34 ? p.length : p.length * 0.4;
    if (pen < bestPen || (pen === bestPen && best !== null && p < best)) {
      bestPen = pen;
      best = p;
    }
  }
  if (best !== null) return best;
  // Fallback: strip parenthetical qualifiers from label_es
  const stripped = labelEs.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  return stripped || conceptId.replace(/_/g, " ");
}

function parseLocaleFloat(s: string): number {
  return Number(s.replace(",", "."));
}

// ============================================================================
// WeakMap-Cached Unified Narrative + IntelliSense Compiler
// ============================================================================

// Bare disease names / overly broad tags that MUST NOT auto-trigger high-LR disease-native findings
// from free text (they remain fully discoverable in `suggestClinicalTerms` autocomplete!).
const BARE_DISEASE_NAME_AUTO_BLOCKLIST = new Set([
  "malaria",
  "paludismo",
  "migrana",
  "pericarditis",
  "diseccion",
  "neumotorax",
  "urticaria",
  "dolor lumbar",
  "epilepsia",
  "neumonia",
  "meningitis",
  "apendicitis",
  "pancreatitis",
  "anafilaxia",
  "cirrosis",
]);

const NARRATIVE_INDEX_CACHE = new WeakMap<DiseaseCubeV2, CompiledNarrativeIndex>();

function isCompiledCubeIndex(obj: unknown): obj is CompiledCubeIndex {
  return Boolean(obj && typeof obj === "object" && "catalog" in obj && "catById" in obj && "diseasesBySetting" in obj);
}

function countKeysFast(obj: Record<string, unknown>): number {
  let n = 0;
  for (const _ in obj) n++;
  return n;
}

/**
 * Compiles the unified zero-dependency Narrative + Clinical IntelliSense index once per cube
 * (WeakMap-cached). Runs in ~3–5 ms at N=218 and fast cold boot at N=1,211.
 */
export function compileNarrativeIndex(
  cube: DiseaseCubeV2,
  opts?: CompileNarrativeIndexOptions | CompiledCubeIndex | null,
): CompiledNarrativeIndex {
  const diseases = cube.diseases ?? {};
  const dCount = countKeysFast(diseases);
  const cubeVersion = String(cube.cube_version ?? "unknown");

  const cached = NARRATIVE_INDEX_CACHE.get(cube);
  if (cached && cached.disease_count === dCount && cached.cube_version === cubeVersion) {
    return cached;
  }

  const providedCubeIdx = isCompiledCubeIndex(opts) ? opts : opts?.compiledCubeIndex ?? null;
  const compiledCubeIdx = getOrCompileCubeIndex(cube, providedCubeIdx);
  const catalog = compiledCubeIdx.catalog;

  // Map native "did:nid" -> canonical concept_id
  const nativeFindingToCid = new Map<string, string>();
  const nativeTestToCid = new Map<string, string>();
  const coarseConceptIds = new Set<string>();
  for (const c of catalog) {
    if (c.granularity === "coarse_symptom") coarseConceptIds.add(c.concept_id);
    for (const [did, nid] of Object.entries(c.disease_targets)) {
      if (c.kind === "finding") nativeFindingToCid.set(`${did}:${nid}`, c.concept_id);
      else nativeTestToCid.set(`${did}:${nid}`, c.concept_id);
    }
  }

  // Track raw preferred phrases per concept (for guaranteed round-trip `insert_text_es`)
  const rawPhrasesByCid = new Map<string, string[]>();
  const testNumLabelHintByCid = new Map<string, string>();
  const addRawHint = (cid: string, rawPhrase: string) => {
    const p = rawPhrase.trim();
    if (p.length < 3) return;
    let arr = rawPhrasesByCid.get(cid);
    if (!arr) {
      arr = [];
      rawPhrasesByCid.set(cid, arr);
    }
    if (arr.length < 16) arr.push(p);
  };

  const phraseTrie: PhraseTrieNode = {};
  let maxPhraseTokens = 1;
  let phraseCount = 0;
  let ruleOrderSeq = 0;

  const pushTrie = (rawPhrase: string, payload: TriePayload) => {
    const normP = normalizeNarrativeEs(rawPhrase).trim();
    if (normP.length < 2) return;
    const toks = tokenizePhraseStrings(normP);
    if (toks.length === 0) return;
    const depth = insertPhraseIntoTrie(phraseTrie, toks, payload);
    if (depth > maxPhraseTokens) maxPhraseTokens = depth;
    phraseCount++;
  };

  // 1. Insert curated base NARRATIVE_FINDING_RULES
  for (const rule of NARRATIVE_FINDING_RULES) {
    if (!compiledCubeIdx.catById.has(rule.conceptId)) continue;
    const cat = compiledCubeIdx.catById.get(rule.conceptId);
    const payload: TriePayload = {
      kind: "finding",
      id: rule.conceptId,
      labelEs: cat?.label_es ?? rule.conceptId,
      value: rule.intrinsicPolarity ?? "present",
      intrinsicPolarity: rule.intrinsicPolarity ?? "present",
      allowNegation: rule.allowNegation !== false,
      matchTier: 3,
      ruleOrder: ruleOrderSeq++,
    };
    for (const p of rule.phrases) {
      if (rule.intrinsicPolarity !== "absent") addRawHint(rule.conceptId, p);
      pushTrie(p, payload);
    }
  }

  // 2. Insert declarative shared_concepts phrases (including our 7 coarse concepts!)
  const ec = cube.explorer_concepts as (DiseaseCubeV2["explorer_concepts"] & {
    readonly shared_concepts?: ReadonlyArray<{
      readonly concept_id: string;
      readonly narrative_phrases_es?: readonly string[];
      readonly narrative_intrinsic_absent_es?: readonly string[];
    }>;
  }) | undefined;

  for (const sc of ec?.shared_concepts ?? []) {
    const cat = compiledCubeIdx.catById.get(sc.concept_id);
    if (!cat) continue;
    const scOrder = ruleOrderSeq++;
    for (const p of sc.narrative_phrases_es ?? []) {
      const normP = normalizeNarrativeEs(p).trim();
      if (normP.length < 3) continue;
      addRawHint(sc.concept_id, p);
      pushTrie(p, {
        kind: "finding",
        id: sc.concept_id,
        labelEs: cat.label_es,
        value: "present",
        intrinsicPolarity: "present",
        allowNegation: true,
        matchTier: 3,
        ruleOrder: scOrder,
      });
    }
    const scAbsOrder = ruleOrderSeq++;
    for (const p of sc.narrative_intrinsic_absent_es ?? []) {
      const normP = normalizeNarrativeEs(p).trim();
      if (normP.length < 3) continue;
      pushTrie(p, {
        kind: "finding",
        id: sc.concept_id,
        labelEs: cat.label_es,
        value: "absent",
        intrinsicPolarity: "absent",
        allowNegation: false,
        matchTier: 3,
        ruleOrder: scAbsOrder,
      });
    }
  }

  // 3. Collect disease declarative findings, qualitative tests (into Trie!), and numeric tests (into Anchor Index!)
  // NOTE: Fallback #3 (`colloquial_synonyms_es` auto-extraction) is PERMANENTLY REMOVED for clinical safety!
  const numTestsByAnchor = new Map<string, CompiledNumTest[]>();
  const unanchoredNumTests: CompiledNumTest[] = [];
  let numTestUid = 0;

  const registerNumTest = (
    testId: string,
    labelPrefix: string,
    unit: string,
    prefixRe: string,
    min: number,
    max: number,
    explicitAnchors?: readonly string[],
  ) => {
    if (!compiledCubeIdx.catById.has(testId)) return;
    if (LOOKBEHIND_DETECT_RE.test(prefixRe)) return; // V11 iOS Safari zero-lookbehind gate
    const numCapture = min < 0 ? "(-?\\d+(?:[.,]\\d+)?)" : "(\\d+(?:[.,]\\d+)?)";
    let compiledRe: RegExp;
    try {
      compiledRe = new RegExp(`\\b(?:${prefixRe})\\s*(?:de|:|=|en)?\\s*${numCapture}\\b`, "i");
    } catch {
      return;
    }
    const item: CompiledNumTest = {
      testId,
      labelPrefix,
      unit,
      re: compiledRe,
      min,
      max,
      uid: numTestUid++,
    };
    if (!testNumLabelHintByCid.has(testId) && !testId.startsWith("test_shared_")) {
      testNumLabelHintByCid.set(testId, labelPrefix);
    }
    const anchors = explicitAnchors ? Array.from(explicitAnchors) : extractNumericAnchors(prefixRe);
    if (anchors && anchors.length > 0) {
      for (const a of anchors) {
        const normA = normalizeNarrativeEs(a);
        let bucket = numTestsByAnchor.get(normA);
        if (!bucket) {
          bucket = [];
          numTestsByAnchor.set(normA, bucket);
        }
        bucket.push(item);
      }
    } else {
      unanchoredNumTests.push(item);
    }
  };

  for (const bt of BUILTIN_NUM_TESTS) {
    registerNumTest(bt.testId, bt.labelPrefix, bt.unit, bt.prefixRe, bt.min, bt.max, bt.anchors);
  }

  const sortedDiseaseIds = Object.keys(diseases).sort();
  for (const did of sortedDiseaseIds) {
    const d = diseases[did];
    for (const f of d.signs_and_symptoms ?? []) {
      const cid = nativeFindingToCid.get(`${did}:${f.id}`) ?? f.id;
      const cat = compiledCubeIdx.catById.get(cid);
      if (!cat) continue;
      const fOrder = ruleOrderSeq++;
      for (const p of f.narrative_phrases_es ?? []) {
        const normP = normalizeNarrativeEs(p).trim();
        if (normP.length < 4 || BARE_DISEASE_NAME_AUTO_BLOCKLIST.has(normP)) continue;
        addRawHint(cid, p);
        pushTrie(p, {
          kind: "finding",
          id: cid,
          labelEs: cat.label_es,
          value: "present",
          intrinsicPolarity: "present",
          allowNegation: true,
          matchTier: 2,
          ruleOrder: fOrder,
        });
      }
      const fAbsOrder = ruleOrderSeq++;
      for (const p of f.narrative_intrinsic_absent_es ?? []) {
        if (normalizeNarrativeEs(p).trim().length < 4) continue;
        pushTrie(p, {
          kind: "finding",
          id: cid,
          labelEs: cat.label_es,
          value: "absent",
          intrinsicPolarity: "absent",
          allowNegation: false,
          matchTier: 2,
          ruleOrder: fAbsOrder,
        });
      }
    }
    for (const t of d.hypothesis_validation_tests ?? []) {
      const cid = nativeTestToCid.get(`${did}:${t.id}`) ?? t.id;
      const isSharedTest = cid.startsWith("test_shared_");
      for (const nr of t.narrative_numeric_prefixes ?? []) {
        registerNumTest(cid, nr.label_es, nr.unit ?? "", nr.prefix_re, nr.min, nr.max);
      }
      for (const qr of t.narrative_qualitative_rules ?? []) {
        const qOrder = ruleOrderSeq++;
        for (const p of qr.phrases ?? []) {
          if (normalizeNarrativeEs(p).trim().length < 4) continue;
          // Quarantine shared test concepts from disease-specific narrative phrases (prevents "hep" -> "panel clif c confirma aclf")
          if (!isSharedTest) {
            addRawHint(cid, p);
          }
          pushTrie(p, {
            kind: "qual_test",
            id: cid,
            labelEs: qr.label_es,
            value: qr.value,
            intrinsicPolarity: "present",
            allowNegation: false,
            matchTier: 2,
            ruleOrder: qOrder,
          });
        }
      }
    }
  }

  // 4. Insert ALL PASCAL-Rx drugs + Tier-2 External Rx Lexicon into the unified Phrase Trie (zero per-call new RegExp!)
  const drugTermSet = new Set<string>();
  for (const drug of DRUG_LEXICON) {
    const payload: TriePayload = {
      kind: "drug",
      id: drug.drugId,
      labelEs: `Rx basal: ${drug.nameEs}`,
      value: drug.drugId,
      intrinsicPolarity: "present",
      allowNegation: true,
      matchTier: 2,
      ruleOrder: ruleOrderSeq++,
    };
    for (const term of drug.terms) {
      drugTermSet.add(term);
      pushTrie(term, payload);
    }
  }
  for (const ext of EXTERNAL_RX_LEXICON_V1) {
    if (ext.drug_id in PASCAL_RX_DRUG_CATALOG) continue;
    const payload: TriePayload = {
      kind: "external_drug",
      id: ext.drug_id,
      labelEs: `Rx basal (ATC ${ext.atc[0]}): ${ext.name_es}`,
      value: ext.drug_id,
      intrinsicPolarity: "present",
      allowNegation: true,
      matchTier: 2,
      ruleOrder: ruleOrderSeq++,
    };
    const extTerms = new Set<string>([ext.drug_id, ext.name_es, ext.inn_en, ...ext.aliases_es]);
    for (const term of extTerms) {
      const nt = normalizeNarrativeEs(term).trim();
      if (nt.length < 3 || drugTermSet.has(nt)) continue;
      drugTermSet.add(nt);
      pushTrie(term, payload);
    }
  }

  // 4b. Register Curated Semiology Dictionary clean `insert_text_es` phrases into Phrase Trie
  //     - Engine-linked findings (`maps_to_kind === "finding"`): registers ONLY `insert_text_es` at matchTier 3
  //       (NEVER `aliases_es`, preserving strict A102 Lexicon Separation!). Also closes all 22 orphaned shared_concepts.
  //     - Pure propedeutic glossary terms (`maps_to_kind === "semiology"`):
  //       * >=2 tokens -> matchTier 2 (`noop_shield`, blocks false sub-span hijacks & emits `semiology_glossary` underline)
  //       * 1 token (>=5 chars, non-drug, non-stopword) -> matchTier 0 (loses to ANY engine finding/drug, lights up pure glossary terms!)
  for (const de of SEMIOLOGY_DICTIONARY_V1.entries) {
    const normIns = normalizeNarrativeEs(de.insert_text_es).trim();
    if (normIns.length < 3 || BARE_DISEASE_NAME_AUTO_BLOCKLIST.has(normIns)) continue;
    if (de.maps_to_kind === "finding" && de.maps_to_concept_id && compiledCubeIdx.catById.has(de.maps_to_concept_id)) {
      const cat = compiledCubeIdx.catById.get(de.maps_to_concept_id)!;
      const isIntrinsicAbsent = de.negatable === false && (de.id === "sem_vital_afebrile" || de.id === "sem_vital_eupneic" || de.id === "sem_vital_normotensive" || de.id === "sem_lucido_orientado");
      const dictTier = de.maps_to_concept_id.startsWith("concept_") ? 3 : 2;
      if (!isIntrinsicAbsent) addRawHint(de.maps_to_concept_id, de.insert_text_es);
      pushTrie(de.insert_text_es, {
        kind: "finding",
        id: de.maps_to_concept_id,
        labelEs: cat.label_es,
        value: isIntrinsicAbsent ? "absent" : "present",
        intrinsicPolarity: isIntrinsicAbsent ? "absent" : "present",
        allowNegation: !isIntrinsicAbsent,
        matchTier: dictTier,
        ruleOrder: ruleOrderSeq++,
      });
      if (de.negatable && de.insert_negated_es) {
        const normNeg = normalizeNarrativeEs(de.insert_negated_es).trim();
        if (normNeg.length >= 3 && normNeg !== normIns) {
          const negPayload: TriePayload = {
            kind: "finding",
            id: de.maps_to_concept_id,
            labelEs: cat.label_es,
            value: "absent",
            intrinsicPolarity: "absent",
            allowNegation: false,
            matchTier: dictTier,
            ruleOrder: ruleOrderSeq++,
          };
          pushTrie(`sin ${de.insert_negated_es}`, negPayload);
          pushTrie(`niega ${de.insert_negated_es}`, negPayload);
        }
      }
    } else if (de.maps_to_kind === "semiology") {
      const insToks = tokenizePhraseStrings(normIns);
      if (insToks.length >= 2) {
        pushTrie(de.insert_text_es, {
          kind: "noop_shield",
          id: de.id,
          labelEs: de.term_es,
          value: "noop",
          intrinsicPolarity: "present",
          allowNegation: false,
          matchTier: 2,
          ruleOrder: ruleOrderSeq++,
        });
      } else if (
        insToks.length === 1 &&
        normIns.length >= 5 &&
        !drugTermSet.has(normIns) &&
        !SPANISH_STOPWORDS.has(normIns)
      ) {
        pushTrie(de.insert_text_es, {
          kind: "noop_shield",
          id: de.id,
          labelEs: de.term_es,
          value: "noop",
          intrinsicPolarity: "present",
          allowNegation: false,
          matchTier: 0,
          ruleOrder: ruleOrderSeq++,
        });
      }
    }
  }

  // 5. Build Two-Tier CSR Autocomplete Index:
  //    - Tier 1 (EAGER at boot, ~733 curated semiology entries, <2 ms boot, <0.2 ms keystroke)
  //    - Tier 2 (LAZY on demand: full 8,798-entry cube catalog, 0 ms at boot!)
  const diseaseIdToIdx = new Map<string, number>();
  sortedDiseaseIds.forEach((did, idx) => diseaseIdToIdx.set(did, idx));

  const PURE_NUM_TOK_RE = /^\d+(?:[.,]\d+)?\+?$/;

  const buildSubIndex = (list: AutocompleteEntry[]): AutocompleteSubIndex => {
    const entryByKindId = new Map<string, AutocompleteEntry>();
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const key = `${e.kind}:${e.id}`;
      if (!entryByKindId.has(key)) entryByKindId.set(key, e);
    }
    const vocabPostings = new Map<string, number[]>();
    const M = list.length;
    const tokBestForEntry = new Map<string, number>();

    for (let ei = 0; ei < M; ei++) {
      const e = list[ei];
      tokBestForEntry.clear();
      const aliases = e.aliasesNorm;
      for (let aIdx = 0; aIdx < aliases.length; aIdx++) {
        const toks = tokenizePhraseStrings(aliases[aIdx]);
        const isPrimary = aIdx === 0;
        for (let tIdx = 0; tIdx < toks.length; tIdx++) {
          const tok = toks[tIdx];
          if (tok.length < 2 || PURE_NUM_TOK_RE.test(tok)) continue;
          const tier = isPrimary ? (tIdx === 0 ? 4 : 3) : tIdx === 0 ? 2 : 1;
          const prev = tokBestForEntry.get(tok);
          if (prev === undefined || tier > prev) tokBestForEntry.set(tok, tier);
          const st = stemClinicalEs(tok);
          if (st !== tok && st.length >= 2 && !PURE_NUM_TOK_RE.test(st)) {
            const stTier = tier > 1 ? tier - 1 : 1;
            const prevSt = tokBestForEntry.get(st);
            if (prevSt === undefined || stTier > prevSt) tokBestForEntry.set(st, stTier);
          }
        }
      }
      for (const [tok, tier] of tokBestForEntry.entries()) {
        let arr = vocabPostings.get(tok);
        if (!arr) {
          arr = [];
          vocabPostings.set(tok, arr);
        }
        arr.push((ei << 3) | (tier & 7));
      }
    }

    const sortedVocab = Array.from(vocabPostings.keys()).sort();
    const V = sortedVocab.length;
    const postingOffsets = new Uint32Array(V + 1);
    let totalPostings = 0;
    for (let vi = 0; vi < V; vi++) {
      postingOffsets[vi] = totalPostings;
      totalPostings += vocabPostings.get(sortedVocab[vi])!.length;
    }
    postingOffsets[V] = totalPostings;

    const postingData = new Uint32Array(totalPostings);
    let cursor = 0;
    for (let vi = 0; vi < V; vi++) {
      const arr = vocabPostings.get(sortedVocab[vi])!;
      for (let k = 0; k < arr.length; k++) {
        postingData[cursor++] = arr[k];
      }
    }

    return {
      entries: list,
      entryByKindId,
      sortedVocab,
      postingOffsets,
      postingData,
      trigramToVocab: null,
      scratchEpoch: new Uint32Array(M),
      scratchScore: new Float32Array(M),
      scratchMatchKind: new Uint8Array(M),
      scratchTokenMask: new Uint8Array(M),
      epochCounter: 0,
    };
  };

  // Tier 1: Curated Semiology Dictionary entries (fast eager build)
  const dictEntries: AutocompleteEntry[] = [];
  for (const de of SEMIOLOGY_DICTIONARY_V1.entries) {
    const isCatalogMapped = (de.maps_to_kind === "finding" || de.maps_to_kind === "test") && Boolean(de.maps_to_concept_id);
    const cat = isCatalogMapped ? compiledCubeIdx.catById.get(de.maps_to_concept_id!) : undefined;
    const targetIdxArr: number[] = [];
    if (cat) {
      const targetIds = new Set<string>([
        ...Object.keys(cat.disease_targets ?? {}),
        ...Object.keys(cat.coarse_evidence_targets ?? {}),
      ]);
      for (const did of targetIds) {
        const idx = diseaseIdToIdx.get(did);
        if (idx !== undefined) targetIdxArr.push(idx);
      }
    }

    const aliasesRawSet = new Set<string>();
    aliasesRawSet.add(de.term_es);
    if (de.insert_text_es.trim().length >= 2) aliasesRawSet.add(de.insert_text_es.trim());
    for (const a of de.aliases_es ?? []) {
      if (a.trim().length >= 2) aliasesRawSet.add(a.trim());
    }
    const aliasesRaw = Array.from(aliasesRawSet);
    const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim());
    const normPrimary = aliasesNorm[0] ?? normalizeNarrativeEs(de.id);

    const resolvedKind: AutocompleteEntry["kind"] =
      de.maps_to_kind === "semiology" || (isCatalogMapped && !cat) ? "semiology" : de.maps_to_kind;
    const resolvedId =
      resolvedKind === "semiology" ? de.id : (de.maps_to_concept_id ?? de.id);

    dictEntries.push({
      entryId: dictEntries.length,
      kind: resolvedKind,
      id: resolvedId,
      label_es: de.term_es,
      insert_text_es: de.insert_text_es,
      semiology_layer: cat?.semiology_layer ?? (de.category === "vital_sign" ? "objective_vitals" : de.category === "physical_sign" ? "objective_exam" : "subjective_anamnesis"),
      domain: cat?.domain ?? de.specialty,
      granularity: cat?.granularity ?? "atomic",
      is_red_flag: Boolean(de.is_red_flag || cat?.is_red_flag),
      care_settings_mask: cat ? buildSettingMaskForConcept(cat, diseases) : 15,
      targetDiseaseIndices: new Uint16Array(targetIdxArr),
      normPrimary,
      primaryTokens: tokenizePhraseStrings(normPrimary),
      aliasesNorm,
      aliasesRaw,
      dictionary_id: de.id,
      category: de.category,
      specialty: de.specialty,
      brief_def_es: de.brief_def_es,
      exam_cue_es: de.exam_cue_es,
      red_flag_note_es: de.red_flag_note_es,
      insert_negated_es: de.insert_negated_es,
      insert_template_es: de.insert_template_es,
      cursor_offset: de.cursor_offset,
      negatable: de.negatable,
      engine_linked: Boolean(de.engine_linked && (resolvedKind !== "semiology")),
      source_tier: "semiology_dict",
    });
  }

  // Also index curated Tier-2 External Rx medications (oncology, immunosuppressants, key antimicrobials, CV/GI) into Tier-1 IntelliSense
  const seenTier1Drugs = new Set<string>(
    dictEntries.filter((e) => e.kind === "drug").map((e) => e.id),
  );
  for (const ext of EXTERNAL_RX_LEXICON_V1) {
    if (seenTier1Drugs.has(ext.drug_id) || ext.drug_id in PASCAL_RX_DRUG_CATALOG) continue;
    seenTier1Drugs.add(ext.drug_id);
    const aliasesRaw = Array.from(new Set([ext.name_es, ext.inn_en, ...ext.aliases_es]));
    const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim()).filter((a) => a.length >= 2);
    const normPrimary = aliasesNorm[0] ?? normalizeNarrativeEs(ext.drug_id);
    dictEntries.push({
      entryId: dictEntries.length,
      kind: "drug",
      id: ext.drug_id,
      label_es: `${ext.name_es} (${ext.atc[0]})`,
      insert_text_es: ext.name_es.toLowerCase(),
      semiology_layer: "subjective_anamnesis",
      domain: "farmacologia",
      granularity: "atomic",
      is_red_flag: false,
      care_settings_mask: 15,
      targetDiseaseIndices: new Uint16Array(0),
      normPrimary,
      primaryTokens: tokenizePhraseStrings(normPrimary),
      aliasesNorm,
      aliasesRaw,
      category: "drug",
      specialty: ext.implied_antineoplastic_therapy ? "oncologia" : "farmacologia",
      brief_def_es: ext.drug_class_es,
      exam_cue_es: ext.clinical_watch_es,
      red_flag_note_es: null,
      insert_negated_es: ext.name_es.toLowerCase(),
      insert_template_es: null,
      cursor_offset: null,
      negatable: false,
      engine_linked: true,
      source_tier: "semiology_dict",
    });
  }

  const dictEntryByDictId = new Map<string, AutocompleteEntry>();
  for (const de of dictEntries) {
    if (de.dictionary_id) dictEntryByDictId.set(de.dictionary_id, de);
  }

  const dictIndex = buildSubIndex(dictEntries);

  // Tier 2: Lazy Full Cube Catalog Builder (only invoked when clinician activates "+ Hallazgos de fichas" or rare specialist query)
  const buildCatalogIndex = (): AutocompleteSubIndex => {
    const entries: AutocompleteEntry[] = [];
    const seenKeys = new Set<string>();
    const addEntry = (spec: Omit<AutocompleteEntry, "entryId">): void => {
      const key = `${spec.kind}:${spec.id}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      entries.push({ ...spec, entryId: entries.length });
    };

    for (const c of catalog) {
      const targetIds = new Set<string>([
        ...Object.keys(c.disease_targets ?? {}),
        ...Object.keys(c.coarse_evidence_targets ?? {}),
      ]);
      const targetIdxArr: number[] = [];
      for (const did of targetIds) {
        const idx = diseaseIdToIdx.get(did);
        if (idx !== undefined) targetIdxArr.push(idx);
      }

      const aliasesRawSet = new Set<string>();
      aliasesRawSet.add(c.label_es);
      for (const syn of c.synonyms_es ?? []) {
        if (syn.trim().length >= 2) aliasesRawSet.add(syn.trim());
      }
      for (const p of rawPhrasesByCid.get(c.concept_id) ?? []) {
        aliasesRawSet.add(p);
      }
      const aliasesRaw = Array.from(aliasesRawSet);
      const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim());
      const normPrimary = aliasesNorm[0] ?? normalizeNarrativeEs(c.concept_id);

      const insertText = chooseCleanInsertText(
        c.kind,
        c.concept_id,
        c.label_es,
        rawPhrasesByCid.get(c.concept_id) ?? [],
        testNumLabelHintByCid.get(c.concept_id) ?? null,
      );

      addEntry({
        kind: c.kind,
        id: c.concept_id,
        label_es: c.label_es,
        insert_text_es: insertText,
        semiology_layer: c.semiology_layer,
        domain: c.domain,
        granularity: c.granularity ?? "atomic",
        is_red_flag: Boolean(c.is_red_flag),
        care_settings_mask: buildSettingMaskForConcept(c, diseases),
        targetDiseaseIndices: new Uint16Array(targetIdxArr),
        normPrimary,
        primaryTokens: tokenizePhraseStrings(normPrimary),
        aliasesNorm,
        aliasesRaw,
        category: catToDictCategory(c),
        negatable: c.kind === "finding",
        engine_linked: true,
        source_tier: "cube_catalog",
      });
    }

    for (const d of DRUG_LEXICON) {
      const aliasesRaw = [d.nameEs, ...d.terms];
      const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim());
      addEntry({
        kind: "drug",
        id: d.drugId,
        label_es: `Medicación basal: ${d.nameEs}`,
        insert_text_es: d.nameEs.toLowerCase(),
        domain: "farmacologia",
        granularity: "atomic",
        is_red_flag: false,
        care_settings_mask: 15,
        targetDiseaseIndices: new Uint16Array(0),
        normPrimary: aliasesNorm[0],
        primaryTokens: tokenizePhraseStrings(aliasesNorm[0]),
        aliasesNorm,
        aliasesRaw,
        category: "drug",
        negatable: true,
        engine_linked: true,
        source_tier: "cube_catalog",
      });
    }

    for (const vt of VITAL_SUGGESTION_TEMPLATES) {
      const aliasesRaw = [vt.label_es, ...vt.aliases];
      const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim());
      addEntry({
        kind: "vital",
        id: vt.id,
        label_es: vt.label_es,
        insert_text_es: vt.insert_text_es,
        semiology_layer: "objective_vitals",
        domain: "vitales",
        granularity: "atomic",
        is_red_flag: false,
        care_settings_mask: 15,
        targetDiseaseIndices: new Uint16Array(0),
        normPrimary: aliasesNorm[0],
        primaryTokens: tokenizePhraseStrings(aliasesNorm[0]),
        aliasesNorm,
        aliasesRaw,
        category: "vital_sign",
        negatable: false,
        engine_linked: true,
        source_tier: "cube_catalog",
      });
    }

    for (const mc of MODIFIER_CHECKS) {
      const modId = mc.key === "host_immune_status" ? `${mc.key}:${String(mc.val)}` : mc.key;
      const aliasesRaw = [mc.label, ...mc.aliases];
      const aliasesNorm = aliasesRaw.map((a) => normalizeNarrativeEs(a).trim());
      addEntry({
        kind: "modifier",
        id: modId,
        label_es: `Antecedente: ${mc.label}`,
        insert_text_es: mc.insertText,
        semiology_layer: "subjective_anamnesis",
        domain: "antecedentes",
        granularity: "atomic",
        is_red_flag: false,
        care_settings_mask: 15,
        targetDiseaseIndices: new Uint16Array(0),
        normPrimary: aliasesNorm[0],
        primaryTokens: tokenizePhraseStrings(aliasesNorm[0]),
        aliasesNorm,
        aliasesRaw,
        category: "antecedent",
        negatable: true,
        engine_linked: true,
        source_tier: "cube_catalog",
      });
    }

    return buildSubIndex(entries);
  };

  const compiled: CompiledNarrativeIndex = {
    cube_version: cubeVersion,
    disease_count: dCount,
    concept_count: catalog.length,
    phrase_count: phraseCount,
    vocab_size: dictIndex.sortedVocab.length,
    compiled_cube_index: compiledCubeIdx,
    _phraseTrie: phraseTrie,
    _maxPhraseTokens: Math.min(18, maxPhraseTokens),
    _numTestsByAnchor: numTestsByAnchor,
    _unanchoredNumTests: unanchoredNumTests,
    _numTestCount: numTestUid,
    _coarseConceptIds: coarseConceptIds,
    _dictIndex: dictIndex,
    _dictEntryByDictId: dictEntryByDictId,
    _catalogIndex: null,
    _buildCatalogIndex: buildCatalogIndex,
    _secondLookIndex: null,
    _rawPhrasesByCid: rawPhrasesByCid,
    _testNumLabelHintByCid: testNumLabelHintByCid,
    _entries: dictIndex.entries,
    _entryByKindId: dictIndex.entryByKindId,
    _diseaseIdToIdx: diseaseIdToIdx,
    _sortedVocab: dictIndex.sortedVocab,
    _postingOffsets: dictIndex.postingOffsets,
    _postingData: dictIndex.postingData,
    _activeDiseaseEpoch: new Uint32Array(dCount),
    _ccDiseaseEpoch: new Uint32Array(dCount),
    _diseaseEpochCounter: 0,
  };

  NARRATIVE_INDEX_CACHE.set(cube, compiled);
  return compiled;
}

/**
 * Returns the cleanest natural-Spanish insertion phrase for any finding/test concept,
 * preferring the curated Semiology Dictionary first without triggering lazy Tier-2 build.
 */
export function getInsertPhraseForConcept(
  narIndex: CompiledNarrativeIndex,
  kind: "finding" | "test",
  conceptId: string,
): string {
  const dictHit = narIndex._dictIndex.entryByKindId.get(`${kind}:${conceptId}`);
  if (dictHit) return dictHit.insert_text_es;
  const cat = narIndex.compiled_cube_index.catById.get(conceptId);
  return chooseCleanInsertText(
    kind,
    conceptId,
    cat?.label_es ?? conceptId,
    narIndex._rawPhrasesByCid.get(conceptId) ?? [],
    narIndex._testNumLabelHintByCid.get(conceptId) ?? null,
  );
}

// ============================================================================
// Stage 5: Lazy Clause-Cached Spanish ConText 4-Flag Scope Evaluator
// ============================================================================

interface SpanCue {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

interface ClauseContextCache {
  readonly clauseStart: number;
  readonly clauseEnd: number;
  readonly clauseText: string;
  readonly pseudoNegs: SpanCue[];
  readonly preNegs: SpanCue[];
  readonly terms: SpanCue[];
  readonly hypotheticals: SpanCue[];
  readonly familyCues: SpanCue[];
  readonly remotePastCues: SpanCue[];
  readonly patientReturns: SpanCue[];
}

type SpanContextVerdict = "asserted" | "negated" | "hypothetical" | "family" | "remote_past";

function collectCues(re: RegExp, text: string): SpanCue[] {
  const out: SpanCue[] = [];
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}

function buildClauseContext(norm: string, clause: ClauseRange): ClauseContextCache {
  const clauseText = norm.slice(clause.start, clause.end);
  const pseudoNegs = collectCues(PSEUDO_NEGATION_RE, clauseText);
  const rawPreNegs = collectCues(PRE_NEGATION_RE, clauseText);
  // Filter out pre-negations that fall inside a pseudo-negation span!
  const preNegs = rawPreNegs.filter((pn) => {
    for (const ps of pseudoNegs) {
      if (pn.start >= ps.start && pn.start < ps.end) return false;
    }
    return true;
  });

  const rawTerms = collectCues(NEGATION_TERMINATOR_RE, clauseText);
  const terms = rawTerms.filter((tm) => {
    const tok = tm.text;
    if (
      (tok === "toma" || tok === "recibe" || tok === "usa") &&
      tm.start >= 3 &&
      clauseText.slice(tm.start - 3, tm.start) === "no "
    ) {
      return false;
    }
    return true;
  });

  return {
    clauseStart: clause.start,
    clauseEnd: clause.end,
    clauseText,
    pseudoNegs,
    preNegs,
    terms,
    hypotheticals: collectCues(HYPOTHETICAL_SCOPE_RE, clauseText),
    familyCues: collectCues(FAMILY_HISTORY_SCOPE_RE, clauseText),
    remotePastCues: collectCues(REMOTE_PAST_SCOPE_RE, clauseText),
    patientReturns: collectCues(PATIENT_RETURN_RE, clauseText),
  };
}

function evaluateSpanContext(
  ctx: ClauseContextCache,
  absStart: number,
  absEnd: number,
  conceptId?: string,
): SpanContextVerdict {
  const relStart = absStart - ctx.clauseStart;
  const relEnd = absEnd - ctx.clauseStart;
  const clauseText = ctx.clauseText;

  // 1. Hypothetical / Rule-Out check (strictly BEFORE span so phrases like "sospecha de infeccion" remain intact!)
  for (let i = ctx.hypotheticals.length - 1; i >= 0; i--) {
    const hc = ctx.hypotheticals[i];
    if (hc.end <= relStart && relStart - hc.end <= 70) {
      // Check if an assertion/patient-return terminator reset scope between hc and span
      const reset = ctx.patientReturns.some((pr) => pr.start >= hc.end && pr.end <= relStart);
      const hardTerm = ctx.terms.some(
        (tm) => tm.start >= hc.end && tm.end <= relStart && !tm.text.startsWith(","),
      );
      if (!reset && !hardTerm) return "hypothetical";
    }
  }

  // 2. Family History (Experiencer) check
  for (let i = ctx.familyCues.length - 1; i >= 0; i--) {
    const fc = ctx.familyCues[i];
    if (fc.end <= relStart && relStart - fc.end <= 70) {
      const reset = ctx.patientReturns.some((pr) => pr.start >= fc.end && pr.end <= relStart);
      const commaSep = clauseText.slice(fc.end, relStart).includes(",");
      if (!reset && !commaSep) return "family";
    }
  }

  // 3. Remote Past check (block acute findings inside remote-past sub-clause; allow historical known_/prior_ concepts)
  const isHistoricalConcept =
    conceptId !== undefined &&
    (conceptId.startsWith("known_") || conceptId.startsWith("prior_") || conceptId.includes("_prior_"));
  if (!isHistoricalConcept && ctx.remotePastCues.length > 0) {
    // Determine the comma-bounded sub-clause containing [relStart, relEnd)
    let subStart = clauseText.lastIndexOf(",", relStart - 1);
    subStart = subStart === -1 ? 0 : subStart + 1;
    let subEnd = clauseText.indexOf(",", relEnd);
    if (subEnd === -1) subEnd = clauseText.length;

    for (const rp of ctx.remotePastCues) {
      if (rp.start >= subStart && rp.end <= subEnd) {
        const returnedBefore = ctx.patientReturns.some((pr) => pr.start >= rp.end && pr.end <= relStart);
        if (!returnedBefore) return "remote_past";
      }
    }
  }

  // 4. Pre-Negation check with telegraphic "no", pseudo-negation shield & comma-aware scope tightening
  let lastNeg: SpanCue | null = null;
  for (let i = 0; i < ctx.preNegs.length; i++) {
    const pn = ctx.preNegs[i];
    if (pn.end <= relStart) {
      // Telegraphic bare "no" guard: don't negate if followed by positive-symptom verb ("no puede hablar")
      if (pn.text === "no") {
        const afterNo = clauseText.slice(pn.end);
        if (TELEGRAPHIC_NO_POSITIVE_VERB_RE.test(afterNo)) continue;
      }
      lastNeg = pn;
    } else {
      break;
    }
  }

  let lastTermEnd = -1;
  for (let i = 0; i < ctx.terms.length; i++) {
    const tm = ctx.terms[i];
    if (tm.end <= relStart) lastTermEnd = tm.end;
    else break;
  }

  if (lastNeg && lastNeg.end > lastTermEnd) {
    const gap = relStart - lastNeg.end;
    const between = clauseText.slice(lastNeg.end, relStart);
    const hasCommaBetween = between.includes(",");

    if (lastNeg.text === "no") {
      // Telegraphic "no <symptom>": stays within same comma segment and <= 28 chars
      if (!hasCommaBetween && gap <= 28) return "negated";
    } else if (gap <= 75) {
      if (!hasCommaBetween) {
        return "negated";
      }
      // Comma-aware scope tightening:
      // Allow negation across comma ONLY in coordinated negated lists (e.g., "sin fiebre, tos ni disnea"),
      // NOT when starting a new affirmative finding like "niega alergias, fiebre de 39"!
      const afterSpan = clauseText.slice(relEnd);
      const isFollowedByNumeric = NUMERIC_VITAL_FOLLOW_RE.test(afterSpan);
      const afterCommaWindow = clauseText.slice(relStart, Math.min(clauseText.length, relEnd + 24));
      const hasNiNearby = /\bni\b/.test(between) || /\bni\b/.test(afterCommaWindow);
      if (hasNiNearby && !isFollowedByNumeric) {
        return "negated";
      }
    }
  }

  // 5. Immediate post-negation within same clause (e.g. "ortopnea ausente", "fiebre negativa")
  const after = clauseText.slice(relEnd, Math.min(clauseText.length, relEnd + 28));
  if (POST_NEGATION_RE.test(after)) {
    return "negated";
  }

  return "asserted";
}

// ============================================================================
// Stage 3: Deterministic Offline Spanish Clinical Narrative Parser (<1–2 ms)
// ============================================================================

/**
 * Deterministic, 100% offline Spanish clinical narrative parser.
 * Scales cleanly to N=1,211+ diseases in <1–2 ms with zero lookbehinds and exact NFD raw offsets.
 */
export function parseClinicalNarrative(
  rawText: string,
  cube: DiseaseCubeV2,
  optsOrCompiledIndex?: CompiledCubeIndex | ParseClinicalNarrativeOptions | null,
): ClinicalNarrativeParseResult {
  const text = String(rawText ?? "");
  if (text.trim().length < 2) {
    return {
      raw_text: text,
      concept_findings: {},
      concept_tests: {},
      bedside_vitals: {},
      demographics: {},
      patient_modifiers: {},
      baseline_drug_ids: [],
      baseline_external_drugs: [],
      onset_tempo: null,
      suggested_chief_complaint_ids: [],
      matches: [],
      highlight_spans: [],
      recorded_glossary_terms: [],
    };
  }

  let providedCubeIdx: CompiledCubeIndex | null = null;
  let providedNarIdx: CompiledNarrativeIndex | null = null;
  let enableCompositional = true;
  let enableStemFallback = true;

  if (optsOrCompiledIndex) {
    if (isCompiledCubeIndex(optsOrCompiledIndex)) {
      providedCubeIdx = optsOrCompiledIndex;
    } else {
      providedCubeIdx = optsOrCompiledIndex.compiledIndex ?? null;
      providedNarIdx = optsOrCompiledIndex.narrativeIndex ?? null;
      if (optsOrCompiledIndex.enableCompositional === false) enableCompositional = false;
      if (optsOrCompiledIndex.enableStemFallback === false) enableStemFallback = false;
    }
  }

  const narIndex = providedNarIdx ?? compileNarrativeIndex(cube, { compiledCubeIndex: providedCubeIdx });
  const catById = narIndex.compiled_cube_index.catById;

  // Pass 1: Fast Normalize + Tokenize + Clause Split
  const { norm, normToRawStart, normToRawEnd } = normalizeWithSpanMap(text);
  const { tokens, clauses, digitTokenIndices } = tokenizeClinicalEs(norm);
  const hasDigits = digitTokenIndices.length > 0;

  const toRawSpan = (s: number, e: number): readonly [number, number] => {
    if (!normToRawStart || !normToRawEnd) return [s, e];
    const rs = s < normToRawStart.length ? normToRawStart[s] : text.length;
    const re = e > 0 && e - 1 < normToRawEnd.length ? normToRawEnd[e - 1] : rs;
    return [rs, re];
  };

  // Lazy clause-context cache
  const clauseCtxCache = new Map<number, ClauseContextCache>();
  const getClauseCtxForPos = (pos: number): ClauseContextCache => {
    for (let ci = 0; ci < clauses.length; ci++) {
      const c = clauses[ci];
      if (pos >= c.start && pos <= c.end) {
        let cached = clauseCtxCache.get(ci);
        if (!cached) {
          cached = buildClauseContext(norm, c);
          clauseCtxCache.set(ci, cached);
        }
        return cached;
      }
    }
    const lastIdx = clauses.length - 1;
    let cached = clauseCtxCache.get(lastIdx);
    if (!cached) {
      cached = buildClauseContext(norm, clauses[lastIdx]);
      clauseCtxCache.set(lastIdx, cached);
    }
    return cached;
  };

  const conceptFindings: Record<string, FindingObservationState> = {};
  const conceptTests: Record<string, TestResultInput> = {};
  const bedsideVitals: Record<string, number | boolean | string> = {};
  const demographics: Record<string, number | string> = {};
  const patientModifiers: Record<string, boolean | string> = {};
  const baselineDrugIds: string[] = [];
  const baselineExternalDrugs: ExternalBaselineDrugSpec[] = [];
  let onsetTempo: OnsetTempoId | null = null;
  const matches: NarrativeTokenMatch[] = [];

  // O(spanLen) overlap mask in norm coordinate space
  const occupiedMask = new Uint8Array(norm.length);
  const overlaps = (s: number, e: number): boolean => {
    for (let i = s; i < e; i++) {
      if (occupiedMask[i]) return true;
    }
    return false;
  };
  const markSpan = (s: number, e: number): void => {
    for (let i = s; i < e; i++) occupiedMask[i] = 1;
  };

  const pushMatch = (
    kind: NarrativeTokenMatch["kind"],
    id: string,
    label_es: string,
    value: string | number | boolean,
    normStart: number,
    normEnd: number,
    extra?: { polarity?: "present" | "absent"; granularity?: "coarse_symptom" | "atomic"; matchedOverride?: string },
  ) => {
    const [rs, re] = toRawSpan(normStart, normEnd);
    matches.push({
      kind,
      id,
      label_es,
      value,
      ...(extra?.polarity ? { polarity: extra.polarity } : {}),
      ...(extra?.granularity ? { granularity: extra.granularity } : {}),
      source: "narrative_auto",
      matched_text: extra?.matchedOverride ?? text.slice(rs, re),
      start: rs,
      end: re,
    });
  };

  let m: RegExpExecArray | null;

  // -------------------------------------------------------------------------
  // Pass 2A: Demographics (age in years/months/weeks/days, sex, weight, height)
  // -------------------------------------------------------------------------
  if (hasDigits) {
    AGE_RE.lastIndex = 0;
    let ageFound = false;
    while ((m = AGE_RE.exec(norm)) !== null) {
      // Guard against remote-past durations like "tuvo apendicitis hace 10 años" or "diabetes desde hace 12 años"
      const beforeAge = norm.slice(Math.max(0, m.index - 22), m.index);
      if (/(?:^|[\s,;:])(?:hace(?:\s+unos?|\s+mas\s+de|\s+aprox(?:imadamente)?)?|desde\s+hace|durante|por|tras|lleva)\s*$/.test(beforeAge)) {
        continue;
      }
      const age = Number(m[1]);
      if (age >= 1 && age <= 120) {
        demographics.age_years = age;
        pushMatch("demographic", "age_years", `Edad: ${age} años`, age, m.index, m.index + m[0].length);
        ageFound = true;
        break;
      }
    }
    if (!ageFound) {
      AGE_DAYS_RE.lastIndex = 0;
      AGE_WEEKS_RE.lastIndex = 0;
      AGE_MONTHS_RE.lastIndex = 0;
      if ((m = AGE_DAYS_RE.exec(norm)) !== null) {
        const rawN = Number(m[1] ?? m[2]);
        const isHours = m[0].includes("horas");
        const days = isHours ? Math.max(0.5, rawN / 24.0) : rawN;
        if (days >= 0 && days <= 90) {
          demographics.age_days = Math.round(days * 10) / 10;
          demographics.age_years = Math.round((days / 365.25) * 1000) / 1000;
          pushMatch("demographic", "age_days", isHours ? `Edad: ${rawN} horas` : `Edad: ${rawN} días`, demographics.age_days, m.index, m.index + m[0].length);
        }
      } else if ((m = AGE_WEEKS_RE.exec(norm)) !== null) {
        const wks = Number(m[1] ?? m[2]);
        if (wks >= 1 && wks <= 52) {
          const days = wks * 7;
          demographics.age_days = days;
          demographics.age_years = Math.round((days / 365.25) * 1000) / 1000;
          pushMatch("demographic", "age_days", `Edad: ${wks} semanas`, days, m.index, m.index + m[0].length);
        }
      } else if ((m = AGE_MONTHS_RE.exec(norm)) !== null) {
        const mos = Number(m[1] ?? m[2]);
        if (mos >= 1 && mos <= 36) {
          const days = Math.round(mos * 30.4375);
          demographics.age_days = days;
          demographics.age_years = Math.round((days / 365.25) * 1000) / 1000;
          pushMatch("demographic", "age_days", `Edad: ${mos} meses`, days, m.index, m.index + m[0].length);
        }
      }
    }

    WT_RE.lastIndex = 0;
    if ((m = WT_RE.exec(norm)) !== null) {
      const kg = parseLocaleFloat(m[1]);
      if (kg >= 1.5 && kg <= 260) {
        demographics.weight_kg = kg;
        pushMatch("demographic", "weight_kg", `Peso: ${kg} kg`, kg, m.index, m.index + m[0].length);
      }
    }

    HT_RE.lastIndex = 0;
    if ((m = HT_RE.exec(norm)) !== null) {
      const cm = Number(m[1]);
      if (cm >= 35 && cm <= 240) {
        demographics.height_cm = cm;
        pushMatch("demographic", "height_cm", `Talla: ${cm} cm`, cm, m.index, m.index + m[0].length);
      }
    }
  }
  if (demographics.age_years === undefined && demographics.age_days === undefined) {
    NEONATE_CUE_RE.lastIndex = 0;
    if ((m = NEONATE_CUE_RE.exec(norm)) !== null) {
      demographics.age_days = 7;
      demographics.age_years = Math.round((7 / 365.25) * 1000) / 1000;
      pushMatch("demographic", "age_days", "Edad: Neonato (<28 días)", 7, m.index, m.index + m[0].length);
    }
  }

  FEM_RE.lastIndex = 0;
  MALE_RE.lastIndex = 0;
  if ((m = FEM_RE.exec(norm)) !== null) {
    demographics.sex = "female";
    pushMatch("demographic", "sex", "Sexo: Femenino", "female", m.index, m.index + m[0].length);
  } else if ((m = MALE_RE.exec(norm)) !== null) {
    demographics.sex = "male";
    pushMatch("demographic", "sex", "Sexo: Masculino", "male", m.index, m.index + m[0].length);
  }

  // -------------------------------------------------------------------------
  // Pass 2B: Continuous Bedside Vitals (digit-gated)
  // -------------------------------------------------------------------------
  if (hasDigits) {
    TEMP_RE.lastIndex = 0;
    if ((m = TEMP_RE.exec(norm)) !== null) {
      const val = Number(`${m[1]}.${m[2] ?? "0"}`);
      if (val >= 32.0 && val <= 43.0) {
        bedsideVitals.temp_c = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "temp_c", `Temp: ${val} °C`, val, m.index, m.index + m[0].length);
      }
    }

    SPO2_RE.lastIndex = 0;
    if ((m = SPO2_RE.exec(norm)) !== null) {
      const val = Number(m[1]);
      if (val >= 40 && val <= 100) {
        bedsideVitals.spo2_pct = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "spo2_pct", `SpO2: ${val}%`, val, m.index, m.index + m[0].length);
      }
    }

    RR_RE.lastIndex = 0;
    if ((m = RR_RE.exec(norm)) !== null) {
      const val = Number(m[1] ?? m[2]);
      if (val >= 4 && val <= 70) {
        bedsideVitals.rr_bpm = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "rr_bpm", `FR: ${val} rpm`, val, m.index, m.index + m[0].length);
      }
    }

    HR_RE.lastIndex = 0;
    if ((m = HR_RE.exec(norm)) !== null) {
      const val = Number(m[1] ?? m[2]);
      if (val >= 25 && val <= 250) {
        bedsideVitals.hr_bpm = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "hr_bpm", `FC: ${val} lpm`, val, m.index, m.index + m[0].length);
      }
    }

    BP_RE.lastIndex = 0;
    SBP_ONLY_RE.lastIndex = 0;
    if ((m = BP_RE.exec(norm)) !== null) {
      const sbp = Number(m[1]);
      const dbp = Number(m[2]);
      if (sbp >= 45 && sbp <= 290 && dbp >= 20 && dbp <= 180) {
        bedsideVitals.sbp_mmhg = sbp;
        bedsideVitals.dbp_mmhg = dbp;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "sbp_mmhg", `TA: ${sbp}/${dbp} mmHg`, `${sbp}/${dbp}`, m.index, m.index + m[0].length);
        if (sbp >= 220 && catById.has("severe_hypertension_sbp_gt_220")) {
          conceptFindings.severe_hypertension_sbp_gt_220 = "present";
        }
      }
    } else if ((m = SBP_ONLY_RE.exec(norm)) !== null) {
      const sbp = Number(m[1]);
      if (sbp >= 45 && sbp <= 290) {
        bedsideVitals.sbp_mmhg = sbp;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "sbp_mmhg", `PAS: ${sbp} mmHg`, sbp, m.index, m.index + m[0].length);
        if (sbp >= 220 && catById.has("severe_hypertension_sbp_gt_220")) {
          conceptFindings.severe_hypertension_sbp_gt_220 = "present";
        }
      }
    }

    GCS_RE.lastIndex = 0;
    if ((m = GCS_RE.exec(norm)) !== null) {
      const val = Number(m[1]);
      if (val >= 3 && val <= 15) {
        bedsideVitals.gcs_total = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "gcs_total", `GCS: ${val}/15`, val, m.index, m.index + m[0].length);
      }
    }

    GLU_RE.lastIndex = 0;
    if ((m = GLU_RE.exec(norm)) !== null) {
      const val = Number(m[1]);
      if (val >= 15 && val <= 1500) {
        bedsideVitals.capillary_glucose_mg_dl = val;
        markSpan(m.index, m.index + m[0].length);
        pushMatch("vital", "capillary_glucose_mg_dl", `Glucemia: ${val} mg/dL`, val, m.index, m.index + m[0].length);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Pass 2C: Multi-Cue 2-Axis ALICIA Onset Tempo
  // -------------------------------------------------------------------------
  const explicitAoc = TEMPO_EXPLICIT_AOC_RE.exec(norm);
  if (explicitAoc) {
    onsetTempo = "acute_on_chronic";
    pushMatch("tempo", "acute_on_chronic", "Curso: Crónico reagudizado", "acute_on_chronic", explicitAoc.index, explicitAoc.index + explicitAoc[0].length);
  } else {
    const baseProg = TEMPO_BASELINE_PROGRESSIVE_RE.exec(norm);
    const acuteInfl = TEMPO_ACUTE_INFLECTION_RE.exec(norm);
    if (baseProg && acuteInfl) {
      // Compositional synthesis: progressive/chronic baseline + acute/sudden inflection -> acute_on_chronic!
      onsetTempo = "acute_on_chronic";
      pushMatch("tempo", "acute_on_chronic", "Curso: Crónico reagudizado", "acute_on_chronic", acuteInfl.index, acuteInfl.index + acuteInfl[0].length);
    } else {
      for (let i = 1; i < TEMPO_PATTERNS.length; i++) {
        const tp = TEMPO_PATTERNS[i];
        const tm = tp.re.exec(norm);
        if (tm) {
          onsetTempo = tp.tempoId;
          pushMatch("tempo", tp.tempoId, `Curso: ${tp.labelEs}`, tp.tempoId, tm.index, tm.index + tm[0].length);
          break;
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Pass 2D: Antecedent Modifiers + ConText-Safe Oncology Terrain Extractor
  // -------------------------------------------------------------------------
  for (const mc of MODIFIER_CHECKS) {
    const mm = mc.re.exec(norm);
    if (mm) {
      const verdict = evaluateSpanContext(getClauseCtxForPos(mm.index), mm.index, mm.index + mm[0].length);
      if (verdict === "asserted" && !(mc.key in patientModifiers)) {
        patientModifiers[mc.key] = mc.val;
        pushMatch("modifier", mc.key, mc.label, mc.val, mm.index, mm.index + mm[0].length);
      }
    }
  }

  // Oncology terrain (active_cancer, metastatic_cancer, antineoplastic_therapy) with remission shield
  const ONCO_REMISSION_SHIELD_RE =
    /\b(?:en\s+remision(?:\s+completa)?|curad[oa]\s+hace|libre\s+de\s+enfermedad|antecedente\s+remoto\s+de\s+(?:cancer|ca|neoplasia|tumor))\b/;
  const ONCO_ACTIVE_CANCER_RE =
    /\b(?:cancer\s+de\s+(?:mama|seno|ceno|pulmon|colon|recto|prostata|pancreas|rinon|ovario|estomago|gastrico|higado|vejiga|cuello\s+uterino|endometrio|tiroides|esofago|piel)|cancer\s+(?:mamario|pulmonar|colorrectal|gastrico|prostatico|pancreatico|renal|ovarico|hepatico|metastasico|avanzado|activo)|ca\s+de\s+(?:mama|seno|ceno|pulmon|colon|prostata)|carcinoma(?:\s+de\s+(?:mama|seno|ceno|pulmon|colon|prostata))?|adenocarcinoma|leucemia|linfoma|mieloma\s+multiple|melanoma|sarcoma|neoplasia\s+maligna|tumor\s+maligno|paciente\s+oncologic[oa]|enfermedad\s+oncologica\s+activa)\b/g;
  const ONCO_METASTATIC_RE =
    /\b(?:metastasic[oa]s?|metastasis(?:\s+(?:oseas?|hepaticas?|pulmonares?|cerebrales?|viscerales?|a\s+distancia))?|estadio\s+(?:iv|4)\b|enfermedad\s+diseminada|secundarismo)\b/g;
  const ONCO_THERAPY_PATTERNS: ReadonlyArray<{ readonly cls: AntineoplasticTherapyClass; readonly label: string; readonly re: RegExp; readonly rank: number }> = [
    { cls: "cytotoxic_chemo", label: "Terapia antineoplásica: Quimioterapia citotóxica", re: /\b(?:quimioterapia(?:\s+citotoxica)?|quimio(?:terapia)?\s+reciente|en\s+quimioterapia)\b/g, rank: 60 },
    { cls: "checkpoint_inhibitor", label: "Terapia antineoplásica: Inmunoterapia (ICI)", re: /\b(?:inmunoterapia|inhibidor(?:es)?\s+de\s+checkpoint|anti\s*pd\s*1|anti\s*pdl\s*1|anti\s*ctla\s*4)\b/g, rank: 55 },
    { cls: "cdk4_6_inhibitor", label: "Terapia antineoplásica: Inhibidor CDK4/6", re: /\b(?:inhibidor(?:es)?\s+(?:de\s+)?cdk\s*4\s*\/?\s*6|cdk\s*4\s*\/?\s*6)\b/g, rank: 50 },
    { cls: "targeted_tki_her2_vegf", label: "Terapia antineoplásica: Terapia dirigida (TKI/anti-HER2)", re: /\b(?:terapia\s+dirigida|anti\s*her2|inhibidor\s+de\s+tirosina\s+quinasa)\b/g, rank: 45 },
    { cls: "endocrine_only", label: "Terapia antineoplásica: Hormonoterapia / endocrina", re: /\b(?:hormonoterapia|terapia\s+endocrina|bloqueo\s+hormonal)\b/g, rank: 30 },
  ];
  const THERAPY_RANK: Readonly<Record<string, number>> = {
    cytotoxic_chemo: 60,
    checkpoint_inhibitor: 55,
    cdk4_6_inhibitor: 50,
    targeted_tki_her2_vegf: 45,
    other_antineoplastic: 40,
    endocrine_only: 30,
  };
  const setAntineoplasticClass = (cls: AntineoplasticTherapyClass, label: string, s: number, e: number) => {
    const cur = String(patientModifiers.antineoplastic_therapy ?? "");
    if ((THERAPY_RANK[cls] ?? 0) > (THERAPY_RANK[cur] ?? 0)) {
      patientModifiers.antineoplastic_therapy = cls;
      pushMatch("modifier", `antineoplastic_therapy:${cls}`, label, cls, s, e);
    }
  };

  ONCO_ACTIVE_CANCER_RE.lastIndex = 0;
  let om: RegExpExecArray | null;
  while ((om = ONCO_ACTIVE_CANCER_RE.exec(norm)) !== null) {
    const clCtx = getClauseCtxForPos(om.index);
    const verdict = evaluateSpanContext(clCtx, om.index, om.index + om[0].length);
    if (verdict === "asserted" && !ONCO_REMISSION_SHIELD_RE.test(clCtx.text)) {
      if (!("active_cancer" in patientModifiers)) {
        patientModifiers.active_cancer = true;
        pushMatch("modifier", "active_cancer", "Antecedente: Cáncer activo", true, om.index, om.index + om[0].length);
      }
      break;
    }
  }
  ONCO_METASTATIC_RE.lastIndex = 0;
  while ((om = ONCO_METASTATIC_RE.exec(norm)) !== null) {
    const clCtx = getClauseCtxForPos(om.index);
    const verdict = evaluateSpanContext(clCtx, om.index, om.index + om[0].length);
    if (verdict === "asserted" && !ONCO_REMISSION_SHIELD_RE.test(clCtx.text)) {
      if (!("metastatic_cancer" in patientModifiers)) {
        patientModifiers.metastatic_cancer = true;
        pushMatch("modifier", "metastatic_cancer", "Antecedente: Enfermedad metastásica", true, om.index, om.index + om[0].length);
      }
      if (!("active_cancer" in patientModifiers)) {
        patientModifiers.active_cancer = true;
      }
      break;
    }
  }
  for (const tp of ONCO_THERAPY_PATTERNS) {
    tp.re.lastIndex = 0;
    while ((om = tp.re.exec(norm)) !== null) {
      const clCtx = getClauseCtxForPos(om.index);
      const verdict = evaluateSpanContext(clCtx, om.index, om.index + om[0].length);
      if (verdict === "asserted" && !ONCO_REMISSION_SHIELD_RE.test(clCtx.text)) {
        setAntineoplasticClass(tp.cls, tp.label, om.index, om.index + om[0].length);
        if (!("active_cancer" in patientModifiers)) {
          patientModifiers.active_cancer = true;
        }
        break;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Pass 3: Anchor-Gated Numeric Diagnostic Tests + LVEF + ABG (digit-gated!)
  // -------------------------------------------------------------------------
  if (hasDigits) {
    const testedUids = new Set<number>();
    const candidateNumTests: CompiledNumTest[] = [];

    // Inspect up to 8 tokens before each digit token to look up matching anchors
    for (let di = 0; di < digitTokenIndices.length; di++) {
      const dTokIdx = digitTokenIndices[di];
      const dClause = tokens[dTokIdx].clauseIdx;
      const lookStart = Math.max(0, dTokIdx - 8);
      for (let k = lookStart; k <= dTokIdx; k++) {
        const tok = tokens[k];
        if (tok.clauseIdx !== dClause) continue;
        const hits = narIndex._numTestsByAnchor.get(tok.text);
        if (hits) {
          for (let h = 0; h < hits.length; h++) {
            const nt = hits[h];
            if (!testedUids.has(nt.uid)) {
              testedUids.add(nt.uid);
              candidateNumTests.push(nt);
            }
          }
        }
      }
    }
    for (let u = 0; u < narIndex._unanchoredNumTests.length; u++) {
      candidateNumTests.push(narIndex._unanchoredNumTests[u]);
    }
    // Preserve deterministic schema order
    candidateNumTests.sort((a, b) => a.uid - b.uid);

    for (let i = 0; i < candidateNumTests.length; i++) {
      const nt = candidateNumTests[i];
      if (!catById.has(nt.testId) || nt.testId in conceptTests) continue;
      const nm = nt.re.exec(norm);
      if (nm) {
        // Guard: "ECG de 12 derivaciones" is an electrocardiogram, NOT Escala de Coma de Glasgow (GCS 12)!
        if (nt.testId === "tbi_gcs_serial_severity" && /^\s*derivaci/i.test(norm.slice(nm.index + nm[0].length))) {
          continue;
        }
        const val = parseLocaleFloat(nm[1]);
        if (Number.isFinite(val) && val >= nt.min && val <= nt.max) {
          conceptTests[nt.testId] = val;
          markSpan(nm.index, nm.index + nm[0].length);
          pushMatch("test", nt.testId, `${nt.labelPrefix}: ${val}${nt.unit}`, val, nm.index, nm.index + nm[0].length);
        }
      }
    }

    // LVEF numeric detection -> HFrEF (<=40%) vs HFpEF (>=50%)
    const lvefM = LVEF_RE.exec(norm);
    if (lvefM) {
      const ef = Number(lvefM[1]);
      if (ef >= 10 && ef <= 40 && catById.has("transthoracic_echocardiogram")) {
        conceptTests.transthoracic_echocardiogram = "positive";
        markSpan(lvefM.index, lvefM.index + lvefM[0].length);
        pushMatch("test", "transthoracic_echocardiogram", `Ecocardiograma: FEVI ${ef}% (≤40%)`, "positive", lvefM.index, lvefM.index + lvefM[0].length);
      } else if (ef >= 50 && ef <= 85 && catById.has("transthoracic_echocardiogram_hfpef")) {
        conceptTests.transthoracic_echocardiogram_hfpef = "positive";
        markSpan(lvefM.index, lvefM.index + lvefM[0].length);
        pushMatch("test", "transthoracic_echocardiogram_hfpef", `Ecocardiograma: FEVI ${ef}% (≥50%)`, "positive", lvefM.index, lvefM.index + lvefM[0].length);
      }
    }

    // ABG hypercapnic acidosis (pH + PaCO2)
    const phM = ABG_PH_RE.exec(norm);
    const paco2M = ABG_PACO2_RE.exec(norm);
    if (phM && paco2M && catById.has("abg_hypercapnia_respiratory_acidosis")) {
      const ph = parseLocaleFloat(phM[1]);
      const pco2 = Number(paco2M[1]);
      const sMin = Math.min(phM.index, paco2M.index);
      const eMax = Math.max(phM.index + phM[0].length, paco2M.index + paco2M[0].length);
      if (ph <= 7.35 && pco2 >= 45) {
        conceptTests.abg_hypercapnia_respiratory_acidosis = "acute_respiratory_acidosis_ph_le_7_35";
        pushMatch("test", "abg_hypercapnia_respiratory_acidosis", `EAG: Acidosis hipercápnica (pH ${ph}, PaCO2 ${pco2})`, "acute_respiratory_acidosis_ph_le_7_35", sMin, eMax, {
          matchedOverride: `${phM[0]} / ${paco2M[0]}`,
        });
      } else if (ph > 7.35 && pco2 > 45) {
        conceptTests.abg_hypercapnia_respiratory_acidosis = "compensated_hypercapnia_gt_45";
        pushMatch("test", "abg_hypercapnia_respiratory_acidosis", `EAG: Hipercapnia compensada (pH ${ph}, PaCO2 ${pco2})`, "compensated_hypercapnia_gt_45", sMin, eMax, {
          matchedOverride: `${phM[0]} / ${paco2M[0]}`,
        });
      }
    }
  }

  // Built-in complex qualitative test regexes (ConText-scoped: never assert positive when negated/hypothetical/family/remote_past!)
  for (let i = 0; i < BUILTIN_QUAL_TEST_REGEXES.length; i++) {
    const qt = BUILTIN_QUAL_TEST_REGEXES[i];
    if (!catById.has(qt.testId) || qt.testId in conceptTests) continue;
    const qm = qt.re.exec(norm);
    if (qm) {
      const qEnd = qm.index + qm[0].length;
      const verdict = evaluateSpanContext(getClauseCtxForPos(qm.index), qm.index, qEnd);
      if (verdict === "hypothetical" || verdict === "family" || verdict === "remote_past") {
        markSpan(qm.index, qEnd);
        continue;
      }
      if (verdict === "negated" && qt.value !== "negative") {
        markSpan(qm.index, qEnd);
        continue;
      }
      conceptTests[qt.testId] = qt.value;
      for (const [k, v] of qt.alsoSet ?? []) {
        if (catById.has(k) && !(k in conceptTests)) conceptTests[k] = v;
      }
      markSpan(qm.index, qEnd);
      pushMatch("test", qt.testId, qt.label, qt.value, qm.index, qEnd);
    }
  }

  // -------------------------------------------------------------------------
  // Pass 4: Unified O(W) Word-Level Phrase Trie Scan (Findings + Qual Tests + Drugs!)
  // -------------------------------------------------------------------------
  interface FindingCandidate {
    readonly conceptId: string;
    readonly start: number;
    readonly end: number;
    readonly length: number;
    readonly matchTier: number; // 3=curated/shared/dict, 2=disease-native exact Trie, 1=stemmed Trie, 0=compositional/1-tok glossary
    readonly ruleOrder: number;
    readonly intrinsicPolarity: "present" | "absent";
    readonly allowNegation: boolean;
    readonly isNoopShield?: boolean;
    readonly labelEs?: string;
  }

  interface QualCandidate {
    readonly testId: string;
    readonly value: string;
    readonly labelEs: string;
    readonly start: number;
    readonly end: number;
    readonly length: number;
    readonly matchTier: number;
  }

  interface DrugCandidate {
    readonly drugId: string;
    readonly labelEs: string;
    readonly start: number;
    readonly end: number;
    readonly length: number;
    readonly isExternal?: boolean;
  }

  const findingCandidates: FindingCandidate[] = [];
  const qualCandidates: QualCandidate[] = [];
  const drugCandidates: DrugCandidate[] = [];

  const trieRoot = narIndex._phraseTrie;
  const maxSteps = narIndex._maxPhraseTokens;
  const W = tokens.length;

  for (let i = 0; i < W; i++) {
    const startTok = tokens[i];
    const startClause = startTok.clauseIdx;
    let exactNode: PhraseTrieNode | undefined = trieRoot;
    let stemNode: PhraseTrieNode | undefined = enableStemFallback ? trieRoot : undefined;

    for (let step = 0; step < maxSteps && i + step < W; step++) {
      const tok = tokens[i + step];
      if (tok.clauseIdx !== startClause) break;

      if (exactNode) {
        exactNode = exactNode.exact?.get(tok.text);
        if (exactNode?.payloads) {
          const s = startTok.start;
          const e = tok.end;
          for (let p = 0; p < exactNode.payloads.length; p++) {
            const pl = exactNode.payloads[p];
            if (pl.kind === "finding") {
              findingCandidates.push({
                conceptId: pl.id,
                start: s,
                end: e,
                length: e - s,
                matchTier: pl.matchTier,
                ruleOrder: pl.ruleOrder,
                intrinsicPolarity: pl.intrinsicPolarity,
                allowNegation: pl.allowNegation,
              });
            } else if (pl.kind === "qual_test") {
              qualCandidates.push({
                testId: pl.id,
                value: pl.value,
                labelEs: pl.labelEs,
                start: s,
                end: e,
                length: e - s,
                matchTier: pl.matchTier,
              });
            } else if (pl.kind === "drug" || pl.kind === "external_drug") {
              drugCandidates.push({
                drugId: pl.id,
                labelEs: pl.labelEs,
                start: s,
                end: e,
                length: e - s,
                isExternal: pl.kind === "external_drug",
              });
            } else if (pl.kind === "noop_shield") {
              findingCandidates.push({
                conceptId: pl.id,
                start: s,
                end: e,
                length: e - s,
                matchTier: pl.matchTier,
                ruleOrder: pl.ruleOrder,
                intrinsicPolarity: "present",
                allowNegation: false,
                isNoopShield: true,
                labelEs: pl.labelEs,
              });
            }
          }
        }
      }

      if (stemNode) {
        stemNode = stemNode.stem?.get(tok.stem);
        if (stemNode?.payloads) {
          const s = startTok.start;
          const e = tok.end;
          for (let p = 0; p < stemNode.payloads.length; p++) {
            const pl = stemNode.payloads[p];
            if (pl.kind === "finding") {
              findingCandidates.push({
                conceptId: pl.id,
                start: s,
                end: e,
                length: e - s,
                matchTier: 1,
                ruleOrder: pl.ruleOrder,
                intrinsicPolarity: pl.intrinsicPolarity,
                allowNegation: pl.allowNegation,
              });
            } else if (pl.kind === "qual_test") {
              qualCandidates.push({
                testId: pl.id,
                value: pl.value,
                labelEs: pl.labelEs,
                start: s,
                end: e,
                length: e - s,
                matchTier: 1,
              });
            }
          }
        }
      }

      if (!exactNode && !stemNode) break;
    }
  }

  // Commit Trie qualitative tests (longest match first) before findings so tests claim their spans cleanly
  qualCandidates.sort((a, b) => b.length - a.length || b.matchTier - a.matchTier || a.start - b.start || cmpStr(a.testId, b.testId));
  for (let i = 0; i < qualCandidates.length; i++) {
    const qc = qualCandidates[i];
    if (!catById.has(qc.testId) || qc.testId in conceptTests) continue;
    if (overlaps(qc.start, qc.end)) continue;
    const verdict = evaluateSpanContext(getClauseCtxForPos(qc.start), qc.start, qc.end);
    if (verdict === "hypothetical" || verdict === "family" || verdict === "remote_past") {
      markSpan(qc.start, qc.end);
      continue;
    }
    if (verdict === "negated" && qc.value !== "negative") {
      markSpan(qc.start, qc.end);
      continue;
    }
    conceptTests[qc.testId] = qc.value;
    markSpan(qc.start, qc.end);
    pushMatch("test", qc.testId, qc.labelEs, qc.value, qc.start, qc.end);
  }

  // -------------------------------------------------------------------------
  // Pass 5: Compositional Spanish Clinical Frame Engine (clause-window rules)
  // -------------------------------------------------------------------------
  if (enableCompositional) {
    const narrativeHasDyspnea = tokens.some((t) => G_DYSPNEA.has(t.stem));

    for (let ci = 0; ci < clauses.length; ci++) {
      const cl = clauses[ci];
      const tStart = cl.tokenStart;
      const tEnd = cl.tokenEnd;

      const edemaIdx: number[] = [];
      const lowerLimbIdx: number[] = [];
      const bilatIdx: number[] = [];
      const unilatIdx: number[] = [];
      const coughIdx: number[] = [];
      const sputumIdx: number[] = [];
      const limitIdx: number[] = [];
      const gaitIdx: number[] = [];
      const worsenIdx: number[] = [];
      const suddenIdx: number[] = [];

      for (let ti = tStart; ti < tEnd; ti++) {
        const tok = tokens[ti];
        const st = tok.stem;
        if (G_EDEMA.has(st)) edemaIdx.push(ti);
        if (G_LOWER_LIMB.has(st)) lowerLimbIdx.push(ti);
        if (st === "miembros" && ti + 1 < tEnd && tokens[ti + 1].stem === "inferior") lowerLimbIdx.push(ti);
        if (G_BILATERAL.has(st)) bilatIdx.push(ti);
        if (G_UNILATERAL.has(st)) unilatIdx.push(ti);
        if (G_COUGH.has(st)) coughIdx.push(ti);
        if (G_SPUTUM.has(st)) sputumIdx.push(ti);
        if (G_LIMITATION.has(st)) limitIdx.push(ti);
        if (G_GAIT.has(st)) gaitIdx.push(ti);
        if (G_WORSENING.has(st)) worsenIdx.push(ti);
        if (G_SUDDEN.has(st)) suddenIdx.push(ti);
      }

      // Frame 1: Bilateral vs Unilateral Lower-Limb Edema (window <= 6 tokens)
      for (const ei of edemaIdx) {
        let bestLimb = -1;
        let bestDist = 7;
        for (const li of lowerLimbIdx) {
          const d = Math.abs(li - ei);
          if (d <= 6 && d < bestDist) {
            bestDist = d;
            bestLimb = li;
          }
        }
        if (bestLimb !== -1) {
          const wMin = Math.min(ei, bestLimb);
          const wMax = Math.max(ei, bestLimb);
          const hasBilat = bilatIdx.some((bi) => bi >= wMin - 3 && bi <= wMax + 3);
          const hasUnilat = unilatIdx.some((ui) => ui >= wMin - 3 && ui <= wMax + 3);
          const isPluralRaw = G_PLURAL_LOWER_LIMB_RAW.has(tokens[bestLimb].text);

          const spanStart = tokens[wMin].start;
          const spanEnd = tokens[wMax].end;
          if (hasUnilat && !hasBilat && catById.has("concept_unilateral_leg_swelling")) {
            findingCandidates.push({
              conceptId: "concept_unilateral_leg_swelling",
              start: spanStart,
              end: spanEnd,
              length: spanEnd - spanStart,
              matchTier: 0,
              ruleOrder: 900001,
              intrinsicPolarity: "present",
              allowNegation: true,
            });
          } else if ((hasBilat || isPluralRaw) && catById.has("concept_bilateral_peripheral_edema")) {
            findingCandidates.push({
              conceptId: "concept_bilateral_peripheral_edema",
              start: spanStart,
              end: spanEnd,
              length: spanEnd - spanStart,
              matchTier: 0,
              ruleOrder: 900002,
              intrinsicPolarity: "present",
              allowNegation: true,
            });
          }
        }
      }

      // Frame 2: Telegraphic / Window Productive Cough (cough + sputum within <= 4 tokens)
      if (catById.has("concept_productive_cough")) {
        for (const ci2 of coughIdx) {
          for (const si of sputumIdx) {
            if (Math.abs(si - ci2) <= 4) {
              const s = tokens[Math.min(ci2, si)].start;
              const e = tokens[Math.max(ci2, si)].end;
              findingCandidates.push({
                conceptId: "concept_productive_cough",
                start: s,
                end: e,
                length: e - s,
                matchTier: 0,
                ruleOrder: 900003,
                intrinsicPolarity: "present",
                allowNegation: true,
              });
            }
          }
        }
      }

      // Frame 3: Gait / Mobility Limitation (limitation + gait within <= 5 tokens)
      if (catById.has("concept_gait_mobility_limitation")) {
        for (const lmi of limitIdx) {
          for (const gi of gaitIdx) {
            if (Math.abs(gi - lmi) <= 5) {
              const s = tokens[Math.min(lmi, gi)].start;
              const e = tokens[Math.max(lmi, gi)].end;
              findingCandidates.push({
                conceptId: "concept_gait_mobility_limitation",
                start: s,
                end: e,
                length: e - s,
                matchTier: 0,
                ruleOrder: 900004,
                intrinsicPolarity: "present",
                allowNegation: true,
              });
            }
          }
        }
      }

      // Frame 4: Sudden / Acute Worsening co-occurring with Dyspnea -> concept_acute_worsening_dyspnea
      if (narrativeHasDyspnea && catById.has("concept_acute_worsening_dyspnea")) {
        for (const wi of worsenIdx) {
          for (const sui of suddenIdx) {
            if (Math.abs(sui - wi) <= 4) {
              const s = tokens[Math.min(wi, sui)].start;
              const e = tokens[Math.max(wi, sui)].end;
              findingCandidates.push({
                conceptId: "concept_acute_worsening_dyspnea",
                start: s,
                end: e,
                length: e - s,
                matchTier: 0,
                ruleOrder: 900005,
                intrinsicPolarity: "present",
                allowNegation: true,
              });
            }
          }
        }
      }
    }

    // Frame 5 (Stroke-Window Context Guard): bare "hace 1–3 horas" / "hace 30–45 minutos" ONLY asserts
    // `known_onset_or_last_known_well_lt_4_5h` when a neurologic stroke finding is present (NEVER on chest pain/GI!).
    if (hasDigits && catById.has("known_onset_or_last_known_well_lt_4_5h")) {
      const STROKE_NEURO_CIDS = new Set([
        "concept_focal_neuro_weakness",
        "concept_facial_droop",
        "concept_speech_deficit",
        "sudden_visual_field_cut_or_ataxia",
        "concept_thunderclap_headache",
      ]);
      const hasStrokeNeuro = findingCandidates.some((fc) => !fc.isNoopShield && STROKE_NEURO_CIDS.has(fc.conceptId));
      if (hasStrokeNeuro) {
        const strokeWinRe = /\bhace\s+(?:[123]\s*horas?|(?:15|20|30|40|45|50|60|90)\s*minutos?)\b/g;
        let swm: RegExpExecArray | null;
        while ((swm = strokeWinRe.exec(norm)) !== null) {
          findingCandidates.push({
            conceptId: "known_onset_or_last_known_well_lt_4_5h",
            start: swm.index,
            end: swm.index + swm[0].length,
            length: swm[0].length,
            matchTier: 1,
            ruleOrder: 900006,
            intrinsicPolarity: "present",
            allowNegation: false,
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Pass 6: Deterministic Span Resolution + Lazy Clause-Cached ConText / NegEx
  // -------------------------------------------------------------------------
  findingCandidates.sort(
    (a, b) =>
      b.length - a.length ||
      b.matchTier - a.matchTier ||
      a.start - b.start ||
      a.ruleOrder - b.ruleOrder ||
      cmpStr(a.conceptId, b.conceptId),
  );

  // Skip text-based vital finding if the exact corresponding numeric vital was already entered cleanly
  const vitalLockedConcept = new Set<string>();
  if (bedsideVitals.temp_c !== undefined) {
    vitalLockedConcept.add("concept_fever");
    vitalLockedConcept.add("concept_hypothermia");
  }
  if (bedsideVitals.spo2_pct !== undefined) vitalLockedConcept.add("concept_hypoxemia");
  if (bedsideVitals.rr_bpm !== undefined) vitalLockedConcept.add("concept_tachypnea");
  if (bedsideVitals.hr_bpm !== undefined) vitalLockedConcept.add("concept_tachycardia");
  if (bedsideVitals.sbp_mmhg !== undefined) vitalLockedConcept.add("concept_hypotension");
  if (bedsideVitals.capillary_glucose_mg_dl !== undefined) vitalLockedConcept.add("concept_hyperglycemia_ge_200");

  const recordedGlossaryTerms: RecordedGlossaryTerm[] = [];
  const extraHighlightSpans: NarrativeHighlightSpan[] = [];
  const mentionsByConcept = new Map<
    string,
    Array<{
      normStart: number;
      normEnd: number;
      rawStart: number;
      rawEnd: number;
      matched_text: string;
      polarity: "present" | "absent";
    }>
  >();

  // Pass 6A: Primary concept capture (1st mention per concept so distinct concepts sharing a synonym both activate!)
  for (let i = 0; i < findingCandidates.length; i++) {
    const c = findingCandidates[i];
    if (c.isNoopShield) {
      if (!overlaps(c.start, c.end)) {
        markSpan(c.start, c.end);
        const [rs, re] = toRawSpan(c.start, c.end);
        const matchedTxt = text.slice(rs, re);
        const lbl = c.labelEs ?? c.conceptId;
        recordedGlossaryTerms.push({
          dictionary_id: c.conceptId,
          label_es: lbl,
          matched_text: matchedTxt,
          start: rs,
          end: re,
        });
        extraHighlightSpans.push({
          kind: "semiology_glossary",
          id: c.conceptId,
          dictionary_id: c.conceptId,
          label_es: lbl,
          matched_text: matchedTxt,
          start: rs,
          end: re,
        });
      }
      continue;
    }
    if (!catById.has(c.conceptId)) continue;
    if (!vitalLockedConcept.has(c.conceptId) && mentionsByConcept.has(c.conceptId)) continue;
    if (overlaps(c.start, c.end)) continue;

    const verdict = evaluateSpanContext(getClauseCtxForPos(c.start), c.start, c.end, c.conceptId);
    if (verdict === "hypothetical" || verdict === "family" || verdict === "remote_past") {
      markSpan(c.start, c.end); // Prevent shorter sub-spans inside an excluded scope from firing!
      continue;
    }

    let polarity: "present" | "absent" = c.intrinsicPolarity;
    if (c.allowNegation && verdict === "negated") {
      polarity = polarity === "present" ? "absent" : "present";
    }

    markSpan(c.start, c.end);
    const [rs, re] = toRawSpan(c.start, c.end);
    const matchedTxt = text.slice(rs, re);

    // If a numeric vital already owns this concept, keep H-CCLR free of double-counting
    // while still underlining & exposing the hoverable symptom span!
    if (vitalLockedConcept.has(c.conceptId)) {
      const catEntry = catById.get(c.conceptId);
      extraHighlightSpans.push({
        kind: "finding",
        id: c.conceptId,
        label_es: catEntry?.label_es ?? c.conceptId,
        matched_text: matchedTxt,
        start: rs,
        end: re,
        polarity,
        granularity: narIndex._coarseConceptIds.has(c.conceptId) ? "coarse_symptom" : "atomic",
        superseded_by_vital: true,
      });
      continue;
    }

    mentionsByConcept.set(c.conceptId, [
      {
        normStart: c.start,
        normEnd: c.end,
        rawStart: rs,
        rawEnd: re,
        matched_text: matchedTxt,
        polarity,
      },
    ]);
  }

  // Pass 6B: Secondary multi-mention capture on remaining unmarked spans (underlines ALL synonym mentions
  // like "disuria" + "urgencia miccional" & detects opposite-polarity conflicts without stealing spans from distinct concepts!)
  for (let i = 0; i < findingCandidates.length; i++) {
    const c = findingCandidates[i];
    if (c.isNoopShield || vitalLockedConcept.has(c.conceptId)) continue;
    const bucket = mentionsByConcept.get(c.conceptId);
    if (!bucket) continue;
    if (overlaps(c.start, c.end)) continue;

    const verdict = evaluateSpanContext(getClauseCtxForPos(c.start), c.start, c.end, c.conceptId);
    if (verdict === "hypothetical" || verdict === "family" || verdict === "remote_past") {
      markSpan(c.start, c.end);
      continue;
    }

    let polarity: "present" | "absent" = c.intrinsicPolarity;
    if (c.allowNegation && verdict === "negated") {
      polarity = polarity === "present" ? "absent" : "present";
    }

    markSpan(c.start, c.end);
    const [rs, re] = toRawSpan(c.start, c.end);
    bucket.push({
      normStart: c.start,
      normEnd: c.end,
      rawStart: rs,
      rawEnd: re,
      matched_text: text.slice(rs, re),
      polarity,
    });
  }

  // Finalize deduplicated finding matches with multi-mention preservation & disjunctive opposite-polarity safety
  for (const [cid, list] of mentionsByConcept.entries()) {
    list.sort((a, b) => a.rawStart - b.rawStart || a.rawEnd - b.rawEnd);
    const hasPresent = list.some((mItem) => mItem.polarity === "present");
    const hasAbsent = list.some((mItem) => mItem.polarity === "absent");
    const finalPolarity: "present" | "absent" = hasPresent ? "present" : "absent";
    const polarityConflict = hasPresent && hasAbsent;
    const rep = list.find((mItem) => mItem.polarity === finalPolarity) ?? list[0];
    conceptFindings[cid] = finalPolarity;
    const catEntry = catById.get(cid);
    const gran: "coarse_symptom" | "atomic" = narIndex._coarseConceptIds.has(cid) ? "coarse_symptom" : "atomic";
    matches.push({
      kind: "finding",
      id: cid,
      label_es: catEntry?.label_es ?? cid,
      value: finalPolarity,
      polarity: finalPolarity,
      granularity: gran,
      source: "narrative_auto",
      matched_text: rep.matched_text,
      start: rep.rawStart,
      end: rep.rawEnd,
      mentions: list.map((mItem) => ({
        matched_text: mItem.matched_text,
        start: mItem.rawStart,
        end: mItem.rawEnd,
        polarity: mItem.polarity,
      })),
      ...(polarityConflict ? { polarity_conflict: true } : {}),
    });
  }

  // -------------------------------------------------------------------------
  // Pass 7: Baseline Medications (Tier-1 PASCAL-Rx + Tier-2 External ATC Lexicon, excluding negated/hypothetical/family)
  // -------------------------------------------------------------------------
  const seenDrugs = new Set<string>();
  const seenExtDrugs = new Set<string>();
  drugCandidates.sort((a, b) => b.length - a.length || a.start - b.start || cmpStr(a.drugId, b.drugId));
  for (let i = 0; i < drugCandidates.length; i++) {
    const dc = drugCandidates[i];
    if (dc.isExternal ? seenExtDrugs.has(dc.drugId) : seenDrugs.has(dc.drugId)) continue;
    if (overlaps(dc.start, dc.end)) continue;
    const verdict = evaluateSpanContext(getClauseCtxForPos(dc.start), dc.start, dc.end);
    if (verdict !== "asserted") continue;
    if (dc.isExternal) {
      const extEntry = getExternalRxById(dc.drugId);
      if (!extEntry) continue;
      seenExtDrugs.add(dc.drugId);
      baselineExternalDrugs.push(toExternalBaselineDrugSpec(extEntry));
      markSpan(dc.start, dc.end);
      pushMatch("external_drug", dc.drugId, dc.labelEs, extEntry.atc[0] ?? dc.drugId, dc.start, dc.end);
      if (extEntry.implied_antineoplastic_therapy) {
        const cls = extEntry.implied_antineoplastic_therapy;
        const cur = String(patientModifiers.antineoplastic_therapy ?? "");
        if ((THERAPY_RANK[cls] ?? 0) > (THERAPY_RANK[cur] ?? 0)) {
          patientModifiers.antineoplastic_therapy = cls;
        }
      }
      if (extEntry.implies_active_cancer && !("active_cancer" in patientModifiers)) {
        patientModifiers.active_cancer = true;
      }
    } else {
      seenDrugs.add(dc.drugId);
      baselineDrugIds.push(dc.drugId);
      markSpan(dc.start, dc.end);
      pushMatch("drug", dc.drugId, dc.labelEs, dc.drugId, dc.start, dc.end);
    }
  }

  baselineDrugIds.sort();
  baselineExternalDrugs.sort((a, b) => cmpStr(a.drug_id, b.drug_id));

  // Derive suggested chief complaints deterministically from matched present findings
  const validCcIds = new Set(
    (cube.explorer_concepts?.chief_complaints ?? []).map((cc) => cc.complaint_id),
  );
  const ccSet = new Set<string>();
  for (const [cid, state] of Object.entries(conceptFindings)) {
    if (state !== "present") continue;
    const ccId = CONCEPT_TO_CC_HINT[cid];
    if (ccId && validCcIds.has(ccId)) ccSet.add(ccId);
  }
  const suggestedChiefComplaintIds = Array.from(ccSet);

  matches.sort((a, b) => a.start - b.start || cmpStr(a.id, b.id));
  recordedGlossaryTerms.sort((a, b) => a.start - b.start || cmpStr(a.dictionary_id, b.dictionary_id));

  const highlightSpans: NarrativeHighlightSpan[] = [];
  for (let mi = 0; mi < matches.length; mi++) {
    const mt = matches[mi];
    if (mt.mentions && mt.mentions.length > 0) {
      for (const mn of mt.mentions) {
        highlightSpans.push({
          kind: mt.kind,
          id: mt.id,
          label_es: mt.label_es,
          matched_text: mn.matched_text,
          start: mn.start,
          end: mn.end,
          polarity: mn.polarity,
          ...(mt.granularity ? { granularity: mt.granularity } : {}),
          match_index: mi,
        });
      }
    } else {
      highlightSpans.push({
        kind: mt.kind,
        id: mt.id,
        label_es: mt.label_es,
        matched_text: mt.matched_text,
        start: mt.start,
        end: mt.end,
        ...(mt.polarity ? { polarity: mt.polarity } : {}),
        ...(mt.granularity ? { granularity: mt.granularity } : {}),
        match_index: mi,
      });
    }
  }
  for (let ei = 0; ei < extraHighlightSpans.length; ei++) {
    highlightSpans.push(extraHighlightSpans[ei]);
  }
  highlightSpans.sort((a, b) => a.start - b.start || b.end - a.end || cmpStr(a.id, b.id));

  return {
    raw_text: text,
    concept_findings: conceptFindings,
    concept_tests: conceptTests,
    bedside_vitals: bedsideVitals as BedsideVitalsInput,
    demographics: demographics as PatientDemographics,
    patient_modifiers: patientModifiers as PatientModifiers,
    baseline_drug_ids: baselineDrugIds,
    baseline_external_drugs: baselineExternalDrugs,
    onset_tempo: onsetTempo,
    suggested_chief_complaint_ids: suggestedChiefComplaintIds,
    matches,
    highlight_spans: highlightSpans,
    recorded_glossary_terms: recordedGlossaryTerms,
  };
}

// ============================================================================
// Stage 4: Sub-Millisecond VS Code-Style Clinical IntelliSense (`suggestClinicalTerms`)
// ============================================================================

// Reusable DP rows for bounded Damerau-Levenshtein (zero allocations per call!)
const DL_MAX_LEN = 48;
const DL_PREV2 = new Int32Array(DL_MAX_LEN + 1);
const DL_PREV1 = new Int32Array(DL_MAX_LEN + 1);
const DL_CURR = new Int32Array(DL_MAX_LEN + 1);

/**
 * Polarity-prefix safety firewall: blocks dangerous clinical fuzzy/phonetic flips
 * across both raw words and Spanish Clinical Metaphone stems:
 *   hipo<->hiper, bradi<->taqui, olig<->poli, anur<->poliur, disur<->diures,
 *   hematur<->hematem, disfag<->disfas/afas, midri<->mios, uni<->bi,
 *   normo/eu/afebr<->hiper/hipo/taqui/febr, izquierd<->derech, agud<->cronic.
 */
const POLARITY_OPPOSITE_PAIRS: ReadonlyArray<readonly [readonly string[], readonly string[]]> = [
  [["hipo", "ipo"], ["hiper", "iper"]],
  [["bradi", "brad"], ["taqui", "taki", "taq"]],
  [["olig", "olik"], ["poli"]],
  [["anur"], ["poliur", "disur", "hematur"]],
  [["disur"], ["diures", "hematur", "poliur"]],
  [["hematur", "ematur"], ["hematem", "ematem", "hematoq", "emato"]],
  [["disfag", "disfaj"], ["disfas", "afas"]],
  [["midri"], ["mios"]],
  [["unilat"], ["bilat"]],
  [["normo", "eupne", "afebr"], ["hiper", "hipo", "taqui", "bradi", "febr", "disne"]],
  [["izquierd", "iskierd"], ["derech", "dereX"]],
  [["agud", "akud"], ["cronic", "kronik"]],
];

function hasDangerousPolarityFlip(a: string, b: string): boolean {
  for (let i = 0; i < POLARITY_OPPOSITE_PAIRS.length; i++) {
    const [left, right] = POLARITY_OPPOSITE_PAIRS[i];
    let aL = false;
    let aR = false;
    let bL = false;
    let bR = false;
    for (let k = 0; k < left.length; k++) {
      if (a.startsWith(left[k])) aL = true;
      if (b.startsWith(left[k])) bL = true;
    }
    for (let k = 0; k < right.length; k++) {
      if (a.startsWith(right[k])) aR = true;
      if (b.startsWith(right[k])) bR = true;
    }
    if ((aL && bR) || (aR && bL)) return true;
  }
  return false;
}

/**
 * Bounded Damerau-Levenshtein distance with early exit (> maxDist returns maxDist + 1).
 * Uses module-level typed arrays -> ZERO heap allocations!
 */
function boundedDamerauLevenshtein(a: string, b: string, maxDist: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (la > DL_MAX_LEN || lb > DL_MAX_LEN) return maxDist + 1;
  if (hasDangerousPolarityFlip(a, b)) return maxDist + 1;

  for (let j = 0; j <= lb; j++) DL_PREV1[j] = j;

  for (let i = 1; i <= la; i++) {
    DL_CURR[0] = i;
    let rowMin = i;
    const ca = a.charCodeAt(i - 1);

    for (let j = 1; j <= lb; j++) {
      const cb = b.charCodeAt(j - 1);
      const cost = ca === cb ? 0 : 1;
      let val = DL_PREV1[j] + 1; // deletion
      const ins = DL_CURR[j - 1] + 1;
      if (ins < val) val = ins;
      const sub = DL_PREV1[j - 1] + cost;
      if (sub < val) val = sub;
      if (i > 1 && j > 1 && ca === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === cb) {
        const trans = DL_PREV2[j - 2] + 1;
        if (trans < val) val = trans;
      }
      DL_CURR[j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist) return maxDist + 1;

    for (let j = 0; j <= lb; j++) {
      DL_PREV2[j] = DL_PREV1[j];
      DL_PREV1[j] = DL_CURR[j];
    }
  }
  return DL_PREV1[lb];
}

function lowerBoundVocab(vocab: readonly string[], target: string): number {
  let lo = 0;
  let hi = vocab.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (vocab[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const CURSOR_CLAUSE_DELIM_RE = /[.;:,\n!?]/;
const PURE_NUMERIC_QUERY_RE = /^\d+(?:[.,]\d+)?\+?$/;
const ACTIVE_NEG_TAIL_RE =
  /(?:^|[\s,;:.])(?:sin(?:\s+antecedentes?\s+de|\s+evidencia\s+de)?|niega|negando|no\s+(?:presenta|refiere|tiene|muestra|hay)|ausencia\s+de|ni|no)\s*$/i;
const NEG_CUE_WORDS = new Set([
  "sin", "niega", "negando", "no", "ni", "ausencia", "presenta", "refiere", "tiene", "con", "y", "e", "o", "pero",
]);
const TERM_BOUNDARY_WORDS = new Set([
  "y", "e", "o", "ni", "sin", "con", "niega", "negando", "presenta", "refiere", "tiene", "pero",
]);
const SPANISH_STOPWORDS = new Set([
  "de", "del", "la", "el", "los", "las", "en", "con", "por", "para", "y", "e", "o", "u",
  "un", "una", "unos", "unas", "al", "se", "su", "sus", "que", "quien", "paciente", "pacientes",
  "anos", "edad", "dias", "horas", "meses", "semanas", "hace", "desde", "refiere", "presenta",
  "consulta", "acude", "ingresa", "lleva", "tiene", "esta", "estan", "fue", "muy", "menos",
  "bien", "todo", "toda", "todos", "todas", "cada", "otro", "otra", "otros", "otras",
  "este", "estos", "estas", "ese", "esa", "esos", "esas", "cual", "como", "cuando", "donde",
  "porque", "aunque", "pero", "sino", "tambien", "ademas", "luego", "despues", "antes",
  "durante", "hasta", "hacia", "sobre", "bajo", "entre", "tras", "ante", "segun", "contra",
  "mediante", "aproximadamente", "evolucion", "cuadro", "clinico", "historia", "motivo",
  "actual", "previo", "previa", "reciente", "ultimo", "ultima", "ultimos", "ultimas",
  "hoy", "ayer", "anoche", "manana", "tarde", "noche", "cuyo", "cuya", "mis", "nos", "les",
  "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez",
  "ambos", "ambas", "ningun", "ninguna", "algun", "alguna", "mismo", "misma", "solo", "sola",
  "poco", "mucha", "mucho", "bastante", "algo", "nada", "siempre", "nunca", "veces", "caso",
  "vez", "tipo", "forma", "parte", "zona", "area", "lado", "hay",
]);

/**
 * ConText-accurate live negation scope detector for Clinical IntelliSense (ZERO lookbehinds).
 * Respects Spanish pseudo-negations ("sin mejoría de...") and terminators ("niega fiebre pero presenta...").
 */
function detectLiveNegationScope(segNorm: string): boolean {
  if (segNorm.length === 0) return false;
  const pseudoNegs = collectCues(PSEUDO_NEGATION_RE, segNorm);
  const rawPreNegs = collectCues(PRE_NEGATION_RE, segNorm);
  let lastPre: SpanCue | null = null;
  for (let i = 0; i < rawPreNegs.length; i++) {
    const pn = rawPreNegs[i];
    let insidePseudo = false;
    for (let j = 0; j < pseudoNegs.length; j++) {
      if (pn.start >= pseudoNegs[j].start && pn.start < pseudoNegs[j].end) {
        insidePseudo = true;
        break;
      }
    }
    if (!insidePseudo) lastPre = pn;
  }
  if (!lastPre) return false;
  if (segNorm.length - lastPre.end > 42) return false;
  const terms = collectCues(NEGATION_TERMINATOR_RE, segNorm);
  for (let i = 0; i < terms.length; i++) {
    const tm = terms[i];
    if (tm.start < lastPre.end) continue;
    const tok = tm.text;
    if (
      (tok === "toma" || tok === "recibe" || tok === "usa") &&
      tm.start >= 3 &&
      segNorm.slice(tm.start - 3, tm.start) === "no "
    ) {
      continue;
    }
    return false;
  }
  return true;
}

function isRawWordChar(code: number): boolean {
  if (code < 256) return isWordCharCode(LATIN1_FOLD[code]);
  // Allow NFD combining diacritics (0x0300..0x036F) inside iOS-dictated words
  return code >= 0x0300 && code <= 0x036f;
}

function getOrBuildCatalogIndex(idx: CompiledNarrativeIndex): AutocompleteSubIndex {
  if (!idx._catalogIndex) {
    idx._catalogIndex = idx._buildCatalogIndex();
  }
  return idx._catalogIndex;
}

function entryToSuggestion(
  e: AutocompleteEntry,
  matchedAlias: string,
  matchKind: ClinicalTermSuggestion["match_kind"],
  score: number,
  enbsVal: number | undefined,
  informsActive: boolean,
  alreadyEntered: boolean,
): ClinicalTermSuggestion {
  return {
    kind: e.kind,
    id: e.id,
    label_es: e.label_es,
    insert_text_es: e.insert_text_es,
    matched_alias: matchedAlias,
    match_kind: matchKind,
    semiology_layer: e.semiology_layer,
    domain: e.domain,
    granularity: e.granularity,
    is_red_flag: e.is_red_flag,
    score: Math.round(score * 100) / 100,
    joint_enbs_clu: enbsVal !== undefined ? Math.round(enbsVal * 100) / 100 : null,
    informs_active_hypotheses: informsActive,
    already_entered: alreadyEntered,
    dictionary_id: e.dictionary_id,
    category: e.category,
    specialty: e.specialty,
    brief_def_es: e.brief_def_es,
    exam_cue_es: e.exam_cue_es,
    red_flag_note_es: e.red_flag_note_es,
    insert_negated_es: e.insert_negated_es,
    insert_template_es: e.insert_template_es,
    cursor_offset: e.cursor_offset,
    negatable: e.negatable,
    engine_linked: e.engine_linked,
    source_tier: e.source_tier,
  };
}

/**
 * VS Code-style Clinical IntelliSense v2 autocomplete & proactive ENBS discriminator engine.
 * Two-Tier CSR: Tier 1 (733 curated Spanish semiology dictionary entries, <0.2 ms keystroke)
 * + Lazy Tier 2 (full 1,211-disease catalog on explicit toggle or deep specialist queries >=5 chars).
 * Never mutates H-CCLR state until explicit clinician acceptance.
 */
export function suggestClinicalTerms(
  rawText: string,
  cursorPos: number,
  cube: DiseaseCubeV2,
  context?: ClinicalSuggestionContext,
): ClinicalSuggestionResponse {
  const text = String(rawText ?? "");
  const safeCursor = Math.max(0, Math.min(text.length, Number.isFinite(cursorPos) ? Math.floor(cursorPos) : text.length));
  const maxResults = Math.max(1, Math.min(20, context?.maxResults ?? 8));
  const includeProactive = context?.includeZeroQueryProactive !== false;
  const includeSpecificCatalog = Boolean(context?.includeSpecificCatalog);
  const minQueryLength = Math.max(1, context?.minQueryLength ?? 3);

  const idx =
    context?.narrativeIndex ??
    compileNarrativeIndex(cube, { compiledCubeIndex: context?.compiledIndex ?? null });

  // 1. Cursor-local fragment extraction (scans at most 56 chars backward)
  let segStart = Math.max(0, safeCursor - 56);
  for (let i = safeCursor - 1; i >= segStart; i--) {
    if (CURSOR_CLAUSE_DELIM_RE.test(text[i])) {
      segStart = i + 1;
      break;
    }
  }
  const segRaw = text.slice(segStart, safeCursor);
  const segNorm = normalizeNarrativeEs(segRaw);

  // Detect live Spanish negation scope at cursor (pseudo-negation & terminator safe!)
  const inNegationScope = detectLiveNegationScope(segNorm);

  // Extract trailing 1..3 word tokens using fast LATIN1_FOLD (zero per-char string allocations!)
  const wordSpans: Array<{ rawStart: number; rawEnd: number; normText: string }> = [];
  let p = 0;
  while (p < segRaw.length) {
    const code = segRaw.charCodeAt(p);
    if (code < 256 && isWordCharCode(LATIN1_FOLD[code])) {
      const ws = p;
      p++;
      while (p < segRaw.length && isRawWordChar(segRaw.charCodeAt(p))) {
        p++;
      }
      wordSpans.push({
        rawStart: segStart + ws,
        rawEnd: segStart + p,
        normText: normalizeNarrativeEs(segRaw.slice(ws, p)),
      });
    } else {
      p++;
    }
  }

  const trailingWhitespace = segRaw.length === 0 || /\s$/.test(segRaw);

  // Build context lookup maps (tiny: typically <=15 items)
  const enbsMap = new Map<string, number>();
  for (const r of context?.recommendedFindings ?? []) {
    enbsMap.set(r.concept_id, Math.max(enbsMap.get(r.concept_id) ?? 0, r.joint_enbs_clu));
  }
  for (const r of context?.recommendedTests ?? []) {
    enbsMap.set(r.concept_id, Math.max(enbsMap.get(r.concept_id) ?? 0, r.joint_enbs_clu));
  }

  const enteredSet =
    context?.alreadyEnteredIds instanceof Set
      ? context.alreadyEnteredIds
      : new Set<string>(context?.alreadyEnteredIds ?? []);

  const allowedCatSet =
    context?.allowedCategories && context.allowedCategories.length > 0
      ? new Set<SemiologyDictionaryCategory>(context.allowedCategories)
      : null;
  const isCategoryAllowed = (cat?: SemiologyDictionaryCategory): boolean =>
    !allowedCatSet || (cat !== undefined && allowedCatSet.has(cat));

  // 1.5 Stage 4.0: Guided Semiology Pull Detector (`signos `, `signos de `, `signos + cefalea`, `signos de deshid`, `signos de alarma`)
  // Strictly Tier-1 (NEVER triggers lazy Tier-2 _buildCatalogIndex!) and NEVER hijacks singular eponyms ("signo de Murphy").
  const pullTrigger = detectSemiologyPullTrigger(segRaw, segStart);
  if (pullTrigger) {
    const matchedClusters = matchPullClustersByDomain(pullTrigger.domainQuery);
    const clusterSummaries = matchedClusters.map(summarizePullCluster);
    if (pullTrigger.domainQuery.length === 0) {
      return {
        query: pullTrigger.matchedRaw,
        replace_start: pullTrigger.replaceStart,
        replace_end: safeCursor,
        in_negation_scope: inNegationScope,
        scope_used: "semiology_dict",
        pull_mode: "cluster_picker",
        active_pull_cluster: null,
        pull_clusters: listAllPullClusterSummaries(),
        pull_red_flags_only: false,
        suggestions: [],
      };
    }
    if (matchedClusters.length > 0) {
      const topCluster = matchedClusters[0];
      const pullItems = buildPullSuggestionsForClusterInternal(
        topCluster,
        idx,
        enbsMap,
        enteredSet,
        allowedCatSet,
        maxResults,
      );
      return {
        query: pullTrigger.matchedRaw,
        replace_start: pullTrigger.replaceStart,
        replace_end: safeCursor,
        in_negation_scope: inNegationScope,
        scope_used: "semiology_dict",
        pull_mode: "domain_pull",
        active_pull_cluster: summarizePullCluster(topCluster),
        pull_clusters: clusterSummaries,
        pull_red_flags_only: topCluster.cluster_id === "pull_alarma_general",
        suggestions: pullItems,
      };
    }
  }

  // 2. Proactive Zero-Query Mode (empty fragment or right after ", " / "sin " / "niega ")
  const isNegationCueOnly =
    wordSpans.length > 0 &&
    trailingWhitespace &&
    ACTIVE_NEG_TAIL_RE.test(segNorm) &&
    inNegationScope;

  if (wordSpans.length === 0 || (trailingWhitespace && (isNegationCueOnly || segRaw.trim().length === 0))) {
    if (!includeProactive || enbsMap.size === 0) {
      return {
        query: "",
        replace_start: safeCursor,
        replace_end: safeCursor,
        in_negation_scope: inNegationScope,
        scope_used: includeSpecificCatalog ? "hybrid_catalog" : "semiology_dict",
        suggestions: [],
      };
    }

    const proactive: ClinicalTermSuggestion[] = [];
    for (const [cid, enbs] of enbsMap.entries()) {
      if (enteredSet.has(cid)) continue;
      const dictE = idx._dictIndex.entryByKindId.get(`finding:${cid}`) ?? idx._dictIndex.entryByKindId.get(`test:${cid}`);
      if (dictE) {
        if (!isCategoryAllowed(dictE.category)) continue;
        const score = 100 + Math.min(45, 18 * Math.log1p(Math.max(0, enbs))) + (dictE.is_red_flag ? 6 : 0);
        proactive.push(entryToSuggestion(dictE, dictE.label_es, "proactive_enbs", score, enbs, true, false));
      } else {
        const cat = idx.compiled_cube_index.catById.get(cid);
        if (!cat) continue;
        const catKind = catToDictCategory(cat);
        if (!isCategoryAllowed(catKind)) continue;
        const score = 100 + Math.min(45, 18 * Math.log1p(Math.max(0, enbs))) + (cat.is_red_flag ? 6 : 0);
        proactive.push({
          kind: cat.kind,
          id: cat.concept_id,
          label_es: cat.label_es,
          insert_text_es: getInsertPhraseForConcept(idx, cat.kind, cat.concept_id),
          matched_alias: cat.label_es,
          match_kind: "proactive_enbs",
          semiology_layer: cat.semiology_layer,
          domain: cat.domain,
          granularity: cat.granularity ?? "atomic",
          is_red_flag: Boolean(cat.is_red_flag),
          score: Math.round(score * 100) / 100,
          joint_enbs_clu: Math.round(enbs * 100) / 100,
          informs_active_hypotheses: true,
          already_entered: false,
          category: catKind,
          negatable: cat.kind === "finding",
          engine_linked: true,
          source_tier: "cube_catalog",
        });
      }
    }
    proactive.sort((a, b) => b.score - a.score || cmpStr(a.id, b.id));
    return {
      query: "",
      replace_start: safeCursor,
      replace_end: safeCursor,
      in_negation_scope: inNegationScope,
      scope_used: includeSpecificCatalog ? "hybrid_catalog" : "semiology_dict",
      suggestions: proactive.slice(0, maxResults),
    };
  }

  // Dismiss when clinician just typed a trailing space after prose (unless proactive zero-query above matched)
  if (trailingWhitespace) {
    return {
      query: "",
      replace_start: safeCursor,
      replace_end: safeCursor,
      in_negation_scope: inNegationScope,
      scope_used: includeSpecificCatalog ? "hybrid_catalog" : "semiology_dict",
      suggestions: [],
    };
  }

  // Select trailing 1..3 non-negation-cue query tokens, resetting at clause connectors
  let activeSpans = wordSpans.slice(-3);
  for (let bi = activeSpans.length - 2; bi >= 0; bi--) {
    if (TERM_BOUNDARY_WORDS.has(activeSpans[bi].normText)) {
      activeSpans = activeSpans.slice(bi + 1);
      break;
    }
  }
  // Trim leading negation/connector cue words so "sin rig" queries ["rig"] and replaces ONLY "rig"!
  while (activeSpans.length > 1 && (NEG_CUE_WORDS.has(activeSpans[0].normText) || SPANISH_STOPWORDS.has(activeSpans[0].normText))) {
    activeSpans = activeSpans.slice(1);
  }

  const lastSpan = activeSpans[activeSpans.length - 1];
  const lastTok = lastSpan.normText;
  if (
    PURE_NUMERIC_QUERY_RE.test(lastTok) ||
    (activeSpans.length === 1 && (lastTok.length < minQueryLength || NEG_CUE_WORDS.has(lastTok) || SPANISH_STOPWORDS.has(lastTok)))
  ) {
    return {
      query: "",
      replace_start: safeCursor,
      replace_end: safeCursor,
      in_negation_scope: inNegationScope,
      scope_used: includeSpecificCatalog ? "hybrid_catalog" : "semiology_dict",
      suggestions: [],
    };
  }

  const queryTokens = activeSpans.map((w) => w.normText);
  const qCount = queryTokens.length;
  const lastBit = 1 << (qCount - 1);
  const replaceEnd = safeCursor;

  // Mark active & chief-complaint diseases once in epoch-stamped arrays (zero Set allocation!)
  idx._diseaseEpochCounter = (idx._diseaseEpochCounter + 1) >>> 0;
  if (idx._diseaseEpochCounter === 0) {
    idx._activeDiseaseEpoch.fill(0);
    idx._ccDiseaseEpoch.fill(0);
    idx._diseaseEpochCounter = 1;
  }
  const dEpoch = idx._diseaseEpochCounter;
  const activeDiseaseIds = context?.activeDiseaseIds ?? [];
  for (let i = 0; i < activeDiseaseIds.length; i++) {
    const di = idx._diseaseIdToIdx.get(activeDiseaseIds[i]);
    if (di !== undefined) idx._activeDiseaseEpoch[di] = dEpoch;
  }
  const ccDiseaseIds = context?.chiefComplaintDiseaseIds ?? [];
  for (let i = 0; i < ccDiseaseIds.length; i++) {
    const di = idx._diseaseIdToIdx.get(ccDiseaseIds[i]);
    if (di !== undefined) idx._ccDiseaseEpoch[di] = dEpoch;
  }
  const curSettingBit = settingToBit(context?.setting);

  // Reusable CSR Tier Scorer (zero-allocation epoch-stamped TypedArrays)
  const scoreSubIndex = (
    sub: AutocompleteSubIndex,
    tierBonus: number,
  ): {
    scored: ClinicalTermSuggestion[];
    replaceStart: number;
    effQueryStr: string;
    nonFuzzyHits: number;
  } => {
    sub.epochCounter = (sub.epochCounter + 1) >>> 0;
    if (sub.epochCounter === 0) {
      sub.scratchEpoch.fill(0);
      sub.epochCounter = 1;
    }
    const epoch = sub.epochCounter;
    const touched: number[] = [];

    const touchEntry = (entryId: number, addScore: number, matchKindCode: number, tokenBit: number) => {
      if (sub.scratchEpoch[entryId] !== epoch) {
        sub.scratchEpoch[entryId] = epoch;
        sub.scratchScore[entryId] = addScore;
        sub.scratchMatchKind[entryId] = matchKindCode;
        sub.scratchTokenMask[entryId] = tokenBit;
        touched.push(entryId);
      } else {
        if (addScore > sub.scratchScore[entryId] && (sub.scratchTokenMask[entryId] & tokenBit)) {
          sub.scratchScore[entryId] = addScore;
        } else if (!(sub.scratchTokenMask[entryId] & tokenBit)) {
          sub.scratchScore[entryId] += addScore;
        }
        if (matchKindCode < sub.scratchMatchKind[entryId]) {
          sub.scratchMatchKind[entryId] = matchKindCode;
        }
        sub.scratchTokenMask[entryId] |= tokenBit;
      }
    };

    const vocab = sub.sortedVocab;
    const offsets = sub.postingOffsets;
    const postings = sub.postingData;
    const V = vocab.length;

    const scorePrefixToken = (tok: string, tokIdx: number, maxVocabScan: number) => {
      const bit = 1 << tokIdx;
      const startVi = lowerBoundVocab(vocab, tok);
      let scanned = 0;
      for (let vi = startVi; vi < V && scanned < maxVocabScan; vi++, scanned++) {
        const vw = vocab[vi];
        if (!vw.startsWith(tok)) break;
        const isExact = vw.length === tok.length;
        const pStart = offsets[vi];
        const pEnd = offsets[vi + 1];
        for (let pi = pStart; pi < pEnd; pi++) {
          const packed = postings[pi];
          const entryId = packed >>> 3;
          const tier = packed & 7;
          let pts = 0;
          let mk = 2;
          if (isExact) {
            pts = tier >= 3 ? 110 : 85;
            mk = 1;
          } else {
            pts = tier >= 3 ? 78 : 62;
            mk = 2;
          }
          touchEntry(entryId, pts, mk, bit);
        }
      }
    };

    for (let ti = 0; ti < qCount; ti++) {
      scorePrefixToken(queryTokens[ti], ti, ti === qCount - 1 ? 256 : 64);
    }

    let replaceStart = activeSpans[0].rawStart;
    let effectiveQueryTokens = queryTokens;
    let effectiveFullMask = (1 << qCount) - 1;

    if (qCount > 1) {
      let anyMultiMatch = false;
      for (let i = 0; i < touched.length; i++) {
        if ((sub.scratchTokenMask[touched[i]] & effectiveFullMask) === effectiveFullMask) {
          anyMultiMatch = true;
          break;
        }
      }
      if (!anyMultiMatch) {
        const lastTwoMask = qCount === 3 ? (1 << 1) | (1 << 2) : lastBit;
        let anyLastTwo = false;
        if (qCount === 3) {
          for (let i = 0; i < touched.length; i++) {
            if ((sub.scratchTokenMask[touched[i]] & lastTwoMask) === lastTwoMask) {
              anyLastTwo = true;
              break;
            }
          }
        }
        if (qCount === 3 && anyLastTwo) {
          replaceStart = activeSpans[1].rawStart;
          effectiveQueryTokens = queryTokens.slice(1);
          effectiveFullMask = lastTwoMask;
        } else {
          replaceStart = lastSpan.rawStart;
          effectiveQueryTokens = [lastSpan.normText];
          effectiveFullMask = lastBit;
        }
      }
    }

    let lastTokHits = 0;
    for (let i = 0; i < touched.length; i++) {
      const eid = touched[i];
      if ((sub.scratchTokenMask[eid] & lastBit) && isCategoryAllowed(sub.entries[eid].category)) {
        lastTokHits++;
      }
    }
    const nonFuzzyHits = lastTokHits;

    // Bounded Typo-Tolerant Fallback (ONLY when < maxResults hits on last token AND lastTok.length >= 4)
    if (lastTokHits < maxResults && lastTok.length >= 4) {
      if (!sub.trigramToVocab) {
        const triTmp = new Map<string, number[]>();
        for (let vi = 0; vi < V; vi++) {
          const word = vocab[vi];
          if (word.length < 4) continue;
          for (let j = 0; j <= word.length - 3; j++) {
            const tri = word.slice(j, j + 3);
            let list = triTmp.get(tri);
            if (!list) {
              list = [vi];
              triTmp.set(tri, list);
            } else if (list[list.length - 1] !== vi) {
              list.push(vi);
            }
          }
        }
        const triMap = new Map<string, Uint32Array>();
        for (const [tri, list] of triTmp.entries()) {
          triMap.set(tri, new Uint32Array(list));
        }
        sub.trigramToVocab = triMap;
      }

      const maxDist = lastTok.length >= 7 ? 2 : 1;
      const vocabTriHits = new Map<number, number>();
      for (let j = 0; j <= lastTok.length - 3; j++) {
        const tri = lastTok.slice(j, j + 3);
        const list = sub.trigramToVocab.get(tri);
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const vi = list[k];
          vocabTriHits.set(vi, (vocabTriHits.get(vi) ?? 0) + 1);
        }
      }

      const topVocab = Array.from(vocabTriHits.entries())
        .sort((a, b) => b[1] - a[1] || a[0] - b[0])
        .slice(0, 18);

      const first2 = lastTok.slice(0, 2);
      const p2Start = lowerBoundVocab(vocab, first2);
      const seenVi = new Set<number>(topVocab.map(([vi]) => vi));
      for (let vi = p2Start; vi < V && vocab[vi].startsWith(first2); vi++) {
        if (!seenVi.has(vi) && vocab[vi].length >= lastTok.length - 1 && vocab[vi].length <= lastTok.length + 6) {
          topVocab.push([vi, 1]);
          seenVi.add(vi);
          if (topVocab.length >= 200) break;
        }
      }

      for (let ti = 0; ti < topVocab.length; ti++) {
        const vi = topVocab[ti][0];
        const vw = vocab[vi];
        let dist = boundedDamerauLevenshtein(lastTok, vw, maxDist);
        if (dist > maxDist && vw.length > lastTok.length) {
          const prefDist = boundedDamerauLevenshtein(lastTok, vw.slice(0, lastTok.length), 1);
          if (prefDist <= 1) dist = prefDist;
          else if (vw.length >= lastTok.length + 1) {
            const prefDistPlus = boundedDamerauLevenshtein(lastTok, vw.slice(0, lastTok.length + 1), 1);
            if (prefDistPlus <= 1) dist = prefDistPlus;
          }
        }
        if (dist <= maxDist) {
          const pts = dist === 1 ? 34 : 18;
          const pStart = offsets[vi];
          const pEnd = offsets[vi + 1];
          for (let pi = pStart; pi < pEnd; pi++) {
            const entryId = postings[pi] >>> 3;
            touchEntry(entryId, pts, 4, lastBit);
          }
        }
      }
    }

    const effQueryStr = effectiveQueryTokens.join(" ");
    const effTokenCount = effectiveQueryTokens.length;
    const scored: ClinicalTermSuggestion[] = [];

    for (let i = 0; i < touched.length; i++) {
      const eid = touched[i];
      const mask = sub.scratchTokenMask[eid];
      if (!(mask & lastBit)) continue;

      const e = sub.entries[eid];
      if (!isCategoryAllowed(e.category)) continue;
      let score = sub.scratchScore[eid] + tierBonus;
      const mkCode = sub.scratchMatchKind[eid];

      let matchedCount = 0;
      for (let b = 0; b < qCount; b++) {
        if ((effectiveFullMask & (1 << b)) && (mask & (1 << b))) matchedCount++;
      }
      if (effTokenCount > 1) {
        score += 60 * (matchedCount / effTokenCount);
      }

      let matchedAlias = e.label_es;
      let matchKind: ClinicalTermSuggestion["match_kind"] =
        mkCode === 1 ? "exact" : mkCode === 2 ? "prefix" : "fuzzy";
      if (effTokenCount > 1 && matchedCount === effTokenCount && mkCode <= 2) {
        matchKind = "multi_token";
      }

      if (e.normPrimary === effQueryStr) {
        score += 120;
        matchKind = "exact";
      } else if (e.normPrimary.startsWith(effQueryStr)) {
        score += 55;
        if (effTokenCount === 1 && e.primaryTokens.length === 1) score += 10;
      } else {
        for (let ai = 1; ai < e.aliasesNorm.length; ai++) {
          const an = e.aliasesNorm[ai];
          if (an === effQueryStr) {
            score += 95;
            matchedAlias = e.aliasesRaw[ai];
            matchKind = "exact";
            break;
          } else if (an.startsWith(effQueryStr)) {
            score += 38;
            matchedAlias = e.aliasesRaw[ai];
            break;
          } else if (an.includes(lastTok)) {
            matchedAlias = e.aliasesRaw[ai];
          }
        }
      }

      // Clinical Context: Blackwell ENBS + Active Hypothesis + Chief Complaint + Care Setting
      const enbsVal = enbsMap.get(e.id);
      if (enbsVal !== undefined && enbsVal > 0) {
        score += Math.min(45, 18 * Math.log1p(enbsVal));
      }

      let informsActive = false;
      let informsCc = false;
      const targets = e.targetDiseaseIndices;
      for (let ti = 0; ti < targets.length; ti++) {
        const dIdx = targets[ti];
        if (idx._activeDiseaseEpoch[dIdx] === dEpoch) informsActive = true;
        if (idx._ccDiseaseEpoch[dIdx] === dEpoch) informsCc = true;
        if (informsActive && informsCc) break;
      }
      if (informsActive) score += 22;
      if (informsCc) score += 10;

      if (context?.setting) {
        if (e.care_settings_mask & curSettingBit) score += 8;
        else score -= 15;
      }

      // Only apply red-flag tie-break when clinically informing active hypotheses or ENBS (prevents generic "fie" jumping to refractory fever!)
      if (e.is_red_flag && (informsActive || (enbsVal !== undefined && enbsVal > 0))) {
        score += 6;
      }
      // Prefer basal coarse semiology symptoms on generic 1-token prefixes ("fie" -> fiebre, "ede" -> edema bilateral, "dol" -> dolor torácico)
      if (effTokenCount === 1 && e.granularity === "coarse_symptom") {
        score += 8;
      }
      if (targets.length >= 2) score += 10;

      const alreadyEntered = enteredSet.has(e.id);
      if (alreadyEntered) score -= 50;

      scored.push(entryToSuggestion(e, matchedAlias, matchKind, score, enbsVal, informsActive, alreadyEntered));
    }

    return { scored, replaceStart, effQueryStr, nonFuzzyHits };
  };

  // Run Tier 1 (Curated Semiology Dictionary) eagerly (<0.2 ms!)
  const tier1 = scoreSubIndex(idx._dictIndex, includeSpecificCatalog ? 25 : 0);
  const needTier2 =
    includeSpecificCatalog ||
    (tier1.nonFuzzyHits === 0 && tier1.effQueryStr.length >= 5);

  let finalScored = tier1.scored;
  let finalReplaceStart = tier1.replaceStart;
  let finalEffQuery = tier1.effQueryStr;

  if (needTier2) {
    const catSub = getOrBuildCatalogIndex(idx);
    const tier2 = scoreSubIndex(catSub, 0);
    if (tier1.scored.length === 0) {
      finalScored = tier2.scored;
      finalReplaceStart = tier2.replaceStart;
      finalEffQuery = tier2.effQueryStr;
    } else {
      const seenEngineKindId = new Set<string>();
      for (let i = 0; i < tier1.scored.length; i++) {
        const s = tier1.scored[i];
        if (s.kind !== "semiology") seenEngineKindId.add(`${s.kind}:${s.id}`);
      }
      const merged = tier1.scored.slice();
      for (let i = 0; i < tier2.scored.length; i++) {
        const s = tier2.scored[i];
        if (!seenEngineKindId.has(`${s.kind}:${s.id}`)) {
          merged.push(s);
        }
      }
      finalScored = merged;
    }
  } else if (enbsMap.size > 0) {
    // Inject any active ENBS concept not in Tier 1 whose label matches lastTok (O(1) per ENBS item!)
    const seenIds = new Set<string>();
    for (let i = 0; i < finalScored.length; i++) seenIds.add(finalScored[i].id);
    for (const [cid, enbsVal] of enbsMap.entries()) {
      if (seenIds.has(cid)) continue;
      const cat = idx.compiled_cube_index.catById.get(cid);
      if (!cat) continue;
      const catKind = catToDictCategory(cat);
      if (!isCategoryAllowed(catKind)) continue;
      const normLbl = normalizeNarrativeEs(cat.label_es);
      if (!normLbl.includes(lastTok)) continue;
      const alreadyEntered = enteredSet.has(cid);
      const score = 78 + Math.min(45, 18 * Math.log1p(Math.max(0, enbsVal))) + 22 + (cat.is_red_flag ? 6 : 0) - (alreadyEntered ? 50 : 0);
      finalScored.push({
        kind: cat.kind,
        id: cat.concept_id,
        label_es: cat.label_es,
        insert_text_es: getInsertPhraseForConcept(idx, cat.kind, cat.concept_id),
        matched_alias: cat.label_es,
        match_kind: "prefix",
        semiology_layer: cat.semiology_layer,
        domain: cat.domain,
        granularity: cat.granularity ?? "atomic",
        is_red_flag: Boolean(cat.is_red_flag),
        score: Math.round(score * 100) / 100,
        joint_enbs_clu: Math.round(enbsVal * 100) / 100,
        informs_active_hypotheses: true,
        already_entered: alreadyEntered,
        category: catKind,
        negatable: cat.kind === "finding",
        engine_linked: true,
        source_tier: "cube_catalog",
      });
    }
  }

  finalScored.sort((a, b) => b.score - a.score || cmpStr(a.dictionary_id ?? a.id, b.dictionary_id ?? b.id));

  return {
    query: finalEffQuery,
    replace_start: finalReplaceStart,
    replace_end: replaceEnd,
    in_negation_scope: inNegationScope,
    scope_used: needTier2 ? "hybrid_catalog" : "semiology_dict",
    suggestions: finalScored.slice(0, maxResults),
  };
}

// ============================================================================
// Stage 4.0 Helpers: Guided Semiology Pulls (`signos + <dominio>`)
// ============================================================================

interface PullTriggerMatch {
  readonly replaceStart: number;
  readonly matchedRaw: string;
  readonly domainQuery: string;
}

const PULL_TRIGGER_PLURAL_RE = /(?:^|[\s,;:(])(signos)(?:\s*\+\s*|\s+de\s+|\s+en\s+|\s+del\s+|\s+)([a-záéíóúüñ0-9\s]*)$/i;
const PULL_TRIGGER_PLUS_SINGULAR_RE = /(?:^|[\s,;:(])(signo)\s*\+\s*([a-záéíóúüñ0-9\s]*)$/i;

function detectSemiologyPullTrigger(segRaw: string, segStart: number): PullTriggerMatch | null {
  if (!segRaw || segRaw.length < 6) return null;
  const low = segRaw.toLowerCase();
  if (!low.includes("signo")) return null;

  const mPlus = PULL_TRIGGER_PLUS_SINGULAR_RE.exec(segRaw);
  if (mPlus) {
    const kwOffset = mPlus[0].toLowerCase().indexOf(mPlus[1].toLowerCase());
    const relStart = mPlus.index + Math.max(0, kwOffset);
    const domain = mPlus[2].trim();
    return {
      replaceStart: segStart + relStart,
      matchedRaw: segRaw.slice(relStart),
      domainQuery: domain,
    };
  }

  const mPl = PULL_TRIGGER_PLURAL_RE.exec(segRaw);
  if (mPl) {
    const kwOffset = mPl[0].toLowerCase().indexOf(mPl[1].toLowerCase());
    const relStart = mPl.index + Math.max(0, kwOffset);
    const domain = mPl[2].trim();
    // Avoid hijacking long unrelated clauses after "signos de ..." (> 32 chars or > 4 words)
    if (domain.length > 32) return null;
    const words = domain ? domain.split(/\s+/) : [];
    if (words.length > 4) return null;
    // Skip "signos vitales" prose when clinician is typing vitals directly
    if (normalizeNarrativeEs(domain).startsWith("vital")) return null;
    return {
      replaceStart: segStart + relStart,
      matchedRaw: segRaw.slice(relStart),
      domainQuery: domain,
    };
  }
  return null;
}

function buildPullSuggestionsForClusterInternal(
  cluster: SemiologyPullCluster,
  idx: CompiledNarrativeIndex,
  enbsMap: ReadonlyMap<string, number>,
  enteredSet: ReadonlySet<string>,
  allowedCatSet: ReadonlySet<SemiologyDictionaryCategory> | null,
  maxResults: number,
): ClinicalTermSuggestion[] {
  const out: ClinicalTermSuggestion[] = [];
  for (let i = 0; i < cluster.items.length; i++) {
    const item = cluster.items[i];
    const de = idx._dictEntryByDictId.get(item.dictionary_id);
    if (!de) continue;
    if (allowedCatSet && (!de.category || !allowedCatSet.has(de.category))) continue;
    const enbsVal = enbsMap.get(de.id);
    const alreadyEntered = enteredSet.has(de.id) || (de.dictionary_id ? enteredSet.has(de.dictionary_id) : false);
    const roleBoost = item.role === "core" ? 12 : item.role === "red_flag" ? 8 : 5;
    const score =
      item.priority +
      roleBoost +
      (enbsVal !== undefined ? Math.min(25, 10 * Math.log1p(Math.max(0, enbsVal))) : 0) -
      (alreadyEntered ? 45 : 0);
    out.push(
      entryToSuggestion(
        de,
        cluster.short_label_es,
        "exact",
        score,
        enbsVal,
        enbsVal !== undefined && enbsVal > 0,
        alreadyEntered,
      ),
    );
  }
  out.sort((a, b) => b.score - a.score || cmpStr(a.dictionary_id ?? a.id, b.dictionary_id ?? b.id));
  return out.slice(0, Math.max(1, Math.min(20, maxResults)));
}

/**
 * Direct O(1) cluster pull query for UI cluster switcher tabs and Hover/Tap Cloud refinement
 * (strictly Tier-1, never builds lazy Tier-2 catalog!).
 */
export function getPullSuggestionsForCluster(
  clusterId: string,
  cube: DiseaseCubeV2,
  context?: ClinicalSuggestionContext,
): ClinicalSuggestionResponse {
  const idx =
    context?.narrativeIndex ??
    compileNarrativeIndex(cube, { compiledCubeIndex: context?.compiledIndex ?? null });
  const cluster = getSemiologyPullClusterById(clusterId);
  if (!cluster) {
    return {
      query: "",
      replace_start: 0,
      replace_end: 0,
      in_negation_scope: false,
      scope_used: "semiology_dict",
      pull_mode: "cluster_picker",
      active_pull_cluster: null,
      pull_clusters: listAllPullClusterSummaries(),
      suggestions: [],
    };
  }
  const enbsMap = new Map<string, number>();
  for (const r of context?.recommendedFindings ?? []) {
    enbsMap.set(r.concept_id, Math.max(enbsMap.get(r.concept_id) ?? 0, r.joint_enbs_clu));
  }
  for (const r of context?.recommendedTests ?? []) {
    enbsMap.set(r.concept_id, Math.max(enbsMap.get(r.concept_id) ?? 0, r.joint_enbs_clu));
  }
  const enteredSet =
    context?.alreadyEnteredIds instanceof Set
      ? context.alreadyEnteredIds
      : new Set<string>(context?.alreadyEnteredIds ?? []);
  const allowedCatSet =
    context?.allowedCategories && context.allowedCategories.length > 0
      ? new Set<SemiologyDictionaryCategory>(context.allowedCategories)
      : null;
  const maxResults = Math.max(1, Math.min(20, context?.maxResults ?? 12));
  return {
    query: cluster.short_label_es,
    replace_start: 0,
    replace_end: 0,
    in_negation_scope: false,
    scope_used: "semiology_dict",
    pull_mode: "domain_pull",
    active_pull_cluster: summarizePullCluster(cluster),
    pull_clusters: listAllPullClusterSummaries(),
    pull_red_flags_only: cluster.cluster_id === "pull_alarma_general",
    suggestions: buildPullSuggestionsForClusterInternal(
      cluster,
      idx,
      enbsMap,
      enteredSet,
      allowedCatSet,
      maxResults,
    ),
  };
}

// ============================================================================
// Stage 5: Layer-2 Offline Confirmable "Second Look" (`scanNarrativeSecondLook`)
// Architecture B: Spanish Clinical Metaphone + SymSpell DL=1 + Compositional
// Frames + LATAM/ES Colloquial Index + Tier-2 Rx INN + ConText + Polarity Firewall.
// NEVER auto-mutates H-CCLR — strictly produces confirmable suggestions (<0.2 ms).
// ============================================================================

interface SecondLookLexItem {
  readonly word: string;
  readonly metaphone: string;
  readonly targetKind: SecondLookSuggestion["target_kind"];
  readonly targetId: string;
  readonly labelEs: string;
  readonly insertTextEs: string;
  readonly dictionaryId?: string | null;
  readonly externalDrug?: ExternalBaselineDrugSpec | null;
  readonly modifierPatch?: Readonly<Record<string, boolean | string>> | null;
  readonly priority: number;
}

interface SecondLookIndex {
  readonly byMetaphone: Map<string, SecondLookLexItem[]>;
  readonly symSpellDel1: Map<string, SecondLookLexItem[]>;
  readonly rxLongItems: SecondLookLexItem[];
}

export interface ScanSecondLookOptions {
  readonly maxSuggestions?: number;
  readonly narrativeIndex?: CompiledNarrativeIndex | null;
  readonly compiledIndex?: CompiledCubeIndex | null;
  readonly dismissedIds?: ReadonlySet<string> | readonly string[] | null;
}

/**
 * Deterministic Spanish Clinical Metaphone (LATAM seseo/yeísmo/silent-h/b-v/qu-k/ph-f safe, zero lookbehinds).
 */
export function spanishClinicalMetaphone(raw: string): string {
  const s = normalizeNarrativeEs(raw).replace(/[^a-z]/g, "");
  if (!s) return "";
  let out = "";
  const n = s.length;
  for (let i = 0; i < n; i++) {
    const ch = s[i];
    const next = i + 1 < n ? s[i + 1] : "";
    if (ch === "h") {
      // silent h except ch (handled at c) and ph (handled at p)
      continue;
    }
    if (ch === "c") {
      if (next === "h") {
        out += "X";
        i++;
      } else if (next === "e" || next === "i") {
        out += "s";
      } else {
        out += "k";
      }
      continue;
    }
    if (ch === "z") {
      out += "s";
      continue;
    }
    if (ch === "v") {
      out += "b";
      continue;
    }
    if (ch === "q") {
      out += "k";
      if (next === "u") i++;
      continue;
    }
    if (ch === "g") {
      if (next === "e" || next === "i") {
        out += "j";
      } else if (next === "u" && i + 2 < n && (s[i + 2] === "e" || s[i + 2] === "i")) {
        out += "g";
        i++;
      } else if (next === "n" && i === 0) {
        out += "n";
        i++;
      } else {
        out += "g";
      }
      continue;
    }
    if (ch === "l" && next === "l") {
      out += "y";
      i++;
      continue;
    }
    if (ch === "p") {
      if (next === "h") {
        out += "f";
        i++;
      } else if (i === 0 && (next === "s" || next === "t")) {
        out += next;
        i++;
      } else {
        out += "p";
      }
      continue;
    }
    if (ch === "x") {
      out += "s";
      continue;
    }
    out += ch;
  }
  // Collapse consecutive duplicates (e.g. rr -> r, ss -> s, tt -> t)
  let collapsed = "";
  for (let i = 0; i < out.length; i++) {
    if (i === 0 || out[i] !== out[i - 1]) collapsed += out[i];
  }
  return collapsed;
}

// High-frequency everyday Spanish non-clinical prose words that MUST NEVER trigger Layer-2 typo suggestions
const SECOND_LOOK_PROSE_BLOCKLIST = new Set([
  "paciente", "pacientes", "consulta", "consulto", "acude", "ingresa", "refiere", "presenta",
  "evidencia", "evidencio", "observa", "muestra", "relata", "comenta", "menciona", "indica",
  "cuadro", "clinico", "clinica", "historia", "motivo", "actual", "actualmente", "momento",
  "tratamiento", "terapia", "esquema", "ciclo", "dosis", "toma", "recibe", "recibio", "indico",
  "semana", "semanas", "meses", "horas", "minutos", "tarde", "noche", "anoche", "manana",
  "ayer", "despues", "antes", "durante", "tiempo", "evolucion", "inicio", "comienzo",
  "normal", "normales", "estable", "mejor", "mejora", "peor", "bueno", "buena", "malo", "mala",
  "general", "estado", "control", "examen", "fisico", "estudio", "estudios", "analisis",
  "medico", "medica", "doctor", "doctora", "hospital", "guardia", "clinica", "servicio",
  "familia", "familiar", "madre", "padre", "hermano", "hermana", "esposo", "esposa", "hijos",
  "trabajo", "casa", "cama", "silla", "comida", "comer", "comio", "cenar", "ceno", "cenaba",
  "cena", "almuerzo", "desayuno", "beber", "tomar", "caminar", "camina", "dormir", "duerme",
  "cuerpo", "parte", "partes", "zona", "area", "lado", "lados", "ambos", "ambas", "derecho",
  "derecha", "izquierdo", "izquierda", "superior", "inferior", "anterior", "posterior",
  "brazo", "brazos", "mano", "manos", "pierna", "piernas", "pie", "pies", "dedo", "dedos",
  "cabeza", "cuello", "pecho", "espalda", "abdomen", "panza", "barriga", "ojos", "boca",
  "piel", "sangre", "orina", "heces", "materia", "agua", "liquido", "liquidos", "peso",
  "altura", "talla", "edad", "anos", "seno", "mama", "mamas", "sintoma", "sintomas", "signo",
  "signos", "antecedente", "antecedentes", "enfermedad", "patologia", "diagnostico",
  "sospecha", "posible", "probable", "descartar", "evaluar", "valorar", "seguimiento",
  "medicamento", "medicamentos", "medicacion", "farmaco", "farmacos", "pastilla", "pastillas",
  "comprimido", "jarabe", "gotas", "ampolla", "suero", "inyeccion", "vacuna", "alergia",
  "alergias", "cirugia", "operacion", "internacion", "egreso", "alta", "ingreso", "traslado",
  "previo", "previa", "previos", "previas", "reciente", "recientes", "ultimo", "ultima",
  "ultimos", "ultimas", "pasado", "pasada", "proximo", "proxima", "frecuente", "ocasional",
  "constante", "intermitente", "persistente", "progresivo", "progresiva", "repentino",
  "subito", "subita", "brusco", "brusca", "agudo", "aguda", "cronico", "cronica", "leve",
  "leves", "moderado", "moderada", "severo", "severa", "grave", "graves", "intenso", "intensa",
  "fuerte", "debil", "lento", "lenta", "rapido", "rapida", "alto", "alta", "bajo", "baja",
  "mucho", "mucha", "muchos", "muchas", "poco", "poca", "pocos", "pocas", "varios", "varias",
  "todo", "toda", "todos", "todas", "nada", "algo", "algun", "alguna", "ningun", "ninguna",
  "mismo", "misma", "otro", "otra", "otros", "otras", "cual", "como", "cuando", "donde",
  "porque", "aunque", "pero", "sino", "ademas", "tambien", "luego", "entonces", "siempre",
  "nunca", "todavia", "aun", "aproximadamente", "alrededor", "cerca", "lejos", "sobre",
  "bajo", "entre", "hacia", "hasta", "desde", "segun", "contra", "mediante", "quien",
  "presentando", "refiriendo", "cursando", "tratando", "tomando", "recibiendo", "usando",
  "haciendo", "teniendo", "estando", "siendo", "yendo", "viniendo", "pasando", "sintiendo",
  "dolores", "molestia", "molestias", "malestar", "sensacion", "sensaciones", "episodio",
  "episodios", "evento", "eventos", "crisis", "ataque", "ataques", "cuadros", "casos",
  "diario", "diaria", "semanal", "mensual", "anual", "habitual", "basal", "esperado",
]);

interface ColloquialSecondLookRule {
  readonly id: string;
  readonly re: RegExp;
  readonly targetKind: SecondLookSuggestion["target_kind"];
  readonly targetId: string;
  readonly labelEs: string;
  readonly insertTextEs: string;
  readonly dictionaryId?: string;
  readonly explanationEs: string;
  readonly confidence: number;
  readonly channel: SecondLookSuggestion["match_channel"];
  readonly modifierPatch?: Readonly<Record<string, boolean | string>>;
}

// Curated LATAM/ES colloquial + compositional clinical patterns (STRICTLY zero lookbehinds!)
const SECOND_LOOK_COLLOQUIAL_AND_FRAME_RULES: readonly ColloquialSecondLookRule[] = [
  {
    id: "sl_col_falta_aire",
    re: /\b(?:le\s+falta\s+el\s+aire|falta\s+de\s+aire|se\s+queda\s+sin\s+aire|cuesta\s+respirar|dificultad\s+para\s+respirar)\b/g,
    targetKind: "finding",
    targetId: "concept_dyspnea_progressive",
    labelEs: "Disnea",
    insertTextEs: "disnea",
    dictionaryId: "sem_resp_dyspnea_progressive",
    explanationEs: "Expresión coloquial compatible con disnea.",
    confidence: 0.92,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_ahoga_acostarse",
    re: /\b(?:se\s+ahoga\s+al\s+acostarse|no\s+puede\s+dormir\s+acostad[oa]|duerme\s+sentad[oa]|necesita\s+\d+\s+almohadas)\b/g,
    targetKind: "finding",
    targetId: "concept_orthopnea",
    labelEs: "Ortopnea",
    insertTextEs: "ortopnea",
    dictionaryId: "sem_card_orthopnea",
    explanationEs: "Patrón coloquial clásico de ortopnea.",
    confidence: 0.93,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_dolor_pecho",
    re: /\b(?:dolor\s+en\s+el\s+pecho|le\s+duele\s+el\s+pecho|punzada\s+en\s+el\s+pecho|presion\s+en\s+el\s+pecho)\b/g,
    targetKind: "finding",
    targetId: "concept_chest_pain_unspecified",
    labelEs: "Dolor torácico",
    insertTextEs: "dolor torácico",
    explanationEs: "Expresión coloquial compatible con dolor torácico.",
    confidence: 0.9,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_dolor_panza",
    re: /\b(?:dolor\s+de\s+(?:panza|barriga|guata|estomago)|retortijones|colicos\s+abdominales|le\s+duele\s+la\s+(?:panza|barriga))\b/g,
    targetKind: "finding",
    targetId: "concept_abdominal_pain_acute",
    labelEs: "Dolor abdominal agudo",
    insertTextEs: "dolor abdominal agudo",
    dictionaryId: "sem_dolor_abdominal_agudo",
    explanationEs: "Expresión coloquial compatible con dolor abdominal agudo.",
    confidence: 0.9,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_dolor_cabeza",
    re: /\b(?:dolor\s+de\s+cabeza|le\s+duele\s+la\s+cabeza|jaqueca\s+intensa)\b/g,
    targetKind: "finding",
    targetId: "concept_headache_acute",
    labelEs: "Cefalea aguda",
    insertTextEs: "cefalea",
    explanationEs: "Expresión coloquial compatible con cefalea.",
    confidence: 0.9,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_ardor_orinar",
    re: /\b(?:ardor\s+al\s+orinar|le\s+arde\s+(?:al|para)\s+orinar|dolor\s+al\s+orinar|molestia\s+al\s+orinar|mal\s+de\s+orina)\b/g,
    targetKind: "finding",
    targetId: "concept_dysuria_luts",
    labelEs: "Disuria",
    insertTextEs: "disuria",
    dictionaryId: "sem_disuria",
    explanationEs: "Expresión coloquial compatible con disuria.",
    confidence: 0.93,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_orina_sangre",
    re: /\b(?:orina\s+con\s+sangre|sangre\s+en\s+la\s+orina|orina\s+rojiza|pis\s+con\s+sangre)\b/g,
    targetKind: "finding",
    targetId: "concept_hematuria",
    labelEs: "Hematuria",
    insertTextEs: "hematuria",
    dictionaryId: "sem_hematuria",
    explanationEs: "Patrón compatible con hematuria.",
    confidence: 0.92,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_diarrea_sangre",
    re: /\b(?:diarrea\s+con\s+sangre|heces\s+con\s+sangre|deposiciones\s+con\s+sangre|sangre\s+en\s+(?:las\s+)?heces|caca\s+con\s+sangre)\b/g,
    targetKind: "finding",
    targetId: "lgib_bright_red_hematochezia_clots",
    labelEs: "Hematoquecia / diarrea con sangre",
    insertTextEs: "hematoquecia",
    dictionaryId: "sem_hematoquecia",
    explanationEs: "Patrón composicional compatible con hematoquecia / disentería.",
    confidence: 0.93,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_ojos_amarillos",
    re: /\b(?:ojos\s+amarillos|piel\s+amarilla|tinte\s+amarillento|escleras\s+amarillas|se\s+puso\s+amarill[oa])\b/g,
    targetKind: "finding",
    targetId: "concept_jaundice_icterus",
    labelEs: "Ictericia",
    insertTextEs: "ictericia",
    dictionaryId: "sem_ictericia",
    explanationEs: "Patrón composicional compatible con ictericia.",
    confidence: 0.93,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_tos_sangre",
    re: /\b(?:tos\s+con\s+sangre|tose\s+sangre|esputo\s+con\s+sangre|expectoracion\s+con\s+sangre|escupio\s+sangre)\b/g,
    targetKind: "finding",
    targetId: "concept_hemoptysis",
    labelEs: "Hemoptisis",
    insertTextEs: "hemoptisis",
    dictionaryId: "sem_resp_hemoptysis",
    explanationEs: "Patrón composicional compatible con hemoptisis.",
    confidence: 0.94,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_mareo_pararse",
    re: /\b(?:mareo\s+al\s+(?:pararse|levantarse|incorporarse)|se\s+marea\s+al\s+(?:pararse|levantarse)|presion\s+baja\s+al\s+pararse)\b/g,
    targetKind: "finding",
    targetId: "concept_orthostatic_hypotension",
    labelEs: "Hipotensión ortostática",
    insertTextEs: "hipotensión ortostática",
    dictionaryId: "sem_hipotension_ortostatica",
    explanationEs: "Patrón postural compatible con ortostatismo / hipotensión ortostática.",
    confidence: 0.91,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_casi_no_orina",
    re: /\b(?:casi\s+no\s+orina|hace\s+poco\s+pis|disminuyo\s+la\s+orina|no\s+esta\s+orinando|orina\s+muy\s+poco)\b/g,
    targetKind: "finding",
    targetId: "concept_oliguria_anuria",
    labelEs: "Oliguria",
    insertTextEs: "oliguria",
    dictionaryId: "sem_oliguria",
    explanationEs: "Expresión coloquial compatible con oliguria.",
    confidence: 0.92,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_calentura",
    re: /\b(?:calentura|temperatura\s+alta|fiebre\s+alta|chuchos\s+de\s+frio)\b/g,
    targetKind: "finding",
    targetId: "concept_fever",
    labelEs: "Fiebre (>=38.0 °C)",
    insertTextEs: "fiebre",
    dictionaryId: "sem_vital_fever",
    explanationEs: "Expresión regional LATAM/ES compatible con fiebre.",
    confidence: 0.91,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_corazon_acelerado",
    re: /\b(?:corazon\s+acelerado|latidos\s+rapidos|corazon\s+a\s+mil|siente\s+el\s+corazon\s+rapido)\b/g,
    targetKind: "finding",
    targetId: "concept_tachycardia",
    labelEs: "Taquicardia / palpitaciones",
    insertTextEs: "taquicardia",
    dictionaryId: "sem_vital_tachycardia",
    explanationEs: "Expresión coloquial compatible con taquicardia.",
    confidence: 0.89,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_desmayo",
    re: /\b(?:se\s+desmayo|tuvo\s+un\s+desmayo|perdida\s+de\s+conocimiento|se\s+desvanecio)\b/g,
    targetKind: "finding",
    targetId: "syncope_or_rv_shock",
    labelEs: "Síncope",
    insertTextEs: "síncope",
    explanationEs: "Expresión coloquial compatible con síncope.",
    confidence: 0.91,
    channel: "colloquial_es",
  },
  {
    id: "sl_col_ganglios_hinchados",
    re: /\b(?:ganglios\s+(?:inflamados|hinchados|palpables|aumentados)|bultos\s+en\s+el\s+cuello)\b/g,
    targetKind: "finding",
    targetId: "concept_lymphadenopathy_weight_loss",
    labelEs: "Adenopatías periféricas",
    insertTextEs: "adenopatías periféricas",
    dictionaryId: "sem_adenopatias_perifericas",
    explanationEs: "Patrón composicional compatible con adenopatías.",
    confidence: 0.9,
    channel: "compositional_frame",
  },
  {
    id: "sl_col_canser_mama",
    re: /\b(?:canser\s+de\s+(?:mama|seno|ceno|pulmon|colon|prostata)|tumor\s+en\s+(?:la\s+mama|el\s+seno|el\s+ceno))\b/g,
    targetKind: "modifier",
    targetId: "active_cancer",
    labelEs: "Antecedente: Cáncer activo",
    insertTextEs: "cáncer de mama",
    explanationEs: "Coincidencia fonética/coloquial de neoplasia activa (terreno oncológico).",
    confidence: 0.94,
    channel: "phonetic_es",
    modifierPatch: { active_cancer: true },
  },
];

function getOrBuildSecondLookIndex(idx: CompiledNarrativeIndex): SecondLookIndex {
  if (idx._secondLookIndex) return idx._secondLookIndex;

  const byMetaphone = new Map<string, SecondLookLexItem[]>();
  const symSpellDel1 = new Map<string, SecondLookLexItem[]>();
  const rxLongItems: SecondLookLexItem[] = [];
  const seenKey = new Set<string>();

  const registerWord = (item: SecondLookLexItem) => {
    const w = item.word;
    if (w.length < 5 || SECOND_LOOK_PROSE_BLOCKLIST.has(w) || SPANISH_STOPWORDS.has(w)) return;
    const dedup = `${w}|${item.targetKind}|${item.targetId}`;
    if (seenKey.has(dedup)) return;
    seenKey.add(dedup);

    const mp = item.metaphone;
    if (mp.length >= 4) {
      let arr = byMetaphone.get(mp);
      if (!arr) {
        arr = [];
        byMetaphone.set(mp, arr);
      }
      arr.push(item);
    }
    // SymSpell 1-delete index (O(L) deletes per word -> O(1) lookup at query time!)
    for (let i = 0; i < w.length; i++) {
      const del = w.slice(0, i) + w.slice(i + 1);
      let dArr = symSpellDel1.get(del);
      if (!dArr) {
        dArr = [];
        symSpellDel1.set(del, dArr);
      }
      dArr.push(item);
    }
    if ((item.targetKind === "drug" || item.targetKind === "external_drug") && w.length >= 7) {
      rxLongItems.push(item);
    }
  };

  // 1. Index Tier-1 Semiology Dictionary single-word terms & aliases (only engine_linked findings/tests/modifiers/drugs!)
  for (const de of SEMIOLOGY_DICTIONARY_V1.entries) {
    if (!de.engine_linked || !de.maps_to_concept_id) continue;
    if (de.maps_to_kind !== "finding" && de.maps_to_kind !== "test" && de.maps_to_kind !== "drug" && de.maps_to_kind !== "modifier") {
      continue;
    }
    const cands = [de.term_es, de.insert_text_es, ...(de.aliases_es ?? [])];
    for (const raw of cands) {
      const nw = normalizeNarrativeEs(raw).trim();
      if (!nw || nw.includes(" ") || nw.length < 5) continue;
      if (BARE_DISEASE_NAME_AUTO_BLOCKLIST.has(nw)) continue;
      registerWord({
        word: nw,
        metaphone: spanishClinicalMetaphone(nw),
        targetKind: de.maps_to_kind,
        targetId: de.maps_to_concept_id,
        labelEs: de.term_es,
        insertTextEs: de.insert_text_es,
        dictionaryId: de.id,
        priority: de.maps_to_kind === "drug" ? 92 : de.is_red_flag ? 86 : 80,
      });
    }
  }

  // 2. Index Tier-1 PASCAL-Rx drugs
  for (const drug of DRUG_LEXICON) {
    for (const t of drug.terms) {
      const nw = normalizeNarrativeEs(t).trim();
      if (!nw || nw.includes(" ") || nw.length < 5) continue;
      registerWord({
        word: nw,
        metaphone: spanishClinicalMetaphone(nw),
        targetKind: "drug",
        targetId: drug.drugId,
        labelEs: `Rx basal: ${drug.nameEs}`,
        insertTextEs: drug.nameEs.toLowerCase(),
        priority: 95,
      });
    }
  }

  // 3. Index Tier-2 External Rx Lexicon (oncology CDK4/6i, ICIs, cytotoxics, antimicrobials, etc.)
  for (const ext of EXTERNAL_RX_LEXICON_V1) {
    if (ext.drug_id in PASCAL_RX_DRUG_CATALOG) continue;
    const spec = toExternalBaselineDrugSpec(ext);
    const terms = new Set([ext.drug_id, ext.name_es, ext.inn_en, ...ext.aliases_es]);
    for (const t of terms) {
      const nw = normalizeNarrativeEs(t).trim();
      if (!nw || nw.includes(" ") || nw.length < 5) continue;
      registerWord({
        word: nw,
        metaphone: spanishClinicalMetaphone(nw),
        targetKind: "external_drug",
        targetId: ext.drug_id,
        labelEs: `${ext.name_es} (${ext.atc[0]})`,
        insertTextEs: ext.name_es.toLowerCase(),
        externalDrug: spec,
        modifierPatch: ext.implied_antineoplastic_therapy
          ? {
              antineoplastic_therapy: ext.implied_antineoplastic_therapy,
              ...(ext.implies_active_cancer ? { active_cancer: true } : {}),
            }
          : null,
        priority: 96,
      });
    }
  }

  // 4. Key oncology terrain typos (single-word)
  for (const oncoWord of [
    { w: "metastasico", label: "Enfermedad metastásica", ins: "metastásico", tid: "metastatic_cancer", patch: { metastatic_cancer: true, active_cancer: true } },
    { w: "metastasis", label: "Enfermedad metastásica", ins: "metástasis", tid: "metastatic_cancer", patch: { metastatic_cancer: true, active_cancer: true } },
    { w: "quimioterapia", label: "Terapia antineoplásica: Quimioterapia", ins: "quimioterapia", tid: "antineoplastic_therapy:cytotoxic_chemo", patch: { antineoplastic_therapy: "cytotoxic_chemo", active_cancer: true } },
    { w: "inmunoterapia", label: "Terapia antineoplásica: Inmunoterapia (ICI)", ins: "inmunoterapia", tid: "antineoplastic_therapy:checkpoint_inhibitor", patch: { antineoplastic_therapy: "checkpoint_inhibitor", active_cancer: true } },
  ]) {
    registerWord({
      word: oncoWord.w,
      metaphone: spanishClinicalMetaphone(oncoWord.w),
      targetKind: "modifier",
      targetId: oncoWord.tid,
      labelEs: oncoWord.label,
      insertTextEs: oncoWord.ins,
      modifierPatch: oncoWord.patch,
      priority: 93,
    });
  }

  idx._secondLookIndex = { byMetaphone, symSpellDel1, rxLongItems };
  return idx._secondLookIndex;
}

/**
 * Layer-2 Confirmable Offline "Second Look" (`💡 ¿Quisiste decir…?`).
 * Scans ONLY unmatched text outside Layer-1 highlight_spans using Spanish Clinical Metaphone,
 * SymSpell DL=1, Compositional Frames, Colloquial ES, and Tier-2 Rx INN matching,
 * protected by full ConText scoping & the Polarity Firewall.
 *
 * SAFETY CONTRACT: NEVER mutates `parseResult` or H-CCLR probabilities automatically.
 */
export function scanNarrativeSecondLook(
  rawText: string,
  parseResult: ClinicalNarrativeParseResult,
  cube: DiseaseCubeV2,
  options?: ScanSecondLookOptions,
): SecondLookSuggestion[] {
  const text = String(rawText ?? "");
  if (text.trim().length < 4) return [];

  const maxSuggestions = Math.max(1, Math.min(10, options?.maxSuggestions ?? 5));
  const idx =
    options?.narrativeIndex ??
    compileNarrativeIndex(cube, { compiledCubeIndex: options?.compiledIndex ?? null });
  const slIdx = getOrBuildSecondLookIndex(idx);

  const dismissedSet =
    options?.dismissedIds instanceof Set
      ? options.dismissedIds
      : new Set<string>(options?.dismissedIds ?? []);

  // Build already-captured sets so Layer 2 NEVER duplicates Layer 1
  const alreadyFindings = new Set(Object.keys(parseResult.concept_findings ?? {}));
  const alreadyTests = new Set(Object.keys(parseResult.concept_tests ?? {}));
  const alreadyDrugs = new Set(parseResult.baseline_drug_ids ?? []);
  const alreadyExtDrugs = new Set((parseResult.baseline_external_drugs ?? []).map((x) => x.drug_id));
  const alreadyMods = new Set(Object.keys(parseResult.patient_modifiers ?? {}));

  const isAlreadyCaptured = (kind: SecondLookSuggestion["target_kind"], tid: string): boolean => {
    if (kind === "finding") return alreadyFindings.has(tid);
    if (kind === "test") return alreadyTests.has(tid);
    if (kind === "drug") return alreadyDrugs.has(tid);
    if (kind === "external_drug") return alreadyExtDrugs.has(tid);
    if (kind === "modifier") {
      const baseKey = tid.includes(":") ? tid.split(":")[0] : tid;
      return alreadyMods.has(baseKey);
    }
    return false;
  };

  // Mark raw-coordinate occupancy from Layer-1 highlight_spans
  const rawOccupied = new Uint8Array(text.length);
  for (const sp of parseResult.highlight_spans ?? []) {
    const s = Math.max(0, Math.min(text.length, sp.start));
    const e = Math.max(s, Math.min(text.length, sp.end));
    for (let i = s; i < e; i++) rawOccupied[i] = 1;
  }
  const overlapsRaw = (rs: number, re: number): boolean => {
    for (let i = Math.max(0, rs); i < Math.min(text.length, re); i++) {
      if (rawOccupied[i]) return true;
    }
    return false;
  };
  const markRaw = (rs: number, re: number): void => {
    for (let i = Math.max(0, rs); i < Math.min(text.length, re); i++) rawOccupied[i] = 1;
  };

  const { norm, normToRawStart, normToRawEnd } = normalizeWithSpanMap(text);
  const { tokens, clauses } = tokenizeClinicalEs(norm);
  const toRawSpan = (s: number, e: number): readonly [number, number] => {
    if (!normToRawStart || !normToRawEnd) return [s, e];
    const rs = s < normToRawStart.length ? normToRawStart[s] : text.length;
    const re = e > 0 && e - 1 < normToRawEnd.length ? normToRawEnd[e - 1] : rs;
    return [rs, re];
  };

  const clauseCtxCache = new Map<number, ClauseContextCache>();
  const getClauseCtxForPos = (pos: number): ClauseContextCache => {
    for (let ci = 0; ci < clauses.length; ci++) {
      const c = clauses[ci];
      if (pos >= c.start && pos <= c.end) {
        let cached = clauseCtxCache.get(ci);
        if (!cached) {
          cached = buildClauseContext(norm, c);
          clauseCtxCache.set(ci, cached);
        }
        return cached;
      }
    }
    const lastIdx = Math.max(0, clauses.length - 1);
    let cached = clauseCtxCache.get(lastIdx);
    if (!cached) {
      cached = buildClauseContext(norm, clauses[lastIdx]);
      clauseCtxCache.set(lastIdx, cached);
    }
    return cached;
  };

  const candidates: Array<{ sug: SecondLookSuggestion; rankScore: number }> = [];
  const seenTargets = new Set<string>();

  const tryPush = (
    sug: SecondLookSuggestion,
    rankScore: number,
    normStart: number,
    normEnd: number,
  ): void => {
    const tKey = `${sug.target_kind}:${sug.target_id}`;
    if (seenTargets.has(tKey)) return;
    if (dismissedSet.has(sug.id) || dismissedSet.has(tKey)) return;
    if (isAlreadyCaptured(sug.target_kind, sug.target_id)) return;
    if (overlapsRaw(sug.span_start, sug.span_end)) return;

    // Full ConText scoping: NEVER leak family/hypothetical/remote_past or negated drugs/modifiers!
    const verdict = evaluateSpanContext(getClauseCtxForPos(normStart), normStart, normEnd);
    if (verdict === "hypothetical" || verdict === "family" || verdict === "remote_past") return;
    if (verdict === "negated" && (sug.target_kind === "drug" || sug.target_kind === "external_drug" || sug.target_kind === "modifier")) {
      return;
    }

    const polarity: "present" | "absent" = verdict === "negated" ? "absent" : "present";
    seenTargets.add(tKey);
    markRaw(sug.span_start, sug.span_end);
    candidates.push({
      sug: { ...sug, polarity },
      rankScore,
    });
  };

  // Pass 1: Curated Colloquial ES & Compositional Clinical Frames on unmatched spans
  for (let i = 0; i < SECOND_LOOK_COLLOQUIAL_AND_FRAME_RULES.length; i++) {
    const rule = SECOND_LOOK_COLLOQUIAL_AND_FRAME_RULES[i];
    rule.re.lastIndex = 0;
    let rm: RegExpExecArray | null;
    while ((rm = rule.re.exec(norm)) !== null) {
      const [rs, re] = toRawSpan(rm.index, rm.index + rm[0].length);
      if (overlapsRaw(rs, re)) continue;
      const rawSpan = text.slice(rs, re);
      tryPush(
        {
          id: `${rule.id}:${rs}`,
          raw_span: rawSpan,
          span_start: rs,
          span_end: re,
          suggested_label_es: rule.labelEs,
          insert_text_es: rule.insertTextEs,
          target_kind: rule.targetKind,
          target_id: rule.targetId,
          dictionary_id: rule.dictionaryId ?? null,
          polarity: "present",
          confidence: rule.confidence,
          match_channel: rule.channel,
          explanation_es: rule.explanationEs,
          modifier_patch: rule.modifierPatch ?? null,
        },
        rule.confidence * 100 + (rule.targetKind === "modifier" ? 10 : 0),
        rm.index,
        rm.index + rm[0].length,
      );
      break;
    }
  }

  // Pass 2: Token-level Phonetic ES + SymSpell DL=1 + Long Rx INN typo scan on strictly unmatched non-prose tokens
  for (let ti = 0; ti < tokens.length; ti++) {
    const tok = tokens[ti];
    const w = tok.text;
    if (w.length < 5 || /\d/.test(w)) continue;
    if (SECOND_LOOK_PROSE_BLOCKLIST.has(w) || SPANISH_STOPWORDS.has(w)) continue;

    const [rs, re] = toRawSpan(tok.start, tok.end);
    if (overlapsRaw(rs, re)) continue;

    const wMp = spanishClinicalMetaphone(w);
    if (wMp.length < 4) continue;

    let bestItem: SecondLookLexItem | null = null;
    let bestChannel: SecondLookSuggestion["match_channel"] = "phonetic_es";
    let bestConf = 0;
    let bestDist = 99;

    const evalCandidate = (cand: SecondLookLexItem, channel: SecondLookSuggestion["match_channel"], maxDl: number) => {
      if (cand.word === w) return; // exact match would have been Layer 1 if active
      // Polarity Firewall on BOTH raw spelling AND Spanish Clinical Metaphone!
      if (hasDangerousPolarityFlip(w, cand.word) || hasDangerousPolarityFlip(wMp, cand.metaphone)) {
        return;
      }
      // Initial-phoneme guard on shorter 5-6 char words to eliminate prose collisions (0/100!)
      if (w.length <= 6 && wMp[0] !== cand.metaphone[0]) {
        return;
      }
      const d = boundedDamerauLevenshtein(w, cand.word, maxDl);
      if (d > maxDl) return;
      // Reject distant matches where length ratio is too skewed
      if (Math.abs(w.length - cand.word.length) > maxDl) return;
      const conf =
        channel === "phonetic_es"
          ? Math.max(0.86, 0.96 - d * 0.04)
          : channel === "rx_external_typo"
            ? Math.max(0.84, 0.95 - d * 0.05)
            : 0.9 - d * 0.04;
      const scoreAdj = conf + cand.priority * 0.0005;
      const curAdj = bestConf + (bestItem ? bestItem.priority * 0.0005 : 0);
      if (d < bestDist || (d === bestDist && scoreAdj > curAdj)) {
        bestDist = d;
        bestItem = cand;
        bestChannel = channel;
        bestConf = conf;
      }
    };

    // 2A. Exact Spanish Clinical Metaphone bucket (handles seseo, silent h, b/v, y/ll, c/s/z, qu/k)
    const mpHits = slIdx.byMetaphone.get(wMp);
    if (mpHits) {
      for (let k = 0; k < mpHits.length; k++) {
        evalCandidate(mpHits[k], "phonetic_es", w.length >= 8 ? 2 : 1);
      }
    }

    // 2B. SymSpell DL=1 (delete 1 char from query + direct query lookup in 1-delete table)
    const directDelHits = slIdx.symSpellDel1.get(w);
    if (directDelHits) {
      for (let k = 0; k < directDelHits.length; k++) {
        evalCandidate(directDelHits[k], "symspell_dl1", 1);
      }
    }
    for (let i = 0; i < w.length; i++) {
      const qDel = w.slice(0, i) + w.slice(i + 1);
      const qHits = slIdx.symSpellDel1.get(qDel);
      if (qHits) {
        for (let k = 0; k < qHits.length; k++) {
          evalCandidate(qHits[k], "symspell_dl1", 1);
        }
      }
    }

    // 2C. Long pharmaceutical INN typo recovery (len >= 7, e.g., "palbosiclib" -> "palbociclib", "pembrolisumab" -> "pembrolizumab")
    if (!bestItem && w.length >= 7) {
      for (let k = 0; k < slIdx.rxLongItems.length; k++) {
        const rxCand = slIdx.rxLongItems[k];
        if (Math.abs(rxCand.word.length - w.length) > 2) continue;
        if (rxCand.metaphone[0] !== wMp[0]) continue;
        evalCandidate(rxCand, "rx_external_typo", w.length >= 9 ? 2 : 1);
      }
    }

    if (bestItem) {
      const item: SecondLookLexItem = bestItem;
      const rawSpan = text.slice(rs, re);
      const chanLabel =
        bestChannel === "phonetic_es"
          ? "Coincidencia fonética en español"
          : bestChannel === "rx_external_typo"
            ? "Posible fármaco basal (error tipográfico)"
            : "Posible error tipográfico (DL=1)";
      tryPush(
        {
          id: `sl_${item.targetKind}_${item.targetId}:${rs}`,
          raw_span: rawSpan,
          span_start: rs,
          span_end: re,
          suggested_label_es: item.labelEs,
          insert_text_es: item.insertTextEs,
          target_kind: item.targetKind,
          target_id: item.targetId,
          dictionary_id: item.dictionaryId ?? null,
          polarity: "present",
          confidence: Math.round(bestConf * 100) / 100,
          match_channel: bestChannel,
          explanation_es: `${chanLabel}: "${rawSpan}" → ${item.labelEs}.`,
          external_drug: item.externalDrug ?? null,
          modifier_patch: item.modifierPatch ?? null,
        },
        bestConf * 100 + item.priority * 0.25,
        tok.start,
        tok.end,
      );
    }
  }

  candidates.sort((a, b) => b.rankScore - a.rankScore || a.sug.span_start - b.sug.span_start);
  return candidates.slice(0, maxSuggestions).map((x) => x.sug);
}
