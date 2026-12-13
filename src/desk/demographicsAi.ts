import {
  demographicsScopeForDistrict,
  maharashtraAssemblyByNumber,
  maharashtraAssemblyElections,
  maharashtraAssemblySeatsForDistrict,
  maharashtraDistrictElectionForYear,
  maharashtraDistrictReligionAtYear,
  maharashtraElectionForYear,
  maharashtraReligionAtYear,
  maharashtraReligionCensus,
  religionSegmentsForScope,
} from "./data/demographics";
import type { DemographicsScope } from "./data/demographics";
import type { DeskLocale } from "./i18n";
import {
  readDemographicsSummaryCache,
  readPartyHistoryCache,
  writeDemographicsSummaryCache,
  writePartyHistoryCache,
} from "./demographicsAiCache";
import {
  DEMOGRAPHICS_SUMMARY_COMPLETION,
  PARTY_HISTORY_SUMMARY_COMPLETION,
  buildDemographicsSummarySystemPrompt,
  buildDemographicsSummaryUserPrompt,
  buildPartyHistorySystemPrompt,
  buildPartyHistoryUserPrompt,
} from "./config/aiPrompts";
import { openAiChatUrl, openAiRequestHeaders } from "./openaiChat";

export type DemographicsAiResult =
  | { ok: true; text: string }
  | { ok: false; reason: "no_key" | "http" | "quota" | "network" | "empty" };

export function demographicsAiReady(): boolean {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (key?.trim()) return true;
  return import.meta.env.PROD;
}

function openAiModel(): string {
  return (import.meta.env.VITE_OPENAI_MODEL as string) || "gpt-4o-mini";
}

export function demographicsScopeForArea(districtName: string | null): DemographicsScope {
  return demographicsScopeForDistrict(districtName);
}

function assemblyBlock(districtName: string | null): string {
  const row = maharashtraAssemblySeatsForDistrict(districtName);
  return [
    `Total assembly seats in scope: ${row.total}`,
    `BJP: ${row.bjp}`,
    `Shiv Sena (Eknath Shinde faction): ${row.shs}`,
    `NCP: ${row.ncp}`,
    `Congress (INC): ${row.inc}`,
    `Others: ${row.other}`,
  ].join("\n");
}

function religionBlock(scope: DemographicsScope): string {
  const segs = religionSegmentsForScope(scope);
  if (!segs.length) {
    return "Census 2011 C-01 has no Palghar district row (Palghar formed 2014 from Thane). Do not invent religion counts.";
  }
  const total = segs.reduce((sum, row) => sum + row.value, 0) || 1;
  return segs
    .map((r) => `${r.label}: ${Math.round(r.value).toLocaleString("en-IN")} (${((100 * r.value) / total).toFixed(2)}%)`)
    .join("\n");
}

/** Compact hints for the short on-page summary (fewer tokens → faster). */
export function compactDemographicsFactsForSummary(
  scope: DemographicsScope,
  districtName: string | null,
  assemblyAcNo?: number | null,
): string {
  const d = scope.demo;
  const relSegs = religionSegmentsForScope(scope);
  const rel = relSegs.length
    ? [...relSegs]
        .sort((a, b) => b.value - a.value)
        .slice(0, 3)
        .map((r) => r.label)
        .join(", ")
    : "unavailable (Palghar has no Census 2011 C-01 row)";
  const asm = maharashtraAssemblySeatsForDistrict(districtName);
  const parties = [
    { n: "BJP", v: asm.bjp },
    { n: "SHS", v: asm.shs },
    { n: "NCP", v: asm.ncp },
    { n: "INC", v: asm.inc },
    { n: "Other", v: asm.other },
  ]
    .filter((p) => p.v > 0)
    .sort((a, b) => b.v - a.v)
    .map((p) => p.n)
    .join(" > ");
  return [
    `Scope: ${scope.scopeLabel}`,
    `Urban-rural: urban ${d.urbanPct}% vs rural ${d.ruralPct}%`,
    `Youth-mid-senior: ${d.age.youthPct}% / ${d.age.middlePct}% / ${d.age.seniorPct}%`,
    `Literacy ${d.literacyPct}%, unemployment benchmark ${d.unemploymentPct}%`,
    `Top religion groups (order): ${rel}`,
    `Assembly party strength order (2024 seats, high to low): ${parties || "n/a"}`,
    assemblyLine(assemblyAcNo),
  ]
    .filter(Boolean)
    .join("\n");
}

