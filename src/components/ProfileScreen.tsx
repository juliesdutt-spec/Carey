"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { signOutAction } from "@/app/actions/auth";
import {
  type ProfileActionState,
  updateProfileDisplayNameAction,
} from "@/app/actions/profile";
import { formatTimestampKolkata } from "@/lib/dates";
import type { AuthenticatedAccount } from "@/lib/supabase/types";
import { CareyLogo } from "./CareyLogo";

export function ProfileScreen({ account }: { account: AuthenticatedAccount }) {
  const initialState: ProfileActionState = {
    status: "idle",
    displayName: account.displayName,
  };

  const [state, dispatch, pending] = useActionState(
    updateProfileDisplayNameAction,
    initialState
  );

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink">
      <header className="bg-card border-b border-line">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Carey home">
              <CareyLogo variant="compact" size="sm" />
            </Link>
            <span className="h-5 w-px bg-line hidden sm:block" aria-hidden="true" />
            <h1 className="font-display text-[20px] font-bold text-ink">
              Account &amp; Profile
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="carey-btn carey-btn-secondary min-h-[40px] px-3 py-1.5 text-[14px]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Care Circle Home</span>
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="carey-btn carey-btn-secondary min-h-[40px] px-3 py-1.5 text-[14px] bg-kora"
              >
                <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Log out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <section className="carey-surface p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-line">
            <div className="flex items-center gap-2.5">
              <User className="w-5 h-5 text-neel shrink-0" strokeWidth={2} aria-hidden="true" />
              <h2 className="font-display text-[22px] font-bold text-ink">
                Your caregiver profile
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-tulsi bg-tulsi-soft px-2.5 py-1 text-[13px] font-semibold text-ink">
              <ShieldCheck className="w-4 h-4 text-tulsi shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Protected by RLS</span>
            </span>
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

          {state.status === "success" && state.message && (
            <div
              role="status"
              className="rounded-[6px] border border-tulsi bg-tulsi-soft px-4 py-3 text-[15px] font-medium text-ink flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-tulsi" strokeWidth={2} aria-hidden="true" />
              <span>{state.message}</span>
            </div>
          )}

          <form action={dispatch} className="flex flex-col gap-4 max-w-lg">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-display-name"
                className="text-[15px] font-semibold text-ink"
              >
                Display name
              </label>
              <input
                id="profile-display-name"
                name="displayName"
                type="text"
                required
                defaultValue={state.displayName ?? account.displayName}
                aria-invalid={Boolean(state.fieldErrors?.displayName)}
                className="carey-control min-h-[44px] px-3.5 py-2.5 text-[16px]"
              />
              {state.fieldErrors?.displayName && (
                <p className="text-[14px] font-medium text-sindoor-text">
                  {state.fieldErrors.displayName[0]}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-mist">
                  Email address
                </span>
                <span className="text-[15px] font-medium text-ink break-all">
                  {account.email}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-mist">
                  Profile created
                </span>
                <span className="text-[15px] font-medium text-ink">
                  {formatTimestampKolkata(account.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={pending}
                className="carey-btn carey-btn-primary px-5"
              >
                {pending ? "Saving…" : "Save display name"}
              </button>
              <Link
                href="/auth/update-password"
                className="carey-btn carey-btn-secondary px-4 text-[15px]"
              >
                <KeyRound className="w-4 h-4 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
                <span>Change password</span>
              </Link>
            </div>
          </form>
        </section>

        <section className="rounded-[8px] border border-stone bg-card p-5 text-[14px] text-mist leading-[1.5]">
          <strong className="font-semibold text-ink">Security &amp; roadmap scope:</strong>{" "}
          Your profile record is stored in PostgreSQL with Row Level Security scoped strictly to your authenticated user ID. Shared family-circle database synchronization will be added in a subsequent milestone; care notes in this build still reside locally in browser <code className="font-mono text-[13px]">localStorage</code>.
        </section>
      </main>
    </div>
  );
}
