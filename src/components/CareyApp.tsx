"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  HelpCircle,
  Home,
  Menu,
  MessageSquareText,
  Mic,
  PlusCircle,
  RotateCcw,
  X,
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

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
      setSidebarOpen(false);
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
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 bg-kora">
        <CareyLogo variant="mark" size="lg" decorative />
        <p className="font-display text-2xl font-bold text-ink">
          Loading {BRAND.name}…
        </p>
      </div>
    );
  }

  const voiceLabel =
    voiceTier === "V2"
      ? "V1 + V2 (Mic)"
      : voiceTier === "V3"
        ? "V1 + V3 (Browser)"
        : "V1 (Text)";

  const navItems: { id: NavTab; label: string; fullLabel: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", fullLabel: "Home", icon: Home },
    { id: "add", label: "Add", fullLabel: "Add update", icon: PlusCircle },
    { id: "timeline", label: "Timeline", fullLabel: "Timeline", icon: Clock },
    { id: "ask", label: "Ask", fullLabel: "Ask Carey", icon: MessageSquareText },
    { id: "handoff", label: "Handoff", fullLabel: "Handoff", icon: ClipboardList },
  ];

  const pageTitle = navItems.find((i) => i.id === tab)?.fullLabel ?? "Carey";

  return (
    <div className="min-h-screen flex bg-kora text-ink">
      {/* ─── DESKTOP SIDEBAR ─── */}
      <aside
        className={`hidden md:flex flex-col fixed inset-y-0 left-0 z-30 bg-ink text-card transition-all duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-[var(--sidebar-width)]"
        }`}
      >
        {/* Sidebar Header */}
        <div className={`flex items-center border-b border-card/10 ${sidebarCollapsed ? "justify-center px-2 py-4" : "justify-between px-5 py-4"}`}>
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => handleNavigate("home")}
              className="cursor-pointer"
              aria-label="Carey home"
            >
              <CareyLogo variant="mark" size="sm" decorative />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNavigate("home")}
              className="cursor-pointer"
              aria-label="Carey home"
            >
              <CareyLogo variant="reversed" size="sm" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`text-line hover:text-card cursor-pointer ${sidebarCollapsed ? "hidden" : ""}`}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto sidebar-scroll py-3">
          <ul className="flex flex-col gap-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => handleNavigate(item.id)}
                    className={`flex items-center gap-3 w-full rounded-md px-3 py-2.5 text-[15px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-neel text-card"
                        : "text-line hover:text-card hover:bg-card/5"
                    } ${sidebarCollapsed ? "justify-center" : ""}`}
                    title={sidebarCollapsed ? item.fullLabel : undefined}
                  >
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && <span>{item.fullLabel}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        {!sidebarCollapsed && (
          <div className="border-t border-card/10 px-4 py-3 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs text-line">
              {status.llm ? (
                <span className="inline-flex items-center gap-1 text-tulsi-soft">
                  <Check className="w-3 h-3" aria-hidden="true" />
                  LLM
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-haldi">
                  <HelpCircle className="w-3 h-3" aria-hidden="true" />
                  Demo
                </span>
              )}
              <span className="text-card/30">·</span>
              <span className="inline-flex items-center gap-1">
                <Mic className="w-3 h-3" aria-hidden="true" />
                {voiceLabel}
              </span>
            </div>
            <p className="text-[11px] text-card/40 leading-tight">
              {state.circleName}
            </p>
          </div>
        )}
      </aside>

      {/* ─── MOBILE SIDEBAR OVERLAY ─── */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-ink/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-ink text-card flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-card/10">
              <button
                type="button"
                onClick={() => handleNavigate("home")}
                className="cursor-pointer"
                aria-label="Carey home"
              >
                <CareyLogo variant="reversed" size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-line hover:text-card cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 py-3 overflow-y-auto">
              <ul className="flex flex-col gap-1 px-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => handleNavigate(item.id)}
                        className={`flex items-center gap-3 w-full rounded-md px-4 py-3 text-base font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-neel text-card"
                            : "text-line hover:text-card hover:bg-card/5"
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span>{item.fullLabel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="border-t border-card/10 px-5 py-3 text-xs text-line">
              <p>{state.circleName}</p>
            </div>
          </aside>
        </div>
      )}

      {/* ─── MAIN CONTENT AREA ─── */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${
        sidebarCollapsed ? "md:ml-[68px]" : "md:ml-[var(--sidebar-width)]"
      }`}>
        {/* ─── TOP HEADER ─── */}
        <header className="sticky top-0 z-20 bg-card border-b border-line">
          <div className="max-w-[1360px] mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 h-14 md:h-[60px]">
              {/* Mobile: hamburger + page title */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="md:hidden p-1.5 rounded-md text-ink hover:bg-kora cursor-pointer"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate("home")}
                  className="md:hidden cursor-pointer"
                  aria-label="Carey home"
                >
                  <CareyLogo variant="mark" size="sm" decorative />
                </button>
                <h1 className="text-lg md:text-xl font-display font-bold text-ink">
                  {pageTitle}
                </h1>
              </div>

              {/* Right: member selector + reset */}
              <div className="flex items-center gap-2 md:gap-3">
                <label className="hidden sm:flex items-center gap-2 text-sm font-medium text-mist">
                  <span className="hidden lg:inline">Member:</span>
                  <select
                    aria-label="Switch member"
                    value={state.activeMemberId}
                    onChange={(e) => handleSwitchMember(e.target.value)}
                    className="rounded-md border border-line bg-card px-2.5 py-1.5 text-sm font-medium text-ink"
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
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-kora px-2.5 py-1.5 text-sm font-semibold text-ink hover:bg-neel-soft cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Reset demo</span>
                </button>

                {/* Mobile member selector */}
                <select
                  aria-label="Switch member"
                  value={state.activeMemberId}
                  onChange={(e) => handleSwitchMember(e.target.value)}
                  className="sm:hidden rounded-md border border-line bg-card px-2 py-1.5 text-sm font-medium text-ink max-w-[100px]"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status indicators - subtle row */}
            <div className="flex items-center gap-2 pb-2 -mt-1 text-xs">
              <span className="inline-flex items-center gap-1 text-stone">
                Demo data
              </span>
              <span className="text-line">·</span>
              {status.llm ? (
                <span className="inline-flex items-center gap-1 text-tulsi font-medium">
                  <Check className="w-3 h-3" aria-hidden="true" />
                  LLM ({status.model})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-stone font-medium">
                  <HelpCircle className="w-3 h-3" aria-hidden="true" />
                  Demo mode
                </span>
              )}
              <span className="text-line">·</span>
              <span className="inline-flex items-center gap-1 text-stone">
                <Mic className="w-3 h-3" aria-hidden="true" />
                Voice: {voiceLabel}
              </span>
            </div>
          </div>
        </header>

        {/* ─── PAGE CONTENT ─── */}
        <main className="flex-1">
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

        {/* ─── FOOTER ─── */}
        <footer className="bg-ink text-card/70 border-t border-card/10 mt-auto pb-16 md:pb-0">
          <div className="max-w-[1360px] mx-auto px-4 md:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="hidden sm:block shrink-0">
                <CareyLogo variant="reversed" size="sm" />
              </div>
              <div className="text-xs leading-relaxed flex flex-col gap-1 max-w-xl">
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
          </div>
        </footer>

        {/* ─── MOBILE BOTTOM NAVIGATION ─── */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t border-line z-30"
        >
          <div className="grid grid-cols-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleNavigate(item.id)}
                  className={`flex flex-col items-center justify-center py-2 px-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? "text-neel"
                      : "text-mist hover:text-ink"
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-0.5 ${active ? "text-neel" : ""}`} aria-hidden="true" />
                  <span>{item.label}</span>
                  {active && <span className="block w-5 h-0.5 bg-haldi mt-0.5" />}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
