import { useId, useMemo } from "react";

export type TrendsShareChartProps = {
  labels: string[];
  colors: readonly string[];
  lastCounts: number[];
  thisCounts: number[];
  lastTotal: number;
  thisTotal: number;
  lastWeekLabel: string;
  thisWeekLabel: string;
  changeLabel: string;
  storiesLabel: string;
  digit: (n: number) => string;
  pct: (n: number, d: number) => string;
  delta: (lastCount: number, thisCount: number, lastTotal: number, thisTotal: number) => string;
};

export function DeskTrendsShareChart({
  labels,
  colors,
  lastCounts,
  thisCounts,
  lastTotal,
  thisTotal,
  lastWeekLabel,
  thisWeekLabel,
  changeLabel,
  storiesLabel,
  digit,
  pct,
  delta,
}: TrendsShareChartProps) {
  const uid = useId().replace(/:/g, "");
  const chartW = 640;
  const barX = 148;
  const barW = 378;
  const rowH = 66;
  const padTop = 28;
  const padBottom = 52;
  const height = padTop + labels.length * rowH + padBottom;

  const rows = useMemo(
    () =>
      labels.map((label, i) => {
        const lx = lastCounts[i] ?? 0;
        const ty = thisCounts[i] ?? 0;
        const lastShare = lastTotal ? (100 * lx) / lastTotal : 0;
        const thisShare = thisTotal ? (100 * ty) / thisTotal : 0;
        return {
          label,
          color: colors[i] ?? "#547aaa",
          lx,
          ty,
          lastShare,
          thisShare,
          delta: delta(lx, ty, lastTotal, thisTotal),
        };
      }),
    [labels, colors, lastCounts, thisCounts, lastTotal, thisTotal, delta],
  );

  const summary = rows
    .map((r) => `${r.label}: ${lastWeekLabel} ${pct(r.lx, lastTotal)}, ${thisWeekLabel} ${pct(r.ty, thisTotal)}`)
    .join("; ");

  return (
    <div className="desk-trends-share-chart">
      <div className="desk-chart-frame desk-trends-share-frame">
        <svg
          viewBox={`0 0 ${chartW} ${height}`}
          className="desk-chart desk-trends-share-svg"
          role="img"
          aria-label={summary}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id={`desk-share-glow-${uid}`} x="-8%" y="-8%" width="116%" height="116%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width={chartW} height={height} fill="#061428" rx="10" />
          {[0, 25, 50, 75, 100].map((tick) => {
            const x = barX + (barW * tick) / 100;
            return (
              <g key={tick}>
                <line x1={x} y1={padTop - 6} x2={x} y2={height - padBottom + 4} stroke="rgba(148, 180, 220, 0.14)" />
                <text x={x} y={height - 22} className="desk-chartLabel" textAnchor="middle">
                  {tick}%
                </text>
              </g>
            );
          })}
          {rows.map((row, i) => {
            const y0 = padTop + i * rowH;
            const lastW = (barW * row.lastShare) / 100;
            const thisW = (barW * row.thisShare) / 100;
            const lastY = y0 + 36;
            const thisY = y0 + 52;
            const deltaUp = row.delta.startsWith("+") && row.delta !== "+0" && !row.delta.startsWith("+0.0");
            const deltaDown = row.delta.startsWith("-");
            return (
              <g key={`${row.label}-${i}`}>
                <text x={12} y={y0 + 18} className="desk-trends-share-topic" textAnchor="start">
                  {row.label}
                </text>
                <text x={12} y={y0 + 34} className="desk-trends-share-meta" textAnchor="start">
                  {digit(row.lx)} → {digit(row.ty)} {storiesLabel}
                </text>
                <rect x={barX} y={lastY} width={barW} height={12} rx={6} fill="rgba(255, 255, 255, 0.08)" />
                <rect x={barX} y={lastY} width={Math.max(lastW, row.lx ? 4 : 0)} height={12} rx={6} fill={row.color} opacity={0.42} />
                <rect x={barX} y={thisY} width={barW} height={12} rx={6} fill="rgba(255, 255, 255, 0.08)" />
                <rect
                  x={barX}
                  y={thisY}
                  width={Math.max(thisW, row.ty ? 4 : 0)}
                  height={12}
                  rx={6}
                  fill={row.color}
                  filter={`url(#desk-share-glow-${uid})`}
                />
                {lastW > 52 ? (
                  <text x={barX + lastW - 8} y={lastY + 10} className="desk-trends-share-bar-pct desk-trends-share-bar-pct--dim" textAnchor="end">
                    {pct(row.lx, lastTotal)}
                  </text>
                ) : (
                  <text x={barX + lastW + 6} y={lastY + 10} className="desk-trends-share-bar-pct desk-trends-share-bar-pct--dim" textAnchor="start">
                    {pct(row.lx, lastTotal)}
                  </text>
                )}
                {thisW > 52 ? (
                  <text x={barX + thisW - 8} y={thisY + 10} className="desk-trends-share-bar-pct" textAnchor="end">
                    {pct(row.ty, thisTotal)}
                  </text>
                ) : (
                  <text x={barX + thisW + 6} y={thisY + 10} className="desk-trends-share-bar-pct" textAnchor="start">
                    {pct(row.ty, thisTotal)}
                  </text>
                )}
                <text
                  x={chartW - 14}
                  y={y0 + 48}
                  className={`desk-trends-share-delta${deltaUp ? " is-up" : ""}${deltaDown ? " is-down" : ""}`}
                  textAnchor="end"
                >
                  {row.delta}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="desk-trends-share-legend">
        <span className="desk-trends-share-legend-item">
          <i className="desk-trends-share-swatch desk-trends-share-swatch--last" aria-hidden />
          {lastWeekLabel}
        </span>
        <span className="desk-trends-share-legend-item">
          <i className="desk-trends-share-swatch desk-trends-share-swatch--this" aria-hidden />
          {thisWeekLabel}
        </span>
        <span className="desk-trends-share-legend-item desk-trends-share-legend-change">{changeLabel}</span>
        <div className="desk-key desk-trends-share-key">
          {labels.map((label, i) => (
            <span key={`${label}-${i}`}>
              <i className="desk-dot" style={{ background: colors[i] }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}