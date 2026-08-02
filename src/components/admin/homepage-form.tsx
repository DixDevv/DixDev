"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { Section, BiField, SaveBar } from "@/components/admin/settings-form";
import type { SiteSettings } from "@/lib/settings-defaults";

type Homepage = SiteSettings["homepage"];
type Bilingual = { ar: string; en: string };
type ValueProp = Homepage["valueProps"][number];

const ICONS = ["truck", "shield", "sparkles", "headset", "gem", "gift", "star", "clock"];

export function HomepageForm({ homepage }: { homepage: Homepage }) {
  const [form, setForm] = useState<Homepage>(homepage);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- hero -----------------------------------------------------------------
  function setHeroBi(key: "headline" | "subline" | "ctaLabel", lang: "ar" | "en", v: string) {
    setForm((f) => ({ ...f, hero: { ...f.hero, [key]: { ...f.hero[key], [lang]: v } } }));
  }
  function setHeroImage(url: string) {
    setForm((f) => ({ ...f, hero: { ...f.hero, image: url } }));
  }

  // --- trust badges ---------------------------------------------------------
  function setBadge(i: number, lang: "ar" | "en", v: string) {
    setForm((f) => ({
      ...f,
      trustBadges: f.trustBadges.map((b, idx) => (idx === i ? { ...b, [lang]: v } : b)),
    }));
  }
  function addBadge() {
    setForm((f) => ({ ...f, trustBadges: [...f.trustBadges, { ar: "", en: "" }] }));
  }
  function removeBadge(i: number) {
    setForm((f) => ({ ...f, trustBadges: f.trustBadges.filter((_, idx) => idx !== i) }));
  }

  // --- value props ----------------------------------------------------------
  function setProp(i: number, patch: Partial<ValueProp>) {
    setForm((f) => ({
      ...f,
      valueProps: f.valueProps.map((p, idx) => (idx === i ? { ...p, ...patch } : p)),
    }));
  }
  function setPropBi(i: number, key: "title" | "body", lang: "ar" | "en", v: string) {
    setForm((f) => ({
      ...f,
      valueProps: f.valueProps.map((p, idx) =>
        idx === i ? { ...p, [key]: { ...p[key], [lang]: v } } : p
      ),
    }));
  }
  function addProp() {
    setForm((f) => ({
      ...f,
      valueProps: [
        ...f.valueProps,
        { icon: "sparkles", title: { ar: "", en: "" }, body: { ar: "", en: "" } },
      ],
    }));
  }
  function removeProp(i: number) {
    setForm((f) => ({ ...f, valueProps: f.valueProps.filter((_, idx) => idx !== i) }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homepage: form }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not save.");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <Section title="Hero">
        <ImageUpload
          label="Hero image"
          value={form.hero.image}
          onChange={setHeroImage}
          hint="Large background image at the top of the homepage."
          aspect="wide"
        />
        <BiField
          label="Headline"
          ar={form.hero.headline.ar}
          en={form.hero.headline.en}
          onAr={(v) => setHeroBi("headline", "ar", v)}
          onEn={(v) => setHeroBi("headline", "en", v)}
        />
        <BiField
          label="Subline"
          ar={form.hero.subline.ar}
          en={form.hero.subline.en}
          onAr={(v) => setHeroBi("subline", "ar", v)}
          onEn={(v) => setHeroBi("subline", "en", v)}
          textarea
        />
        <BiField
          label="Button label"
          ar={form.hero.ctaLabel.ar}
          en={form.hero.ctaLabel.en}
          onAr={(v) => setHeroBi("ctaLabel", "ar", v)}
          onEn={(v) => setHeroBi("ctaLabel", "en", v)}
        />
      </Section>

      {/* Trust badges */}
      <Section title="Trust badges">
        <div className="space-y-3">
          {form.trustBadges.map((b: Bilingual, i: number) => (
            <div key={i} className="flex items-end gap-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                <input
                  dir="rtl"
                  value={b.ar}
                  placeholder="العربية"
                  onChange={(e) => setBadge(i, "ar", e.target.value)}
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <input
                  value={b.en}
                  placeholder="English"
                  onChange={(e) => setBadge(i, "en", e.target.value)}
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <button
                type="button"
                onClick={() => removeBadge(i)}
                className="btn-focus grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove badge"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addBadge}
          className="btn-focus inline-flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:border-gold-400 hover:text-foreground"
        >
          <Plus className="h-4 w-4" /> Add badge
        </button>
      </Section>

      {/* Value props */}
      <Section title="Value props">
        <div className="space-y-4">
          {form.valueProps.map((p: ValueProp, i: number) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">Icon</span>
                  <select
                    value={p.icon}
                    onChange={(e) => setProp(i, { icon: e.target.value })}
                    className="h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => removeProp(i)}
                  className="btn-focus grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Remove value prop"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <BiField
                  label="Title"
                  ar={p.title.ar}
                  en={p.title.en}
                  onAr={(v) => setPropBi(i, "title", "ar", v)}
                  onEn={(v) => setPropBi(i, "title", "en", v)}
                />
                <BiField
                  label="Body"
                  ar={p.body.ar}
                  en={p.body.en}
                  onAr={(v) => setPropBi(i, "body", "ar", v)}
                  onEn={(v) => setPropBi(i, "body", "en", v)}
                  textarea
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addProp}
          className="btn-focus inline-flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:border-gold-400 hover:text-foreground"
        >
          <Plus className="h-4 w-4" /> Add value prop
        </button>
      </Section>

      {/* Newsletter */}
      <Section title="Newsletter">
        <BiField
          label="Title"
          ar={form.newsletter.title.ar}
          en={form.newsletter.title.en}
          onAr={(v) =>
            setForm((f) => ({
              ...f,
              newsletter: { ...f.newsletter, title: { ...f.newsletter.title, ar: v } },
            }))
          }
          onEn={(v) =>
            setForm((f) => ({
              ...f,
              newsletter: { ...f.newsletter, title: { ...f.newsletter.title, en: v } },
            }))
          }
        />
        <BiField
          label="Body"
          ar={form.newsletter.body.ar}
          en={form.newsletter.body.en}
          onAr={(v) =>
            setForm((f) => ({
              ...f,
              newsletter: { ...f.newsletter, body: { ...f.newsletter.body, ar: v } },
            }))
          }
          onEn={(v) =>
            setForm((f) => ({
              ...f,
              newsletter: { ...f.newsletter, body: { ...f.newsletter.body, en: v } },
            }))
          }
          textarea
        />
      </Section>

      <SaveBar saving={saving} saved={saved} error={error} onSave={handleSave} />
    </div>
  );
}
