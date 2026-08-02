import { getSettings } from "@/lib/settings";
import { ShippingForm } from "@/components/admin/shipping-form";

export const dynamic = "force-dynamic";

export default async function AdminShippingPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Shipping
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set a delivery price per governorate and the free-shipping threshold.
        </p>
      </header>

      <ShippingForm
        governorates={settings.shipping.governorates}
        freeShippingThreshold={settings.shipping.freeShippingThreshold}
        flatRateFallback={settings.shipping.flatRateFallback}
      />
    </div>
  );
}
