import type { DeskLocale } from "./i18n/types";
import { siteUrl } from "./siteUrl";
import { LIVE_NEWS_CACHE_TTL_MS } from "./scalePolicy";
import { headlineLocaleRank, translateHeadlines } from "./newsLocalize";
import {
  classifyObservationStances,
  observationsWithStanceStore,
  type StanceClassificationResult,
} from "./newsStance";
import { isGoogleNewsRssArticle, resolvePublisherHref } from "./publisherHref";
import type { Observation } from "./pilot/evidence";
import { PILOT_STATE } from "./pilot/maharashtra";
import type { BreakingItem, MatterStory } from "./promoMedia";

function cacheKey(locale: DeskLocale): string {
  return `dic-live-news-v3-${locale}`;
}

export function clearLiveNewsCache(locale?: DeskLocale) {
  const locales: DeskLocale[] = locale ? [locale] : ["en", "hi", "mr"];
  for (const loc of locales) {
    try {
      sessionStorage.removeItem(cacheKey(loc));
    } catch {
      /* ignore */
    }
  }
}
const SOURCE_KIND = "वृत्तपत्र";

const CITY_HINTS: { test: RegExp; city: string; reg: string }[] = [
  { test: /mumbai|bombay|मुंबई/i, city: "मुंबई", reg: "मुंबई महानगर" },
  { test: /thane|ठाणे/i, city: "ठाणे", reg: "मुंबई महानगर" },
  { test: /pune|पुणे/i, city: "पुणे", reg: "पश्चिम महाराष्ट्र" },
  { test: /nashik|nasik|नाशिक/i, city: "नाशिक", reg: "उत्तर महाराष्ट्र" },
  { test: /nagpur|नागपूर/i, city: "नागपूर", reg: "विदर्भ" },
  { test: /sambhajinagar|aurangabad|छत्रपती/i, city: "छत्रपती संभाजीनगर", reg: "मराठवाडा" },
  { test: /konkan|कोंकण/i, city: "—", reg: "कोंकण" },
  { test: /vidarbha|विदर्भ/i, city: "—", reg: "विदर्भ" },
  { test: /marathwada|मराठवाडा/i, city: "—", reg: "मराठवाडा" },
];

const SERVICE = /road|highway|hospital|health|school|education|water|electric|scheme|yojana|ayushman|housing|rail|airport|infra|development|सेवा|योजना|सड़क|आरोग्य/i;
const MARKET = /market|gst|inflation|economy|stock|invest|business|trade|gdp|budget|tax|बाज़ार|बाजार|अर्थ/i;
const LOCAL = /municipal|nagar|city|metro|local|corporation|ward|civic|शहर|नगर|स्थानिक/i;
import { stanceFromRegex } from "./stanceRegex";

const CONGRESS = /\bcongress\b|rahul gandhi|कांग्रेस|काँग्रेस/i;
const NCP = /\bncp\b|sharad pawar|राष्ट्रवादी|एनसीपी/i;

export type LiveNewsBundle = {
  observations: Observation[];
  breaking: BreakingItem[];
  stories: MatterStory[];
  fetchedAt: string;
  /** How stance tags were produced on this fetch (regex fallback when LLM off or failed). */
  stanceMethod?: "regex" | "llm-v1" | "hybrid";
};

export type LiveNewsResult = { ok: true; data: LiveNewsBundle } | { ok: false; reason: string };

type RawItem = {
  title: string;
  href: string;
  pubDate: string;
  source: string;
  guid: string;
};

type FeedSpec = { q: string; hl: string; gl: string; ceid: string };

