// High-level local AI features built on the TF-IDF catalogue index.
// Everything here runs in-process — no external API, no model download.
//
//   • semanticSearch  — free-text query → ranked products
//   • relatedProducts — "more like this" from a seed product
//   • recommendFor    — blend of several seed products (e.g. the cart)
//   • autoDescription — draft product copy from its own attributes
//
// Ranking = cosine(query, doc) with a small keyword-overlap boost so exact
// term matches edge ahead of purely distributional ones.

import "server-only";
import type { ProductView } from "@/lib/types";
import { getCatalogIndex } from "./catalog";
import { cosine, vectorizeQuery, weightAndNormalize } from "./vectorize";
import { draftDescription } from "./describe";

export interface Scored {
  product: ProductView;
  score: number;
}

/** Jaccard-ish overlap between two token sets, in [0, 1]. */
function overlap(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const t of small) if (large.has(t)) shared++;
  return shared / small.size;
}

/**
 * Free-text semantic search over the active catalogue.
 * Returns up to `limit` products ordered by relevance. Empty query → [].
 */
export async function semanticSearch(
  query: string,
  limit = 12
): Promise<Scored[]> {
  const q = query.trim();
  if (!q) return [];

  const { index, products } = await getCatalogIndex();
  const { vector, terms } = vectorizeQuery(q, index.idf);
  if (vector.size === 0) return [];

  const scored: Scored[] = [];
  for (const [id, doc] of index.docs) {
    const product = products.get(id);
    if (!product) continue;
    const sim = cosine(vector, doc.vector);
    const boost = 0.15 * overlap(terms, doc.terms);
    const score = sim + boost;
    if (score > 0) scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

/**
 * Products similar to a given one (content-based "more like this").
 * The seed itself is always excluded.
 */
export async function relatedProducts(
  productId: string,
  limit = 4
): Promise<ProductView[]> {
  const { index, products, list } = await getCatalogIndex();
  const seed = index.docs.get(productId);
  if (!seed) {
    // Unknown/inactive seed — fall back to featured/newest so the UI is never empty.
    return list.filter((p) => p.id !== productId).slice(0, limit);
  }

  const scored: Scored[] = [];
  for (const [id, doc] of index.docs) {
    if (id === productId) continue;
    const product = products.get(id);
    if (!product) continue;
    const score = cosine(seed.vector, doc.vector);
    if (score > 0) scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit).map((s) => s.product);

  // Pad with catalogue order if too few overlaps exist.
  if (top.length < limit) {
    const have = new Set(top.map((p) => p.id));
    have.add(productId);
    for (const p of list) {
      if (top.length >= limit) break;
      if (!have.has(p.id)) top.push(p);
    }
  }
  return top;
}

/**
 * Recommendations from several seed products at once (e.g. cart contents or
 * recently viewed). Builds a centroid query vector from the seeds and ranks
 * the rest of the catalogue against it.
 */
export async function recommendFor(
  seedIds: string[],
  limit = 6
): Promise<ProductView[]> {
  const { index, products, list } = await getCatalogIndex();
  const seeds = seedIds
    .map((id) => index.docs.get(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  if (seeds.length === 0) {
    return list.filter((p) => p.featured).slice(0, limit).length
      ? list.filter((p) => p.featured).slice(0, limit)
      : list.slice(0, limit);
  }

  // Centroid of the seed vectors, then re-normalized into the corpus space.
  const combined = new Map<string, number>();
  for (const s of seeds) {
    for (const [term, w] of s.vector) {
      combined.set(term, (combined.get(term) ?? 0) + w);
    }
  }
  const centroid = weightAndNormalize(combined, index.idf);

  const exclude = new Set(seedIds);
  const scored: Scored[] = [];
  for (const [id, doc] of index.docs) {
    if (exclude.has(id)) continue;
    const product = products.get(id);
    if (!product) continue;
    const score = cosine(centroid, doc.vector);
    if (score > 0) scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit).map((s) => s.product);
  if (top.length < limit) {
    const have = new Set([...top.map((p) => p.id), ...seedIds]);
    for (const p of list) {
      if (top.length >= limit) break;
      if (!have.has(p.id)) top.push(p);
    }
  }
  return top;
}

/**
 * Draft a short marketing description for a product from its own attributes.
 * Delegates to the pure template generator (also used by the admin form).
 */
export function autoDescription(
  product: ProductView,
  lang: "ar" | "en" = "ar"
): string {
  return draftDescription(
    {
      name: product.name,
      categoryName: product.categoryName,
      tags: product.tags,
      price: product.price,
    },
    lang
  );
}
