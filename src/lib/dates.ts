const KOLKATA_TZ = "Asia/Kolkata";

const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Kolkata.
 */
export function getTodayInKolkata(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: KOLKATA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Adds `days` calendar days to a YYYY-MM-DD string using UTC math.
 */
export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Formats YYYY-MM-DD into a human-friendly date, e.g. "Sat, 5 Dec 2026".
 */
export function formatDateDisplay(isoDate: string | null): string {
  if (!isoDate) return "Date unclear";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

/**
 * Formats an ISO timestamp into Asia/Kolkata display string.
 */
export function formatTimestampKolkata(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return isoTimestamp;
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: KOLKATA_TZ,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(dt) + " IST"
  );
}

/**
 * Deterministic date phrase resolver in Asia/Kolkata.
 * Never delegates date math to an LLM.
 */
export function resolveDatePhrase(
  rawPhrase: string | null | undefined,
  todayIso: string
): { date: string | null; ambiguities: string[] } {
  const phrase = (rawPhrase ?? "").trim();
  if (!phrase) {
    return { date: null, ambiguities: [] };
  }

  const lower = phrase.toLowerCase();

  // Exact YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(phrase)) {
    return { date: phrase, ambiguities: [] };
  }

  if (/\bday after tomorrow\b/.test(lower)) {
    return { date: addDays(todayIso, 2), ambiguities: [] };
  }

  if (/\btoday\b/.test(lower)) {
    return { date: todayIso, ambiguities: [] };
  }

  if (/\btomorrow\b/.test(lower)) {
    return { date: addDays(todayIso, 1), ambiguities: [] };
  }

  if (/\byesterday\b/.test(lower)) {
    return { date: addDays(todayIso, -1), ambiguities: [] };
  }

  // Match weekday names (e.g. "Saturday", "on Saturday", "next Saturday")
  for (let idx = 0; idx < WEEKDAYS.length; idx++) {
    const dayName = WEEKDAYS[idx];
    const re = new RegExp(`\\b${dayName}\\b`, "i");
    if (re.test(lower)) {
      const [y, m, d] = todayIso.split("-").map(Number);
      const todayUtc = new Date(Date.UTC(y, m - 1, d));
      const currentWeekday = todayUtc.getUTCDay();
      let delta = idx - currentWeekday;
      if (delta <= 0) {
        delta += 7;
      }
      const resolved = addDays(todayIso, delta);
      return {
        date: resolved,
        ambiguities: [
          `confirm date: "${phrase}" resolved to next ${dayName[0].toUpperCase()}${dayName.slice(1)} (${formatDateDisplay(resolved)})`,
        ],
      };
    }
  }

  return {
    date: null,
    ambiguities: [`Unclear date: "${phrase}"`],
  };
}
