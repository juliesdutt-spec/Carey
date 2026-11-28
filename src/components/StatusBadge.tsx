"use client";

import {
  Check,
  Clock,
  HandHelping,
  HelpCircle,
  ShieldCheck,
  UserMinus,
} from "lucide-react";
import { formatCommitmentLabel } from "@/lib/commitments";
import type { CommitmentLevel, TaskStatus } from "@/lib/types";

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-tulsi px-2.5 py-1 text-sm font-semibold text-card">
        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-neel-soft border border-stone px-2.5 py-1 text-sm font-semibold text-ink">
      <Clock className="w-4 h-4 shrink-0 text-neel" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}

export function NeedsConfirmationBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-haldi-soft border border-stone border-l-4 border-l-haldi px-2.5 py-1 text-sm font-semibold text-ink">
      <HelpCircle className="w-4 h-4 shrink-0 text-ink" aria-hidden="true" />
      <span>Needs confirmation</span>
    </span>
  );
}

export function CommitmentBadge({
  commitment,
  ownerName,
}: {
  commitment: CommitmentLevel;
  ownerName?: string | null;
}) {
  const prefix = ownerName ? `${ownerName}: ` : "";
  const label = `${prefix}${formatCommitmentLabel(commitment)}`;

  if (commitment === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-tulsi px-2.5 py-1 text-sm font-semibold text-card">
        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "accepted") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-neel-soft border border-stone px-2.5 py-1 text-sm font-semibold text-ink">
        <Clock className="w-4 h-4 shrink-0 text-neel" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "offered") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-haldi-soft border border-stone border-l-4 border-l-haldi px-2.5 py-1 text-sm font-semibold text-ink">
        <HandHelping className="w-4 h-4 shrink-0 text-ink" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "suggested") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-haldi-soft border border-stone px-2.5 py-1 text-sm font-semibold text-ink">
        <HelpCircle className="w-4 h-4 shrink-0 text-ink" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-kora border border-stone px-2.5 py-1 text-sm font-semibold text-ink">
      <UserMinus className="w-4 h-4 shrink-0 text-mist" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
