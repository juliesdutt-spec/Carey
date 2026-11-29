import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthLoadingShell } from "@/components/AuthLoadingShell";
import { AuthScreen } from "@/components/AuthScreen";
import { sanitizeNextPath } from "@/lib/auth/validation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedAccount } from "@/lib/supabase/dal";

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const safeNext = sanitizeNextPath(params.next, "/");
  const account = await getAuthenticatedAccount();

  if (account) {
    redirect(safeNext);
  }

  return (
    <AuthScreen
      supabaseConfigured={isSupabaseConfigured()}
      nextPath={safeNext}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthLoadingShell label="Preparing sign in…" />}>
      <LoginGate searchParams={searchParams} />
    </Suspense>
  );
}
