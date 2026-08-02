"use client";

// Client-side context that publishes the active language, translation
// dictionary, and currency to every client component. The server passes the
// resolved language + a client-safe slice of SiteSettings down through the
// root layout; this provider makes them available via hooks and configures
// money() formatting for the client bundle.

import * as React from "react";
import { setMoneyConfig } from "@/lib/config";
import { getDictionary, dirFor, type Lang, type Dictionary } from "@/lib/i18n";
import type { Governorate } from "@/lib/egypt";

/** The client-safe subset of settings the storefront UI needs. */
export type PublicSettings = {
  name: string;
  logoUrl: string;
  textLogo: { ar: string; en: string };
  currency: string;
  locale: string;
  supportEmail: string;
  phone: string;
  whatsapp: string;
  social: { instagram: string; facebook: string; tiktok: string; x: string };
  freeShippingThreshold: number;
  flatRateFallback: number;
  governorates: Governorate[];
};

type Ctx = {
  lang: Lang;
  dir: "rtl" | "ltr";
  t: Dictionary;
  settings: PublicSettings;
  /** Pick the right side of a bilingual value for the active language. */
  bi: (value: { ar: string; en: string }) => string;
  setLang: (lang: Lang) => void;
};

const SettingsContext = React.createContext<Ctx | null>(null);

export function SettingsProvider({
  lang,
  settings,
  children,
}: {
  lang: Lang;
  settings: PublicSettings;
  children: React.ReactNode;
}) {
  // Configure money() for this bundle as early as possible.
  setMoneyConfig(settings.currency, settings.locale);

  const setLang = React.useCallback((next: Lang) => {
    // 1 year, root path. Reload so server components re-render with the new
    // language (dir/RTL + translated marketing copy come from the server).
    document.cookie = `dix_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }, []);

  const value = React.useMemo<Ctx>(() => {
    const t = getDictionary(lang);
    return {
      lang,
      dir: dirFor(lang),
      t,
      settings,
      bi: (v) => (lang === "ar" ? v.ar : v.en) || v.en || v.ar,
      setLang,
    };
  }, [lang, settings, setLang]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): Ctx {
  const ctx = React.useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return ctx;
}

/** Convenience: just the translation dictionary. */
export function useT(): Dictionary {
  return useSettings().t;
}
