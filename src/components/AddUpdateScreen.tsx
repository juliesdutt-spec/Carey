"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatTimestampKolkata, getTodayInKolkata } from "@/lib/dates";
import type {
  CareCircleState,
  CommitmentLevel,
  ExtractedTaskDraft,
  ExtractionDraft,
  Task,
  TaskStatus,
  Update,
  VoiceTier,
} from "@/lib/types";
import { VoiceInput } from "./VoiceInput";

interface AddUpdateScreenProps {
  state: CareCircleState;
  transcribeAvailable: boolean;
  onSaveUpdate: (update: Update, tasks: Task[]) => void;
  onCancel: () => void;
  onVoiceTierDetected: (tier: VoiceTier) => void;
}

export function AddUpdateScreen({
  state,
  transcribeAvailable,
  onSaveUpdate,
  onCancel,
  onVoiceTierDetected,
}: AddUpdateScreenProps) {
  const [sourceText, setSourceText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ExtractionDraft | null>(null);
  const [speakerIdOverride, setSpeakerIdOverride] = useState<string | null>(null);
  const [draftTimestamp, setDraftTimestamp] = useState("");
  const speakerId = speakerIdOverride ?? state.activeMemberId;

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!draft) {
      textareaRef.current?.focus();
    }
  }, [draft]);

  const handleAppendTranscript = (chunk: string) => {
    setSourceText((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${chunk}` : chunk;
    });
  };

  const handleExtract = async () => {
    const trimmed = sourceText.trim();
    if (!trimmed) return;
    setExtracting(true);
    setError(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          today: getTodayInKolkata(),
          roster: {
            people: state.people,
            members: state.members,
          },
        }),
      });
      if (!res.ok) {
        throw new Error("Extraction request failed");
      }
      const data = (await res.json()) as ExtractionDraft;
      setDraft(data);
      setDraftTimestamp(new Date().toISOString());
    } catch {
      setError("Could not extract update. Please try again.");
    } finally {
      setExtracting(false);
    }
  };

  const updateDraftTask = (
    idx: number,
    patch: Partial<ExtractedTaskDraft>
  ) => {
    if (!draft) return;
    const nextTasks = draft.tasks.map((t, i) =>
      i === idx ? { ...t, ...patch } : t
    );
    setDraft({ ...draft, tasks: nextTasks });
  };

  const addEmptyTask = () => {
    if (!draft) return;
    setDraft({
      ...draft,
      tasks: [
        ...draft.tasks,
        {
          title: "",
          dueDateText: "",
          dueDate: null,
          ownerId: null,
          ownerNameRaw: null,
          commitment: "none",
          commitmentCue: "",
          status: "pending",
          ambiguities: [],
        },
      ],
    });
  };

  const removeTask = (idx: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      tasks: draft.tasks.filter((_, i) => i !== idx),
    });
  };

  const handleSave = () => {
    if (!draft) return;
    const updateId = `upd-${Date.now()}`;
    const newUpdate: Update = {
      id: updateId,
      personId: draft.personId,
      speakerId,
      createdAt: draftTimestamp || new Date().toISOString(),
      sourceText: sourceText.trim(),
      summary: draft.summary.trim() || sourceText.trim().slice(0, 80),
      eventDate: draft.eventDate || null,
      eventDateText: draft.eventDateText,
      deleted: false,
    };

    const newTasks: Task[] = draft.tasks
      .filter((t) => t.title.trim().length > 0)
      .map((t, idx) => ({
        id: `task-${Date.now()}-${idx}`,
        updateId,
        title: t.title.trim(),
        dueDate: t.dueDate || null,
        dueDateText: t.dueDateText,
        ownerId: t.ownerId,
        commitment: t.commitment,
        commitmentCue: t.commitmentCue,
        status: t.status,
        ambiguities: t.ambiguities,
        confirmedBy: t.commitment === "confirmed" ? speakerId : null,
        confirmedAt:
          t.commitment === "confirmed" ? new Date().toISOString() : null,
      }));

    onSaveUpdate(newUpdate, newTasks);
  };

  // ── INPUT VIEW ──
  if (!draft) {
    return (
      <div className="max-w-[1360px] w-full mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6">
        <div className="max-w-3xl">
          <section className="bg-card rounded-md border-l-4 border-neel p-5 md:p-6 flex flex-col gap-5">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-ink">
                Add care update
              </h2>
              <p className="text-sm text-mist mt-1">
                Speak with Wispr Flow into the box below, record audio, or type
                directly.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="carey-update-textarea"
                className="text-base font-bold text-ink"
              >
                Speak or type your update
              </label>
              <textarea
                id="carey-update-textarea"
                ref={textareaRef}
                autoFocus
                rows={5}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.stopPropagation();
                  }
                }}
                placeholder='Example: "I took Dad to the clinic today. The doctor asked for a blood test on Saturday. Ravi said he could take him."'
                className="w-full rounded-md border border-stone bg-card p-4 text-base leading-relaxed text-ink placeholder:text-stone"
              />
              {interimText && (
                <p className="text-sm font-medium italic text-neel">
                  Listening: {interimText}
                </p>
              )}
              <p className="text-xs text-mist leading-relaxed">
                Tip: Focus this box and press your Wispr Flow shortcut to dictate
                directly (no Wispr API needed). Transcripts may mishear names,
                dates, or Hindi/Telugu words — you will review everything before
                saving.
              </p>
            </div>

            <VoiceInput
              transcribeAvailable={transcribeAvailable}
              label="Record update"
              onAppendTranscript={handleAppendTranscript}
              onInterimText={setInterimText}
              onTierDetected={onVoiceTierDetected}
            />

            {error && (
              <p
                role="alert"
                className="rounded-md border border-sindoor bg-sindoor-soft px-4 py-3 text-sm font-medium text-sindoor-text"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-3 border-t border-line">
              <button
                type="button"
                disabled={!sourceText.trim() || extracting}
                onClick={handleExtract}
                className="rounded-md bg-neel px-5 py-3 text-base font-semibold text-card cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {extracting ? "Extracting…" : "Review structured update"}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="rounded-md border border-stone bg-kora px-5 py-3 text-base font-semibold text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ── REVIEW VIEW ──
  return (
    <div className="max-w-[1360px] w-full mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6">
      <div className="max-w-4xl">
        <section className="bg-card rounded-md border-l-4 border-neel p-5 md:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl md:text-2xl font-bold text-ink">
              Review before saving
            </h2>
            <span
              className={`rounded-md px-3 py-1 text-xs font-semibold border ${
                draft.mode === "llm"
                  ? "bg-tulsi text-card border-tulsi"
                  : "bg-haldi-soft text-ink border-stone"
              }`}
            >
              Extracted via {draft.mode === "llm" ? "Gemini LLM" : "Demo parser"}
            </span>
          </div>

          {draft.fallbackReason && (
            <div className="rounded-md border-l-4 border-haldi bg-haldi-soft px-4 py-2.5 text-sm font-medium text-ink">
              {draft.fallbackReason}
            </div>
          )}

          {/* Source */}
          <div className="bg-kora rounded-md border-l-4 border-stone p-4 flex flex-col gap-2">
            <div className="text-xs font-bold uppercase tracking-wide text-mist">
              Original source text (read-only)
            </div>
            <p className="text-sm text-ink whitespace-pre-wrap">{sourceText}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <label className="flex flex-col gap-1 text-xs font-bold text-ink">
                <span>Speaker</span>
                <select
                  value={speakerId}
                  onChange={(e) => setSpeakerIdOverride(e.target.value)}
                  className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-col gap-1 text-xs font-bold text-ink">
                <span>Timestamp</span>
                <div className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink">
                  {formatTimestampKolkata(draftTimestamp)}
                </div>
              </div>
            </div>
          </div>

          {/* Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-sm font-bold text-ink">
              <span>Person cared for</span>
              <select
                value={draft.personId ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    personId: e.target.value || null,
                  })
                }
                className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
              >
                <option value="">-- Unspecified --</option>
                {state.people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm font-bold text-ink">
              <span>Event date</span>
              <input
                type="date"
                value={draft.eventDate ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, eventDate: e.target.value || null })
                }
                className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-sm font-bold text-ink">
            <span>Event summary</span>
            <input
              type="text"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
            />
          </label>

          {draft.ambiguities.length > 0 && (
            <div className="rounded-md border-l-4 border-haldi bg-haldi-soft px-4 py-2.5 text-sm font-medium text-ink">
              <strong>Flags:</strong> {draft.ambiguities.join(" · ")}
            </div>
          )}

          {/* Tasks */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-ink">
                Extracted tasks ({draft.tasks.length})
              </h3>
              <button
                type="button"
                onClick={addEmptyTask}
                className="inline-flex items-center gap-1.5 rounded-md border border-neel bg-card px-3 py-2 text-sm font-semibold text-neel hover:bg-neel-soft cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add task</span>
              </button>
            </div>

            {draft.tasks.map((task, idx) => (
              <div
                key={idx}
                className="rounded-md border border-stone bg-kora p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="flex-1 flex flex-col gap-1 text-xs font-bold text-ink">
                    <span>Task title</span>
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) =>
                        updateDraftTask(idx, { title: e.target.value })
                      }
                      className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                    />
                  </label>
                  <button
                    type="button"
                    aria-label="Remove task"
                    onClick={() => removeTask(idx)}
                    className="mt-5 p-2 rounded-md border border-sindoor bg-sindoor-soft text-sindoor-text cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <label className="flex flex-col gap-1 text-xs font-bold text-ink">
                    <span>
                      Due date {task.dueDateText ? `("${task.dueDateText}")` : ""}
                    </span>
                    <input
                      type="date"
                      value={task.dueDate ?? ""}
                      onChange={(e) =>
                        updateDraftTask(idx, { dueDate: e.target.value || null })
                      }
                      className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-bold text-ink">
                    <span>Owner</span>
                    <select
                      value={task.ownerId ?? ""}
                      onChange={(e) =>
                        updateDraftTask(idx, { ownerId: e.target.value || null })
                      }
                      className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                    >
                      <option value="">Unassigned</option>
                      {state.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-bold text-ink">
                    <span>Commitment</span>
                    <select
                      value={task.commitment}
                      onChange={(e) =>
                        updateDraftTask(idx, {
                          commitment: e.target.value as CommitmentLevel,
                        })
                      }
                      className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                    >
                      <option value="none">None</option>
                      <option value="suggested">Suggested</option>
                      <option value="offered">Offered</option>
                      <option value="accepted">Agreed (not confirmed)</option>
                      <option value="confirmed">Confirmed</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-bold text-ink">
                    <span>Status</span>
                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateDraftTask(idx, {
                          status: e.target.value as TaskStatus,
                        })
                      }
                      className="rounded-md border border-stone bg-card px-3 py-2 text-sm font-normal text-ink"
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </label>
                </div>

                {task.ambiguities.length > 0 && (
                  <div className="rounded-md border-l-4 border-haldi bg-haldi-soft px-3 py-2 text-xs font-semibold text-ink">
                    {task.ambiguities.join(" · ")}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-3 border-t border-line">
            <button
              type="button"
              onClick={handleSave}
              className="rounded-md bg-neel px-5 py-3 text-base font-semibold text-card cursor-pointer"
            >
              Save update
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-md border border-stone bg-card px-5 py-3 text-base font-semibold text-ink cursor-pointer"
            >
              Back to text
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md border border-sindoor bg-sindoor-soft px-5 py-3 text-base font-semibold text-sindoor-text cursor-pointer"
            >
              Discard
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
