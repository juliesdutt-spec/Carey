import { afterEach, describe, expect, it } from "vitest";
import {
  ForgotPasswordSchema,
  SignInSchema,
  SignUpSchema,
  UpdatePasswordSchema,
  UpdateProfileSchema,
  sanitizeNextPath,
} from "../auth/validation";
import { getSupabasePublicConfig, isSupabaseConfigured } from "../supabase/config";

describe("auth/validation.ts — input schemas & redirect safety", () => {
  it("validates SignInSchema cleanly", () => {
    expect(
      SignInSchema.safeParse({ email: "anita@example.com", password: "secret" }).success
    ).toBe(true);
    expect(
      SignInSchema.safeParse({ email: "bad-email", password: "" }).success
    ).toBe(false);
  });

  it("enforces strong password, matching confirmation, and display name in SignUpSchema", () => {
    expect(
      SignUpSchema.safeParse({
        displayName: "Anita Rao",
        email: "anita@example.com",
        password: "Carey2026",
        confirmPassword: "Carey2026",
      }).success
    ).toBe(true);

    expect(
      SignUpSchema.safeParse({
        displayName: "A",
        email: "anita@example.com",
        password: "short",
        confirmPassword: "mismatch",
      }).success
    ).toBe(false);
  });

  it("validates ForgotPasswordSchema, UpdatePasswordSchema, and UpdateProfileSchema", () => {
    expect(ForgotPasswordSchema.safeParse({ email: "ravi@example.com" }).success).toBe(true);
    expect(
      UpdatePasswordSchema.safeParse({
        password: "CareyNew1",
        confirmPassword: "CareyNew1",
      }).success
    ).toBe(true);
    expect(
      UpdateProfileSchema.safeParse({ displayName: "   " }).success
    ).toBe(false);
    expect(
      UpdateProfileSchema.safeParse({ displayName: "Anita Rao" }).success
    ).toBe(true);
  });

  it("prevents open redirects in sanitizeNextPath", () => {
    expect(sanitizeNextPath("/profile")).toBe("/profile");
    expect(sanitizeNextPath("/auth/update-password")).toBe("/auth/update-password");
    expect(sanitizeNextPath("https://evil.example")).toBe("/");
    expect(sanitizeNextPath("//evil.example")).toBe("/");
    expect(sanitizeNextPath("\\\\evil")).toBe("/");
    expect(sanitizeNextPath("")).toBe("/");
  });
});

describe("supabase/config.ts — honest public env checks", () => {
  const origUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const origPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const origAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = origUrl;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = origPub;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = origAnon;
  });

  it("treats placeholder or missing values as unconfigured", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    expect(isSupabaseConfigured()).toBe(false);
    expect(getSupabasePublicConfig()).toBeNull();

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://your-project-ref.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_your_key_here";
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("returns public config when valid non-placeholder values are set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcxyz.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_demo_token";
    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabasePublicConfig()).toEqual({
      url: "https://abcxyz.supabase.co",
      publishableKey: "sb_publishable_demo_token",
    });
  });
});
