import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { getDashboardStats } from "@/lib/admin-queries";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { RevenueChart } from "@/components/admin/revenue-chart";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  processing: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  shipping: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  cancelled: "bg-destructive/10 text-destructive",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize",
        STATUS_STYLES[status] ?? "bg-muted text-muted-foreground"
      )}
    >
      {status}
    </span>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const kpis = [
    {
      label: "Revenue",
      value: formatPrice(stats.revenue),
      icon: DollarSign,
    },
    {
      label: "Orders",
      value: stats.orderCount.toLocaleString(),
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      value: stats.customerCount.toLocaleString(),
      icon: Users,
    },
    {
      label: "Products",
      value: stats.productCount.toLocaleString(),
      icon: Package,
    },
    {
      label: "Avg. order value",
      value: formatPrice(stats.aov),
      icon: TrendingUp,
    },
    {
      label: "Low stock",
      value: stats.lowStockCount.toLocaleString(),
      icon: AlertTriangle,
      alert: stats.lowStockCount > 0,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your store at a glance.
        </p>
      </header>

      {/* KPI cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-luxe"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {kpi.label}
                </span>
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full",
                    kpi.alert
                      ? "bg-destructive/10 text-destructive"
                      : "bg-gold-500/10 text-gold-600"
                  )}
                >
                  <Icon style={{ width: 18, height: 18 }} />
                </span>
              </div>
              <p className="mt-3 font-serif text-2xl font-medium tracking-tight">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Revenue chart */}
      <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-luxe">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-medium">Revenue</h2>
          <span className="text-xs text-muted-foreground">Last 14 days</span>
        </div>
        <RevenueChart data={stats.revenueByDay} />
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Top products */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
          <h2 className="mb-4 font-medium">Top products</h2>
          {stats.topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales yet.</p>
          ) : (
            <ul className="space-y-3">
              {stats.topProducts.map((p, i) => (
                <li
                  key={p.name}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-500/10 text-xs font-medium text-gold-700 dark:text-gold-300">
                      {i + 1}
                    </span>
                    <span className="truncate text-sm">{p.name}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-medium">
                      {formatPrice(p.revenue)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {p.units} sold
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Order status breakdown */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
          <h2 className="mb-4 font-medium">Orders by status</h2>
          {Object.keys(stats.statusCounts).length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="space-y-3">
              {Object.entries(stats.statusCounts).map(([status, count]) => (
                <li
                  key={status}
                  className="flex items-center justify-between gap-3"
                >
                  <StatusBadge status={status} />
                  <span className="text-sm font-medium">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent orders */}
      <section className="mt-8 rounded-2xl border border-border bg-card shadow-luxe">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-medium">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="text-sm font-medium text-gold-700 hover:underline dark:text-gold-300"
          >
            View all
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            No orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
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
                    <td className="px-6 py-3 text-muted-foreground">
                      {o.customerName}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {formatDate(o.createdAt)}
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
      </section>
    </div>
  );
}
