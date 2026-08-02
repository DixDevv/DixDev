"use client";

import { useState } from "react";
import { Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/components/settings-provider";

export function Newsletter() {
  const { t } = useSettings();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    // Storefront-only capture; no backend list in current scope.
    setDone(true);
    setEmail("");
    setTimeout(() => setDone(false), 3000);
  }

  return (
    <section className="container-lux py-16">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-ink px-6 py-14 text-center sm:px-12">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(600px_circle_at_50%_-20%,theme(colors.gold.500),transparent_60%)]" />
        <div className="relative mx-auto max-w-xl">
          <span className="text-xs font-medium uppercase tracking-[0.25em] text-gold-400">
            {t.newsletter.eyebrow}
          </span>
          <h2 className="mt-3 font-serif text-3xl text-white sm:text-4xl">
            {t.newsletter.title}
          </h2>
          <p className="mt-3 text-white/70">
            {t.newsletter.subtitle}
          </p>
          <form
            onSubmit={submit}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.newsletter.placeholder}
                className="h-12 w-full rounded-full border border-white/15 bg-white/5 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <Button type="submit" variant="gold" size="lg">
              {done ? (
                <>
                  <Check className="h-4 w-4" /> {t.newsletter.subscribed}
                </>
              ) : (
                t.newsletter.subscribe
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
