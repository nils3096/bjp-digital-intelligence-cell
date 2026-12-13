import type { DeskLocale } from "../i18n";
import { deskCalendarYmd } from "../deskDate";
import { activePartyLeaders } from "./parties";
import type { PartyVoice } from "./parties/types";

export type { PartyLeader, PartyVoice, PartyVoicePack } from "./parties/types";

export type VoiceWindow = "today" | "week" | "lastWeek";

export const VOICE_PAGE_SIZE = 4;

export const PARTY_LEADERS = activePartyLeaders();

/** Desk cut date for Today / This week / Last week filters (IST). */
export function voicesAsOf(now = new Date()): string {
  return deskCalendarYmd(now);
}

export function voiceLine<T extends { en: string; hi: string; mr: string }>(line: T, locale: DeskLocale): string {
  if (locale === "hi") return line.hi;
  if (locale === "mr") return line.mr;
  return line.en;
}

function ymdUtc(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

function ymdOf(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

function addDays(ymd: string, days: number): string {
  const dt = ymdUtc(ymd);
  dt.setUTCDate(dt.getUTCDate() + days);
  return ymdOf(dt);
}

/** Monday of the ISO week containing `ymd`. */
export function mondayOf(ymd: string): string {
  const dt = ymdUtc(ymd);
  const dow = dt.getUTCDay();
  const offset = dow === 0 ? -6 : 1 - dow;
  dt.setUTCDate(dt.getUTCDate() + offset);
  return ymdOf(dt);
}

export function voiceWindowRange(window: VoiceWindow, asOf = voicesAsOf()): { from: string; to: string } {
  if (window === "today") return { from: asOf, to: asOf };
  const thisMonday = mondayOf(asOf);
  if (window === "week") return { from: thisMonday, to: addDays(thisMonday, 6) };
  return { from: addDays(thisMonday, -7), to: addDays(thisMonday, -1) };
}

export function voicesInWindow(voices: readonly PartyVoice[], window: VoiceWindow, asOf = voicesAsOf()) {
  const { from, to } = voiceWindowRange(window, asOf);
  return voices.filter((voice) => voice.isoDate >= from && voice.isoDate <= to);
}