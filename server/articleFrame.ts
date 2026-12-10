import { setDefaultResultOrder } from "node:dns";
import { decodeGoogleNewsUrl, isGoogleNewsArticleUrl } from "../gnewsDecode";
import type { DeskHttpResponse } from "./deskHttp";

setDefaultResultOrder("ipv4first");

export const ARTICLE_FRAME_PATH = "/desk/article-frame";
export const RESOLVE_GNEWS_PATH = "/desk/resolve-gnews";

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

export async function serveArticleFrame(searchParams: URLSearchParams): Promise<DeskHttpResponse> {
  const plain = (status: number, body: string, ctype = "text/plain; charset=utf-8"): DeskHttpResponse => ({
    status,
    headers: { "Content-Type": ctype },
    body,
  });

  const targetParam = searchParams.get("url");
  if (!targetParam) return plain(400, "Missing url");

  let target: URL;
  try {
    target = new URL(targetParam);
  } catch {
    return plain(400, "Invalid url");
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return plain(400, "Unsupported protocol");
  }
  if (isPrivateHost(target.hostname)) {
    return plain(403, "Blocked host");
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

  const layout = searchParams.get("format") === "reader" ? "reader" : "full";
  const htmlHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "private, max-age=300",
  };

  if (layout === "reader" && preferReaderMirror(target.hostname)) {
    try {
      const mirrored = await fetchViaReaderMirror(target);
      if (mirrored) return { status: 200, headers: htmlHeaders, body: mirrored };
    } catch {
      /* fall through */
    }
  }

  try {
    const upstream = await fetchPublisher(target);
    const ctype = upstream.headers.get("content-type") || "";
    if (!/text\/html|application\/xhtml\+xml/i.test(ctype)) {
      return plain(415, "Not an HTML page — open the original in a new tab.");
    }
    const html = prepareHtml(await upstream.text(), target, layout);
    return {
      status: upstream.ok ? 200 : upstream.status,
      headers: htmlHeaders,
      body: html,
    };
  } catch {
    try {
      const mirrored = await fetchViaReaderMirror(target);
      if (mirrored) return { status: 200, headers: htmlHeaders, body: mirrored };
    } catch {
      /* no mirror */
    }
    return plain(502, "Could not load publisher page.");
  }
}

export async function serveResolveGnews(searchParams: URLSearchParams): Promise<DeskHttpResponse> {
  const jsonHeaders = {
    "Content-Type": "application/json",
    "Cache-Control": "private, max-age=3600",
  };
  const raw = searchParams.get("url");
  if (!raw) {
    return { status: 400, headers: jsonHeaders, body: JSON.stringify({ href: null }) };
  }
  try {
    const href = await decodeGoogleNewsUrl(raw);
    return { status: 200, headers: jsonHeaders, body: JSON.stringify({ href }) };
  } catch {
    return { status: 502, headers: jsonHeaders, body: JSON.stringify({ href: raw }) };
  }
}