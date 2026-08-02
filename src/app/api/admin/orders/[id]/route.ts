import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { ORDER_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

// PATCH /api/admin/orders/[id] — update an order's status.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  void session;

  const { id } = await params;

  const order = await db.order.findUnique({ where: { id } });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const status = String(body.status ?? "").trim();
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 400 }
    );
  }

  // Keep the payment status roughly in step with fulfilment for cash on
  // delivery: a completed order is paid; a cancelled one is not.
  const data: { status: string; paymentStatus?: string } = { status };
  if (status === "completed") data.paymentStatus = "paid";
  if (status === "cancelled") data.paymentStatus = "cancelled";

  await db.order.update({ where: { id }, data });

  return NextResponse.json({ id });
}
