"use client";

import { useState } from "react";
import { Star, Check, EyeOff, Trash2, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  authorName: string;
  approved: boolean;
  createdAt: string;
  productName: string;
  productSlug: string | null;
};

export function ReviewsManager({
  initialReviews,
}: {
  initialReviews: Review[];
}) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function setApproved(r: Review, approved: boolean) {
    setBusyId(r.id);
    try {
      const res = await fetch(`/api/admin/reviews/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      if (res.ok) {
        setReviews((rs) =>
          rs.map((x) => (x.id === r.id ? { ...x, approved } : x))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(r: Review) {
    if (!confirm("Delete this review?")) return;
    setBusyId(r.id);
    try {
      const res = await fetch(`/api/admin/reviews/${r.id}`, {
        method: "DELETE",
      });
      if (res.ok) setReviews((rs) => rs.filter((x) => x.id !== r.id));
    } finally {
      setBusyId(null);
    }
  }

  if (reviews.length === 0) {
    return (
      <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-16 text-center">
        <MessageSquare className="h-8 w-8 text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">No reviews yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <div
          key={r.id}
          className={cn(
            "rounded-2xl border bg-card p-5 shadow-luxe transition-colors",
            r.approved ? "border-border" : "border-amber-500/40"
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-4 w-4",
                        i < r.rating
                          ? "fill-gold-500 text-gold-500"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                {!r.approved && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    Pending
                  </span>
                )}
              </div>
              {r.title && (
                <p className="mt-2 font-medium text-foreground">{r.title}</p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {r.authorName} · {r.productName}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {r.approved ? (
                <button
                  type="button"
                  onClick={() => setApproved(r, false)}
                  disabled={busyId === r.id}
                  title="Hide"
                  className="btn-focus grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                >
                  {busyId === r.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setApproved(r, true)}
                  disabled={busyId === r.id}
                  title="Approve"
                  className="btn-focus grid h-9 w-9 place-items-center rounded-lg text-emerald-600 transition-colors hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-400"
                >
                  {busyId === r.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(r)}
                disabled={busyId === r.id}
                title="Delete"
                className="btn-focus grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
