import type { Observation } from "./pilot/evidence";
import { openAiChatUrl, openAiRequestHeaders } from "./openaiChat";
import { STANCE_BATCH_CONCURRENCY } from "./scalePolicy";
import { stanceFromRegex } from "./stanceRegex";

/** Bump when the system prompt or output schema changes (invalidates stance cache). */
export const STANCE_PROMPT_VERSION = "bjp-v5";

const STANCE_STORE = "dic-headline-stance-v1";

const BATCH_SIZE = 8;
const BATCH_CONCURRENCY = STANCE_BATCH_CONCURRENCY;
const BATCH_TIMEOUT_MS = 28_000;

type StanceLabel = "favour" | "against" | "neutral" | "mixed";
type PartyNamed = "bjp" | "congress" | "ncp" | "multi" | "other" | "unclear";

type StanceRecord = {
  stance: StanceLabel;
  primary_party_named: PartyNamed;
  confidence: "high" | "low";
};

type BatchRow = { id: string; headline: string; source: string };

export type StanceDiagnostics = {
  llmTagged: number;
  regexTagged: number;
  pendingApi: number;
  batchesDone: number;
  batchesTotal: number;
  lastApiStatus?: number;
  lastApiError?: string;
};

let lastDiagnostics: StanceDiagnostics = {
  llmTagged: 0,
  regexTagged: 0,
  pendingApi: 0,
  batchesDone: 0,
  batchesTotal: 0,
};

export function readStanceDiagnostics(): StanceDiagnostics {
  return lastDiagnostics;
}

function cacheKey(headline: string, source: string): string {
  return `${STANCE_PROMPT_VERSION}::${headline}::${source}`;
}

function readStore(): Record<string, StanceRecord> {
  try {
    const raw = JSON.parse(sessionStorage.getItem(STANCE_STORE) || "{}") as Record<
      string,
      StanceRecord & { version?: string }
    >;
    const out: Record<string, StanceRecord> = {};
    for (const [key, val] of Object.entries(raw)) {
      if (!key.startsWith(`${STANCE_PROMPT_VERSION}::`) || !val?.stance) continue;
      out[key] = val;
    }
    return out;
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, StanceRecord>) {
  try {
    sessionStorage.setItem(STANCE_STORE, JSON.stringify(store));
  } catch {
    /* quota */
  }
}

export function clearStanceCache() {
  try {
    sessionStorage.removeItem(STANCE_STORE);
  } catch {
    /* ignore */
  }
}

function stanceIndex(label: StanceLabel): number {
  switch (label) {
    case "favour":
      return 0;
    case "against":
      return 1;
    case "neutral":
      return 2;
    case "mixed":
      return 3;
    default:
      return 2;
  }
}

function normalizePartyNamed(v: unknown): PartyNamed {
  const s = String(v ?? "").toLowerCase();
  if (s === "bjp" || s === "congress" || s === "ncp" || s === "multi" || s === "other" || s === "unclear") {
    return s;
  }
  return "unclear";
}

function normalizeStanceLabel(v: unknown): StanceLabel | null {
  const s = String(v ?? "").toLowerCase();
  if (s === "favour" || s === "favorable" || s === "favourable" || s === "pro_bjp" || s === "pro-bjp") {
    return "favour";
  }
  if (s === "against" || s === "anti_bjp" || s === "anti-bjp" || s === "unfavourable" || s === "unfavorable") {
    return "against";
  }
  if (s === "neutral") return "neutral";
  if (s === "mixed") return "mixed";
  return null;
}

function partyIndex(named: PartyNamed, headline: string): number | null {
  const blob = headline.toLowerCase();
  const mentionsBjp = /\bbjp\b|भाजप|भाजपा|modi|मोदी/i.test(blob);
  switch (named) {
    case "congress":
      return mentionsBjp ? null : 1;
    case "ncp":
      return mentionsBjp ? null : 2;
    case "bjp":
    case "multi":
      return 0;
    default:
      return null;
  }
}

export function stanceAiEnabled(): boolean {
  if (import.meta.env.VITE_DISABLE_DESK_AI === "true") return false;
  const off = import.meta.env.VITE_OPENAI_STANCE;
  if (off === "0" || off === "false") return false;
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (key?.trim()) return true;
  if (import.meta.env.DEV) return true;
  return import.meta.env.VITE_DESK_OPENAI_PROXY === "1";
}

function openAiModel(): string {
  return (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini";
}

function parseItem(item: unknown): StanceRecord | null {
  if (!item || typeof item !== "object") return null;
  const o = item as Record<string, unknown>;
  const stance = normalizeStanceLabel(o.stance);
  if (!stance) return null;
  return {
    stance,
    primary_party_named: normalizePartyNamed(o.primary_party_named),
    confidence: o.confidence === "low" ? "low" : "high",
  };
}

async function classifyBatch(batch: BatchRow[]): Promise<Map<string, StanceRecord>> {
  const out = new Map<string, StanceRecord>();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), BATCH_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(openAiChatUrl(), {
      signal: ctrl.signal,
      method: "POST",
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: openAiModel(),
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "You classify Indian news headlines for the Bharatiya Janata Party (BJP) internal media desk.",
              "stance is how the headline portrays BJP — not whether the news is negative in general.",
              "favour: positive for BJP, its leaders or policies, or criticism aimed at opponents that clearly benefits BJP framing.",
              "against: criticism, scandal, setback, or protest primarily targeting BJP, its leaders, or its governance.",
              "neutral: factual, balanced, or mainly about other actors without a clear pro/anti BJP angle.",
              "mixed: material both supporting and attacking BJP in the same headline.",
              "If protest, criticism, arrest, or probe targets Congress, NCP, or other parties and BJP is not the target, use neutral or favour — not against.",
              "If unclear, prefer neutral over against.",
              'Return JSON only: { "items": [ { "id": string, "stance": "favour"|"against"|"neutral"|"mixed", "primary_party_named": "bjp"|"congress"|"ncp"|"multi"|"other"|"unclear", "confidence": "high"|"low" } ] }',
              "Include one item per input id, same order.",
            ].join(" "),
          },
          {
            role: "user",
            content: JSON.stringify(
              batch.map((row) => ({
                id: row.id,
                headline: row.headline,
                source: row.source || undefined,
              })),
            ),
          },
        ],
      }),
    });
  } catch (e) {
    lastDiagnostics = {
      ...lastDiagnostics,
      lastApiError: e instanceof Error ? e.message : "network",
    };
    return out;
  } finally {
    window.clearTimeout(timer);
  }

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const err = (await res.json()) as { error?: { message?: string } };
      if (err.error?.message) msg = err.error.message;
    } catch {
      /* ignore */
    }
    lastDiagnostics = { ...lastDiagnostics, lastApiStatus: res.status, lastApiError: msg };
    return out;
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) {
    lastDiagnostics = { ...lastDiagnostics, lastApiError: "empty model response" };
    return out;
  }

  try {
    const parsed = JSON.parse(raw) as { items?: unknown[] };
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    const idToRow = new Map(batch.map((row) => [row.id, row]));

    items.forEach((item, i) => {
      const rec = parseItem(item);
      if (!rec) return;
      const id = (item as { id?: string }).id;
      const row = (id && idToRow.get(id)) || batch[i];
      if (!row) return;
      out.set(cacheKey(row.headline, row.source), rec);
    });
  } catch {
    lastDiagnostics = { ...lastDiagnostics, lastApiError: "invalid JSON from model" };
  }
  return out;
}

