import type { DeskLocale } from "../../i18n";
import type { PartyVoice } from "../../data/parties/types";
import { voiceLine } from "../../data/partyVoices";
import { demographicsSummaryLocaleName } from "./demographicsSummary";

/**
 * Top Voices notebook summary mode:
 * - `curated` — UI shows each voice's `brief` field from the active party pack (current).
 * - `openai` — reserved: stream from `buildTopVoicesSummarySystemPrompt` + facts user message.
 */
export const TOP_VOICES_SUMMARY_MODE = "openai" as const;

export const TOP_VOICES_SUMMARY_COMPLETION = {
  temperature: 0.4,
  maxTokens: 320,
} as const;

export function buildTopVoicesSummarySystemPrompt(): string {
  return [
    "You are Drishtikon-AI briefing desk staff on recent public statements from party leaders.",
    "You receive leader names, roles, quotes, sources, and dates.",
    "Write one short analytical bullet per leader shown (same order).",
    "Format: each bullet on its own line starting with \"- \" (markdown-style).",
    "Do not invent quotes; paraphrase strategy impact for booth workers.",
    "Keep each bullet to one or two sentences.",
  ].join(" ");
}

/** Facts payload when switching TOP_VOICES_SUMMARY_MODE to openai. */
/** Extract attributable quotes from RSS headlines (one pass for all leaders). */
export function buildTopVoicesQuoteExtractionSystemPrompt(): string {
  return [
    "You extract direct public statements from news headlines about Indian political leaders.",
    "Return JSON only: { quotes: Array<{ id: string, quote: string, articleTitle: string }> }.",
    "Use the same id values as input. quote must be words the leader likely said (from headline), not reporter summary.",
    "If no clear quote, use the most salient clause from the headline. Keep each quote under 220 characters.",
    "articleTitle: short headline for the article list (can match input headline trimmed).",
  ].join(" ");
}

export function buildTopVoicesQuoteExtractionUserPrompt(
  locale: DeskLocale,
  rows: readonly { id: string; name: string; headline: string; source: string }[],
): string {
  const lang = demographicsSummaryLocaleName(locale);
  return [
    `Write each quote in ${lang}.`,
    JSON.stringify(rows, null, 0),
  ].join("\n");
}

export function buildTopVoicesSummaryUserPrompt(locale: DeskLocale, voices: readonly PartyVoice[]): string {
  const lines = voices.map((v, i) => {
    const name = voiceLine(v.name, locale);
    const role = voiceLine(v.role, locale);
    const quote = voiceLine(v.quote, locale);
    const date = voiceLine(v.date, locale);
    return `${i + 1}. ${name} (${role}) — ${date} — via ${v.sourceName}: “${quote}”`;
  });
  return [`Write in ${demographicsSummaryLocaleName(locale)}.`, "Leaders on screen:", ...lines].join("\n");
}