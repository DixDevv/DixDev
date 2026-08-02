import { db } from "@/lib/db";
import { toProductView, type ProductView } from "@/lib/types";

// Server-only data access for the storefront. Returns serializable views.

const withCategory = { category: { select: { name: true, slug: true } } };

export async function getFeaturedProducts(limit = 8): Promise<ProductView[]> {
  const rows = await db.product.findMany({
    where: { status: "active", featured: true },
    include: withCategory,
    orderBy: { rating: "desc" },
    take: limit,
  });
  return rows.map(toProductView);
}

export async function getNewProducts(limit = 8): Promise<ProductView[]> {
  const rows = await db.product.findMany({
    where: { status: "active", isNew: true },
    include: withCategory,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toProductView);
}

export async function getBestSellers(limit = 8): Promise<ProductView[]> {
  const rows = await db.product.findMany({
    where: { status: "active", isBestSeller: true },
    include: withCategory,
    orderBy: { reviewCount: "desc" },
    take: limit,
  });
  return rows.map(toProductView);
}

export async function getCategories() {
  return db.category.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export async function getProductBySlug(slug: string) {
  const p = await db.product.findUnique({
    where: { slug },
    include: {
      ...withCategory,
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
  if (!p) return null;
  return {
    product: toProductView(p),
    reviews: p.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      authorName: r.authorName,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function getRelatedProducts(
  categoryId: string,
  excludeId: string,
  limit = 4
): Promise<ProductView[]> {
  const rows = await db.product.findMany({
    where: { status: "active", categoryId, id: { not: excludeId } },
    include: withCategory,
    take: limit,
  });
  return rows.map(toProductView);
}

export type ProductFilters = {
  category?: string; // slug
  q?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "rating";
  minPrice?: number;
  maxPrice?: number;
};

export async function getProducts(
  filters: ProductFilters = {}
): Promise<ProductView[]> {
  const orderBy =
    filters.sort === "price-asc"
      ? { price: "asc" as const }
      : filters.sort === "price-desc"
        ? { price: "desc" as const }
        : filters.sort === "rating"
          ? { rating: "desc" as const }
          : { createdAt: "desc" as const };

  const rows = await db.product.findMany({
    where: {
      status: "active",
      ...(filters.category
        ? { category: { slug: filters.category } }
        : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q } },
              { description: { contains: filters.q } },
              { tags: { contains: filters.q } },
            ],
          }
        : {}),
      ...(filters.minPrice != null || filters.maxPrice != null
        ? {
            price: {
              ...(filters.minPrice != null ? { gte: filters.minPrice } : {}),
              ...(filters.maxPrice != null ? { lte: filters.maxPrice } : {}),
            },
          }
        : {}),
    },
    include: withCategory,
    orderBy,
  });
  return rows.map(toProductView);
}

export type OrderView = {
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  country: string;
  notes: string | null;
  createdAt: string;
  items: {
    id: string;
    name: string;
    image: string | null;
    price: number;
    quantity: number;
  }[];
};

// Order lookup for confirmation + tracking. Optional email/phone acts as a
// lightweight ownership check so order details aren't exposed by number alone.
export async function getOrderByNumber(
  orderNumber: string,
  verify?: { email?: string; phone?: string }
): Promise<OrderView | null> {
  const trimmed = orderNumber.trim();
  if (!trimmed) return null;

  const order = await db.order.findUnique({
    where: { orderNumber: trimmed },
    include: { items: true },
  });
  if (!order) return null;

  if (verify && (verify.email || verify.phone)) {
    const email = verify.email?.trim().toLowerCase();
    const phone = verify.phone?.trim().replace(/\s+/g, "");
    const emailOk = email ? order.customerEmail.toLowerCase() === email : false;
    const phoneOk = phone
      ? order.customerPhone.replace(/\s+/g, "") === phone
      : false;
    if (!emailOk && !phoneOk) return null;
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    shipping: order.shipping,
    discount: order.discount,
    total: order.total,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    address: order.address,
    city: order.city,
    country: order.country,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((i) => ({
      id: i.id,
      name: i.name,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
    })),
  };
}

export async function searchProducts(q: string, limit = 6) {
  if (!q.trim()) return [];
  const rows = await db.product.findMany({
    where: {
      status: "active",
      OR: [
        { name: { contains: q } },
        { tags: { contains: q } },
      ],
    },
    include: withCategory,
    take: limit,
  });
  return rows.map(toProductView);
}
