"use server";

import { revalidatePath } from "next/cache";
import { UpdateProfileSchema } from "@/lib/auth/validation";
import { requireAuthenticatedAccount } from "@/lib/supabase/dal";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface ProfileActionState {
  status: "idle" | "error" | "success";
  message?: string;
  displayName?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Updates only the authenticated user's own display_name in public.profiles.
 * Always derives identity from server-verified getUser() and never permits updating role or id.
 */
export async function updateProfileDisplayNameAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const account = await requireAuthenticatedAccount("/profile");

  const parsed = UpdateProfileSchema.safeParse({
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check your display name.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Database client is unavailable.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName })
    .eq("id", account.userId);

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not update profile.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/profile");

  return {
    status: "success",
    message: "Profile updated.",
    displayName: parsed.data.displayName,
  };
}
