import { setDefaultResultOrder } from "node:dns";
import type { Connect, Plugin } from "vite";
import { decodeGoogleNewsUrl, isGoogleNewsArticleUrl } from "./gnewsDecode";

setDefaultResultOrder("ipv4first");

export const ARTICLE_FRAME_PATH = "/desk/article-frame";
const RESOLVE_GNEWS_PATH = "/desk/resolve-gnews";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function isPrivateHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "0.0.0.0" || h.endsWith(".local")) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  if (h === "::1" || h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd")) return true;
  return false;
}

const READER_STYLE = `
body { font-family: system-ui,Segoe UI,sans-serif; line-height: 1.55; color: #0f172a;
  max-width: 46rem; margin: 0 auto; padding: 20px 18px 40px; }
img { max-width: 100%; height: auto; }
a { color: #1c3d6e; }
`;

function pickMainMarkup(html: string): string | null {
  const article = html.match(/<article[\s\S]*?<\/article>/i)?.[0];
  if (article) return article;
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0];
  if (main) return main;
  const body = html.match(/<body[\s\S]*?<\/body>/i)?.[0];
  return body;
}

function toReaderDocument(html: string, target: URL, title: string): string {
  const main = pickMainMarkup(html) ?? html;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><base href="${new URL(".", target).href}"><style>${READER_STYLE}</style></head><body>${main}</body></html>`;
}

function prepareHtml(html: string, target: URL, mode: "full" | "reader"): string {
  let out = html
    .replace(/<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*>/gi, "")
    .replace(/<meta[^>]+content=["'][^"']*frame-ancestors[^"']*["'][^>]*>/gi, "");
  const title = out.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() || "Article";
  if (mode === "reader") return toReaderDocument(out, target, title);
  const baseHref = new URL(".", target).href;
  if (!/<base\s/i.test(out)) {
    out = out.replace(/<head(\s[^>]*)?>/i, (m) => `${m}<base href="${baseHref}">`);
  }
  return out;
}

function preferReaderMirror(host: string): boolean {
  const h = host.toLowerCase();
  return /thehindu\.com|economictimes|indiatimes|hindustantimes|livemint|indianexpress|business-standard|deccanchronicle|telegraphindia|timesofindia/.test(
    h,
  );
}

function cleanJinaMarkdown(md: string): string {
  return md
    .split("\n")
    .filter((line) => {
      if (/subscribe now|active subscription|you are logged in|^logout$/i.test(line)) return false;
      if (/loading\.\.\./i.test(line)) return false;
      if (/skip navigation|^\*\s+\[!\[image/i.test(line)) return false;
      if (/^\*\s+\[feedback\]/i.test(line)) return false;
      if (/ebooks, webinars|unlock your\s/i.test(line)) return false;
      return true;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractJinaMarkdown(raw: string): string {
  const marker = "Markdown Content:";
  const i = raw.indexOf(marker);
  return cleanJinaMarkdown(i >= 0 ? raw.slice(i + marker.length) : raw);
}

function jinaMarkdownToReaderHtml(markdown: string, target: URL, title: string): string {
  const body = markdown
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>${READER_STYLE}.md{white-space:pre-wrap;font-size:15px}</style></head><body><article class="md">${body}</article></body></html>`;
}

async function fetchViaReaderMirror(target: URL): Promise<string | null> {
  const res = await fetch(`https://r.jina.ai/${target.toString()}`, {
    headers: { Accept: "text/plain" },
    redirect: "follow",
    signal: AbortSignal.timeout(28_000),
  });
  if (!res.ok) return null;
  const raw = await res.text();
  const markdown = extractJinaMarkdown(raw);
  if (markdown.length < 280) return null;
  const title =
    raw.match(/^Title:\s*(.+)$/m)?.[1]?.trim() ||
    markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() ||
    "Article";
  return jinaMarkdownToReaderHtml(markdown, target, title);
}

async function fetchPublisher(target: URL): Promise<Response> {
  const urls = [target.toString()];
  if (!target.hostname.startsWith("www.")) {
    const alt = new URL(target);
    alt.hostname = `www.${target.hostname}`;
    urls.push(alt.toString());
  }
  let lastErr: unknown;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": UA,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-IN,en;q=0.9,hi;q=0.8",
          Referer: `${target.origin}/`,
        },
        redirect: "follow",
        signal: AbortSignal.timeout(35_000),
      });
      if (res.ok || res.status < 500) return res;
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("fetch failed");
}

async function proxyArticle(reqUrl: URL, res: Connect.ServerResponse) {
  const targetParam = reqUrl.searchParams.get("url");
  if (!targetParam) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Missing url");
    return;
  }

  let target: URL;
  try {
    target = new URL(targetParam);
  } catch {
    res.statusCode = 400;
    res.end("Invalid url");
    return;
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") {
    res.statusCode = 400;
    res.end("Unsupported protocol");
    return;
  }
  if (isPrivateHost(target.hostname)) {
    res.statusCode = 403;
    res.end("Blocked host");
    return;
  }

  if (isGoogleNewsArticleUrl(target.toString())) {
    const decoded = await decodeGoogleNewsUrl(target.toString());
    if (!isGoogleNewsArticleUrl(decoded)) {
      try {
        target = new URL(decoded);
      } catch {
        /* keep google url */
      }
    }
  }

  const layout = reqUrl.searchParams.get("format") === "reader" ? "reader" : "full";

  if (layout === "reader" && preferReaderMirror(target.hostname)) {
    try {
      const mirrored = await fetchViaReaderMirror(target);
      if (mirrored) {
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "private, max-age=300");
        res.end(mirrored);
        return;
      }
    } catch {
      /* fall through */
    }
  }

  try {
    const upstream = await fetchPublisher(target);

    const ctype = upstream.headers.get("content-type") || "";
    if (!/text\/html|application\/xhtml\+xml/i.test(ctype)) {
      res.statusCode = 415;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("Not an HTML page — open the original in a new tab.");
      return;
    }

    const html = prepareHtml(await upstream.text(), target, layout);
    res.statusCode = upstream.ok ? 200 : upstream.status;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "private, max-age=300");
    res.end(html);
  } catch {
    try {
      const mirrored = await fetchViaReaderMirror(target);
      if (mirrored) {
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "private, max-age=300");
        res.end(mirrored);
        return;
      }
    } catch {
      /* no mirror */
    }
    res.statusCode = 502;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Could not load publisher page.");
  }
}

async function resolveGnews(reqUrl: URL, res: Connect.ServerResponse) {
  const raw = reqUrl.searchParams.get("url");
  if (!raw) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ href: null }));
    return;
  }
  try {
    const href = await decodeGoogleNewsUrl(raw);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.end(JSON.stringify({ href }));
  } catch {
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ href: raw }));
  }
}

function articleMiddleware(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
  next: Connect.NextFunction,
) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  if (reqUrl.pathname.startsWith(RESOLVE_GNEWS_PATH)) {
    void resolveGnews(reqUrl, res);
    return;
  }
  if (!reqUrl.pathname.startsWith(ARTICLE_FRAME_PATH)) {
    next();
    return;
  }
  void proxyArticle(reqUrl, res);
}

export function articleProxyPlugin(): Plugin {
  return {
    name: "desk-article-proxy",
    configureServer(server) {
      server.middlewares.use(articleMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(articleMiddleware);
    },
  };
}