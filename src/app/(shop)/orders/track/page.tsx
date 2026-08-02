"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Search, Loader2, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { OrderStatusTimeline } from "@/components/order-status-timeline";
import { useSettings } from "@/components/settings-provider";
import { money } from "@/lib/config";

type TrackedOrder = {
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  shipping: number;
  discount: number;
  createdAt: string;
  customerName: string;
  address: string;
  city: string;
  country: string;
  items: {
    id: string;
    name: string;
    image: string | null;
    price: number;
    quantity: number;
  }[];
};

function TrackForm() {
  const { t } = useSettings();
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  // Prefill from ?order= when arriving from the confirmation page.
  useEffect(() => {
    const fromUrl = params.get("order");
    if (fromUrl) setOrderNumber(fromUrl);
  }, [params]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, contact }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(
          data.error ??
            (data.errors ? t.track.fillBoth : t.track.lookupFailed)
        );
        return;
      }
      setOrder(data.order);
    } catch {
      setError(t.track.networkError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold-500/40 bg-gold-500/5 text-gold-600">
          <PackageSearch className="h-6 w-6" />
        </span>
        <h1 className="mt-6 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
          {t.track.title}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {t.track.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-luxe"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="orderNumber">{t.track.orderNumber}</Label>
            <Input
              id="orderNumber"
              placeholder="DIX-1001"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="contact">{t.track.contact}</Label>
            <Input
              id="contact"
              placeholder="jane@example.com"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="gold"
          size="lg"
          disabled={loading}
          className="mt-5 w-full"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> {t.track.searching}
            </>
          ) : (
            <>
              <Search className="h-4 w-4" /> {t.track.track}
            </>
          )}
        </Button>
      </form>

      {order && (
        <div className="mt-8 animate-fade-up space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">{t.track.order}</p>
                <p className="font-serif text-2xl text-gold-700 dark:text-gold-300">
                  {order.orderNumber}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                {t.track.placed}{" "}
                {new Date(order.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="mt-6 border-t border-border pt-6">
              <OrderStatusTimeline status={order.status} />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-medium">{t.track.items}</h2>
            <ul className="mt-4 divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-serif text-gold-600">
                        Dix
                      </span>
                    )}
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-medium text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-3">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {money(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-border pt-4 font-serif text-xl">
              <span>{t.track.total}</span>
              <span>{money(order.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="container-lux py-12 lg:py-16">
      <Suspense
        fallback={
          <div className="flex justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
          </div>
        }
      >
        <TrackForm />
      </Suspense>
    </div>
  );
}
