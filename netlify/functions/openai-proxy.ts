import type { Handler } from "@netlify/functions";
import { materializeDeskHttpResponse, toNetlifyResponse } from "../../server/deskHttp";
import { proxyOpenAI } from "../../server/openaiProxy";

const FN_PREFIX = "/.netlify/functions/openai-proxy";
const REDIRECT_PREFIX = "/desk/openai";

function upstreamPath(eventPath: string): string {
  let p = eventPath;
  if (p.startsWith(FN_PREFIX)) p = p.slice(FN_PREFIX.length);
  else if (p.startsWith(REDIRECT_PREFIX)) p = p.slice(REDIRECT_PREFIX.length);
  if (!p) p = "/";
  if (!p.startsWith("/")) p = `/${p}`;
  return p;
}

export const handler: Handler = async (event) => {
  const ip = event.headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown";
  const key = (process.env.OPENAI_API_KEY || "").trim();
  const body =
    event.body && event.httpMethod !== "GET" && event.httpMethod !== "HEAD"
      ? Buffer.from(event.body, event.isBase64Encoded ? "base64" : "utf8")
      : null;

  const result = await proxyOpenAI({
    method: event.httpMethod,
    upstreamPath: upstreamPath(event.path),
    search: event.rawQuery ? `?${event.rawQuery}` : "",
    contentType: event.headers["content-type"],
    authorization: event.headers.authorization,
    body,
    clientIp: ip,
    apiKey: key,
    trustClientKey: false,
  });
  return toNetlifyResponse(await materializeDeskHttpResponse(result));
};