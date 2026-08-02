import { getAdminCoupons } from "@/lib/admin-queries";
import { CouponsManager } from "@/components/admin/coupons-manager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await getAdminCoupons();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Coupons
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discount codes customers can apply at checkout.
        </p>
      </header>

      <CouponsManager initialCoupons={coupons} />
    </div>
  );
}
