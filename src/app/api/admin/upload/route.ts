import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
// The Node runtime is required for the filesystem write below.
export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/svg+xml", "svg"],
  ["image/x-icon", "ico"],
  ["image/vnd.microsoft.icon", "ico"],
]);

/**
 * POST /api/admin/upload  (multipart/form-data, field "file")
 *
 * Saves an uploaded image under public/uploads/ and returns its public path
 * (e.g. "/uploads/1712345678-logo.png"). Type + size validated. Admin only.
 */
export async function POST(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const ext = ALLOWED.get(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPG, PNG, WEBP, GIF, SVG or ICO." },
      { status: 415 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File too large. Maximum size is 4 MB." },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Build a safe, unique filename from the original name.
  const base = (file.name || "image")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "image";
  // Date.now() is fine here — this runs in a request handler, not a workflow.
  const filename = `${Date.now()}-${base}.${ext}`;

  const uploadsDir = join(process.cwd(), "public", "uploads");
  try {
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(join(uploadsDir, filename), buffer);
  } catch (err) {
    console.error("Upload write failed:", err);
    return NextResponse.json(
      { error: "Could not save the file. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
}