function feedsFor(locale: DeskLocale): FeedSpec[] {
  if (locale === "hi") {
    return [
      { q: "भाजपा when:14d", hl: "hi-IN", gl: "IN", ceid: "IN:hi" },
      { q: "नरेंद्र मोदी when:14d", hl: "hi-IN", gl: "IN", ceid: "IN:hi" },
      { q: "बीजेपी when:14d", hl: "hi-IN", gl: "IN", ceid: "IN:hi" },
      { q: "भाजपा महाराष्ट्र when:14d", hl: "hi-IN", gl: "IN", ceid: "IN:hi" },
    ];
  }
  if (locale === "mr") {
    return [
      { q: "भाजपा when:14d", hl: "mr-IN", gl: "IN", ceid: "IN:mr" },
      { q: "नरेंद्र मोदी when:14d", hl: "mr-IN", gl: "IN", ceid: "IN:mr" },
      { q: "भाजपा महाराष्ट्र when:14d", hl: "mr-IN", gl: "IN", ceid: "IN:mr" },
      { q: "महाराष्ट्र भाजप when:14d", hl: "mr-IN", gl: "IN", ceid: "IN:mr" },
    ];
  }
  return [
    { q: "BJP when:14d", hl: "en-IN", gl: "IN", ceid: "IN:en" },
    { q: "Narendra Modi when:14d", hl: "en-IN", gl: "IN", ceid: "IN:en" },
    { q: "BJP Maharashtra when:14d", hl: "en-IN", gl: "IN", ceid: "IN:en" },
    { q: "भाजपा when:14d", hl: "en-IN", gl: "IN", ceid: "IN:en" },
  ];
}

function textOf(el: Element | null, tag: string): string {
  return el?.querySelector(tag)?.textContent?.trim() ?? "";
}

