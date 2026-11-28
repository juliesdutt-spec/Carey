import type { CommitmentLevel, Member, Person, Task } from "./types";

/**
 * Downgrade-only guard for extracted commitments:
 * - Extraction can never directly produce "confirmed" (only UI Confirm action can).
 * - If commitment !== "none", commitmentCue MUST be a non-empty verbatim substring
 *   of sourceText; otherwise commitment is downgraded to "none".
 */
export function enforceDowngradeOnlyGuard(
  commitment: CommitmentLevel,
  commitmentCue: string | null | undefined,
  sourceText: string
): {
  commitment: CommitmentLevel;
  commitmentCue: string;
  downgraded: boolean;
} {
  let effective: CommitmentLevel = commitment;
  let downgraded = false;

  if (effective === "confirmed") {
    effective = "accepted";
    downgraded = true;
  }

  const cue = (commitmentCue ?? "").trim();

  if (effective === "none") {
    return { commitment: "none", commitmentCue: "", downgraded };
  }

  if (!cue || !sourceText.includes(cue)) {
    return { commitment: "none", commitmentCue: "", downgraded: true };
  }

  return { commitment: effective, commitmentCue: cue, downgraded };
}

/**
 * Maps a raw person name/relation to a Person ID in the roster.
 */
export function mapPersonToRoster(
  rawName: string | null | undefined,
  people: Person[]
): { personId: string | null; flag: string | null } {
  const cleaned = (rawName ?? "").trim();
  if (!cleaned) {
    return { personId: null, flag: "Person cared for not specified" };
  }

  const lower = cleaned.toLowerCase();
  const match = people.find(
    (p) =>
      p.name.toLowerCase() === lower ||
      p.relation.toLowerCase() === lower ||
      (lower === "father" && p.name.toLowerCase() === "dad") ||
      (lower === "mother" && p.name.toLowerCase() === "mom") ||
      (lower === "papa" && p.name.toLowerCase() === "dad") ||
      (lower === "amma" && p.name.toLowerCase() === "mom")
  );

  if (!match) {
    return {
      personId: null,
      flag: `Name not in roster: "${cleaned}"`,
    };
  }

  return { personId: match.id, flag: null };
}

/**
 * Maps a raw member name to a Member ID in the roster.
 */
export function mapMemberToRoster(
  rawName: string | null | undefined,
  members: Member[]
): { memberId: string | null; flag: string | null } {
  const cleaned = (rawName ?? "").trim();
  if (!cleaned) {
    return { memberId: null, flag: null };
  }

  const lower = cleaned.toLowerCase();
  const match = members.find((m) => m.name.toLowerCase() === lower);

  if (!match) {
    return {
      memberId: null,
      flag: `Owner not in roster: "${cleaned}"`,
    };
  }

  return { memberId: match.id, flag: null };
}

/**
 * Returns true if a pending task still needs confirmation
 * (either not yet confirmed by owner/coordinator, or has unresolved ambiguities).
 */
export function taskNeedsConfirmation(task: Task): boolean {
  if (task.status === "completed") {
    return false;
  }
  return task.commitment !== "confirmed" || task.ambiguities.length > 0;
}

export function formatCommitmentLabel(commitment: CommitmentLevel): string {
  switch (commitment) {
    case "none":
      return "No owner";
    case "suggested":
      return "Suggested";
    case "offered":
      return "Offered (unconfirmed)";
    case "accepted":
      return "Agreed (not yet confirmed in Carey)";
    case "confirmed":
      return "Confirmed";
  }
}
