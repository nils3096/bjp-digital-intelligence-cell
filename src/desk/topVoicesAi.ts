import {
  TOP_VOICES_SUMMARY_COMPLETION,
  buildTopVoicesSummarySystemPrompt,
  buildTopVoicesSummaryUserPrompt,
} from "./config/aiPrompts";
import type { PartyVoice } from "./data/parties/types";
import {
  demographicsAiErrorMessage,
  demographicsAiReady,
  streamOpenAiDeskCompletion,
  type DemographicsAiResult,
} from "./demographicsAi";
import type { DeskLocale } from "./i18n";
import { readTopVoicesSummaryCache, writeTopVoicesSummaryCache } from "./topVoicesSummaryCache";

export { demographicsAiReady, demographicsAiErrorMessage };

export async function streamTopVoicesAiSummary(
  locale: DeskLocale,
  voices: readonly PartyVoice[],
  scopeKey: string,
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
  opts?: { skipCache?: boolean },
): Promise<DemographicsAiResult> {
  if (!opts?.skipCache) {
    const cached = readTopVoicesSummaryCache(locale, scopeKey, voices.map((v) => v.id).join(","));
    if (cached) {
      onDelta(cached);
      return { ok: true, text: cached };
    }
  }

  const result = await streamOpenAiDeskCompletion(
    [
      { role: "system", content: buildTopVoicesSummarySystemPrompt() },
      { role: "user", content: buildTopVoicesSummaryUserPrompt(locale, voices) },
    ],
    onDelta,
    signal,
    TOP_VOICES_SUMMARY_COMPLETION.maxTokens,
  );

  if (result.ok) {
    writeTopVoicesSummaryCache(locale, scopeKey, voices.map((v) => v.id).join(","), result.text);
  }
  return result;
}