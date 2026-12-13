import type { Readable } from "node:stream";

export type DeskHttpResponse = {
  status: number;
  headers: Record<string, string>;
  body?: string | Buffer;
  /** When set, response body is streamed (SSE) instead of buffered. */
  stream?: Readable;
};

export function textBody(r: DeskHttpResponse): string {
  if (!r.body) return "";
  return typeof r.body === "string" ? r.body : r.body.toString("utf8");
}

/** Netlify Functions cannot return streamed bodies; buffer SSE before serializing. */
export async function materializeDeskHttpResponse(r: DeskHttpResponse): Promise<DeskHttpResponse> {
  if (!r.stream) return r;
  const chunks: Buffer[] = [];
  for await (const chunk of r.stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
  }
  const { stream: _drop, ...rest } = r;
  return { ...rest, body: Buffer.concat(chunks) };
}

export function toNetlifyResponse(r: DeskHttpResponse): {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
} {
  if (r.stream) {
    throw new Error("toNetlifyResponse does not support streamed bodies");
  }
  if (!r.body) {
    return { statusCode: r.status, headers: r.headers, body: "" };
  }
  if (typeof r.body === "string") {
    return { statusCode: r.status, headers: r.headers, body: r.body };
  }
  return {
    statusCode: r.status,
    headers: r.headers,
    body: r.body.toString("base64"),
    isBase64Encoded: true,
  };
}