export function observationsWithStanceStore(observations: Observation[]): StanceClassificationResult {
  const store = readStore();
  const { next, llmTagged, regexTagged } = applyStoreToObservations(observations, store);
  const usedLlm = llmTagged > 0;
  const method: StanceClassificationResult["method"] = !usedLlm
    ? "regex"
    : regexTagged > 0
      ? "hybrid"
      : "llm-v1";
  lastDiagnostics = {
    ...lastDiagnostics,
    llmTagged,
    regexTagged,
    pendingApi: lastDiagnostics.pendingApi,
    batchesDone: lastDiagnostics.batchesDone,
    batchesTotal: lastDiagnostics.batchesTotal,
    lastApiError: usedLlm ? undefined : lastDiagnostics.lastApiError,
  };
  return { observations: next, method, diagnostics: lastDiagnostics };
}

function applyStoreToObservations(
  observations: Observation[],
  store: Record<string, StanceRecord>,
): { next: Observation[]; llmTagged: number; regexTagged: number } {
  let llmTagged = 0;
  let regexTagged = 0;
  const next = observations.map((row) => {
    const headline = row.headline?.trim();
    if (!headline) return row;
    const source = row.sourceName?.trim() ?? "";
    const key = cacheKey(headline, source);
    const rec = store[key];
    const blob = `${headline} ${source}`;
    if (!rec) {
      regexTagged += 1;
      return { ...row, s: stanceFromRegex(blob), stanceMethod: "regex" as const };
    }
    llmTagged += 1;
    const s = stanceIndex(rec.stance);
    const partyHint = partyIndex(rec.primary_party_named, headline);
    const p = partyHint != null ? partyHint : row.p;
    return {
      ...row,
      s,
      p,
      party: p,
      stanceMethod: "llm-v1" as const,
    };
  });
  return { next, llmTagged, regexTagged };
}

