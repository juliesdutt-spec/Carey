"use client";

import { AlertCircle, HelpCircle, Plus, Trash2 } from "lucide-react";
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
      <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-3xl flex flex-col gap-5">
          {/* Calm Step Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[24px] sm:text-[28px] font-bold text-ink leading-[1.2]">
                Share a care update
              </h2>
              <p className="text-[16px] text-mist mt-1">
                Dictate with Wispr Flow, use voice input, or type what happened in your own words.
              </p>
            </div>
            <span className="inline-flex items-center rounded-[4px] border border-stone bg-card px-2.5 py-1 text-[13px] font-semibold text-ink">
              Step 1 of 2 · Capture
            </span>
          </div>

          {/* Composer Surface */}
          <section className="carey-surface p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="carey-update-textarea"
                className="text-[17px] font-semibold text-ink"
              >
                Speak or type your update
              </label>
              <textarea
                id="carey-update-textarea"
                ref={textareaRef}
                autoFocus
                rows={6}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                onKeyDown={(e) => {
                  // Enter inserts a newline and never submits
                  if (e.key === "Enter") {
                    e.stopPropagation();
                  }
                }}
                placeholder='Example: "I took Dad to the clinic today. The doctor asked for a blood test on Saturday. Ravi said he could take him."'
                className="carey-control p-4 text-[18px] leading-[1.55] placeholder:text-mist"
              />
              {interimText && (
                <p
                  aria-live="polite"
                  className="text-[15px] font-medium italic text-neel"
                >
                  Listening: {interimText}
                </p>
              )}
            </div>

            {/* Real Voice Control Area (hidden automatically in V4) */}
            <VoiceInput
              transcribeAvailable={transcribeAvailable}
              label="Record update"
              onAppendTranscript={handleAppendTranscript}
              onInterimText={setInterimText}
              onTierDetected={onVoiceTierDetected}
            />

            <div className="rounded-[6px] border border-line bg-kora px-4 py-3 text-[14px] leading-[1.45] text-mist">
              <strong className="font-semibold text-ink">Wispr Flow &amp; language note:</strong>{" "}
              Focus the text box above and press your Wispr Flow shortcut to dictate directly (no Wispr API needed). Transcripts may mishear names, dates, or Hindi/Telugu words — you will inspect and edit every field before saving.
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-[6px] border border-sindoor bg-sindoor-soft px-4 py-3 text-[15px] font-medium text-sindoor-text flex items-start gap-2"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-line">
              <button
                type="button"
                disabled={!sourceText.trim() || extracting}
                onClick={handleExtract}
                className="carey-btn carey-btn-primary px-5"
              >
                {extracting ? "Extracting details…" : "Review structured update"}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="carey-btn carey-btn-secondary px-5 bg-kora"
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
    <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-4xl flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[24px] sm:text-[28px] font-bold text-ink leading-[1.2]">
              Review before saving
            </h2>
            <p className="text-[16px] text-mist mt-1">
              Check who this update is for, verify any flagged dates or offers, and edit before saving to the Timeline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-[4px] border border-stone bg-card px-2.5 py-1 text-[13px] font-semibold text-ink">
              Step 2 of 2 · Verify
            </span>
            <span
              className={`inline-flex items-center rounded-[4px] px-2.5 py-1 text-[13px] font-semibold border ${
                draft.mode === "llm"
                  ? "bg-tulsi text-card border-tulsi"
                  : "bg-haldi-soft text-ink border-stone"
              }`}
            >
              {draft.mode === "llm" ? "Extracted via Gemini LLM" : "Extracted via Demo parser"}
            </span>
          </div>
        </div>

        {draft.fallbackReason && (
          <div className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft px-4 py-3 text-[15px] font-medium text-ink flex items-start gap-2">
            <HelpCircle className="w-5 h-5 shrink-0 mt-0.5 text-ink" aria-hidden="true" />
            <span>{draft.fallbackReason}</span>
          </div>
        )}

        {/* Zone 1: Verbatim Original Source */}
        <section
          aria-label="Original source note"
          className="rounded-[8px] border border-stone bg-card p-5 flex flex-col gap-3"
        >
          <div className="text-[13px] font-bold text-mist">
            Original note (read-only verbatim source)
          </div>
          <p className="rounded-[6px] border border-line bg-kora p-3.5 text-[16px] leading-[1.5] text-ink whitespace-pre-wrap">
            {sourceText}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
              <span>Speaker</span>
              <select
                value={speakerId}
                onChange={(e) => setSpeakerIdOverride(e.target.value)}
                className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
              <span>Recorded timestamp</span>
              <div className="carey-control min-h-[44px] px-3 py-2 text-[16px] bg-kora flex items-center">
                {formatTimestampKolkata(draftTimestamp)}
              </div>
            </div>
          </div>
        </section>

        {/* Zone 2: Structured Interpretation & Tasks */}
        <section
          aria-label="Extracted update fields"
          className="carey-surface p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
              <span>Person cared for</span>
              <select
                value={draft.personId ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    personId: e.target.value || null,
                  })
                }
                className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
              >
                <option value="">-- Unspecified --</option>
                {state.people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
              <span>Event date</span>
              <input
                type="date"
                value={draft.eventDate ?? ""}
                onChange={(e) =>
                  setDraft({ ...draft, eventDate: e.target.value || null })
                }
                className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
            <span>Event summary</span>
            <input
              type="text"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
            />
          </label>

          {draft.ambiguities.length > 0 && (
            <div className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft px-4 py-3 text-[15px] font-medium text-ink flex items-start gap-2">
              <HelpCircle className="w-5 h-5 shrink-0 mt-0.5 text-ink" aria-hidden="true" />
              <div>
                <strong>Needs checking:</strong> {draft.ambiguities.join(" · ")}
              </div>
            </div>
          )}

          {/* Extracted Tasks */}
          <div className="flex flex-col gap-3 pt-2 border-t border-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[20px] font-bold text-ink">
                Extracted tasks ({draft.tasks.length})
              </h3>
              <button
                type="button"
                onClick={addEmptyTask}
                className="carey-btn carey-btn-secondary min-h-[40px] border-neel text-neel px-3.5 text-[15px]"
              >
                <Plus className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Add task</span>
              </button>
            </div>

            {draft.tasks.length === 0 ? (
              <p className="text-[15px] text-mist">
                No follow-up tasks detected. You can save this as a note or click Add task.
              </p>
            ) : (
              draft.tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="rounded-[8px] border border-stone bg-kora p-4 flex flex-col gap-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex-1 min-w-0 flex flex-col gap-1 text-[14px] font-semibold text-ink">
                      <span>Task title</span>
                      <input
                        type="text"
                        value={task.title}
                        onChange={(e) =>
                          updateDraftTask(idx, { title: e.target.value })
                        }
                        className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
                      />
                    </label>
                    <button
                      type="button"
                      aria-label="Remove task"
                      title="Remove task"
                      onClick={() => removeTask(idx)}
                      className="carey-btn carey-btn-danger mt-6 min-h-[44px] min-w-[44px] px-2.5"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
                      <span>
                        Due date {task.dueDateText ? `("${task.dueDateText}")` : ""}
                      </span>
                      <input
                        type="date"
                        value={task.dueDate ?? ""}
                        onChange={(e) =>
                          updateDraftTask(idx, {
                            dueDate: e.target.value || null,
                          })
                        }
                        className="carey-control min-h-[44px] px-3 py-2 text-[15px]"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
                      <span>Owner</span>
                      <select
                        value={task.ownerId ?? ""}
                        onChange={(e) =>
                          updateDraftTask(idx, {
                            ownerId: e.target.value || null,
                          })
                        }
                        className="carey-control min-h-[44px] px-3 py-2 text-[15px]"
                      >
                        <option value="">Unassigned</option>
                        {state.members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
                      <span>Commitment</span>
                      <select
                        value={task.commitment}
                        onChange={(e) =>
                          updateDraftTask(idx, {
                            commitment: e.target.value as CommitmentLevel,
                          })
                        }
                        className="carey-control min-h-[44px] px-3 py-2 text-[15px]"
                      >
                        <option value="none">None</option>
                        <option value="suggested">Suggested</option>
                        <option value="offered">Offered</option>
                        <option value="accepted">Agreed (not confirmed)</option>
                        <option value="confirmed">Confirmed</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink">
                      <span>Status</span>
                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateDraftTask(idx, {
                            status: e.target.value as TaskStatus,
                          })
                        }
                        className="carey-control min-h-[44px] px-3 py-2 text-[15px]"
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                      </select>
                    </label>
                  </div>

                  {task.ambiguities.length > 0 && (
                    <div className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft px-3 py-2 text-[14px] font-medium text-ink flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-ink" aria-hidden="true" />
                      <span>{task.ambiguities.join(" · ")}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-line">
            <button
              type="button"
              onClick={handleSave}
              className="carey-btn carey-btn-primary px-5"
            >
              Save update
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="carey-btn carey-btn-secondary px-5"
            >
              Back to text
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="carey-btn carey-btn-danger px-5"
            >
              Discard
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
