import type { Connect, Plugin } from "vite";
import { ARTICLE_FRAME_PATH, RESOLVE_GNEWS_PATH, serveArticleFrame, serveResolveGnews } from "./server/articleFrame";
import { sendDeskHttp } from "./server/connectHttp";

export { ARTICLE_FRAME_PATH };

function articleMiddleware(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
  next: Connect.NextFunction,
) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  if (reqUrl.pathname.startsWith(RESOLVE_GNEWS_PATH)) {
    void serveResolveGnews(reqUrl.searchParams).then((r) => sendDeskHttp(res, r));
    return;
  }
  if (!reqUrl.pathname.startsWith(ARTICLE_FRAME_PATH)) {
    next();
    return;
  }
  void serveArticleFrame(reqUrl.searchParams).then((r) => sendDeskHttp(res, r));
}

export function articleProxyPlugin(): Plugin {
  return {
    name: "desk-article-proxy",
    configureServer(server) {
      server.middlewares.use(articleMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(articleMiddleware);
    },
  };
}