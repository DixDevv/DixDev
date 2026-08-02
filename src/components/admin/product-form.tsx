"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { slugify } from "@/lib/utils";
import { draftDescription } from "@/lib/ai/describe";

type CategoryOption = { id: string; name: string };

export type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  cost: number | null;
  sku: string | null;
  images: string[];
  tags: string[];
  stock: number;
  status: string;
  featured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  categoryId: string;
};

const STATUSES = ["active", "draft", "archived"];

export function ProductForm({
  initial,
  categories,
}: {
  initial: ProductFormValues;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [values, setValues] = useState<ProductFormValues>(initial);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [imagesText, setImagesText] = useState(initial.images.join("\n"));
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ProductFormValues>(
    key: K,
    value: ProductFormValues[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleNameChange(name: string) {
    set("name", name);
    if (!slugTouched) set("slug", slugify(name));
  }

  function handleGenerateDescription() {
    const category = categories.find((c) => c.id === values.categoryId);
    const tags = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const draft = draftDescription(
      { name: values.name, categoryName: category?.name, tags },
      "ar"
    );
    set("description", draft);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const images = imagesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim() || slugify(values.name),
      description: values.description.trim(),
      price: Number(values.price) || 0,
      compareAtPrice:
        values.compareAtPrice != null && !Number.isNaN(values.compareAtPrice)
          ? Number(values.compareAtPrice)
          : null,
      cost:
        values.cost != null && !Number.isNaN(values.cost)
          ? Number(values.cost)
          : null,
      sku: values.sku?.trim() || null,
      images,
      tags,
      stock: Math.max(0, Math.trunc(Number(values.stock) || 0)),
      status: values.status,
      featured: values.featured,
      isNew: values.isNew,
      isBestSeller: values.isBestSeller,
      categoryId: values.categoryId,
    };

    if (!payload.name) {
      setError("Name is required.");
      setSaving(false);
      return;
    }
    if (!payload.categoryId) {
      setError("Please choose a category.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${initial.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save the product.");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!isEdit || deleting) return;
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${initial.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not delete the product.");
        setDeleting(false);
        return;
      }
      router.push("/admin/products");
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={values.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Product name"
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
                placeholder="product-name"
                className="mt-1.5"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Used in the product URL.
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="description">Description</Label>
                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={!values.name.trim()}
                  className="btn-focus inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-gold-400 hover:text-foreground disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate
                </button>
              </div>
              <Textarea
                id="description"
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe the product…"
                className="mt-1.5 min-h-32"
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="font-medium">Media & tags</h2>
            <div>
              <Label htmlFor="images">Image URLs</Label>
              <Textarea
                id="images"
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
                placeholder={"https://…/one.jpg\nhttps://…/two.jpg"}
                className="mt-1.5 min-h-24 font-mono text-xs"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                One URL per line. First image is the cover.
              </p>
            </div>
            <div>
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="leather, handmade, summer"
                className="mt-1.5"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Comma-separated.
              </p>
            </div>
          </section>

          <section className="grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-luxe sm:grid-cols-3">
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min={0}
                step="0.01"
                value={values.price}
                onChange={(e) => set("price", Number(e.target.value))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="compareAtPrice">Compare-at</Label>
              <Input
                id="compareAtPrice"
                type="number"
                min={0}
                step="0.01"
                value={values.compareAtPrice ?? ""}
                onChange={(e) =>
                  set(
                    "compareAtPrice",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="cost">Cost</Label>
              <Input
                id="cost"
                type="number"
                min={0}
                step="0.01"
                value={values.cost ?? ""}
                onChange={(e) =>
                  set(
                    "cost",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
                className="mt-1.5"
              />
            </div>
          </section>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="font-medium">Organization</h2>
            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={values.status}
                onChange={(e) => set("status", e.target.value)}
                className="btn-focus mt-1.5 flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm capitalize text-foreground shadow-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                value={values.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
                className="btn-focus mt-1.5 flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground shadow-sm"
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={values.sku ?? ""}
                onChange={(e) => set("sku", e.target.value)}
                placeholder="DIX-000"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                min={0}
                step={1}
                value={values.stock}
                onChange={(e) => set("stock", Number(e.target.value))}
                className="mt-1.5"
              />
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-luxe">
            <h2 className="font-medium">Visibility</h2>
            {(
              [
                ["featured", "Featured"],
                ["isNew", "New arrival"],
                ["isBestSeller", "Best seller"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between gap-3 text-sm"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={values[key]}
                  onChange={(e) => set(key, e.target.checked)}
                  className="h-4 w-4 accent-gold-600"
                />
              </label>
            ))}
          </section>
        </div>
      </div>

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
            onClick={() => router.push("/admin/products")}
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
            {isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      </div>
    </form>
  );
}
