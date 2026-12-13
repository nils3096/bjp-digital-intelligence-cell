import fs from "node:fs";
import path from "node:path";
import type { Connect, Plugin } from "vite";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/** Dev-only: serve `public/desk/*` from disk (Vite can miss files added while `public/**` is unwatched). */
export function deskPublicOnDiskPlugin(): Plugin {
  return {
    name: "desk-public-on-disk",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root;
      const publicDesk = path.join(root, "public", "desk");

      const handler: Connect.HandleFunction = (req, res, next) => {
        if (req.method && req.method !== "GET" && req.method !== "HEAD") {
          next();
          return;
        }
        try {
          const reqUrl = new URL(req.url || "/", "http://localhost");
          let pathname = decodeURIComponent(reqUrl.pathname);
          const base = server.config.base.replace(/\/$/, "");
          if (base && base !== "/" && pathname.startsWith(base)) {
            pathname = pathname.slice(base.length) || "/";
          }
          if (!pathname.startsWith("/desk/") || pathname.includes("..")) {
            next();
            return;
          }
          const file = path.join(publicDesk, pathname.slice("/desk/".length));
          if (!file.startsWith(publicDesk) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            next();
            return;
          }
          const ext = path.extname(file).toLowerCase();
          res.statusCode = 200;
          res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
          res.setHeader("Cache-Control", "no-cache");
          if (req.method === "HEAD") {
            res.end();
            return;
          }
          fs.createReadStream(file).pipe(res);
        } catch {
          next();
        }
      };

      server.middlewares.use(handler);
    },
  };
}