// Server-only catalogue index for the local AI features.
//
// We load the active product catalogue, compose a single searchable text per
// product (name + description + tags + category), and build one TF-IDF index
// (see ./vectorize). The index is memoized per corpus signature so a warm
// server reuses it across requests and only rebuilds when the catalogue
// actually changes.

import "server-only";
import { db } from "@/lib/db";
import { toProductView, type ProductView } from "@/lib/types";
import { buildIndex, type VectorIndex } from "./vectorize";

const withCategory = {
  category: { select: { name: true, slug: true } },
} as const;

export interface CatalogIndex {
  index: VectorIndex;
  /** Product views keyed by id for O(1) lookup when ranking. */
  products: Map<string, ProductView>;
  /** Ordered list (catalogue order) for stable fallbacks. */
  list: ProductView[];
  signature: string;
}

/** Compose the text we vectorize for a product. */
export function productText(p: ProductView): string {
  return [
    p.name,
    p.name, // light boost: the title matters more than body copy
    p.categoryName ?? "",
    p.tags.join(" "),
    p.description,
  ]
    .filter(Boolean)
    .join(" \n ");
}

let cache: CatalogIndex | null = null;

/**
 * Build (or reuse) the catalogue index. The signature is derived from row
 * count plus the latest update timestamp, so any create/edit/delete of an
 * active product invalidates the cache.
 */
export async function getCatalogIndex(): Promise<CatalogIndex> {
  const agg = await db.product.aggregate({
    where: { status: "active" },
    _count: { _all: true },
    _max: { updatedAt: true },
  });
  const count = agg._count._all;
  const latest = agg._max.updatedAt?.getTime() ?? 0;
  const signature = `${count}:${latest}`;

  if (cache && cache.signature === signature) return cache;

  const rows = await db.product.findMany({
    where: { status: "active" },
    include: withCategory,
    orderBy: { createdAt: "desc" },
  });

  const list = rows.map(toProductView);
  const products = new Map(list.map((p) => [p.id, p]));
  const index = buildIndex(
    list.map((p) => ({ id: p.id, text: productText(p) }))
  );

  cache = { index, products, list, signature };
  return cache;
}

/** Test/seed hook — drop the memoized index (e.g. after a bulk import). */
export function invalidateCatalogIndex(): void {
  cache = null;
}
