import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// PATCH /api/admin/coupons/[id] — update a coupon (e.g. toggle active).
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const coupon = await db.coupon.findUnique({ where: { id } });
  if (!coupon) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.active === "boolean") data.active = body.active;
  if (body.value !== undefined) {
    const value = Number(body.value);
    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json(
        { error: "Value must be a positive number." },
        { status: 400 }
      );
    }
    data.value = value;
  }
  if (body.minSubtotal !== undefined) {
    const m = Number(body.minSubtotal);
    data.minSubtotal = Number.isFinite(m) ? Math.max(0, m) : 0;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  await db.coupon.update({ where: { id }, data });
  return NextResponse.json({ id });
}

// DELETE /api/admin/coupons/[id] — remove a coupon.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const coupon = await db.coupon.findUnique({ where: { id } });
  if (!coupon) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }

  await db.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
