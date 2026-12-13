import type { DeskLocale } from "./i18n";

const PREFIX = "dic-top-voices-summary-v1";
const TTL_MS = 10 * 60 * 1000;

type Entry = { text: string; savedAt: number };

function key(locale: DeskLocale, scopeKey: string, voiceIds: string): string {
  return `${PREFIX}-${locale}-${scopeKey}-${voiceIds}`;
}

export function readTopVoicesSummaryCache(locale: DeskLocale, scopeKey: string, voiceIds: string): string | null {
  try {
    const raw = sessionStorage.getItem(key(locale, scopeKey, voiceIds));
    if (!raw) return null;
    const hit = JSON.parse(raw) as Entry;
    if (Date.now() - hit.savedAt > TTL_MS) return null;
    return hit.text;
  } catch {
    return null;
  }
}

export function writeTopVoicesSummaryCache(
  locale: DeskLocale,
  scopeKey: string,
  voiceIds: string,
  text: string,
) {
  try {
    const entry: Entry = { text, savedAt: Date.now() };
    sessionStorage.setItem(key(locale, scopeKey, voiceIds), JSON.stringify(entry));
  } catch {
    /* quota */
  }
}