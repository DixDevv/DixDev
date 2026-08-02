import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryForm } from "@/components/admin/category-form";

export const dynamic = "force-dynamic";

export default function NewCategoryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/categories"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to categories
      </Link>
      <h1 className="mb-8 font-serif text-3xl font-medium tracking-tight">
        New category
      </h1>
      <CategoryForm
        initial={{
          name: "",
          slug: "",
          description: "",
          image: "",
          order: 0,
          active: true,
        }}
      />
    </div>
  );
}
