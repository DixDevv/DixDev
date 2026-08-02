import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat, Cairo } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { SettingsProvider } from "@/components/settings-provider";
import { getSettings } from "@/lib/settings";
import { resolveLang, toPublicSettings } from "@/lib/lang";
import { dirFor } from "@/lib/i18n";
import { themeStyle } from "@/lib/color";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

// Arabic display + body font. Cairo covers headings and text well in RTL.
const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Metadata is generated from settings so the title/description are editable
// from the admin dashboard (and localized to the default language).
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const lang = s.site.defaultLang;
  const title = s.site.title[lang];
  const description = s.site.description[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${s.site.name}` },
    description,
    keywords: ["luxury", "ecommerce", "dix store", "egypt", "مصر", "فخامة"],
    icons: s.site.faviconUrl ? { icon: s.site.faviconUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: SITE_URL,
      siteName: s.site.name,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  const lang = await resolveLang(settings.site.defaultLang);
  const dir = dirFor(lang);

  // Inject the admin-controlled theme as CSS variables so appearance changes
  // apply instantly without a rebuild. Tailwind's semantic colors read these.
  const themeCss = themeStyle({
    accentColor: settings.theme.accentColor,
    primaryColor: settings.theme.primaryColor,
    radius: settings.theme.radius,
  });

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body
        className={`${cormorant.variable} ${montserrat.variable} ${cairo.variable}`}
        data-lang={lang}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme={settings.theme.defaultMode}
          enableSystem
          disableTransitionOnChange
        >
          <SettingsProvider lang={lang} settings={toPublicSettings(settings)}>
            {children}
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
