import { getAdminReviews } from "@/lib/admin-queries";
import { ReviewsManager } from "@/components/admin/reviews-manager";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAdminReviews();
  const pending = reviews.filter((r) => !r.approved).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pending > 0
            ? `${pending} awaiting approval`
            : "All reviews are moderated."}
        </p>
      </header>

      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}
