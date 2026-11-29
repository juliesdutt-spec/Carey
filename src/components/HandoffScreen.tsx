"use client";

import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { formatDateDisplay, getTodayInKolkata } from "@/lib/dates";
import {
  buildHandoffReport,
  formatHandoffAsText,
  getDefaultHandoffRange,
} from "@/lib/handoff";
import type { CareCircleState } from "@/lib/types";
import { ReadAloudButton } from "./ReadAloudButton";
import { TaskStatusBadge } from "./StatusBadge";

interface HandoffScreenProps {
  state: CareCircleState;
}

export function HandoffScreen({ state }: HandoffScreenProps) {
  const todayIso = getTodayInKolkata();
  const defaultRange = getDefaultHandoffRange(todayIso);

  const [personId, setPersonId] = useState(
    state.selectedPersonId || state.people[0]?.id || "person-dad"
  );
  const [startDate, setStartDate] = useState(defaultRange.startDate);
  const [endDate, setEndDate] = useState(defaultRange.endDate);
  const [copied, setCopied] = useState(false);

  const report = useMemo(
    () => buildHandoffReport(personId, startDate, endDate, state),
    [personId, startDate, endDate, state]
  );

  const handoffText = useMemo(() => formatHandoffAsText(report), [report]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(handoffText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownload = () => {
    const blob = new Blob([handoffText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carey-handoff-${report.personName.toLowerCase()}-${endDate}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      {/* Coordination Controls Strip */}
      <section
        aria-label="Handoff filters and export"
        className="carey-surface p-5 sm:p-6 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[24px] sm:text-[28px] font-bold text-ink leading-[1.2]">
              Caregiver handoff for {report.personName}
            </h2>
            <p className="text-[15px] text-mist mt-1">
              Built deterministically from saved records between{" "}
              {formatDateDisplay(startDate)} and {formatDateDisplay(endDate)} —
              no AI invention.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ReadAloudButton text={handoffText} />
            <button
              type="button"
              onClick={handleCopy}
              className="carey-btn carey-btn-secondary min-h-[40px] px-3.5 py-2 text-[15px]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-tulsi shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="carey-btn carey-btn-primary min-h-[40px] px-3.5 py-2 text-[15px]"
            >
              <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-line">
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-ink min-w-0">
            <span>Person cared for</span>
            <select
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
            >
              {state.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-ink min-w-0">
            <span>From date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-ink min-w-0">
            <span>To date</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="carey-control min-h-[44px] px-3 py-2 text-[16px]"
            />
          </label>
        </div>
      </section>

      {/* Priority-First Coordination Grid (6 Deterministic Sections) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <HandoffSection
          title="Needs clarification"
          count={report.needsClarification.length}
          tone={report.needsClarification.length > 0 ? "haldi" : "card"}
          border={report.needsClarification.length > 0 ? "haldi" : "stone"}
          icon={
            <HelpCircle
              className="w-5 h-5 text-ink shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          }
        >
          {report.needsClarification.length === 0 ? (
            <EmptyNote text="Nothing needing clarification." />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {report.needsClarification.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-[6px] border border-stone bg-card p-3 flex flex-col gap-1"
                >
                  <div className="text-[16px] font-semibold text-ink">
                    {i.task.title}
                    {i.ownerName ? ` (${i.ownerName})` : ""}
                  </div>
                  {i.note && (
                    <div className="rounded-[4px] border-l-[3px] border-haldi bg-haldi-soft px-2.5 py-1 text-[14px] font-medium text-ink">
                      {i.note}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Pending"
          count={report.pending.length}
          tone={report.pending.length > 0 ? "neel" : "card"}
          border={report.pending.length > 0 ? "neel" : "stone"}
          icon={
            <Clock
              className="w-5 h-5 text-neel shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          }
        >
          {report.pending.length === 0 ? (
            <EmptyNote text="No pending tasks." />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {report.pending.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-[6px] border border-stone bg-card p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-[16px] font-semibold text-ink">
                      {i.task.title}
                    </span>{" "}
                    <span className="text-[14px] text-mist block sm:inline">
                      (
                      {i.task.dueDate
                        ? `due ${formatDateDisplay(i.task.dueDate)}`
                        : i.task.dueDateText || "no due date"}
                      )
                    </span>
                  </div>
                  <TaskStatusBadge status="pending" />
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Upcoming deadlines"
          count={report.upcomingDeadlines.length}
          tone="card"
          border="stone"
          icon={
            <Calendar
              className="w-5 h-5 text-neel shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          }
        >
          {report.upcomingDeadlines.length === 0 ? (
            <EmptyNote text="No dated deadlines." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.upcomingDeadlines.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-[6px] border border-stone bg-kora p-3 text-ink"
                >
                  <span className="text-[15px] font-bold text-neel">
                    {formatDateDisplay(i.task.dueDate)}:
                  </span>{" "}
                  <span className="text-[16px] font-semibold">
                    {i.task.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Confirmed responsibility"
          count={report.confirmedResponsibility.length}
          tone={report.confirmedResponsibility.length > 0 ? "tulsi" : "card"}
          border={report.confirmedResponsibility.length > 0 ? "tulsi" : "stone"}
          icon={
            <ShieldCheck
              className="w-5 h-5 text-tulsi shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          }
        >
          {report.confirmedResponsibility.length === 0 ? (
            <EmptyNote text="No tasks confirmed in Carey yet." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.confirmedResponsibility.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-[6px] border border-stone bg-card p-3 text-[16px] text-ink"
                >
                  <strong className="font-semibold">{i.ownerName}:</strong>{" "}
                  {i.task.title}
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="What happened"
          count={report.whatHappened.length}
          tone="card"
          border="neel"
          icon={
            <Calendar
              className="w-5 h-5 text-neel shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          }
        >
          {report.whatHappened.length === 0 ? (
            <EmptyNote text="No updates in this date range." />
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {report.whatHappened.map((u) => (
                <li key={u.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-[16px] font-semibold text-ink">
                    {u.summary}
                  </div>
                  <div className="text-[14px] text-mist">
                    {u.eventDate
                      ? formatDateDisplay(u.eventDate)
                      : "Date unclear"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Completed"
          count={report.completed.length}
          tone={report.completed.length > 0 ? "tulsi" : "card"}
          border={report.completed.length > 0 ? "tulsi" : "stone"}
          icon={
            <Check
              className="w-5 h-5 text-tulsi shrink-0"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          }
        >
          {report.completed.length === 0 ? (
            <EmptyNote text="Nothing marked completed in this range." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.completed.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-[6px] border border-stone bg-card p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="text-[16px] text-ink">
                    <span className="font-semibold">{i.task.title}</span>
                    {i.ownerName ? ` (${i.ownerName})` : ""}
                  </div>
                  <TaskStatusBadge status="completed" />
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>
      </div>
    </div>
  );
}

function HandoffSection({
  title,
  count,
  tone,
  border,
  icon,
  children,
}: {
  title: string;
  count: number;
  tone: "card" | "neel" | "tulsi" | "haldi";
  border: "neel" | "tulsi" | "haldi" | "stone";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const toneClass =
    tone === "neel"
      ? "bg-neel-soft"
      : tone === "tulsi"
        ? "bg-tulsi-soft"
        : tone === "haldi"
          ? "bg-haldi-soft"
          : "bg-card";

  const borderClass =
    border === "neel"
      ? "border-l-neel"
      : border === "tulsi"
        ? "border-l-tulsi"
        : border === "haldi"
          ? "border-l-haldi"
          : "border-l-stone";

  return (
    <section
      className={`${toneClass} rounded-[8px] border border-stone border-l-4 ${borderClass} p-5 flex flex-col gap-3`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-[19px] font-bold text-ink flex items-center gap-2 leading-[1.25]">
          {icon}
          <span>{title}</span>
        </h3>
        <span className="font-display text-[18px] font-bold text-ink tabular-nums">
          {count}
        </span>
      </div>
      {children}
    </section>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <p className="text-[15px] text-mist">{text}</p>;
}
