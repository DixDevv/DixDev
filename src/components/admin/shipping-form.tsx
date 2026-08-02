"use client";

import { useState } from "react";
import { Loader2, Check, Save } from "lucide-react";
import type { Governorate } from "@/lib/egypt";

export function ShippingForm({
  governorates,
  freeShippingThreshold,
  flatRateFallback,
}: {
  governorates: Governorate[];
  freeShippingThreshold: number;
  flatRateFallback: number;
}) {
  const [rows, setRows] = useState<Governorate[]>(governorates);
  const [threshold, setThreshold] = useState(freeShippingThreshold);
  const [fallback, setFallback] = useState(flatRateFallback);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setPrice(code: string, price: number) {
    setRows((rs) =>
      rs.map((r) => (r.code === code ? { ...r, price } : r))
    );
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping: {
            governorates: rows.map((r) => ({
              ...r,
              price: Math.max(0, Math.round(Number(r.price) || 0)),
            })),
            freeShippingThreshold: Math.max(0, Math.round(Number(threshold) || 0)),
            flatRateFallback: Math.max(0, Math.round(Number(fallback) || 0)),
          },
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
      {/* Thresholds */}
      <div className="grid gap-5 rounded-2xl border border-border bg-card p-6 shadow-luxe sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Free shipping over (EGP)
          </label>
          <input
            type="number"
            min={0}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="flex h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Orders at or above this subtotal ship free. Set 0 to disable.
          </p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Fallback rate (EGP)
          </label>
          <input
            type="number"
            min={0}
            value={fallback}
            onChange={(e) => setFallback(Number(e.target.value))}
            className="flex h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Used when a governorate has no explicit price.
          </p>
        </div>
      </div>

      {/* Governorate table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-luxe">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-6 py-3 font-medium">Governorate</th>
              <th className="px-6 py-3 text-right font-medium">Price (EGP)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((g) => (
              <tr
                key={g.code}
                className="border-b border-border last:border-0 hover:bg-muted/40"
              >
                <td className="px-6 py-2.5">
                  <span className="font-medium text-foreground">{g.nameAr}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {g.nameEn}
                  </span>
                </td>
                <td className="px-6 py-2.5 text-right">
                  <input
                    type="number"
                    min={0}
                    value={g.price}
                    onChange={(e) => setPrice(g.code, Number(e.target.value))}
                    className="h-9 w-28 rounded-lg border border-border bg-background px-3 text-right text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Save bar */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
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
    </div>
  );
}
