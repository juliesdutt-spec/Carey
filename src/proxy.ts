import type { NextRequest } from "next/server";
import { updateSessionAndProtectRoutes } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSessionAndProtectRoutes(request);
}

export const config = {
  matcher: [
    /*
     * Run Proxy on application pages while skipping Next internals, API routes,
     * static assets, manifest, and brand/icon PNGs.
     */
    "/((?!api|_next/static|_next/image|favicon.ico|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
