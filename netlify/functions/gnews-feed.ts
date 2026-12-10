import type { Handler } from "@netlify/functions";
import { toNetlifyResponse, textBody } from "../../server/deskHttp";
import { serveGnewsFeed } from "../../server/gnewsFeed";

export const handler: Handler = async (event) => {
  const search = event.rawQuery || "";
  const result = await serveGnewsFeed(search);
  return {
    statusCode: result.status,
    headers: result.headers,
    body: textBody(result),
  };
};