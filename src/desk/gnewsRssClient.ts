import type { DeskLocale } from "./i18n/types";
import { siteUrl } from "./siteUrl";

export type GnewsRawItem = {
  title: string;
  href: string;
  pubDate: string;
  source: string;
  guid: string;
};

export type GnewsFeedSpec = { q: string; hl: string; gl: string; ceid: string };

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

export function parseGnewsRss(xml: string): GnewsRawItem[] {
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

export function gnewsFeedSpecForLocale(locale: DeskLocale): Pick<GnewsFeedSpec, "hl" | "gl" | "ceid"> {
  if (locale === "hi") return { hl: "hi-IN", gl: "IN", ceid: "IN:hi" };
  if (locale === "mr") return { hl: "mr-IN", gl: "IN", ceid: "IN:mr" };
  return { hl: "en-IN", gl: "IN", ceid: "IN:en" };
}

function feedUrl(feed: GnewsFeedSpec): string {
  const params = new URLSearchParams({
    q: feed.q,
    hl: feed.hl,
    gl: feed.gl,
    ceid: feed.ceid,
  });
  return siteUrl(`feeds/gnews?${params.toString()}`);
}

function googleNewsRssUrl(feed: GnewsFeedSpec): string {
  const params = new URLSearchParams({
    q: feed.q,
    hl: feed.hl,
    gl: feed.gl,
    ceid: feed.ceid,
  });
  return `https://news.google.com/rss/search?${params.toString()}`;
}

export async function fetchGnewsRss(feed: GnewsFeedSpec): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 12_000);
  const signal = ctrl.signal;
  try {
    try {
      const proxied = await fetch(feedUrl(feed), { signal });
      if (proxied.ok) return await proxied.text();
    } catch {
      /* dev middleware */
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