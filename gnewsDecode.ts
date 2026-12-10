const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export function isGoogleNewsArticleUrl(href: string): boolean {
  try {
    const u = new URL(href);
    return /^(www\.)?news\.google\.com$/i.test(u.hostname) && /\/articles\//i.test(u.pathname);
  } catch {
    return false;
  }
}

function articleToken(sourceUrl: string): string | null {
  try {
    const parts = new URL(sourceUrl).pathname.split("/");
    const i = parts.indexOf("articles");
    return i >= 0 ? parts[i + 1] || null : null;
  } catch {
    return null;
  }
}

function legacyProtobufUrl(token: string): string | null {
  try {
    let str = Buffer.from(token, "base64").toString("binary");
    const prefix = Buffer.from([0x08, 0x13, 0x22]).toString("binary");
    if (str.startsWith(prefix)) str = str.slice(prefix.length);
    const suffix = Buffer.from([0xd2, 0x01, 0x00]).toString("binary");
    if (str.endsWith(suffix)) str = str.slice(0, -suffix.length);

    const bytes = Uint8Array.from(str, (c) => c.charCodeAt(0));
    const len = bytes[0]!;
    if (len >= 0x80) str = str.substring(2, len + 2);
    else str = str.substring(1, len + 1);

    if (str.startsWith("AU_yqL") || !/^https?:\/\//i.test(str)) return null;
    return str;
  } catch {
    return null;
  }
}

async function batchexecuteUrl(token: string, timeoutMs: number): Promise<string | null> {
  const articlePageUrl = `https://news.google.com/rss/articles/${token}?oc=5&hl=en-IN&gl=IN&ceid=IN:en`;
  const pageRes = await fetch(articlePageUrl, {
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!pageRes.ok) return null;

  const html = await pageRes.text();
  const sg = html.match(/data-n-a-sg="([^"]+)"/)?.[1];
  const ts = html.match(/data-n-a-ts="([^"]+)"/)?.[1];
  if (!sg || !ts) return null;

  const inner = JSON.stringify([
    "garturlreq",
    [
      ["X", "X", ["X", "X"], null, null, 1, 1, "IN:en", null, 1, null, null, null, null, null, 0, 1],
      "X",
      "X",
      1,
      [1, 1, 1],
      1,
      1,
      null,
      0,
      0,
      null,
      0,
    ],
    token,
    Number(ts),
    sg,
  ]);
  const fReq = JSON.stringify([[["Fbv4je", inner, null, "generic"]]]);
  const rpcRes = await fetch("https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": UA,
      Referer: "https://news.google.com/",
    },
    body: `f.req=${encodeURIComponent(fReq)}`,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!rpcRes.ok) return null;

  const text = await rpcRes.text();
  const patterns = [
    /\\"garturlres\\",\\"(https?:\\\/\\\/[^"\\]+)/,
    /"garturlres","(https?:\/\/[^"]+)"/,
    /garturlres\\",\\"(https?:\/\/[^"\\]+)/,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (!m?.[1]) continue;
    return m[1].replace(/\\u003d/g, "=").replace(/\\u0026/g, "&").replace(/\\\//g, "/");
  }
  return null;
}

export async function decodeGoogleNewsUrl(sourceUrl: string, timeoutMs = 12_000): Promise<string> {
  if (!isGoogleNewsArticleUrl(sourceUrl)) return sourceUrl;
  const token = articleToken(sourceUrl);
  if (!token) return sourceUrl;

  const legacy = legacyProtobufUrl(token);
  if (legacy) return legacy;

  try {
    const decoded = await batchexecuteUrl(token, timeoutMs);
    if (decoded && /^https?:\/\//i.test(decoded)) return decoded;
  } catch {
    /* fall through */
  }
  return sourceUrl;
}