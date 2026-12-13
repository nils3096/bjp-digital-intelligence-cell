const TTL_MS = 45 * 60 * 1000;

type Entry = { text: string; savedAt: number };

const summaryCache = new Map<string, Entry>();
const historyCache = new Map<string, Entry>();

function prune(map: Map<string, Entry>) {
  const now = Date.now();
  for (const [k, v] of map) {
    if (now - v.savedAt > TTL_MS) map.delete(k);
  }
}

function cacheKey(
  locale: string,
  districtName: string | null,
  headings: readonly string[],
  assemblyAcNo?: number | null,
): string {
  const district = districtName?.toLowerCase().trim() || "__state__";
  const ac = assemblyAcNo != null ? String(assemblyAcNo) : "district";
  return `${locale}|${district}|${ac}|${headings.join("\u001f")}`;
}

export function readDemographicsSummaryCache(
  locale: string,
  districtName: string | null,
  headings: readonly string[],
  assemblyAcNo?: number | null,
): string | null {
  prune(summaryCache);
  const key = cacheKey(locale, districtName, headings, assemblyAcNo);
  const hit = summaryCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.savedAt > TTL_MS) {
    summaryCache.delete(key);
    return null;
  }
  return hit.text;
}

export function writeDemographicsSummaryCache(
  locale: string,
  districtName: string | null,
  headings: readonly string[],
  text: string,
  assemblyAcNo?: number | null,
): void {
  summaryCache.set(cacheKey(locale, districtName, headings, assemblyAcNo), { text, savedAt: Date.now() });
}

export function readPartyHistoryCache(
  locale: string,
  districtName: string | null,
  year: number,
): string | null {
  prune(historyCache);
  const key = `${locale}|${districtName?.toLowerCase().trim() || "__state__"}|${year}|v2`;
  const hit = historyCache.get(key);
  if (!hit || Date.now() - hit.savedAt > TTL_MS) return null;
  return hit.text;
}

export function writePartyHistoryCache(
  locale: string,
  districtName: string | null,
  year: number,
  text: string,
): void {
  const key = `${locale}|${districtName?.toLowerCase().trim() || "__state__"}|${year}|v2`;
  historyCache.set(key, { text, savedAt: Date.now() });
}