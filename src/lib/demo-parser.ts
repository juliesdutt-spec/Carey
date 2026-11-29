import {
  enforceDowngradeOnlyGuard,
  mapMemberToRoster,
  mapPersonToRoster,
} from "./commitments";
import { formatDateDisplay, formatTimestampKolkata, resolveDatePhrase } from "./dates";
import type {
  AskResult,
  CommitmentLevel,
  ExtractedTaskDraft,
  ExtractionDraft,
  Member,
  Person,
  Task,
  TaskStatus,
  Update,
} from "./types";

const DATE_PHRASE_RE =
  /\b(day after tomorrow|today|tomorrow|yesterday|(?:next\s+|on\s+|this\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)|\d{4}-\d{2}-\d{2})\b/i;

const ACTION_VERBS_RE =
  /\b(asked for|need(?:s)? to|need(?:s)?|book|schedule|buy|get|bring|take|pick up|drop|collect|check|refill|pay|call|arrange|blood test|scan|x-ray|xray|medicines?|appointment|test|checkup|check-up|visit)\b/i;

const COMPLETED_CUE_RE =
  /\b(already\s+(?:done|bought|booked|completed|paid|collected|picked up)|completed|finished)\b/i;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function detectPersonInText(
  text: string,
  people: Person[]
): { personId: string | null; personNameRaw: string | null; flag: string | null } {
  for (const p of people) {
    const re = new RegExp(`\\b${escapeRegExp(p.name)}\\b`, "i");
    if (re.test(text)) {
      return { personId: p.id, personNameRaw: p.name, flag: null };
    }
  }
  const aliasMatch = text.match(/\b(father|mother|papa|amma)\b/i);
  if (aliasMatch) {
    const mapped = mapPersonToRoster(aliasMatch[1], people);
    return {
      personId: mapped.personId,
      personNameRaw: aliasMatch[1],
      flag: mapped.flag,
    };
  }
  return {
    personId: null,
    personNameRaw: null,
    flag: "Person cared for not clearly mentioned",
  };
}

function detectCommitmentInSentence(
  sentence: string,
  members: Member[]
): {
  ownerId: string | null;
  ownerNameRaw: string | null;
  commitment: CommitmentLevel;
  commitmentCue: string;
  flag: string | null;
} {
  // Find any member name mentioned in the sentence
  let matchedMember: Member | null = null;
  for (const m of members) {
    const re = new RegExp(`\\b${escapeRegExp(m.name)}\\b`, "i");
    if (re.test(sentence)) {
      matchedMember = m;
      break;
    }
  }

  // Check commitment cues in order of specificity
  const acceptedMatch = sentence.match(/\b(has agreed|have agreed|agreed|will)\b/i);
  const offeredMatch = sentence.match(
    /\b(offered to|(?:could|can|might)\s+(?:take|buy|get|bring|do|help|go|pick|drop|book|schedule|handle|collect)|could|can|might)\b/i
  );
  const suggestedMatch = sentence.match(/\b(should ask|ask)\b/i);

  let commitment: CommitmentLevel = "none";
  let commitmentCue = "";

  if (acceptedMatch) {
    commitment = "accepted";
    commitmentCue = acceptedMatch[0];
  } else if (offeredMatch) {
    commitment = "offered";
    commitmentCue = offeredMatch[0];
  } else if (suggestedMatch) {
    commitment = "suggested";
    commitmentCue = suggestedMatch[0];
  }

  // Rule: Never assign an owner solely because someone is mentioned without a commitment cue
  if (commitment === "none") {
    return {
      ownerId: null,
      ownerNameRaw: null,
      commitment: "none",
      commitmentCue: "",
      flag: null,
    };
  }

  if (!matchedMember) {
    // Check if there's a capitalized name we don't recognize after "ask" or before cue
    const unknownAfterAsk = sentence.match(/\bshould ask\s+([A-Z][a-z]+)\b/);
    const unknownBeforeCue = sentence.match(
      /\b([A-Z][a-z]+)\s+(?:has agreed|agreed|will|said|could|can|might)\b/
    );
    const rawName = unknownAfterAsk?.[1] ?? unknownBeforeCue?.[1] ?? null;
    const mapped = mapMemberToRoster(rawName, members);
    return {
      ownerId: mapped.memberId,
      ownerNameRaw: rawName,
      commitment,
      commitmentCue,
      flag: mapped.flag,
    };
  }

  return {
    ownerId: matchedMember.id,
    ownerNameRaw: matchedMember.name,
    commitment,
    commitmentCue,
    flag: null,
  };
}

