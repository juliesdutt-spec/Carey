import { Suspense } from "react";
import { AuthLoadingShell } from "@/components/AuthLoadingShell";
import { CareyApp } from "@/components/CareyApp";
import { requireAuthenticatedAccount } from "@/lib/supabase/dal";

async function AuthenticatedHome() {
  const account = await requireAuthenticatedAccount("/");
  return <CareyApp mode="authenticated" authAccount={account} />;
}

export default function Page() {
  return (
    <Suspense fallback={<AuthLoadingShell label="Verifying Carey session…" />}>
      <AuthenticatedHome />
    </Suspense>
  );
}
