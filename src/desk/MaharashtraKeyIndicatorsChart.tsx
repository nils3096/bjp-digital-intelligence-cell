import { useId } from "react";
import { TypewriterSvgText, useBarFillProgress } from "./DeskAnimate";

type Indicator = {
  label: string;
  value: number;
  max: number;
  suffix: string;
  color: string;
};

type Props = {
  title: string;
  scopeKey: string;
  subtitle?: string;
  variant?: "panel" | "embedded";
  indicators: readonly Indicator[];
  formatValue: (n: number) => string;
};

const CHART_W = 360;
const CHART_H_PANEL = 380;
const CHART_H_EMBEDDED = 176;
const BAR_DEPTH_EMBEDDED = 6;
const BAR_DEPTH_PANEL = 8;

function shadeHex(hex: string, amount: number): string {
  const raw = hex.replace("#", "");
  if (raw.length !== 6) return hex;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  const mix = amount >= 0 ? 255 : 0;
  const p = Math.min(1, Math.abs(amount));
  const nr = Math.round(r + (mix - r) * p);
  const ng = Math.round(g + (mix - g) * p);
  const nb = Math.round(b + (mix - b) * p);
  return `rgb(${nr}, ${ng}, ${nb})`;
}
const PAD_L = 8;
const PAD_R = 8;
const PAD_T = 16;
const PAD_B = 48;
const PAD_B_EMBEDDED = 32;

function plotMetrics(chartH: number, padB: number) {
  return {
    plotW: CHART_W - PAD_L - PAD_R,
    plotH: chartH - PAD_T - padB,
    chartH,
    padB,
  };
}

function IndicatorBar({
  row,
  index,
  cx,
  barW,
  maxY,
  formatValue,
  frontGradId,
  scopeKey,
  chartH,
  padB,
  barDepth,
}: {
  row: Indicator;
  index: number;
  cx: number;
  barW: number;
  maxY: number;
  formatValue: (n: number) => string;
  frontGradId: string;
  scopeKey: string;
  chartH: number;
  padB: number;
  barDepth: number;
}) {
  const { plotH } = plotMetrics(chartH, padB);
  const delayMs = 120 + index * 90;
  const fill = useBarFillProgress(true, { durationMs: 720, delayMs, resetKey: `${scopeKey}-${row.label}` });
  const animVal = row.value * fill;
  const h = Math.max((plotH * animVal) / maxY, fill > 0 ? 2 : 0);
  const y = PAD_T + plotH - h;
  const baseY = PAD_T + plotH;
  const valueLabel = `${formatValue(row.value)}${row.suffix}`;
  const dx = barDepth;
  const dy = barDepth * 0.48;
  const xf = cx - barW / 2;
  const wf = Math.max(barW - dx, 4);
  const xr = xf + wf;
  const sideColor = shadeHex(row.color, -0.22);
  const topColor = shadeHex(row.color, 0.18);
  const rx = Math.min(5, wf * 0.14);

  return (
    <g className="desk-mh-key-bar-3d">
      <ellipse
        cx={cx + dx * 0.35}
        cy={baseY - 6}
        rx={wf * 0.42}
        ry={Math.max(2.5, barDepth * 0.38)}
        className="desk-mh-key-bar-shadow"
      />
      <polygon
        points={`${xr},${y + rx} ${xr + dx},${y - dy + rx} ${xr + dx},${baseY - dy} ${xr},${baseY}`}
        fill={sideColor}
      />
      <polygon
        points={`${xf + rx},${y} ${xr - rx},${y} ${xr + dx - rx},${y - dy} ${xf + dx + rx},${y - dy}`}
        fill={topColor}
      />
      <rect
        x={xf}
        y={y}
        width={wf}
        height={h}
        rx={rx}
        fill={`url(#${frontGradId})`}
      />
      <rect
        x={xf + 1.5}
        y={y + 1.5}
        width={Math.max(wf * 0.34, 3)}
        height={Math.max(h - 3, 0)}
        rx={Math.max(rx - 1, 2)}
        className="desk-mh-key-bar-gleam"
      />
      <TypewriterSvgText
        x={cx}
        y={Math.max(y - 6, PAD_T + 10)}
        textAnchor="middle"
        className="desk-mh-key-bars-value"
        text={valueLabel}
        delayMs={delayMs}
        charMs={20}
      />
      <text
        x={cx}
        y={chartH - 8}
        textAnchor="middle"
        className="desk-mh-key-bars-label"
      >
        {row.label}
      </text>
    </g>
  );
}

export function MaharashtraKeyIndicatorsChart({
  title,
  scopeKey,
  subtitle,
  variant = "panel",
  indicators,
  formatValue,
}: Props) {
  const uid = useId();
  const embedded = variant === "embedded";
  const chartH = embedded ? CHART_H_EMBEDDED : CHART_H_PANEL;
  const padB = embedded ? PAD_B_EMBEDDED : PAD_B;
  const { plotW, plotH } = plotMetrics(chartH, padB);
  const n = indicators.length;
  const slot = plotW / Math.max(n, 1);
  const barW = Math.min(embedded ? 44 : 52, slot * 0.58);
  const barDepth = embedded ? BAR_DEPTH_EMBEDDED : BAR_DEPTH_PANEL;
  const maxY = Math.max(...indicators.map((r) => r.max), 1);

  return (
    <section
      className={
        embedded
          ? "desk-mh-key-bars desk-mh-key-bars--embedded"
          : "desk-maha-demo-chart-panel desk-mh-key-bars"
      }
      aria-labelledby="desk-mh-key-bars-title"
    >
      <h3 id="desk-mh-key-bars-title" className="desk-maha-demo-chart-title">
        {title}
      </h3>
      {subtitle && !embedded ? <p className="desk-mh-chart-scope">{subtitle}</p> : null}
      <div className="desk-mh-key-bars-body">
        <svg
          className="desk-mh-key-bars-svg"
          viewBox={`0 0 ${CHART_W} ${chartH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={title}
          shapeRendering="geometricPrecision"
        >
          <defs>
            {indicators.map((row, i) => (
              <linearGradient
                key={row.label}
                id={`${uid}-bar-front-${i}`}
                x1="0"
                y1="0"
                x2="0.25"
                y2="1"
              >
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                <stop offset="18%" stopColor={shadeHex(row.color, 0.12)} stopOpacity="0.95" />
                <stop offset="55%" stopColor={row.color} stopOpacity="0.92" />
                <stop offset="100%" stopColor={row.color} stopOpacity="1" />
              </linearGradient>
            ))}
          </defs>
          {[0.25, 0.5, 0.75, 1].map((t) => {
            const y = PAD_T + plotH * (1 - t);
            return (
              <line
                key={t}
                x1={PAD_L}
                x2={CHART_W - PAD_R}
                y1={y}
                y2={y}
                className="desk-mh-key-bars-grid"
              />
            );
          })}
          {indicators.map((row, i) => {
            const cx = PAD_L + slot * i + slot / 2;
            return (
              <IndicatorBar
                key={`${scopeKey}-${row.label}`}
                row={row}
                index={i}
                cx={cx}
                barW={barW}
                maxY={maxY}
                formatValue={formatValue}
                frontGradId={`${uid}-bar-front-${i}`}
                scopeKey={scopeKey}
                chartH={chartH}
                padB={padB}
                barDepth={barDepth}
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
}