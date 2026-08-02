"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/components/settings-provider";
import { cn } from "@/lib/utils";

type Category = { name: string; slug: string };

export function ProductFilters({ categories }: { categories: Category[] }) {
  const { t } = useSettings();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const SORTS = [
    { value: "newest", label: t.filters.newest },
    { value: "price-asc", label: t.filters.priceAsc },
    { value: "price-desc", label: t.filters.priceDesc },
    { value: "rating", label: t.filters.rating },
  ] as const;

  const activeCategory = params.get("category") ?? "";
  const activeSort = params.get("sort") ?? "newest";
  const [q, setQ] = useState(params.get("q") ?? "");

  // Keep the local search box in sync when the URL changes elsewhere.
  useEffect(() => {
    setQ(params.get("q") ?? "");
  }, [params]);

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null || value === "") sp.delete(key);
      else sp.set(key, value);
    }
    router.push(`${pathname}?${sp.toString()}`);
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    update({ q: q.trim() || null });
  }

  const hasFilters = activeCategory || params.get("q") || activeSort !== "newest";

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submitSearch} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.common.searchPlaceholder}
          className="pl-11"
          aria-label={t.common.search}
        />
      </form>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {t.filters.category}
        </p>
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={!activeCategory}
            onClick={() => update({ category: null })}
          >
            {t.filters.all}
          </FilterChip>
          {categories.map((c) => (
            <FilterChip
              key={c.slug}
              active={activeCategory === c.slug}
              onClick={() => update({ category: c.slug })}
            >
              {c.name}
            </FilterChip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {t.filters.sort}
        </p>
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <FilterChip
              key={s.value}
              active={activeSort === s.value}
              onClick={() => update({ sort: s.value })}
            >
              {s.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => router.push(pathname)}
          className="btn-focus inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" /> {t.filters.clear}
        </button>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "btn-focus rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200",
        active
          ? "border-gold-500 bg-gold-500/10 text-gold-700 dark:text-gold-300"
          : "border-border bg-card text-muted-foreground hover:border-gold-500/40 hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
