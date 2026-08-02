import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { getAdminOrder } from "@/lib/admin-queries";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </Link>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: line items + totals */}
        <div className="space-y-6 lg:col-span-2">
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-luxe">
            <div className="flex items-center gap-2 border-b border-border px-6 py-4">
              <Package className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-medium">
                Items ({order.items.length})
              </h2>
            </div>
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-sm font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-border px-6 py-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Shipping</dt>
                <dd>
                  {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
                </dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <dt>Discount</dt>
                  <dd>−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-base font-medium text-foreground">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {order.notes && (
            <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
              <h2 className="mb-2 text-sm font-medium">Order notes</h2>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {order.notes}
              </p>
            </section>
          )}
        </div>

        {/* Right: status control + customer + payment */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="text-sm font-medium">Status</h2>
            <OrderStatusSelect orderId={order.id} current={order.status} />
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="mb-3 text-sm font-medium">Customer</h2>
            <dl className="space-y-1.5 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Name</dt>
                <dd className="text-foreground">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="break-all text-foreground">
                  {order.customerEmail}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="text-foreground">{order.customerPhone}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="mb-3 text-sm font-medium">Shipping</h2>
            <address className="space-y-0.5 text-sm not-italic text-foreground">
              <p>{order.address}</p>
              <p>
                {order.city}
                {order.city && order.country ? ", " : ""}
                {order.country}
              </p>
            </address>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="mb-3 text-sm font-medium">Payment</h2>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="capitalize text-foreground">
                  {order.paymentMethod.replace(/[-_]/g, " ")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="capitalize text-foreground">
                  {order.paymentStatus}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
