import type { DeskLocale } from "./i18n";
import type { PartyVoice } from "./data/parties/types";

const PREFIX = "dic-top-voices-v1";
const TTL_MS = 10 * 60 * 1000;

type Entry = { voices: PartyVoice[]; fetchedAt: string; asOf: string };

function key(locale: DeskLocale, asOf: string): string {
  return `${PREFIX}-${locale}-${asOf}`;
}

export function readTopVoicesCache(locale: DeskLocale, asOf: string): Entry | null {
  try {
    const raw = sessionStorage.getItem(key(locale, asOf));
    if (!raw) return null;
    const hit = JSON.parse(raw) as Entry;
    if (Date.now() - new Date(hit.fetchedAt).getTime() > TTL_MS) return null;
    return hit;
  } catch {
    return null;
  }
}

export function writeTopVoicesCache(locale: DeskLocale, asOf: string, voices: PartyVoice[], fetchedAt: string) {
  try {
    const entry: Entry = { voices, fetchedAt, asOf };
    sessionStorage.setItem(key(locale, asOf), JSON.stringify(entry));
  } catch {
    /* quota */
  }
}

export function clearTopVoicesCache(locale?: DeskLocale) {
  try {
    if (!locale) {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k?.startsWith(PREFIX)) sessionStorage.removeItem(k);
      }
      return;
    }
    const locales: DeskLocale[] = [locale];
    for (const loc of locales) {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k?.startsWith(`${PREFIX}-${loc}-`)) sessionStorage.removeItem(k);
      }
    }
  } catch {
    /* ignore */
  }
}