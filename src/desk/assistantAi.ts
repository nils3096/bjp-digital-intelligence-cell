import type { DeskAssistantContext } from "./assistantEngine";
import { geoLabel } from "./geo";
import { uniqueStories, type Observation } from "./pilot/evidence";
import { masterLabel } from "./newsTopicMaster";
import { countRows, filterRows } from "./selectors";
import {
  assignmentMapFromTrending,
  countObservationsInCategory,
  masterTrendRowsForPeriod,
} from "./trendingTopics";

export type AssistantChatTurn = { role: "user" | "assistant"; content: string };

export type StreamAssistantResult =
  | { ok: true; text: string }
  | { ok: false; reason: "no_key" | "http" | "quota" | "network" | "empty" };

export function assistantAiReady(): boolean {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  return Boolean(key?.trim());
}

function openAiModel(): string {
  return (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini";
}

function localeName(ctx: DeskAssistantContext): string {
  const lang = ctx.bundle.htmlLang;
  if (lang === "hi") return "Hindi";
  if (lang === "mr") return "Marathi";
  return "English";
}

function headlinesBlock(ctx: DeskAssistantContext): string {
  const fromFeed = [
    ...ctx.liveBreaking.map((b) => {
      const bits = [b.line, b.date, b.href].filter(Boolean);
      return bits.join(" · ");
    }),
    ...ctx.liveStories.map((s) => {
      const bits = [s.title, s.date, s.href].filter(Boolean);
      return bits.join(" · ");
    }),
  ].filter(Boolean);
  if (fromFeed.length) {
    return [...new Set(fromFeed)]
      .slice(0, 35)
      .map((line) => `- ${line}`)
      .join("\n");
  }
  return uniqueStories(ctx.records as Observation[])
    .slice(0, 35)
    .map((row) => {
      const bits = [row.headline, row.collectedAt?.slice(0, 10), row.href].filter(Boolean);
      return `- ${bits.join(" · ")}`;
    })
    .join("\n");
}

function deskStatsBlock(ctx: DeskAssistantContext): string {
  const rows = filterRows(ctx.records, ctx.g, ctx.topicIndex, ctx.period);
  const total = rows.length || 1;
  const window = ctx.bundle.winLabels[ctx.period] ?? "";
  const obs = rows as Observation[];
  const assignMap = assignmentMapFromTrending(ctx.trending);
  const topics = masterTrendRowsForPeriod(obs, ctx.locale, assignMap, obs)
    .map((row) => {
      const c = countObservationsInCategory(obs, row.categoryId, assignMap);
      const name = masterLabel(row.categoryId, ctx.locale, true) || row.label;
      return `${name}: ${c} (${Math.round((100 * c) / total)}%)`;
    })
    .join("; ");
  return [
    `Scope: ${geoLabel(ctx.g, ctx.bundle)}`,
    `Window: ${window}`,
    `Stories in current filter: ${total}`,
    `Tone — in our favour: ${countRows(rows, "s", 0)}; against: ${countRows(rows, "s", 1)}; neutral: ${countRows(rows, "s", 2)}; mixed: ${countRows(rows, "s", 3)}`,
    `Topics: ${topics}`,
    `Feed stale: ${ctx.stale}`,
    `Desk section open: ${ctx.bundle.pages[ctx.pg] ?? ""}`,
  ].join("\n");
}

function systemPrompt(ctx: DeskAssistantContext): string {
  return [
    "You are the BJP Digital Intelligence Cell desk help for authorised staff.",
    "Use plain, professional language. Be concise and direct.",
    `Always answer in ${localeName(ctx)} unless the user clearly asks for another language.`,
    "Use the live public headlines and desk stats below for anything about current BJP news, trends, tone, or media lines.",
    "You may use general knowledge to explain background, but do not invent news items, quotes, or publisher URLs.",
    "Do not present voter surveys or election forecasts as fact.",
    "When a headline includes a URL, you may point the user to open the original for full detail.",
    "If the question is not about politics or news, still answer helpfully and briefly.",
  ].join(" ");
}

function contextMessage(ctx: DeskAssistantContext): string {
  return ["Live public headlines:", headlinesBlock(ctx) || "(none loaded)", "", "Desk stats for current filters:", deskStatsBlock(ctx)].join(
    "\n",
  );
}

function buildMessages(ctx: DeskAssistantContext, history: AssistantChatTurn[], question: string) {
  const trimmed = history.slice(-16);
  return [
    { role: "system" as const, content: systemPrompt(ctx) },
    { role: "user" as const, content: contextMessage(ctx) },
    ...trimmed.map((turn) => ({ role: turn.role, content: turn.content })),
    { role: "user" as const, content: question },
  ];
}

async function readOpenAiStream(
  body: ReadableStream<Uint8Array>,
  onDelta: (chunk: string) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const line of parts) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] };
        const chunk = json.choices?.[0]?.delta?.content;
        if (chunk) {
          text += chunk;
          onDelta(chunk);
        }
      } catch {
        /* partial SSE line */
      }
    }
  }
  return text.trim();
}

export async function streamDeskAssistantChat(
  ctx: DeskAssistantContext,
  question: string,
  history: AssistantChatTurn[],
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<StreamAssistantResult> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!key?.trim()) return { ok: false, reason: "no_key" };

  try {
    const { openAiChatUrl, openAiRequestHeaders } = await import("./openaiChat");
    const res = await fetch(openAiChatUrl(), {
      method: "POST",
      signal,
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: openAiModel(),
        temperature: 0.45,
        stream: true,
        messages: buildMessages(ctx, history, question),
      }),
    });
    if (!res.ok) {
      let reason: "http" | "quota" = res.status === 429 ? "quota" : "http";
      try {
        const err = (await res.json()) as { error?: { code?: string } };
        if (err.error?.code === "insufficient_quota") reason = "quota";
      } catch {
        /* non-JSON error body */
      }
      return { ok: false, reason };
    }
    if (!res.body) return { ok: false, reason: "empty" };
    const text = await readOpenAiStream(res.body, onDelta);
    if (!text) return { ok: false, reason: "empty" };
    return { ok: true, text };
  } catch {
    return { ok: false, reason: "network" };
  }
}