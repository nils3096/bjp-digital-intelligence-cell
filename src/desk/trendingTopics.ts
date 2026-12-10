import type { DeskLocale } from "./i18n";
import {
  classifyHeadlineToCategory,
  masterCategoriesForPrompt,
  masterLabel,
  masterSubline,
  NEWS_MASTER_CATEGORIES,
} from "./newsTopicMaster";
import { openAiChatUrl, openAiRequestHeaders } from "./openaiChat";
import type { Observation } from "./pilot/evidence";
import { uniqueStories } from "./pilot/evidence";

/** One colour per master category (01–10). */
export const TREND_TOPIC_COLORS = [
  "#267254",
  "#bd7839",
  "#547aaa",
  "#7c5cbf",
  "#c45c7a",
  "#1a8a7a",
  "#b8860b",
  "#5c6b7a",
  "#2d6a9f",
  "#8f6b4e",
] as const;

const TREND_PROMPT_VERSION = "bjp-trend-master-v1";
const TREND_STORE = "dic-trending-topics-v1";
const REQUEST_TIMEOUT_MS = 40_000;
const MAX_HEADLINES = 50;

export type TrendingTopic = {
  id: string;
  categoryId: number;
  label: string;
  subline: string;
  keywords: string[];
  groupIds: string[];
  favourCount: number;
};

export type TrendingSnapshot = {
  topics: TrendingTopic[];
  labels: string[];
  values: number[];
  favourCounts: number[];
  method: "ai" | "taxonomy";
  updatedAt: string;
};

