import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// GET /api/admin/coupons — list all coupons.
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

// POST /api/admin/coupons — create a coupon.
export async function POST(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const code = String(body.code ?? "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Code is required." }, { status: 400 });
  }

  const type = body.type === "fixed" ? "fixed" : "percent";
  const value = Number(body.value);
  if (!Number.isFinite(value) || value <= 0) {
    return NextResponse.json(
      { error: "Value must be a positive number." },
      { status: 400 }
    );
  }
  if (type === "percent" && value > 100) {
    return NextResponse.json(
      { error: "A percent discount cannot exceed 100." },
      { status: 400 }
    );
  }

  const existing = await db.coupon.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json(
      { error: "A coupon with this code already exists." },
      { status: 409 }
    );
  }

  const minSubtotal = Number(body.minSubtotal);
  const usageLimitRaw = Number(body.usageLimit);
  const expiresAt =
    typeof body.expiresAt === "string" && body.expiresAt.trim()
      ? new Date(body.expiresAt)
      : null;

  const coupon = await db.coupon.create({
    data: {
      code,
      type,
      value,
      minSubtotal: Number.isFinite(minSubtotal) ? Math.max(0, minSubtotal) : 0,
      active: body.active === undefined ? true : Boolean(body.active),
      usageLimit:
        Number.isFinite(usageLimitRaw) && usageLimitRaw > 0
          ? Math.trunc(usageLimitRaw)
          : null,
      expiresAt: expiresAt && !isNaN(expiresAt.getTime()) ? expiresAt : null,
    },
  });

  return NextResponse.json({ coupon }, { status: 201 });
}
