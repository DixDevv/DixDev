"use client";

import { useState } from "react";
import { Minus, Plus, Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import { useSettings } from "@/components/settings-provider";
import type { ProductView } from "@/lib/types";

export function BuyPanel({
  product,
}: {
  product: Pick<
    ProductView,
    "id" | "slug" | "name" | "price" | "images" | "stock"
  >;
}) {
  const { t } = useSettings();
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const max = product.stock > 0 ? product.stock : 1;

  function step(delta: number) {
    setQty((q) => Math.min(max, Math.max(1, q + delta)));
  }

  function handleAdd() {
    if (soldOut) return;
    add(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? null,
        stock: product.stock,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="inline-flex items-center rounded-full border border-border bg-card">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={soldOut || qty <= 1}
          aria-label={t.product.quantity}
          className="btn-focus grid h-11 w-11 place-items-center rounded-l-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center text-sm font-medium tabular-nums">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={soldOut || qty >= max}
          aria-label={t.product.quantity}
          className="btn-focus grid h-11 w-11 place-items-center rounded-r-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <Button
        variant="gold"
        size="lg"
        disabled={soldOut}
        onClick={handleAdd}
        className="flex-1"
      >
        {soldOut ? (
          t.product.soldOut
        ) : added ? (
          <>
            <Check className="h-4 w-4" /> {t.product.added}
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" /> {t.common.addToCart}
          </>
        )}
      </Button>
    </div>
  );
}
