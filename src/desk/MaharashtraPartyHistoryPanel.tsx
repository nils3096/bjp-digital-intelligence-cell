import { useEffect, useMemo, useRef, useState } from "react";
import { MaharashtraAssemblyConstituencyPanel } from "./MaharashtraAssemblyConstituencyPanel";
import { MaharashtraReligionChart } from "./MaharashtraReligionChart";
import { MaharashtraSeatTrendChart } from "./MaharashtraSeatTrendChart";
import { DeskDonutChart, type DonutSegment } from "./DeskDonutChart";
import { DemographicsAiSummaryBody } from "./DemographicsAiSummaryBody";
import {
  demographicsAiErrorMessage,
  demographicsAiReady,
  demographicsScopeForArea,
  streamPartyHistoryAiBrief,
} from "./demographicsAi";
import { readPartyHistoryCache } from "./demographicsAiCache";
import { DESK_PAGE_DEMOGRAPHICS } from "./deskPages";
import { useDesk } from "./deskStore";
import {
  maharashtraAssemblyElections,
  maharashtraAssemblyPartyColors,
  maharashtraDistrictElectionForYear,
  maharashtraDistrictElectionSeries,
  maharashtraDistrictReligionAtYear,
  maharashtraElectionForYear,
  maharashtraLatestElectionYear,
  maharashtraReligionAtYear,
  maharashtraReligionCensus,
  type AssemblyHistorySeats,
} from "./data/demographics";

type HistoryCopy = {
  loadingLabel: string;
  unavailable: string;
  quotaError: string;
  networkError: string;
  refreshLabel: string;
  sectionEmptyLabel: string;
  backToDemographics: string;
  populationLabel: string;
  seatsLabel: string;
  religionPalgharNote: string;
  seatsTitle: string;
  religionTitle: string;
  trendTitleForYear: string;
  acUnavailable: string;
  districtSeatsMissing: string;
  sourceSeats: string;
  sourceCensus: string;
  sections: readonly string[];
  partyLabels: {
    bjp: string;
    shs: string;
    ssut: string;
    ncp: string;
    ncpsp: string;
    inc: string;
    other: string;
    seatsSuffix: string;
  };
  acCopy: {
    listTitle: string;
    listHint: string;
    clear: string;
    mlaLabel: string;
    votesLabel: string;
    marginLabel: string;
    reservedSc: string;
    reservedSt: string;
  };
};

type Props = {
  districtName: string | null;
  copy: HistoryCopy;
};

function seatsToSegments(row: AssemblyHistorySeats, labels: HistoryCopy["partyLabels"]): DonutSegment[] {
  const colors = maharashtraAssemblyPartyColors;
  const parts: DonutSegment[] = [
    { id: "bjp", label: labels.bjp, value: row.bjp, color: colors.bjp },
    { id: "shs", label: labels.shs, value: row.shs, color: colors.shs },
    { id: "ssut", label: labels.ssut, value: row.ssut, color: "#be123c" },
    { id: "ncp", label: labels.ncp, value: row.ncp, color: colors.ncp },
    { id: "ncpsp", label: labels.ncpsp, value: row.ncpsp, color: "#7c3aed" },
    { id: "inc", label: labels.inc, value: row.inc, color: colors.inc },
    { id: "other", label: labels.other, value: row.other, color: colors.other },
  ];
  return parts.filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
}

