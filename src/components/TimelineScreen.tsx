"use client";

import {
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  HelpCircle,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { taskNeedsConfirmation } from "@/lib/commitments";
import {
  formatDateDisplay,
  formatTimestampKolkata,
  getTodayInKolkata,
} from "@/lib/dates";
import type { CareCircleState, Task, Update } from "@/lib/types";
import { CareyLogo } from "./CareyLogo";
import {
  CommitmentBadge,
  NeedsConfirmationBadge,
  TaskStatusBadge,
} from "./StatusBadge";

type FilterChip = "all" | "pending" | "completed" | "needs_confirmation";

interface TimelineScreenProps {
  state: CareCircleState;
  highlightUpdateId?: string | null;
  onToggleTaskDone: (taskId: string) => void;
  onConfirmTask: (taskId: string) => void;
  onEditUpdate: (update: Update) => void;
  onDeleteUpdate: (updateId: string) => void;
}

function getDateKeyKolkata(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) {
    return isoTimestamp.slice(0, 10);
  }
  return getTodayInKolkata(dt);
}

export function TimelineScreen({
  state,
  highlightUpdateId,
  onToggleTaskDone,
  onConfirmTask,
  onEditUpdate,
  onDeleteUpdate,
}: TimelineScreenProps) {
  const [filter, setFilter] = useState<FilterChip>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSummary, setEditSummary] = useState("");
  const [editPersonId, setEditPersonId] = useState("");
  const [editEventDate, setEditEventDate] = useState("");

  const activeUpdates = state.updates
    .filter((u) => !u.deleted)
    .sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));

  const getTasksForUpdate = (updateId: string): Task[] =>
    state.tasks.filter((t) => t.updateId === updateId);

  const matchesFilter = (u: Update, chip: FilterChip): boolean => {
    const tasks = getTasksForUpdate(u.id);
    if (chip === "all") return true;
    if (chip === "pending") return tasks.some((t) => t.status === "pending");
    if (chip === "completed")
      return tasks.length > 0 && tasks.every((t) => t.status === "completed");
    if (chip === "needs_confirmation")
      return tasks.some(taskNeedsConfirmation);
    return true;
  };

  const filteredUpdates = activeUpdates.filter((u) => matchesFilter(u, filter));

  const startEdit = (u: Update) => {
    setEditingId(u.id);
    setEditSummary(u.summary);
    setEditPersonId(u.personId ?? "");
    setEditEventDate(u.eventDate ?? "");
  };

  const saveEdit = (u: Update) => {
    onEditUpdate({
      ...u,
      summary: editSummary.trim() || u.summary,
      personId: editPersonId || null,
      eventDate: editEventDate || null,
    });
    setEditingId(null);
  };

  const chips: { id: FilterChip; label: string; count: number }[] = [
    { id: "all", label: "All", count: activeUpdates.length },
    {
      id: "pending",
      label: "Pending",
      count: activeUpdates.filter((u) => matchesFilter(u, "pending")).length,
    },
    {
      id: "completed",
      label: "Completed",
      count: activeUpdates.filter((u) => matchesFilter(u, "completed")).length,
    },
    {
      id: "needs_confirmation",
      label: "Needs confirmation",
      count: activeUpdates.filter((u) => matchesFilter(u, "needs_confirmation"))
        .length,
    },
  ];

  // Group chronologically sorted updates by IST calendar date without changing order
  const dateGroups: { dateKey: string; updates: Update[] }[] = [];
  for (const u of filteredUpdates) {
    const dateKey = getDateKeyKolkata(u.createdAt);
    const last = dateGroups[dateGroups.length - 1];
    if (last && last.dateKey === dateKey) {
      last.updates.push(u);
    } else {
      dateGroups.push({ dateKey, updates: [u] });
    }
  }

  return (
    <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      {/* Filter Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter updates"
        >
          {chips.map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c.id)}
                className={`min-h-[40px] rounded-[6px] px-3.5 py-1.5 text-[15px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-neel text-card border-neel"
                    : "bg-card text-ink border-stone hover:bg-neel-soft"
                }`}
              >
                {c.label} ({c.count})
              </button>
            );
          })}
        </div>
        <span className="text-[14px] text-mist">
          Sorted newest first
        </span>
      </div>

      {filteredUpdates.length === 0 ? (
        <div className="carey-surface p-8 flex flex-col items-center gap-3 text-center">
          <CareyLogo variant="mark" size="md" decorative />
          <p className="text-[16px] font-medium text-mist">
            No updates match this filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-7">
          {dateGroups.map((group) => (
            <section
              key={group.dateKey}
              aria-label={`Updates recorded ${formatDateDisplay(group.dateKey)}`}
              className="flex flex-col gap-3"
            >
              {/* Date Group Header */}
              <div className="flex items-center gap-3">
                <h2 className="font-display text-[17px] font-bold text-ink">
                  {formatDateDisplay(group.dateKey)}
                </h2>
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
              </div>

              <div className="flex flex-col gap-4">
                {group.updates.map((u) => {
                  const tasks = getTasksForUpdate(u.id);
                  const personName =
                    state.people.find((p) => p.id === u.personId)?.name ??
                    "Unspecified";
                  const speakerName =
                    state.members.find((m) => m.id === u.speakerId)?.name ??
                    "Unknown";
                  const isHighlighted = highlightUpdateId === u.id;
                  const isExpanded = expandedIds[u.id] ?? isHighlighted;
                  const isEditing = editingId === u.id;
                  const anyNeedsConf = tasks.some(taskNeedsConfirmation);
                  const anyPending = tasks.some((t) => t.status === "pending");
                  const allCompleted =
                    tasks.length > 0 &&
                    tasks.every((t) => t.status === "completed");

                  const leftStripeClass = anyNeedsConf
                    ? "border-l-haldi"
                    : anyPending
                      ? "border-l-neel"
                      : allCompleted
                        ? "border-l-tulsi"
                        : "border-l-stone";

                  return (
                    <article
                      key={u.id}
                      id={`record-${u.id}`}
                      className={`carey-surface p-5 flex flex-col gap-3.5 border-l-4 ${leftStripeClass} ${
                        isHighlighted ? "border-neel bg-neel-soft/20" : ""
                      }`}
                    >
                      {isHighlighted && (
                        <div className="inline-flex self-start items-center rounded-[4px] border border-neel bg-neel-soft px-2.5 py-0.5 text-[12px] font-semibold text-ink">
                          Opened record
                        </div>
                      )}

                      {/* Record Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
                          <div className="flex flex-wrap items-center gap-2 text-[14px] leading-[1.4]">
                            <span className="rounded-[4px] border border-stone bg-neel-soft px-2 py-0.5 text-[13px] font-semibold text-ink">
                              {personName}
                            </span>
                            <span className="text-mist font-medium">
                              By {speakerName} ·{" "}
                              {formatTimestampKolkata(u.createdAt)}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="flex flex-col gap-2.5 pt-2">
                              <input
                                type="text"
                                aria-label="Edit summary"
                                value={editSummary}
                                onChange={(e) => setEditSummary(e.target.value)}
                                className="carey-control min-h-[42px] px-3 py-2 text-[16px]"
                              />
                              <div className="flex flex-wrap gap-2">
                                <select
                                  aria-label="Edit person"
                                  value={editPersonId}
                                  onChange={(e) =>
                                    setEditPersonId(e.target.value)
                                  }
                                  className="carey-control min-h-[42px] px-3 py-2 text-[15px]"
                                >
                                  <option value="">Unspecified</option>
                                  {state.people.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.name}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="date"
                                  aria-label="Edit event date"
                                  value={editEventDate}
                                  onChange={(e) =>
                                    setEditEventDate(e.target.value)
                                  }
                                  className="carey-control min-h-[42px] px-3 py-2 text-[15px]"
                                />
                                <button
                                  type="button"
                                  onClick={() => saveEdit(u)}
                                  className="carey-btn carey-btn-primary min-h-[42px] px-4 text-[15px]"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="carey-btn carey-btn-secondary min-h-[42px] px-4 text-[15px] bg-kora"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <h3 className="font-display text-[20px] font-bold text-ink leading-[1.25]">
                              {u.summary}
                            </h3>
                          )}

                          {u.eventDate && (
                            <p className="text-[14px] text-mist">
                              Event date: {formatDateDisplay(u.eventDate)}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(u)}
                            className="carey-btn carey-btn-secondary min-h-[38px] px-3 py-1.5 text-[14px] bg-kora"
                          >
                            <Edit3 className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteUpdate(u.id)}
                            className="carey-btn carey-btn-danger min-h-[38px] px-3 py-1.5 text-[14px]"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Linked Tasks */}
                      {tasks.length > 0 && (
                        <ul className="flex flex-col gap-2.5 pt-1">
                          {tasks.map((t) => {
                            const ownerName =
                              state.members.find((m) => m.id === t.ownerId)
                                ?.name ?? null;
                            const needsConf = taskNeedsConfirmation(t);
                            const confirmerName =
                              state.members.find((m) => m.id === t.confirmedBy)
                                ?.name ?? null;

                            return (
                              <li
                                key={t.id}
                                className={`rounded-[6px] border border-stone p-4 flex flex-col gap-2.5 ${
                                  needsConf
                                    ? "bg-haldi-soft/35 border-l-4 border-l-haldi"
                                    : "bg-kora/60"
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span
                                    className={`text-[16px] font-semibold text-ink ${
                                      t.status === "completed"
                                        ? "line-through text-mist"
                                        : ""
                                    }`}
                                  >
                                    {t.title}
                                  </span>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <TaskStatusBadge status={t.status} />
                                    {needsConf && <NeedsConfirmationBadge />}
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-[14px] text-mist">
                                  <span className="font-medium text-ink">
                                    Due:{" "}
                                    {t.dueDate
                                      ? formatDateDisplay(t.dueDate)
                                      : t.dueDateText || "Not set"}
                                  </span>
                                  <CommitmentBadge
                                    commitment={t.commitment}
                                    ownerName={ownerName}
                                  />
                                  {t.confirmedBy && t.confirmedAt && (
                                    <span className="text-[14px] text-mist">
                                      Confirmed by {confirmerName} at{" "}
                                      {formatTimestampKolkata(t.confirmedAt)}
                                    </span>
                                  )}
                                </div>

                                {t.ambiguities.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {t.ambiguities.map((amb, i) => (
                                      <span
                                        key={i}
                                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-stone border-l-[3px] border-l-haldi bg-haldi-soft px-2.5 py-1 text-[13px] font-semibold text-ink"
                                      >
                                        <HelpCircle
                                          className="w-3.5 h-3.5 shrink-0 text-ink"
                                          strokeWidth={2}
                                          aria-hidden="true"
                                        />
                                        <span>{amb}</span>
                                      </span>
                                    ))}
                                  </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => onToggleTaskDone(t.id)}
                                    className={`carey-btn min-h-[40px] px-3.5 py-1.5 text-[15px] ${
                                      t.status === "completed"
                                        ? "carey-btn-secondary"
                                        : "border border-tulsi bg-tulsi text-card hover:opacity-95"
                                    }`}
                                  >
                                    <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                                    <span>
                                      {t.status === "completed"
                                        ? "Reopen task"
                                        : "Mark done"}
                                    </span>
                                  </button>

                                  {t.status === "pending" &&
                                    t.commitment !== "confirmed" && (
                                      <button
                                        type="button"
                                        onClick={() => onConfirmTask(t.id)}
                                        className="carey-btn min-h-[40px] border border-ink bg-haldi px-3.5 py-1.5 text-[15px] font-bold text-ink hover:bg-haldi-soft"
                                      >
                                        <Check
                                          className="w-4 h-4 shrink-0"
                                          strokeWidth={2.2}
                                          aria-hidden="true"
                                        />
                                        <span>Confirm</span>
                                      </button>
                                    )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {/* Source Disclosure */}
                      <div className="pt-2 border-t border-line">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedIds((prev) => ({
                              ...prev,
                              [u.id]: !isExpanded,
                            }))
                          }
                          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-neel hover:underline cursor-pointer py-1"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                              <span>Hide source &amp; details</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                              <span>Show source &amp; details</span>
                            </>
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-2.5 rounded-[6px] border border-line bg-kora p-4 flex flex-col gap-2 text-[15px] text-ink">
                            <div>
                              <strong className="font-semibold">
                                Original source:
                              </strong>
                              <p className="mt-1 whitespace-pre-wrap leading-[1.5]">
                                {u.sourceText}
                              </p>
                            </div>
                            <div className="text-[13px] font-mono text-mist">
                              Record ID: {u.id}
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