function readStore(): Record<string, TrendingSnapshot> {
  try {
    const raw = JSON.parse(sessionStorage.getItem(TREND_STORE) || "{}") as Record<string, TrendingSnapshot>;
    const out: Record<string, TrendingSnapshot> = {};
    for (const [key, val] of Object.entries(raw)) {
      if (!key.startsWith(`${TREND_PROMPT_VERSION}::`) || !val?.topics?.length) continue;
      out[key] = val;
    }
    return out;
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, TrendingSnapshot>) {
  try {
    sessionStorage.setItem(TREND_STORE, JSON.stringify(store));
  } catch {
    /* quota */
  }
}

function cacheKey(rows: Observation[], locale: DeskLocale): string {
  const stories = uniqueStories(rows).filter((r) => r.headline?.trim());
  const sig = stories
    .slice(0, MAX_HEADLINES)
    .map((r) => r.dedupGroup)
    .join("\n");
  return `${TREND_PROMPT_VERSION}::${locale}::${sig}`;
}

function openAiModel(): string {
  return (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini";
}

function aiReady(): boolean {
  if (import.meta.env.VITE_DISABLE_DESK_AI === "true") return false;
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (key?.trim()) return true;
  if (import.meta.env.DEV) return true;
  return import.meta.env.VITE_DESK_OPENAI_PROXY === "1";
}

function emptyBuckets(locale: DeskLocale): TrendingTopic[] {
  return NEWS_MASTER_CATEGORIES.map((cat) => ({
    id: `master-${cat.id}`,
    categoryId: cat.id,
    label: masterLabel(cat.id, locale, true),
    subline: masterSubline(cat.id, locale),
    keywords: [],
    groupIds: [],
    favourCount: 0,
  }));
}

function snapshotFromBuckets(buckets: TrendingTopic[], method: TrendingSnapshot["method"]): TrendingSnapshot {
  const active = buckets
    .filter((b) => b.groupIds.length > 0)
    .sort((a, b) => b.groupIds.length - a.groupIds.length);
  const labels = active.map((t) => t.label);
  const values = active.map((t) => t.groupIds.length);
  const favourCounts = active.map((t) => t.favourCount);
  return {
    topics: active,
    labels,
    values,
    favourCounts,
    method,
    updatedAt: new Date().toISOString(),
  };
}

function assignToBucket(buckets: TrendingTopic[], story: Observation, categoryId: number) {
  const bucket = buckets.find((b) => b.categoryId === categoryId) ?? buckets[0];
  if (!bucket) return;
  if (bucket.groupIds.includes(story.dedupGroup)) return;
  bucket.groupIds.push(story.dedupGroup);
  if (story.s === 0) bucket.favourCount += 1;
}

function taxonomyClassifyStories(stories: Observation[], locale: DeskLocale): TrendingSnapshot {
  const buckets = emptyBuckets(locale);
  for (const story of stories) {
    const id = classifyHeadlineToCategory(story.headline ?? "", story.sourceName ?? "");
    assignToBucket(buckets, story, id);
  }
  return snapshotFromBuckets(buckets, "taxonomy");
}

function normalizeCategoryId(v: unknown): number | null {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 1 || n > 10) return null;
  return Math.floor(n);
}

type AiAssign = { index?: number; category_id?: number };

async function fetchAiAssignments(stories: Observation[]): Promise<Map<number, number> | null> {
  if (!aiReady() || stories.length < 1) return null;

  const numbered = stories.slice(0, MAX_HEADLINES).map((row, index) => ({
    index,
    headline: row.headline?.trim() ?? "",
    source: row.sourceName?.trim() || undefined,
  }));

  const taxonomy = masterCategoriesForPrompt();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(openAiChatUrl(), {
      signal: ctrl.signal,
      method: "POST",
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: openAiModel(),
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "You classify Indian news headlines for the BJP Digital Intelligence Cell.",
              "Use ONLY the 10 master category ids below. Do not invent new topics or use place names (e.g. Punjab, India) as categories.",
              "Pick the single best category by subject of the story — e.g. delimitation → 1, GDP → 2, highway → 6, army → 8.",
              "State or city names alone do not define the category; use what the story is about.",
              JSON.stringify(taxonomy),
              'Return JSON only: { "items": [ { "index": number, "category_id": 1|2|3|4|5|6|7|8|9|10 } ] }',
              "One item per headline index, same order, each index once.",
            ].join(" "),
          },
          { role: "user", content: JSON.stringify(numbered) },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { items?: unknown[] };
    const items = Array.isArray(parsed.items) ? (parsed.items as AiAssign[]) : [];
    if (!items.length) return null;

    const out = new Map<number, number>();
    items.forEach((item, i) => {
      const index = typeof item.index === "number" ? item.index : i;
      const cat = normalizeCategoryId(item.category_id);
      if (cat != null) out.set(index, cat);
    });
    return out.size ? out : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function classifyWithAi(stories: Observation[], locale: DeskLocale): Promise<TrendingSnapshot> {
  const slice = stories.slice(0, MAX_HEADLINES);
  const assignments = await fetchAiAssignments(slice);
  const buckets = emptyBuckets(locale);

  slice.forEach((story, index) => {
    const catId = assignments?.get(index) ?? classifyHeadlineToCategory(story.headline ?? "", story.sourceName ?? "");
    assignToBucket(buckets, story, catId);
  });

  for (const story of stories.slice(MAX_HEADLINES)) {
    const catId = classifyHeadlineToCategory(story.headline ?? "", story.sourceName ?? "");
    assignToBucket(buckets, story, catId);
  }

  return snapshotFromBuckets(buckets, assignments ? "ai" : "taxonomy");
}

export async function resolveTrendingTopics(rows: Observation[], locale: DeskLocale): Promise<TrendingSnapshot> {
  const stories = uniqueStories(rows).filter((s) => s.headline?.trim());
  if (!stories.length) {
    return snapshotFromBuckets([], "taxonomy");
  }

  const key = cacheKey(rows, locale);
  const cached = readStore()[key];
  if (cached) return cached;

  const snap = aiReady() ? await classifyWithAi(stories, locale) : taxonomyClassifyStories(stories, locale);
  const store = readStore();
  store[key] = snap;
  writeStore(store);
  return snap;
}

export function storiesForTrendingTopic(rows: Observation[], topic: TrendingTopic): Observation[] {
  const ids = new Set(topic.groupIds);
  return uniqueStories(rows.filter((r) => ids.has(r.dedupGroup)) as Observation[]);
}

/** Last-week count for the same master category. */
export function countTrendingTopicInRows(rows: Observation[], topic: TrendingTopic): number {
  const stories = uniqueStories(rows.filter((r) => r.headline?.trim()) as Observation[]);
  let n = 0;
  for (const story of stories) {
    const cat = classifyHeadlineToCategory(story.headline ?? "", story.sourceName ?? "");
    if (cat === topic.categoryId) n += 1;
  }
  return n;
}

/** Stable colours by master category id when rendering a sorted subset. */
export function colorForCategoryId(categoryId: number): string {
  const idx = Math.max(0, Math.min(9, categoryId - 1));
  return TREND_TOPIC_COLORS[idx]!;
}

/** Lines on the 14-day spark chart (colours stay readable). */
export const TREND_DAILY_LINE_LIMIT = 3;

export type MasterTrendRow = {
  categoryId: number;
  label: string;
  color: string;
};

export function assignmentMapFromTrending(trending: TrendingSnapshot | null): Map<string, number> {
  const m = new Map<string, number>();
  if (!trending) return m;
  for (const topic of trending.topics) {
    for (const gid of topic.groupIds) {
      m.set(gid, topic.categoryId);
    }
  }
  return m;
}

export function observationMasterCategory(obs: Observation, assignMap: Map<string, number>): number {
  const cached = assignMap.get(obs.dedupGroup);
  if (cached != null) return cached;
  return classifyHeadlineToCategory(obs.headline ?? "", obs.sourceName ?? "");
}

export function countObservationsInCategory(
  rows: Observation[],
  categoryId: number,
  assignMap: Map<string, number>,
): number {
  return uniqueStories(rows.filter((r) => observationMasterCategory(r, assignMap) === categoryId) as Observation[])
    .length;
}

/** Master categories present in `rows`, ordered by volume in `sortBy` (default `rows`). */
export function masterTrendRowsForPeriod(
  rows: Observation[],
  locale: DeskLocale,
  assignMap: Map<string, number>,
  sortBy?: Observation[],
): MasterTrendRow[] {
  const sortRef = sortBy ?? rows;
  const ids = new Set<number>();
  for (const r of rows) {
    ids.add(observationMasterCategory(r, assignMap));
  }
  return [...ids]
    .map((categoryId) => ({
      categoryId,
      label: masterLabel(categoryId, locale, true),
      color: colorForCategoryId(categoryId),
      weight: countObservationsInCategory(sortRef, categoryId, assignMap),
    }))
    .sort((a, b) => b.weight - a.weight || a.categoryId - b.categoryId)
    .map(({ categoryId, label, color }) => ({ categoryId, label, color }));
}