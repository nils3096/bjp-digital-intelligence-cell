import { useId, useMemo, useState, type ReactNode } from "react";

export type DonutSegment = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type Props = {
  segments: DonutSegment[];
  size?: number;
  innerRatio?: number;
  explode?: number;
  depth?: number;
  /** Merge slices below this % into "Other" for a cleaner solid pie */
  mergeBelowPct?: number;
  ariaLabel: string;
  formatLegend?: (segment: DonutSegment & { pct: number }, index: number) => ReactNode;
};

const SQUASH = 0.56;
/** Vertical gap from the bottom of the 3D walls to the shadow ellipse center (px). */
const CHART_SHADOW_GAP = -6;
const CHART_SHADOW_PAD_BELOW = 8;

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function iso(cx: number, cy: number, r: number, deg: number, z: number) {
  const p = polar(cx, cy, r, deg);
  return { x: p.x, y: p.y * SQUASH + z };
}

function shade(hex: string, f: number) {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  const ch = (c: number) => Math.min(255, Math.round(c * f));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function tint(hex: string, amt: number) {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  const ch = (c: number) => Math.min(255, Math.round(c + (255 - c) * amt));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function mergeSmall(segments: DonutSegment[], minPct: number): DonutSegment[] {
  if (minPct <= 0) return segments;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const keep: DonutSegment[] = [];
  let otherVal = 0;
  for (const seg of segments) {
    if ((100 * seg.value) / total < minPct) otherVal += seg.value;
    else keep.push(seg);
  }
  if (otherVal > 0) {
    keep.push({
      id: "merged-other",
      label: "Other",
      value: otherVal,
      color: "#64748b",
    });
  }
  return keep.length ? keep : segments;
}

function wedge(
  ox: number,
  oy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
  z: number,
) {
  const sweep = end - start;
  const large = sweep > 180 ? 1 : 0;
  if (inner < 1) {
    if (sweep >= 359.9) {
      const a = iso(ox, oy, outer, 0, z);
      const b = iso(ox, oy, outer, 180, z);
      return `M ${a.x} ${a.y} A ${outer} ${outer * SQUASH} 0 1 1 ${b.x} ${b.y} A ${outer} ${outer * SQUASH} 0 1 1 ${a.x} ${a.y} Z`;
    }
    const c = iso(ox, oy, 0, start, z);
    const p1 = iso(ox, oy, outer, end, z);
    const p2 = iso(ox, oy, outer, start, z);
    return `M ${c.x} ${c.y} L ${p1.x} ${p1.y} A ${outer} ${outer * SQUASH} 0 ${large} 0 ${p2.x} ${p2.y} Z`;
  }
  const p1 = iso(ox, oy, outer, end, z);
  const p2 = iso(ox, oy, outer, start, z);
  const p3 = iso(ox, oy, inner, start, z);
  const p4 = iso(ox, oy, inner, end, z);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outer} ${outer * SQUASH} 0 ${large} 0 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${inner} ${inner * SQUASH} 0 ${large} 1 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

function arcWall(
  ox: number,
  oy: number,
  r: number,
  start: number,
  end: number,
  depth: number,
) {
  const sweep = end - start;
  if (sweep >= 359.9) return "";
  const large = sweep > 180 ? 1 : 0;
  const t1 = iso(ox, oy, r, start, 0);
  const t2 = iso(ox, oy, r, end, 0);
  const b1 = iso(ox, oy, r, start, depth);
  const b2 = iso(ox, oy, r, end, depth);
  return [
    `M ${t1.x} ${t1.y}`,
    `A ${r} ${r * SQUASH} 0 ${large} 1 ${t2.x} ${t2.y}`,
    `L ${b2.x} ${b2.y}`,
    `A ${r} ${r * SQUASH} 0 ${large} 0 ${b1.x} ${b1.y}`,
    "Z",
  ].join(" ");
}

function radialWall(
  ox: number,
  oy: number,
  inner: number,
  outer: number,
  angle: number,
  depth: number,
) {
  const tO = iso(ox, oy, outer, angle, 0);
  const tI = inner > 0.5 ? iso(ox, oy, inner, angle, 0) : iso(ox, oy, 0, angle, 0);
  const bO = iso(ox, oy, outer, angle, depth);
  const bI = inner > 0.5 ? iso(ox, oy, inner, angle, depth) : iso(ox, oy, 0, angle, depth);
  return `M ${tO.x} ${tO.y} L ${tI.x} ${tI.y} L ${bI.x} ${bI.y} L ${bO.x} ${bO.y} Z`;
}

function rimArc(ox: number, oy: number, r: number, start: number, end: number, z: number) {
  const sweep = end - start;
  if (sweep >= 359.9) return "";
  const large = sweep > 180 ? 1 : 0;
  const t1 = iso(ox, oy, r, start, z);
  const t2 = iso(ox, oy, r, end, z);
  return `M ${t1.x} ${t1.y} A ${r} ${r * SQUASH} 0 ${large} 1 ${t2.x} ${t2.y}`;
}

export function DeskDonutChart({
  segments,
  size = 240,
  innerRatio = 0,
  explode = 8,
  depth = 22,
  mergeBelowPct = 0,
  ariaLabel,
  formatLegend,
}: Props) {
  const uid = useId();
  const [active, setActive] = useState<string | null>(null);
  const chartSegments = useMemo(
    () => mergeSmall(segments, mergeBelowPct),
    [segments, mergeBelowPct],
  );

  const layout = useMemo(() => {
    const total = chartSegments.reduce((s, x) => s + x.value, 0) || 1;
    let cursor = 0;
    const cx = size / 2;
    const cy = size / 2 + 4;
    const outer = size * 0.36;
    const inner = outer * innerRatio;
    const shadowRy = outer * SQUASH * 0.22;

    const slices = chartSegments.map((seg) => {
      const sweep = (360 * seg.value) / total;
      const start = cursor;
      const end = cursor + sweep;
      cursor = end;
      const mid = (start + end) / 2;
      const push = polar(0, 0, explode, mid);
      const ox = cx + push.x;
      const oy = cy + push.y;
      const lift = Math.sin((mid * Math.PI) / 180);
      const wall = shade(seg.color, 0.52);
      const wallDeep = shade(seg.color, 0.42);
      return {
        ...seg,
        pct: (100 * seg.value) / total,
        start,
        end,
        mid,
        lift,
        ox,
        oy,
        top: wedge(ox, oy, outer, inner, start, end, 0),
        outerWall: arcWall(ox, oy, outer, start, end, depth),
        innerWall: inner > 0.5 ? arcWall(ox, oy, inner, start, end, depth) : "",
        wallStart: radialWall(ox, oy, inner, outer, start, depth),
        wallEnd: radialWall(ox, oy, inner, outer, end, depth),
        rim: rimArc(ox, oy, outer - 0.8, start, end, 0.4),
        wall,
        wallDeep,
      };
    });

    let chartBottom = 0;
    const trackY = (y: number) => {
      chartBottom = Math.max(chartBottom, y);
    };
    const trackIso = (ox: number, oy: number, r: number, deg: number, z: number) => {
      trackY(iso(ox, oy, r, deg, z).y);
    };
    for (const s of slices) {
      const rimAngles = [s.start, s.end, s.mid];
      for (const z of [0, depth] as const) {
        for (const deg of rimAngles) {
          trackIso(s.ox, s.oy, outer, deg, z);
          if (inner > 0.5) trackIso(s.ox, s.oy, inner, deg, z);
        }
      }
      trackIso(s.ox, s.oy, outer, 180, depth);
      trackIso(s.ox, s.oy, outer, 180, 0);
    }

    const shadowCy = chartBottom + CHART_SHADOW_GAP;
    const vbH = shadowCy + shadowRy + CHART_SHADOW_PAD_BELOW;

    return {
      slices,
      paint: [...slices].sort((a, b) => a.lift - b.lift),
      cx,
      cy,
      outer,
      vbH,
      shadowCy,
      shadowRy,
    };
  }, [chartSegments, size, innerRatio, explode, depth]);

  return (
    <div className="desk-donut desk-donut--sharp">
      <div className="desk-donut-canvas">
        <svg
          className="desk-donut-svg"
          width={size}
          height={layout.vbH}
          viewBox={`0 0 ${size} ${layout.vbH}`}
          shapeRendering="geometricPrecision"
          role="img"
          aria-label={ariaLabel}
        >
          <defs>
            {layout.slices.map((s) => (
              <linearGradient key={s.id} id={`${uid}-${s.id}`} x1="0" y1="0" x2="0.25" y2="1">
                <stop offset="0%" stopColor={tint(s.color, 0.16)} />
                <stop offset="100%" stopColor={shade(s.color, 0.88)} />
              </linearGradient>
            ))}
          </defs>
          <ellipse
            className="desk-donut-shadow"
            cx={layout.cx}
            cy={layout.shadowCy}
            rx={layout.outer * 1.05}
            ry={layout.shadowRy}
          />
          {layout.paint.map((s) => {
            const up = active === s.id ? -4 : 0;
            return (
              <g
                key={s.id}
                transform={`translate(0 ${up})`}
                className={active === s.id ? "desk-donut-slice-group is-active" : "desk-donut-slice-group"}
                onMouseEnter={() => setActive(s.id)}
                onMouseLeave={() => setActive(null)}
              >
                <g className="desk-donut-walls" fillOpacity={1}>
                  {s.wallStart && <path d={s.wallStart} fill={s.wallDeep} />}
                  {s.wallEnd && <path d={s.wallEnd} fill={s.wall} />}
                  {s.innerWall && <path d={s.innerWall} fill={s.wallDeep} />}
                  {s.outerWall && <path d={s.outerWall} fill={s.wall} />}
                </g>
                <path
                  d={s.top}
                  fill={`url(#${uid}-${s.id})`}
                  stroke="#fff"
                  strokeWidth={1.25}
                  strokeLinejoin="round"
                  fillOpacity={1}
                  tabIndex={0}
                  role="button"
                  aria-label={`${s.label} ${s.pct.toFixed(1)}%`}
                  onFocus={() => setActive(s.id)}
                  onBlur={() => setActive(null)}
                />
                <path
                  d={s.rim}
                  fill="none"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="desk-donut-legend">
        {layout.slices.map((s, i) => (
          <li
            key={s.id}
            className={active === s.id ? "is-active" : undefined}
            onMouseEnter={() => setActive(s.id)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="desk-donut-swatch" style={{ background: s.color }} />
            {formatLegend ? (
              formatLegend(s, i)
            ) : (
              <>
                <span className="desk-donut-legend-label">{s.label}</span>
                <span className="desk-donut-legend-val">{s.pct.toFixed(1)}%</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}