function extractPublisherHref(html: string): string | null {
  const matches = html.matchAll(/href=["'](https?:\/\/[^"']+)["']/gi);
  for (const m of matches) {
    const href = m[1];
    if (href && !/news\.google\.com|google\.com\/rss/i.test(href)) return href;
  }
  return null;
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function stripSourceSuffix(title: string): { headline: string; source: string } {
  const clean = stripTags(title);
  const cut = clean.split(/\s+[-\u2013]\s+/);
  if (cut.length < 2) return { headline: clean, source: "" };
  const source = cut.pop()!.trim();
  return { headline: cut.join(" - ").trim(), source };
}

function linkOf(el: Element): string {
  const hrefAttr = el.querySelector("link")?.getAttribute("href");
  if (hrefAttr) return hrefAttr;
  return textOf(el, "link");
}

function parseRss(xml: string): RawItem[] {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  if (doc.querySelector("parsererror")) return [];
  const items = [...doc.querySelectorAll("item")];
  if (items.length) {
    return items.map((item, i) => {
      const rawTitle = textOf(item, "title");
      const { headline, source: fromTitle } = stripSourceSuffix(rawTitle);
      const desc = item.querySelector("description")?.textContent ?? "";
      const rssLink = linkOf(item) || item.querySelector("guid")?.textContent || "";
      const href = extractPublisherHref(desc) || rssLink;
      const sourceEl = item.querySelector("source");
      return {
        title: headline || rawTitle,
        href,
        pubDate: textOf(item, "pubDate"),
        source: sourceEl?.textContent?.trim() || fromTitle,
        guid: item.querySelector("guid")?.textContent?.trim() || href || `item-${i}`,
      };
    });
  }
  return [...doc.querySelectorAll("entry")].map((entry, i) => {
    const rawTitle = textOf(entry, "title");
    const { headline, source: fromTitle } = stripSourceSuffix(rawTitle);
    const href = entry.querySelector("link")?.getAttribute("href") || textOf(entry, "link");
    return {
      title: headline || rawTitle,
      href,
      pubDate: textOf(entry, "updated") || textOf(entry, "published"),
      source: fromTitle,
      guid: textOf(entry, "id") || href || `entry-${i}`,
    };
  });
}

function windowDayFrom(pub: Date, now: Date): number | null {
  const ms = now.getTime() - pub.getTime();
  const daysAgo = Math.floor(ms / 86_400_000);
  if (daysAgo < 0) return 13;
  if (daysAgo > 13) return null;
  return 13 - daysAgo;
}

function topicOf(text: string): number {
  if (MARKET.test(text)) return 1;
  if (LOCAL.test(text)) return 2;
  if (SERVICE.test(text)) return 0;
  return 0;
}

function partyOf(text: string): number {
  if (CONGRESS.test(text) && !/\bbjp\b|भाजप|modi/i.test(text)) return 1;
  if (NCP.test(text) && !/\bbjp\b|भाजप|modi/i.test(text)) return 2;
  return 0;
}

function geoOf(text: string): { city: string; reg: string } {
  for (const hint of CITY_HINTS) {
    if (hint.test.test(text)) return { city: hint.city, reg: hint.reg };
  }
  return { city: "—", reg: PILOT_STATE };
}

function toObservation(item: RawItem, now: Date): Observation | null {
  const pub = item.pubDate ? new Date(item.pubDate) : now;
  if (Number.isNaN(pub.getTime())) return null;
  const windowDay = windowDayFrom(pub, now);
  if (windowDay == null) return null;
  const blob = `${item.title} ${item.source}`;
  const geo = geoOf(blob);
  const href = /^https?:\/\//i.test(item.href) ? item.href : undefined;
  return {
    d: windowDay,
    t: topicOf(blob),
    city: geo.city,
    reg: geo.reg,
    p: partyOf(blob),
    s: stanceFromRegex(blob),
    l: /[\u0900-\u097F]/.test(item.title) ? "हिंदी" : "English",
    k: SOURCE_KIND,
    dedupGroup: item.guid,
    windowDay,
    party: partyOf(blob),
    intlTag: false,
    admitted: true,
    provenance: `rss://gnews/${item.guid}`,
    collectedAt: pub.toISOString(),
    href: href ?? null,
    headline: item.title,
    sourceName: item.source || undefined,
  };
}

function feedUrl(feed: FeedSpec): string {
  const params = new URLSearchParams({
    q: feed.q,
    hl: feed.hl,
    gl: feed.gl,
    ceid: feed.ceid,
  });
  return siteUrl(`feeds/gnews?${params.toString()}`);
}

function googleNewsRssUrl(feed: FeedSpec): string {
  const params = new URLSearchParams({
    q: feed.q,
    hl: feed.hl,
    gl: feed.gl,
    ceid: feed.ceid,
  });
  return `https://news.google.com/rss/search?${params.toString()}`;
}

/** Static hosts (GitHub Pages) have no Vite RSS proxy — fall back to a public CORS relay. */
async function fetchFeedXml(feed: FeedSpec): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 12_000);
  const signal = ctrl.signal;
  try {
    try {
      const proxied = await fetch(feedUrl(feed), { signal });
      if (proxied.ok) return await proxied.text();
    } catch {
      /* dev/preview middleware missing on static deploy */
    }
    if (import.meta.env.PROD) {
      const upstream = googleNewsRssUrl(feed);
      const cors = `https://api.allorigins.win/raw?url=${encodeURIComponent(upstream)}`;
      const res = await fetch(cors, { signal });
      if (!res.ok) throw new Error(`feed ${res.status}`);
      return await res.text();
    }
    throw new Error("feed unavailable");
  } finally {
    window.clearTimeout(timer);
  }
}

function langLabel(headline: string, locale: DeskLocale): string {
  if (!/[\u0900-\u097F]/.test(headline)) return "English";
  return locale === "mr" ? "मराठी" : "हिंदी";
}

function buildPromoSlices(observations: Observation[]) {
  const newest = [...observations].sort((a, b) => (b.collectedAt || "").localeCompare(a.collectedAt || ""));
  const breaking: BreakingItem[] = newest.slice(0, 8).map((row, i) => ({
    id: `live-b${i}`,
    line: row.headline || "Public story",
    page: 0,
    href: row.href ?? undefined,
    date: row.collectedAt?.slice(0, 10),
    source: row.sourceName,
    headline: row.headline,
  }));
  const stories: MatterStory[] = newest.slice(0, 12).map((row, i) => ({
    id: `live-s${i}`,
    img: "",
    title: row.headline || "Public story",
    page: 0,
    more: row.href ? "Open original" : "",
    href: row.href ?? undefined,
    date: row.collectedAt?.slice(0, 10),
    source: row.sourceName,
  }));
  return { breaking, stories };
}

