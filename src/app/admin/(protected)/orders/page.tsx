import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getAdminOrders } from "@/lib/admin-queries";
import { ORDER_STATUSES } from "@/lib/types";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/status-badge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active =
    status && (ORDER_STATUSES as readonly string[]).includes(status)
      ? status
      : undefined;
  const orders = await getAdminOrders(active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
          {active ? ` · ${active}` : ""}
        </p>
      </header>

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm transition-colors",
            !active
              ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          All
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm capitalize transition-colors",
              active === s
                ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {s}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            No orders {active ? `with status "${active}"` : "yet"}.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-luxe">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 text-right font-medium">Items</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-medium text-foreground hover:text-gold-700 dark:hover:text-gold-300"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3">
                    <span className="block text-foreground">
                      {o.customerName}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {o.customerEmail}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {formatDate(o.createdAt)}
                  </td>
                  <td className="px-6 py-3 text-right text-muted-foreground">
                    {o.itemCount}
                  </td>
                  <td className="px-6 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-6 py-3 text-right font-medium">
                    {formatPrice(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
