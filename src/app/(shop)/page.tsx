import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Star,
  Headset,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
import { ProductGrid } from "@/components/product-grid";
import { CategoryCard } from "@/components/category-card";
import { Newsletter } from "@/components/newsletter";
import { ProductCard } from "@/components/product-card";
import type { ProductView } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import {
  getFeaturedProducts,
  getNewProducts,
  getBestSellers,
  getCategories,
} from "@/lib/queries";

// Map the settings value-prop icon keys to Lucide icons.
const ICONS: Record<string, LucideIcon> = {
  truck: Truck,
  shield: ShieldCheck,
  sparkles: Sparkles,
  headset: Headset,
  star: Star,
};

export default async function HomePage() {
  const { t, bi, settings } = await getT();
  const [featured, fresh, best, categories] = await Promise.all([
    getFeaturedProducts(8),
    getNewProducts(4),
    getBestSellers(4),
    getCategories(),
  ]);

  const { hero, valueProps, trustBadges } = settings.homepage;
  const heroTrustIcons = [Truck, ShieldCheck, Star];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(1000px_circle_at_80%_-10%,theme(colors.gold.500/0.18),transparent_55%)]" />
        <div className="container-lux grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-gold-600">
              <Sparkles className="h-3.5 w-3.5" /> {t.common.new}
            </span>
            <h1 className="mt-5 font-serif text-5xl leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
              {bi(hero.headline)}
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              {bi(hero.subline)}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild variant="gold" size="lg">
                <Link href="/products">
                  {bi(hero.ctaLabel)}
                  <ArrowRight className="h-4 w-4 flip-rtl" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/products?sort=newest">{t.common.new}</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              {trustBadges.slice(0, 3).map((badge, i) => {
                const Icon = heroTrustIcons[i] ?? Sparkles;
                return (
                  <span key={i} className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 text-gold-600" /> {bi(badge)}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border bg-muted shadow-luxe-lg">
              <div className="absolute inset-0 [background:radial-gradient(600px_circle_at_50%_20%,theme(colors.gold.400/0.35),transparent_60%)]" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <span className="font-serif text-7xl text-gradient-gold">
                  {bi(settings.site.textLogo).split(" ")[0]}
                </span>
                <p className="max-w-xs text-sm text-muted-foreground">
                  {bi(hero.subline)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-lux py-8">
          <SectionHeading
            eyebrow={t.nav.shop}
            title={t.nav.shop}
            href="/products"
            linkLabel={t.common.viewAll}
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.slice(0, 4).map((c) => (
              <CategoryCard
                key={c.id}
                name={c.name}
                slug={c.slug}
                image={c.image}
                count={c._count.products}
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      <section className="container-lux py-16">
        <SectionHeading
          eyebrow={t.common.bestSeller}
          title={t.common.bestSeller}
          href="/products"
          linkLabel={t.common.viewAll}
        />
        <ProductGrid products={featured} />
      </section>

      {/* New + Best split */}
      <section className="container-lux grid gap-12 py-8 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow={t.common.new}
            title={t.common.new}
            href="/products?sort=newest"
            linkLabel={t.common.viewAll}
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {fresh.map((p) => (
              <ProductGridItem key={p.id} product={p} />
            ))}
          </div>
        </div>
        <div>
          <SectionHeading
            eyebrow={t.common.bestSeller}
            title={t.common.bestSeller}
            href="/products?sort=rating"
            linkLabel={t.common.viewAll}
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {best.map((p) => (
              <ProductGridItem key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="container-lux py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {valueProps.map((v, i) => {
            const Icon = ICONS[v.icon] ?? Sparkles;
            return (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-6 shadow-luxe"
              >
                <Icon className="h-6 w-6 text-gold-600" />
                <h3 className="mt-4 font-serif text-xl text-foreground">
                  {bi(v.title)}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {bi(v.body)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <Newsletter />
    </>
  );
}

function ProductGridItem({ product }: { product: ProductView }) {
  return <ProductCard product={product} />;
}
