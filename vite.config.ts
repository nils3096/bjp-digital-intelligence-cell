import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { articleProxyPlugin } from "./vite.articleProxy";
import { gnewsFeedPlugin } from "./vite.gnewsFeed";
import { openaiProxyPlugin } from "./vite.openaiProxy";

export default defineConfig({
  // GitHub project Pages serves from /repo-name/; Actions sets GITHUB_PAGES_BASE.
  base: process.env.GITHUB_PAGES_BASE || "/",
  plugins: [gnewsFeedPlugin(), openaiProxyPlugin(), react(), articleProxyPlugin()],
  server: {
    port: 5173,
    watch: {
      // Rebuild scripts touch thousands of PNGs/JPEGs; watching them crashes Vite on Windows (EBUSY).
      ignored: [
        "**/public/desk/_intro-src/**",
        "**/public/desk/intro-frames-native/**",
        "**/public/desk/intro-frames-1080/**",
      ],
    },
  },
});
