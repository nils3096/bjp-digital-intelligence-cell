import type { Connect, Plugin } from "vite";
import { loadEnv } from "vite";

const OPENAI_PREFIX = "/desk/openai";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_IP = 45;
const rateByIp = new Map<string, { count: number; resetAt: number }>();

function clientIp(req: Connect.IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) return fwd.split(",")[0]!.trim();
  const sock = req.socket as { remoteAddress?: string };
  return sock.remoteAddress ?? "unknown";
}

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

function openaiKeyFor(root: string, mode: string): string {
  const env = loadEnv(mode, root, "");
  return (env.VITE_OPENAI_API_KEY || env.OPENAI_API_KEY || "").trim();
}

async function handleOpenAi(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
  root: string,
  mode: string,
) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  const upstreamPath = reqUrl.pathname.slice(OPENAI_PREFIX.length) || "/";
  const target = `https://api.openai.com${upstreamPath}${reqUrl.search}`;

  if (rateLimitExceeded(clientIp(req))) {
    res.statusCode = 429;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Retry-After", "60");
    res.end(JSON.stringify({ error: { message: "Too many AI requests. Try again in a minute." } }));
    return;
  }

  const envKey = openaiKeyFor(root, mode);
  const incoming = typeof req.headers.authorization === "string" ? req.headers.authorization.trim() : "";
  // Production: never trust browser-supplied API keys — server env only.
  const trustClientKey = mode !== "production";
  const authorization =
    trustClientKey && incoming ? incoming : envKey ? `Bearer ${envKey}` : "";

  if (!authorization) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: { message: "Set VITE_OPENAI_API_KEY in .env and restart npm run dev." } }));
    return;
  }

  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    req.on("data", (chunk) => chunks.push(chunk as Buffer));
    req.on("end", () => resolve());
    req.on("error", reject);
  });

  const method = req.method || "GET";
  const body = method === "GET" || method === "HEAD" ? undefined : Buffer.concat(chunks);

  try {
    const upstream = await fetch(target, {
      method,
      headers: {
        Authorization: authorization,
        "Content-Type": (req.headers["content-type"] as string) || "application/json",
      },
      body,
      signal: AbortSignal.timeout(120_000),
    });

    res.statusCode = upstream.status;
    const ctype = upstream.headers.get("content-type");
    if (ctype) res.setHeader("Content-Type", ctype);
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: { message: e instanceof Error ? e.message : "OpenAI proxy failed" } }));
  }
}

function middleware(root: string, mode: string): Connect.HandleFunction {
  return (req, res, next) => {
    const path = req.url?.split("?")[0] ?? "";
    if (!path.startsWith(OPENAI_PREFIX)) {
      next();
      return;
    }
    void handleOpenAi(req, res, root, mode);
  };
}

export function openaiProxyPlugin(): Plugin {
  return {
    name: "desk-openai-proxy",
    configureServer(server) {
      server.middlewares.use(middleware(server.config.root, server.config.mode));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(server.config.root, server.config.mode || "production"));
    },
  };
}