function cleanTaskTitle(sentence: string): string {
  // Produce a concise, readable task title without inventing details
  const title = sentence.trim().replace(/[.!?]+$/, "");

  const askedForMatch = title.match(/\basked for\s+(?:a|an|the)?\s*(.+?)(?:\s+(?:on|by|before|for)\s+(?:today|tomorrow|yesterday|next\s+\w+|on\s+\w+|sunday|monday|tuesday|wednesday|thursday|friday|saturday))?$/i);
  if (askedForMatch && askedForMatch[1]) {
    const item = askedForMatch[1].trim();
    return item.charAt(0).toUpperCase() + item.slice(1);
  }

  const agreedMatch = title.match(
    /\b(?:has agreed|have agreed|agreed|will|could|can|might)\s+(?:to\s+)?(.+?)(?:\s+(?:today|tomorrow|yesterday|(?:next|on|this)\s+(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)))?$/i
  );
  if (agreedMatch && agreedMatch[1]) {
    let action = agreedMatch[1].trim();
    if (/^buy them$/i.test(action)) {
      action = "Buy medicines";
    } else if (/^take him$/i.test(action) || /^take her$/i.test(action)) {
      action = "Take parent (transport)";
    }
    return action.charAt(0).toUpperCase() + action.slice(1);
  }

  return title;
}

/**
 * Deterministic Demo-mode extractor.
 * Parses person, event summary, event date, and tasks with commitment cues & dates.
 */
export function extractDemo(
  sourceText: string,
  todayIso: string,
  people: Person[],
  members: Member[],
  fallbackReason?: string
): ExtractionDraft {
  const sentences = splitSentences(sourceText);
  const personMatch = detectPersonInText(sourceText, people);
  const ambiguities: string[] = [];
  if (personMatch.flag) {
    ambiguities.push(personMatch.flag);
  }

  // Event summary & date from first sentence (or whole text)
  const firstSentence = sentences[0] ?? sourceText.trim();
  const firstDateMatch = firstSentence.match(DATE_PHRASE_RE);
  const eventDateText = firstDateMatch ? firstDateMatch[0] : "";
  const resolvedEventDate = resolveDatePhrase(eventDateText, todayIso);

  const tasks: ExtractedTaskDraft[] = [];
  let lastDueDateText = "";

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const hasAction = ACTION_VERBS_RE.test(s);
    const comm = detectCommitmentInSentence(s, members);

    // Skip pure past-event narrative sentence unless it contains a commitment or explicit future/pending action
    const isPureEventReport =
      i === 0 &&
      /\b(took|visited|went to|had a|saw the doctor)\b/i.test(s) &&
      comm.commitment === "none" &&
      !/\b(asked for|need|buy|book|schedule)\b/i.test(s);

    if (isPureEventReport) {
      continue;
    }

    if (!hasAction && comm.commitment === "none") {
      continue;
    }

    // If sentence is just "Mom's medicines are running low." (problem statement) and next sentence has the action, skip creating a duplicate task for the problem statement
    if (
      /\brunning low\b/i.test(s) &&
      comm.commitment === "none" &&
      sentences[i + 1] &&
      ACTION_VERBS_RE.test(sentences[i + 1])
    ) {
      continue;
    }

    const dateMatch = s.match(DATE_PHRASE_RE);
    const dueDateText = dateMatch
      ? dateMatch[0]
      : comm.commitment !== "none" && lastDueDateText
        ? lastDueDateText
        : "";

    if (dateMatch) {
      lastDueDateText = dateMatch[0];
    }

    const resolvedDue = resolveDatePhrase(dueDateText, todayIso);
    const guarded = enforceDowngradeOnlyGuard(
      comm.commitment,
      comm.commitmentCue,
      sourceText
    );

    const status: TaskStatus = COMPLETED_CUE_RE.test(s) ? "completed" : "pending";
    const taskAmbiguities = [...resolvedDue.ambiguities];
    if (comm.flag) {
      taskAmbiguities.push(comm.flag);
    }

    let title = cleanTaskTitle(s);
    // Contextualize "Buy medicines" if earlier sentence mentioned medicines
    if (
      /^buy medicines$/i.test(title) &&
      personMatch.personNameRaw &&
      !/mom|dad/i.test(title)
    ) {
      title = `Buy ${personMatch.personNameRaw}'s medicines`;
    }
    // Contextualize "Take parent (transport)" if earlier task was blood test / clinic
    if (
      /^take parent \(transport\)$/i.test(title) &&
      tasks.length > 0
    ) {
      title = `Take ${personMatch.personNameRaw ?? "parent"} for ${tasks[tasks.length - 1].title.toLowerCase()}`;
    }

    tasks.push({
      title,
      dueDateText,
      dueDate: resolvedDue.date,
      ownerId: guarded.commitment === "none" ? null : comm.ownerId,
      ownerNameRaw: comm.ownerNameRaw,
      commitment: guarded.commitment,
      commitmentCue: guarded.commitmentCue,
      status,
      ambiguities: taskAmbiguities,
    });
  }

  return {
    personId: personMatch.personId,
    personNameRaw: personMatch.personNameRaw,
    summary: firstSentence.replace(/[.!?]+$/, ""),
    eventDateText,
    eventDate: resolvedEventDate.date,
    tasks,
    ambiguities,
    mode: "demo",
    fallbackReason,
  };
}

