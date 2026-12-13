import assemblySeatsJson from "../../states/maharashtra/assembly-seats.json";
import assemblyHistoryJson from "../../states/maharashtra/assembly-history.json";
import assemblyHistoryByDistrictJson from "../../states/maharashtra/assembly-history-by-district.json";
import assemblyConstituenciesJson from "../../states/maharashtra/assembly-constituencies.json";
import censusReligion2011Json from "../../states/maharashtra/census-religion-2011.json";
import districtsJson from "../../states/maharashtra/districts.json";
import manifestJson from "../../states/maharashtra/manifest.json";
import mapJson from "../../states/maharashtra/map.json";
import stateJson from "../../states/maharashtra/state.json";

import { normaliseDistrictKey } from "../choropleth";
import type {
  AssemblyConstituency,
  AssemblyHistorySeats,
  AssemblyPartyColors,
  AssemblySeatBreakdown,
  CensusReligionYear,
  DistrictDemographics,
  DistrictReligionCensus2011,
  ReligionCensusRow,
  ReligionYearSnapshot,
} from "../types";

export const maharashtraManifest = manifestJson;
export const maharashtraMapData = mapJson;

const religion = stateJson.religion as ReligionCensusRow[];
const religionTotal = religion.reduce((s, r) => s + r.count, 0);

const districtByKey = new Map(
  districtsJson.districts.map((d) => [d.key, d] as const),
);

const aliases = stateJson.choropleth.districtAliases as Record<string, string>;
const popLakhByKey = stateJson.choropleth.districtPopulationLakh as Record<string, number>;
const defaultPopLakh = stateJson.choropleth.defaultDistrictPopulationLakh as number;

const RELIGION_ORDER = censusReligion2011Json.order as Array<
  keyof Omit<DistrictReligionCensus2011, "total" | "censusName">
>;

const censusReligionByKey = new Map(
  Object.entries(censusReligion2011Json.districts) as Array<[string, DistrictReligionCensus2011]>,
);

/** Census 2011 used older names; Palghar did not exist as a district. */
const censusDistrictKeyAlias: Record<string, string> = {
  dharashiv: "osmanabad",
  "mumbai city": "mumbai",
  "chhatrapati sambhajinagar": "aurangabad",
};

const defaults = districtsJson.defaults;

function resolveDistrictKey(name: string): string {
  const key = normaliseDistrictKey(name);
  return aliases[key] ?? key.replace("buldana", "buldhana");
}

export function resolveMaharashtraDistrictKey(name: string): string {
  return resolveDistrictKey(name);
}

function censusDistrictKey(name: string): string {
  const resolved = resolveDistrictKey(name);
  return censusDistrictKeyAlias[resolved] ?? resolved;
}

export function maharashtraDistrictReligion2011(name: string | null): DistrictReligionCensus2011 | null {
  if (!name) return null;
  return censusReligionByKey.get(censusDistrictKey(name)) ?? null;
}

function religionSharePctFromCensus(row: DistrictReligionCensus2011): number[] {
  return RELIGION_ORDER.map((id) => (100 * row[id]) / row.total);
}

export function maharashtraPopulationLakhForDistrict(name: string): number {
  const key = resolveDistrictKey(name);
  if (popLakhByKey[key] != null) return popLakhByKey[key]!;
  const row = districtByKey.get(key);
  if (row) return row.populationLakh;
  return defaultPopLakh;
}

function rowToDemo(row: (typeof districtsJson.districts)[number]): DistrictDemographics {
  const census = censusReligionByKey.get(censusDistrictKey(row.key));
  return {
    urbanPct: row.urban,
    ruralPct: row.rural,
    literacyPct: row.literacy,
    unemploymentPct: row.unemployment,
    age: row.age,
    religionSharePct: census ? religionSharePctFromCensus(census) : row.religionSharePct,
  };
}

export function maharashtraDistrictDemographics(name: string): DistrictDemographics {
  const key = resolveDistrictKey(name);
  const row = districtByKey.get(key) ?? districtByKey.get(key.replace("buldana", "buldhana"));
  if (row) return rowToDemo(row);
  const urban = defaults.urban;
  const stateRel = stateJson.stateDemographics.religionSharePct as number[];
  return {
    urbanPct: urban,
    ruralPct: 100 - urban,
    literacyPct: defaults.literacy,
    unemploymentPct: defaults.unemployment,
    age: defaults.age,
    religionSharePct: stateRel,
  };
}