function assemblyLine(assemblyAcNo?: number | null): string {
  const ac = assemblyAcNo != null ? maharashtraAssemblyByNumber(assemblyAcNo) : undefined;
  if (!ac) return "";
  return `Selected Vidhan Sabha ${ac.name} (AC ${ac.acNo}, ${ac.districtName}): 2024 winner ${ac.winnerName} of ${ac.winnerParty}. Census urban/rural/literacy/religion below are district-level, not constituency-level.`;
}

export function demographicsFactsBlock(scope: DemographicsScope, districtName: string | null): string {
  const popCr = scope.population / 10_000_000;
  const d = scope.demo;
  return [
    `Geography scope: ${scope.scopeLabel}`,
    `Estimated population: ${popCr.toFixed(2)} crore`,
    `Urban: ${d.urbanPct}% · Rural: ${d.ruralPct}%`,
    `Literacy: ${d.literacyPct}% · Unemployment (desk benchmark): ${d.unemploymentPct}%`,
    `Age shares — youth 0–29: ${d.age.youthPct}% · middle 30–59: ${d.age.middlePct}% · senior 60+: ${d.age.seniorPct}%`,
    "Religion headcounts (Census 2011 Table C-01, actual):",
    religionBlock(scope),
    "Vidhan Sabha (2024 ECI aggregates for this scope):",
    assemblyBlock(districtName),
  ].join("\n");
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
        /* partial SSE */
      }
    }
  }
  return text.trim();
}

export async function streamOpenAiDeskCompletion(
  messages: { role: "system" | "user"; content: string }[],
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
  maxTokens = 320,
): Promise<DemographicsAiResult> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!key?.trim() && !import.meta.env.PROD) return { ok: false, reason: "no_key" };

  try {
    const res = await fetch(openAiChatUrl(), {
      method: "POST",
      signal,
      headers: openAiRequestHeaders(),
      body: JSON.stringify({
        model: openAiModel(),
        temperature: 0.35,
        max_tokens: maxTokens,
        stream: true,
        messages,
      }),
    });
    if (!res.ok) {
      let reason: "http" | "quota" = res.status === 429 ? "quota" : "http";
      try {
        const err = (await res.json()) as { error?: { code?: string } };
        if (err.error?.code === "insufficient_quota") reason = "quota";
      } catch {
        /* ignore */
      }
      return { ok: false, reason };
    }
    if (!res.body) return { ok: false, reason: "empty" };
    const text = await readOpenAiStream(res.body, onDelta);
    if (!text) return { ok: false, reason: "empty" };
    return { ok: true, text };
  } catch (e) {
    if (signal?.aborted) return { ok: false, reason: "empty" };
    return { ok: false, reason: "network" };
  }
}

export async function streamDemographicsAiSummary(
  locale: DeskLocale,
  districtName: string | null,
  sectionHeadings: readonly string[],
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
  opts?: { skipCache?: boolean; assemblyAcNo?: number | null },
): Promise<DemographicsAiResult> {
  const acNo = opts?.assemblyAcNo ?? null;
  const cached = opts?.skipCache
    ? null
    : readDemographicsSummaryCache(locale, districtName, sectionHeadings, acNo);
  if (cached) {
    onDelta(cached);
    return { ok: true, text: cached };
  }

  const scope = demographicsScopeForDistrict(districtName);
  const result = await streamOpenAiDeskCompletion(
    [
      { role: "system", content: buildDemographicsSummarySystemPrompt(sectionHeadings) },
      {
        role: "user",
        content: buildDemographicsSummaryUserPrompt(
          locale,
          compactDemographicsFactsForSummary(scope, districtName, acNo),
        ),
      },
    ],
    onDelta,
    signal,
    DEMOGRAPHICS_SUMMARY_COMPLETION.maxTokens,
  );
  if (result.ok) writeDemographicsSummaryCache(locale, districtName, sectionHeadings, result.text, acNo);
  return result;
}

