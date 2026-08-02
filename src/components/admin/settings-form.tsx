"use client";

import { useState } from "react";
import { Loader2, Check, Save } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import type { SiteSettings } from "@/lib/settings-defaults";

type Site = SiteSettings["site"];

export function SettingsForm({ site }: { site: Site }) {
  const [form, setForm] = useState<Site>(site);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof Site>(key: K, value: Site[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }
  function setBi(key: "title" | "description" | "textLogo" | "address", lang: "ar" | "en", value: string) {
    setForm((f) => ({ ...f, [key]: { ...f[key], [lang]: value } }));
  }
  function setSocial(key: keyof Site["social"], value: string) {
    setForm((f) => ({ ...f, social: { ...f.social, [key]: value } }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: form }),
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
      {/* Branding */}
      <Section title="Branding">
        <ImageUpload
          label="Logo"
          value={form.logoUrl}
          onChange={(url) => set("logoUrl", url)}
          hint="Shown in the header. PNG/SVG with transparent background works best."
          aspect="wide"
        />
        <ImageUpload
          label="Favicon"
          value={form.faviconUrl}
          onChange={(url) => set("faviconUrl", url)}
          hint="Small icon shown in the browser tab (32×32 PNG or ICO)."
        />
        <Field label="Store name">
          <Input value={form.name} onChange={(v) => set("name", v)} />
        </Field>
        <BiField
          label="Text logo (when no image)"
          ar={form.textLogo.ar}
          en={form.textLogo.en}
          onAr={(v) => setBi("textLogo", "ar", v)}
          onEn={(v) => setBi("textLogo", "en", v)}
        />
        <BiField
          label="Site title (browser tab / SEO)"
          ar={form.title.ar}
          en={form.title.en}
          onAr={(v) => setBi("title", "ar", v)}
          onEn={(v) => setBi("title", "en", v)}
        />
        <BiField
          label="Site description (SEO)"
          ar={form.description.ar}
          en={form.description.en}
          onAr={(v) => setBi("description", "ar", v)}
          onEn={(v) => setBi("description", "en", v)}
          textarea
        />
      </Section>

      {/* Contact */}
      <Section title="Contact">
        <Field label="Support email">
          <Input type="email" value={form.supportEmail} onChange={(v) => set("supportEmail", v)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone">
            <Input value={form.phone} onChange={(v) => set("phone", v)} />
          </Field>
          <Field label="WhatsApp">
            <Input value={form.whatsapp} onChange={(v) => set("whatsapp", v)} />
          </Field>
        </div>
        <BiField
          label="Address"
          ar={form.address.ar}
          en={form.address.en}
          onAr={(v) => setBi("address", "ar", v)}
          onEn={(v) => setBi("address", "en", v)}
        />
      </Section>

      {/* Social */}
      <Section title="Social links">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Instagram">
            <Input value={form.social.instagram} onChange={(v) => setSocial("instagram", v)} />
          </Field>
          <Field label="Facebook">
            <Input value={form.social.facebook} onChange={(v) => setSocial("facebook", v)} />
          </Field>
          <Field label="TikTok">
            <Input value={form.social.tiktok} onChange={(v) => setSocial("tiktok", v)} />
          </Field>
          <Field label="X (Twitter)">
            <Input value={form.social.x} onChange={(v) => setSocial("x", v)} />
          </Field>
        </div>
      </Section>

      <SaveBar saving={saving} saved={saved} error={error} onSave={handleSave} />
    </div>
  );
}

// --- Small shared building blocks (also reused by other admin forms) --------

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
      <h2 className="mb-5 font-serif text-xl">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

export function Input({
  value,
  onChange,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

export function BiField({
  label,
  ar,
  en,
  onAr,
  onEn,
  textarea = false,
}: {
  label: string;
  ar: string;
  en: string;
  onAr: (v: string) => void;
  onEn: (v: string) => void;
  textarea?: boolean;
}) {
  const cls =
    "flex w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <span className="mb-1 block text-xs text-muted-foreground">العربية</span>
          {textarea ? (
            <textarea dir="rtl" rows={2} value={ar} onChange={(e) => onAr(e.target.value)} className={cls} />
          ) : (
            <input dir="rtl" value={ar} onChange={(e) => onAr(e.target.value)} className={`h-11 ${cls}`} />
          )}
        </div>
        <div>
          <span className="mb-1 block text-xs text-muted-foreground">English</span>
          {textarea ? (
            <textarea rows={2} value={en} onChange={(e) => onEn(e.target.value)} className={cls} />
          ) : (
            <input value={en} onChange={(e) => onEn(e.target.value)} className={`h-11 ${cls}`} />
          )}
        </div>
      </div>
    </div>
  );
}

export function SaveBar({
  saving,
  saved,
  error,
  onSave,
}: {
  saving: boolean;
  saved: boolean;
  error: string | null;
  onSave: () => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="btn-focus inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-ink"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Saving…
          </>
        ) : saved ? (
          <>
            <Check className="h-4 w-4" /> Saved
          </>
        ) : (
          <>
            <Save className="h-4 w-4" /> Save changes
          </>
        )}
      </button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