export const maharashtraStateDemographics = stateJson.stateDemographics as DistrictDemographics;

export const maharashtraPopulationCrore = stateJson.populationCrore as number;

export const maharashtraGsdpNominalCrore = stateJson.economy.gsdpNominalCrore as number;

export const maharashtraGsdpFiscalYear = stateJson.economy.fiscalYear as string;

export const maharashtraPopulationBreakdown = stateJson.populationBreakdown;

export const maharashtraReligionCensus = religion;

export const maharashtraReligionCensus2011Source = censusReligion2011Json.source;

export function maharashtraReligionRows() {
  return religion.map((r) => ({
    ...r,
    pct: (100 * r.count) / religionTotal,
  }));
}

export const maharashtraAssemblyPartyColors =
  manifestJson.assemblyPartyColors as AssemblyPartyColors;

export const maharashtraStateAssemblyTotal =
  assemblySeatsJson.stateTotal as AssemblySeatBreakdown;

const assemblyByDistrict = assemblySeatsJson.byDistrict as Record<string, AssemblySeatBreakdown>;

const emptyAssembly: AssemblySeatBreakdown = {
  total: 0,
  bjp: 0,
  shs: 0,
  ncp: 0,
  inc: 0,
  other: 0,
};

export function maharashtraAssemblySeatsForDistrict(name: string | null): AssemblySeatBreakdown {
  if (!name) return maharashtraStateAssemblyTotal;
  const key = resolveDistrictKey(name);
  return (
    assemblyByDistrict[key] ??
    assemblyByDistrict[key.replace("buldana", "buldhana")] ??
    emptyAssembly
  );
}

const assemblyRows = assemblyConstituenciesJson.constituencies as AssemblyConstituency[];

function assemblyLookupKey(name: string): string {
  let key = resolveDistrictKey(name).replace(/-/g, " ");
  if (key === "dharashiv") key = "osmanabad";
  return key;
}

export const maharashtraAssemblyConstituencies = assemblyRows;

export function maharashtraAssembliesForDistrict(name: string | null): AssemblyConstituency[] {
  if (!name) return assemblyRows;
  const key = assemblyLookupKey(name);
  return assemblyRows.filter((row) => row.districtKey === key);
}

export function maharashtraAssemblyByNumber(acNo: number | null): AssemblyConstituency | undefined {
  if (acNo == null) return undefined;
  return assemblyRows.find((row) => row.acNo === acNo);
}

export const maharashtraCensusYears = assemblyHistoryJson.census as CensusReligionYear[];
export const maharashtraAssemblyElections = assemblyHistoryJson.elections as AssemblyHistorySeats[];
export const maharashtraAssemblyHistorySource = assemblyHistoryJson.source;

const censusByYear = new Map(maharashtraCensusYears.map((row) => [row.year, row] as const));
const electionByYear = new Map(maharashtraAssemblyElections.map((row) => [row.year, row] as const));

