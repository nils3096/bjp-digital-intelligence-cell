import type { Connect, Plugin } from "vite";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

/** Shared RSS cache so N users on one origin do not each hammer Google News. */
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
  const body = await res.text();
  return { body, status: res.status };
}

function handleGnews(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
): void {
  const raw = req.url ?? "";
  const reqUrl = new URL(raw, "http://localhost");
  if (reqUrl.pathname !== "/feeds/gnews") {
    res.statusCode = 404;
    res.end();
    return;
  }

  const search = reqUrl.searchParams.toString();
  const cacheKey = search || "default";
  const now = Date.now();
  const hit = feedCache.get(cacheKey);
  if (hit && hit.expires > now) {
    res.statusCode = hit.status;
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", `public, max-age=${Math.floor(FEED_CACHE_TTL_MS / 1000)}`);
    res.setHeader("X-Desk-Feed-Cache", "HIT");
    res.end(hit.body);
    return;
  }

  void upstreamRss(search)
    .then(({ body, status }) => {
      if (status >= 200 && status < 300) {
        feedCache.set(cacheKey, { body, status, expires: now + FEED_CACHE_TTL_MS });
      }
      res.statusCode = status;
      res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
      res.setHeader("Cache-Control", `public, max-age=${Math.floor(FEED_CACHE_TTL_MS / 1000)}`);
      res.setHeader("X-Desk-Feed-Cache", "MISS");
      res.end(body);
    })
    .catch(() => {
      if (hit) {
        res.statusCode = hit.status;
        res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
        res.setHeader("X-Desk-Feed-Cache", "STALE");
        res.end(hit.body);
        return;
      }
      res.statusCode = 502;
      res.setHeader("Content-Type", "text/plain");
      res.end("Feed unavailable");
    });
}

function middleware(): Connect.HandleFunction {
  return (req, res, next) => {
    const path = req.url?.split("?")[0] ?? "";
    if (path !== "/feeds/gnews") {
      next();
      return;
    }
    handleGnews(req, res);
  };
}

export function gnewsFeedPlugin(): Plugin {
  return {
    name: "desk-gnews-feed-cache",
    configureServer(server) {
      server.middlewares.use(middleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware());
    },
  };
}