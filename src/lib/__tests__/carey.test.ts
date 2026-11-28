import { describe, expect, it } from "vitest";
import { enforceDowngradeOnlyGuard, mapMemberToRoster, mapPersonToRoster } from "../commitments";
import { resolveDatePhrase } from "../dates";
import { askDemo, extractDemo } from "../demo-parser";
import { buildHandoffReport, formatHandoffAsText } from "../handoff";
import { createSeedState } from "../seed";
import type { Task, Update } from "../types";

const TODAY = "2026-11-29"; // Sunday

describe("dates.ts — deterministic Asia/Kolkata resolution", () => {
  it("resolves today and tomorrow without confirm-date ambiguity", () => {
    expect(resolveDatePhrase("today", TODAY)).toEqual({
      date: "2026-11-29",
      ambiguities: [],
    });
    expect(resolveDatePhrase("tomorrow", TODAY)).toEqual({
      date: "2026-11-30",
      ambiguities: [],
    });
  });

  it("resolves weekday to next upcoming occurrence with confirm date ambiguity", () => {
    const res = resolveDatePhrase("on Saturday", TODAY);
    expect(res.date).toBe("2026-12-05");
    expect(res.ambiguities.some((a) => a.toLowerCase().includes("confirm date"))).toBe(true);
  });

  it("leaves unclear dates blank and flags them", () => {
    const res = resolveDatePhrase("next week sometime", TODAY);
    expect(res.date).toBeNull();
    expect(res.ambiguities.length).toBeGreaterThan(0);
  });
});

describe("commitments.ts — rules and downgrade-only guard", () => {
  it("downgrades commitment to none if commitmentCue is not a verbatim substring", () => {
    const res = enforceDowngradeOnlyGuard(
      "accepted",
      "definitely promised",
      "Ravi said he could take him."
    );
    expect(res.commitment).toBe("none");
    expect(res.commitmentCue).toBe("");
    expect(res.downgraded).toBe(true);
  });

  it("never allows extraction to produce confirmed directly", () => {
    const res = enforceDowngradeOnlyGuard(
      "confirmed",
      "has agreed",
      "Rahul has agreed to buy them tomorrow."
    );
    expect(res.commitment).toBe("accepted");
    expect(res.downgraded).toBe(true);
  });

  it("flags unknown people and members not in roster", () => {
    const state = createSeedState(TODAY);
    expect(mapPersonToRoster("Uncle", state.people).personId).toBeNull();
    expect(mapMemberToRoster("Vikram", state.members).memberId).toBeNull();
  });
});

