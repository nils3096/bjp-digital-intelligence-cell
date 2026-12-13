import { TypewriterText } from "./DeskAnimate";
import { DeskDonutChart, type DonutSegment } from "./DeskDonutChart";
import {
  maharashtraAssemblyPartyColors as ASSEMBLY_PARTY_COLORS,
  maharashtraAssemblySeatsForDistrict as assemblySeatsForDistrict,
  type AssemblySeatBreakdown,
} from "./data/demographics";

type Props = {
  title: string;
  sourceNote: string;
  scopeKey: string;
  scopeLabel: string;
  districtName: string | null;
  partyLabels: {
    bjp: string;
    shs: string;
    ncp: string;
    inc: string;
    other: string;
    seatsSuffix: string;
  };
  formatCount: (n: number) => string;
  formatPct: (n: number) => string;
};

function segmentsFromBreakdown(
  row: AssemblySeatBreakdown,
  partyLabels: Props["partyLabels"],
): DonutSegment[] {
  const parts: DonutSegment[] = [
    { id: "bjp", label: partyLabels.bjp, value: row.bjp, color: ASSEMBLY_PARTY_COLORS.bjp },
    { id: "shs", label: partyLabels.shs, value: row.shs, color: ASSEMBLY_PARTY_COLORS.shs },
    { id: "ncp", label: partyLabels.ncp, value: row.ncp, color: ASSEMBLY_PARTY_COLORS.ncp },
    { id: "inc", label: partyLabels.inc, value: row.inc, color: ASSEMBLY_PARTY_COLORS.inc },
    { id: "other", label: partyLabels.other, value: row.other, color: ASSEMBLY_PARTY_COLORS.other },
  ];
  return parts.filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
}

export function MaharashtraAssemblySeatsChart({
  title,
  sourceNote,
  scopeKey,
  scopeLabel,
  districtName,
  partyLabels,
  formatCount,
  formatPct,
}: Props) {
  const breakdown = assemblySeatsForDistrict(districtName);
  const segments = segmentsFromBreakdown(breakdown, partyLabels);
  const total = breakdown.total || 1;

  return (
    <section
      className="desk-mh-assembly desk-donut-panel"
      aria-labelledby="desk-mh-assembly-title"
    >
      <div className="desk-mh-donut-head">
        <h3 id="desk-mh-assembly-title" className="desk-maha-demo-chart-title">
          {title}
        </h3>
        <p className="desk-mh-chart-scope">{scopeLabel}</p>
        {districtName == null ? (
          <p className="desk-mh-assembly-source">{sourceNote}</p>
        ) : null}
      </div>
      <DeskDonutChart
        key={scopeKey}
        ariaLabel={title}
        size={252}
        innerRatio={0.34}
        explode={0}
        depth={22}
        mergeBelowPct={0}
        segments={segments.length ? segments : [{ id: "none", label: "—", value: 1, color: "#cbd5e1" }]}
        formatLegend={(s, i) => (
          <>
            <span className="desk-donut-legend-label">{s.label}</span>
            <span className="desk-donut-legend-val">
              <TypewriterText
                text={`${formatCount(s.value)} ${partyLabels.seatsSuffix} · ${formatPct((100 * s.value) / total)}%`}
                delayMs={180 + i * 55}
                charMs={20}
              />
            </span>
          </>
        )}
      />
    </section>
  );
}