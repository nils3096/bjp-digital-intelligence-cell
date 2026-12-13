import { TypewriterText } from "./DeskAnimate";
import { DeskDonutChart, type DonutSegment } from "./DeskDonutChart";
import type { AgeShares } from "./data/demographics";

type Props = {
  title: string;
  scopeKey: string;
  scopeLabel: string;
  youthLabel: string;
  middleLabel: string;
  seniorLabel: string;
  age: AgeShares;
  formatPct: (n: number) => string;
};

function segmentsFromAge(
  age: AgeShares,
  labels: { youth: string; middle: string; senior: string },
): DonutSegment[] {
  return [
    { id: "youth", label: labels.youth, value: age.youthPct, color: "#2563eb" },
    { id: "middle", label: labels.middle, value: age.middlePct, color: "#ea580c" },
    { id: "senior", label: labels.senior, value: age.seniorPct, color: "#7c3aed" },
  ].sort((a, b) => b.value - a.value);
}

export function MaharashtraAgeStructureChart({
  title,
  scopeKey,
  scopeLabel,
  youthLabel,
  middleLabel,
  seniorLabel,
  age,
  formatPct,
}: Props) {
  const segments = segmentsFromAge(age, {
    youth: youthLabel,
    middle: middleLabel,
    senior: seniorLabel,
  });

  return (
    <section
      className="desk-mh-age-chart desk-donut-panel"
      aria-labelledby="desk-mh-age-chart-title"
    >
      <div className="desk-mh-donut-head">
        <h3 id="desk-mh-age-chart-title" className="desk-maha-demo-chart-title">
          {title}
        </h3>
        <p className="desk-mh-chart-scope">{scopeLabel}</p>
      </div>
      <DeskDonutChart
        key={scopeKey}
        ariaLabel={title}
        size={252}
        innerRatio={0.34}
        explode={0}
        depth={22}
        mergeBelowPct={0}
        segments={segments}
        formatLegend={(s, i) => (
          <>
            <span className="desk-donut-legend-label">{s.label}</span>
            <span className="desk-donut-legend-val">
              <TypewriterText
                text={`${formatPct(s.pct)}%`}
                delayMs={180 + i * 55}
                charMs={22}
              />
            </span>
          </>
        )}
      />
    </section>
  );
}