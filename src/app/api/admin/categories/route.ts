import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

// POST /api/admin/categories — create a category.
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
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  const slug = String(body.slug ?? "").trim() || slugify(name);

  const existing = await db.category.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "A category with this slug already exists." },
      { status: 409 }
    );
  }

  const order = Number(body.order);

  const category = await db.category.create({
    data: {
      name,
      slug,
      description: body.description ? String(body.description).trim() : null,
      image: body.image ? String(body.image).trim() || null : null,
      order: Number.isFinite(order) ? Math.trunc(order) : 0,
      active: body.active === undefined ? true : Boolean(body.active),
    },
  });

  return NextResponse.json({ id: category.id }, { status: 201 });
}
