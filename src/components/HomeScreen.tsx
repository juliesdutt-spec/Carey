"use client";

import {
  ArrowRight,
  Calendar,
  Check,
  ClipboardList,
  Clock,
  HelpCircle,
  MessageSquareText,
  PlusCircle,
} from "lucide-react";
import {
  formatCommitmentLabel,
  taskNeedsConfirmation,
} from "@/lib/commitments";
import {
  formatDateDisplay,
  formatTimestampKolkata,
  getTodayInKolkata,
} from "@/lib/dates";
import type { CareCircleState } from "@/lib/types";
import { NeedsConfirmationBadge, TaskStatusBadge } from "./StatusBadge";

export type NavTab = "home" | "add" | "timeline" | "ask" | "handoff";

interface HomeScreenProps {
  state: CareCircleState;
  onSelectPerson: (personId: string) => void;
  onNavigate: (tab: NavTab, highlightUpdateId?: string) => void;
}

export function HomeScreen({
  state,
  onSelectPerson,
  onNavigate,
}: HomeScreenProps) {
  const todayIso = getTodayInKolkata();
  const selectedPerson =
    state.people.find((p) => p.id === state.selectedPersonId) ??
    state.people[0];

  const activeUpdates = state.updates
    .filter((u) => !u.deleted && u.personId === selectedPerson.id)
    .sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));

  const updateMap = new Map(activeUpdates.map((u) => [u.id, u]));
  const personTasks = state.tasks.filter((t) => updateMap.has(t.updateId));

  const pendingTasks = personTasks.filter((t) => t.status === "pending");
  const upcomingDeadlines = pendingTasks
    .filter((t) => t.dueDate !== null)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1));
  const needsConfirmation = pendingTasks.filter(taskNeedsConfirmation);

  return (
    <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-7">
      {/* 1. Calm Family Overview Strip (Answers: Who am I viewing? + Primary Action) */}
      <section
        aria-label="Family overview"
        className="carey-surface p-5 sm:p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[14px] text-mist leading-[1.4]">
              <span className="font-semibold text-ink">{state.circleName}</span>
              <span aria-hidden="true">·</span>
              <span>Today: {formatDateDisplay(todayIso)} (IST)</span>
            </div>
            <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-ink leading-[1.15]">
              Care overview for {selectedPerson.name}
            </h2>
          </div>

          {/* Primary + Secondary Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("add")}
              className="carey-btn carey-btn-primary px-4"
            >
              <PlusCircle className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Add update</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("ask")}
              className="carey-btn carey-btn-secondary px-4"
            >
              <MessageSquareText className="w-4 h-4 shrink-0 text-neel" strokeWidth={1.9} aria-hidden="true" />
              <span>Ask Carey</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("handoff")}
              className="carey-btn carey-btn-secondary px-4"
            >
              <ClipboardList className="w-4 h-4 shrink-0 text-neel" strokeWidth={1.9} aria-hidden="true" />
              <span>Handoff</span>
            </button>
          </div>
        </div>

        {/* Integrated Caring-for Segmented Selector */}
        <div className="pt-4 border-t border-line flex flex-wrap items-center gap-3">
          <span className="text-[15px] font-semibold text-mist">
            Caring for:
          </span>
          <div
            className="inline-flex rounded-[6px] border border-stone bg-kora p-1 gap-1"
            role="group"
            aria-label="Person cared for"
          >
            {state.people.map((person) => {
              const active = person.id === selectedPerson.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPerson(person.id)}
                  className={`min-h-[38px] rounded-[4px] px-4 py-1.5 text-[15px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-ink text-card"
                      : "bg-transparent text-ink hover:bg-card"
                  }`}
                >
                  {person.name}
                </button>
              );
            })}
          </div>
          <span className="text-[14px] text-mist">
            Showing saved notes and tasks for {selectedPerson.name}
          </span>
        </div>
      </section>

      {/* 2. What Requires Attention? */}
      <section aria-label="Items needing attention" className="flex flex-col gap-4">
        {/* Needs Confirmation */}
        {needsConfirmation.length === 0 ? (
          <div className="rounded-[8px] border border-stone bg-card px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <HelpCircle
                className="w-5 h-5 shrink-0 text-mist"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span className="text-[16px] font-semibold text-ink">
                Needs confirmation (0)
              </span>
              <span className="text-[15px] text-mist">
                Nothing waiting for confirmation for {selectedPerson.name}.
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-[8px] border border-stone border-l-4 border-l-haldi bg-haldi-soft p-5 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <HelpCircle
                  className="w-5 h-5 shrink-0 text-ink"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <h3 className="font-display text-[20px] font-bold text-ink leading-[1.2]">
                  Needs confirmation ({needsConfirmation.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("timeline")}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-stone bg-card px-3 py-1.5 text-[14px] font-semibold text-neel hover:bg-neel-soft cursor-pointer"
              >
                <span>Review in Timeline</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <p className="text-[15px] text-ink leading-[1.45]">
              Offers, suggested dates, or unassigned tasks that still need a family member to confirm.
            </p>
            <ul className="flex flex-col gap-2.5">
              {needsConfirmation.map((t) => {
                const owner = state.members.find(
                  (m) => m.id === t.ownerId
                )?.name;
                return (
                  <li
                    key={t.id}
                    className="rounded-[6px] border border-stone bg-card p-3.5 flex flex-col gap-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate("timeline", t.updateId)}
                        className="text-left text-[16px] font-semibold text-ink hover:text-neel hover:underline cursor-pointer"
                      >
                        {t.title}
                      </button>
                      <NeedsConfirmationBadge />
                    </div>
                    <div className="text-[14px] text-mist leading-[1.4]">
                      {owner ? `${owner} — ` : ""}
                      {formatCommitmentLabel(t.commitment)}
                      {t.dueDate ? ` · Due ${formatDateDisplay(t.dueDate)}` : ""}
                    </div>
                    {t.ambiguities.length > 0 && (
                      <div className="rounded-[4px] border-l-[3px] border-haldi bg-haldi-soft px-2.5 py-1 text-[14px] font-medium text-ink">
                        {t.ambiguities.join(" · ")}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Pending Tasks & Upcoming Deadlines — Proportionate, Compact when Empty */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pending Tasks */}
          <div className="rounded-[8px] border border-stone border-l-4 border-l-neel bg-neel-soft p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock
                  className="w-5 h-5 shrink-0 text-neel"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <h3 className="font-display text-[20px] font-bold text-ink leading-[1.2]">
                  Pending tasks
                </h3>
              </div>
              <span
                aria-label={`${pendingTasks.length} pending tasks`}
                className="font-display text-[28px] font-bold text-ink leading-none tabular-nums"
              >
                {pendingTasks.length}
              </span>
            </div>

            {pendingTasks.length === 0 ? (
              <p className="text-[15px] text-mist">
                No pending tasks for {selectedPerson.name}.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {pendingTasks.map((t) => {
                  const owner = state.members.find(
                    (m) => m.id === t.ownerId
                  )?.name;
                  return (
                    <li
                      key={t.id}
                      className="rounded-[6px] border border-stone bg-card p-3 flex flex-col gap-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate("timeline", t.updateId)}
                        className="text-left text-[16px] font-semibold text-ink hover:text-neel hover:underline cursor-pointer"
                      >
                        {t.title}
                      </button>
                      <span className="text-[14px] text-mist">
                        {owner
                          ? `${owner} · ${formatCommitmentLabel(t.commitment)}`
                          : "Unassigned"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Upcoming Deadlines */}
          <div className="rounded-[8px] border border-stone bg-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar
                  className="w-5 h-5 shrink-0 text-neel"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <h3 className="font-display text-[20px] font-bold text-ink leading-[1.2]">
                  Upcoming deadlines
                </h3>
              </div>
              <span
                aria-label={`${upcomingDeadlines.length} upcoming deadlines`}
                className="font-display text-[28px] font-bold text-ink leading-none tabular-nums"
              >
                {upcomingDeadlines.length}
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <p className="text-[15px] text-mist">
                No dated deadlines for {selectedPerson.name}.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcomingDeadlines.map((t, index) => (
                  <li
                    key={t.id}
                    className={`rounded-[6px] border border-stone p-3 flex flex-col gap-0.5 ${
                      index === 0 ? "bg-kora" : "bg-card"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[14px] font-bold text-neel">
                        {index === 0 ? "Nearest: " : ""}
                        {formatDateDisplay(t.dueDate)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("timeline", t.updateId)}
                      className="text-left text-[16px] font-semibold text-ink hover:text-neel hover:underline cursor-pointer"
                    >
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 3. Recent Updates — Structured Care Activity Ledger */}
      <section aria-label="Recent updates" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-[22px] font-bold text-ink leading-[1.25]">
              Recent updates for {selectedPerson.name}
            </h3>
            <p className="text-[15px] text-mist">
              Source-backed notes recorded by the family
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("timeline")}
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-neel hover:underline cursor-pointer py-1"
          >
            <span>Open full Timeline</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {activeUpdates.length === 0 ? (
          <div className="carey-surface p-5 text-[15px] text-mist">
            No updates recorded for {selectedPerson.name} yet. Use{" "}
            <strong className="font-semibold text-ink">Add update</strong> to
            record the first note.
          </div>
        ) : (
          <ul className="carey-surface divide-y divide-line overflow-hidden">
            {activeUpdates.slice(0, 5).map((u) => {
              const speaker =
                state.members.find((m) => m.id === u.speakerId)?.name ??
                "Unknown";
              const relatedTasks = state.tasks.filter(
                (t) => t.updateId === u.id
              );
              const anyPending = relatedTasks.some(
                (t) => t.status === "pending"
              );
              const anyNeedsConf = relatedTasks.some(taskNeedsConfirmation);
              const allDone =
                relatedTasks.length > 0 &&
                relatedTasks.every((t) => t.status === "completed");

              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate("timeline", u.id)}
                    className="w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-kora/60 transition-colors cursor-pointer"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-[17px] font-semibold text-ink leading-[1.4]">
                        {u.summary}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-[14px] text-mist leading-[1.4]">
                        <span className="inline-flex items-center rounded-[4px] border border-stone bg-kora px-2 py-0.5 text-[12px] font-semibold text-ink">
                          {selectedPerson.name}
                        </span>
                        <span>By {speaker}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimestampKolkata(u.createdAt)}</span>
                        {u.eventDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Event: {formatDateDisplay(u.eventDate)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {anyNeedsConf ? (
                        <NeedsConfirmationBadge />
                      ) : anyPending ? (
                        <TaskStatusBadge status="pending" />
                      ) : allDone ? (
                        <TaskStatusBadge status="completed" />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-[6px] border border-stone bg-kora px-2.5 py-1 text-[13px] font-medium text-mist">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Note</span>
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
