import Link from "next/link";
import { Plus, FolderTree } from "lucide-react";
import { getAdminCategories } from "@/lib/admin-queries";
import { CategoryActiveToggle } from "@/components/admin/category-active-toggle";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="btn-focus inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-ink"
        >
          <Plus className="h-4 w-4" />
          New category
        </Link>
      </header>

      {categories.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <FolderTree className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            No categories yet.
          </p>
          <Link
            href="/admin/categories/new"
            className="mt-4 text-sm font-medium text-gold-700 hover:underline dark:text-gold-300"
          >
            Create your first category
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-luxe">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">Slug</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Order</th>
                <th className="px-6 py-3 text-right font-medium">Products</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/50"
                >
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/categories/${c.id}`}
                      className="flex items-center gap-3"
                    >
                      <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {c.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-muted-foreground">
                            <FolderTree className="h-4 w-4" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground hover:text-gold-700 dark:hover:text-gold-300">
                          {c.name}
                        </span>
                        {c.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {c.description}
                          </span>
                        )}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-3 font-mono text-xs text-muted-foreground">
                    {c.slug}
                  </td>
                  <td className="px-6 py-3">
                    <CategoryActiveToggle id={c.id} active={c.active} />
                  </td>
                  <td className="px-6 py-3 text-right text-muted-foreground">
                    {c.order}
                  </td>
                  <td className="px-6 py-3 text-right">{c.productCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
