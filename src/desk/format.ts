const devaDigits = "०१२३४५६७८९";

export function num(x: number | string, western = false): string {
  if (western) return String(x);
  return String(x).replace(/\d/g, (d) => devaDigits[Number(d)]!);
}

export function fmt(x: number, western = false): string {
  return num(Number(x.toFixed(1)), western);
}

export function pct(n: number, d: number, western = false): string {
  return d ? `${fmt((100 * n) / d, western)}%` : "—";
}