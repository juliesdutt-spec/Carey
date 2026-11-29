import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "./config";
import { createServerSupabaseClient } from "./server";
import type { AuthenticatedAccount } from "./types";

function fallbackDisplayName(email: string | undefined, metadataName: unknown): string {
  if (typeof metadataName === "string" && metadataName.trim().length > 0) {
    return metadataName.trim().slice(0, 120);
  }
  if (email && email.includes("@")) {
    return email.split("@")[0].slice(0, 120);
  }
  return "Family Member";
}

/**
 * Server-side Data Access Layer for verifying the live Supabase user via getUser()
 * and reading their own row in public.profiles under RLS.
 */
export const getAuthenticatedAccount = cache(
  async (): Promise<AuthenticatedAccount | null> => {
    if (!isSupabaseConfigured()) {
      return null;
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return null;
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    let resolvedProfile = profile;

    // Fallback provisioning only if user signed up before the trigger migration ran;
    // column privileges strictly restrict INSERT to (id, display_name).
    if (!resolvedProfile) {
      const candidateName = fallbackDisplayName(
        user.email,
        user.user_metadata?.display_name
      );
      const { data: inserted } = await supabase
        .from("profiles")
        .insert({ id: user.id, display_name: candidateName })
        .select("id, display_name, created_at, updated_at")
        .maybeSingle();

      resolvedProfile = inserted;
    }

    const nowIso = new Date().toISOString();
    return {
      userId: user.id,
      email: user.email ?? "",
      displayName:
        resolvedProfile?.display_name ??
        fallbackDisplayName(user.email, user.user_metadata?.display_name),
      createdAt: resolvedProfile?.created_at ?? user.created_at ?? nowIso,
      updatedAt: resolvedProfile?.updated_at ?? resolvedProfile?.created_at ?? nowIso,
    };
  }
);

/**
 * Enforces authentication for protected Server Components and returns a safe DTO.
 * Always checks live auth state via Supabase getUser() rather than trusting cookies alone.
 */
export async function requireAuthenticatedAccount(
  nextPath = "/"
): Promise<AuthenticatedAccount> {
  const account = await getAuthenticatedAccount();
  if (!account) {
    const encoded =
      nextPath && nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${encoded}`);
  }
  return account;
}
