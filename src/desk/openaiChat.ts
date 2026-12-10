import { siteUrl } from "./siteUrl";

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