import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/queries";
import { semanticSearch } from "@/lib/ai/search";

// Smart search: semantic TF-IDF ranking over the catalogue, with a graceful
// fallback to a plain SQL contains match if the local index yields nothing.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  if (!q.trim()) return NextResponse.json({ products: [] });

  try {
    const hits = await semanticSearch(q, 6);
    if (hits.length > 0) {
      return NextResponse.json({ products: hits.map((h) => h.product) });
    }
  } catch {
    // fall through to SQL search below
  }

  const products = await searchProducts(q, 6);
  return NextResponse.json({ products });
}
