import type { DeskLocale } from "../../i18n";

export const DEMOGRAPHICS_SUMMARY_COMPLETION = {
  temperature: 0.35,
  maxTokens: 280,
} as const;

export function demographicsSummaryLocaleName(locale: DeskLocale): string {
  if (locale === "hi") return "Hindi";
  if (locale === "mr") return "Marathi";
  return "English";
}

/** System prompt for the streaming demographics notebook summary. */
export function buildDemographicsSummarySystemPrompt(sectionHeadings: readonly string[]): string {
  const [overview, peopleAge, faith, political, strategic] = sectionHeadings;
  return [
    "You are Drishtikon-AI helping BJP desk staff interpret local demographics.",
    "You receive structured facts with numbers; use them only to infer qualitative trends — never repeat them in the answer.",
    "CRITICAL: The UI already shows charts with figures. Write zero numerals (no 0-9), no percentages, no seat counts, no crore/lakh/crore wording tied to quantities.",
    "Describe relative patterns only (e.g. larger/smaller, leading/following, predominantly, significant share, rural-leaning).",
    "Do not invent census or election statistics.",
    "About 100–150 words total, plain professional prose; keep each section to one tight sentence.",
    "Use exactly these five section headings — each alone on its own line, blank line, then one or two short sentences (no bullets):",
    overview,
    peopleAge,
    faith,
    political,
    strategic,
    "For political landscape, name parties qualitatively (who leads, who follows) without counts.",
    "For strategic priorities, one compact sentence listing focus themes separated by commas.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildDemographicsSummaryUserPrompt(
  locale: DeskLocale,
  compactFacts: string,
): string {
  return [
    `Write in ${demographicsSummaryLocaleName(locale)}. Section headings must stay exactly as listed in the system message (same spelling).`,
    "Internal facts (for reasoning only — do not echo numbers):",
    compactFacts,
  ].join("\n");
}