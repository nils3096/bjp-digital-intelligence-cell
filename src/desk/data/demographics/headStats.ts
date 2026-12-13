import type { DeskLocale } from "../../i18n";
import {
  maharashtraGsdpNominalCrore,
  maharashtraPopulationCrore,
  maharashtraStateDemographics,
} from "./states/maharashtra";

export type DemographicsHeadStatRow = { label: string; value: string };

function formatDecimal(n: number, maxFrac = 2): string {
  const rounded = Math.round(n * 10 ** maxFrac) / 10 ** maxFrac;
  const s = rounded.toFixed(maxFrac);
  return s.replace(/\.?0+$/, "");
}

function formatPctValue(pct: number): string {
  return `${formatDecimal(pct, 2)}%`;
}

function formatPopulationCr(cr: number, locale: DeskLocale): string {
  const n = formatDecimal(cr, 2);
  if (locale === "hi") return `${n} करोड़`;
  if (locale === "mr") return `${n} कोटी`;
  return `${n} Cr`;
}

function formatGsdp(crore: number, locale: DeskLocale): string {
  const lakhCr = formatDecimal(crore / 100_000, 1);
  if (locale === "hi") return `₹${lakhCr} लाख करोड़`;
  if (locale === "mr") return `₹${lakhCr} लाख कोटी`;
  return `₹${lakhCr} L Cr`;
}

/** Header stat tiles for Maharashtra demographics — values from `state.json`, labels from i18n. */
export function maharashtraDemographicsHeadStats(
  labels: readonly string[],
  locale: DeskLocale,
  digit: (s: string) => string,
): DemographicsHeadStatRow[] {
  const demo = maharashtraStateDemographics;
  const values = [
    formatPopulationCr(maharashtraPopulationCrore, locale),
    formatPctValue(demo.urbanPct),
    formatPctValue(demo.ruralPct),
    formatPctValue(demo.literacyPct),
    formatPctValue(demo.unemploymentPct),
    formatGsdp(maharashtraGsdpNominalCrore, locale),
  ];
  return labels.map((label, i) => ({
    label,
    value: digit(values[i] ?? ""),
  }));
}