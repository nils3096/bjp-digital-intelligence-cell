import type { AssemblyHistorySeats } from "./data/demographics";

type Series = {
  id: string;
  label: string;
  color: string;
  values: number[];
};

type Props = {
  title: string;
  elections: readonly AssemblyHistorySeats[];
  selectedYear: number;
  onSelectYear?: (year: number) => void;
  partyLabels: { bjp: string; shs: string; ncp: string; inc: string };
  colors: { bjp: string; shs: string; ncp: string; inc: string };
  formatYear?: (year: number) => string;
};

export function MaharashtraSeatTrendChart({
  title,
  elections,
  selectedYear,
  onSelectYear,
  partyLabels,
  colors,
  formatYear = (year) => String(year),
}: Props) {
  const years = elections.map((row) => row.year);
  const series: Series[] = [
    { id: "bjp", label: partyLabels.bjp, color: colors.bjp, values: elections.map((r) => r.bjp) },
    {
      id: "shs",
      label: partyLabels.shs,
      color: colors.shs,
      values: elections.map((r) => r.shs + r.ssut),
    },
    {
      id: "ncp",
      label: partyLabels.ncp,
      color: colors.ncp,
      values: elections.map((r) => r.ncp + r.ncpsp),
    },
    { id: "inc", label: partyLabels.inc, color: colors.inc, values: elections.map((r) => r.inc) },
  ];
  const rawMax = Math.max(1, ...series.flatMap((s) => s.values));
  const step = rawMax <= 30 ? 5 : 50;
  const scale = Math.max(step, Math.ceil(rawMax / step) * step);
  const selectedIndex = Math.max(0, years.indexOf(selectedYear));

  return (
    <section className="desk-mh-seat-trend" aria-labelledby="desk-mh-seat-trend-title">
      <h3 id="desk-mh-seat-trend-title" className="desk-maha-demo-chart-title">
        {title}
      </h3>

      <ul className="desk-mh-seat-trend-nowrow">
        {series.map((s) => (
          <li key={s.id} style={{ ["--mh-trend" as string]: s.color }}>
            <strong>{s.values[selectedIndex] ?? 0}</strong>
            <span>
              {s.label}
              <em>{selectedYear}</em>
            </span>
          </li>
        ))}
      </ul>

      <div
        className="desk-mh-seat-trend-board"
        style={{ ["--mh-trend-cols" as string]: years.length }}
      >
        {series.map((s) => (
          <div key={s.id} className="desk-mh-seat-trend-row" style={{ ["--mh-trend" as string]: s.color }}>
            <div className="desk-mh-seat-trend-name">{s.label}</div>
            <div
              className="desk-mh-seat-trend-bars"
              style={{ gridTemplateColumns: `repeat(${years.length}, minmax(54px, 1fr))` }}
              role="img"
              aria-label={`${s.label}: ${years.map((y, i) => `${y} ${s.values[i]}`).join(", ")}`}
            >
              {s.values.map((v, i) => {
                const on = years[i] === selectedYear;
                const pct = v > 0 ? Math.max((100 * v) / scale, 12) : 6;
                return (
                  <div
                    key={years[i]}
                    className={`desk-mh-seat-trend-col${on ? " is-on" : ""}${v === 0 ? " is-zero" : ""}`}
                    title={`${s.label} · ${years[i]} · ${v}`}
                    onClick={() => onSelectYear?.(years[i])}
                  >
                    {on ? (
                      <em className="desk-mh-seat-trend-val" aria-hidden={false}>
                        {v}
                      </em>
                    ) : (
                      <i aria-hidden />
                    )}
                    <span style={{ height: `${pct}%` }} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="desk-mh-seat-trend-row desk-mh-seat-trend-axisrow">
          <div className="desk-mh-seat-trend-name" aria-hidden />
          <div
            className="desk-mh-seat-trend-bars"
            style={{ gridTemplateColumns: `repeat(${years.length}, minmax(54px, 1fr))` }}
          >
            {years.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={y === selectedYear}
                className={`desk-mh-ac-chip desk-mh-year-chip desk-mh-seat-trend-year${y === selectedYear ? " is-on" : ""}`}
                onClick={() => onSelectYear?.(y)}
              >
                <span className="desk-mh-year-chip-label">{formatYear(y)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
