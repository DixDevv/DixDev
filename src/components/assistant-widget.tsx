"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Sparkles, Loader2 } from "lucide-react";
import { useSettings } from "@/components/settings-provider";
import { money } from "@/lib/config";
import type { ProductView } from "@/lib/types";

type Msg = {
  role: "user" | "bot";
  text: string;
  products?: ProductView[];
};

export function AssistantWidget() {
  const { t, lang, dir } = useSettings();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Seed the greeting the first time the panel opens.
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "bot", text: t.assistant.greeting }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, busy]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, lang }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text: data.reply ?? "…",
          products: data.products ?? [],
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text:
            lang === "ar"
              ? "حصلت مشكلة، جرّب تاني."
              : "Something went wrong, please try again.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.assistant.open}
        className="btn-focus fixed bottom-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-ink text-white shadow-luxe-lg transition-transform hover:scale-105 dark:bg-white dark:text-ink"
        style={dir === "rtl" ? { left: "1.25rem" } : { right: "1.25rem" }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Panel */}
      {open && (
        <div
          dir={dir}
          className="fixed bottom-24 z-50 flex h-[30rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-luxe-lg"
          style={dir === "rtl" ? { left: "1.25rem" } : { right: "1.25rem" }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border bg-ink px-4 py-3 text-white dark:bg-black">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-500/20 text-gold-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {t.assistant.title}
              </p>
              <p className="truncate text-xs text-white/60">
                {t.assistant.subtitle}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-3 py-4"
          >
            {messages.map((m, i) => (
              <div key={i}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                    m.role === "user"
                      ? "ms-auto bg-ink text-white dark:bg-white dark:text-ink"
                      : "me-auto bg-muted text-foreground"
                  }`}
                >
                  {m.text}
                </div>
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-border bg-background p-2 transition-colors hover:border-gold-400"
                      >
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {p.images[0] && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.images[0]}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {p.name}
                          </span>
                          <span className="text-sm text-gold-700 dark:text-gold-300">
                            {money(p.price)}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="me-auto flex items-center gap-2 rounded-2xl bg-muted px-3.5 py-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.assistant.thinking}
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder={t.assistant.placeholder}
              className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="button"
              onClick={send}
              disabled={busy || !input.trim()}
              aria-label={t.assistant.send}
              className="btn-focus grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-ink"
            >
              <Send className="h-5 w-5 flip-rtl" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
