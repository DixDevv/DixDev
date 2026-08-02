"use client";

// Compact AR/EN toggle. Writes the dix_lang cookie via SettingsProvider and
// reloads so the server re-renders with the new direction + localized copy.

import { Globe } from "lucide-react";
import { useSettings } from "@/components/settings-provider";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useSettings();
  const next = lang === "ar" ? "en" : "ar";
  const label = lang === "ar" ? "EN" : "ع";

  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      title={lang === "ar" ? "English" : "العربية"}
      className={cn(
        "btn-focus inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-gold-600",
        className
      )}
    >
      <Globe className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