export function maharashtraCensusForYear(year: number): CensusReligionYear | undefined {
  return censusByYear.get(year);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function censusHeadcounts(row: CensusReligionYear): number[] {
  if (row.year === 2011) return religion.map((r) => r.count);
  return religion.map((_, i) => (row.population * (row.religionPct[i] ?? 0)) / 100);
}

function roundCountsToPopulation(raw: number[], population: number): number[] {
  const counts = raw.map((n) => Math.max(0, Math.round(n)));
  const drift = population - counts.reduce((sum, n) => sum + n, 0);
  if (drift !== 0 && counts.length) {
    let maxI = 0;
    for (let i = 1; i < counts.length; i++) if (counts[i]! > counts[maxI]!) maxI = i;
    counts[maxI] = Math.max(0, counts[maxI]! + drift);
  }
  return counts;
}

function censusBracket(year: number): { left: CensusReligionYear; right: CensusReligionYear } {
  const series = maharashtraCensusYears;
  const first = series[0]!;
  const last = series[series.length - 1]!;
  const prev = series[series.length - 2]!;
  if (year <= first.year) return { left: first, right: series[1]! };
  if (year >= last.year) return { left: prev, right: last };
  for (let i = 0; i < series.length - 1; i++) {
    const left = series[i]!;
    const right = series[i + 1]!;
    if (year >= left.year && year <= right.year) return { left, right };
  }
  return { left: prev, right: last };
}

/**
 * Religion headcounts for a Vidhan Sabha year.
 * Census years use C-01; other years linear-interpolate (or extrapolate after 2011)
 * between adjacent censuses so 1962 ≠ 1967, 2014 ≠ 2019, etc.
 */
export function maharashtraReligionAtYear(year: number): ReligionYearSnapshot {
  const exact = censusByYear.get(year);
  if (exact) {
    const counts = roundCountsToPopulation(censusHeadcounts(exact), exact.population);
    return {
      year,
      population: exact.population,
      counts,
      interpolated: false,
      extrapolated: false,
      fromYear: year,
      toYear: year,
    };
  }
  const { left, right } = censusBracket(year);
  const t = (year - left.year) / (right.year - left.year);
  const leftCounts = censusHeadcounts(left);
  const rightCounts = censusHeadcounts(right);
  const leftPop = leftCounts.reduce((sum, n) => sum + n, 0);
  const rightPop = rightCounts.reduce((sum, n) => sum + n, 0);
  const population = Math.round(lerp(leftPop, rightPop, t));
  const counts = roundCountsToPopulation(
    leftCounts.map((n, i) => lerp(n, rightCounts[i] ?? 0, t)),
    population,
  );
  return {
    year,
    population,
    counts,
    interpolated: t < 1,
    extrapolated: t > 1,
    fromYear: left.year,
    toYear: right.year,
  };
}

export function maharashtraElectionForYear(year: number): AssemblyHistorySeats | undefined {
  return electionByYear.get(year);
}

const districtElectionHistory = assemblyHistoryByDistrictJson.byDistrict as Record<
  string,
  AssemblyHistorySeats[]
>;

function districtHistoryKey(name: string): string {
  const resolved = resolveDistrictKey(name);
  if (resolved === "dharashiv") return "osmanabad";
  return censusDistrictKeyAlias[resolved] ?? resolved;
}

export function maharashtraDistrictElectionForYear(
  name: string | null,
  year: number,
): AssemblyHistorySeats | undefined {
  if (!name) return maharashtraElectionForYear(year);
  const rows = districtElectionHistory[districtHistoryKey(name)];
  return rows?.find((row) => row.year === year);
}

export function maharashtraDistrictElectionSeries(name: string | null): AssemblyHistorySeats[] {
  if (!name) return maharashtraAssemblyElections;
  const rows = districtElectionHistory[districtHistoryKey(name)] ?? [];
  const byYear = new Map(rows.map((row) => [row.year, row] as const));
  return maharashtraAssemblyElections.map((stateRow) => {
    const hit = byYear.get(stateRow.year);
    if (hit) return hit;
    return {
      year: stateRow.year,
      total: 0,
      bjp: 0,
      shs: 0,
      ssut: 0,
      ncp: 0,
      ncpsp: 0,
      inc: 0,
      other: 0,
      censusYear: stateRow.censusYear,
    };
  });
}

export function maharashtraDistrictReligionAtYear(
  name: string | null,
  year: number,
): ReligionYearSnapshot | null {
  const base = maharashtraDistrictReligion2011(name);
  if (!base) return null;
  if (year === 2011) {
    return {
      year: 2011,
      population: base.total,
      counts: RELIGION_ORDER.map((id) => Number(base[id]) || 0),
      interpolated: false,
      extrapolated: false,
      fromYear: 2011,
      toYear: 2011,
    };
  }
  const atYear = maharashtraReligionAtYear(year);
  const at2011 = maharashtraReligionAtYear(2011);
  const raw = RELIGION_ORDER.map((id, i) => {
    const baseCount = Number(base[id]) || 0;
    const state2011 = at2011.counts[i] || 1;
    return baseCount * ((atYear.counts[i] ?? 0) / state2011);
  });
  const population = Math.round(raw.reduce((sum, n) => sum + n, 0));
  return {
    year,
    population,
    counts: roundCountsToPopulation(raw, population),
    interpolated: true,
    extrapolated: atYear.extrapolated,
    fromYear: atYear.fromYear,
    toYear: atYear.toYear,
  };
}

export function maharashtraLatestElectionYear(): number {
  return maharashtraAssemblyElections[maharashtraAssemblyElections.length - 1]?.year ?? 2024;
}

export const maharashtraScopeKey = stateJson.scopeKey as string;
export const maharashtraDisplayName = stateJson.displayName as string;