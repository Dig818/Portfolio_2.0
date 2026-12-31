import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

export function adminClient(cookies: CookieMethodsServer) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !process.env.ADMIN_USER_ID) return null;
  return createServerClient(url, key, {
    cookies,
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: url.startsWith("https://") && process.env.NODE_ENV === "production" },
  });
}
