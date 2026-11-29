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
    <div className="flex flex-col pb-20 md:pb-0">
      {/* Hero Band */}
      <section className="bg-ink text-card">
        <div className="max-w-[1360px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-haldi">
                Care Circle
              </p>
              <h2 className="text-2xl md:text-[32px] font-extrabold tracking-tight text-card mt-1 leading-tight">
                {state.circleName}
              </h2>
              <div className="flex items-center gap-3 mt-3" role="group" aria-label="Person cared for">
                <span className="text-sm font-medium text-line">Caring for:</span>
                {state.people.map((person) => {
                  const active = person.id === selectedPerson.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectPerson(person.id)}
                      className={`rounded-md px-4 py-1.5 text-base font-bold border transition-colors cursor-pointer ${
                        active
                          ? "bg-haldi text-ink border-haldi"
                          : "bg-transparent text-card border-line/40 hover:bg-card/10"
                      }`}
                    >
                      {person.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-line">Device date (Asia/Kolkata)</p>
              <p className="text-sm font-semibold text-card">
                {formatDateDisplay(todayIso)}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
            <button
              type="button"
              onClick={() => onNavigate("add")}
              className="flex items-center justify-center gap-2 rounded-md bg-neel px-3 py-3 text-[15px] font-semibold text-card cursor-pointer hover:opacity-95 transition-opacity"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add update</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("ask")}
              className="flex items-center justify-center gap-2 rounded-md border border-line/30 bg-card/5 px-3 py-3 text-[15px] font-semibold text-card cursor-pointer hover:bg-card/10 transition-colors"
            >
              <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ask Carey</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("handoff")}
              className="flex items-center justify-center gap-2 rounded-md border border-line/30 bg-card/5 px-3 py-3 text-[15px] font-semibold text-card cursor-pointer hover:bg-card/10 transition-colors"
            >
              <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Handoff</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Content */}
      <div className="max-w-[1360px] w-full mx-auto px-4 md:px-6 lg:px-8 py-6 flex flex-col gap-6">

        {/* Needs Confirmation */}
        <section
          className={`rounded-md border-l-4 p-5 ${
            needsConfirmation.length > 0
              ? "bg-haldi-soft border-haldi"
              : "bg-card border-line"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-lg font-bold text-ink flex items-center gap-2">
              <HelpCircle className="w-5 h-5 shrink-0 text-ink" aria-hidden="true" />
              Needs confirmation
              <span className="text-mist font-medium">({needsConfirmation.length})</span>
            </h3>
            {needsConfirmation.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("timeline")}
                className="text-sm font-bold text-neel inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                Review in Timeline
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {needsConfirmation.length === 0 ? (
            <p className="text-sm text-mist">
              Nothing waiting for confirmation for {selectedPerson.name}.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {needsConfirmation.map((t) => {
                const owner = state.members.find((m) => m.id === t.ownerId)?.name;
                return (
                  <li key={t.id} className="rounded-md border border-stone bg-card p-3 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-ink text-[15px]">{t.title}</span>
                      <NeedsConfirmationBadge />
                    </div>
                    <div className="text-sm text-mist">
                      {owner ? `${owner} — ` : ""}
                      {formatCommitmentLabel(t.commitment)}
                      {t.dueDate ? ` · Due ${formatDateDisplay(t.dueDate)}` : ""}
                    </div>
                    {t.ambiguities.length > 0 && (
                      <div className="text-xs font-semibold text-ink bg-haldi-soft px-2.5 py-1 rounded-md border-l-4 border-haldi mt-1">
                        {t.ambiguities.join(" · ")}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Counts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pending Tasks */}
          <section className="bg-neel-soft rounded-md border-l-4 border-neel p-5">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="text-lg font-bold text-ink flex items-center gap-2">
                <Clock className="w-5 h-5 shrink-0 text-neel" aria-hidden="true" />
                Pending tasks
              </h3>
              <span
                aria-label={`${pendingTasks.length} pending tasks`}
                className="font-display text-3xl font-extrabold text-ink leading-none"
              >
                {pendingTasks.length}
              </span>
            </div>

            {pendingTasks.length === 0 ? (
              <p className="text-sm text-mist">No pending tasks for {selectedPerson.name}.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {pendingTasks.map((t) => {
                  const owner = state.members.find((m) => m.id === t.ownerId)?.name;
                  return (
                    <li key={t.id} className="rounded-md border border-stone bg-card p-2.5">
                      <div className="font-semibold text-ink text-[15px]">{t.title}</div>
                      <div className="text-xs text-mist">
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

          {/* Upcoming Deadlines */}
          <section className="bg-card rounded-md border-l-4 border-stone p-5">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="text-lg font-bold text-ink flex items-center gap-2">
                <Calendar className="w-5 h-5 shrink-0 text-neel" aria-hidden="true" />
                Upcoming deadlines
              </h3>
              <span
                aria-label={`${upcomingDeadlines.length} upcoming deadlines`}
                className="font-display text-3xl font-extrabold text-ink leading-none"
              >
                {upcomingDeadlines.length}
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <p className="text-sm text-mist">No dated deadlines for {selectedPerson.name}.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcomingDeadlines.map((t) => (
                  <li key={t.id} className="rounded-md border border-line bg-kora p-2.5">
                    <span className="text-sm font-bold text-neel">
                      {formatDateDisplay(t.dueDate)}
                    </span>
                    <span className="font-semibold text-ink text-[15px] ml-2">{t.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Recent Updates */}
        <section>
          <div className="flex items-center justify-between border-b border-line pb-2 mb-4">
            <h3 className="text-xl font-bold text-ink">
              Recent updates for {selectedPerson.name}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("timeline")}
              className="text-sm font-bold text-neel cursor-pointer hover:underline"
            >
              View all
            </button>
          </div>

          {activeUpdates.length === 0 ? (
            <div className="flex items-center gap-3 py-4 text-mist">
              <CareyLogo variant="mark" size="sm" decorative />
              <p className="text-sm">
                No updates recorded for {selectedPerson.name} yet.
              </p>
            </div>
          ) : (
            <ul className="border-l-2 border-neel pl-4 flex flex-col divide-y divide-line">
              {activeUpdates.slice(0, 3).map((u) => {
                const speaker =
                  state.members.find((m) => m.id === u.speakerId)?.name ??
                  "Unknown";
                return (
                  <li key={u.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-xs font-medium text-mist">
                      By {speaker} · {formatTimestampKolkata(u.createdAt)}
                    </div>
                    <div className="text-base font-bold text-ink mt-0.5">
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
