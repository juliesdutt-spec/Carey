import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/auth/validation";
import { getSupabasePublicConfig } from "./config";

const PUBLIC_UNAUTH_PATHS = new Set(["/demo", "/privacy", "/terms"]);
const AUTH_ENTRY_PATHS = new Set(["/login", "/auth/error", "/auth/confirm"]);

function isProtectedPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/profile" ||
    pathname === "/auth/update-password"
  );
}

function applyNoStoreIfSensitive(
  response: NextResponse,
  pathname: string
): NextResponse {
  if (
    isProtectedPath(pathname) ||
    pathname === "/login" ||
    pathname.startsWith("/auth/")
  ) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }
  return response;
}

export async function updateSessionAndProtectRoutes(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const config = getSupabasePublicConfig();

  // If Supabase is not configured yet, never fabricate an authenticated session:
  // block protected routes with redirect to /login while keeping /demo, /privacy, /terms accessible.
  if (!config) {
    if (isProtectedPath(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      if (pathname !== "/") {
        loginUrl.searchParams.set("next", pathname);
      }
      return applyNoStoreIfSensitive(NextResponse.redirect(loginUrl), pathname);
    }
    return applyNoStoreIfSensitive(NextResponse.next({ request }), pathname);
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
    return applyNoStoreIfSensitive(NextResponse.redirect(loginUrl), pathname);
  }

  // Redirect already-authenticated users away from /login back to Home (or safe internal next)
  if (isAuthenticated && AUTH_ENTRY_PATHS.has(pathname) && pathname === "/login") {
    const nextParam = sanitizeNextPath(
      request.nextUrl.searchParams.get("next"),
      "/"
    );
    const destination = request.nextUrl.clone();
    destination.pathname = nextParam;
    destination.searchParams.delete("next");
    return applyNoStoreIfSensitive(NextResponse.redirect(destination), pathname);
  }

  if (PUBLIC_UNAUTH_PATHS.has(pathname)) {
    return supabaseResponse;
  }

  return applyNoStoreIfSensitive(supabaseResponse, pathname);
}
