import { LANGS, SOURCE_KINDS } from "./fixtures";
import type { DeskBundle } from "./i18n";
import { num } from "./selectors";
import type { RecordRow } from "./types";
import { geoLabel } from "./geo";

function labelAt(keys: readonly string[], labels: readonly string[], value: string): string {
  const i = keys.indexOf(value);
  return i >= 0 ? (labels[i] ?? value) : value;
}

function mixRows(a: RecordRow[], key: "l" | "k", keys: readonly string[], labels: readonly string[], western: boolean): string {
  const counts = new Map<string, number>();
  for (const row of a) {
    const v = String(row[key]);
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([v, c]) => `${labelAt(keys, labels, v)} ${num(c, western)}`)
    .join(" · ");
}

export function buildCtxBlock(rows: RecordRow[], g: string, w: number, bundle: DeskBundle): string {
  const { useWesternDigits: western, contentLangs, sourceKinds, winLabels, view: v } = bundle;
  const geo = geoLabel(g, bundle);
  const span = w ? winLabels[1] : winLabels[0];
  const langLine = mixRows(rows, "l", LANGS, contentLangs, western);
  const srcLine = mixRows(rows, "k", SOURCE_KINDS, sourceKinds, western);
  return `${geo} · ${span} · ${num(rows.length, western)} ${v.records}\n${v.ctxLangLabel}: ${langLine}\n${v.ctxSrcLabel}: ${srcLine}\n${v.ctxMethodSuffix}`;
}