import { POLITICAL_PROFILE_CONFIG } from "./politicalProfileConfig";
import type { PersonAssignment } from "./directory";

function geoName(id: string | null | undefined): string {
  if (!id) return "—";
  return POLITICAL_PROFILE_CONFIG.geographies.find((g) => g.id === id)?.name ?? "—";
}

function byId<T extends { id: string; name: string }>(list: T[], id: string | null | undefined): string {
  if (!id) return "—";
  return list.find((x) => x.id === id)?.name ?? "—";
}

export function assignmentLabels(asn: PersonAssignment | undefined) {
  if (!asn) {
    return {
      party: "—",
      category: "—",
      level: "—",
      position: "—",
      wing: "—",
      state: "—",
      district: "—",
      assembly: "—",
    };
  }
  const { parties, positionCategories, leadershipLevels, wingsCells, positions } = POLITICAL_PROFILE_CONFIG;
  return {
    party: byId(parties, asn.partyId),
    category: byId(positionCategories, asn.categoryId),
    level: byId(leadershipLevels, asn.levelId),
    position: byId(positions, asn.positionId),
    wing: asn.wingId ? byId(wingsCells, asn.wingId) : "—",
    state: geoName(asn.stateGeoId),
    district: geoName(asn.districtGeoId),
    assembly: geoName(asn.assemblyGeoId),
  };
}