import type { Connect, Plugin } from "vite";
import { sendDeskHttp } from "./server/connectHttp";
import { serveGnewsFeed } from "./server/gnewsFeed";

function handleGnews(req: Connect.IncomingMessage, res: Connect.ServerResponse): void {
  const raw = req.url ?? "";
  const reqUrl = new URL(raw, "http://localhost");
  if (reqUrl.pathname !== "/feeds/gnews") {
    res.statusCode = 404;
    res.end();
    return;
  }
  void serveGnewsFeed(reqUrl.searchParams.toString()).then((r) => sendDeskHttp(res, r));
}

function middleware(): Connect.HandleFunction {
  return (req, res, next) => {
    const path = req.url?.split("?")[0] ?? "";
    if (path !== "/feeds/gnews") {
      next();
      return;
    }
    handleGnews(req, res);
  };
}

export function gnewsFeedPlugin(): Plugin {
  return {
    name: "desk-gnews-feed-cache",
    configureServer(server) {
      server.middlewares.use(middleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware());
    },
  };
}