export function MaharashtraPartyHistoryPanel({ districtName, copy }: Props) {
  const { locale, session, openAuth, go, digit } = useDesk();
  const scope = demographicsScopeForArea(districtName);
  const ready = demographicsAiReady();
  const [year, setYear] = useState(maharashtraLatestElectionYear);
  const [acNo, setAcNo] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const runGen = useRef(0);
  const headingKey = copy.sections.join("\u001f");

  const election = maharashtraElectionForYear(year) ?? maharashtraAssemblyElections.at(-1)!;
  const districtMode = Boolean(districtName);
  const religionYear = districtMode
    ? maharashtraDistrictReligionAtYear(districtName, election.year)
    : maharashtraReligionAtYear(election.year);
  const showAcList = districtMode && election.year === 2024;

  const districtElection = districtMode
    ? maharashtraDistrictElectionForYear(districtName, election.year)
    : election;
  const seatElection = districtElection ?? (districtMode ? null : election);
  const population = religionYear?.population ?? (districtMode ? scope.population : 0);

  const religionSegments = useMemo((): DonutSegment[] => {
    if (!religionYear) return [];
    return maharashtraReligionCensus.map((r, i) => ({
      id: r.id,
      label: r.label,
      value: religionYear.counts[i] ?? 0,
      color: r.color,
    }));
  }, [religionYear]);

  const seatSegments = seatElection ? seatsToSegments(seatElection, copy.partyLabels) : [];
  const seatTotal = seatElection?.total ?? 0;
  const trendElections = maharashtraDistrictElectionSeries(districtName);
  const formatPct = (n: number) => digit(Number.isInteger(n) ? String(n) : n.toFixed(1));
  const formatCount = (n: number) => digit(n.toLocaleString("en-IN"));
  const popCrore = population / 10_000_000;

  useEffect(() => {
    setAcNo(null);
  }, [districtName, year]);

  useEffect(() => {
    if (!session) {
      setText("");
      setError(null);
      setLoading(false);
      return;
    }
    if (!ready) {
      setError(copy.unavailable.trim() ? copy.unavailable : null);
      setText("");
      setLoading(false);
      return;
    }
    const gen = ++runGen.current;
    const controller = new AbortController();
    const cached = tick > 0 ? null : readPartyHistoryCache(locale, districtName, year);
    setText(cached ?? "");
    setLoading(!cached);
    setError(null);

    let streamed = "";
    void streamPartyHistoryAiBrief(
      locale,
      districtName,
      year,
      copy.sections,
      (chunk) => {
        if (gen !== runGen.current) return;
        streamed += chunk;
        setText(streamed);
      },
      controller.signal,
      { skipCache: tick > 0 },
    ).then((result) => {
      if (gen !== runGen.current) return;
      setLoading(false);
      if (!result.ok) {
        const msg = demographicsAiErrorMessage(result.reason, {
          unavailable: copy.unavailable,
          quota: copy.quotaError,
          network: copy.networkError,
        });
        setError(msg.trim() ? msg : null);
      }
    });

    return () => controller.abort();
  }, [
    session,
    ready,
    locale,
    districtName,
    year,
    tick,
    copy.unavailable,
    copy.quotaError,
    copy.networkError,
    headingKey,
  ]);

  const religionScopeLabel = `${scope.scopeLabel} · ${election.year}`;

  return (
    <div className="desk-mh-history">
      <header className="desk-mh-history-head">
        <p className="desk-mh-brief-scope">{scope.scopeLabel}</p>
      </header>

      <div className="desk-mh-history-years" role="tablist" aria-label="Vidhan Sabha year">
        {maharashtraAssemblyElections.map((row) => (
          <button
            key={row.year}
            type="button"
            role="tab"
            aria-selected={row.year === year}
            className={`desk-mh-ac-chip desk-mh-year-chip desk-mh-history-year${row.year === year ? " is-on" : ""}`}
            onClick={() => setYear(row.year)}
          >
            <span className="desk-mh-year-chip-label">{digit(String(row.year))}</span>
          </button>
        ))}
      </div>

      <dl className="desk-maha-stat-grid desk-mh-history-stats">
        <div className="desk-mh-stat-tile desk-mh-stat-tile--population">
          <dt>{copy.populationLabel}</dt>
          <dd>
            {digit(popCrore.toFixed(2))}
            <span className="desk-mh-history-stat-unit"> Cr</span>
          </dd>
        </div>
        <div className="desk-mh-stat-tile desk-mh-stat-tile--gsdp">
          <dt>{copy.seatsLabel}</dt>
          <dd>{digit(String(seatTotal))}</dd>
        </div>
      </dl>

      <div className="desk-mh-charts-row desk-mh-history-charts">
        <section className="desk-mh-assembly desk-donut-panel" aria-labelledby="desk-mh-history-seats-title">
          <div className="desk-mh-donut-head">
            <h3 id="desk-mh-history-seats-title" className="desk-maha-demo-chart-title">
              {copy.seatsTitle}
            </h3>
            <p className="desk-mh-chart-scope">{digit(String(election.year))}</p>
          </div>
          {seatSegments.length === 0 ? (
            <p className="desk-mh-religion-empty">
              {copy.districtSeatsMissing.replace("{year}", String(election.year))}
            </p>
          ) : (
            <DeskDonutChart
              key={`seats-${scope.scopeKey}-${election.year}`}
              ariaLabel={copy.seatsTitle}
              size={252}
              innerRatio={0.34}
              explode={0}
              depth={22}
              mergeBelowPct={0}
              segments={seatSegments}
              formatLegend={(s) => (
                <>
                  <span className="desk-donut-legend-label">{s.label}</span>
                  <span className="desk-donut-legend-val">
                    {formatCount(s.value)} {copy.partyLabels.seatsSuffix} ·{" "}
                    {formatPct((100 * s.value) / (seatTotal || 1))}%
                  </span>
                </>
              )}
            />
          )}
        </section>
        <MaharashtraReligionChart
          key={`rel-${election.year}-${scope.scopeKey}`}
          title={copy.religionTitle}
          scopeKey={`${scope.scopeKey}-${election.year}`}
          scopeLabel={religionScopeLabel}
          segments={religionSegments}
          emptyNote={copy.religionPalgharNote}
          formatCount={formatCount}
          formatPct={formatPct}
        />
      </div>

      {districtMode && !showAcList ? (
        <p className="desk-mh-history-note">{copy.acUnavailable.replace("{year}", String(election.year))}</p>
      ) : null}
      {showAcList && districtName ? (
        <MaharashtraAssemblyConstituencyPanel
          key={districtName}
          districtName={districtName}
          selectedAcNo={acNo}
          onSelect={setAcNo}
          defaultOpen
          formatCount={formatCount}
          copy={copy.acCopy}
        />
      ) : null}

      <MaharashtraSeatTrendChart
        title={copy.trendTitleForYear.replace("{year}", digit(String(election.year)))}
        elections={trendElections}
        selectedYear={election.year}
        onSelectYear={setYear}
        partyLabels={{
          bjp: copy.partyLabels.bjp,
          shs: copy.partyLabels.shs,
          ncp: copy.partyLabels.ncp,
          inc: copy.partyLabels.inc,
        }}
        colors={maharashtraAssemblyPartyColors}
        formatYear={(y) => digit(String(y))}
      />

      <p className="desk-mh-history-source">
        {copy.sourceSeats} · {copy.sourceCensus}
      </p>

      <section className="desk-mh-brief desk-mh-brief--history" aria-labelledby="desk-mh-party-history-ai">
        <div className="desk-mh-brief-inner">
          <div className="desk-mh-brief-body">
            {!session && copy.unavailable.trim() ? (
              <p className="desk-mh-brief-muted">{copy.unavailable}</p>
            ) : null}
            {session && loading && !text ? (
              <p className="desk-mh-brief-loading" aria-live="polite">
                {copy.loadingLabel}
              </p>
            ) : null}
            {error ? <p className="desk-mh-brief-error">{error}</p> : null}
            {text ? (
              <DemographicsAiSummaryBody
                text={text}
                sectionHeadings={copy.sections}
                variant="history"
                sectionEmptyLabel={copy.sectionEmptyLabel}
                typewriter={!loading}
                animateKey={`${locale}-${districtName ?? "state"}-${year}-${tick}`}
              />
            ) : null}
          </div>
          <footer className="desk-mh-brief-toolbar desk-mh-brief-toolbar--history">
            <button
              type="button"
              className="desk-mh-brief-btn desk-mh-brief-btn--refresh"
              onClick={() => {
                if (!session) {
                  openAuth();
                  return;
                }
                setTick((t) => t + 1);
              }}
              disabled={loading}
            >
              {copy.refreshLabel}
            </button>
            <button
              type="button"
              className="desk-mh-brief-btn desk-mh-brief-btn--history"
              onClick={() => go(DESK_PAGE_DEMOGRAPHICS)}
            >
              {copy.backToDemographics}
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}
