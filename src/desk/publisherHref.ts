import { siteUrl } from "./siteUrl";

const RESOLVED = "dic-gnews-resolved-v1";

function readCache(href: string): string | null {
  try {
    const store = JSON.parse(sessionStorage.getItem(RESOLVED) || "{}") as Record<string, string>;
    return store[href] ?? null;
  } catch {
    return null;
  }
}

function writeCache(googleHref: string, publisherHref: string) {
  try {
    const store = JSON.parse(sessionStorage.getItem(RESOLVED) || "{}") as Record<string, string>;
    store[googleHref] = publisherHref;
    sessionStorage.setItem(RESOLVED, JSON.stringify(store));
  } catch {
    /* quota */
  }
}

export function isGoogleNewsRssArticle(href: string): boolean {
  return /news\.google\.com\/rss\/articles\//i.test(href);
}

export async function resolvePublisherHref(href: string): Promise<string> {
  if (!href || !isGoogleNewsRssArticle(href)) return href;
  const cached = readCache(href);
  if (cached) return cached;

  try {
    const res = await fetch(siteUrl(`desk/resolve-gnews?${new URLSearchParams({ url: href })}`));
    if (!res.ok) return href;
    const data = (await res.json()) as { href?: string | null };
    const next = data.href && !isGoogleNewsRssArticle(data.href) ? data.href : href;
    if (next !== href) writeCache(href, next);
    return next;
  } catch {
    return href;
  }
}