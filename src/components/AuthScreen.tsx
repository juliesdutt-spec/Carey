"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  LogIn,
  MessageSquareText,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  type AuthActionState,
  requestPasswordResetAction,
  signInAction,
  signUpAction,
} from "@/app/actions/auth";
import { BRAND } from "@/config/brand";
import { AuthBackdrop } from "./AuthBackdrop";
import { CareyLogo } from "./CareyLogo";
import { PasswordInput } from "./PasswordInput";

type AuthMode = "signin" | "signup" | "forgot";

interface AuthScreenProps {
  supabaseConfigured: boolean;
  nextPath: string;
}

const INITIAL_STATE: AuthActionState = { status: "idle" };

const MODE_COPY: Record<AuthMode, { title: string; subtitle: string }> = {
  signin: {
    title: "Sign in to Carey",
    subtitle: "Access your protected family care workspace and caregiver profile.",
  },
  signup: {
    title: "Create your Carey account",
    subtitle: "Set up your caregiver profile so updates stay linked to real family members.",
  },
  forgot: {
    title: "Reset your password",
    subtitle: "We will send a password recovery link to your registered email address.",
  },
};

export function AuthScreen({ supabaseConfigured, nextPath }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [emailInput, setEmailInput] = useState("");

  const [signInState, signInDispatch, signInPending] = useActionState(
    signInAction,
    INITIAL_STATE
  );
  const [signUpState, signUpDispatch, signUpPending] = useActionState(
    signUpAction,
    INITIAL_STATE
  );
  const [resetState, resetDispatch, resetPending] = useActionState(
    requestPasswordResetAction,
    INITIAL_STATE
  );

  const activeState =
    mode === "signin"
      ? signInState
      : mode === "signup"
        ? signUpState
        : resetState;
  const copy = MODE_COPY[mode];

  return (
    <div className="relative isolate min-h-screen flex flex-col bg-kora text-ink overflow-x-clip pb-[env(safe-area-inset-bottom)]">
      <AuthBackdrop />

      {/* Header */}
      <header className="relative z-10 bg-card border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/login"
            className="inline-flex items-center rounded-[6px] p-0.5 shrink-0"
            aria-label={`${BRAND.name} — ${BRAND.tagline}`}
          >
            <span className="sm:hidden">
              <CareyLogo variant="primary" size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <CareyLogo variant="primary" size="md" />
            </span>
          </Link>

          <Link
            href="/demo"
            className="carey-btn carey-btn-secondary min-h-[42px] px-3.5 py-2 text-[14px] bg-kora hover:bg-neel-soft shrink-0"
          >
            <span>Explore Demo Mode</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Main Split-Screen (Desktop) / Form-First Stack (Mobile) */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-start">
          {/* LEFT BRAND PANEL (Desktop left side; sits cleanly below form on mobile) */}
          <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col gap-6 lg:gap-8 lg:py-3">
            {/* Editorial Headline & Copy */}
            <div className="hidden lg:flex flex-col gap-4">
              <span className="inline-flex self-start items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-[13px] font-semibold text-ink">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-tulsi-soft text-tulsi shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span>Shared Family Care Memory</span>
                <span className="w-2 h-2 rounded-full bg-haldi shrink-0" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-3">
                <h1 className="font-display text-[36px] xl:text-[42px] font-bold tracking-tight text-ink leading-[1.12]">
                  Care that stays connected.
                </h1>

                {/* Subtle editorial accent bar echoing Carey's underline motif */}
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-12 h-[3px] rounded-full bg-haldi" />
                  <span className="w-4 h-[3px] rounded-full bg-neel-soft border border-line" />
                  <span className="w-2.5 h-[3px] rounded-full bg-tulsi-soft border border-line" />
                </div>
              </div>

              <p className="text-[18px] leading-[1.58] text-mist max-w-xl">
                Keep your family informed, your care tasks organized, and the
                important moments remembered — wherever life takes you.
              </p>
            </div>

            {/* Subtle Architectural Line-Art Family Coordination Preview (Haldi, Neel & Tulsi accents) */}
            <div className="rounded-[10px] border border-stone bg-card p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-line">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center rounded-[8px] border border-line bg-kora p-1.5 shrink-0">
                    <CareyLogo variant="mark" size="sm" decorative />
                  </span>
                  <span className="font-display text-[17px] font-bold text-ink leading-[1.25]">
                    How Carey helps families coordinate
                  </span>
                </div>
                <span className="inline-flex items-center rounded-[4px] border border-haldi bg-haldi-soft px-2.5 py-0.5 text-[12px] font-semibold text-ink shrink-0">
                  Source-backed
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="rounded-[6px] border border-line border-l-4 border-l-neel bg-kora p-3.5 flex items-start gap-3">
                  <MessageSquareText
                    className="w-5 h-5 text-neel shrink-0 mt-0.5"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-ink">
                      One update, shared clearly across cities
                    </div>
                    <p className="text-[14px] text-mist leading-[1.45] mt-0.5">
                      Turn spoken or typed clinic updates into structured tasks tied back to the exact original note.
                    </p>
                  </div>
                </div>

                <div className="rounded-[6px] border border-line border-l-4 border-l-haldi bg-kora p-3.5 flex items-start gap-3">
                  <CalendarCheck2
                    className="w-5 h-5 text-tulsi shrink-0 mt-0.5"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-ink">
                      Offers vs. confirmed commitments
                    </div>
                    <p className="text-[14px] text-mist leading-[1.45] mt-0.5">
                      Separates tentative suggestions from confirmed ownership, so nothing gets dropped between calls.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[14px]">
                <span className="text-mist">
                  Previewing before signing up?
                </span>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-1.5 font-semibold text-neel hover:underline"
                >
                  <span>Open local Demo Mode</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT AUTH PANEL (Near top on mobile; right column on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6 w-full max-w-[480px] mx-auto lg:ml-auto lg:mr-0">
            {/* Compact Mobile Headline above Form (no bloated illustration pushing form down) */}
            <div className="lg:hidden mb-4">
              <h1 className="font-display text-[26px] sm:text-[30px] font-bold tracking-tight text-ink leading-[1.2]">
                Care that stays connected.
              </h1>
              <div className="flex items-center gap-1.5 mt-2" aria-hidden="true">
                <span className="w-10 h-[3px] rounded-full bg-haldi" />
                <span className="w-3.5 h-[3px] rounded-full bg-neel-soft border border-line" />
              </div>
              <p className="text-[15px] text-mist mt-2 leading-[1.45]">
                Keep your family informed and care tasks organized, wherever you are.
              </p>
            </div>

            <section
              aria-label="Account authentication"
              className="carey-surface p-4 sm:p-7 flex flex-col gap-5 border-t-4 border-t-neel"
            >
              {/* Unconfigured Environment Notice */}
              {!supabaseConfigured && (
                <div
                  role="status"
                  className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft p-3.5 sm:p-4 flex items-start gap-2.5 text-[14px] text-ink"
                >
                  <HelpCircle
                    className="w-5 h-5 shrink-0 mt-0.5 text-ink"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <strong className="font-semibold">
                      Supabase authentication is not configured yet
                    </strong>
                    <p className="leading-[1.45] break-words">
                      Set{" "}
                      <code className="font-mono text-[12px] break-all">
                        NEXT_PUBLIC_SUPABASE_URL
                      </code>{" "}
                      and{" "}
                      <code className="font-mono text-[12px] break-all">
                        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                      </code>{" "}
                      in <code className="font-mono text-[12px]">.env.local</code> (or
                      Vercel settings). Use{" "}
                      <Link href="/demo" className="font-semibold text-neel underline">
                        Demo Mode
                      </Link>{" "}
                      to test Carey without an account.
                    </p>
                  </div>
                </div>
              )}

              {/* Mode Heading */}
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-[22px] sm:text-[24px] font-bold text-ink leading-[1.2]">
                  {copy.title}
                </h2>
                <p className="text-[15px] text-mist leading-[1.45]">
                  {copy.subtitle}
                </p>
              </div>

              {/* Accessible Mode Switcher (safe down to 320px width) */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-3 rounded-[6px] border border-stone bg-kora p-1 gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signin"}
                  onClick={() => setMode("signin")}
                  className={`min-h-[42px] rounded-[4px] px-1.5 sm:px-2.5 py-2 text-[13px] sm:text-[14px] font-semibold leading-[1.2] transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    mode === "signin"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Sign in</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => setMode("signup")}
                  className={`min-h-[42px] rounded-[4px] px-1.5 sm:px-2.5 py-2 text-[13px] sm:text-[14px] font-semibold leading-[1.2] transition-colors cursor-pointer flex items-center justify-center gap-1 text-center ${
                    mode === "signup"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Create account</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "forgot"}
                  onClick={() => setMode("forgot")}
                  className={`min-h-[42px] rounded-[4px] px-1.5 sm:px-2.5 py-2 text-[13px] sm:text-[14px] font-semibold leading-[1.2] transition-colors cursor-pointer flex items-center justify-center gap-1 text-center ${
                    mode === "forgot"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Recovery</span>
                </button>
              </div>

              {/* Action Feedback Banners (Icon + Text, Never Color Alone) */}
              {activeState.status === "error" && activeState.message && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-sindoor bg-sindoor-soft px-3.5 py-3 text-[15px] font-medium text-sindoor-text flex items-start gap-2.5"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{activeState.message}</span>
                </div>
              )}

              {activeState.status === "success" && activeState.message && (
                <div
                  role="status"
                  className="rounded-[6px] border border-tulsi bg-tulsi-soft px-3.5 py-3 text-[15px] font-medium text-ink flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-tulsi" strokeWidth={2} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{activeState.message}</span>
                </div>
              )}

              {/* Sign In Form */}
              {mode === "signin" && (
                <form action={signInDispatch} noValidate className="flex flex-col gap-4">
                  <input type="hidden" name="next" value={nextPath} />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="signin-email"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Email address
                    </label>
                    <input
                      id="signin-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="anita@example.com"
                      aria-invalid={Boolean(signInState.fieldErrors?.email)}
                      aria-describedby={
                        signInState.fieldErrors?.email
                          ? "signin-email-error"
                          : undefined
                      }
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {signInState.fieldErrors?.email && (
                      <p
                        id="signin-email-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signInState.fieldErrors.email[0]}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="signin-password"
                        className="text-[15px] font-semibold text-ink"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-[14px] font-semibold text-neel hover:underline cursor-pointer py-0.5"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <PasswordInput
                      id="signin-password"
                      name="password"
                      autoComplete="current-password"
                      hasError={Boolean(signInState.fieldErrors?.password)}
                      describedBy={
                        signInState.fieldErrors?.password
                          ? "signin-password-error"
                          : undefined
                      }
                    />
                    {signInState.fieldErrors?.password && (
                      <p
                        id="signin-password-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signInState.fieldErrors.password[0]}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={signInPending}
                    className="carey-btn carey-btn-primary w-full mt-1"
                  >
                    <LogIn className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>{signInPending ? "Signing in…" : "Sign in to Carey"}</span>
                  </button>

                  <p className="text-[14px] text-mist text-center">
                    New to Carey?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="font-semibold text-neel hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </p>
                </form>
              )}

              {/* Sign Up Form */}
              {mode === "signup" && (
                <form action={signUpDispatch} noValidate className="flex flex-col gap-4">
                  <input type="hidden" name="next" value={nextPath} />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="signup-display-name"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Your name
                    </label>
                    <input
                      id="signup-display-name"
                      name="displayName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="e.g., Anita Rao"
                      aria-invalid={Boolean(signUpState.fieldErrors?.displayName)}
                      aria-describedby={
                        signUpState.fieldErrors?.displayName
                          ? "signup-name-error"
                          : undefined
                      }
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {signUpState.fieldErrors?.displayName && (
                      <p
                        id="signup-name-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signUpState.fieldErrors.displayName[0]}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="signup-email"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Email address
                    </label>
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="anita@example.com"
                      aria-invalid={Boolean(signUpState.fieldErrors?.email)}
                      aria-describedby={
                        signUpState.fieldErrors?.email
                          ? "signup-email-error"
                          : undefined
                      }
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {signUpState.fieldErrors?.email && (
                      <p
                        id="signup-email-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signUpState.fieldErrors.email[0]}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="signup-password"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Password
                    </label>
                    <PasswordInput
                      id="signup-password"
                      name="password"
                      autoComplete="new-password"
                      hasError={Boolean(signUpState.fieldErrors?.password)}
                      describedBy={
                        signUpState.fieldErrors?.password
                          ? "signup-password-error"
                          : "signup-password-help"
                      }
                    />
                    {signUpState.fieldErrors?.password ? (
                      <p
                        id="signup-password-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signUpState.fieldErrors.password[0]}</span>
                      </p>
                    ) : (
                      <p id="signup-password-help" className="text-[13px] text-mist">
                        At least 8 characters with letters and a number.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="signup-confirm-password"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Confirm password
                    </label>
                    <PasswordInput
                      id="signup-confirm-password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      hasError={Boolean(signUpState.fieldErrors?.confirmPassword)}
                      describedBy={
                        signUpState.fieldErrors?.confirmPassword
                          ? "signup-confirm-error"
                          : undefined
                      }
                    />
                    {signUpState.fieldErrors?.confirmPassword && (
                      <p
                        id="signup-confirm-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{signUpState.fieldErrors.confirmPassword[0]}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={signUpPending}
                    className="carey-btn carey-btn-primary w-full mt-1"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>
                      {signUpPending ? "Creating account…" : "Create Carey account"}
                    </span>
                  </button>

                  <p className="text-[14px] text-mist text-center">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("signin")}
                      className="font-semibold text-neel hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                </form>
              )}

              {/* Password Recovery Form */}
              {mode === "forgot" && (
                <form action={resetDispatch} noValidate className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reset-email"
                      className="text-[15px] font-semibold text-ink"
                    >
                      Email address
                    </label>
                    <input
                      id="reset-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="anita@example.com"
                      aria-invalid={Boolean(resetState.fieldErrors?.email)}
                      aria-describedby={
                        resetState.fieldErrors?.email
                          ? "reset-email-error"
                          : undefined
                      }
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {resetState.fieldErrors?.email && (
                      <p
                        id="reset-email-error"
                        className="text-[14px] font-medium text-sindoor-text flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{resetState.fieldErrors.email[0]}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={resetPending}
                      className="carey-btn carey-btn-primary flex-1"
                    >
                      <KeyRound className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>
                        {resetPending ? "Sending link…" : "Send recovery email"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("signin")}
                      className="carey-btn carey-btn-secondary"
                    >
                      Back to sign in
                    </button>
                  </div>
                </form>
              )}

              {/* Legal Notice Footer */}
              <div className="pt-4 border-t border-line text-[14px] leading-[1.5] text-mist">
                By continuing, you acknowledge that you have read our{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-neel underline hover:text-ink whitespace-nowrap"
                >
                  Privacy Policy
                </Link>{" "}
                and agree to our{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-neel underline hover:text-ink whitespace-nowrap"
                >
                  Terms &amp; Conditions
                </Link>
                .
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Safety Notice Footer */}
      <footer className="relative z-10 border-t border-line bg-card mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-[13px] leading-[1.5] text-mist flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p>
            <strong className="font-semibold text-ink">Coordination only:</strong>{" "}
            Carey does not provide medical diagnosis, treatment advice, triage, or emergency support.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/privacy" className="font-semibold text-neel hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="font-semibold text-neel hover:underline">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
