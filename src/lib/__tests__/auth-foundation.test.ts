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
import { askDemo, extractDemo } from "../demo-parser";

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

describe("demo-parser.ts — regex-escaping ReDoS hardening", () => {
  it("escapes unbalanced regex syntax without throwing and matches literal metacharacters safely", () => {
    const people = [
      { id: "p-unbalanced", name: "(Dad)+ [Care", relation: "Father" },
      { id: "p-dotted", name: "Dad.Rao+1", relation: "Father" },
    ];
    const members = [
      { id: "m-unbalanced", name: "Ravi.*(Coordinator", role: "Primary", isCoordinator: true },
      { id: "m-dotted", name: "Ravi.Rao+2", role: "Helper" },
    ];

    // Must not throw SyntaxError on unbalanced regex metacharacters
    const safeExtract = extractDemo(
      "(Dad)+ [Care has a blood test tomorrow.",
      "2026-11-30",
      people,
      members
    );
    expect(safeExtract.tasks.length).toBeGreaterThanOrEqual(1);

    // Must match literal metacharacters between word boundaries cleanly
    const extracted = extractDemo(
      "Ravi.Rao+2 will take Dad.Rao+1 for a checkup tomorrow.",
      "2026-11-30",
      people,
      members
    );

    expect(extracted.personId).toBe("p-dotted");
    expect(extracted.tasks.length).toBeGreaterThanOrEqual(1);
    expect(extracted.tasks.some((t) => t.ownerId === "m-dotted")).toBe(true);

    // Must not match '.' as wildcard
    const wildcardAttempt = extractDemo(
      "DadXRao+1 has a checkup tomorrow.",
      "2026-11-30",
      people,
      members
    );
    expect(wildcardAttempt.personId).toBeNull();

    const asked = askDemo(
      "What is pending for (Dad)+ [Care?",
      [],
      [],
      people,
      members
    );
    expect(asked.mode).toBe("demo");
    expect(asked.found).toBe(false);
  });
});
