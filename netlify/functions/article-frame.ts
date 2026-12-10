import type { Handler } from "@netlify/functions";
import { textBody } from "../../server/deskHttp";
import { serveArticleFrame } from "../../server/articleFrame";

export const handler: Handler = async (event) => {
  const params = new URLSearchParams(event.rawQuery || "");
  const result = await serveArticleFrame(params);
  return {
    statusCode: result.status,
    headers: result.headers,
    body: textBody(result),
  };
};