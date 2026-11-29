"use client";

import { AlertCircle, ExternalLink, HelpCircle, Send } from "lucide-react";
import { useState } from "react";
import { formatTimestampKolkata } from "@/lib/dates";
import type { AskResult, CareCircleState, VoiceTier } from "@/lib/types";
import { CareyLogo } from "./CareyLogo";
import { ReadAloudButton } from "./ReadAloudButton";
import { VoiceInput } from "./VoiceInput";

interface AskScreenProps {
  state: CareCircleState;
  transcribeAvailable: boolean;
  onOpenRecord: (updateId: string) => void;
  onVoiceTierDetected: (tier: VoiceTier) => void;
}

export function AskScreen({
  state,
  transcribeAvailable,
  onOpenRecord,
  onVoiceTierDetected,
}: AskScreenProps) {
  const [question, setQuestion] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState<string | null>(
    null
  );
  const [interim, setInterim] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResult | null>(null);

  const handleAppend = (chunk: string) => {
    setQuestion((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed} ${chunk}` : chunk;
    });
  };

  const handleAsk = async () => {
    const q = question.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setSubmittedQuestion(q);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          updates: state.updates,
          tasks: state.tasks,
          people: state.people,
          members: state.members,
        }),
      });
      if (!res.ok) throw new Error("Ask request failed");
      const data = (await res.json()) as AskResult;
      setResult(data);
    } catch {
      setError("Could not answer right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const citedUpdates = (result?.citationIds ?? [])
    .map((id) => state.updates.find((u) => u.id === id && !u.deleted))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  return (
    <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-3xl flex flex-col gap-6">
        {/* Composer */}
        <section
          aria-label="Ask a question"
          className="carey-surface p-5 sm:p-6 flex flex-col gap-4"
        >
          <p className="text-[16px] text-mist leading-[1.5]">
            Ask anything about saved updates, tasks, appointments, or who
            agreed to help. Every answer stays grounded in saved family records
            and links back to the source.
          </p>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="ask-carey-input"
              className="text-[16px] font-semibold text-ink"
            >
              Your question
            </label>
            <textarea
              id="ask-carey-input"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='e.g., "What is pending for Dad?" or "Did anyone book Dad&apos;s eye check-up?"'
              className="carey-control p-4 text-[17px] leading-[1.5] placeholder:text-mist"
            />
            {interim && (
              <p
                aria-live="polite"
                className="text-[14px] italic text-neel"
              >
                Listening: {interim}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <VoiceInput
              transcribeAvailable={transcribeAvailable}
              label="Record question"
              onAppendTranscript={handleAppend}
              onInterimText={setInterim}
              onTierDetected={onVoiceTierDetected}
            />

            <button
              type="button"
              disabled={!question.trim() || loading}
              onClick={handleAsk}
              className="carey-btn carey-btn-primary px-5 ml-auto"
            >
              <Send className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{loading ? "Checking records…" : "Ask Carey"}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
            <span className="text-[14px] font-medium text-mist mr-1">
              Try:
            </span>
            {[
              "What is pending for Dad?",
              "Did anyone book Dad's eye check-up?",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuestion(sample)}
                className="rounded-[6px] border border-stone bg-kora px-3 py-1.5 text-[14px] font-medium text-ink hover:bg-neel-soft cursor-pointer"
              >
                {sample}
              </button>
            ))}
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
        </section>

        {/* Loading State */}
        {loading && !result && (
          <div
            aria-live="polite"
            className="carey-surface p-5 text-[16px] text-mist"
          >
            Searching saved family records…
          </div>
        )}

        {/* Restrained Q&A Exchange */}
        {result && (
          <div className="flex flex-col gap-3">
            {submittedQuestion && (
              <div className="rounded-[8px] border border-stone bg-kora px-5 py-3.5 flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold text-mist">
                  Question asked
                </span>
                <p className="text-[16px] font-semibold text-ink">
                  {submittedQuestion}
                </p>
              </div>
            )}

            <section
              aria-label="Carey answer"
              className="carey-surface p-5 sm:p-6 flex flex-col gap-4 border-l-4 border-l-neel"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
                <div className="flex items-center gap-2.5">
                  <CareyLogo variant="mark" size="sm" decorative />
                  <h2 className="font-display text-[20px] font-bold text-ink">
                    Answer
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-[4px] px-2.5 py-1 text-[13px] font-semibold border ${
                      result.mode === "llm"
                        ? "bg-tulsi text-card border-tulsi"
                        : "bg-neel-soft text-ink border-stone"
                    }`}
                  >
                    {result.mode === "llm" ? "Gemini LLM" : "Demo retrieval"}
                  </span>
                  <ReadAloudButton text={result.answer} />
                </div>
              </div>

              {result.fallbackReason && (
                <div className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft px-4 py-2.5 text-[14px] font-medium text-ink">
                  {result.fallbackReason}
                </div>
              )}

              <div className="whitespace-pre-wrap text-[17px] leading-[1.55] text-ink">
                {result.answer}
              </div>

              {result.uncertainty && (
                <div className="rounded-[6px] border border-stone border-l-4 border-l-haldi bg-haldi-soft px-4 py-3 text-[15px] text-ink flex items-start gap-2.5">
                  <HelpCircle
                    className="w-5 h-5 shrink-0 mt-0.5 text-ink"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <div>
                    <strong className="font-semibold">Uncertainty:</strong>{" "}
                    {result.uncertainty}
                  </div>
                </div>
              )}

              {citedUpdates.length > 0 && (
                <div className="flex flex-col gap-2.5 pt-3 border-t border-line">
                  <h3 className="text-[15px] font-bold text-ink">
                    Supporting records ({citedUpdates.length})
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {citedUpdates.map((u) => (
                      <li
                        key={u.id}
                        className="rounded-[6px] border border-stone bg-kora p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-[200px]">
                          <div className="text-[16px] font-semibold text-ink">
                            {u.summary}
                          </div>
                          <div className="text-[14px] text-mist">
                            {formatTimestampKolkata(u.createdAt)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenRecord(u.id)}
                          className="carey-btn carey-btn-secondary min-h-[40px] border-neel text-neel px-3.5 py-1.5 text-[14px]"
                        >
                          <span>Open record</span>
                          <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
