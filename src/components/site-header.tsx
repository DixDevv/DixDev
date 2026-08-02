"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { CartIndicator } from "@/components/cart-indicator";
import { SearchBox } from "@/components/search-box";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useSettings } from "@/components/settings-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const { t, settings, bi, lang } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Nav is built from the translation dictionary so labels localize with lang.
  const nav = [
    { href: "/products", label: t.nav.shop },
    { href: "/products?sort=newest", label: t.common.new },
    { href: "/products?category=watches", label: t.nav.watches },
    { href: "/products?category=bags", label: t.nav.bags },
    { href: "/products?category=jewelry", label: t.nav.jewelry },
  ];

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const textLogo = bi(settings.textLogo);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled ? "glass-nav border-b border-border/60" : "bg-transparent"
      )}
    >
      <div className="container-lux flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={t.common.search}
            onClick={() => setMenuOpen((v) => !v)}
            className="btn-focus inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/" className="flex items-center gap-2">
            {settings.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt={settings.name}
                width={140}
                height={40}
                className="h-9 w-auto object-contain"
                priority
              />
            ) : (
              <span className="flex items-baseline gap-1">
                <span className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                  {textLogo.split(" ")[0] || textLogo}
                </span>
                {textLogo.split(" ").slice(1).join(" ") && (
                  <span className="text-gradient-gold font-serif text-2xl font-semibold tracking-tight">
                    {textLogo.split(" ").slice(1).join(" ")}
                  </span>
                )}
              </span>
            )}
          </Link>
        </div>

        <nav className="hidden items-center gap-8 lg:flex">
          {nav.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-gold-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <SearchBox />
          <Link
            href="/orders/track"
            className="btn-focus hidden rounded-full px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-gold-600 sm:inline-flex"
          >
            {t.nav.trackOrder}
          </Link>
          <LanguageSwitcher />
          <ThemeToggle />
          <CartIndicator />
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-b border-border/60 bg-card transition-all duration-300 lg:hidden",
          menuOpen ? "max-h-96" : "max-h-0"
        )}
      >
        <nav className="container-lux flex flex-col gap-1 py-4">
          {nav.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/orders/track"
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {t.nav.trackOrder}
          </Link>
        </nav>
      </div>
    </header>
  );
}
