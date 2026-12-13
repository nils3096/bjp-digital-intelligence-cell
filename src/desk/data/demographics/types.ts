export type AgeShares = {
  youthPct: number;
  middlePct: number;
  seniorPct: number;
};

export type DistrictDemographics = {
  urbanPct: number;
  ruralPct: number;
  literacyPct: number;
  unemploymentPct: number;
  age: AgeShares;
  religionSharePct: number[];
};

export type ReligionCensusRow = {
  id: string;
  label: string;
  count: number;
  color: string;
};

export type DistrictReligionCensus2011 = {
  total: number;
  hindu: number;
  muslim: number;
  buddhist: number;
  jain: number;
  christian: number;
  sikh: number;
  other: number;
  censusName: string;
};

export type DemographicsScope = {
  scopeKey: string;
  scopeLabel: string;
  population: number;
  demo: DistrictDemographics;
};

export type AssemblySeatBreakdown = {
  total: number;
  bjp: number;
  shs: number;
  ncp: number;
  inc: number;
  other: number;
};

export type AssemblyPartyColors = Record<
  keyof Omit<AssemblySeatBreakdown, "total">,
  string
>;

export type AssemblyPartyId = "bjp" | "shs" | "ssut" | "ncp" | "ncpsp" | "inc" | "other";

export type AssemblyHistorySeats = {
  year: number;
  total: number;
  bjp: number;
  shs: number;
  ssut: number;
  ncp: number;
  ncpsp: number;
  inc: number;
  other: number;
  censusYear: number;
};

export type CensusReligionYear = {
  year: number;
  population: number;
  religionPct: number[];
};

/** Statewide religion for any calendar year, interpolated between C-01 censuses. */
export type ReligionYearSnapshot = {
  year: number;
  population: number;
  counts: number[];
  interpolated: boolean;
  extrapolated: boolean;
  fromYear: number;
  toYear: number;
};

export type AssemblyConstituency = {
  acNo: number;
  name: string;
  reserved: "SC" | "ST" | null;
  districtKey: string;
  districtName: string;
  districtGeoId: string;
  winnerName: string;
  winnerParty: string;
  winnerPartyId: AssemblyPartyId;
  winnerVotes: number;
  runnerName: string | null;
  runnerParty: string | null;
  runnerVotes: number | null;
  margin: number | null;
};