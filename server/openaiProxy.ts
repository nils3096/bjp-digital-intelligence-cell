import { Readable } from "node:stream";
import type { DeskHttpResponse } from "./deskHttp";

function requestWantsStream(body: Buffer | null | undefined): boolean {
  if (!body?.length) return false;
  try {
    const parsed = JSON.parse(body.toString("utf8")) as { stream?: boolean };
    return parsed.stream === true;
  } catch {
    return false;
  }
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_IP = 45;
const rateByIp = new Map<string, { count: number; resetAt: number }>();

function rateLimitExceeded(ip: string): boolean {
  const now = Date.now();
  let bucket = rateByIp.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateByIp.set(ip, bucket);
  }
  bucket.count += 1;
  if (rateByIp.size > 20_000) {
    for (const [key, val] of rateByIp) {
      if (now >= val.resetAt) rateByIp.delete(key);
    }
  }
  return bucket.count > RATE_MAX_PER_IP;
}

export type OpenAiProxyInput = {
  method: string;
  upstreamPath: string;
  search: string;
  contentType?: string;
  authorization?: string;
  body?: Buffer | null;
  clientIp: string;
  apiKey: string;
  trustClientKey: boolean;
};

export async function proxyOpenAI(input: OpenAiProxyInput): Promise<DeskHttpResponse> {
  const json = (status: number, message: string): DeskHttpResponse => ({
    status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ error: { message } }),
  });

  if (rateLimitExceeded(input.clientIp)) {
    return {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": "60",
      },
      body: JSON.stringify({ error: { message: "Too many AI requests. Try again in a minute." } }),
    };
  }

  const incoming = input.authorization?.trim() ?? "";
  const authorization =
    input.trustClientKey && incoming ? incoming : input.apiKey ? `Bearer ${input.apiKey}` : "";

  if (!authorization) {
    return json(503, "Set OPENAI_API_KEY on the server (Netlify env or local .env).");
  }

  const path = input.upstreamPath.startsWith("/") ? input.upstreamPath : `/${input.upstreamPath}`;
  const target = `https://api.openai.com${path}${input.search}`;
  const method = input.method || "GET";
  const body =
    method === "GET" || method === "HEAD" ? undefined : input.body ?? undefined;

  try {
    const upstream = await fetch(target, {
      method,
      headers: {
        Authorization: authorization,
        "Content-Type": input.contentType || "application/json",
      },
      body,
      signal: AbortSignal.timeout(120_000),
    });

    const headers: Record<string, string> = {};
    const ctype = upstream.headers.get("content-type");
    if (ctype) headers["Content-Type"] = ctype;
    const cacheControl = upstream.headers.get("cache-control");
    if (cacheControl) headers["Cache-Control"] = cacheControl;

    const wantsStream =
      requestWantsStream(body) || (ctype?.includes("text/event-stream") ?? false);

    if (wantsStream && upstream.body) {
      return {
        status: upstream.status,
        headers,
        stream: Readable.fromWeb(upstream.body as import("node:stream/web").ReadableStream),
      };
    }

    return {
      status: upstream.status,
      headers,
      body: Buffer.from(await upstream.arrayBuffer()),
    };
  } catch (e) {
    return json(502, e instanceof Error ? e.message : "OpenAI proxy failed");
  }
}