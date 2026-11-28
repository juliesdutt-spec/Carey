import { addDays, getTodayInKolkata } from "./dates";
import type { CareCircleState } from "./types";

export function createSeedState(todayIso: string = getTodayInKolkata()): CareCircleState {
  const date14 = addDays(todayIso, -14);
  const date9 = addDays(todayIso, -9);
  const date4 = addDays(todayIso, -4);

  return {
    circleName: "The Rao family",
    people: [
      { id: "person-dad", name: "Dad", relation: "Father" },
      { id: "person-mom", name: "Mom", relation: "Mother" },
    ],
    members: [
      {
        id: "member-anita",
        name: "Anita",
        role: "Primary caregiver",
        isCoordinator: true,
      },
      { id: "member-ravi", name: "Ravi", role: "Son" },
      { id: "member-rahul", name: "Rahul", role: "Son" },
    ],
    activeMemberId: "member-anita",
    selectedPersonId: "person-dad",
    updates: [
      {
        id: "seed-upd-1",
        personId: "person-dad",
        speakerId: "member-anita",
        createdAt: `${date14}T11:30:00+05:30`,
        sourceText:
          "Took Dad to the neighbourhood clinic two weeks ago for his routine check-in. Consultation is already completed.",
        summary: "Dad's routine clinic check-in (completed)",
        eventDate: date14,
        eventDateText: "two weeks ago",
        deleted: false,
      },
      {
        id: "seed-upd-2",
        personId: "person-mom",
        speakerId: "member-ravi",
        createdAt: `${date9}T16:15:00+05:30`,
        sourceText:
          "Accompanied Mom to her physiotherapy session. Ravi paid the clinic fee and it is already completed.",
        summary: "Mom's physiotherapy session (completed)",
        eventDate: date9,
        eventDateText: "9 days ago",
        deleted: false,
      },
      {
        id: "seed-upd-3",
        personId: "person-dad",
        speakerId: "member-anita",
        createdAt: `${date4}T18:00:00+05:30`,
        sourceText:
          "Anita picked up Dad's monthly pharmacy refill from the chemist. Already completed.",
        summary: "Dad's monthly pharmacy refill picked up",
        eventDate: date4,
        eventDateText: "4 days ago",
        deleted: false,
      },
    ],
    tasks: [
      {
        id: "seed-task-1",
        updateId: "seed-upd-1",
        title: "Attend routine clinic check-in",
        dueDate: date14,
        dueDateText: "two weeks ago",
        ownerId: "member-anita",
        commitment: "confirmed",
        commitmentCue: "Took Dad",
        status: "completed",
        ambiguities: [],
        confirmedBy: "member-anita",
        confirmedAt: `${date14}T11:35:00+05:30`,
      },
      {
        id: "seed-task-2",
        updateId: "seed-upd-2",
        title: "Physiotherapy visit and fee payment",
        dueDate: date9,
        dueDateText: "9 days ago",
        ownerId: "member-ravi",
        commitment: "confirmed",
        commitmentCue: "Ravi paid",
        status: "completed",
        ambiguities: [],
        confirmedBy: "member-ravi",
        confirmedAt: `${date9}T16:20:00+05:30`,
      },
      {
        id: "seed-task-3",
        updateId: "seed-upd-3",
        title: "Pick up monthly pharmacy refill",
        dueDate: date4,
        dueDateText: "4 days ago",
        ownerId: "member-anita",
        commitment: "confirmed",
        commitmentCue: "Anita picked up",
        status: "completed",
        ambiguities: [],
        confirmedBy: "member-anita",
        confirmedAt: `${date4}T18:05:00+05:30`,
      },
    ],
  };
}
