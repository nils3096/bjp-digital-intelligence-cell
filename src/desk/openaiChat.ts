import { siteUrl } from "./siteUrl";

/** True when the client may call `/desk/openai` (local key, Netlify proxy build, or production). */
export function deskOpenAiReady(): boolean {
  if (import.meta.env.VITE_DISABLE_DESK_AI === "true") return false;
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (key?.trim()) return true;
  if (import.meta.env.VITE_DESK_OPENAI_PROXY === "1") return true;
  return import.meta.env.PROD;
}

/** Same-origin proxy in dev/preview (`vite.config.ts` → `/desk/openai`). Avoids browser CORS blocks. */
export function openAiChatUrl(): string {
  return siteUrl("desk/openai/v1/chat/completions");
}

export function openAiRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  // Never attach API keys in production builds — use same-origin `/desk/openai` proxy only.
  if (!import.meta.env.PROD) {
    const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
    if (key?.trim()) headers.Authorization = `Bearer ${key.trim()}`;
  }
  return headers;
}