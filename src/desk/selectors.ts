import { CITIES, REGIONS, STATE_NAME } from "./fixtures";
import { filterObservations, dedupeCount, thinEvidence, type Observation } from "./pilot/evidence";
import { profileForRole } from "./pilot/grants";
import { PILOT_STATE } from "./pilot/maharashtra";
import { fmt, num, pct } from "./format";
import type { RecordRow } from "./types";

export function scopeForRole(role: number): string {
  return profileForRole(role).geography;
}

export function canWrite(role: number): boolean {
  const p = profileForRole(role);
  return !p.observerReadOnly && !p.briefOnly;
}

export function filterRows(
  records: RecordRow[],
  g: string,
  topicIndex: number,
  w: number,
): RecordRow[] {
  return filterObservations(records as Observation[], g === STATE_NAME ? PILOT_STATE : g, topicIndex, w);
}

export function countRows<T extends RecordRow>(a: T[], key: keyof T, v: unknown): number {
  return a.filter((x) => x[key] === v).length;
}

export function dedupedCount(rows: RecordRow[]): number {
  return dedupeCount(rows as Observation[]);
}

export function isThinEvidence(rows: RecordRow[]): boolean {
  return thinEvidence(rows as Observation[]);
}

export function scopeOptions(scope: string): string[] {
  const state = STATE_NAME;
  if (scope === state || scope === PILOT_STATE) {
    return [state, ...REGIONS, ...CITIES];
  }
  if (scope === "विदर्भ") return ["विदर्भ", "नागपूर"];
  const cityGrant = profileForRole(5).cityGrant;
  if (scope === cityGrant && cityGrant) return [cityGrant];
  return [scope];
}

export function shareDelta(y: number, yTotal: number, x: number, xTotal: number, western = false): string {
  const delta = 100 * (y / yTotal - x / xTotal);
  return (delta > 0 ? "+" : "") + fmt(delta, western);
}

export function wingPinnedTopic(role: number): number | null {
  const p = profileForRole(role);
  if (p.wingIndex === 0) return 2;
  if (p.wingIndex === 2) return 0;
  return null;
}

export { pct, num, fmt };