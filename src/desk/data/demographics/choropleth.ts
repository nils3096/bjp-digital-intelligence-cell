export function normaliseDistrictKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function colorForPopulationLakh(lakh: number, max: number): string {
  const t = Math.max(0, Math.min(1, lakh / Math.max(max, 1)));
  const hue = 28 - t * 16;
  const light = 72 - t * 28;
  return `hsl(${hue} 85% ${light}%)`;
}

export function extrudeFillForPopulation(lakh: number, max: number): string {
  const t = Math.max(0, Math.min(1, lakh / Math.max(max, 1)));
  const hue = 28 - t * 16;
  const light = Math.max(18, 44 - t * 28);
  return `hsl(${hue} 80% ${light}%)`;
}

export function extrudeFillDeepForPopulation(lakh: number, max: number): string {
  const t = Math.max(0, Math.min(1, lakh / Math.max(max, 1)));
  const hue = 24 - t * 14;
  const light = Math.max(12, 32 - t * 22);
  return `hsl(${hue} 72% ${light}%)`;
}

/** Pinned district: dark orange highlight */
export const districtSelectedColors = {
  surface: "#e85720",
  extrude: "#c2410c",
  extrudeDeep: "#9a3412",
  stroke: "#7c2d12",
} as const;