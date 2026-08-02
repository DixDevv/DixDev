// Client-safe commerce helpers. These are used by both server and client
// components, so this file must NOT import anything server-only.
//
// The admin `Settings` screen is the source of truth (see src/lib/settings.ts,
// server-only). For client components, the active currency/locale is published
// at runtime by SettingsProvider via `setMoneyConfig()`, with Egyptian-pound
// defaults so formatting is correct even before hydration.

export const STORE = {
  name: "Dix Store",
  currency: "EGP",
  locale: "ar-EG",
  supportEmail: "care@dixstore.online",
  freeShippingThreshold: 5000,
  flatRateFallback: 80,
} as const;

let currentCurrency: string = STORE.currency;
let currentLocale: string = STORE.locale;

/**
 * Publish the active currency/locale (called once by SettingsProvider on the
 * client, and directly on the server where settings are already loaded).
 */
export function setMoneyConfig(currency: string, locale: string): void {
  if (currency) currentCurrency = currency;
  if (locale) currentLocale = locale;
}

/**
 * Format an amount as Egyptian pounds (or whatever currency is configured).
 * Uses ar-EG so the currency renders as "ج.م". No fractional pounds — prices
 * in this catalogue are whole numbers.
 */
export function money(amount: number): string {
  try {
    return new Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: currentCurrency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Fallback if an unusual currency code isn't supported by the runtime.
    return `${Math.round(amount).toLocaleString("en-US")} ${currentCurrency}`;
  }
}

/**
 * Simple threshold-based shipping for client-side estimates. The authoritative
 * per-governorate calculation lives in `shippingFor()` (src/lib/settings.ts).
 */
export function computeShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= STORE.freeShippingThreshold ? 0 : STORE.flatRateFallback;
}
