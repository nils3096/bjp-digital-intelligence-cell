export type DeskHttpResponse = {
  status: number;
  headers: Record<string, string>;
  body: string | Buffer;
};

export function textBody(r: DeskHttpResponse): string {
  return typeof r.body === "string" ? r.body : r.body.toString("utf8");
}

export function toNetlifyResponse(r: DeskHttpResponse): {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
} {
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