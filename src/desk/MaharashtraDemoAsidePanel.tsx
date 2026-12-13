import { MaharashtraKeyIndicatorsChart } from "./MaharashtraKeyIndicatorsChart";
import { MaharashtraReligionChart } from "./MaharashtraReligionChart";
import type { DonutSegment } from "./DeskDonutChart";

type Indicator = {
  label: string;
  value: number;
  max: number;
  suffix: string;
  color: string;
};

type Props = {
  scopeKey: string;
  scopeLabel: string;
  indicatorsTitle: string;
  religionTitle: string;
  indicators: readonly Indicator[];
  religionSegments: DonutSegment[];
  religionEmptyNote?: string;
  religionSource?: string;
  formatValue: (n: number) => string;
  formatCount: (n: number) => string;
  formatPct: (n: number) => string;
};

export function MaharashtraDemoAsidePanel({
  scopeKey,
  scopeLabel,
  indicatorsTitle,
  religionTitle,
  indicators,
  religionSegments,
  religionEmptyNote,
  religionSource,
  formatValue,
  formatCount,
  formatPct,
}: Props) {
  return (
    <div className="desk-mh-demo-stack-panel" data-scope={scopeKey}>
      <p className="desk-mh-stack-scope">{scopeLabel}</p>
      <MaharashtraKeyIndicatorsChart
        variant="embedded"
        title={indicatorsTitle}
        scopeKey={scopeKey}
        indicators={indicators}
        formatValue={formatValue}
      />
      <MaharashtraReligionChart
        variant="embedded"
        title={religionTitle}
        scopeKey={scopeKey}
        segments={religionSegments}
        emptyNote={religionEmptyNote}
        source={religionSource}
        formatCount={formatCount}
        formatPct={formatPct}
      />
    </div>
  );
}