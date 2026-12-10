import type { Observation } from "./evidence";

/** INT-01 — pilot international gate: BJP, MH leader post, or pilot topic only. */
export function admitInternational(row: Observation, pilotTopicIds: string[]): boolean {
  if (!row.intlTag) return true;
  const topicOk = pilotTopicIds.includes(String(row.t));
  const mhGeo = row.reg !== "—" && row.city !== "—";
  return topicOk || mhGeo;
}

export function filterAdmitted(rows: Observation[], pilotTopicIds: string[]): Observation[] {
  return rows.filter((r) => r.admitted !== false && admitInternational(r, pilotTopicIds));
}