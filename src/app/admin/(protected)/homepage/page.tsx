import { getSettings } from "@/lib/settings";
import { HomepageForm } from "@/components/admin/homepage-form";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          Homepage
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hero, trust badges, and the value props shown on the landing page.
        </p>
      </header>

      <HomepageForm homepage={settings.homepage} />
    </div>
  );
}
