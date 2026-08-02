import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

// PATCH /api/admin/categories/[id] — update a category.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  const { id } = await params;

  const category = await db.category.findUnique({ where: { id } });
  if (!category) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Lightweight partial update from the list view (active show/hide toggle).
  if (body.name === undefined && typeof body.active === "boolean") {
    await db.category.update({
      where: { id },
      data: { active: body.active },
    });
    return NextResponse.json({ id });
  }

  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  const slug = String(body.slug ?? "").trim() || slugify(name);

  // Reject a slug that belongs to a different category.
  const clash = await db.category.findUnique({ where: { slug } });
  if (clash && clash.id !== id) {
    return NextResponse.json(
      { error: "A category with this slug already exists." },
      { status: 409 }
    );
  }

  const order = Number(body.order);

  await db.category.update({
    where: { id },
    data: {
      name,
      slug,
      description: body.description ? String(body.description).trim() : null,
      image: body.image ? String(body.image).trim() || null : null,
      order: Number.isFinite(order) ? Math.trunc(order) : 0,
      active: Boolean(body.active),
    },
  });

  return NextResponse.json({ id });
}

// DELETE /api/admin/categories/[id] — remove a category.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  const { id } = await params;

  const category = await db.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  // Guard against orphaning products — a category with products cannot be
  // deleted until those products are moved or removed.
  if (category._count.products > 0) {
    return NextResponse.json(
      {
        error: `This category still has ${category._count.products} product(s). Move or remove them first.`,
      },
      { status: 409 }
    );
  }

  await db.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
