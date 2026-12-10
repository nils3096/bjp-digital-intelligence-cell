import type { Connect, Plugin } from "vite";
import { loadEnv } from "vite";
import { sendDeskHttp } from "./server/connectHttp";
import { proxyOpenAI } from "./server/openaiProxy";

const OPENAI_PREFIX = "/desk/openai";

function openaiKeyFor(root: string, mode: string): string {
  const env = loadEnv(mode, root, "");
  return (env.VITE_OPENAI_API_KEY || env.OPENAI_API_KEY || "").trim();
}

function clientIp(req: Connect.IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) return fwd.split(",")[0]!.trim();
  const sock = req.socket as { remoteAddress?: string };
  return sock.remoteAddress ?? "unknown";
}

async function handleOpenAi(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
  root: string,
  mode: string,
) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  const upstreamPath = reqUrl.pathname.slice(OPENAI_PREFIX.length) || "/";

  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    req.on("data", (chunk) => chunks.push(chunk as Buffer));
    req.on("end", () => resolve());
    req.on("error", reject);
  });

  const method = req.method || "GET";
  const body = method === "GET" || method === "HEAD" ? null : Buffer.concat(chunks);

  const result = await proxyOpenAI({
    method,
    upstreamPath,
    search: reqUrl.search,
    contentType: req.headers["content-type"] as string | undefined,
    authorization: typeof req.headers.authorization === "string" ? req.headers.authorization : undefined,
    body,
    clientIp: clientIp(req),
    apiKey: openaiKeyFor(root, mode),
    trustClientKey: mode !== "production",
  });
  sendDeskHttp(res, result);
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