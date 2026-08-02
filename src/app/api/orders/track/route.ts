import { NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/queries";

type LookupBody = {
  orderNumber?: string;
  contact?: string; // email OR phone
};

export async function POST(request: Request) {
  let body: LookupBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const orderNumber = body.orderNumber?.trim() ?? "";
  const contact = body.contact?.trim() ?? "";

  const errors: Record<string, string> = {};
  if (!orderNumber) errors.orderNumber = "Order number is required.";
  if (!contact) errors.contact = "Email or phone is required.";
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  // Treat the single contact field as either an email or a phone.
  const isEmail = contact.includes("@");
  const order = await getOrderByNumber(orderNumber, {
    email: isEmail ? contact : undefined,
    phone: isEmail ? undefined : contact,
  });

  if (!order) {
    // Generic message — don't reveal whether the number exists.
    return NextResponse.json(
      {
        error:
          "We couldn't find an order matching those details. Please check and try again.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ order }, { status: 200 });
}
