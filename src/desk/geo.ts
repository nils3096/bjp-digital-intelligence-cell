import { CITIES, REGIONS, STATE_NAME } from "./fixtures";
import type { DeskMessages } from "./i18n/types";

export function geoLabel(key: string, m: DeskMessages): string {
  if (key === STATE_NAME) return m.stateName;
  const ri = (REGIONS as readonly string[]).indexOf(key);
  if (ri >= 0) return m.regions[ri] ?? key;
  const ci = (CITIES as readonly string[]).indexOf(key);
  if (ci >= 0) return m.cities[ci] ?? key;
  if (key === "विदर्भ") return m.regions[5] ?? key;
  if (key === "नागपूर") return m.cities[5] ?? key;
  return key;
}