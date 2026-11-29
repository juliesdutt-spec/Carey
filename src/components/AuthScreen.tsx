"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  LogIn,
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
import { CareyLogo } from "./CareyLogo";

type AuthMode = "signin" | "signup" | "forgot";

interface AuthScreenProps {
  supabaseConfigured: boolean;
  nextPath: string;
}

const INITIAL_STATE: AuthActionState = { status: "idle" };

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

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink">
      {/* Compact Header */}
      <header className="bg-card border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/login"
            className="inline-flex items-center rounded-[6px] focus-visible:outline-neel"
            aria-label={BRAND.name}
          >
            <CareyLogo variant="primary" size="sm" />
          </Link>

          <Link
            href="/demo"
            className="carey-btn carey-btn-secondary min-h-[40px] px-3.5 py-1.5 text-[14px] bg-kora"
          >
            <span>Explore Demo Mode</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="inline-flex self-start items-center gap-1.5 rounded-[4px] border border-stone bg-card px-2.5 py-1 text-[13px] font-semibold text-ink">
              <ShieldCheck className="w-4 h-4 text-tulsi shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Family Care Account</span>
            </span>

            <h1 className="font-display text-[30px] sm:text-[36px] font-bold tracking-tight text-ink leading-[1.15]">
              Shared memory for your parents&apos; care.
            </h1>

            <p className="text-[17px] leading-[1.55] text-mist">
              Sign in or create your Carey account to protect your family care workspace and manage your caregiver profile.
            </p>

            <div className="rounded-[8px] border border-stone bg-card p-4 flex flex-col gap-2">
              <div className="text-[14px] font-semibold text-ink">
                Want to preview without creating an account?
              </div>
              <p className="text-[14px] text-mist leading-[1.45]">
                Demo Mode uses synthetic Rao family data saved only in this browser&apos;s localStorage.
              </p>
              <Link
                href="/demo"
                className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-neel hover:underline self-start mt-1"
              >
                <span>Open local Demo Mode</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-7">
            <section
              aria-label="Account authentication"
              className="carey-surface p-5 sm:p-7 flex flex-col gap-5"
            >
              {/* Honest Configuration Warning */}
              {!supabaseConfigured && (
                <div
                  role="status"
                  className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft p-4 flex items-start gap-2.5 text-[15px] text-ink"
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
                    <p className="text-[14px] leading-[1.45] break-words">
                      Set{" "}
                      <code className="font-mono text-[13px] break-all">
                        NEXT_PUBLIC_SUPABASE_URL
                      </code>{" "}
                      and{" "}
                      <code className="font-mono text-[13px] break-all">
                        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                      </code>{" "}
                      in <code className="font-mono text-[13px]">.env.local</code> (or
                      Vercel project settings) and apply the SQL migration in{" "}
                      <code className="font-mono text-[13px] break-all">
                        supabase/migrations/
                      </code>
                      . You can use{" "}
                      <Link href="/demo" className="font-semibold text-neel underline">
                        Demo Mode
                      </Link>{" "}
                      immediately without credentials.
                    </p>
                  </div>
                </div>
              )}

              {/* Mode Switcher */}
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
                  className={`min-h-[42px] rounded-[4px] px-2.5 py-2 text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    mode === "signin"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <LogIn className="w-4 h-4 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Sign in</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => setMode("signup")}
                  className={`min-h-[42px] rounded-[4px] px-2.5 py-2 text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    mode === "signup"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Create account</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "forgot"}
                  onClick={() => setMode("forgot")}
                  className={`min-h-[42px] rounded-[4px] px-2.5 py-2 text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    mode === "forgot"
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  <KeyRound className="w-4 h-4 shrink-0 hidden sm:block" strokeWidth={2} aria-hidden="true" />
                  <span>Reset password</span>
                </button>
              </div>

              {/* Action Status Banner */}
              {activeState.status === "error" && activeState.message && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-sindoor bg-sindoor-soft px-4 py-3 text-[15px] font-medium text-sindoor-text flex items-start gap-2.5"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                  <span>{activeState.message}</span>
                </div>
              )}

              {activeState.status === "success" && activeState.message && (
                <div
                  role="status"
                  className="rounded-[6px] border border-tulsi bg-tulsi-soft px-4 py-3 text-[15px] font-medium text-ink flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-tulsi" strokeWidth={2} aria-hidden="true" />
                  <span>{activeState.message}</span>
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
                        className="text-[14px] font-medium text-sindoor-text"
                      >
                        {signInState.fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="signin-password"
                        className="text-[15px] font-semibold text-ink"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-[14px] font-semibold text-neel hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      id="signin-password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      aria-invalid={Boolean(signInState.fieldErrors?.password)}
                      aria-describedby={
                        signInState.fieldErrors?.password
                          ? "signin-password-error"
                          : undefined
                      }
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {signInState.fieldErrors?.password && (
                      <p
                        id="signin-password-error"
                        className="text-[14px] font-medium text-sindoor-text"
                      >
                        {signInState.fieldErrors.password[0]}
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
                        className="text-[14px] font-medium text-sindoor-text"
                      >
                        {signUpState.fieldErrors.displayName[0]}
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
                        className="text-[14px] font-medium text-sindoor-text"
                      >
                        {signUpState.fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="signup-password"
                        className="text-[15px] font-semibold text-ink"
                      >
                        Password
                      </label>
                      <input
                        id="signup-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        aria-invalid={Boolean(signUpState.fieldErrors?.password)}
                        aria-describedby="signup-password-help"
                        className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                      />
                      {signUpState.fieldErrors?.password ? (
                        <p className="text-[14px] font-medium text-sindoor-text">
                          {signUpState.fieldErrors.password[0]}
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
                      <input
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        aria-invalid={Boolean(
                          signUpState.fieldErrors?.confirmPassword
                        )}
                        className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                      />
                      {signUpState.fieldErrors?.confirmPassword && (
                        <p className="text-[14px] font-medium text-sindoor-text">
                          {signUpState.fieldErrors.confirmPassword[0]}
                        </p>
                      )}
                    </div>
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
                </form>
              )}

              {/* Password Recovery Form */}
              {mode === "forgot" && (
                <form action={resetDispatch} noValidate className="flex flex-col gap-4">
                  <p className="text-[15px] text-mist leading-[1.45]">
                    Enter your account email and, when Supabase email delivery is configured, we will send a password recovery link.
                  </p>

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
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="anita@example.com"
                      aria-invalid={Boolean(resetState.fieldErrors?.email)}
                      className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
                    />
                    {resetState.fieldErrors?.email && (
                      <p className="text-[14px] font-medium text-sindoor-text">
                        {resetState.fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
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
            </section>
          </div>
        </div>
      </main>

      {/* Safety Notice Footer */}
      <footer className="border-t border-line bg-kora mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 text-[13px] leading-[1.5] text-mist flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p>
            <strong className="font-semibold text-ink">Coordination only:</strong>{" "}
            Carey does not provide medical diagnosis, treatment advice, triage, or emergency support.
          </p>
          <p className="shrink-0">{BRAND.name} Authentication Foundation</p>
        </div>
      </footer>
    </div>
  );
}
