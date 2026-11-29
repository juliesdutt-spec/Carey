export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

/**
 * Static Next.js public env lookup so client and server bundles inline NEXT_PUBLIC_* cleanly.
 * Never reads or exposes service-role keys or database secrets.
 */
export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";

  if (!url || !publishableKey) {
    return null;
  }

  // Reject unreplaced example placeholders so unconfigured projects behave honestly.
  if (
    url.includes("your-project-ref.supabase.co") ||
    publishableKey === "sb_publishable_your_key_here"
  ) {
    return null;
  }

  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null;
}
