import { NextResponse } from "next/server";
import { assist, type Lang } from "@/lib/ai/assistant";

export const dynamic = "force-dynamic";

// POST /api/assistant — local shopping assistant. Body: { message, lang? }.
// 100% in-process (TF-IDF retrieval + rule-based replies) — no external API.
export async function POST(req: Request) {
  let body: { message?: unknown; lang?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message : "";
  const lang: Lang = body.lang === "en" ? "en" : "ar";

  if (message.length > 500) {
    return NextResponse.json(
      { error: "Message too long." },
      { status: 400 }
    );
  }

  const result = await assist(message, lang);
  return NextResponse.json(result);
}
