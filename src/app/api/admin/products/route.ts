import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Coerce an unknown value into a finite number, or null.
function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// POST /api/admin/products — create a product.
export async function POST(req: Request) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const categoryId = String(body.categoryId ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (!categoryId) {
    return NextResponse.json(
      { error: "A category is required." },
      { status: 400 }
    );
  }

  // Make sure the category exists before we reference it.
  const category = await db.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return NextResponse.json(
      { error: "Selected category was not found." },
      { status: 400 }
    );
  }

  const slug = (String(body.slug ?? "").trim() || slugify(name)) || slugify(name);

  // Slugs are unique — reject collisions with a clear message.
  const existing = await db.product.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "A product with this slug already exists." },
      { status: 409 }
    );
  }

  const images = Array.isArray(body.images)
    ? (body.images as unknown[]).map((s) => String(s).trim()).filter(Boolean)
    : [];
  const tags = Array.isArray(body.tags)
    ? (body.tags as unknown[]).map((s) => String(s).trim()).filter(Boolean)
    : [];

  const product = await db.product.create({
    data: {
      name,
      slug,
      description: String(body.description ?? "").trim(),
      price: num(body.price) ?? 0,
      compareAtPrice: num(body.compareAtPrice),
      cost: num(body.cost),
      sku: body.sku ? String(body.sku).trim() || null : null,
      images: JSON.stringify(images),
      tags: JSON.stringify(tags),
      stock: Math.max(0, Math.trunc(num(body.stock) ?? 0)),
      status: String(body.status ?? "active"),
      featured: Boolean(body.featured),
      isNew: Boolean(body.isNew),
      isBestSeller: Boolean(body.isBestSeller),
      categoryId,
    },
  });

  return NextResponse.json({ id: product.id }, { status: 201 });
}
