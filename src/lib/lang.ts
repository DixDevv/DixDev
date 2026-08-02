// Server-only language resolution + the client-safe settings slice builder.
// Kept separate from settings.ts so the cookie read (a dynamic API) is only
// pulled in where a request context exists.

import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/settings";
import type { PublicSettings } from "@/components/settings-provider";

/**
 * Resolve the active language: cookie first, then the store's default.
 * Next 15 — cookies() is async.
 */
export async function resolveLang(defaultLang: Lang): Promise<Lang> {
  const store = await cookies();
  const raw = store.get(LANG_COOKIE)?.value;
  return isLang(raw) ? raw : defaultLang;
}

/** Build the client-safe slice of settings for SettingsProvider. */
export function toPublicSettings(s: SiteSettings): PublicSettings {
  return {
    name: s.site.name,
    logoUrl: s.site.logoUrl,
    textLogo: s.site.textLogo,
    currency: s.site.currency,
    locale: s.site.currency === "EGP" ? "ar-EG" : "en-US",
    supportEmail: s.site.supportEmail,
    phone: s.site.phone,
    whatsapp: s.site.whatsapp,
    social: s.site.social,
    freeShippingThreshold: s.shipping.freeShippingThreshold,
    flatRateFallback: s.shipping.flatRateFallback,
    governorates: s.shipping.governorates,
  };
}
