"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import { money, computeShipping, STORE } from "@/lib/config";
import { useSettings } from "@/components/settings-provider";

export default function CartPage() {
  const { t } = useSettings();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) => s.subtotal());

  const shipping = computeShipping(subtotal);
  const total = subtotal + shipping;
  const remaining = STORE.freeShippingThreshold - subtotal;

  if (items.length === 0) {
    return (
      <div className="container-lux flex flex-col items-center justify-center py-24 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full border border-border bg-card text-muted-foreground">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-6 font-serif text-3xl text-foreground">
          {t.cart.empty}
        </h1>
        <Button asChild variant="gold" size="lg" className="mt-8">
          <Link href="/products">
            {t.cart.continue} <ArrowRight className="h-4 w-4 flip-rtl" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-lux py-12">
      <h1 className="mb-8 font-serif text-4xl text-foreground sm:text-5xl">
        {t.cart.title}
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Line items */}
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const atMax = item.quantity >= (item.stock || 99);
            return (
              <li
                key={item.id}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-luxe"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="font-serif text-lg text-gradient-gold">
                        Dix
                      </span>
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-medium text-foreground transition-colors hover:text-gold-600"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="btn-focus rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {money(item.price)}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button
                        type="button"
                        onClick={() => setQty(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="btn-focus grid h-9 w-9 place-items-center rounded-l-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(item.id, item.quantity + 1)}
                        disabled={atMax}
                        aria-label="Increase quantity"
                        className="btn-focus grid h-9 w-9 place-items-center rounded-r-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-serif text-lg text-foreground">
                      {money(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="font-serif text-2xl text-foreground">
              {t.cart.title}
            </h2>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t.cart.subtotal}</dt>
                <dd className="font-medium text-foreground">
                  {money(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t.cart.shipping}</dt>
                <dd className="font-medium text-foreground">
                  {shipping === 0 ? t.cart.freeShipping : money(shipping)}
                </dd>
              </div>
              {remaining > 0 && (
                <p className="rounded-lg bg-gold-500/10 px-3 py-2 text-xs text-gold-700 dark:text-gold-300">
                  {t.footer.freeOver} {money(remaining)}.
                </p>
              )}
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-base font-medium text-foreground">
                {t.cart.total}
              </span>
              <span className="font-serif text-2xl text-foreground">
                {money(total)}
              </span>
            </div>

            <Button asChild variant="gold" size="lg" className="mt-6 w-full">
              <Link href="/checkout">
                {t.cart.checkout} <ArrowRight className="h-4 w-4 flip-rtl" />
              </Link>
            </Button>

            <Link
              href="/products"
              className="btn-focus mt-3 flex w-full items-center justify-center rounded-full py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {t.cart.continue}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
