import type { DeskBundle, DeskLocale } from "./i18n";
import { geoLabel } from "./geo";
import { masterLabel, NEWS_MASTER_CATEGORIES } from "./newsTopicMaster";
import { uniqueStories, type Observation } from "./pilot/evidence";
import type { BreakingItem, MatterStory } from "./promoMedia";
import { filterRows, countRows } from "./selectors";
import {
  assignmentMapFromTrending,
  countObservationsInCategory,
  masterTrendRowsForPeriod,
  type TrendingSnapshot,
} from "./trendingTopics";
import type { RecordRow } from "./types";

export type AssistantAction =
  | { type: "go"; page: number }
  | { type: "openCase"; index: number; tab?: number }
  | { type: "setTopic"; index: number }
  | { type: "none" };

export type AssistantSuggestion = {
  id: string;
  label: string;
  /** Fills the input when the chip is tapped */
  query: string;
  score: number;
};

export type AssistantReply = {
  text: string;
  action?: AssistantAction;
};

export type DeskAssistantContext = {
  bundle: DeskBundle;
  locale: DeskLocale;
  trending: TrendingSnapshot | null;
  records: RecordRow[];
  g: string;
  topicIndex: number;
  period: number;
  party: number;
  pg: number;
  stale: boolean;
  liveBreaking: BreakingItem[];
  liveStories: MatterStory[];
};

function tpl(template: string, vars: Record<string, string>): string {
  let out = template;
  for (const [key, val] of Object.entries(vars)) {
    out = out.split(`{${key}}`).join(val);
  }
  return out;
}

function firstClause(text: string, max = 120): string {
  const bit = text.split(/[.!?।\n]/)[0]?.trim() ?? text;
  return bit.length > max ? `${bit.slice(0, max - 1)}…` : bit;
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ");
}

type MasterCategoryScore = {
  categoryId: number;
  label: string;
  labelFull: string;
  count: number;
  share: number;
};

function filteredObservations(ctx: DeskAssistantContext): Observation[] {
  return filterRows(ctx.records, ctx.g, ctx.topicIndex, ctx.period) as Observation[];
}

function masterCategoryScores(ctx: DeskAssistantContext): MasterCategoryScore[] {
  const rows = filteredObservations(ctx);
  const total = rows.length || 1;
  const assignMap = assignmentMapFromTrending(ctx.trending);
  return masterTrendRowsForPeriod(rows, ctx.locale, assignMap, rows).map((row) => {
    const count = countObservationsInCategory(rows, row.categoryId, assignMap);
    return {
      categoryId: row.categoryId,
      label: row.label,
      labelFull: masterLabel(row.categoryId, ctx.locale, false) || row.label,
      count,
      share: count / total,
    };
  });
}

function liveHeadlines(ctx: DeskAssistantContext): string[] {
  const fromFeed = [
    ...ctx.liveBreaking.map((b) => b.line),
    ...ctx.liveStories.map((s) => s.title),
  ].filter(Boolean);
  if (fromFeed.length) return [...new Set(fromFeed)];
  return uniqueStories(ctx.records as Observation[])
    .map((row) => row.headline)
    .filter((h): h is string => Boolean(h));
}

function liveMattersBlock(ctx: DeskAssistantContext): string {
  const stories = uniqueStories(ctx.records as Observation[]).slice(0, 40);
  if (stories.length) {
    return stories
      .map((row) => {
        const when = row.collectedAt?.slice(0, 10) ?? "";
        const link = row.href ?? "";
        return `- ${row.headline ?? "Story"} ${when} ${link}`.trim();
      })
      .join("\n");
  }
  return liveHeadlines(ctx)
    .slice(0, 20)
    .map((line) => `- ${line}`)
    .join("\n");
}

