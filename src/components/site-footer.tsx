"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook } from "lucide-react";
import { useSettings } from "@/components/settings-provider";
import { money } from "@/lib/config";

export function SiteFooter() {
  const { t, settings, bi } = useSettings();

  const columns = [
    {
      title: t.footer.shop,
      links: [
        { href: "/products", label: t.nav.shop },
        { href: "/products?sort=newest", label: t.common.new },
        { href: "/products?category=watches", label: t.nav.watches },
        { href: "/products?category=bags", label: t.nav.bags },
        { href: "/products?category=jewelry", label: t.nav.jewelry },
      ],
    },
    {
      title: t.footer.help,
      links: [
        { href: "/orders/track", label: t.nav.trackOrder },
        { href: "/cart", label: t.cart.title },
        { href: "/checkout", label: t.checkout.title },
      ],
    },
  ];

  const textLogo = bi(settings.textLogo);
  const [logoFirst, ...logoRest] = textLogo.split(" ");
  const social = settings.social;

  return (
    <footer className="border-t border-border bg-card">
      <div className="container-lux grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            {settings.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt={settings.name}
                width={140}
                height={40}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <span className="flex items-baseline gap-1">
                <span className="font-serif text-2xl font-semibold text-foreground">
                  {logoFirst}
                </span>
                {logoRest.length > 0 && (
                  <span className="text-gradient-gold font-serif text-2xl font-semibold">
                    {logoRest.join(" ")}
                  </span>
                )}
              </span>
            )}
          </Link>
          <p className="mt-4 text-sm text-muted-foreground">
            {t.footer.contact}:{" "}
            <a
              href={`mailto:${settings.supportEmail}`}
              className="text-foreground underline-offset-4 hover:underline"
            >
              {settings.supportEmail}
            </a>
          </p>
          {settings.phone && (
            <p className="mt-1 text-sm text-muted-foreground" dir="ltr">
              {settings.phone}
            </p>
          )}

          {/* Social links */}
          <div className="mt-5 flex items-center gap-3">
            {social.instagram && (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="btn-focus inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {social.facebook && (
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="btn-focus inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                <Facebook className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-foreground">
              {col.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-gold-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container-lux flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.name}. {t.footer.rights}
          </p>
          {settings.freeShippingThreshold > 0 && (
            <p>
              {t.checkout.cod}. {t.footer.freeOver}{" "}
              {money(settings.freeShippingThreshold)}.
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
