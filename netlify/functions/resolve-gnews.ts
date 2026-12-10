import type { Handler } from "@netlify/functions";
import { textBody } from "../../server/deskHttp";
import { serveResolveGnews } from "../../server/articleFrame";

export const handler: Handler = async (event) => {
  const params = new URLSearchParams(event.rawQuery || "");
  const result = await serveResolveGnews(params);
  return {
    statusCode: result.status,
    headers: result.headers,
    body: textBody(result),
  };
};