async function runParallelBatches(
  pending: BatchRow[],
  store: Record<string, StanceRecord>,
  hooks?: {
    onBatchDone?: (batchesDone: number, batchesTotal: number) => void;
  },
): Promise<void> {
  const batches: BatchRow[][] = [];
  for (let i = 0; i < pending.length; i += BATCH_SIZE) {
    batches.push(pending.slice(i, i + BATCH_SIZE));
  }
  const total = batches.length;
  let cursor = 0;
  let done = 0;

  async function worker() {
    while (cursor < batches.length) {
      const index = cursor++;
      const batch = batches[index]!;
      try {
        const classified = await classifyBatch(batch);
        for (const row of batch) {
          const key = cacheKey(row.headline, row.source);
          const rec = classified.get(key);
          if (rec) store[key] = rec;
        }
        writeStore(store);
      } catch {
        /* next */
      }
      done += 1;
      hooks?.onBatchDone?.(done, total);
    }
  }

  const workers = Array.from({ length: Math.min(BATCH_CONCURRENCY, Math.max(1, total)) }, () => worker());
  await Promise.all(workers);
}

export type StanceClassificationResult = {
  observations: Observation[];
  method: "regex" | "llm-v1" | "hybrid";
  diagnostics: StanceDiagnostics;
};

export type ClassifyStanceOptions = {
  maxItems?: number;
  reclassify?: boolean;
  /** Called after each parallel batch so the UI can update counts early. */
  onPartial?: (result: StanceClassificationResult) => void;
  onBatchProgress?: (batchesDone: number, batchesTotal: number) => void;
};

export async function classifyObservationStances(
  observations: Observation[],
  options?: ClassifyStanceOptions,
): Promise<StanceClassificationResult> {
  if (!stanceAiEnabled() || !observations.length) {
    lastDiagnostics = {
      llmTagged: 0,
      regexTagged: observations.length,
      pendingApi: 0,
      batchesDone: 0,
      batchesTotal: 0,
      lastApiError: stanceAiEnabled() ? undefined : "VITE_OPENAI_API_KEY missing in this build",
    };
    return { observations, method: "regex", diagnostics: lastDiagnostics };
  }

  const cap = options?.maxItems;
  const tagAll = cap == null || cap <= 0;
  const maxItems = tagAll ? Number.POSITIVE_INFINITY : cap;
  const reclassify = options?.reclassify === true;

  const ranked = [...observations].sort((a, b) => (b.collectedAt || "").localeCompare(a.collectedAt || ""));
  let store = reclassify ? {} : readStore();
  const pendingByKey = new Map<string, BatchRow>();

  for (const row of ranked) {
    const headline = row.headline?.trim();
    if (!headline) continue;
    const source = row.sourceName?.trim() ?? "";
    const key = cacheKey(headline, source);
    if (!reclassify && store[key]) continue;
    if (pendingByKey.has(key)) continue;
    if (pendingByKey.size >= maxItems) continue;
    const id = row.dedupGroup || key;
    pendingByKey.set(key, { id, headline, source });
  }

  const pending = [...pendingByKey.values()];
  const batchesTotal = Math.ceil(pending.length / BATCH_SIZE) || 0;
  lastDiagnostics = { ...lastDiagnostics, pendingApi: pending.length, batchesDone: 0, batchesTotal };

  const emitPartial = () => {
    const { next, llmTagged, regexTagged } = applyStoreToObservations(observations, store);
    const usedLlm = llmTagged > 0;
    const method: StanceClassificationResult["method"] = !usedLlm
      ? "regex"
      : regexTagged > 0
        ? "hybrid"
        : "llm-v1";
    let lastApiError = usedLlm ? undefined : lastDiagnostics.lastApiError;
    if (!usedLlm && pending.length > 0 && !lastApiError) {
      lastApiError = "model returned no usable stance tags";
    }
    lastDiagnostics = {
      llmTagged,
      regexTagged,
      pendingApi: pending.length,
      batchesDone: lastDiagnostics.batchesDone,
      batchesTotal,
      lastApiStatus: lastDiagnostics.lastApiStatus,
      lastApiError,
    };
    const result: StanceClassificationResult = { observations: next, method, diagnostics: lastDiagnostics };
    options?.onPartial?.(result);
    return result;
  };

  if (pending.length) {
    await runParallelBatches(pending, store, {
      onBatchDone: (batchesDone, total) => {
        lastDiagnostics = { ...lastDiagnostics, batchesDone, batchesTotal: total };
        options?.onBatchProgress?.(batchesDone, total);
        emitPartial();
      },
    });
  }

  if (reclassify) writeStore(store);

  return emitPartial();
}