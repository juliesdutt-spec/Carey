import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AuthLoadingShell } from "@/components/AuthLoadingShell";
import { CareyLogo } from "@/components/CareyLogo";

const REASON_MESSAGES: Record<string, string> = {
  unconfigured:
    "Supabase authentication is not configured in this environment yet.",
  unavailable:
    "Authentication service could not be reached. Please try again.",
  verification_failed:
    "This verification or password-recovery link has expired or is invalid. Request a new link from the sign-in screen.",
};

async function AuthErrorBody({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const description =
    (reason && REASON_MESSAGES[reason]) ||
    "We could not complete your authentication request. Please try signing in again.";

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink">
      <header className="bg-card border-b border-line">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <Link href="/login" aria-label="Carey sign in">
            <CareyLogo variant="primary" size="sm" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-12">
        <section className="carey-surface p-6 flex flex-col gap-4 border-l-4 border-l-sindoor">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-6 h-6 shrink-0 text-sindoor-text mt-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[24px] font-bold text-ink leading-[1.2]">
                Verification link could not be used
              </h1>
              <p className="text-[16px] text-mist leading-[1.5]">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/login" className="carey-btn carey-btn-primary px-4">
              <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Return to sign in</span>
            </Link>
            <Link href="/demo" className="carey-btn carey-btn-secondary px-4">
              Open Demo Mode
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  return (
    <Suspense fallback={<AuthLoadingShell label="Loading…" />}>
      <AuthErrorBody searchParams={searchParams} />
    </Suspense>
  );
}
