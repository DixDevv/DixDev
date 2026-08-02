"use client";

import { useState } from "react";
import { Section, SaveBar } from "@/components/admin/settings-form";

const RADII = [
  { label: "Sharp", value: "0.25rem" },
  { label: "Soft", value: "0.6rem" },
  { label: "Rounded", value: "0.9rem" },
  { label: "Pill", value: "1.4rem" },
];

export function AppearanceForm({
  primaryColor,
  accentColor,
  radius,
}: {
  primaryColor: string;
  accentColor: string;
  radius: string;
}) {
  const [primary, setPrimary] = useState(primaryColor);
  const [accent, setAccent] = useState(accentColor);
  const [rad, setRad] = useState(radius);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: { primaryColor: primary, accentColor: accent, radius: rad },
        }),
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
      <Section title="Colors">
        <ColorField label="Primary (ink)" value={primary} onChange={setPrimary} />
        <ColorField label="Accent (gold)" value={accent} onChange={setAccent} />
      </Section>

      <Section title="Corner rounding">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RADII.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRad(r.value)}
              className={`flex flex-col items-center gap-2 border p-4 text-sm transition-colors ${
                rad === r.value
                  ? "border-gold-500 bg-gold-500/10"
                  : "border-border hover:border-gold-400"
              }`}
              style={{ borderRadius: r.value }}
            >
              <span
                className="h-8 w-8 border-2 border-current"
                style={{ borderRadius: r.value }}
              />
              {r.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Live preview */}
      <Section title="Preview">
        <div
          className="flex flex-wrap items-center gap-3 p-6"
          style={{ backgroundColor: primary, borderRadius: rad }}
        >
          <button
            type="button"
            className="px-5 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: accent, borderRadius: rad }}
          >
            Shop now
          </button>
          <span
            className="px-4 py-2 text-sm"
            style={{
              color: accent,
              border: `1px solid ${accent}`,
              borderRadius: rad,
            }}
          >
            Add to cart
          </span>
          <span className="text-sm text-white/70">Live preview</span>
        </div>
      </Section>

      <SaveBar saving={saving} saved={saved} error={error} onSave={handleSave} />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-14 cursor-pointer rounded-lg border border-border bg-background p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex h-11 w-40 rounded-lg border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </div>
  );
}
