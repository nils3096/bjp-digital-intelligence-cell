import {
  buildTopVoicesQuoteExtractionSystemPrompt,
  buildTopVoicesQuoteExtractionUserPrompt,
} from "./config/aiPrompts";
import { deskCalendarYmd } from "./deskDate";
import type { PartyLeader, PartyVoice } from "./data/parties/types";
import { PARTY_LEADERS, voiceLine, voicesAsOf } from "./data/partyVoices";
import {
  fetchGnewsRss,
  gnewsFeedSpecForLocale,
  parseGnewsRss,
  type GnewsRawItem,
} from "./gnewsRssClient";
import type { DeskLocale } from "./i18n";
import { openAiChatUrl, openAiRequestHeaders } from "./openaiChat";
import { resolvePublisherHref } from "./publisherHref";
import { readTopVoicesCache, writeTopVoicesCache } from "./topVoicesCache";

export type FetchPartyVoicesResult =
  | { ok: true; voices: PartyVoice[]; fetchedAt: string; asOf: string }
  | { ok: false; reason: "feed" | "no_key" | "extract" | "network" };

function isoYmdFromPub(pubDate: string, fallback: string): string {
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function displayDateFromIso(iso: string, locale: DeskLocale): string {
  const d = new Date(`${iso}T12:00:00Z`);
  const loc = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
  return d.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });
}

function leaderMatchesHeadline(leader: PartyLeader, headline: string): boolean {
  const blob = headline.toLowerCase();
  if (blob.includes(leader.name.en.toLowerCase())) return true;
  if (leader.name.hi && headline.includes(leader.name.hi)) return true;
  if (leader.name.mr && headline.includes(leader.name.mr)) return true;
  return false;
}

function pickArticle(items: GnewsRawItem[], leader: PartyLeader): GnewsRawItem | null {
  for (const item of items) {
    if (!item.title) continue;
    if (leaderMatchesHeadline(leader, item.title)) return item;
  }
  return items[0] ?? null;
}

async function fetchLeaderFeed(leader: PartyLeader, locale: DeskLocale): Promise<GnewsRawItem[]> {
  const spec = gnewsFeedSpecForLocale(locale);
  const q = leader.rssQuery[locale] || leader.rssQuery.en;
  try {
    const xml = await fetchGnewsRss({ q, ...spec });
    return parseGnewsRss(xml);
  } catch {
    return [];
  }
}

type QuoteRow = { id: string; quote: string; articleTitle: string };

async function extractQuotes(
  locale: DeskLocale,
  rows: { id: string; name: string; headline: string; source: string }[],
): Promise<QuoteRow[] | null> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!key?.trim() && !import.meta.env.PROD) return null;

  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 45_000);
  try {
    const res = await fetch(openAiChatUrl(), {
      signal: ctrl.signal,
      method: "POST",
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini",
        temperature: 0.25,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildTopVoicesQuoteExtractionSystemPrompt() },
          { role: "user", content: buildTopVoicesQuoteExtractionUserPrompt(locale, rows) },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { quotes?: QuoteRow[] };
    return parsed.quotes ?? null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function lineForLocale(text: string): { en: string; hi: string; mr: string } {
  return { en: text, hi: text, mr: text };
}

async function buildVoiceRow(
  leader: PartyLeader,
  locale: DeskLocale,
  article: GnewsRawItem,
  quoteText: string,
  articleTitle: string,
  asOf: string,
): Promise<PartyVoice> {
  const iso = isoYmdFromPub(article.pubDate, asOf);
  const href = await resolvePublisherHref(article.href);
  const quote = lineForLocale(quoteText);
  const titleLine = lineForLocale(articleTitle || article.title);
  const dateLabel = displayDateFromIso(iso, locale);
  return {
    id: leader.id,
    photo: leader.photo,
    photoPos: leader.photoPos,
    isoDate: iso,
    name: leader.name,
    role: leader.role,
    quote,
    date: lineForLocale(dateLabel),
    brief: quote,
    articleHref: href,
    articleTitle: titleLine,
    sourceName: article.source || "News",
    wikiHref: leader.wikiHref,
  };
}

export async function fetchLivePartyVoices(
  locale: DeskLocale,
  opts?: { skipCache?: boolean; asOf?: string },
): Promise<FetchPartyVoicesResult> {
  const asOf = opts?.asOf ?? voicesAsOf();
  if (!opts?.skipCache) {
    const hit = readTopVoicesCache(locale, asOf);
    if (hit) return { ok: true, voices: hit.voices, fetchedAt: hit.fetchedAt, asOf: hit.asOf };
  }

  const fetchedAt = new Date().toISOString();
  const leaders = PARTY_LEADERS;

  const feedPairs = await Promise.all(
    leaders.map(async (leader) => {
      const items = await fetchLeaderFeed(leader, locale);
      const article = pickArticle(items, leader);
      return { leader, article };
    }),
  );

  const withArticle = feedPairs.filter((p): p is { leader: PartyLeader; article: GnewsRawItem } => !!p.article);
  if (!withArticle.length) {
    return { ok: false, reason: "feed" };
  }

  const extractRows = withArticle.map(({ leader, article }) => ({
    id: leader.id,
    name: voiceLine(leader.name, locale),
    headline: article.title,
    source: article.source,
  }));

  let quotes = await extractQuotes(locale, extractRows);
  if (!quotes) {
    quotes = extractRows.map((r) => ({
      id: r.id,
      quote: r.headline,
      articleTitle: r.headline,
    }));
  }

  const quoteById = new Map(quotes.map((q) => [q.id, q]));

  const voices: PartyVoice[] = [];
  for (const { leader, article } of withArticle) {
    const q = quoteById.get(leader.id);
    const quoteText = q?.quote || article.title;
    const title = q?.articleTitle || article.title;
    voices.push(await buildVoiceRow(leader, locale, article, quoteText, title, asOf));
  }

  const order = new Map(leaders.map((l, i) => [l.id, i]));
  voices.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  writeTopVoicesCache(locale, asOf, voices, fetchedAt);
  return { ok: true, voices, fetchedAt, asOf };
}

/** IST desk date exposed for UI scope labels. */
export { deskCalendarYmd };