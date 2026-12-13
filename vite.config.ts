import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { articleProxyPlugin } from "./vite.articleProxy";
import { deskPublicOnDiskPlugin } from "./vite.deskPublic";
import { gnewsFeedPlugin } from "./vite.gnewsFeed";
import { openaiProxyPlugin } from "./vite.openaiProxy";

export default defineConfig({
  // GitHub project Pages serves from /repo-name/; Actions sets GITHUB_PAGES_BASE.
  base: process.env.GITHUB_PAGES_BASE || "/",
  plugins: [deskPublicOnDiskPlugin(), gnewsFeedPlugin(), openaiProxyPlugin(), react(), articleProxyPlugin()],
  server: {
    port: 5173,
    watch: {
      // Windows + large public/ assets: native FS events often abort with Readable TimeoutError (~2 min).
      usePolling: true,
      interval: 1000,
      // Rebuild scripts touch thousands of PNGs/JPEGs; watching them crashes Vite on Windows (EBUSY).
      ignored: [
        "**/public/**",
        "**/public/desk/_intro-src/**",
        "**/public/desk/intro-frames-native/**",
        "**/public/desk/intro-frames-1080/**",
        "**/public/desk/assistant-frames-1080/**",
        "**/public/desk/voices/**",
      ],
    },
  },
});
