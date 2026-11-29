"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";
import type { Database } from "./types";

/**
 * Reusable browser Supabase client. Returns null when public env vars are unconfigured
 * so callers never fabricate sessions or crash client rendering.
 */
export function createBrowserSupabaseClient() {
  const config = getSupabasePublicConfig();
  if (!config) {
    return null;
  }
  return createBrowserClient<Database>(config.url, config.publishableKey);
}
