import type { Geography } from "./types";
import indiaStatesDistricts from "./india-states-districts.json";
import geographyExtensions from "./geography-extensions.json";
import mhAssembly from "../../data/states/maharashtra/assembly-constituencies.json";

export type IndiaStatesDistrictsConfig = {
  version: number;
  updated?: string;
  source?: string;
  states: Array<{
    id: string;
    name: string;
    districts: Array<{ id: string; name: string }>;
  }>;
};

type ExtensionsConfig = {
  geographies: Geography[];
};

const statesDistricts = indiaStatesDistricts as IndiaStatesDistrictsConfig;
const extensions = geographyExtensions as ExtensionsConfig;

/** Built once at module load from config JSON (states/districts + optional extensions). */
export function buildGeographies(): Geography[] {
  const rows: Geography[] = [];
  for (const state of statesDistricts.states) {
    rows.push({ id: state.id, name: state.name, type: "state", parentId: null });
    for (const district of state.districts) {
      rows.push({ id: district.id, name: district.name, type: "district", parentId: state.id });
    }
  }
  for (const geo of extensions.geographies) {
    if (geo.type === "assembly") continue;
    rows.push(geo);
  }
  for (const ac of mhAssembly.constituencies) {
    const reserved = ac.reserved ? ` (${ac.reserved})` : "";
    rows.push({
      id: `mh-ac-${String(ac.acNo).padStart(3, "0")}`,
      name: `${ac.name}${reserved}`,
      type: "assembly",
      parentId: ac.districtGeoId,
    });
  }
  return rows;
}

export const GEOGRAPHIES: Geography[] = buildGeographies();

export { statesDistricts as INDIA_STATES_DISTRICTS_CONFIG };