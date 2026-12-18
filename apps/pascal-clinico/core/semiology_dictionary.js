import semiologyDictRaw from "./semiology_dictionary_v1.js";
export const SEMIOLOGY_DICTIONARY_V1 = semiologyDictRaw;
export const SEMIOLOGY_CATEGORY_LABELS_ES = {
    symptom: "Síntoma",
    physical_sign: "Signo",
    syndrome: "Síndrome",
    diagnostic_test: "Examen",
    vital_sign: "Signo vital",
    antecedent: "Antecedente",
    drug: "Fármaco"
};
export const SEMIOLOGY_DICTIONARY_BY_ID = new Map(SEMIOLOGY_DICTIONARY_V1.entries.map((e)=>[
        e.id,
        e
    ]));
const byConcept = new Map();
for (const e of SEMIOLOGY_DICTIONARY_V1.entries){
    if (e.maps_to_concept_id && !byConcept.has(`${e.maps_to_kind}:${e.maps_to_concept_id}`)) {
        byConcept.set(`${e.maps_to_kind}:${e.maps_to_concept_id}`, e);
    }
}
export const SEMIOLOGY_DICTIONARY_BY_CONCEPT_KEY = byConcept;
export function lookupSemiologyDoc(kind, id) {
    return SEMIOLOGY_DICTIONARY_BY_ID.get(id) ?? SEMIOLOGY_DICTIONARY_BY_CONCEPT_KEY.get(`${kind}:${id}`);
}


//# sourceURL=semiology_dictionary.ts