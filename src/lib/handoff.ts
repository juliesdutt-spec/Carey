import { formatDateDisplay, formatTimestampKolkata, getTodayInKolkata } from "./dates";
import type { CareCircleState, HandoffReport, HandoffTaskItem } from "./types";

/**
 * Deterministic Handoff builder (no LLM).
 * - Confirmed responsibility lists confirmed owners.
 * - Accepted-but-unconfirmed appear as "agreed, not yet confirmed in Carey".
 * - Offered, suggested, and none go under Needs clarification.
 */
export function buildHandoffReport(
  personId: string,
  startDate: string,
  endDate: string,
  state: CareCircleState,
  now: Date = new Date()
): HandoffReport {
  const person = state.people.find((p) => p.id === personId);
  const personName = person?.name ?? "Unknown";

  const activeUpdates = state.updates.filter((u) => {
    if (u.deleted) return false;
    if (u.personId !== personId) return false;
    const effectiveDate = u.eventDate ?? u.createdAt.slice(0, 10);
    return effectiveDate >= startDate && effectiveDate <= endDate;
  });

  const allPersonUpdates = state.updates.filter(
    (u) => !u.deleted && u.personId === personId
  );
  const updateMap = new Map(allPersonUpdates.map((u) => [u.id, u]));

  const personTasks = state.tasks.filter((t) => updateMap.has(t.updateId));

  const toItem = (t: (typeof personTasks)[number], note?: string): HandoffTaskItem => {
    const ownerName =
      state.members.find((m) => m.id === t.ownerId)?.name ?? null;
    return {
      task: t,
      update: updateMap.get(t.updateId)!,
      ownerName,
      note,
    };
  };

  const completed = personTasks
    .filter((t) => {
      if (t.status !== "completed") return false;
      const u = updateMap.get(t.updateId)!;
      const dt = t.dueDate ?? u.eventDate ?? u.createdAt.slice(0, 10);
      return dt >= startDate && dt <= endDate;
    })
    .map((t) => toItem(t));

  const pendingTasks = personTasks.filter((t) => t.status === "pending");
  const pending = pendingTasks.map((t) => toItem(t));

  const upcomingDeadlines = pendingTasks
    .filter((t) => t.dueDate !== null)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
    .map((t) => toItem(t));

  const confirmedResponsibility = pendingTasks
    .filter((t) => t.commitment === "confirmed" && t.ownerId !== null)
    .map((t) => toItem(t));

  const needsClarification: HandoffTaskItem[] = [];
  for (const t of pendingTasks) {
    if (t.commitment === "accepted") {
      needsClarification.push(
        toItem(t, "agreed, not yet confirmed in Carey")
      );
    } else if (
      t.commitment === "offered" ||
      t.commitment === "suggested" ||
      t.commitment === "none"
    ) {
      const reason =
        t.commitment === "offered"
          ? `${t.ownerId ? `${state.members.find((m) => m.id === t.ownerId)?.name ?? "Someone"} offered` : "Offered"}, not yet confirmed`
          : t.commitment === "suggested"
            ? `${t.ownerId ? `Suggested asking ${state.members.find((m) => m.id === t.ownerId)?.name ?? "someone"}` : "Suggested"}, not yet confirmed`
            : "No owner assigned yet";
      needsClarification.push(toItem(t, reason));
    } else if (t.ambiguities.length > 0) {
      needsClarification.push(toItem(t, t.ambiguities.join("; ")));
    }
  }

  return {
    personId,
    personName,
    startDate,
    endDate,
    generatedAt: now.toISOString(),
    whatHappened: activeUpdates.sort((a, b) =>
      a.createdAt < b.createdAt ? -1 : 1
    ),
    completed,
    pending,
    upcomingDeadlines,
    confirmedResponsibility,
    needsClarification,
  };
}

export function formatHandoffAsText(report: HandoffReport): string {
  const lines: string[] = [];
  lines.push(`CAREY CAREGIVER HANDOFF — ${report.personName.toUpperCase()}`);
  lines.push(
    `Range: ${formatDateDisplay(report.startDate)} to ${formatDateDisplay(report.endDate)}`
  );
  lines.push(`Generated: ${formatTimestampKolkata(report.generatedAt)}`);
  lines.push(
    `Note: Coordination summary only (not a clinical record). Generated from saved family updates.`
  );
  lines.push("");

  lines.push("WHAT HAPPENED");
  if (report.whatHappened.length === 0) {
    lines.push("- No updates recorded in this date range.");
  } else {
    for (const u of report.whatHappened) {
      lines.push(
        `- ${u.summary} (${u.eventDate ? formatDateDisplay(u.eventDate) : formatTimestampKolkata(u.createdAt)})`
      );
    }
  }
  lines.push("");

  lines.push("COMPLETED");
  if (report.completed.length === 0) {
    lines.push("- None recorded as completed in this range.");
  } else {
    for (const item of report.completed) {
      lines.push(
        `- ${item.task.title}${item.ownerName ? ` (${item.ownerName})` : ""}`
      );
    }
  }
  lines.push("");

  lines.push("PENDING");
  if (report.pending.length === 0) {
    lines.push("- No pending tasks.");
  } else {
    for (const item of report.pending) {
      const due = item.task.dueDate
        ? `due ${formatDateDisplay(item.task.dueDate)}`
        : item.task.dueDateText || "no due date";
      lines.push(`- ${item.task.title} (${due})`);
    }
  }
  lines.push("");

  lines.push("UPCOMING DEADLINES");
  if (report.upcomingDeadlines.length === 0) {
    lines.push("- No dated deadlines.");
  } else {
    for (const item of report.upcomingDeadlines) {
      lines.push(
        `- ${formatDateDisplay(item.task.dueDate)}: ${item.task.title}`
      );
    }
  }
  lines.push("");

  lines.push("CONFIRMED RESPONSIBILITY");
  if (report.confirmedResponsibility.length === 0) {
    lines.push("- No tasks confirmed in Carey yet.");
  } else {
    for (const item of report.confirmedResponsibility) {
      lines.push(`- ${item.ownerName}: ${item.task.title}`);
    }
  }
  lines.push("");

  lines.push("NEEDS CLARIFICATION");
  if (report.needsClarification.length === 0) {
    lines.push("- Nothing needing clarification.");
  } else {
    for (const item of report.needsClarification) {
      const ownerPart = item.ownerName ? ` [${item.ownerName}]` : "";
      const notePart = item.note ? ` — ${item.note}` : "";
      lines.push(`- ${item.task.title}${ownerPart}${notePart}`);
    }
  }

  return lines.join("\n");
}

export function getDefaultHandoffRange(todayIso: string = getTodayInKolkata()): {
  startDate: string;
  endDate: string;
} {
  const [y, m, d] = todayIso.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d - 14)).toISOString().slice(0, 10);
  return { startDate: start, endDate: todayIso };
}
