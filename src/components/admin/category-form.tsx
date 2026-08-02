"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export type CategoryFormValues = {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  order: number;
  active: boolean;
};

export function CategoryForm({ initial }: { initial: CategoryFormValues }) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [values, setValues] = useState<CategoryFormValues>(initial);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof CategoryFormValues>(
    key: K,
    value: CategoryFormValues[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleNameChange(name: string) {
    set("name", name);
    if (!slugTouched) set("slug", slugify(name));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim() || slugify(values.name),
      description: values.description?.trim() || null,
      image: values.image?.trim() || null,
      order: Math.trunc(Number(values.order) || 0),
      active: values.active,
    };

    if (!payload.name) {
      setError("Name is required.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(
        isEdit
          ? `/api/admin/categories/${initial.id}`
          : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save the category.");
        return;
      }
      router.push("/admin/categories");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!isEdit || deleting) return;
    if (!confirm("Delete this category? This cannot be undone.")) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/categories/${initial.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not delete the category.");
        setDeleting(false);
        return;
      }
      router.push("/admin/categories");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-luxe">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={values.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Category name"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={values.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value);
            }}
            placeholder="category-name"
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Used in the category URL.
          </p>
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={values.description ?? ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Describe the category…"
            className="mt-1.5 min-h-24"
          />
        </div>
        <div>
          <Label htmlFor="image">Image URL</Label>
          <Input
            id="image"
            value={values.image ?? ""}
            onChange={(e) => set("image", e.target.value)}
            placeholder="https://…/cover.jpg"
            className="mt-1.5 font-mono text-xs"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="order">Sort order</Label>
            <Input
              id="order"
              type="number"
              step={1}
              value={values.order}
              onChange={(e) => set("order", Number(e.target.value))}
              className="mt-1.5"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Lower numbers show first.
            </p>
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-3 self-end rounded-xl border border-border bg-card px-4 py-2.5 text-sm">
            <span>Active</span>
            <input
              type="checkbox"
              checked={values.active}
              onChange={(e) => set("active", e.target.checked)}
              className="h-4 w-4 accent-gold-600"
            />
          </label>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        {isEdit ? (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting || saving}
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/admin/categories")}
            disabled={saving || deleting}
          >
            Cancel
          </Button>
          <Button type="submit" variant="gold" disabled={saving || deleting}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isEdit ? "Save changes" : "Create category"}
          </Button>
        </div>
      </div>
    </form>
  );
}
