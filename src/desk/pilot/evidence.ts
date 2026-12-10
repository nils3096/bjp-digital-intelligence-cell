import type { RecordRow } from "../types";
import { CITIES, PILOT_STATE, REGIONS, THIN_EVIDENCE_THRESHOLD } from "./maharashtra";

export type Observation = RecordRow & {
  dedupGroup: string;
  windowDay: number;
  party: number;
  intlTag: boolean;
  admitted: boolean;
  provenance: string;
  collectedAt: string;
  href?: string | null;
  headline?: string;
  sourceName?: string;
  stanceMethod?: "regex" | "llm-v1";
};

const CITY_TO_REG: Record<string, string> = Object.fromEntries(CITIES.map((c) => [c.name, c.region]));

/** Uneven bags so charts do not look like a modulo loop. 0 fav · 1 unfav · 2 neu · 3 mixed · 4 unclassified */
const STANCE_BAG = [0, 0, 0, 1, 1, 3, 0, 4, 1, 0, 3, 1, 4, 0, 2, 0, 1, 3, 0, 4] as const;
const PARTY_BAG = [0, 0, 1, 0, 2, 0, 1, 0, 1, 2, 0, 0, 1] as const;

function stanceAt(i: number): number {
  return STANCE_BAG[i % STANCE_BAG.length]!;
}

function partyAt(i: number): number {
  return PARTY_BAG[i % PARTY_BAG.length]!;
}

function obs(
  partial: Omit<Observation, "d" | "l" | "k"> & Partial<Pick<Observation, "l" | "k">>,
): Observation {
  return {
    d: partial.windowDay,
    l: partial.l ?? "मराठी",
    k: partial.k ?? "वृत्तपत्र",
    ...partial,
  };
}

export function buildPilotEvidence(): Observation[] {
  const rows: Observation[] = [];
  let gid = 0;
  const addGroups = (
    region: string,
    city: string | null,
    unique: number,
    duplicates: number,
    windowDay: number,
    topic: number,
  ) => {
    for (let i = 0; i < unique; i++) {
      gid += 1;
      const group = `${region}-${city ?? "state"}-g${gid}`;
      const base = obs({
        dedupGroup: group,
        windowDay,
        t: topic,
        city: city ?? "—",
        reg: region,
        p: partyAt(i),
        s: stanceAt(i),
        party: partyAt(i),
        intlTag: false,
        admitted: true,
        provenance: `archive://${group}`,
        collectedAt: "D 06:45",
      });
      rows.push(base);
      for (let c = 0; c < (i < duplicates ? 1 : 0); c++) {
        rows.push({ ...base, dedupGroup: group, provenance: `syndicated://${group}` });
      }
    }
  };

  addGroups("मुंबई महानगर", "मुंबई", 36, 3, 1, 0);
  addGroups("विदर्भ", "नागपूर", 29, 2, 1, 0);
  for (let i = 29; i < 34; i++) {
    gid += 1;
    rows.push(
      obs({
        dedupGroup: `विदर्भ-इतर-g${gid}`,
        windowDay: 1,
        t: 0,
        city: "नागपूर",
        reg: "विदर्भ",
        p: 1,
        s: 2,
        party: 1,
        intlTag: false,
        admitted: true,
        provenance: `archive://vid-other-${gid}`,
        collectedAt: "D 06:50",
      }),
    );
  }

  for (let d = 0; d < 14; d++) {
    for (let t = 0; t < 3; t++) {
      const n = 8 + (d % 5);
      for (let j = 0; j < n; j++) {
        gid += 1;
        const city = CITIES[j % CITIES.length]!.name;
        rows.push(
          obs({
            dedupGroup: `state-g${gid}`,
            windowDay: d,
            t,
            city,
            reg: CITY_TO_REG[city] ?? PILOT_STATE,
            p: partyAt(j + d + t),
            s: stanceAt(j + d * 3 + t),
            party: partyAt(j + d + t),
            intlTag: false,
            admitted: true,
            provenance: `archive://state-g${gid}`,
            collectedAt: `D+${d} 06:00`,
          }),
        );
      }
    }
  }

  rows.push(
    obs({
      dedupGroup: "intl-reject-1",
      windowDay: 1,
      t: 2,
      city: "—",
      reg: PILOT_STATE,
      p: 1,
      s: 1,
      party: 2,
      intlTag: true,
      admitted: false,
      provenance: "archive://intl-off-topic",
      collectedAt: "D 05:00",
    }),
  );

  return rows;
}

export function dedupeCount(rows: Observation[]): number {
  return new Set(rows.map((r) => r.dedupGroup)).size;
}

export function filterObservations(
  rows: Observation[],
  g: string,
  topicIndex: number,
  window: number,
): Observation[] {
  return rows.filter((x) => {
    if (window !== 2 && Math.floor(x.windowDay / 7) !== window) return false;
    if (topicIndex >= 0 && x.t !== topicIndex) return false;
    if (!x.admitted) return false;
    if (g === PILOT_STATE || g === "महाराष्ट्र") return true;
    if (REGIONS.includes(g as (typeof REGIONS)[number])) return x.reg === g;
    return x.city === g;
  });
}

export function thinEvidence(rows: Observation[]): boolean {
  return dedupeCount(rows) < THIN_EVIDENCE_THRESHOLD;
}

export function uniqueStories(rows: Observation[]): Observation[] {
  const seen = new Set<string>();
  const out: Observation[] = [];
  for (const row of rows) {
    if (seen.has(row.dedupGroup)) continue;
    seen.add(row.dedupGroup);
    out.push(row);
  }
  return out;
}

export function isLiveStoryHref(href?: string | null): boolean {
  return Boolean(href && /^https?:\/\//i.test(href));
}

export function toRecordRows(observations: Observation[]): RecordRow[] {
  return observations.map(
    ({ dedupGroup: _d, windowDay, party: _p, intlTag: _i, admitted: _a, provenance: _pr, collectedAt: _c, href: _h, headline: _hl, ...rest }) => ({
      ...rest,
      d: windowDay,
    }),
  );
}