import { getSettings } from "@/lib/settings";
import { AppearanceForm } from "@/components/admin/appearance-form";

export const dynamic = "force-dynamic";

export default async function AdminAppearancePage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Appearance
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Brand colors and corner rounding. Changes apply across the store.
        </p>
      </header>

      <AppearanceForm
        primaryColor={settings.theme.primaryColor}
        accentColor={settings.theme.accentColor}
        radius={settings.theme.radius}
      />
    </div>
  );
}
