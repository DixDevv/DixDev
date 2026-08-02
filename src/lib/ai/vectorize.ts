// Embedding-free vector space model over the product catalogue.
//
// We build TF-IDF vectors from tokenized product text and compare them with
// cosine similarity. This gives "semantic-ish" ranking (documents that share
// meaningful, rare terms score highly) without any model or external call.
//
// The index is cheap to build (linear in total tokens) and is memoized per
// corpus signature so repeated requests in a warm server reuse it.

import { tokenize, termFrequencies } from "./tokenize";

export interface VectorDoc {
  id: string;
  /** Unit-normalized sparse TF-IDF vector: term -> weight. */
  vector: Map<string, number>;
  /** Retained token set for cheap keyword-overlap boosts. */
  terms: Set<string>;
}

export interface VectorIndex {
  docs: Map<string, VectorDoc>;
  idf: Map<string, number>;
  size: number;
}

/** Cosine similarity between two sparse, already unit-normalized vectors. */
export function cosine(a: Map<string, number>, b: Map<string, number>): number {
  // Iterate the smaller vector for speed.
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [term, weight] of small) {
    const other = large.get(term);
    if (other) dot += weight * other;
  }
  return dot; // both unit vectors -> dot product is the cosine
}

/** Build a TF-IDF index from a list of {id, text} documents. */
export function buildIndex(
  documents: { id: string; text: string }[]
): VectorIndex {
  const N = documents.length || 1;
  const docFreq = new Map<string, number>();
  const tfMaps: { id: string; tf: Map<string, number>; terms: Set<string> }[] =
    [];

  for (const doc of documents) {
    const tokens = tokenize(doc.text);
    const tf = termFrequencies(tokens);
    const terms = new Set(tf.keys());
    for (const term of terms) docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    tfMaps.push({ id: doc.id, tf, terms });
  }

  // Smoothed inverse document frequency.
  const idf = new Map<string, number>();
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
  }

  const docs = new Map<string, VectorDoc>();
  for (const { id, tf, terms } of tfMaps) {
    const vector = weightAndNormalize(tf, idf);
    docs.set(id, { id, vector, terms });
  }

  return { docs, idf, size: documents.length };
}

/**
 * Convert a term-frequency map to a unit-normalized TF-IDF vector using an
 * existing IDF table. Used both for indexed docs and for ad-hoc queries so
 * the query lives in the same space as the corpus.
 */
export function weightAndNormalize(
  tf: Map<string, number>,
  idf: Map<string, number>
): Map<string, number> {
  const vector = new Map<string, number>();
  let norm = 0;
  for (const [term, count] of tf) {
    // Sublinear TF damps the effect of repeated words.
    const weight = (1 + Math.log(count)) * (idf.get(term) ?? 1);
    vector.set(term, weight);
    norm += weight * weight;
  }
  norm = Math.sqrt(norm) || 1;
  for (const [term, weight] of vector) vector.set(term, weight / norm);
  return vector;
}

/** Vectorize a free-text query into the corpus space. */
export function vectorizeQuery(
  query: string,
  idf: Map<string, number>
): { vector: Map<string, number>; terms: Set<string> } {
  const tokens = tokenize(query);
  const tf = termFrequencies(tokens);
  return { vector: weightAndNormalize(tf, idf), terms: new Set(tf.keys()) };
}
