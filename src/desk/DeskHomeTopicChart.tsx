import { useMemo, useState } from "react";

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function donutSlice(cx: number, cy: number, rOuter: number, rInner: number, start: number, end: number) {
  const large = end - start > 180 ? 1 : 0;
  const o0 = polar(cx, cy, rOuter, start);
  const o1 = polar(cx, cy, rOuter, end);
  const i1 = polar(cx, cy, rInner, end);
  const i0 = polar(cx, cy, rInner, start);
  return `M ${o0.x.toFixed(2)} ${o0.y.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${o1.x.toFixed(2)} ${o1.y.toFixed(2)} L ${i1.x.toFixed(2)} ${i1.y.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${i0.x.toFixed(2)} ${i0.y.toFixed(2)} Z`;
}

const CHART_CX = 160;
const CHART_CY = 160;
/** In-slice % only when the arc is wide enough; thin slices use the legend list. */
const MIN_SWEEP_FOR_SLICE_PCT = 18;

export type HomeTopicChartProps = {
  labels: string[];
  values: number[];
  colors: string[];
  suffix: string;
  format: (n: number) => string;
  pct: (n: number, d: number) => string;
  hint: string;
  centerLabel: string;
  onSelect: (index: number) => void;
  /** Extra segment on the stats line (e.g. stories in our favour). */
  legendExtra?: string[];
  /** Master taxonomy subtopics under each label. */
  legendSubline?: string[];
};

export function DeskHomeTopicChart({
  labels,
  values,
  colors,
  suffix,
  format,
  pct,
  hint,
  centerLabel,
  onSelect,
  legendExtra,
  legendSubline,
}: HomeTopicChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const total = useMemo(() => values.reduce((s, v) => s + v, 0), [values]);
  const lead = useMemo(() => {
    let best = 0;
    values.forEach((v, i) => {
      if (v > (values[best] ?? 0)) best = i;
    });
    return best;
  }, [values]);

  const slices = useMemo(() => {
    if (!total) return [];
    let angle = 0;
    return values.map((v, i) => {
      const sweep = (360 * v) / total;
      const start = angle;
      const end = angle + sweep;
      angle = end;
      return { i, start, end, v };
    });
  }, [values, total]);

  const pick = (index: number) => {
    if (!values[index]) return;
    onSelect(index);
  };

  return (
    <div className="desk-topic-chart">
      {hint ? <p className="desk-muted desk-topic-chart-hint">{hint}</p> : null}
      <div className="desk-topic-chart-body">
        <div className="desk-topic-chart-frame">
          <svg viewBox="0 0 320 320" className="desk-topic-chart-svg" role="img" aria-label={centerLabel}>
            <defs>
              <filter id="desk-topic-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle cx={160} cy={160} r={118} className="desk-topic-chart-ring-bg" />
            {slices.map(({ i, start, end, v }) => {
              if (!v) return null;
              const mid = (start + end) / 2;
              const sweep = end - start;
              const labelPos = polar(CHART_CX, CHART_CY, 100, mid);
              const isOn = active === i;
              const isLead = i === lead;
              return (
                <g key={labels[i]}>
                  <path
                    d={donutSlice(CHART_CX, CHART_CY, 112, 72, start + 0.4, end - 0.4)}
                    fill={colors[i]}
                    className={`desk-topic-slice${isOn ? " is-on" : ""}`}
                    filter={isOn ? "url(#desk-topic-glow)" : undefined}
                    tabIndex={0}
                    role="button"
                    aria-label={`${labels[i]}: ${format(v)} ${suffix}`}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => pick(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        pick(i);
                      }
                    }}
                  />
                  {!isLead && sweep >= MIN_SWEEP_FOR_SLICE_PCT ? (
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      className="desk-topic-slice-pct"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      pointerEvents="none"
                    >
                      {pct(v, total)}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <circle cx={160} cy={160} r={64} className="desk-topic-chart-core" />
            <text x={160} y={148} className="desk-topic-core-pct" textAnchor="middle">
              {total ? pct(values[lead]!, total) : "—"}
            </text>
            <text x={160} y={172} className="desk-topic-core-label" textAnchor="middle">
              {labels[lead] ?? centerLabel}
            </text>
          </svg>
        </div>
        <ul className="desk-topic-legend">
          {labels.map((label, i) => {
            const v = values[i]!;
            const disabled = !v;
            return (
              <li key={`${label}-${i}`}>
                <button
                  type="button"
                  className={`desk-topic-legend-btn${active === i ? " is-on" : ""}`}
                  disabled={disabled}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onClick={() => pick(i)}
                >
                  <span className="desk-topic-legend-dot" style={{ background: colors[i] }} />
                  <span className="desk-topic-legend-text">
                    <strong>{label}</strong>
                    <small>
                      {format(v)} {suffix} · {total ? pct(v, total) : "—"}
                      {legendExtra?.[i] ? ` · ${legendExtra[i]}` : null}
                    </small>
                    {legendSubline?.[i] ? (
                      <small className="desk-topic-legend-sub">{legendSubline[i]}</small>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}