import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Server-side guard for admin API routes. Returns the session payload when a
// valid signed cookie is present, otherwise a 401 JSON response to return
// directly from the handler. The HMAC signature is verified inside
// getSession, so this is the real security boundary (middleware only gates
// redirect UX at the edge, where Node crypto isn't available).
export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      ),
    };
  }
  return { session, response: null };
}
