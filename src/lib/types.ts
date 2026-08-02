// Shared view-model types. Products store images/tags as JSON strings in
// SQLite; these helpers parse them into plain objects safe to pass to
// client components.

export type ProductView = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  images: string[];
  tags: string[];
  stock: number;
  status: string;
  featured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  rating: number;
  reviewCount: number;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
};

export type ReviewView = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  authorName: string;
  createdAt: string;
};

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Prisma product row (loose) → serializable ProductView.
type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  images: string;
  tags: string;
  stock: number;
  status: string;
  featured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  rating: number;
  reviewCount: number;
  categoryId: string;
  category?: { name: string; slug: string } | null;
};

export function toProductView(p: ProductRow): ProductView {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    sku: p.sku,
    images: parseJsonArray(p.images),
    tags: parseJsonArray(p.tags),
    stock: p.stock,
    status: p.status,
    featured: p.featured,
    isNew: p.isNew,
    isBestSeller: p.isBestSeller,
    rating: p.rating,
    reviewCount: p.reviewCount,
    categoryId: p.categoryId,
    categoryName: p.category?.name,
    categorySlug: p.category?.slug,
  };
}

export const ORDER_STATUSES = [
  "new",
  "processing",
  "shipping",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
