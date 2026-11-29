import { Suspense } from "react";
import { AuthLoadingShell } from "@/components/AuthLoadingShell";
import { UpdatePasswordForm } from "@/components/UpdatePasswordForm";
import { requireAuthenticatedAccount } from "@/lib/supabase/dal";

async function UpdatePasswordGate() {
  const account = await requireAuthenticatedAccount("/auth/update-password");
  return <UpdatePasswordForm email={account.email} />;
}

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={<AuthLoadingShell label="Verifying recovery session…" />}>
      <UpdatePasswordGate />
    </Suspense>
  );
}