function headlineBudget(observations: Observation[], limit = 48): string[] {
  const ranked = [...observations].sort((a, b) => (b.collectedAt || "").localeCompare(a.collectedAt || ""));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const row of ranked) {
    if (!row.headline || seen.has(row.headline)) continue;
    seen.add(row.headline);
    out.push(row.headline);
    if (out.length >= limit) break;
  }
  return out;
}

async function localizeObservations(observations: Observation[], locale: DeskLocale): Promise<Observation[]> {
  if (locale === "en") return observations;
  const originals = headlineBudget(observations);
  const map = await translateHeadlines(originals, locale);
  return observations.map((row) => {
    if (!row.headline) return row;
    const headline = map.get(row.headline) ?? row.headline;
    return { ...row, headline, l: langLabel(headline, locale) };
  });
}

export async function relocalizeBundle(data: LiveNewsBundle, locale: DeskLocale): Promise<LiveNewsBundle> {
  if (locale === "en") return data;
  const localized = await localizeObservations(data.observations, locale);
  const { breaking, stories } = buildPromoSlices(localized);
  const next: LiveNewsBundle = {
    observations: localized,
    breaking,
    stories,
    fetchedAt: new Date().toISOString(),
  };
  writeLiveNewsCache(locale, next);
  return next;
}

export function liveNewsCacheAgeMs(bundle: LiveNewsBundle, at = Date.now()): number {
  const fetched = Date.parse(bundle.fetchedAt);
  if (!Number.isFinite(fetched)) return Number.POSITIVE_INFINITY;
  return Math.max(0, at - fetched);
}

export function isLiveNewsCacheFresh(
  bundle: LiveNewsBundle | null,
  maxAgeMs = LIVE_NEWS_CACHE_TTL_MS,
): bundle is LiveNewsBundle {
  if (!bundle?.observations?.length) return false;
  return liveNewsCacheAgeMs(bundle) <= maxAgeMs;
}

