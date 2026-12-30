import { NextResponse, type NextRequest } from "next/server";
import { adminClient } from "./app/admin/client";

// Refresh and screen routes. Every protected page and action rechecks access.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = adminClient({
    getAll: () => request.cookies.getAll(),
    setAll(updates) {
      for (const { name, value } of updates) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of updates) response.cookies.set(name, value, options);
    },
  });
  const result = await client?.auth.getClaims();
  const claims = result?.data?.claims;
  const login = request.nextUrl.pathname.replace(/\/$/, "") === "/admin/login";
  if (!login && (!claims || claims.sub !== process.env.ADMIN_USER_ID || claims.aal !== "aal2")) {
    const target = new URL("/admin/login", request.url);
    if (!claims) target.searchParams.set("expired", "1");
    const redirect = NextResponse.redirect(target, 303);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    response = redirect;
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "no-referrer");
  const preview = /^\/admin\/(profile|homepage|credentials|settings)\/preview$/.test(request.nextUrl.pathname) || /^\/admin\/project-files\/[a-f0-9-]+\/preview$/.test(request.nextUrl.pathname);
  response.headers.set("X-Frame-Options", preview ? "SAMEORIGIN" : "DENY");
  return response;
}

export const config = { matcher: "/admin/:path*" };
