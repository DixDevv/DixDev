import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSettings, shippingFor } from "@/lib/settings";

type IncomingItem = { id: string; quantity: number };

type CheckoutBody = {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  address?: string;
  governorate?: string;
  city?: string;
  notes?: string;
  items?: IncomingItem[];
};

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function nextOrderNumber(): Promise<string> {
  // Human-friendly sequence starting at DIX-1001.
  const count = await db.order.count();
  return `DIX-${1001 + count}`;
}

export async function POST(request: Request) {
  let body: CheckoutBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const customerName = body.customerName?.trim() ?? "";
  const customerEmail = body.customerEmail?.trim().toLowerCase() ?? "";
  const customerPhone = body.customerPhone?.trim() ?? "";
  const address = body.address?.trim() ?? "";
  const governorateCode = body.governorate?.trim() ?? "";
  const area = body.city?.trim() ?? "";
  const notes = body.notes?.trim() || null;
  const items = Array.isArray(body.items) ? body.items : [];

  // Resolve the governorate against the admin-editable shipping config.
  const settings = await getSettings();
  const gov = settings.shipping.governorates.find(
    (g) => g.code === governorateCode
  );

  // --- Validation -----------------------------------------------------------
  const errors: Record<string, string> = {};
  if (!customerName) errors.customerName = "Full name is required.";
  if (!customerEmail || !isEmail(customerEmail))
    errors.customerEmail = "A valid email is required.";
  if (!customerPhone) errors.customerPhone = "Phone number is required.";
  if (!address) errors.address = "Address is required.";
  if (!gov) errors.governorate = "Please select a governorate.";
  if (items.length === 0) errors.items = "Your cart is empty.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  // City column holds the governorate + optional area; country is fixed.
  const city = area ? `${gov!.nameEn} — ${area}` : gov!.nameEn;
  const country = "Egypt";

  // --- Re-fetch products server-side (never trust client prices) ------------
  const productIds = items.map((i) => i.id);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, status: "active" },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const lineItems: {
    productId: string;
    name: string;
    image: string | null;
    price: number;
    quantity: number;
  }[] = [];

  for (const item of items) {
    const product = productMap.get(item.id);
    if (!product) {
      return NextResponse.json(
        { error: "One or more products are no longer available." },
        { status: 409 }
      );
    }
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 0));
    if (product.stock < quantity) {
      return NextResponse.json(
        {
          error: `"${product.name}" only has ${product.stock} left in stock.`,
        },
        { status: 409 }
      );
    }
    const firstImage = (() => {
      try {
        const parsed = JSON.parse(product.images) as unknown;
        return Array.isArray(parsed) && typeof parsed[0] === "string"
          ? (parsed[0] as string)
          : null;
      } catch {
        return null;
      }
    })();
    lineItems.push({
      productId: product.id,
      name: product.name,
      image: firstImage,
      price: product.price,
      quantity,
    });
  }

  const subtotal = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  // Authoritative, server-side shipping from the governorate config.
  const shipping = shippingFor(settings, governorateCode, subtotal);
  const total = subtotal + shipping;
  const orderNumber = await nextOrderNumber();

  // --- Persist: order + items, decrement stock, upsert CRM customer ---------
  try {
    const order = await db.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          status: "new",
          paymentMethod: "cod",
          paymentStatus: "pending",
          subtotal,
          shipping,
          discount: 0,
          total,
          customerName,
          customerEmail,
          customerPhone,
          address,
          city,
          country,
          notes,
          items: {
            create: lineItems.map((i) => ({
              productId: i.productId,
              name: i.name,
              image: i.image,
              price: i.price,
              quantity: i.quantity,
            })),
          },
        },
      });

      // Decrement product stock.
      for (const i of lineItems) {
        await tx.product.update({
          where: { id: i.productId },
          data: { stock: { decrement: i.quantity } },
        });
      }

      // Upsert CRM customer record + running totals.
      const existing = await tx.customer.findUnique({
        where: { email: customerEmail },
      });
      if (existing) {
        await tx.customer.update({
          where: { id: existing.id },
          data: {
            name: customerName,
            phone: customerPhone,
            address,
            city,
            country,
            totalSpent: { increment: total },
            orderCount: { increment: 1 },
            orders: { connect: { id: created.id } },
          },
        });
      } else {
        await tx.customer.create({
          data: {
            email: customerEmail,
            name: customerName,
            phone: customerPhone,
            address,
            city,
            country,
            totalSpent: total,
            orderCount: 1,
            orders: { connect: { id: created.id } },
          },
        });
      }

      return created;
    });

    return NextResponse.json(
      { orderNumber: order.orderNumber, total: order.total },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order creation failed:", err);
    return NextResponse.json(
      { error: "Could not place your order. Please try again." },
      { status: 500 }
    );
  }
}
