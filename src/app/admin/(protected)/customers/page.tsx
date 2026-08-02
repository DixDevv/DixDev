import { Users } from "lucide-react";
import { getAdminCustomers } from "@/lib/admin-queries";
import { formatPrice, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Customers
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {customers.length} {customers.length === 1 ? "customer" : "customers"}
        </p>
      </header>

      {customers.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <Users className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No customers yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-luxe">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">City</th>
                <th className="px-6 py-3 font-medium">Joined</th>
                <th className="px-6 py-3 text-right font-medium">Orders</th>
                <th className="px-6 py-3 text-right font-medium">Total spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-6 py-3">
                    <span className="block font-medium text-foreground">
                      {c.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {c.email}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {c.city || "—"}
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-6 py-3 text-right text-muted-foreground">
                    {c.orderCount}
                  </td>
                  <td className="px-6 py-3 text-right font-medium">
                    {formatPrice(c.totalSpent)}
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
