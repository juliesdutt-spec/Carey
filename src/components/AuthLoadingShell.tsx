import { BRAND } from "@/config/brand";
import { CareyLogo } from "./CareyLogo";

export function AuthLoadingShell({
  label = `Loading ${BRAND.name}…`,
}: {
  label?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 bg-kora text-ink">
      <CareyLogo variant="mark" size="lg" decorative />
      <p className="font-display text-xl font-semibold text-ink">{label}</p>
    </div>
  );
}
