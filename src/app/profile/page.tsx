import { Suspense } from "react";
import { AuthLoadingShell } from "@/components/AuthLoadingShell";
import { ProfileScreen } from "@/components/ProfileScreen";
import { requireAuthenticatedAccount } from "@/lib/supabase/dal";

async function AuthenticatedProfile() {
  const account = await requireAuthenticatedAccount("/profile");
  return <ProfileScreen account={account} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<AuthLoadingShell label="Loading profile…" />}>
      <AuthenticatedProfile />
    </Suspense>
  );
}
