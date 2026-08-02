import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// Keys that map to a Settings row holding a JSON blob.
const SECTION_KEYS = ["site", "shipping", "homepage"] as const;
type SectionKey = (typeof SECTION_KEYS)[number];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * PUT /api/admin/settings
 *
 * Body may contain any of: `site`, `shipping`, `homepage` (each a partial
 * object shallow-merged over current settings) and `theme` (written to the
 * active ThemeConfig row). Only the sections present in the body are touched.
 */
export async function PUT(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Start from the current merged settings so a partial patch never drops keys.
  const current = await getSettings();

  // --- Persist each provided section as a merged JSON blob ------------------
  for (const key of SECTION_KEYS) {
    const patch = body[key];
    if (patch === undefined) continue;
    if (!isPlainObject(patch)) {
      return NextResponse.json(
        { error: `"${key}" must be an object.` },
        { status: 400 }
      );
    }
    const merged = { ...current[key], ...patch };
    await db.settings.upsert({
      where: { key },
      create: { key, value: JSON.stringify(merged) },
      update: { value: JSON.stringify(merged) },
    });
  }

  // --- Theme lives in its own table (drives the CSS variables) --------------
  if (body.theme !== undefined) {
    if (!isPlainObject(body.theme)) {
      return NextResponse.json(
        { error: `"theme" must be an object.` },
        { status: 400 }
      );
    }
    const t = body.theme as Record<string, unknown>;
    const data = {
      primaryColor: str(t.primaryColor, current.theme.primaryColor),
      accentColor: str(t.accentColor, current.theme.accentColor),
      radius: str(t.radius, current.theme.radius),
      logoUrl: current.site.logoUrl || null,
      heroImage: current.homepage.hero.image || null,
      heroHeadline: current.homepage.hero.headline.en || "",
      heroSubline: current.homepage.hero.subline.en || "",
    };

    const existing = await db.themeConfig.findFirst({ where: { active: true } });
    if (existing) {
      await db.themeConfig.update({ where: { id: existing.id }, data });
    } else {
      await db.themeConfig.create({ data: { ...data, active: true } });
    }
  }

  return NextResponse.json({ ok: true });
}

function str(v: unknown, fallback: string): string {
  const s = typeof v === "string" ? v.trim() : "";
  return s || fallback;
}
