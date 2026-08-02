import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { ProductGallery } from "@/components/product-gallery";
import { BuyPanel } from "@/components/buy-panel";
import { ProductGrid } from "@/components/product-grid";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/section-heading";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { relatedProducts } from "@/lib/ai/search";
import { getT } from "@/lib/i18n/server";
import { money } from "@/lib/config";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "Product not found — Dix Store" };
  const { product } = data;
  return {
    title: `${product.name} — Dix Store`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images.length ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const { t, settings } = await getT();
  const data = await getProductBySlug(slug);
  if (!data) notFound();

  const { product, reviews } = data;
  // Content-based "more like this" (local TF-IDF); falls back to catalogue
  // order internally when the product has too few overlaps.
  let related = await relatedProducts(product.id, 4);
  if (related.length === 0) {
    related = await getRelatedProducts(product.categoryId, product.id, 4);
  }

  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;
  const discount = onSale
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  return (
    <div className="container-lux py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          {t.nav.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 flip-rtl" />
        <Link
          href="/products"
          className="transition-colors hover:text-foreground"
        >
          {t.nav.shop}
        </Link>
        {product.categorySlug && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/products?category=${product.categorySlug}`}
              className="transition-colors hover:text-foreground"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col gap-6">
          <div>
            {product.categoryName && (
              <Link
                href={`/products?category=${product.categorySlug}`}
                className="text-xs font-medium uppercase tracking-[0.2em] text-gold-600 transition-colors hover:text-gold-700"
              >
                {product.categoryName}
              </Link>
            )}
            <h1 className="mt-2 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <StarRating value={product.rating} size={16} />
                <span className="text-sm text-muted-foreground">
                  {product.rating.toFixed(1)}
                  {product.reviewCount > 0 && (
                    <>
                      {" · "}
                      {product.reviewCount}{" "}
                      {product.reviewCount === 1 ? t.product.reviewOne : t.product.reviewMany}
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-serif text-3xl text-foreground">
              {money(product.price)}
            </span>
            {onSale && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {money(product.compareAtPrice!)}
                </span>
                <Badge variant="gold">-{discount}%</Badge>
              </>
            )}
          </div>

          {/* Stock status */}
          <div className="flex items-center gap-2 text-sm">
            {soldOut ? (
              <span className="font-medium text-destructive">{t.common.outOfStock}</span>
            ) : lowStock ? (
              <span className="font-medium text-gold-700 dark:text-gold-400">
                {t.product.onlyLeft.replace("{n}", String(product.stock))}
              </span>
            ) : (
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {t.product.inStock}
              </span>
            )}
            {product.sku && (
              <span className="text-muted-foreground">· {t.product.sku} {product.sku}</span>
            )}
          </div>

          <p className="leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <BuyPanel product={product} />

          {/* Reassurance */}
          <ul className="mt-2 grid gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-gold-600" />
              {t.product.freeShippingOver} {money(settings.shipping.freeShippingThreshold)}
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-gold-600" />
              {t.product.returns}
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-600" />
              {t.product.secureCheckout}
            </li>
          </ul>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-border pt-12">
        <h2 className="font-serif text-2xl text-foreground sm:text-3xl">
          {t.product.customerReviews}
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-muted-foreground">
            {t.product.noReviews}
          </p>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-border bg-card p-6 shadow-luxe"
              >
                <div className="flex items-center justify-between gap-4">
                  <StarRating value={review.rating} size={14} />
                  <time className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                </div>
                {review.title && (
                  <h3 className="mt-3 font-medium text-foreground">
                    {review.title}
                  </h3>
                )}
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {review.body}
                </p>
                <p className="mt-4 text-xs font-medium uppercase tracking-widest text-gold-600">
                  {review.authorName}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            eyebrow={t.product.curatedFor}
            title={t.product.related}
          />
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
