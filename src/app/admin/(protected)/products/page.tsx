import Link from "next/link";
import { Plus, Package } from "lucide-react";
import { getAdminProducts } from "@/lib/admin-queries";
import { formatPrice, cn } from "@/lib/utils";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  draft: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  archived: "bg-muted text-muted-foreground",
};

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="btn-focus inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-ink"
        >
          <Plus className="h-4 w-4" />
          New product
        </Link>
      </header>

      {products.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <Package className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            No products yet.
          </p>
          <Link
            href="/admin/products/new"
            className="mt-4 text-sm font-medium text-gold-700 hover:underline dark:text-gold-300"
          >
            Create your first product
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-luxe">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-6 py-3 font-medium">Product</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Price</th>
                <th className="px-6 py-3 text-right font-medium">Stock</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="flex items-center gap-3"
                    >
                      <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-muted-foreground">
                            <Package className="h-4 w-4" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground hover:text-gold-700 dark:hover:text-gold-300">
                          {p.name}
                        </span>
                        {p.sku && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {p.sku}
                          </span>
                        )}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {p.categoryName}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize",
                        STATUS_STYLES[p.status] ?? "bg-muted text-muted-foreground"
                      )}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right font-medium">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span
                      className={cn(
                        p.stock <= 5 && "font-medium text-destructive"
                      )}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <ProductRowActions id={p.id} status={p.status} />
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
