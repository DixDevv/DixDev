// Server-side translation helper for server components (pages/layouts).
// Mirrors what useSettings() gives client components: the resolved language,
// the translation dictionary, a bilingual picker, and the full settings.

import "server-only";
import { getSettings, type SiteSettings, type Bilingual } from "@/lib/settings";
import { resolveLang } from "@/lib/lang";
import { getDictionary, dirFor, type Lang, type Dictionary } from "@/lib/i18n";
import { setMoneyConfig } from "@/lib/config";

export type ServerT = {
  lang: Lang;
  dir: "rtl" | "ltr";
  t: Dictionary;
  settings: SiteSettings;
  bi: (value: Bilingual) => string;
};

/**
 * Load language + dictionary + settings for a server component. Also configures
 * money() on the server render pass so amounts format in the right currency.
 */
export async function getT(): Promise<ServerT> {
  const settings = await getSettings();
  const lang = await resolveLang(settings.site.defaultLang);
  setMoneyConfig(
    settings.site.currency,
    settings.site.currency === "EGP" ? "ar-EG" : "en-US"
  );
  return {
    lang,
    dir: dirFor(lang),
    t: getDictionary(lang),
    settings,
    bi: (v) => (lang === "ar" ? v.ar : v.en) || v.en || v.ar,
  };
}
