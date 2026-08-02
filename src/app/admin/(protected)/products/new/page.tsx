import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAdminCategories } from "@/lib/admin-queries";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/products"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>
      <h1 className="mb-8 font-serif text-3xl font-medium tracking-tight">
        New product
      </h1>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          name: "",
          slug: "",
          description: "",
          price: 0,
          compareAtPrice: null,
          cost: null,
          sku: null,
          images: [],
          tags: [],
          stock: 0,
          status: "active",
          featured: false,
          isNew: false,
          isBestSeller: false,
          categoryId: "",
        }}
      />
    </div>
  );
}
