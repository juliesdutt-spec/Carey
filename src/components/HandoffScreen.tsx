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
    <div className="max-w-[1360px] w-full mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6 flex flex-col gap-5">
      {/* Header & Controls */}
      <section className="bg-card rounded-md border-l-4 border-ink p-5 md:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-ink">
              Caregiver handoff
            </h2>
            <p className="text-sm text-mist mt-0.5">
              Built deterministically from saved records (no AI invention).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ReadAloudButton text={handoffText} />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-card px-3 py-2 text-sm font-semibold text-ink hover:bg-neel-soft cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-tulsi" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-neel px-3 py-2 text-sm font-semibold text-card cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-sm font-bold text-ink">
            <span>Person</span>
            <select
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
            >
              {state.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink">
            <span>From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink">
            <span>To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-md border border-stone bg-card px-3 py-2.5 text-base font-normal text-ink"
            />
          </label>
        </div>
      </section>

      {/* Six Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <HandoffSection
          title="What happened"
          tone="card"
          border="neel"
          icon={<Calendar className="w-5 h-5 text-neel shrink-0" aria-hidden="true" />}
        >
          {report.whatHappened.length === 0 ? (
            <EmptyNote text="No updates in this date range." />
          ) : (
            <ul className="border-l-2 border-line pl-3 flex flex-col divide-y divide-line">
              {report.whatHappened.map((u) => (
                <li key={u.id} className="py-2 first:pt-0 last:pb-0">
                  <div className="font-bold text-ink text-[15px]">{u.summary}</div>
                  <div className="text-xs font-medium text-mist">
                    {u.eventDate ? formatDateDisplay(u.eventDate) : "Date unclear"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Completed"
          tone="tulsi"
          border="tulsi"
          icon={<Check className="w-5 h-5 text-tulsi shrink-0" aria-hidden="true" />}
        >
          {report.completed.length === 0 ? (
            <EmptyNote text="Nothing marked completed in this range." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.completed.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-md border border-line bg-card p-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="text-ink text-[15px]">
                    <span className="font-bold">{i.task.title}</span>
                    {i.ownerName ? ` (${i.ownerName})` : ""}
                  </div>
                  <TaskStatusBadge status="completed" />
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Pending"
          tone="neel"
          border="neel"
          icon={<Clock className="w-5 h-5 text-neel shrink-0" aria-hidden="true" />}
        >
          {report.pending.length === 0 ? (
            <EmptyNote text="No pending tasks." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.pending.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-md border border-line bg-card p-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-ink text-[15px]">{i.task.title}</span>{" "}
                    <span className="text-xs text-mist block sm:inline">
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
          tone="card"
          border="stone"
          icon={<Calendar className="w-5 h-5 text-neel shrink-0" aria-hidden="true" />}
        >
          {report.upcomingDeadlines.length === 0 ? (
            <EmptyNote text="No dated deadlines." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.upcomingDeadlines.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-md border border-line bg-kora p-2.5 text-ink"
                >
                  <span className="font-bold text-neel text-sm">
                    {formatDateDisplay(i.task.dueDate)}:
                  </span>{" "}
                  <span className="font-semibold text-[15px]">{i.task.title}</span>
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Confirmed responsibility"
          tone="tulsi"
          border="tulsi"
          icon={<ShieldCheck className="w-5 h-5 text-tulsi shrink-0" aria-hidden="true" />}
        >
          {report.confirmedResponsibility.length === 0 ? (
            <EmptyNote text="No tasks confirmed in Carey yet." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.confirmedResponsibility.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-md border border-line bg-card p-2.5 text-ink text-[15px]"
                >
                  <strong>{i.ownerName}:</strong> {i.task.title}
                </li>
              ))}
            </ul>
          )}
        </HandoffSection>

        <HandoffSection
          title="Needs clarification"
          tone={report.needsClarification.length > 0 ? "haldi" : "card"}
          border={report.needsClarification.length > 0 ? "haldi" : "stone"}
          icon={<HelpCircle className="w-5 h-5 text-ink shrink-0" aria-hidden="true" />}
        >
          {report.needsClarification.length === 0 ? (
            <EmptyNote text="Nothing needing clarification." />
          ) : (
            <ul className="flex flex-col gap-2">
              {report.needsClarification.map((i) => (
                <li
                  key={i.task.id}
                  className="rounded-md border border-line bg-card p-2.5 flex flex-col gap-1"
                >
                  <div className="font-bold text-ink text-[15px]">
                    {i.task.title}
                    {i.ownerName ? ` (${i.ownerName})` : ""}
                  </div>
                  {i.note && (
                    <div className="text-xs font-semibold text-ink bg-haldi-soft border-l-4 border-haldi px-2.5 py-1 rounded-md">
                      {i.note}
                    </div>
                  )}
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
  tone,
  border,
  icon,
  children,
}: {
  title: string;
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
      ? "border-neel"
      : border === "tulsi"
        ? "border-tulsi"
        : border === "haldi"
          ? "border-haldi"
          : "border-stone";

  return (
    <section className={`${toneClass} rounded-md border-l-4 ${borderClass} p-4 flex flex-col gap-3`}>
      <h3 className="text-base font-bold text-ink flex items-center gap-2">
        {icon}
        <span>{title}</span>
      </h3>
      {children}
    </section>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <p className="text-sm text-mist">{text}</p>;
}
