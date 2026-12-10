import type { Observation } from "./evidence";
import { dedupeCount } from "./evidence";
import { THIN_EVIDENCE_THRESHOLD } from "./maharashtra";

export type WatchFiring = {
  class: "burning" | "focus" | "opposition" | "threat" | "election";
  label: string;
  crossedAt?: string;
  detail: string;
};

export function evaluateWatches(
  current: Observation[],
  prior: Observation[],
  mccOn: boolean,
): WatchFiring[] {
  const out: WatchFiring[] = [];
  const n = dedupeCount(current);
  const priorN = dedupeCount(prior);

  if (n > THIN_EVIDENCE_THRESHOLD) {
    out.push({
      class: "burning",
      label: "Heavy coverage",
      crossedAt: "06:10 IST",
      detail: `${n} items in this window`,
    });
  }

  if (priorN > 0) {
    const share = n / Math.max(priorN + n, 1);
    const priorShare = priorN / Math.max(priorN + n, 1);
    if (Math.abs(share - priorShare) > 0.12) {
      out.push({
        class: "focus",
        label: "Shift in mix",
        detail: `This window ${(share * 100).toFixed(0)}% · previous ${(priorShare * 100).toFixed(0)}%`,
      });
    }
  }

  const opp = current.filter((r) => r.party === 1 && r.k !== "सार्वजनिक पोस्ट");
  if (opp.length >= 3) {
    out.push({
      class: "opposition",
      label: "Opposition in coverage",
      detail: `${opp.length} items naming the opposition`,
    });
  }

  if (mccOn) {
    out.push({
      class: "election",
      label: "Model code on",
      detail: "Campaign drafts stay off the government desk",
    });
  }

  return out;
}