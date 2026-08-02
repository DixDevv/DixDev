"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { money } from "@/lib/config";
import { useSettings } from "@/components/settings-provider";
import type { ProductView } from "@/lib/types";

export function ProductCard({ product }: { product: ProductView }) {
  const { t } = useSettings();
  const image = product.images[0];
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
        )
      : null;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-luxe transition-all duration-500 hover:-translate-y-1 hover:shadow-luxe-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden bg-muted"
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            —
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNew && <Badge variant="gold">{t.common.new}</Badge>}
          {discount && <Badge variant="danger">-{discount}%</Badge>}
          {product.stock <= 0 && (
            <Badge variant="outline">{t.common.outOfStock}</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.categoryName && (
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            {product.categoryName}
          </span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-lg leading-tight text-foreground transition-colors hover:text-gold-600"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2">
          <StarRating value={product.rating} />
          <span className="text-xs text-muted-foreground">
            ({product.reviewCount})
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-foreground">
              {money(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-muted-foreground line-through">
                {money(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>
        <div className="pt-1">
          <AddToCartButton product={product} size="sm" fullWidth />
        </div>
      </div>
    </div>
  );
}
