import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Edge-runtime gate. Node's `crypto` (used to verify the HMAC signature) isn't
// available here, so this only checks for the PRESENCE of the session cookie
// and bounces to /admin/login when it's missing. The real signature check runs
// in the server admin layout and every admin API route via getSession().
const COOKIE = "dix_admin";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow the login page and the auth API through unauthenticated.
  if (
    pathname === "/admin/login" ||
    pathname.startsWith("/api/admin/login") ||
    pathname.startsWith("/api/admin/logout")
  ) {
    return NextResponse.next();
  }

  const hasCookie = Boolean(request.cookies.get(COOKIE)?.value);

  if (!hasCookie) {
    // API routes get a JSON 401; pages get a redirect to login.
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