export function buildAssistantSuggestions(ctx: DeskAssistantContext): AssistantSuggestion[] {
  const v = ctx.bundle.view;
  const scores = masterCategoryScores(ctx);
  const top = scores[0];
  const out: AssistantSuggestion[] = [];

  if (ctx.stale && ctx.pg === 0) {
    out.push({
      id: "stale",
      label: v.assistantStaleChip,
      query: v.assistantStaleQuery,
      score: 100,
    });
  }

  if (top && top.count > 0) {
    const sharePct = Math.round(top.share * 100);
    out.push({
      id: `trend-${top.categoryId}`,
      label: tpl(v.assistantTrendChip, { topic: top.label }),
      query: tpl(v.assistantTrendQuery, { topic: top.labelFull, share: String(sharePct) }),
      score: 80 + top.share * 20,
    });
  }

  const leadHeadline = liveHeadlines(ctx)[0];
  if (leadHeadline) {
    const matter = firstClause(leadHeadline, 48);
    out.push({
      id: "next-live",
      label: tpl(v.assistantNextChip, { matter }),
      query: tpl(v.assistantNextQuery, { matter }),
      score: 78,
    });
  }

  if (ctx.pg !== 1 && top) {
    out.push({
      id: "open-trends",
      label: tpl(v.assistantOpenTrendsChip, { topic: top.label }),
      query: tpl(v.assistantOpenTrendsQuery, { topic: top.labelFull }),
      score: 55 + (ctx.pg === 0 ? 10 : 0),
    });
  }

  const partyName = ctx.bundle.parties[ctx.party] ?? ctx.bundle.parties[0]!;
  if (ctx.pg !== 2) {
    out.push({
      id: "party-tone",
      label: tpl(v.assistantPartyChip, { party: partyName }),
      query: tpl(v.assistantPartyQuery, { party: partyName }),
      score: 45,
    });
  }

  const seen = new Set<string>();
  return out
    .filter((s) => {
      const key = s.label;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

function matchMasterCategoryId(q: string): number | null {
  const n = norm(q);
  for (const cat of NEWS_MASTER_CATEGORIES) {
    const phrases = [
      cat.label.en,
      cat.label.hi,
      cat.label.mr,
      cat.labelShort.en,
      cat.labelShort.hi,
      cat.labelShort.mr,
      ...cat.subline.en.split("·").map((s) => s.trim()),
      ...cat.subline.hi.split("·").map((s) => s.trim()),
      ...cat.subline.mr.split("·").map((s) => s.trim()),
    ]
      .map(norm)
      .filter((p) => p.length > 3);
    if (phrases.some((p) => n.includes(p))) return cat.id;
  }
  return null;
}

function matchLiveHeadline(q: string, ctx: DeskAssistantContext): string | null {
  const n = norm(q);
  for (const line of liveHeadlines(ctx)) {
    const words = norm(line).split(" ").filter((w) => w.length > 4);
    if (words.some((w) => n.includes(w))) return line;
  }
  return null;
}

export function answerDeskQuestion(ctx: DeskAssistantContext, rawQuestion: string): AssistantReply {
  const v = ctx.bundle.view;
  const q = rawQuestion.trim();
  if (!q) {
    return { text: v.assistantEmpty };
  }

  const n = norm(q);
  const rows = filteredObservations(ctx);
  const scores = masterCategoryScores(ctx);
  const assignMap = assignmentMapFromTrending(ctx.trending);

  if (ctx.stale && /stale|feed|broadcast|source|प्रसारण|स्रोत/.test(n)) {
    return {
      text: `${ctx.bundle.staleNotice}\n\n${v.assistantStaleAnswer}`,
      action: { type: "go", page: 0 },
    };
  }

  if (/trend|share|चर्चा|रुझान|वाटा|hiss/.test(n)) {
    const catId = matchMasterCategoryId(q) ?? scores[0]?.categoryId ?? 1;
    const topic = masterLabel(catId, ctx.locale, false) || scores[0]?.labelFull || "";
    const count = countObservationsInCategory(rows, catId, assignMap);
    const total = rows.length || 1;
    const share = Math.round((100 * count) / total);
    const text = tpl(v.assistantAnswerTrend, {
      topic,
      share: String(share),
      window: ctx.bundle.winLabels[ctx.period] ?? "",
      scope: geoLabel(ctx.g, ctx.bundle),
    });
    return {
      text,
      action: { type: "go", page: 1 },
    };
  }

  if (/next|should we|what now|पुढे|आगे|अगला|करावे|करें/.test(n)) {
    const matter = matchLiveHeadline(q, ctx) ?? liveHeadlines(ctx)[0];
    if (matter) {
      return {
        text: tpl(v.assistantAnswerLive, { matter }),
        action: { type: "go", page: 0 },
      };
    }
  }

  if (/oppos|विरोध|प्रतिकूल|objection|protest/.test(n)) {
    const matter = matchLiveHeadline(q, ctx) ?? liveHeadlines(ctx)[0];
    if (matter) {
      return {
        text: tpl(v.assistantAnswerLive, { matter }),
        action: { type: "go", page: 2 },
      };
    }
  }

  if (/sentiment|tone|mood|भावना|सूर|पक्ष/.test(n)) {
    const fav = countRows(rows, "s", 0);
    const total = rows.length || 1;
    const partyName = ctx.bundle.parties[ctx.party] ?? ctx.bundle.parties[0]!;
    const text = tpl(v.assistantAnswerSentiment, {
      party: partyName,
      favShare: String(Math.round((100 * fav) / total)),
      disclaimer: ctx.bundle.spokenBrief,
    });
    return {
      text,
      action: { type: "go", page: 2 },
    };
  }

  if (/summar|brief|overview|आढावा|संक्षेप|खुलासा/.test(n)) {
    const matter = matchLiveHeadline(q, ctx) ?? liveHeadlines(ctx)[0];
    if (matter) {
      return {
        text: tpl(v.assistantAnswerBrief, {
          section: ctx.bundle.pages[ctx.pg] ?? "",
          spoken: ctx.bundle.spokenBrief,
          lead: matter,
        }),
        action: { type: "go", page: 0 },
      };
    }
  }

  const matched = matchLiveHeadline(q, ctx);
  if (matched) {
    return {
      text: tpl(v.assistantAnswerLive, { matter: matched }),
      action: { type: "go", page: 0 },
    };
  }

  const matchedCat = matchMasterCategoryId(q);
  if (matchedCat != null) {
    const topic = masterLabel(matchedCat, ctx.locale, false);
    const count = countObservationsInCategory(rows, matchedCat, assignMap);
    const total = rows.length || 1;
    return {
      text: tpl(v.assistantAnswerTopic, {
        topic,
        share: String(Math.round((100 * count) / total)),
        next: v.assistantAnswerTopicNext,
      }),
      action: { type: "go", page: 1 },
    };
  }

  const lead = liveHeadlines(ctx)[0] ?? scores[0]?.labelFull ?? masterLabel(1, ctx.locale, true);
  return {
    text: tpl(v.assistantAnswerFallback, { lead, hint: v.assistantHint }),
  };
}

type LlmResult = { text: string } | null;

export async function enhanceAnswerWithLlm(
  ctx: DeskAssistantContext,
  question: string,
  localAnswer: string,
): Promise<LlmResult> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!key?.trim()) return null;

  const matters = liveMattersBlock(ctx);

  const system = [
    "You are the BJP Digital Intelligence Cell assistant.",
    "Use only the provided public news headlines and local draft answer.",
    "Do not invent voter surveys, election predictions, or publisher URLs.",
    "If a headline has a URL, you may name it as the original page.",
    "Keep answers under 120 words, plain language, actionable.",
  ].join(" ");

  const user = [
    `Locale: ${ctx.bundle.htmlLang}`,
    `Current section: ${ctx.bundle.pages[ctx.pg]}`,
    `Scope: ${ctx.g}`,
    `Stale feed: ${ctx.stale}`,
    `Matters:\n${matters}`,
    `Local analysis draft:\n${localAnswer}`,
    `User question: ${question}`,
  ].join("\n\n");

  try {
    const { openAiChatUrl, openAiRequestHeaders } = await import("./openaiChat");
    const res = await fetch(openAiChatUrl(), {
      method: "POST",
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini",
        temperature: 0.35,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    return text ? { text } : null;
  } catch {
    return null;
  }
}