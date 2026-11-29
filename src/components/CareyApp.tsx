"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  HelpCircle,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquareText,
  Mic,
  PlusCircle,
  RotateCcw,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { signOutAction } from "@/app/actions/auth";
import { BRAND } from "@/config/brand";
import { loadState, resetDemoState, saveState } from "@/lib/storage";
import type { AuthenticatedAccount } from "@/lib/supabase/types";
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

const PAGE_META: Record<NavTab, { title: string; description: string }> = {
  home: {
    title: "Home",
    description: "Family care overview, open items, and recent activity",
  },
  add: {
    title: "Add update",
    description: "Record or type a note and verify extracted details before saving",
  },
  timeline: {
    title: "Timeline",
    description: "Chronological ledger of saved updates, commitments, and tasks",
  },
  ask: {
    title: "Ask Carey",
    description: "Questions answered strictly from saved family records",
  },
  handoff: {
    title: "Handoff",
    description: "Deterministic summary for the next caregiver",
  },
};

interface CareyAppProps {
  mode?: "authenticated" | "demo";
  authAccount?: AuthenticatedAccount | null;
}

export function CareyApp({
  mode = "demo",
  authAccount = null,
}: CareyAppProps) {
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
        <p className="font-display text-2xl font-semibold text-ink">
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

  const navItems: {
    id: NavTab;
    label: string;
    fullLabel: string;
    icon: typeof Home;
  }[] = [
    { id: "home", label: "Home", fullLabel: "Home", icon: Home },
    { id: "add", label: "Add", fullLabel: "Add update", icon: PlusCircle },
    { id: "timeline", label: "Timeline", fullLabel: "Timeline", icon: Clock },
    { id: "ask", label: "Ask", fullLabel: "Ask Carey", icon: MessageSquareText },
    { id: "handoff", label: "Handoff", fullLabel: "Handoff", icon: ClipboardList },
  ];

  const meta = PAGE_META[tab];

  return (
    <div className="min-h-screen flex bg-kora text-ink">
      {/* ─── DESKTOP NAVIGATION RAIL (Warm Card surface with crisp Line rule) ─── */}
      <aside
        aria-label="Workspace sidebar"
        className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0 bg-card border-r border-line ${
          sidebarCollapsed ? "w-[72px]" : "w-[var(--sidebar-width)]"
        }`}
      >
        {/* Brand Rail Header */}
        <div
          className={`flex items-center h-[68px] border-b border-line shrink-0 ${
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavigate("home")}
            className="inline-flex items-center rounded-[6px] p-1 cursor-pointer hover:bg-kora"
            aria-label="Carey home"
          >
            {sidebarCollapsed ? (
              <CareyLogo variant="mark" size="sm" decorative />
            ) : (
              <CareyLogo variant="compact" size="sm" />
            )}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-mist hover:text-ink hover:bg-kora cursor-pointer"
              aria-label="Collapse navigation rail"
              title="Collapse navigation rail"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Care Circle Workspace Identifier */}
        {!sidebarCollapsed && (
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center gap-2 rounded-[6px] bg-kora border border-line px-3 py-2">
              <Users className="w-4 h-4 text-neel shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-ink truncate leading-[1.3]">
                  {state.circleName}
                </div>
                <div className="text-[12px] text-mist leading-[1.3]">
                  Shared care circle
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Primary Rail Links */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 overflow-y-auto sidebar-scroll py-2"
        >
          <ul className="flex flex-col gap-1 px-2.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    aria-label={sidebarCollapsed ? item.fullLabel : undefined}
                    title={sidebarCollapsed ? item.fullLabel : undefined}
                    onClick={() => handleNavigate(item.id)}
                    className={`flex items-center gap-3 w-full min-h-[44px] rounded-[6px] px-3 py-2 text-[15px] leading-[1.35] transition-colors cursor-pointer ${
                      active
                        ? "bg-neel-soft text-ink font-semibold border border-stone border-l-[3px] border-l-neel"
                        : "text-mist font-medium border border-transparent hover:text-ink hover:bg-kora"
                    } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        active ? "text-neel" : "text-mist"
                      }`}
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    {!sidebarCollapsed && <span>{item.fullLabel}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Rail Footer */}
        <div className="border-t border-line p-3 shrink-0 flex flex-col gap-2">
          {sidebarCollapsed ? (
            <div className="flex flex-col gap-2">
              {mode === "authenticated" && authAccount ? (
                <Link
                  href="/profile"
                  aria-label="Account profile"
                  title={`Profile (${authAccount.displayName})`}
                  className="flex items-center justify-center w-full min-h-[40px] rounded-[6px] border border-stone bg-card text-ink hover:bg-neel-soft"
                >
                  <User className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  title="Sign in"
                  className="flex items-center justify-center w-full min-h-[40px] rounded-[6px] border border-stone bg-card text-ink hover:bg-neel-soft"
                >
                  <LogIn className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="flex items-center justify-center w-full min-h-[40px] rounded-[6px] border border-stone bg-kora text-ink hover:bg-neel-soft cursor-pointer"
                aria-label="Expand navigation rail"
                title="Expand navigation rail"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          ) : mode === "authenticated" && authAccount ? (
            <div className="flex flex-col gap-2">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-[6px] border border-stone bg-kora px-2.5 py-2 hover:bg-neel-soft transition-colors"
              >
                <User className="w-4 h-4 text-neel shrink-0" strokeWidth={2} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-ink truncate">
                    {authAccount.displayName}
                  </div>
                  <div className="text-[12px] text-mist truncate">
                    Account &amp; profile
                  </div>
                </div>
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="carey-btn carey-btn-secondary w-full min-h-[38px] text-[13px] py-1.5"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[13px] leading-[1.4] text-mist px-1">
                Demo Mode · records saved in browser storage.
              </p>
              <Link
                href="/login"
                className="carey-btn carey-btn-secondary w-full min-h-[38px] text-[13px] py-1.5"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
                <span>Sign in / Account</span>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* ─── MOBILE SLIDE-OUT DRAWER ─── */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="absolute inset-0 bg-ink/45"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-card border-r border-stone text-ink flex flex-col">
            <div className="flex items-center justify-between px-4 h-[64px] border-b border-line">
              <button
                type="button"
                onClick={() => handleNavigate("home")}
                className="cursor-pointer rounded-[6px] p-1"
                aria-label="Carey home"
              >
                <CareyLogo variant="compact" size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex items-center justify-center w-11 h-11 rounded-[6px] text-ink hover:bg-kora cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 pt-4 pb-2">
              <div className="flex items-center gap-2 rounded-[6px] bg-kora border border-line px-3 py-2">
                <Users className="w-4 h-4 text-neel shrink-0" strokeWidth={1.9} aria-hidden="true" />
                <span className="text-[14px] font-semibold text-ink">
                  {state.circleName}
                </span>
              </div>
            </div>

            <nav aria-label="Drawer navigation" className="flex-1 py-2 overflow-y-auto">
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
                        className={`flex items-center gap-3 w-full min-h-[48px] rounded-[6px] px-3.5 py-2.5 text-[16px] transition-colors cursor-pointer ${
                          active
                            ? "bg-neel-soft text-ink font-semibold border border-stone border-l-[3px] border-l-neel"
                            : "text-ink font-medium hover:bg-kora"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            active ? "text-neel" : "text-mist"
                          }`}
                          strokeWidth={1.9}
                          aria-hidden="true"
                        />
                        <span>{item.fullLabel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-line px-4 py-3 flex flex-col gap-2.5">
              {mode === "authenticated" && authAccount ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2 rounded-[6px] border border-stone bg-kora px-3 py-2 text-[14px] font-semibold text-ink hover:bg-neel-soft"
                  >
                    <User className="w-4 h-4 text-neel shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span className="truncate">{authAccount.displayName} · Profile</span>
                  </Link>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="carey-btn carey-btn-secondary w-full min-h-[40px] text-[14px]"
                    >
                      <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>Log out</span>
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setSidebarOpen(false)}
                  className="carey-btn carey-btn-secondary w-full min-h-[40px] text-[14px]"
                >
                  <LogIn className="w-4 h-4 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
                  <span>Sign in / Create account</span>
                </Link>
              )}
              <p className="text-[12px] text-mist">{BRAND.tagline}</p>
            </div>
          </aside>
        </div>
      )}

      {/* ─── MAIN WORKSPACE COLUMN ─── */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* ─── COMPACT TOP HEADER ─── */}
        <header className="sticky top-0 z-20 bg-card border-b border-line">
          <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-2 sm:gap-3 py-2.5 min-h-[60px] sm:min-h-[68px]">
              {/* Left: Mobile Menu + Compact Mark + Page Context */}
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="md:hidden inline-flex items-center justify-center w-11 h-11 -ml-1.5 rounded-[6px] text-ink hover:bg-kora cursor-pointer shrink-0"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate("home")}
                  className="md:hidden shrink-0 rounded-[6px] p-0.5 cursor-pointer"
                  aria-label="Carey home"
                >
                  <CareyLogo variant="mark" size="sm" decorative />
                </button>
                <div className="min-w-0">
                  <h1 className="font-display text-[19px] sm:text-[26px] lg:text-[28px] font-bold tracking-tight text-ink leading-[1.2] truncate">
                    {meta.title}
                  </h1>
                  <p className="hidden lg:block text-[14px] text-mist leading-[1.4] truncate">
                    {meta.description}
                  </p>
                </div>
              </div>

              {/* Right: Single Member Switcher + Reset Demo */}
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <label className="flex items-center gap-2 text-[14px] font-medium text-mist">
                  <span className="hidden sm:inline">Member:</span>
                  <select
                    aria-label="Switch member"
                    value={state.activeMemberId}
                    onChange={(e) => handleSwitchMember(e.target.value)}
                    className="carey-control min-h-[40px] px-2 sm:px-2.5 py-1.5 text-[14px] sm:text-[15px] font-medium max-w-[94px] sm:max-w-none"
                  >
                    {state.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <span className="hidden sm:block h-6 w-px bg-line" aria-hidden="true" />

                <button
                  type="button"
                  onClick={handleResetDemo}
                  aria-label="Reset demo data"
                  title="Reset demo data"
                  className="carey-btn carey-btn-secondary min-h-[40px] px-2.5 sm:px-3 py-1.5 text-[14px] bg-kora"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  <span className="hidden sm:inline">Reset demo</span>
                </button>
              </div>
            </div>

            {/* Secondary Prototype Mode & Voice Status Strip (Rectangular Badges) */}
            <div className="flex flex-wrap items-center gap-2 pb-2.5 pt-1 border-t border-line/60">
              {mode === "authenticated" && authAccount ? (
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1 rounded-[4px] border border-tulsi bg-tulsi-soft px-2 py-0.5 text-[12px] font-semibold leading-[1.35] text-ink hover:bg-neel-soft"
                >
                  <User className="w-3.5 h-3.5 shrink-0 text-tulsi" strokeWidth={2} aria-hidden="true" />
                  <span>Account: {authAccount.displayName}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-[4px] border border-stone bg-kora px-2 py-0.5 text-[12px] font-semibold leading-[1.35] text-ink">
                  Demo: synthetic data
                </span>
              )}

              {status.llm ? (
                <span className="inline-flex items-center gap-1 rounded-[4px] border border-tulsi bg-tulsi px-2 py-0.5 text-[12px] font-semibold leading-[1.35] text-card">
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>Mode: LLM ({status.model})</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-[4px] border border-stone border-l-[3px] border-l-haldi bg-haldi-soft px-2 py-0.5 text-[12px] font-semibold leading-[1.35] text-ink">
                  <HelpCircle className="w-3.5 h-3.5 shrink-0 text-ink" strokeWidth={2} aria-hidden="true" />
                  <span>Mode: Demo (no API key)</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-[4px] border border-stone bg-card px-2 py-0.5 text-[12px] font-semibold leading-[1.35] text-mist">
                <Mic className="w-3.5 h-3.5 shrink-0 text-neel" strokeWidth={2} aria-hidden="true" />
                <span>Voice: {voiceLabel}</span>
              </span>
            </div>
          </div>
        </header>

        {/* ─── SCREEN CONTENT ─── */}
        <main className="flex-1 min-w-0">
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

        {/* ─── CALM FOOTER & SAFETY DISCLOSURES ─── */}
        <footer className="border-t border-line bg-kora mt-10 pb-24 md:pb-0">
          <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="shrink-0">
                <CareyLogo variant="primary" size="sm" />
              </div>
              <div className="text-[14px] leading-[1.5] text-mist flex flex-col gap-1.5 max-w-2xl">
                <p>
                  <strong className="font-semibold text-ink">
                    Coordination only:
                  </strong>{" "}
                  Carey does not provide medical diagnosis, treatment advice,
                  triage, or emergency support. AI summaries are not a clinical
                  record.
                </p>
                <p>
                  <strong className="font-semibold text-ink">
                    Single-device prototype:
                  </strong>{" "}
                  All records live in this browser&apos;s localStorage.
                  &ldquo;Switch member&rdquo; simulates relatives on one device;
                  there is no multi-user sync, push notifications, or live
                  monitoring.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    href="/privacy"
                    className="font-semibold text-neel underline hover:text-ink"
                  >
                    Privacy Policy
                  </Link>
                  <Link
                    href="/terms"
                    className="font-semibold text-neel underline hover:text-ink"
                  >
                    Terms &amp; Conditions
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </footer>

        {/* ─── MOBILE BOTTOM NAVIGATION (375px-friendly 44px+ targets) ─── */}
        <nav
          aria-label="Mobile bottom navigation"
          className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t border-stone z-30 pb-[env(safe-area-inset-bottom)]"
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
                  className={`flex flex-col items-center justify-center min-h-[54px] py-1.5 px-1 text-[12px] leading-[1.2] transition-colors cursor-pointer ${
                    active
                      ? "bg-neel-soft text-neel border-t-[3px] border-t-neel font-bold"
                      : "text-ink font-medium border-t-[3px] border-t-transparent hover:bg-kora"
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5 shrink-0" strokeWidth={active ? 2.2 : 1.85} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