const STOP_WORDS = new Set([
  "what",
  "is",
  "are",
  "was",
  "were",
  "did",
  "do",
  "does",
  "anyone",
  "any",
  "the",
  "a",
  "an",
  "for",
  "to",
  "of",
  "in",
  "on",
  "about",
  "has",
  "have",
  "who",
  "when",
  "where",
  "how",
  "still",
  "yet",
  "please",
  "tell",
  "me",
  "carey",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * Deterministic Demo-mode Q&A retrieval over non-deleted saved records.
 * Never returns canned answers; reflects all edits and deletions.
 */
export function askDemo(
  question: string,
  updates: Update[],
  tasks: Task[],
  people: Person[],
  members: Member[],
  fallbackReason?: string
): AskResult {
  const activeUpdates = updates.filter((u) => !u.deleted);
  const activeUpdateMap = new Map(activeUpdates.map((u) => [u.id, u]));
  const activeTasks = tasks.filter((t) => activeUpdateMap.has(t.updateId));

  const qLower = question.toLowerCase();
  const targetPerson = people.find((p) =>
    new RegExp(`\\b${escapeRegExp(p.name)}\\b`, "i").test(qLower)
  );

  const wantsPending = /\b(pending|todo|to-do|due|upcoming|left|open|unconfirmed)\b/i.test(qLower);
  const wantsCompleted = /\b(completed|done|finished)\b/i.test(qLower);

  const personNamesLower = new Set(people.map((p) => p.name.toLowerCase()));
  const statusWords = new Set([
    "pending",
    "todo",
    "due",
    "upcoming",
    "left",
    "open",
    "unconfirmed",
    "completed",
    "done",
    "finished",
  ]);

  const topicTokens = tokenize(question).filter(
    (t) => !personNamesLower.has(t) && !statusWords.has(t)
  );

  // Filter updates by person if specified
  const candidateUpdates = targetPerson
    ? activeUpdates.filter((u) => u.personId === targetPerson.id)
    : activeUpdates;

  const candidateTasks = activeTasks.filter((t) => {
    const u = activeUpdateMap.get(t.updateId);
    if (!u) return false;
    if (targetPerson && u.personId !== targetPerson.id) return false;
    if (wantsPending && t.status !== "pending") return false;
    if (wantsCompleted && t.status !== "completed") return false;
    return true;
  });

  // Case A: General status query like "What is pending for Dad?"
  if ((wantsPending || wantsCompleted) && topicTokens.length === 0) {
    if (candidateTasks.length === 0) {
      return {
        found: false,
        answer: "No supporting update found in saved family records.",
        citationIds: [],
        uncertainty: targetPerson
          ? `No ${wantsPending ? "pending" : "completed"} tasks found for ${targetPerson.name}.`
          : "No matching tasks found in saved records.",
        mode: "demo",
        fallbackReason,
      };
    }

    const citationIds = Array.from(
      new Set(candidateTasks.map((t) => t.updateId))
    );
    const lines = candidateTasks.map((t) => {
      const owner = members.find((m) => m.id === t.ownerId)?.name ?? null;
      const dueStr = t.dueDate
        ? `due ${formatDateDisplay(t.dueDate)}`
        : t.dueDateText
          ? `due "${t.dueDateText}" (date unclear)`
          : "no due date";
      const commStr =
        t.commitment === "confirmed"
          ? `confirmed by ${owner ?? "coordinator"}`
          : owner
            ? `${owner} ${t.commitment} (not yet confirmed in Carey)`
            : "no confirmed owner";
      const u = activeUpdateMap.get(t.updateId)!;
      return `- ${t.title} (${dueStr}; ${commStr}) — from ${formatTimestampKolkata(u.createdAt)}`;
    });

    const unconfirmedCount = candidateTasks.filter(
      (t) => t.status === "pending" && t.commitment !== "confirmed"
    ).length;

    return {
      found: true,
      answer: `${wantsPending ? "Pending" : "Completed"} items${targetPerson ? ` for ${targetPerson.name}` : ""}:\n${lines.join("\n")}`,
      citationIds,
      uncertainty:
        unconfirmedCount > 0
          ? `${unconfirmedCount} item(s) still need confirmation in Carey.`
          : "",
      mode: "demo",
      fallbackReason,
    };
  }

  // Case B: Specific topic query (e.g., "Did anyone book Dad's eye check-up?")
  const matchedUpdateIds = new Set<string>();
  const matchedTaskLines: string[] = [];

  for (const t of candidateTasks) {
    const u = activeUpdateMap.get(t.updateId)!;
    const combined = `${t.title} ${u.summary} ${u.sourceText}`.toLowerCase();
    const hits = topicTokens.filter((tok) => combined.includes(tok));
    if (topicTokens.length > 0 && hits.length >= Math.min(2, topicTokens.length)) {
      matchedUpdateIds.add(u.id);
      const owner = members.find((m) => m.id === t.ownerId)?.name ?? null;
      const dueStr = t.dueDate ? `due ${formatDateDisplay(t.dueDate)}` : "no due date";
      matchedTaskLines.push(
        `- ${t.title} (${t.status}, ${dueStr}, ${owner ? `${owner} ${t.commitment}` : "no owner"})`
      );
    }
  }

  for (const u of candidateUpdates) {
    const combined = `${u.summary} ${u.sourceText}`.toLowerCase();
    const hits = topicTokens.filter((tok) => combined.includes(tok));
    if (topicTokens.length > 0 && hits.length >= Math.min(2, topicTokens.length)) {
      matchedUpdateIds.add(u.id);
    }
  }

  if (matchedUpdateIds.size === 0) {
    return {
      found: false,
      answer: "No supporting update found in saved family records.",
      citationIds: [],
      uncertainty:
        "No saved record mentions this topic. Check Timeline or add a new update if this happened offline.",
      mode: "demo",
      fallbackReason,
    };
  }

  const citationIds = Array.from(matchedUpdateIds);
  const summaryLines = citationIds.map((id) => {
    const u = activeUpdateMap.get(id)!;
    return `- "${u.summary}" (${formatTimestampKolkata(u.createdAt)})`;
  });

  return {
    found: true,
    answer:
      matchedTaskLines.length > 0
        ? `Found in saved records:\n${matchedTaskLines.join("\n")}`
        : `Found in saved updates:\n${summaryLines.join("\n")}`,
    citationIds,
    uncertainty: "",
    mode: "demo",
    fallbackReason,
  };
}
