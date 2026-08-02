import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// PATCH /api/admin/products/[id] — update a product.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  const { id } = await params;

  const product = await db.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Lightweight partial update from the list view (status show/hide toggle).
  // When the full-form fields aren't present, only patch the given flags.
  if (body.name === undefined && body.categoryId === undefined) {
    const data: Record<string, unknown> = {};
    if (typeof body.status === "string") {
      const status = body.status.trim();
      if (!["active", "draft", "archived"].includes(status)) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      }
      data.status = status;
    }
    if (typeof body.featured === "boolean") data.featured = body.featured;
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    await db.product.update({ where: { id }, data });
    return NextResponse.json({ id });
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

  const category = await db.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return NextResponse.json(
      { error: "Selected category was not found." },
      { status: 400 }
    );
  }

  const slug = String(body.slug ?? "").trim() || slugify(name);

  // Reject a slug that belongs to a different product.
  const clash = await db.product.findUnique({ where: { slug } });
  if (clash && clash.id !== id) {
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

  await db.product.update({
    where: { id },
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

  return NextResponse.json({ id });
}

// DELETE /api/admin/products/[id] — remove a product.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  const { id } = await params;

  const product = await db.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await db.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
