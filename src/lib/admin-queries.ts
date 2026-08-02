import { db } from "@/lib/db";
import { parseJsonArray } from "@/lib/types";

// Server-only data access for the admin dashboard. These read across all
// statuses (unlike the storefront queries, which filter to active/approved).

export type DashboardStats = {
  revenue: number;
  orderCount: number;
  customerCount: number;
  productCount: number;
  aov: number; // average order value
  lowStockCount: number;
  statusCounts: Record<string, number>;
  revenueByDay: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
};

// Revenue counts orders that reached a paid/fulfilled-ish state. Cash on
// delivery means "completed" is the true realised revenue; we also surface
// gross pipeline separately in the KPI cards.
const REVENUE_STATUSES = ["processing", "shipping", "completed"];

export async function getDashboardStats(): Promise<DashboardStats> {
  const [orders, customerCount, productCount, lowStock] = await Promise.all([
    db.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    db.customer.count(),
    db.product.count(),
    db.inventory.count({ where: { quantity: { lte: 5 } } }),
  ]);

  const revenueOrders = orders.filter((o) =>
    REVENUE_STATUSES.includes(o.status)
  );
  const revenue = revenueOrders.reduce((sum, o) => sum + o.total, 0);
  const orderCount = orders.length;
  const aov = revenueOrders.length
    ? revenue / revenueOrders.length
    : 0;

  const statusCounts: Record<string, number> = {};
  for (const o of orders) {
    statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
  }

  // Last 14 days revenue trend.
  const days = 14;
  const byDay = new Map<string, { revenue: number; orders: number }>();
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, { revenue: 0, orders: 0 });
  }
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const bucket = byDay.get(key);
    if (bucket) {
      bucket.orders += 1;
      if (REVENUE_STATUSES.includes(o.status)) bucket.revenue += o.total;
    }
  }
  const revenueByDay = Array.from(byDay.entries()).map(([date, v]) => ({
    date,
    revenue: Math.round(v.revenue),
    orders: v.orders,
  }));

  // Top products by units sold across all orders.
  const productAgg = new Map<string, { units: number; revenue: number }>();
  for (const o of orders) {
    for (const item of o.items) {
      const cur = productAgg.get(item.name) ?? { units: 0, revenue: 0 };
      cur.units += item.quantity;
      cur.revenue += item.price * item.quantity;
      productAgg.set(item.name, cur);
    }
  }
  const topProducts = Array.from(productAgg.entries())
    .map(([name, v]) => ({ name, units: v.units, revenue: Math.round(v.revenue) }))
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6).map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    total: o.total,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
  }));

  return {
    revenue: Math.round(revenue),
    orderCount,
    customerCount,
    productCount,
    aov: Math.round(aov),
    lowStockCount: lowStock,
    statusCounts,
    revenueByDay,
    topProducts,
    recentOrders,
  };
}

// --- Products --------------------------------------------------------------

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  price: number;
  stock: number;
  status: string;
  featured: boolean;
  image: string | null;
  categoryName: string;
  createdAt: string;
};

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  const rows = await db.product.findMany({
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    price: p.price,
    stock: p.stock,
    status: p.status,
    featured: p.featured,
    image: parseJsonArray(p.images)[0] ?? null,
    categoryName: p.category?.name ?? "—",
    createdAt: p.createdAt.toISOString(),
  }));
}

export async function getAdminProduct(id: string) {
  const p = await db.product.findUnique({ where: { id } });
  if (!p) return null;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    cost: p.cost,
    sku: p.sku,
    images: parseJsonArray(p.images),
    tags: parseJsonArray(p.tags),
    stock: p.stock,
    status: p.status,
    featured: p.featured,
    isNew: p.isNew,
    isBestSeller: p.isBestSeller,
    categoryId: p.categoryId,
  };
}

// --- Categories ------------------------------------------------------------

export async function getAdminCategories() {
  const rows = await db.category.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image: c.image,
    order: c.order,
    active: c.active,
    productCount: c._count.products,
  }));
}

export async function getAdminCategory(id: string) {
  const c = await db.category.findUnique({ where: { id } });
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image: c.image,
    order: c.order,
    active: c.active,
  };
}

// --- Orders ----------------------------------------------------------------

export async function getAdminOrders(status?: string) {
  const rows = await db.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    total: o.total,
    status: o.status,
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function getAdminOrder(id: string) {
  const o = await db.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!o) return null;
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    subtotal: o.subtotal,
    shipping: o.shipping,
    discount: o.discount,
    total: o.total,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    address: o.address,
    city: o.city,
    country: o.country,
    notes: o.notes,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({
      id: i.id,
      name: i.name,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
    })),
  };
}

// --- Customers -------------------------------------------------------------

export async function getAdminCustomers() {
  const rows = await db.customer.findMany({
    orderBy: { totalSpent: "desc" },
    include: { _count: { select: { orders: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    city: c.city,
    orderCount: c._count.orders,
    totalSpent: c.totalSpent,
    createdAt: c.createdAt.toISOString(),
  }));
}

// --- Coupons ---------------------------------------------------------------

export async function getAdminCoupons() {
  const rows = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((c) => ({
    id: c.id,
    code: c.code,
    type: c.type,
    value: c.value,
    minSubtotal: c.minSubtotal,
    active: c.active,
    usageLimit: c.usageLimit,
    usageCount: c.usageCount,
    expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
  }));
}

// --- Reviews ---------------------------------------------------------------

export async function getAdminReviews() {
  const rows = await db.review.findMany({
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
    include: { product: { select: { name: true, slug: true } } },
  });
  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    authorName: r.authorName,
    approved: r.approved,
    createdAt: r.createdAt.toISOString(),
    productName: r.product?.name ?? "—",
    productSlug: r.product?.slug ?? null,
  }));
}
