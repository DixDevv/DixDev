"use client";

import { ProductCard } from "@/components/product-card";
import { useSettings } from "@/components/settings-provider";
import type { ProductView } from "@/lib/types";

export function ProductGrid({ products }: { products: ProductView[] }) {
  const { t } = useSettings();
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
        {t.common.empty}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
