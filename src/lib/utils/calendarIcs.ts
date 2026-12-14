import type { Race } from "@/features/race/types/race";

export interface RaceSessionSlot {
  id: string;
  label: string;
  startIso: string;
  durationMinutes: number;
}

/**
 * Generates standard F1 Grand Prix weekend UTC session times relative to Sunday raceDate.
 */
export function buildRaceWeekendSessions(race: Race): RaceSessionSlot[] {
  const sunday = new Date(`${race.raceDate}T13:00:00Z`);
  if (Number.isNaN(sunday.getTime())) return [];

  const shift = (daysDelta: number, utcHour: number, utcMinute = 0) => {
    const dt = new Date(sunday);
    dt.setUTCDate(dt.getUTCDate() + daysDelta);
    dt.setUTCHours(utcHour, utcMinute, 0, 0);
    return dt.toISOString();
  };

  return [
    { id: "fp1", label: "Practice 1 (FP1)", startIso: shift(-2, 9, 30), durationMinutes: 60 },
    { id: "fp2", label: "Practice 2 (FP2)", startIso: shift(-2, 13, 0), durationMinutes: 60 },
    { id: "fp3", label: "Practice 3 (FP3)", startIso: shift(-1, 10, 30), durationMinutes: 60 },
    { id: "quali", label: "Qualifying", startIso: shift(-1, 14, 0), durationMinutes: 60 },
    { id: "race", label: "Grand Prix Race", startIso: shift(0, 13, 0), durationMinutes: 120 },
  ];
}

function toIcsUtcStamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/**
 * Generates an RFC-5545 .ics calendar string for all sessions of a Grand Prix weekend.
 */
export function generateRaceIcs(race: Race): string {
  const sessions = buildRaceWeekendSessions(race);
  const nowStamp = toIcsUtcStamp(new Date());

  const events = sessions.map((session) => {
    const start = new Date(session.startIso);
    const end = new Date(start.getTime() + session.durationMinutes * 60_000);

    return [
      "BEGIN:VEVENT",
      `UID:${race.id}-${session.id}@f1community.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsUtcStamp(start)}`,
      `DTEND:${toIcsUtcStamp(end)}`,
      `SUMMARY:F1 ${race.name} — ${session.label}`,
      `LOCATION:${race.circuitName}, ${race.country}`,
      `DESCRIPTION:Round ${race.round} of the ${race.season} Formula 1 Season.`,
      "END:VEVENT",
    ].join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//F1 Community//Paddock Calendar//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadRaceIcs(race: Race) {
  const icsContent = generateRaceIcs(race);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `f1-${race.season}-round-${race.round}-${race.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
