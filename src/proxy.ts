import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route protection (Next 16 Proxy, formerly middleware).
 * This only checks for the presence of a Better Auth session cookie;
 * real authorization always happens in Express (JWT/JWKS + DB role).
 */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies
    .getAll()
    .some((c) => c.name.includes("session_token") && c.value.length > 0);
  if (!hasSession) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/menu/:path*"],
};
