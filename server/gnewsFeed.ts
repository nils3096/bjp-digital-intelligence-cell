import type { DeskHttpResponse } from "./deskHttp";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

const FEED_CACHE_TTL_MS = 10 * 60 * 1000;
const feedCache = new Map<string, { body: string; status: number; expires: number }>();

async function upstreamRss(search: string): Promise<{ body: string; status: number }> {
  const target = `https://news.google.com/rss/search?${search}`;
  const res = await fetch(target, {
    headers: {
      "User-Agent": UA,
      Accept: "application/rss+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(20_000),
  });
  return { body: await res.text(), status: res.status };
}

export async function serveGnewsFeed(search: string): Promise<DeskHttpResponse> {
  const cacheKey = search || "default";
  const now = Date.now();
  const hit = feedCache.get(cacheKey);
  const baseHeaders = {
    "Content-Type": "application/rss+xml; charset=utf-8",
    "Cache-Control": `public, max-age=${Math.floor(FEED_CACHE_TTL_MS / 1000)}`,
  };

  if (hit && hit.expires > now) {
    return {
      status: hit.status,
      headers: { ...baseHeaders, "X-Desk-Feed-Cache": "HIT" },
      body: hit.body,
    };
  }

  try {
    const { body, status } = await upstreamRss(search);
    if (status >= 200 && status < 300) {
      feedCache.set(cacheKey, { body, status, expires: now + FEED_CACHE_TTL_MS });
    }
    return {
      status,
      headers: { ...baseHeaders, "X-Desk-Feed-Cache": "MISS" },
      body,
    };
  } catch {
    if (hit) {
      return {
        status: hit.status,
        headers: { ...baseHeaders, "X-Desk-Feed-Cache": "STALE" },
        body: hit.body,
      };
    }
    return {
      status: 502,
      headers: { "Content-Type": "text/plain" },
      body: "Feed unavailable",
    };
  }
}