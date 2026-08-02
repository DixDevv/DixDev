import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// PATCH /api/admin/reviews/[id] — approve or hide a review.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const review = await db.review.findUnique({ where: { id } });
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body.approved !== "boolean") {
    return NextResponse.json(
      { error: "`approved` must be a boolean." },
      { status: 400 }
    );
  }

  await db.review.update({
    where: { id },
    data: { approved: body.approved },
  });
  return NextResponse.json({ id });
}

// DELETE /api/admin/reviews/[id] — remove a review.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const review = await db.review.findUnique({ where: { id } });
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  await db.review.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
