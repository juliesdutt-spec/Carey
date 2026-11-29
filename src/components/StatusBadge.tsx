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
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-tulsi bg-tulsi px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-card">
        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone bg-neel-soft px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
      <Clock className="w-3.5 h-3.5 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}

export function NeedsConfirmationBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone border-l-[3px] border-l-haldi bg-haldi-soft px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
      <HelpCircle className="w-3.5 h-3.5 shrink-0 text-ink" strokeWidth={2} aria-hidden="true" />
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
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-tulsi bg-tulsi px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-card">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "accepted") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone bg-neel-soft px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
        <Clock className="w-3.5 h-3.5 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "offered") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone border-l-[3px] border-l-haldi bg-haldi-soft px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
        <HandHelping className="w-3.5 h-3.5 shrink-0 text-ink" strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (commitment === "suggested") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone bg-haldi-soft px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-ink" strokeWidth={2} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone bg-kora px-2.5 py-1 text-[13px] font-semibold leading-[1.3] text-ink">
      <UserMinus className="w-3.5 h-3.5 shrink-0 text-mist" strokeWidth={2} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
