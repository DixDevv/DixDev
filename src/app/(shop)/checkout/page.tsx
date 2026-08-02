"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, ArrowRight, Truck, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { useCart } from "@/lib/cart-store";
import { useSettings } from "@/components/settings-provider";
import { money } from "@/lib/config";

type FormState = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  governorate: string;
  city: string;
  notes: string;
};

const EMPTY_FORM: FormState = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  address: "",
  governorate: "",
  city: "",
  notes: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { t, bi, settings } = useSettings();
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const clear = useCart((s) => s.clear);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Shipping is driven by the selected governorate; free above the threshold.
  const selectedGov = settings.governorates.find(
    (g) => g.code === form.governorate
  );
  const threshold = settings.freeShippingThreshold;
  const baseShipping = selectedGov ? selectedGov.price : settings.flatRateFallback;
  const shipping =
    threshold > 0 && subtotal >= threshold ? 0 : baseShipping;
  const total = subtotal + shipping;

  const TEXT_FIELDS: {
    name: keyof FormState;
    label: string;
    type?: string;
    placeholder: string;
    autoComplete?: string;
    full?: boolean;
  }[] = [
    {
      name: "customerName",
      label: t.checkout.name,
      placeholder: "",
      autoComplete: "name",
      full: true,
    },
    {
      name: "customerEmail",
      label: t.checkout.email,
      type: "email",
      placeholder: "",
      autoComplete: "email",
    },
    {
      name: "customerPhone",
      label: t.checkout.phone,
      type: "tel",
      placeholder: "",
      autoComplete: "tel",
    },
    {
      name: "address",
      label: t.checkout.address,
      placeholder: "",
      autoComplete: "street-address",
      full: true,
    },
  ];

  function update(name: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    setErrors({});
    setFormError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          setFormError(t.checkout.fixErrors);
        } else {
          setFormError(data.error ?? t.checkout.genericError);
        }
        setSubmitting(false);
        return;
      }

      clear();
      router.push(`/orders/confirmation?order=${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setFormError(t.checkout.networkError);
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-lux flex flex-col items-center justify-center py-24 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full border border-border bg-card text-muted-foreground">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-6 font-serif text-3xl text-foreground">
          {t.checkout.emptyTitle}
        </h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          {t.checkout.emptyBody}
        </p>
        <Button asChild variant="gold" size="lg" className="mt-8">
          <Link href="/products">
            {t.checkout.browse} <ArrowRight className="h-4 w-4 flip-rtl" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-lux py-12">
      <h1 className="mb-8 font-serif text-4xl text-foreground sm:text-5xl">
        {t.checkout.title}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid gap-10 lg:grid-cols-[1fr_380px]"
      >
        {/* Details */}
        <div className="flex flex-col gap-8">
          {formError && (
            <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {formError}
            </p>
          )}

          <fieldset className="flex flex-col gap-5" disabled={submitting}>
            <legend className="mb-1 font-serif text-2xl text-foreground">
              {t.checkout.shippingInfo}
            </legend>

            <div className="grid gap-5 sm:grid-cols-2">
              {TEXT_FIELDS.map((field) => (
                <div
                  key={field.name}
                  className={field.full ? "sm:col-span-2" : undefined}
                >
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type={field.type ?? "text"}
                    placeholder={field.placeholder}
                    autoComplete={field.autoComplete}
                    value={form[field.name]}
                    onChange={(e) => update(field.name, e.target.value)}
                    aria-invalid={errors[field.name] ? true : undefined}
                    className={`mt-1.5 ${
                      errors[field.name]
                        ? "border-destructive focus-visible:ring-destructive/40"
                        : ""
                    }`}
                  />
                  {errors[field.name] && (
                    <p className="mt-1.5 text-xs text-destructive">
                      {errors[field.name]}
                    </p>
                  )}
                </div>
              ))}

              {/* Governorate — drives shipping price */}
              <div>
                <Label htmlFor="governorate">{t.checkout.governorate}</Label>
                <select
                  id="governorate"
                  name="governorate"
                  value={form.governorate}
                  onChange={(e) => update("governorate", e.target.value)}
                  aria-invalid={errors.governorate ? true : undefined}
                  className={`mt-1.5 flex h-11 w-full rounded-[--radius] border bg-card px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                    errors.governorate
                      ? "border-destructive focus-visible:ring-destructive/40"
                      : "border-border"
                  }`}
                >
                  <option value="">{t.checkout.selectGovernorate}</option>
                  {settings.governorates.map((g) => (
                    <option key={g.code} value={g.code}>
                      {bi({ ar: g.nameAr, en: g.nameEn })}
                    </option>
                  ))}
                </select>
                {errors.governorate && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.governorate}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="city">{t.checkout.city}</Label>
                <Input
                  id="city"
                  name="city"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="notes">{t.checkout.notes}</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
          </fieldset>

          {/* Payment method */}
          <div>
            <h2 className="mb-3 font-serif text-2xl text-foreground">
              {t.checkout.payment}
            </h2>
            <div className="flex items-start gap-3 rounded-2xl border border-gold-500/40 bg-gold-500/5 p-4">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-700 dark:text-gold-300">
                <Truck className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-foreground">{t.checkout.cod}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t.checkout.codNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="font-serif text-2xl text-foreground">
              {t.checkout.yourOrder}
            </h2>

            <ul className="mt-6 flex flex-col gap-4">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-serif text-sm text-gradient-gold">
                          Dix
                        </span>
                      </div>
                    )}
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white dark:bg-white dark:text-ink">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {money(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {money(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-3 border-t border-border pt-6 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t.cart.subtotal}</dt>
                <dd className="font-medium text-foreground">
                  {money(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t.cart.shipping}</dt>
                <dd className="font-medium text-foreground">
                  {!selectedGov
                    ? t.checkout.shippingPending
                    : shipping === 0
                    ? t.cart.freeShipping
                    : money(shipping)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-base font-medium text-foreground">
                {t.cart.total}
              </span>
              <span className="font-serif text-2xl text-foreground">
                {money(total)}
              </span>
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={submitting}
              className="mt-6 w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> {t.checkout.placing}
                </>
              ) : (
                <>
                  {t.checkout.placeOrder} <ArrowRight className="h-4 w-4 flip-rtl" />
                </>
              )}
            </Button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
              {t.product.secureCheckout} · {t.footer.freeOver}{" "}
              {money(settings.freeShippingThreshold)}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
