"use client";

import { AlertCircle, ArrowLeft, Check, KeyRound } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  type AuthActionState,
  updatePasswordAction,
} from "@/app/actions/auth";
import { CareyLogo } from "./CareyLogo";
import { PasswordInput } from "./PasswordInput";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function UpdatePasswordForm({ email }: { email: string }) {
  const [state, dispatch, pending] = useActionState(
    updatePasswordAction,
    INITIAL_STATE
  );

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink">
      <header className="bg-card border-b border-line">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <Link href="/" aria-label="Back to Carey home">
            <CareyLogo variant="compact" size="sm" />
          </Link>
          <Link
            href="/"
            className="carey-btn carey-btn-secondary min-h-[40px] px-3 py-1.5 text-[14px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10">
        <section className="carey-surface p-6 flex flex-col gap-5">
          <div>
            <h1 className="font-display text-[26px] font-bold text-ink leading-[1.2]">
              Set a new password
            </h1>
            <p className="text-[15px] text-mist mt-1">
              Signed in as <strong className="text-ink break-all">{email}</strong>
            </p>
          </div>

          {state.status === "error" && state.message && (
            <div
              role="alert"
              className="rounded-[6px] border border-sindoor bg-sindoor-soft px-4 py-3 text-[15px] font-medium text-sindoor-text flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
              <span>{state.message}</span>
            </div>
          )}

          <form action={dispatch} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="text-[15px] font-semibold text-ink"
              >
                New password
              </label>
              <PasswordInput
                id="new-password"
                name="password"
                autoComplete="new-password"
                hasError={Boolean(state.fieldErrors?.password)}
                describedBy={
                  state.fieldErrors?.password
                    ? "new-password-error"
                    : "new-password-help"
                }
              />
              {state.fieldErrors?.password ? (
                <p
                  id="new-password-error"
                  className="text-[14px] font-medium text-sindoor-text"
                >
                  {state.fieldErrors.password[0]}
                </p>
              ) : (
                <p id="new-password-help" className="text-[13px] text-mist">
                  At least 8 characters with letters and a number.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-new-password"
                className="text-[15px] font-semibold text-ink"
              >
                Confirm new password
              </label>
              <PasswordInput
                id="confirm-new-password"
                name="confirmPassword"
                autoComplete="new-password"
                hasError={Boolean(state.fieldErrors?.confirmPassword)}
                describedBy={
                  state.fieldErrors?.confirmPassword
                    ? "confirm-new-password-error"
                    : undefined
                }
              />
              {state.fieldErrors?.confirmPassword && (
                <p
                  id="confirm-new-password-error"
                  className="text-[14px] font-medium text-sindoor-text"
                >
                  {state.fieldErrors.confirmPassword[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="carey-btn carey-btn-primary w-full mt-1"
            >
              {pending ? (
                <span>Updating password…</span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Update password</span>
                </>
              )}
            </button>
          </form>

          <p className="text-[13px] text-mist flex items-center gap-1.5">
            <Check className="w-4 h-4 text-tulsi shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>You will return to Carey Home immediately after updating.</span>
          </p>
        </section>
      </main>
    </div>
  );
}
