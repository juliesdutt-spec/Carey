"use client";

import {
  ArrowRight,
  Calendar,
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
import { CareyLogo } from "./CareyLogo";
import { NeedsConfirmationBadge } from "./StatusBadge";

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
    <div className="flex flex-col">
      {/* Full-width Ink Hero Band */}
      <section className="w-full bg-ink text-card border-b-4 border-haldi">
        <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-haldi">
                Care Circle
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-card mt-0.5">
                {state.circleName}
              </h2>
            </div>

            <div className="sm:text-right">
              <p className="text-sm text-line">Device date (Asia/Kolkata)</p>
              <p className="text-base font-semibold text-card">
                {formatDateDisplay(todayIso)}
              </p>
            </div>
          </div>

          {/* Person Selector */}
          <div
            className="flex flex-wrap items-center gap-2.5"
            role="group"
            aria-label="Person cared for"
          >
            <span className="text-base font-semibold text-line mr-1">
              Caring for:
            </span>
            {state.people.map((person) => {
              const active = person.id === selectedPerson.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPerson(person.id)}
                  className={`rounded-md px-5 py-2.5 text-[18px] font-bold border-2 transition-colors cursor-pointer ${
                    active
                      ? "bg-haldi text-ink border-haldi"
                      : "bg-transparent text-card border-line hover:bg-card/10"
                  }`}
                >
                  {person.name}
                </button>
              );
            })}
          </div>

          {/* Three Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("add")}
              className="flex items-center justify-center gap-2 rounded-md border-2 border-card bg-neel px-4 py-3.5 text-[18px] font-semibold text-card cursor-pointer hover:opacity-95"
            >
              <PlusCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Add update</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("ask")}
              className="flex items-center justify-center gap-2 rounded-md border-2 border-line bg-transparent px-4 py-3.5 text-[18px] font-semibold text-card cursor-pointer hover:bg-card/10"
            >
              <MessageSquareText
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              />
              <span>Ask Carey</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("handoff")}
              className="flex items-center justify-center gap-2 rounded-md border-2 border-line bg-transparent px-4 py-3.5 text-[18px] font-semibold text-card cursor-pointer hover:bg-card/10"
            >
              <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Handoff</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Below Hero */}
      <div className="max-w-5xl w-full mx-auto px-4 py-7 flex flex-col gap-7">
        {/* Needs Confirmation Tinted Section */}
        <section
          className={`border-l-4 p-5 flex flex-col gap-3 ${
            needsConfirmation.length > 0
              ? "bg-haldi-soft border-haldi"
              : "bg-card border-stone"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-bold text-ink flex items-center gap-2.5">
              <HelpCircle
                className="w-6 h-6 shrink-0 text-ink"
                aria-hidden="true"
              />
              <span>Needs confirmation ({needsConfirmation.length})</span>
            </h3>
            {needsConfirmation.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("timeline")}
                className="text-base font-bold text-neel underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Review in Timeline</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {needsConfirmation.length === 0 ? (
            <p className="text-base text-mist">
              Nothing waiting for confirmation for {selectedPerson.name}.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {needsConfirmation.map((t) => {
                const owner = state.members.find(
                  (m) => m.id === t.ownerId
                )?.name;
                return (
                  <li
                    key={t.id}
                    className="rounded-md border border-stone bg-card p-3.5 flex flex-col gap-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-ink">{t.title}</span>
                      <NeedsConfirmationBadge />
                    </div>
                    <div className="text-base text-mist">
                      {owner ? `${owner} — ` : ""}
                      {formatCommitmentLabel(t.commitment)}
                      {t.dueDate ? ` · Due ${formatDateDisplay(t.dueDate)}` : ""}
                    </div>
                    {t.ambiguities.length > 0 && (
                      <div className="text-sm font-semibold text-ink bg-haldi-soft px-2.5 py-1 rounded-md border-l-4 border-haldi">
                        {t.ambiguities.join(" · ")}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Prominent Counts & Lists: Pending Tasks + Upcoming Deadlines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-neel-soft border-l-4 border-neel p-5 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-bold text-ink flex items-center gap-2">
                <Clock
                  className="w-5 h-5 shrink-0 text-neel"
                  aria-hidden="true"
                />
                <span>Pending tasks</span>
              </h3>
              <span
                aria-label={`${pendingTasks.length} pending tasks`}
                className="font-display text-4xl font-extrabold text-ink leading-none"
              >
                {pendingTasks.length}
              </span>
            </div>

            {pendingTasks.length === 0 ? (
              <p className="text-base text-mist">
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
                      className="rounded-md border border-stone bg-card p-3"
                    >
                      <div className="font-semibold text-ink">{t.title}</div>
                      <div className="text-sm text-mist">
                        {owner
                          ? `Owner: ${owner} (${formatCommitmentLabel(t.commitment)})`
                          : "Unassigned"}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="bg-card border-l-4 border-stone p-5 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-bold text-ink flex items-center gap-2">
                <Calendar
                  className="w-5 h-5 shrink-0 text-neel"
                  aria-hidden="true"
                />
                <span>Upcoming deadlines</span>
              </h3>
              <span
                aria-label={`${upcomingDeadlines.length} upcoming deadlines`}
                className="font-display text-4xl font-extrabold text-ink leading-none"
              >
                {upcomingDeadlines.length}
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <p className="text-base text-mist">
                No dated deadlines for {selectedPerson.name}.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcomingDeadlines.map((t) => (
                  <li
                    key={t.id}
                    className="rounded-md border border-stone bg-kora p-3 flex flex-col gap-0.5"
                  >
                    <span className="text-sm font-bold text-neel">
                      {formatDateDisplay(t.dueDate)}
                    </span>
                    <span className="font-semibold text-ink">{t.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Recent Updates Ledger */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <h3 className="text-2xl font-bold text-ink">
              Recent updates for {selectedPerson.name}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("timeline")}
              className="text-base font-bold text-neel underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {activeUpdates.length === 0 ? (
            <div className="flex items-center gap-3 py-4 text-mist">
              <CareyLogo variant="mark" size="sm" decorative />
              <p className="text-base">
                No updates recorded for {selectedPerson.name} yet.
              </p>
            </div>
          ) : (
            <ul className="border-l-4 border-neel pl-4 flex flex-col divide-y divide-line">
              {activeUpdates.slice(0, 3).map((u) => {
                const speaker =
                  state.members.find((m) => m.id === u.speakerId)?.name ??
                  "Unknown";
                return (
                  <li key={u.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-semibold text-mist">
                      By {speaker} · {formatTimestampKolkata(u.createdAt)}
                    </div>
                    <div className="text-[18px] font-bold text-ink mt-0.5">
                      {u.summary}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
