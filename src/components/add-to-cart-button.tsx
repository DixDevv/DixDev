"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import { useSettings } from "@/components/settings-provider";
import type { ProductView } from "@/lib/types";

export function AddToCartButton({
  product,
  quantity = 1,
  variant = "gold",
  size = "md",
  fullWidth = false,
}: {
  product: Pick<ProductView, "id" | "slug" | "name" | "price" | "images" | "stock">;
  quantity?: number;
  variant?: "primary" | "gold" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}) {
  const { t } = useSettings();
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;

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
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <Button
      variant={variant}
      size={size}
      disabled={soldOut}
      onClick={handleAdd}
      className={fullWidth ? "w-full" : undefined}
    >
      {soldOut ? (
        t.common.outOfStock
      ) : added ? (
        <>
          <Check className="h-4 w-4" /> {t.cart.title}
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" /> {t.common.addToCart}
        </>
      )}
    </Button>
  );
}
