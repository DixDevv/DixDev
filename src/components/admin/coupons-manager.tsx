"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, Ticket } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minSubtotal: number;
  active: boolean;
  usageLimit: number | null;
  usageCount: number;
  expiresAt: string | null;
};

const egp = (n: number) => formatPrice(n, { currency: "EGP", locale: "ar-EG" });

export function CouponsManager({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);

  // create form
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("");
  const [minSubtotal, setMinSubtotal] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          type,
          value: Number(value),
          minSubtotal: minSubtotal ? Number(minSubtotal) : 0,
          usageLimit: usageLimit ? Number(usageLimit) : null,
          expiresAt: expiresAt || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not create coupon.");
        return;
      }
      setCoupons((cs) => [data.coupon, ...cs]);
      setCode("");
      setValue("");
      setMinSubtotal("");
      setUsageLimit("");
      setExpiresAt("");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function toggle(c: Coupon) {
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !c.active }),
      });
      if (res.ok) {
        setCoupons((cs) =>
          cs.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(c: Coupon) {
    if (!confirm(`Delete coupon ${c.code}?`)) return;
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: "DELETE",
      });
      if (res.ok) setCoupons((cs) => cs.filter((x) => x.id !== c.id));
    } finally {
      setBusyId(null);
    }
  }

  const inputCls =
    "flex h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-8">
      {/* Create */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
        <h2 className="mb-5 font-serif text-xl">New coupon</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="WELCOME10"
              className={`${inputCls} font-mono uppercase`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "percent" | "fixed")}
              className={inputCls}
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (EGP)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Value {type === "percent" ? "(%)" : "(EGP)"}
            </label>
            <input
              type="number"
              min={0}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Min. subtotal (EGP)
            </label>
            <input
              type="number"
              min={0}
              value={minSubtotal}
              onChange={(e) => setMinSubtotal(e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Usage limit
            </label>
            <input
              type="number"
              min={0}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              placeholder="Unlimited"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Expires at
            </label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={create}
            disabled={creating || !code || !value}
            className="btn-focus inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-ink"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Create coupon
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </div>

      {/* List */}
      {coupons.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <Ticket className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No coupons yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-luxe">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-6 py-3 font-medium">Code</th>
                <th className="px-6 py-3 font-medium">Discount</th>
                <th className="px-6 py-3 font-medium">Min.</th>
                <th className="px-6 py-3 font-medium">Usage</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border last:border-0 hover:bg-muted/40"
                >
                  <td className="px-6 py-3 font-mono font-medium">{c.code}</td>
                  <td className="px-6 py-3">
                    {c.type === "percent"
                      ? `${c.value}%`
                      : egp(c.value)}
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {c.minSubtotal > 0 ? egp(c.minSubtotal) : "—"}
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {c.usageCount}
                    {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                  </td>
                  <td className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => toggle(c)}
                      disabled={busyId === c.id}
                      className={`btn-focus inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors disabled:opacity-60 ${
                        c.active
                          ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground hover:bg-muted/70"
                      }`}
                    >
                      {busyId === c.id && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {c.active ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      disabled={busyId === c.id}
                      title="Delete"
                      className="btn-focus grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
