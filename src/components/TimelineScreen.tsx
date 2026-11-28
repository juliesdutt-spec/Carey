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
import { formatDateDisplay, formatTimestampKolkata } from "@/lib/dates";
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

  const filteredUpdates = activeUpdates.filter((u) => {
    const tasks = getTasksForUpdate(u.id);
    if (filter === "all") return true;
    if (filter === "pending") return tasks.some((t) => t.status === "pending");
    if (filter === "completed")
      return tasks.length > 0 && tasks.every((t) => t.status === "completed");
    if (filter === "needs_confirmation")
      return tasks.some(taskNeedsConfirmation);
    return true;
  });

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

  const chips: { id: FilterChip; label: string }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "completed", label: "Completed" },
    { id: "needs_confirmation", label: "Needs confirmation" },
  ];

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-7 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-ink">Timeline</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter updates">
          {chips.map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c.id)}
                className={`rounded-md px-4 py-2 text-base font-semibold border cursor-pointer ${
                  active
                    ? "bg-neel text-card border-neel border-b-4 border-b-haldi"
                    : "bg-card text-ink border-stone hover:bg-neel-soft"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredUpdates.length === 0 ? (
        <div className="bg-card border-l-4 border-stone p-6 flex flex-col items-center gap-3 text-center">
          <CareyLogo variant="mark" size="md" decorative />
          <p className="text-base font-medium text-mist">
            No updates match this filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {filteredUpdates.map((u) => {
            const tasks = getTasksForUpdate(u.id);
            const personName =
              state.people.find((p) => p.id === u.personId)?.name ??
              "Unspecified";
            const speakerName =
              state.members.find((m) => m.id === u.speakerId)?.name ?? "Unknown";
            const isHighlighted = highlightUpdateId === u.id;
            const isExpanded = expandedIds[u.id] ?? isHighlighted;
            const isEditing = editingId === u.id;
            const anyNeedsConf = tasks.some(taskNeedsConfirmation);

            return (
              <article
                key={u.id}
                id={`record-${u.id}`}
                className={`bg-card p-5 flex flex-col gap-3 border-l-4 ${
                  isHighlighted
                    ? "border-neel ring-2 ring-neel"
                    : anyNeedsConf
                      ? "border-haldi"
                      : "border-neel"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 flex-1 min-w-[220px]">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className="rounded-md bg-neel-soft border border-stone px-2.5 py-0.5 text-ink">
                        {personName}
                      </span>
                      <span className="text-mist">
                        By {speakerName} · {formatTimestampKolkata(u.createdAt)}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="flex flex-col gap-2 pt-2">
                        <input
                          type="text"
                          aria-label="Edit summary"
                          value={editSummary}
                          onChange={(e) => setEditSummary(e.target.value)}
                          className="rounded-md border-2 border-stone bg-card px-3 py-2 text-base text-ink"
                        />
                        <div className="flex flex-wrap gap-2">
                          <select
                            aria-label="Edit person"
                            value={editPersonId}
                            onChange={(e) => setEditPersonId(e.target.value)}
                            className="rounded-md border-2 border-stone bg-card px-3 py-2 text-base text-ink"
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
                            onChange={(e) => setEditEventDate(e.target.value)}
                            className="rounded-md border-2 border-stone bg-card px-3 py-2 text-base text-ink"
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(u)}
                            className="rounded-md bg-neel px-4 py-2 text-base font-semibold text-card cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-md border border-stone bg-kora px-4 py-2 text-base font-semibold text-ink cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <h3 className="text-xl font-bold text-ink mt-1">
                        {u.summary}
                      </h3>
                    )}

                    {u.eventDate && (
                      <p className="text-sm font-medium text-mist">
                        Event date: {formatDateDisplay(u.eventDate)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(u)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-kora px-3 py-2 text-base font-semibold text-ink cursor-pointer hover:bg-neel-soft"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteUpdate(u.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-sindoor bg-sindoor-soft px-3 py-2 text-base font-semibold text-sindoor-text cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Tasks */}
                {tasks.length > 0 && (
                  <ul className="flex flex-col gap-3 pt-1">
                    {tasks.map((t) => {
                      const ownerName =
                        state.members.find((m) => m.id === t.ownerId)?.name ??
                        null;
                      const needsConf = taskNeedsConfirmation(t);
                      const confirmerName =
                        state.members.find((m) => m.id === t.confirmedBy)
                          ?.name ?? null;

                      return (
                        <li
                          key={t.id}
                          className={`rounded-md border p-4 flex flex-col gap-2.5 ${
                            needsConf
                              ? "bg-haldi-soft/50 border-stone border-l-4 border-l-haldi"
                              : "bg-kora border-stone"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-[18px] font-bold text-ink ${
                                t.status === "completed"
                                  ? "line-through opacity-75"
                                  : ""
                              }`}
                            >
                              {t.title}
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              <TaskStatusBadge status={t.status} />
                              {needsConf && <NeedsConfirmationBadge />}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-sm text-mist">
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
                              <span className="text-sm font-medium text-mist">
                                Confirmed by {confirmerName} at{" "}
                                {formatTimestampKolkata(t.confirmedAt)}
                              </span>
                            )}
                          </div>

                          {t.ambiguities.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {t.ambiguities.map((amb, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-stone border-l-4 border-l-haldi bg-haldi-soft px-2.5 py-1 text-sm font-semibold text-ink"
                                >
                                  <HelpCircle
                                    className="w-4 h-4 shrink-0 text-ink"
                                    aria-hidden="true"
                                  />
                                  <span>{amb}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => onToggleTaskDone(t.id)}
                              className={`inline-flex items-center gap-1.5 rounded-md border-2 px-4 py-2 text-base font-semibold cursor-pointer ${
                                t.status === "completed"
                                  ? "border-stone bg-card text-ink"
                                  : "border-tulsi bg-tulsi text-card"
                              }`}
                            >
                              <Check className="w-4 h-4" aria-hidden="true" />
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
                                  className="inline-flex items-center gap-1.5 rounded-md border-2 border-ink bg-haldi px-4 py-2 text-base font-bold text-ink cursor-pointer"
                                >
                                  <Check
                                    className="w-4 h-4"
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

                {/* Expand source + structured data */}
                <div className="pt-1 border-t border-line">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedIds((prev) => ({
                        ...prev,
                        [u.id]: !isExpanded,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-base font-bold text-neel underline cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        <span>Hide source & details</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        <span>Show source & details</span>
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 border-l-4 border-stone bg-kora p-4 flex flex-col gap-2 text-base text-ink">
                      <div>
                        <strong>Original source:</strong>
                        <p className="mt-1 whitespace-pre-wrap">
                          {u.sourceText}
                        </p>
                      </div>
                      <div className="text-sm text-mist">
                        Record ID: <code>{u.id}</code>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