function historyFactsBlock(districtName: string | null, year: number): string {
  const scope = demographicsScopeForDistrict(districtName);
  const election = maharashtraElectionForYear(year);
  const series = maharashtraAssemblyElections
    .map(
      (row) =>
        `${row.year}: total ${row.total}; BJP ${row.bjp}; SHS ${row.shs}${row.ssut ? `+UBT ${row.ssut}` : ""}; NCP ${row.ncp}${row.ncpsp ? `+SP ${row.ncpsp}` : ""}; INC ${row.inc}; other ${row.other}`,
    )
    .join("\n");
  const districtElection = districtName ? maharashtraDistrictElectionForYear(districtName, year) : undefined;
  const religionYear = districtName
    ? maharashtraDistrictReligionAtYear(districtName, year)
    : maharashtraReligionAtYear(year);
  const rel = religionYear
    ? maharashtraReligionCensus
        .map((r, i) => {
          const count = religionYear.counts[i] ?? 0;
          const pct = (100 * count) / (religionYear.population || 1);
          return `${r.label} ${count.toLocaleString("en-IN")} (${pct.toFixed(2)}%)`;
        })
        .join("; ")
    : "";
  const method = !religionYear
    ? "unavailable"
    : religionYear.extrapolated
      ? `projected from Census ${religionYear.fromYear}–${religionYear.toYear} trend (no census after 2011)`
      : religionYear.interpolated
        ? districtName
          ? `this district’s Census 2011 C-01 scaled by Maharashtra census change ${religionYear.fromYear}–${religionYear.toYear}`
          : `interpolated between Census ${religionYear.fromYear} and Census ${religionYear.toYear}`
        : `Census ${religionYear.year} C-01 actual`;
  const seatRow = districtElection ?? election;
  return [
    `Geography: ${scope.scopeLabel}`,
    `Selected Vidhan Sabha year: ${year}`,
    seatRow
      ? `${districtName ? "This district" : "Maharashtra"} ${year} seats — BJP ${seatRow.bjp}, SHS ${seatRow.shs}, SS UBT ${seatRow.ssut}, NCP ${seatRow.ncp}, NCP SP ${seatRow.ncpsp}, INC ${seatRow.inc}, other ${seatRow.other}, total ${seatRow.total}`
      : districtName
        ? `No district-wise seat tally for ${year} in this dataset. Do not invent district seats.`
        : "",
    religionYear
      ? `${scope.scopeLabel} ${year} population ${religionYear.population.toLocaleString("en-IN")} (${method}). Religion: ${rel}`
      : "Palghar was created in 2014 from Thane. Census 2011 C-01 has no Palghar district row — do not invent religion counts.",
    districtName
      ? "Constituency-level winners (MLA names) are in the dataset for 2024 only."
      : "Statewide religion for election years is interpolated/extrapolated from Census 1961–2011. Do not treat those year figures as a separate census.",
    "Do not invent constituency-level winners for years other than 2024.",
    "Full Maharashtra seat series (ECI statewide):",
    series,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function streamPartyHistoryAiBrief(
  locale: DeskLocale,
  districtName: string | null,
  year: number,
  sectionHeadings: readonly string[],
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
  opts?: { skipCache?: boolean },
): Promise<DemographicsAiResult> {
  const cached = opts?.skipCache ? null : readPartyHistoryCache(locale, districtName, year);
  if (cached) {
    onDelta(cached);
    return { ok: true, text: cached };
  }

  const result = await streamOpenAiDeskCompletion(
    [
      { role: "system", content: buildPartyHistorySystemPrompt(sectionHeadings) },
      {
        role: "user",
        content: buildPartyHistoryUserPrompt(locale, historyFactsBlock(districtName, year)),
      },
    ],
    onDelta,
    signal,
    PARTY_HISTORY_SUMMARY_COMPLETION.maxTokens,
  );
  if (result.ok) writePartyHistoryCache(locale, districtName, year, result.text);
  return result;
}

export function demographicsAiErrorMessage(
  reason: "no_key" | "http" | "quota" | "network" | "empty",
  copy: {
    unavailable: string;
    quota: string;
    network: string;
  },
): string {
  if (reason === "quota") return copy.quota;
  if (reason === "network") return copy.network;
  return copy.unavailable;
}