import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/auth/validation";
import { getSupabasePublicConfig } from "./config";

const PUBLIC_UNAUTH_PATHS = new Set(["/demo"]);
const AUTH_ENTRY_PATHS = new Set(["/login", "/auth/error", "/auth/confirm"]);

function isProtectedPath(pathname: string): boolean {
  if (pathname === "/" || pathname === "/profile" || pathname === "/auth/update-password") {
    return true;
  }
  return false;
}

export async function updateSessionAndProtectRoutes(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const config = getSupabasePublicConfig();

  // If Supabase is not configured yet, never fabricate an authenticated session:
  // still protect authenticated routes by redirecting them to /login, while allowing /demo and /login.
  if (!config) {
    if (isProtectedPath(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      if (pathname !== "/") {
        loginUrl.searchParams.set("next", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Optimistic proxy claim verification & session cookie refresh
  const { data: claimsData, error } = await supabase.auth.getClaims();
  const isAuthenticated = !error && Boolean(claimsData?.claims?.sub);

  // Block unauthenticated access to protected routes
  if (!isAuthenticated && isProtectedPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    if (pathname !== "/") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // Keep /demo explicitly available for unauthenticated demonstrations,
  // and redirect already-authenticated users away from /login back to Home (or safe next).
  if (isAuthenticated && AUTH_ENTRY_PATHS.has(pathname) && pathname === "/login") {
    const nextParam = sanitizeNextPath(request.nextUrl.searchParams.get("next"), "/");
    const destination = request.nextUrl.clone();
    destination.pathname = nextParam;
    destination.searchParams.delete("next");
    return NextResponse.redirect(destination);
  }

  if (PUBLIC_UNAUTH_PATHS.has(pathname)) {
    return supabaseResponse;
  }

  return supabaseResponse;
}
