import { ProductGrid } from "@/components/product-grid";
import { ProductFilters } from "@/components/product-filters";
import { getProducts, getCategories, type ProductFilters as Filters } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const VALID_SORTS = ["newest", "price-asc", "price-desc", "rating"] as const;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const { t } = await getT();

  const sortParam = first(sp.sort);
  const filters: Filters = {
    category: first(sp.category),
    q: first(sp.q),
    sort: VALID_SORTS.includes(sortParam as (typeof VALID_SORTS)[number])
      ? (sortParam as Filters["sort"])
      : undefined,
  };

  const [products, categories] = await Promise.all([
    getProducts(filters),
    getCategories(),
  ]);

  const title = filters.q
    ? `${t.common.search}: “${filters.q}”`
    : filters.category
      ? categories.find((c) => c.slug === filters.category)?.name ?? t.nav.shop
      : t.nav.shop;

  return (
    <div className="container-lux py-12">
      <header className="mb-8">
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-gold-600">
          {t.nav.shop}
        </span>
        <h1 className="mt-2 font-serif text-4xl text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {products.length}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          />
        </aside>
        <div>
          <ProductGrid products={products} />
        </div>
      </div>
    </div>
  );
}
