"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";

export function CartIndicator() {
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const count = mounted
    ? items.reduce((n, i) => n + i.quantity, 0)
    : 0;

  return (
    <Link
      href="/cart"
      aria-label="Cart"
      className="btn-focus relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[0.65rem] font-semibold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}
