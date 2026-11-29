"use client";

import { ExternalLink, HelpCircle, Send } from "lucide-react";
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
    <div className="max-w-[1360px] w-full mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6 flex flex-col gap-5">
      <div className="max-w-3xl">
        {/* Input Section */}
        <section className="bg-card rounded-md border-l-4 border-neel p-5 md:p-6 flex flex-col gap-4">
          <div>
            <p className="text-sm text-mist">
              Answers are grounded only in saved family records and always cite
              their source.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="ask-carey-input"
              className="text-base font-bold text-ink"
            >
              Your question
            </label>
            <textarea
              id="ask-carey-input"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='e.g., "What is pending for Dad?" or "Did anyone book Dad&apos;s eye check-up?"'
              className="w-full rounded-md border border-stone bg-card p-3.5 text-base text-ink placeholder:text-stone"
            />
            {interim && (
              <p className="text-xs italic text-neel">Listening: {interim}</p>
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
              className="inline-flex items-center gap-2 rounded-md bg-neel px-5 py-3 text-base font-semibold text-card cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? "Checking records…" : "Ask Carey"}</span>
            </button>
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-2">
            {[
              "What is pending for Dad?",
              "Did anyone book Dad's eye check-up?",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuestion(sample)}
                className="rounded-md border border-line bg-kora px-3 py-1.5 text-xs font-semibold text-ink hover:bg-neel-soft cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-sindoor bg-sindoor-soft px-4 py-2.5 text-sm font-medium text-sindoor-text"
            >
              {error}
            </p>
          )}
        </section>
      </div>

      {/* Answer */}
      {result && (
        <div className="max-w-3xl">
          <section className="bg-card rounded-md border-l-4 border-neel p-5 md:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CareyLogo variant="mark" size="sm" decorative />
                <h3 className="text-lg font-bold text-ink">Answer</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border ${
                    result.mode === "llm"
                      ? "bg-tulsi text-card border-tulsi"
                      : "bg-neel-soft text-ink border-line"
                  }`}
                >
                  {result.mode === "llm" ? "Gemini LLM" : "Demo retrieval"}
                </span>
                <ReadAloudButton text={result.answer} />
              </div>
            </div>

            {result.fallbackReason && (
              <div className="rounded-md border-l-4 border-haldi bg-haldi-soft px-4 py-2 text-xs font-medium text-ink">
                {result.fallbackReason}
              </div>
            )}

            <div className="whitespace-pre-wrap text-base leading-relaxed text-ink">
              {result.answer}
            </div>

            {result.uncertainty && (
              <div className="rounded-md border border-line border-l-4 border-l-haldi bg-haldi-soft px-4 py-2.5 text-sm text-ink flex items-start gap-2">
                <HelpCircle
                  className="w-4 h-4 shrink-0 mt-0.5 text-ink"
                  aria-hidden="true"
                />
                <div>
                  <strong>Uncertainty:</strong> {result.uncertainty}
                </div>
              </div>
            )}

            {citedUpdates.length > 0 && (
              <div className="flex flex-col gap-2 pt-3 border-t border-line">
                <h4 className="text-sm font-bold text-ink">
                  Cited family records ({citedUpdates.length})
                </h4>
                <ul className="flex flex-col gap-2">
                  {citedUpdates.map((u) => (
                    <li
                      key={u.id}
                      className="rounded-md border border-line bg-kora p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="flex-1 min-w-[180px]">
                        <div className="font-bold text-ink text-[15px]">{u.summary}</div>
                        <div className="text-xs text-mist">
                          {formatTimestampKolkata(u.createdAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenRecord(u.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-neel bg-card px-3 py-1.5 text-sm font-semibold text-neel hover:bg-neel-soft cursor-pointer"
                      >
                        <span>Open record</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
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
  );
}