export function readLiveNewsCache(locale: DeskLocale = "en"): LiveNewsBundle | null {
  try {
    const raw = sessionStorage.getItem(cacheKey(locale));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveNewsBundle;
    if (!parsed?.observations?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLiveNewsCache(locale: DeskLocale, data: LiveNewsBundle) {
  try {
    sessionStorage.setItem(cacheKey(locale), JSON.stringify(data));
  } catch {
    /* quota */
  }
}

function collectItems(locale: DeskLocale): Promise<RawItem[]> {
  const feeds = locale === "en" ? feedsFor("en") : [...feedsFor(locale), ...feedsFor("en")];
  return Promise.allSettled(feeds.map((feed) => fetchFeedXml(feed))).then((xmls) => {
    const items: RawItem[] = [];
    for (const result of xmls) {
      if (result.status !== "fulfilled") continue;
      items.push(...parseRss(result.value));
    }
    return items;
  });
}

function buildObservations(items: RawItem[], locale: DeskLocale, now: Date): Observation[] {
  items.sort((a, b) => headlineLocaleRank(b.title, locale) - headlineLocaleRank(a.title, locale));

  const noise = /^(bjp|bharatiya janata party|भाजपा|भाजप|news|breaking)$/i;
  const seen = new Set<string>();
  const observations: Observation[] = [];
  for (const item of items) {
    const key = item.title.trim().replace(/\s+/g, " ");
    const keyCmp = key.toLowerCase().slice(0, 160);
    const minLen = /[\u0900-\u097F]/.test(key) ? 8 : 18;
    if (!key || key.length < minLen || noise.test(keyCmp) || seen.has(keyCmp)) continue;
    seen.add(keyCmp);
    const row = toObservation(item, now);
    if (row) observations.push(row);
  }
  return observations;
}

async function resolvePublisherHrefs(observations: Observation[], budget = 8): Promise<Observation[]> {
  const targets = observations.filter((row) => row.href && isGoogleNewsRssArticle(row.href)).slice(0, budget);
  if (!targets.length) return observations;

  const unique = [...new Set(targets.map((row) => row.href!))];
  const resolved = new Map<string, string>();
  for (let i = 0; i < unique.length; i += 4) {
    const batch = unique.slice(i, i + 4);
    const pairs = await Promise.all(
      batch.map(async (href) => [href, await resolvePublisherHref(href)] as const),
    );
    for (const [href, next] of pairs) resolved.set(href, next);
  }

  return observations.map((row) => {
    if (!row.href) return row;
    const next = resolved.get(row.href);
    return next && next !== row.href ? { ...row, href: next } : row;
  });
}

export function bundleFrom(
  observations: Observation[],
  fetchedAt: string,
  stanceMethod?: LiveNewsBundle["stanceMethod"],
): LiveNewsBundle {
  const { breaking, stories } = buildPromoSlices(observations);
  return { observations, breaking, stories, fetchedAt, stanceMethod };
}

export type IngestLiveNewsOptions = {
  skipPublisherResolve?: boolean;
};

/** RSS ingest only — never fails because headline translation failed. */
export async function ingestLiveNews(
  locale: DeskLocale = "en",
  options?: IngestLiveNewsOptions,
): Promise<LiveNewsResult> {
  try {
    const now = new Date();
    const items = await collectItems(locale);
    if (!items.length) return { ok: false, reason: "feed" };

    let observations = buildObservations(items, locale, now);
    if (!observations.length) return { ok: false, reason: "empty" };

    if (!options?.skipPublisherResolve) {
      try {
        observations = await resolvePublisherHrefs(observations, 8);
      } catch {
        /* keep Google wrapper links */
      }
    }

    return { ok: true, data: bundleFrom(observations, now.toISOString(), "regex") };
  } catch {
    return { ok: false, reason: "feed" };
  }
}

export type FetchLiveNewsOptions = {
  /** Re-run LLM stance on headlines even if cached in session. */
  reclassify?: boolean;
  /** Cap how many headlines wait on the model during this call. */
  stanceBudget?: number;
  /** Max ms to spend on stance tagging before returning regex-tagged rows. */
  stanceTimeoutMs?: number;
  /** When set, skip RSS pull and only enrich an existing bundle. */
  base?: LiveNewsBundle;
};

export async function enrichLiveNewsBundle(
  base: LiveNewsBundle,
  locale: DeskLocale,
  options?: FetchLiveNewsOptions,
): Promise<LiveNewsResult> {
  let observations = base.observations;
  let stanceMethod: LiveNewsBundle["stanceMethod"] = base.stanceMethod ?? "regex";

  const timeoutMs = options?.stanceTimeoutMs ?? 18_000;
  const classifyWork = classifyObservationStances(observations, {
    reclassify: options?.reclassify,
    maxItems: options?.stanceBudget ?? 36,
  });

  try {
    const classified =
      timeoutMs <= 0
        ? await classifyWork
        : await Promise.race([
            classifyWork,
            new Promise<StanceClassificationResult>((resolve) => {
              window.setTimeout(
                () => resolve(observationsWithStanceStore(observations)),
                timeoutMs,
              );
            }),
          ]);
    observations = classified.observations;
    stanceMethod = classified.method;
  } catch {
    /* regex tags from ingest */
  }

  if (locale !== "en") {
    try {
      observations = await localizeObservations(observations, locale);
    } catch {
      /* show RSS headlines until translation succeeds */
    }
  }

  const data = bundleFrom(observations, base.fetchedAt, stanceMethod);
  return { ok: true, data };
}

export async function fetchLiveNews(
  locale: DeskLocale = "en",
  options?: FetchLiveNewsOptions,
): Promise<LiveNewsResult> {
  const ingested = options?.base
    ? { ok: true as const, data: options.base }
    : await ingestLiveNews(locale);
  if (!ingested.ok) return ingested;

  const enriched = await enrichLiveNewsBundle(ingested.data, locale, options);
  if (enriched.ok) writeLiveNewsCache(locale, enriched.data);
  return enriched;
}

