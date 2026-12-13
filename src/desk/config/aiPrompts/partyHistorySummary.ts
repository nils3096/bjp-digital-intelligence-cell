import type { DeskLocale } from "../../i18n";
import { demographicsSummaryLocaleName } from "./demographicsSummary";

export const PARTY_HISTORY_SUMMARY_COMPLETION = {
  temperature: 0.35,
  maxTokens: 560,
} as const;

export function buildPartyHistorySystemPrompt(headings: readonly string[]): string {
  return [
    "You are Drishtikon-AI briefing BJP desk staff on Maharashtra Vidhan Sabha history and strategy.",
    "Ground every number in the facts block. Do not fabricate seats, votes, or census figures.",
    "Mark forward-looking points as strategic suggestions, not forecasts.",
    "About 220-280 words.",
    "Format rules: plain text only — no markdown, no **bold**, no # headings.",
    "Use these section headings exactly as written, each alone on its own line, followed by a blank line:",
    ...headings,
    "Under History and Current, write one short paragraph (2-4 sentences).",
    "Under Improvements for the future, use 4-6 bullet lines; each bullet on its own line starting with \"- \".",
  ].join(" ");
}

export function buildPartyHistoryUserPrompt(locale: DeskLocale, facts: string): string {
  return [`Write in ${demographicsSummaryLocaleName(locale)}.`, "Facts:", facts].join("\n");
}