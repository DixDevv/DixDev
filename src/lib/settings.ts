// Server-side settings backbone — the single source of truth for everything
// the admin dashboard controls (branding, contact, socials, shipping,
// homepage copy, currency, language).
//
// Reads the key/value `Settings` rows + the active `ThemeConfig` row and
// merges them over safe defaults (src/lib/settings-defaults.ts) into one typed
// `SiteSettings`. Memoized per request via React cache() so a page render only
// hits the database once. This REPLACES the old hardcoded `STORE` constant.

import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import {
  DEFAULT_SETTINGS,
  type SiteSettings,
  type Bilingual,
  type ValueProp,
  type Lang,
} from "@/lib/settings-defaults";

export {
  DEFAULT_SETTINGS,
  type SiteSettings,
  type Bilingual,
  type ValueProp,
  type Lang,
};

/** JSON.parse that never throws — returns the fallback on any error. */
function safeParse<T>(raw: string | undefined, fallback: T): T {
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Load merged site settings. Memoized per request via React cache().
 * Never throws: on any DB error it returns DEFAULT_SETTINGS so pages render.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const [rows, theme] = await Promise.all([
      db.settings.findMany(),
      db.themeConfig.findFirst({ where: { active: true } }),
    ]);

    const map = new Map(rows.map((r) => [r.key, r.value]));
    const d = DEFAULT_SETTINGS;

    // Shallow-merge each stored section over its defaults so a partially
    // populated blob (e.g. after adding a new field) never loses keys.
    const site = { ...d.site, ...safeParse(map.get("site"), {}) };
    const shipping = { ...d.shipping, ...safeParse(map.get("shipping"), {}) };
    const homepage = { ...d.homepage, ...safeParse(map.get("homepage"), {}) };

    return {
      site,
      shipping,
      homepage,
      theme: {
        primaryColor: theme?.primaryColor ?? d.theme.primaryColor,
        accentColor: theme?.accentColor ?? d.theme.accentColor,
        radius: theme?.radius ?? d.theme.radius,
        defaultMode: d.theme.defaultMode,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
});

/** Shipping price to a governorate code, honoring the free-shipping threshold. */
export function shippingFor(
  settings: SiteSettings,
  governorateCode: string,
  subtotal: number
): number {
  if (subtotal <= 0) return 0;
  const { freeShippingThreshold, governorates, flatRateFallback } =
    settings.shipping;
  if (freeShippingThreshold > 0 && subtotal >= freeShippingThreshold) return 0;
  const gov = governorates.find((g) => g.code === governorateCode);
  return gov ? gov.price : flatRateFallback;
}
