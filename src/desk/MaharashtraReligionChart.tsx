import { TypewriterText } from "./DeskAnimate";
import { DeskDonutChart, type DonutSegment } from "./DeskDonutChart";

type Props = {
  title: string;
  scopeKey: string;
  scopeLabel?: string;
  variant?: "panel" | "embedded";
  segments: DonutSegment[];
  emptyNote?: string;
  source?: string;
  formatCount: (n: number) => string;
  formatPct: (n: number) => string;
};

export function MaharashtraReligionChart({
  title,
  scopeKey,
  scopeLabel,
  variant = "panel",
  segments,
  emptyNote,
  source,
  formatCount,
  formatPct,
}: Props) {
  const embedded = variant === "embedded";
  return (
    <section
      className={
        embedded
          ? "desk-mh-religion desk-mh-religion--embedded"
          : "desk-mh-religion desk-donut-panel"
      }
      aria-labelledby="desk-mh-religion-title"
    >
      <h3 id="desk-mh-religion-title" className="desk-maha-demo-chart-title">
        {title}
      </h3>
      {scopeLabel && !embedded ? <p className="desk-mh-chart-scope">{scopeLabel}</p> : null}
      {segments.length === 0 ? (
        <p className="desk-mh-religion-empty">{emptyNote}</p>
      ) : (
        <DeskDonutChart
          key={scopeKey}
          ariaLabel={title}
          size={embedded ? 196 : 252}
          innerRatio={0.36}
          explode={0}
          depth={22}
          mergeBelowPct={0}
          segments={segments}
          formatLegend={(s, i) => (
            <>
              <span className="desk-donut-legend-label">{s.label}</span>
              <span className="desk-donut-legend-val">
                <TypewriterText
                  text={`${formatCount(s.value)} · ${formatPct(s.pct)}%`}
                  delayMs={180 + i * 55}
                  charMs={22}
                />
              </span>
            </>
          )}
        />
      )}
      {source ? <p className="desk-mh-religion-source">{source}</p> : null}
    </section>
  );
}