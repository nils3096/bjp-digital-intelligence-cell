/**
 * Keeps `vite` running on Windows when the watcher throws unhandled Readable TimeoutError.
 */
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const viteBin = join(root, "node_modules", "vite", "bin", "vite.js");

let child = null;
let shuttingDown = false;

function run() {
  child = spawn(process.execPath, [viteBin], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
  });

  child.on("exit", (code, signal) => {
    child = null;
    if (shuttingDown) {
      process.exit(code ?? 0);
      return;
    }
    if (code === 0 && !signal) {
      process.exit(0);
      return;
    }
    console.warn(`\n[vite-dev] Vite stopped (${code ?? signal}); restarting in 2s…\n`);
    setTimeout(run, 2000);
  });
}

function shutdown() {
  shuttingDown = true;
  if (child && !child.killed) {
    child.kill("SIGTERM");
  } else {
    process.exit(0);
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

run();