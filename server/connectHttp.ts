import type { ServerResponse } from "node:http";
import type { DeskHttpResponse } from "./deskHttp";

export function sendDeskHttp(res: ServerResponse, r: DeskHttpResponse): void {
  res.statusCode = r.status;
  for (const [k, v] of Object.entries(r.headers)) {
    res.setHeader(k, v);
  }
  if (r.stream) {
    r.stream.pipe(res);
    return;
  }
  res.end(r.body ?? "");
}