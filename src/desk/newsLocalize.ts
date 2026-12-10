import type { DeskLocale } from "./i18n/types";
import { openAiChatUrl, openAiRequestHeaders } from "./openaiChat";

const TR_STORE = "dic-headline-tr-v1";

function trKey(locale: DeskLocale, text: string): string {
  return `${locale}::${text}`;
}

function readTr(locale: DeskLocale, text: string): string | null {
  try {
    const store = JSON.parse(sessionStorage.getItem(TR_STORE) || "{}") as Record<string, string>;
    return store[trKey(locale, text)] ?? null;
  } catch {
    return null;
  }
}

function writeTr(locale: DeskLocale, original: string, translated: string) {
  try {
    const store = JSON.parse(sessionStorage.getItem(TR_STORE) || "{}") as Record<string, string>;
    store[trKey(locale, original)] = translated;
    sessionStorage.setItem(TR_STORE, JSON.stringify(store));
  } catch {
    /* quota */
  }
}

export function headlineLocaleRank(title: string, locale: DeskLocale): number {
  const deva = /[\u0900-\u097F]/.test(title);
  const latin = /[A-Za-z]{3,}/.test(title);
  if (locale === "en") {
    if (latin && !deva) return 2;
    if (deva) return 0;
    return 1;
  }
  return deva ? 2 : latin ? 0 : 1;
}

export function needsHeadlineTranslation(title: string, locale: DeskLocale): boolean {
  if (locale === "en") return false;
  return headlineLocaleRank(title, locale) < 2;
}

async function translateBatch(batch: string[], locale: "hi" | "mr"): Promise<string[]> {
  const language = locale === "hi" ? "Hindi" : "Marathi";
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 25_000);
  let res: Response;
  try {
    res = await fetch(openAiChatUrl(), {
      signal: ctrl.signal,
      method: "POST",
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              `Translate each news headline into ${language}.`,
              "Keep party names, person names, place names, and numbers accurate.",
              'Return JSON only: { "headlines": string[] } with the same count and order as the input.',
            ].join(" "),
          },
          { role: "user", content: JSON.stringify(batch) },
        ],
      }),
    });
  } finally {
    window.clearTimeout(timer);
  }
  if (!res.ok) return batch;
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) return batch;
  try {
    const parsed = JSON.parse(raw) as { headlines?: string[] };
    if (!parsed.headlines || parsed.headlines.length !== batch.length) return batch;
    return parsed.headlines.map((line, i) => line?.trim() || batch[i]!);
  } catch {
    return batch;
  }
}

export async function translateHeadlines(headlines: string[], locale: DeskLocale): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (locale === "en") {
    for (const h of headlines) out.set(h, h);
    return out;
  }

  const pending: string[] = [];
  for (const h of headlines) {
    const cached = readTr(locale, h);
    if (cached) {
      out.set(h, cached);
      continue;
    }
    if (needsHeadlineTranslation(h, locale)) pending.push(h);
    else out.set(h, h);
  }

  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!pending.length || !apiKey?.trim()) {
    for (const h of pending) out.set(h, h);
    return out;
  }

  for (let i = 0; i < pending.length; i += 16) {
    const batch = pending.slice(i, i + 16);
    try {
      const translated = await translateBatch(batch, locale);
      batch.forEach((orig, idx) => {
        const next = translated[idx] || orig;
        out.set(orig, next);
        writeTr(locale, orig, next);
      });
    } catch {
      batch.forEach((orig) => out.set(orig, orig));
    }
  }
  return out;
}