"use client";

import {
  Check,
  ClipboardList,
  Clock,
  HelpCircle,
  Home,
  MessageSquareText,
  Mic,
  PlusCircle,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { BRAND } from "@/config/brand";
import { loadState, resetDemoState, saveState } from "@/lib/storage";
import type {
  AppStatus,
  CareCircleState,
  Task,
  Update,
  VoiceTier,
} from "@/lib/types";
import { AddUpdateScreen } from "./AddUpdateScreen";
import { AskScreen } from "./AskScreen";
import { CareyLogo } from "./CareyLogo";
import { HandoffScreen } from "./HandoffScreen";
import { HomeScreen, type NavTab } from "./HomeScreen";
import { TimelineScreen } from "./TimelineScreen";

const emptySubscribe = () => () => {};

function detectBrowserVoiceTier(transcribeAvailable: boolean): VoiceTier {
  if (typeof window === "undefined") return "V4";
  const hasMedia =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined";
  const hasSpeech =
    "SpeechRecognition" in window || "webkitSpeechRecognition" in window;

  if (transcribeAvailable && hasMedia) return "V2";
  if (hasSpeech) return "V3";
  return "V4";
}

export function CareyApp() {
  const [state, setState] = useState<CareCircleState | null>(null);
  const [tab, setTab] = useState<NavTab>("home");
  const [highlightUpdateId, setHighlightUpdateId] = useState<string | null>(
    null
  );
  const [status, setStatus] = useState<AppStatus>({
    llm: false,
    transcribe: false,
    model: null,
  });
  const detectedTier = useSyncExternalStore(
    emptySubscribe,
    () => detectBrowserVoiceTier(status.transcribe),
    () => "V4" as VoiceTier
  );
  const [voiceTierOverride, setVoiceTierOverride] = useState<VoiceTier | null>(
    null
  );
  const voiceTier = voiceTierOverride ?? detectedTier;

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setState(loadState());
    });

    fetch("/api/status")
      .then((r) => r.json())
      .then((data: AppStatus) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setStatus({ llm: false, transcribe: false, model: null });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state) {
      saveState(state);
    }
  }, [state]);

  const handleNavigate = useCallback(
    (nextTab: NavTab, recordId?: string) => {
      setTab(nextTab);
      setHighlightUpdateId(recordId ?? null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const handleSelectPerson = (personId: string) => {
    setState((prev) => (prev ? { ...prev, selectedPersonId: personId } : prev));
  };

  const handleSwitchMember = (memberId: string) => {
    setState((prev) => (prev ? { ...prev, activeMemberId: memberId } : prev));
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setHighlightUpdateId(null);
    setTab("home");
  };

  const handleSaveUpdate = (update: Update, tasks: Task[]) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            selectedPersonId: update.personId ?? prev.selectedPersonId,
            updates: [...prev.updates, update],
            tasks: [...prev.tasks, ...tasks],
          }
        : prev
    );
    handleNavigate("timeline", update.id);
  };

  const handleToggleTaskDone = (taskId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            tasks: prev.tasks.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    status: t.status === "completed" ? "pending" : "completed",
                  }
                : t
            ),
          }
        : prev
    );
  };

  const handleConfirmTask = (taskId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) =>
      prev
        ? {
            ...prev,
            tasks: prev.tasks.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    commitment: "confirmed",
                    confirmedBy: prev.activeMemberId,
                    confirmedAt: nowIso,
                    ambiguities: t.ambiguities.filter(
                      (a) => !a.toLowerCase().includes("confirm date")
                    ),
                  }
                : t
            ),
          }
        : prev
    );
  };

  const handleEditUpdate = (updated: Update) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            updates: prev.updates.map((u) =>
              u.id === updated.id ? updated : u
            ),
          }
        : prev
    );
  };

  const handleDeleteUpdate = (updateId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            updates: prev.updates.map((u) =>
              u.id === updateId ? { ...u, deleted: true } : u
            ),
          }
        : prev
    );
  };

  if (!state) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 bg-kora">
        <CareyLogo variant="mark" size="lg" decorative />
        <p className="font-display text-xl font-bold text-ink">
          Loading {BRAND.name}...
        </p>
      </div>
    );
  }

  const voiceLabel =
    voiceTier === "V2"
      ? "Voice: V1 (Wispr/Text) + V2 (In-app mic)"
      : voiceTier === "V3"
        ? "Voice: V1 (Wispr/Text) + V3 (Browser speech)"
        : "Voice: V1 (Wispr/Text only)";

  const navItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "add", label: "Add", icon: PlusCircle },
    { id: "timeline", label: "Timeline", icon: Clock },
    { id: "ask", label: "Ask", icon: MessageSquareText },
    { id: "handoff", label: "Handoff", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-kora text-ink pb-24 md:pb-0">
      {/* Global Light Header */}
      <header className="bg-card border-b-2 border-stone md:sticky md:top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand Logo linking to Home */}
            <button
              type="button"
              onClick={() => handleNavigate("home")}
              aria-label="Carey home"
              className="inline-flex items-center rounded-md py-0.5 cursor-pointer"
            >
              <span className="hidden sm:inline-flex">
                <CareyLogo variant="primary" size="md" />
              </span>
              <span className="inline-flex sm:hidden">
                <CareyLogo variant="compact" size="sm" />
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-sm font-bold text-ink">
                <span>Switch member:</span>
                <select
                  aria-label="Switch member"
                  value={state.activeMemberId}
                  onChange={(e) => handleSwitchMember(e.target.value)}
                  className="rounded-md border-2 border-stone bg-card px-3 py-2 text-base font-medium text-ink"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-md border-2 border-stone bg-kora px-3.5 py-2 text-base font-semibold text-ink hover:bg-neel-soft cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset demo</span>
              </button>
            </div>
          </div>

          {/* Honest Rectangular Status Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-kora px-2.5 py-1 font-semibold text-ink">
              Demo: synthetic data only.
            </span>

            {status.llm ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-tulsi px-2.5 py-1 font-semibold text-card">
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Mode: LLM ({status.model})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-stone border-l-4 border-l-haldi bg-haldi-soft px-2.5 py-1 font-semibold text-ink">
                <HelpCircle
                  className="w-3.5 h-3.5 shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span>Mode: Demo (no API key)</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-card px-2.5 py-1 font-semibold text-mist">
              <Mic className="w-3.5 h-3.5 shrink-0 text-neel" aria-hidden="true" />
              <span>{voiceLabel}</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 pt-2 border-t border-line"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleNavigate(item.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-base font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-neel text-card border-b-4 border-haldi"
                      : "bg-transparent text-ink border border-transparent hover:bg-kora hover:border-stone"
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span>
                    {item.id === "add"
                      ? "Add update"
                      : item.id === "ask"
                        ? "Ask Carey"
                        : item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {tab === "home" && (
          <HomeScreen
            state={state}
            onSelectPerson={handleSelectPerson}
            onNavigate={handleNavigate}
          />
        )}
        {tab === "add" && (
          <AddUpdateScreen
            state={state}
            transcribeAvailable={status.transcribe}
            onSaveUpdate={handleSaveUpdate}
            onCancel={() => handleNavigate("home")}
            onVoiceTierDetected={setVoiceTierOverride}
          />
        )}
        {tab === "timeline" && (
          <TimelineScreen
            state={state}
            highlightUpdateId={highlightUpdateId}
            onToggleTaskDone={handleToggleTaskDone}
            onConfirmTask={handleConfirmTask}
            onEditUpdate={handleEditUpdate}
            onDeleteUpdate={handleDeleteUpdate}
          />
        )}
        {tab === "ask" && (
          <AskScreen
            state={state}
            transcribeAvailable={status.transcribe}
            onOpenRecord={(id) => handleNavigate("timeline", id)}
            onVoiceTierDetected={setVoiceTierOverride}
          />
        )}
        {tab === "handoff" && <HandoffScreen state={state} />}
      </main>

      {/* Dark Ink Safety & Brand Footer */}
      <footer className="w-full bg-ink text-card border-t-4 border-haldi mt-8">
        <div className="max-w-5xl w-full mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="shrink-0">
            <CareyLogo variant="reversed" size="md" />
          </div>
          <div className="text-sm text-line flex flex-col gap-1.5 max-w-2xl">
            <p>
              <strong className="text-card">Coordination only:</strong> Carey
              does not provide medical diagnosis, treatment advice, triage, or
              emergency support. AI summaries are not a clinical record.
            </p>
            <p>
              <strong className="text-card">Single-device prototype:</strong>{" "}
              All records live in this browser&apos;s localStorage. &ldquo;Switch
              member&rdquo; simulates relatives on one device; there is no
              multi-user sync, push notifications, or live monitoring.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t-2 border-stone z-30 grid grid-cols-5"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-2.5 px-1 text-xs font-semibold cursor-pointer ${
                active
                  ? "bg-neel text-card border-t-4 border-haldi font-bold"
                  : "text-ink hover:bg-kora"
              }`}
            >
              <Icon className="w-6 h-6 mb-0.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
