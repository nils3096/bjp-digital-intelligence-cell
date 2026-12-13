import { normaliseDistrictKey } from "./choropleth";
import {
  maharashtraDisplayName,
  maharashtraDistrictDemographics,
  maharashtraDistrictReligion2011,
  maharashtraPopulationCrore,
  maharashtraReligionCensus,
  maharashtraPopulationLakhForDistrict,
  maharashtraScopeKey,
  maharashtraStateDemographics,
} from "./states/maharashtra";
import type {
  DemographicsScope,
  DistrictDemographics,
  DistrictReligionCensus2011,
  ReligionCensusRow,
} from "./types";

export function demographicsScopeForDistrict(districtName: string | null): DemographicsScope {
  if (!districtName) {
    return {
      scopeKey: maharashtraScopeKey,
      scopeLabel: maharashtraDisplayName,
      population: maharashtraPopulationCrore * 10_000_000,
      demo: maharashtraStateDemographics,
    };
  }
  const lakh = maharashtraPopulationLakhForDistrict(districtName);
  return {
    scopeKey: normaliseDistrictKey(districtName),
    scopeLabel: districtName,
    population: lakh * 100_000,
    demo: maharashtraDistrictDemographics(districtName),
  };
}

export function indicatorsFromDemo(
  demo: DistrictDemographics,
  labels: { urban: string; rural: string; literacy: string; unemployment: string },
  colors: { urban: string; rural: string; literacy: string; unemployment: string },
) {
  return [
    { label: labels.urban, value: demo.urbanPct, max: 100, suffix: "%", color: colors.urban },
    { label: labels.rural, value: demo.ruralPct, max: 100, suffix: "%", color: colors.rural },
    { label: labels.literacy, value: demo.literacyPct, max: 100, suffix: "%", color: colors.literacy },
    {
      label: labels.unemployment,
      value: demo.unemploymentPct,
      max: 100,
      suffix: "%",
      color: colors.unemployment,
    },
  ] as const;
}

export function religionSegmentsFromCensusCounts(
  counts: DistrictReligionCensus2011,
  religionRows: ReligionCensusRow[] = maharashtraReligionCensus,
) {
  return religionRows.map((r) => ({
    id: r.id,
    label: r.label,
    value: Number(counts[r.id as keyof DistrictReligionCensus2011]) || 0,
    color: r.color,
  }));
}

export function religionSegmentsForScope(
  scope: DemographicsScope,
  religionRows: ReligionCensusRow[] = maharashtraReligionCensus,
) {
  if (scope.scopeKey === maharashtraScopeKey) {
    return religionRows.map((r) => ({
      id: r.id,
      label: r.label,
      value: r.count,
      color: r.color,
    }));
  }
  const census = maharashtraDistrictReligion2011(scope.scopeLabel);
  if (census) return religionSegmentsFromCensusCounts(census, religionRows);
  return [];
}