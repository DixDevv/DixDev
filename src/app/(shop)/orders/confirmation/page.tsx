import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ArrowRight,
  Truck,
  MapPin,
  Package,
} from "lucide-react";
import { getOrderByNumber } from "@/lib/queries";
import { money } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { OrderStatusTimeline } from "@/components/order-status-timeline";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ order?: string }>;

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { order: orderNumber } = await searchParams;
  if (!orderNumber) notFound();

  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="container-lux py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        {/* Success banner */}
        <div className="animate-fade-up text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-6 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            Thank you for your order
          </h1>
          <p className="mt-3 text-muted-foreground">
            We&apos;ve received your order and will begin preparing it right
            away. A confirmation has been sent to{" "}
            <span className="text-foreground">{order.customerEmail}</span>.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/5 px-4 py-1.5 text-sm">
            <span className="text-muted-foreground">Order number</span>
            <span className="font-medium text-gold-700 dark:text-gold-300">
              {order.orderNumber}
            </span>
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-5">
          {/* Items + totals */}
          <div className="lg:col-span-3 space-y-6">
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 font-medium">
                <Package className="h-4 w-4 text-gold-600" />
                Order summary
              </h2>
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
              <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{money(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>
                    {order.shipping === 0 ? "Free" : money(order.shipping)}
                  </dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <dt>Discount</dt>
                    <dd>-{money(order.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-3 font-serif text-xl">
                  <dt>Total</dt>
                  <dd>{money(order.total)}</dd>
                </div>
              </dl>
            </section>

            {/* Shipping + payment */}
            <section className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-6">
                <h3 className="flex items-center gap-2 text-sm font-medium">
                  <MapPin className="h-4 w-4 text-gold-600" />
                  Shipping to
                </h3>
                <div className="mt-3 space-y-0.5 text-sm text-muted-foreground">
                  <p className="text-foreground">{order.customerName}</p>
                  <p>{order.address}</p>
                  <p>
                    {order.city}, {order.country}
                  </p>
                  <p>{order.customerPhone}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6">
                <h3 className="flex items-center gap-2 text-sm font-medium">
                  <Truck className="h-4 w-4 text-gold-600" />
                  Payment
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Cash on delivery
                </p>
                <p className="mt-1 text-sm">
                  Please have{" "}
                  <span className="font-medium text-gold-700 dark:text-gold-300">
                    {money(order.total)}
                  </span>{" "}
                  ready when your order arrives.
                </p>
              </div>
            </section>
          </div>

          {/* Status + actions */}
          <aside className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-medium">Order status</h2>
              <div className="mt-5">
                <OrderStatusTimeline status={order.status} />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button asChild variant="gold" size="lg">
                <Link
                  href={`/orders/track?order=${encodeURIComponent(
                    order.orderNumber
                  )}`}
                >
                  Track your order
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/products">Continue shopping</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