describe("Carey end-to-end pure logic (Tests 1-7)", () => {
  it("Test 1: extracts clinic visit today, blood test due next Saturday (confirm date), Ravi offered", () => {
    const state = createSeedState(TODAY);
    const text =
      "I took Dad to the clinic today. The doctor asked for a blood test on Saturday. Ravi said he could take him.";
    const draft = extractDemo(text, TODAY, state.people, state.members);

    expect(draft.personId).toBe("person-dad");
    expect(draft.eventDate).toBe(TODAY);
    expect(draft.tasks.length).toBeGreaterThanOrEqual(2);

    const bloodTest = draft.tasks.find((t) =>
      t.title.toLowerCase().includes("blood test")
    );
    expect(bloodTest).toBeDefined();
    expect(bloodTest?.dueDate).toBe("2026-12-05");
    expect(
      bloodTest?.ambiguities.some((a) => a.toLowerCase().includes("confirm date"))
    ).toBe(true);
    expect(bloodTest?.status).toBe("pending");

    const raviTask = draft.tasks.find((t) => t.ownerId === "member-ravi");
    expect(raviTask).toBeDefined();
    expect(raviTask?.commitment).toBe("offered");
    expect(raviTask?.commitment).not.toBe("confirmed");
  });

  it("Test 2: extracts Mom medicines, Rahul accepted, due tomorrow, pending, no dosage", () => {
    const state = createSeedState(TODAY);
    const text =
      "Mom's medicines are running low. Rahul has agreed to buy them tomorrow.";
    const draft = extractDemo(text, TODAY, state.people, state.members);

    expect(draft.personId).toBe("person-mom");
    expect(draft.tasks.length).toBe(1);
    const task = draft.tasks[0];
    expect(task.title.toLowerCase()).toContain("medicines");
    expect(task.ownerId).toBe("member-rahul");
    expect(task.commitment).toBe("accepted");
    expect(task.dueDate).toBe("2026-11-30");
    expect(task.status).toBe("pending");
    expect(task.title).not.toMatch(/\d+\s*(mg|ml|tablet)/i);
  });

  it("Never assigns owner solely because someone is mentioned", () => {
    const state = createSeedState(TODAY);
    const text = "I spoke to Ravi about Dad's blood test on Saturday.";
    const draft = extractDemo(text, TODAY, state.people, state.members);
    for (const t of draft.tasks) {
      expect(t.ownerId).toBeNull();
      expect(t.commitment).toBe("none");
    }
  });

  it("Tests 3, 4, 5, 6: Ask Carey, Handoff, Mark done, and Delete propagate everywhere", () => {
    const state = createSeedState(TODAY);
    const text1 =
      "I took Dad to the clinic today. The doctor asked for a blood test on Saturday. Ravi said he could take him.";
    const draft1 = extractDemo(text1, TODAY, state.people, state.members);

    const upd1: Update = {
      id: "upd-test-1",
      personId: draft1.personId,
      speakerId: "member-anita",
      createdAt: `${TODAY}T10:00:00+05:30`,
      sourceText: text1,
      summary: draft1.summary,
      eventDate: draft1.eventDate,
      eventDateText: draft1.eventDateText,
      deleted: false,
    };

    const tasks1: Task[] = draft1.tasks.map((dt, idx) => ({
      id: `task-test-1-${idx}`,
      updateId: upd1.id,
      title: dt.title,
      dueDate: dt.dueDate,
      dueDateText: dt.dueDateText,
      ownerId: dt.ownerId,
      commitment: dt.commitment,
      commitmentCue: dt.commitmentCue,
      status: dt.status,
      ambiguities: dt.ambiguities,
      confirmedBy: null,
      confirmedAt: null,
    }));

    state.updates.push(upd1);
    state.tasks.push(...tasks1);

    // Test 3: Ask "What is pending for Dad?"
    const ask3 = askDemo(
      "What is pending for Dad?",
      state.updates,
      state.tasks,
      state.people,
      state.members
    );
    expect(ask3.found).toBe(true);
    expect(ask3.citationIds).toContain("upd-test-1");
    expect(ask3.answer.toLowerCase()).toContain("blood test");
    expect(ask3.answer.toLowerCase()).toContain("ravi");
    expect(ask3.answer.toLowerCase()).toContain("not yet confirmed");

    // Test 4: Ask "Did anyone book Dad's eye check-up?"
    const ask4 = askDemo(
      "Did anyone book Dad's eye check-up?",
      state.updates,
      state.tasks,
      state.people,
      state.members
    );
    expect(ask4.found).toBe(false);
    expect(ask4.citationIds).toEqual([]);
    expect(ask4.answer).toBe("No supporting update found in saved family records.");

    // Test 5: Dad handoff
    const handoff5 = buildHandoffReport(
      "person-dad",
      "2026-11-15",
      TODAY,
      state
    );
    expect(handoff5.whatHappened.some((u) => u.id === "upd-test-1")).toBe(true);
    expect(
      handoff5.pending.some((item) =>
        item.task.title.toLowerCase().includes("blood test")
      )
    ).toBe(true);
    expect(
      handoff5.needsClarification.some((item) => item.ownerName === "Ravi")
    ).toBe(true);
    expect(
      handoff5.completed.some((item) => item.update.id === "upd-test-1")
    ).toBe(false);
    const handoffTxt = formatHandoffAsText(handoff5);
    expect(handoffTxt).toContain("NEEDS CLARIFICATION");

    // Test 6: Mark blood test done, then delete upd-test-1
    const bloodTask = state.tasks.find(
      (t) =>
        t.updateId === "upd-test-1" &&
        t.title.toLowerCase().includes("blood test")
    )!;
    bloodTask.status = "completed";

    const handoffAfterDone = buildHandoffReport(
      "person-dad",
      "2026-11-15",
      TODAY,
      state
    );
    expect(
      handoffAfterDone.pending.some((i) => i.task.id === bloodTask.id)
    ).toBe(false);

    // Delete the record
    upd1.deleted = true;
    const askAfterDelete = askDemo(
      "What is pending for Dad?",
      state.updates,
      state.tasks,
      state.people,
      state.members
    );
    expect(askAfterDelete.found).toBe(false);

    const handoffAfterDelete = buildHandoffReport(
      "person-dad",
      "2026-11-15",
      TODAY,
      state
    );
    expect(
      handoffAfterDelete.whatHappened.some((u) => u.id === "upd-test-1")
    ).toBe(false);
  });
});
