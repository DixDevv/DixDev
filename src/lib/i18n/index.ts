// i18n entry point — dictionary lookup + cookie helpers shared by server and
// client. The active language is stored in the `dix_lang` cookie (ar | en);
// there is no routing change, so URLs stay clean.

import { en, type Dictionary } from "./en";
import { ar } from "./ar";

export type Lang = "ar" | "en";

export const LANG_COOKIE = "dix_lang";
export const DEFAULT_LANG: Lang = "ar";

const DICTS: Record<Lang, Dictionary> = { en, ar };

export function isLang(v: unknown): v is Lang {
  return v === "ar" || v === "en";
}

export function getDictionary(lang: Lang): Dictionary {
  return DICTS[lang] ?? DICTS[DEFAULT_LANG];
}

export function dirFor(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

export type { Dictionary };
