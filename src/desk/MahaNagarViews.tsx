import { useEffect, useMemo, useRef, useState } from "react";
import { TypewriterText } from "./DeskAnimate";
import { Box, Note } from "./components";
import { useDesk } from "./deskStore";
import { deskAsset } from "./siteUrl";
import {
  MANIFESTO_AREAS,
  MANIFESTO_ON_TRACK_PCT,
  MANIFESTO_OVERALL_PCT,
  manifestoBullets,
  manifestoLine,
  type ManifestoAreaId,
} from "./data/maharashtraManifesto";
import {
  demographicsScopeForDistrict,
  indicatorsFromDemo,
  maharashtraAssemblyByNumber,
  maharashtraDemographicsHeadStats,
  religionSegmentsForScope,
} from "./data/demographics";
import { MaharashtraDistrictMap } from "./MaharashtraDistrictMap";
import { MaharashtraAgeStructureChart } from "./MaharashtraAgeStructureChart";
import { MaharashtraDemoAsidePanel } from "./MaharashtraDemoAsidePanel";
import { MaharashtraAssemblySeatsChart } from "./MaharashtraAssemblySeatsChart";
import { MaharashtraAssemblyConstituencyPanel } from "./MaharashtraAssemblyConstituencyPanel";
import { MaharashtraDemographicsAiPanel } from "./MaharashtraDemographicsAiPanel";
import { TopVoicesAiPanel } from "./TopVoicesAiPanel";
import type { PartyVoice } from "./data/parties/types";
import { fetchLivePartyVoices } from "./topVoicesLive";
import { MaharashtraPartyHistoryPanel } from "./MaharashtraPartyHistoryPanel";
import { BjpMaharashtraJourneyPanel } from "./BjpMaharashtraJourneyPanel";
import type { DeskLocale } from "./i18n";
import {
  PARTY_LEADERS,
  VOICE_PAGE_SIZE,
  voiceLine,
  voiceWindowRange,
  voicesAsOf,
  voicesInWindow,
  type VoiceWindow,
} from "./data/partyVoices";

const DEMO_HEAD_STAT_KEYS = [
  "population",
  "urban",
  "rural",
  "literacy",
  "unemployment",
  "gsdp",
] as const;

const VOICE_HEAD_STAT_KEYS = ["population", "urban", "rural", "literacy"] as const;

function formatVoiceYmd(ymd: string, locale: DeskLocale): string {
  const loc = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
  return new Date(`${ymd}T12:00:00`).toLocaleDateString(loc, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ManifestoGovView() {
  const { bundle, digit, locale } = useDesk();
  const v = bundle.view.mahaNagar;
  const [openId, setOpenId] = useState<ManifestoAreaId | null>(null);
  const detailRef = useRef<HTMLElement>(null);
  const open = MANIFESTO_AREAS.find((area) => area.id === openId) ?? null;
  const openIndex = open ? MANIFESTO_AREAS.indexOf(open) : -1;
  const openLabel = openIndex >= 0 ? v.manifestoAreas[openIndex] : "";
  const overallOnTrack = MANIFESTO_OVERALL_PCT >= MANIFESTO_ON_TRACK_PCT;
  const scopeLabel = demographicsScopeForDistrict(null).scopeLabel;

  useEffect(() => {
    if (!openId) return;
    detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  const toggleArea = (id: ManifestoAreaId) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <Box className="desk-mh-demo-box desk-mh-manifesto-box">
      <header className="desk-mh-demo-head">
        <h2 className="desk-view-title desk-mh-demo-head-title">{bundle.view.workspaceTiles.manifesto}</h2>
        <dl className="desk-maha-stat-grid desk-mh-demo-head-stats">
          <div className="desk-mh-stat-tile desk-mh-stat-tile--literacy">
            <dt>{v.manifestoProgressOverall}</dt>
            <dd>
              <TypewriterText text={`${digit(MANIFESTO_OVERALL_PCT)}%`} delayMs={120} charMs={28} />
            </dd>
          </div>
          {MANIFESTO_AREAS.map((area, i) => (
            <div key={area.id} className={`desk-mh-stat-tile desk-mh-stat-tile--${area.tone}`}>
              <dt>{v.manifestoAreas[i]}</dt>
              <dd>
                <TypewriterText
                  text={`${digit(area.pct)}%`}
                  delayMs={180 + i * 70}
                  charMs={28}
                />
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="desk-mh-charts-row">
        <section className="desk-mh-assembly desk-donut-panel" aria-labelledby="desk-mh-manifesto-donut-title">
          <div className="desk-mh-donut-head">
            <h3 id="desk-mh-manifesto-donut-title" className="desk-maha-demo-chart-title">
              {v.manifestoProgressLabel}
            </h3>
            <p className="desk-mh-chart-scope">{scopeLabel}</p>
            <p className={`desk-mh-manifesto-status ${overallOnTrack ? "is-on" : "is-risk"}`}>
              {overallOnTrack ? v.manifestoOnTrack : v.manifestoAtRisk}
            </p>
          </div>
          <ul className="desk-mh-manifesto-bullets">
            {MANIFESTO_AREAS.map((area, i) => {
              const label = v.manifestoAreas[i] ?? area.id;
              const onTrack = area.pct >= MANIFESTO_ON_TRACK_PCT;
              const selected = openId === area.id;
              return (
                <li key={area.id}>
                  <button
                    type="button"
                    className={`desk-mh-manifesto-bullet${selected ? " is-open" : ""}`}
                    aria-expanded={selected}
                    aria-controls="desk-mh-manifesto-detail"
                    onClick={() => toggleArea(area.id)}
                  >
                    <span className="desk-mh-manifesto-bullet-top">
                      <strong>{label}</strong>
                      <span className="desk-mh-manifesto-bullet-pct">{digit(area.pct)}%</span>
                      <span className={`desk-mh-manifesto-status ${onTrack ? "is-on" : "is-risk"}`}>
                        {onTrack ? v.manifestoOnTrack : v.manifestoAtRisk}
                      </span>
                    </span>
                    <span className="desk-mh-manifesto-bullet-note">{manifestoLine(area.progressNote, locale)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="desk-mh-age-chart desk-donut-panel" aria-labelledby="desk-mh-manifesto-areas-title">
          <div className="desk-mh-donut-head">
            <h3 id="desk-mh-manifesto-areas-title" className="desk-maha-demo-chart-title">
              {v.manifestoAreasTitle}
            </h3>
            <p className="desk-mh-chart-scope">{v.manifestoHint}</p>
          </div>
          <ul className="desk-mh-manifesto-areas">
            {MANIFESTO_AREAS.map((area, i) => {
              const label = v.manifestoAreas[i] ?? area.id;
              const selected = openId === area.id;
              return (
                <li key={area.id}>
                  <button
                    type="button"
                    className={`desk-mh-manifesto-area${selected ? " is-open" : ""}`}
                    aria-expanded={selected}
                    aria-controls="desk-mh-manifesto-detail"
                    onClick={() => toggleArea(area.id)}
                  >
                    <img src={deskAsset(area.photo)} alt="" />
                    <span className="desk-mh-manifesto-area-meta">
                      <span className="desk-mh-manifesto-area-name">{label}</span>
                      <span className="desk-mh-manifesto-area-pct">{digit(area.pct)}%</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {open && openLabel ? (
        <section
          ref={detailRef}
          id="desk-mh-manifesto-detail"
          className="desk-mh-ac-panel is-open desk-mh-manifesto-detail"
          aria-labelledby="desk-mh-manifesto-detail-title"
        >
          <div className="desk-mh-ac-result">
            <p className="desk-mh-ac-result-kicker">
              {open.pct >= MANIFESTO_ON_TRACK_PCT ? v.manifestoOnTrack : v.manifestoAtRisk}
            </p>
            <h3 id="desk-mh-manifesto-detail-title" className="desk-mh-ac-result-title">
              {openLabel}
            </h3>
            <dl className="desk-mh-ac-result-grid">
              <div>
                <dt>{v.manifestoCurrentProgress}</dt>
                <dd>{digit(open.pct)}%</dd>
              </div>
            </dl>
            <button type="button" className="desk-mh-manifesto-detail-close" onClick={() => setOpenId(null)}>
              {v.manifestoCloseDetail}
            </button>
          </div>
          <ManifestoDetailBullets items={manifestoBullets(open.progressNote, locale)} />
          <div className="desk-mh-manifesto-detail-grid">
            <div>
              <h4>{v.manifestoPromises}</h4>
              <ManifestoDetailBullets
                items={open.promises.map((line) => manifestoLine(line, locale))}
              />
            </div>
            <div>
              <h4>{v.manifestoDelivered}</h4>
              <ManifestoDetailBullets items={manifestoBullets(open.delivered, locale)} />
            </div>
            <div>
              <h4>{v.manifestoGaps}</h4>
              <ManifestoDetailBullets items={manifestoBullets(open.gaps, locale)} />
            </div>
            <div>
              <h4>{v.manifestoBenefit}</h4>
              <ManifestoDetailBullets items={manifestoBullets(open.benefit, locale)} />
            </div>
            <div className="desk-mh-manifesto-detail-cell--risk">
              <h4>{v.manifestoRisk}</h4>
              <ManifestoDetailBullets items={manifestoBullets(open.risk, locale)} />
            </div>
            <div>
              <h4>{v.manifestoPlan}</h4>
              <ManifestoDetailBullets items={manifestoBullets(open.plan, locale)} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="desk-mh-brief" aria-labelledby="desk-mh-manifesto-ai-title">
        <h3 className="desk-mh-brief-title" id="desk-mh-manifesto-ai-title">
          {v.manifestoAiTitle}
        </h3>
        <div className="desk-mh-brief-notebook">
          <div className="desk-mh-brief-notebook-sheet">
            <img
              className="desk-mh-brief-notebook-bg"
              src={deskAsset("mh-summary-notebook.png")}
              alt=""
              decoding="async"
              aria-hidden
            />
            <div className="desk-mh-brief-notebook-copy desk-mh-brief-content">
              <p className="desk-mh-brief-scope desk-mh-notebook-scope">{scopeLabel}</p>
              <ul className="desk-mh-manifesto-copy-list">
                {v.manifestoAiBody.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="desk-mh-seat-trend" aria-labelledby="desk-mh-manifesto-closeplan-title">
        <h3 id="desk-mh-manifesto-closeplan-title" className="desk-maha-demo-chart-title">
          {v.manifestoClosePlanTitle}
        </h3>
        <ul className="desk-mh-manifesto-copy-list desk-mh-manifesto-copy-list--plan">
          {v.manifestoClosePlan.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </Box>
  );
}

function ManifestoDetailBullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="desk-mh-manifesto-detail-bullets">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const VOICE_WINDOWS: readonly VoiceWindow[] = ["today", "week", "lastWeek"];

export function TopVoicesView() {
  const { bundle, locale, digit, openNews, pg, session } = useDesk();
  const v = bundle.view.mahaNagar;
  const [windowId, setWindowId] = useState<VoiceWindow>("today");
  const [page, setPage] = useState(0);
  const [allVoices, setAllVoices] = useState<PartyVoice[]>([]);
  const [voicesLoading, setVoicesLoading] = useState(true);
  const [voicesError, setVoicesError] = useState<string | null>(null);
  const [voicesTick, setVoicesTick] = useState(0);
  const voicesGen = useRef(0);
  const asOf = voicesAsOf();

  useEffect(() => {
    if (!session) {
      setAllVoices([]);
      setVoicesLoading(false);
      setVoicesError(v.topVoicesAiUnavailable);
      return;
    }
    const gen = ++voicesGen.current;
    setVoicesLoading(true);
    setVoicesError(null);
    void fetchLivePartyVoices(locale, { skipCache: voicesTick > 0, asOf }).then((result) => {
      if (gen !== voicesGen.current) return;
      setVoicesLoading(false);
      if (!result.ok) {
        setAllVoices([]);
        setVoicesError(v.topVoicesFetchError);
        return;
      }
      setAllVoices([...result.voices]);
    });
  }, [locale, session, voicesTick, asOf, v.topVoicesAiUnavailable, v.topVoicesFetchError]);

  const windowLabels: Record<VoiceWindow, string> = {
    today: v.topVoicesFilterToday,
    week: v.topVoicesFilterWeek,
    lastWeek: v.topVoicesFilterLastWeek,
  };

  const filtered = useMemo(() => voicesInWindow(allVoices, windowId, asOf), [allVoices, windowId, asOf]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / VOICE_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const shown = filtered.slice(safePage * VOICE_PAGE_SIZE, safePage * VOICE_PAGE_SIZE + VOICE_PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [windowId]);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const setWindow = (next: VoiceWindow) => {
    setWindowId(next);
    setPage(0);
  };

  const pageLabel = v.topVoicesPage
    .replace("{page}", digit(safePage + 1))
    .replace("{pages}", digit(pageCount));

  const { from, to } = voiceWindowRange(windowId);
  const scopeDates =
    from === to
      ? formatVoiceYmd(from, locale)
      : `${formatVoiceYmd(from, locale)} – ${formatVoiceYmd(to, locale)}`;
  const scopeLabel = `${windowLabels[windowId]} · ${scopeDates}`;

  const voiceHeadStats = useMemo(
    () => [
      { label: v.topVoicesStatStatements, value: digit(String(filtered.length)) },
      { label: v.topVoicesStatLeaders, value: digit(String(PARTY_LEADERS.length)) },
      { label: v.topVoicesStatShowing, value: digit(String(shown.length)) },
      { label: v.topVoicesStatPage, value: `${digit(safePage + 1)} / ${digit(pageCount)}` },
    ],
    [v, filtered.length, shown.length, safePage, pageCount, digit],
  );

  return (
    <Box className="desk-mh-demo-box desk-mh-voices-box">
      <header className="desk-mh-demo-head">
        <h2 className="desk-view-title desk-mh-demo-head-title">{bundle.view.workspaceTiles.topVoices}</h2>
        <dl className="desk-maha-stat-grid desk-mh-demo-head-stats desk-mh-voices-head-stats">
          {voiceHeadStats.map((row, i) => (
            <div
              key={row.label}
              className={`desk-mh-stat-tile desk-mh-stat-tile--${VOICE_HEAD_STAT_KEYS[i] ?? "population"}`}
            >
              <dt>{row.label}</dt>
              <dd>
                <TypewriterText text={row.value} delayMs={120 + i * 85} charMs={28} />
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="desk-mh-charts-row desk-mh-charts-row--single">
        <section className="desk-mh-voices-panel desk-donut-panel" aria-labelledby="desk-mh-voices-panel-title">
          <div className="desk-mh-donut-head desk-mh-voices-panel-head">
            <div className="desk-mh-voices-panel-head-copy">
              <h3 id="desk-mh-voices-panel-title" className="desk-maha-demo-chart-title">
                {v.topVoicesLede}
              </h3>
              <p className="desk-mh-chart-scope">{scopeLabel}</p>
            </div>
            <div className="desk-mh-voices-panel-tools">
              <div className="desk-tone-pills desk-mh-voices-pills" role="group" aria-label={v.topVoicesFilterLabel}>
                {VOICE_WINDOWS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={id === windowId ? "is-on" : undefined}
                    aria-pressed={id === windowId}
                    onClick={() => setWindow(id)}
                  >
                    {windowLabels[id]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="desk-mh-voices-refresh"
                disabled={voicesLoading || !session}
                onClick={() => setVoicesTick((t) => t + 1)}
              >
                {v.topVoicesRefresh}
              </button>
            </div>
          </div>

          {voicesLoading ? (
            <Note>{v.topVoicesLoading}</Note>
          ) : voicesError ? (
            <Note>{voicesError}</Note>
          ) : shown.length === 0 ? (
            <Note>{v.topVoicesEmpty}</Note>
          ) : (
            <ul className="desk-mh-voices-grid">
              {shown.map((voice) => {
                const name = voiceLine(voice.name, locale);
                const quote = voiceLine(voice.quote, locale);
                const wikiLabel = `${v.topVoicesOpenWiki}: ${name}`;
                const articleLabel = `${v.topVoicesOpenArticle}: ${quote}`;
                return (
                  <li key={voice.id}>
                    <article className="desk-mh-voice-card">
                      <a
                        className="desk-mh-voice-person"
                        href={voice.wikiHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={wikiLabel}
                        title={wikiLabel}
                      >
                        <span className="desk-mh-voice-photo">
                          <img
                            src={deskAsset(voice.photo)}
                            alt=""
                            decoding="async"
                            style={voice.photoPos ? { objectPosition: voice.photoPos } : undefined}
                          />
                        </span>
                        <span className="desk-mh-voice-name">{name}</span>
                      </a>
                      <p className="desk-mh-voice-role">{voiceLine(voice.role, locale)}</p>
                      <button
                        type="button"
                        className="desk-mh-voice-quote"
                        aria-label={articleLabel}
                        title={articleLabel}
                        onClick={() =>
                          openNews({
                            title: voiceLine(voice.articleTitle, locale),
                            img: deskAsset(voice.photo),
                            body: `${quote}\n\n${voiceLine(voice.brief, locale)}`,
                            date: `${voice.sourceName} · ${voiceLine(voice.date, locale)}`,
                            href: voice.articleHref,
                            page: pg,
                            place: voice.sourceName,
                          })
                        }
                      >
                        {quote}
                      </button>
                      <p className="desk-mh-voice-date">{voiceLine(voice.date, locale)}</p>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          {filtered.length > VOICE_PAGE_SIZE ? (
            <nav className="desk-mh-voices-pager" aria-label={pageLabel}>
              <button
                type="button"
                className="desk-mh-voices-page-btn"
                disabled={safePage <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                {v.topVoicesPrev}
              </button>
              <p className="desk-mh-voices-page-label">{pageLabel}</p>
              <button
                type="button"
                className="desk-mh-voices-page-btn"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              >
                {v.topVoicesNext}
              </button>
            </nav>
          ) : null}
        </section>
      </div>

      {shown.length > 0 && !voicesLoading ? (
        <TopVoicesAiPanel
          scopeLabel={scopeLabel}
          scopeKey={`${windowId}-${asOf}-${safePage}`}
          voices={shown}
          title={v.topVoicesAiTitle}
          loadingLabel={v.topVoicesAiLoading}
          unavailable={v.topVoicesAiUnavailable}
          quotaError={v.topVoicesAiQuotaError}
          networkError={v.topVoicesAiNetworkError}
          refreshLabel={v.topVoicesRefresh}
        />
      ) : null}
    </Box>
  );
}

export function DemographicsView() {
  const { bundle, digit, locale } = useDesk();
  const v = bundle.view.mahaNagar;
  const [districtName, setDistrictName] = useState<string | null>(null);
  const [acNo, setAcNo] = useState<number | null>(null);
  const assembly = acNo != null ? maharashtraAssemblyByNumber(acNo) : undefined;
  const scope = useMemo(() => demographicsScopeForDistrict(districtName), [districtName]);
  const scopeLabel = assembly
    ? `${districtName} · ${assembly.name}`
    : scope.scopeLabel;
  const setDistrictFromMap = (name: string | null) => {
    setDistrictName(name);
    setAcNo(null);
  };
  const formatPct = (n: number) => digit(Number.isInteger(n) ? String(n) : n.toFixed(1));
  const formatReligionCount = (n: number) => digit(Math.round(n).toLocaleString("en-IN"));
  const scopeIndicators = useMemo(() => {
    const ind = v.demographicsIndicators;
    return indicatorsFromDemo(scope.demo, {
      urban: ind[0]!.label,
      rural: ind[1]!.label,
      literacy: ind[2]!.label,
      unemployment: ind[3]!.label,
    }, {
      urban: ind[0]!.color,
      rural: ind[1]!.color,
      literacy: ind[2]!.color,
      unemployment: ind[3]!.color,
    });
  }, [scope.demo, v.demographicsIndicators]);
  const religionSegments = useMemo(() => religionSegmentsForScope(scope), [scope]);
  const aiSectionHeadings = useMemo(() => {
    const s = v.demographicsAiSections;
    return [s.overview, s.peopleAge, s.faithDiversity, s.politicalLandscape, s.strategicPriorities];
  }, [v.demographicsAiSections]);
  const headStats = useMemo(
    () => maharashtraDemographicsHeadStats(v.demographicsStatLabels, locale, digit),
    [v.demographicsStatLabels, locale, digit],
  );

  return (
    <Box className="desk-mh-demo-box">
      <header className="desk-mh-demo-head">
        <h2 className="desk-view-title desk-mh-demo-head-title">
          {bundle.view.workspaceTiles.demographics}
        </h2>
        <dl className="desk-maha-stat-grid desk-mh-demo-head-stats">
          {headStats.map((row, i) => (
            <div
              key={row.label}
              className={`desk-mh-stat-tile desk-mh-stat-tile--${DEMO_HEAD_STAT_KEYS[i] ?? "population"}`}
            >
              <dt>{row.label}</dt>
              <dd>
                <TypewriterText text={row.value} delayMs={120 + i * 85} charMs={28} />
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="desk-mh-demo-layout">
        <MaharashtraDistrictMap
          caption={v.demographicsMapCaption}
          lakhSuffix={v.demographicsLakhSuffix}
          croreSuffix={v.demographicsCroreSuffix}
          hoverLabel={v.demographicsMapHoverHint}
          districtHint={v.demographicsMapDistrictHint}
          districtSelectedLabel={v.demographicsMapDistrictSelected}
          onDistrictChange={setDistrictFromMap}
        />
        <aside className="desk-mh-demo-aside">
          <MaharashtraDemoAsidePanel
            key={scope.scopeKey}
            scopeKey={scope.scopeKey}
            scopeLabel={scopeLabel}
            indicatorsTitle={v.demographicsChartTitle}
            religionTitle={v.demographicsReligionTitle}
            indicators={scopeIndicators}
            religionSegments={religionSegments}
            religionEmptyNote={v.religionCensusPalgharNote}
            religionSource={v.demographicsReligionSource}
            formatValue={formatPct}
            formatCount={formatReligionCount}
            formatPct={formatPct}
          />
        </aside>
      </div>

      {districtName ? (
        <MaharashtraAssemblyConstituencyPanel
          key={districtName}
          districtName={districtName}
          selectedAcNo={acNo}
          onSelect={setAcNo}
          formatCount={(n) => digit(n.toLocaleString("en-IN"))}
          copy={{
            listTitle: v.demographicsAssemblyListTitle,
            listHint: v.demographicsAssemblyListHint,
            clear: v.demographicsAssemblyClear,
            mlaLabel: v.demographicsAssemblyMla,
            votesLabel: v.demographicsAssemblyVotes,
            marginLabel: v.demographicsAssemblyMargin,
            reservedSc: v.demographicsAssemblyReservedSc,
            reservedSt: v.demographicsAssemblyReservedSt,
          }}
        />
      ) : null}

      <div className="desk-mh-charts-row">
        <MaharashtraAssemblySeatsChart
          key={`asm-${scope.scopeKey}`}
          title={v.demographicsAssemblySeatsTitle}
          sourceNote={v.demographicsAssemblySource}
          scopeKey={scope.scopeKey}
          scopeLabel={scopeLabel}
          districtName={districtName}
          partyLabels={{
            bjp: v.demographicsAssemblyPartyBjp,
            shs: v.demographicsAssemblyPartyShs,
            ncp: v.demographicsAssemblyPartyNcp,
            inc: v.demographicsAssemblyPartyInc,
            other: v.demographicsAssemblyPartyOther,
            seatsSuffix: v.demographicsAssemblySeatsSuffix,
          }}
          formatCount={(n) => digit(String(n))}
          formatPct={formatPct}
        />
        <MaharashtraAgeStructureChart
          key={scope.scopeKey}
          title={v.demographicsAgeTitle}
          scopeKey={scope.scopeKey}
          scopeLabel={scopeLabel}
          youthLabel={v.demographicsAgeYouth}
          middleLabel={v.demographicsAgeMiddle}
          seniorLabel={v.demographicsAgeSenior}
          age={scope.demo.age}
          formatPct={formatPct}
        />
      </div>

      <MaharashtraDemographicsAiPanel
        key={`ai-${scope.scopeKey}`}
        districtName={districtName}
        assemblyAcNo={acNo}
        scopeLabel={scopeLabel}
        title={v.demographicsAiTitle}
        loadingLabel={v.demographicsAiLoading}
        unavailable={v.demographicsAiUnavailable}
        quotaError={v.demographicsAiQuotaError}
        networkError={v.demographicsAiNetworkError}
        refreshLabel={v.demographicsAiRefresh}
        partyHistoryLink={v.demographicsAiPartyHistoryLink}
        partyHistoryLinkState={v.demographicsAiPartyHistoryLinkState}
        sectionHeadings={aiSectionHeadings}
      />
    </Box>
  );
}

export function TopicsStandView() {
  const { bundle } = useDesk();
  const v = bundle.view.mahaNagar;
  return (
    <Box>
      <h2 className="desk-view-title">{bundle.view.workspaceTiles.topics}</h2>
      <ul className="desk-maha-topic-list">
        {v.topicsStand.map((row) => (
          <li key={row.topic}>
            <strong>{row.topic}</strong>
            <span>{row.stand}</span>
          </li>
        ))}
      </ul>
      <Note>{v.placeholderNote}</Note>
    </Box>
  );
}

export function PartyHistoryView() {
  const { bundle, partyHistoryDistrict } = useDesk();
  const v = bundle.view.mahaNagar;
  const s = v.partyHistoryAiSections;
  const [journeyOpen, setJourneyOpen] = useState(false);
  return (
    <Box className="desk-mh-history-box">
      <div className="desk-mh-history-titlebar">
        <h2 className="desk-view-title">{bundle.view.workspaceTiles.history}</h2>
        <button
          type="button"
          className="desk-mh-journey-open"
          onClick={() => {
            setJourneyOpen(true);
            window.scrollTo({ top: 0, left: 0, behavior: "auto" });
          }}
          aria-pressed={journeyOpen}
        >
          {v.partyHistoryJourneyCta}
        </button>
      </div>
      {journeyOpen ? (
        <BjpMaharashtraJourneyPanel onClose={() => setJourneyOpen(false)} />
      ) : (
      <MaharashtraPartyHistoryPanel
        key={partyHistoryDistrict ?? "state"}
        districtName={partyHistoryDistrict}
        copy={{
          loadingLabel: v.partyHistoryAiLoading,
          unavailable: v.partyHistoryAiUnavailable,
          quotaError: v.partyHistoryAiQuotaError,
          networkError: v.partyHistoryAiNetworkError,
          refreshLabel: v.partyHistoryAiRefresh,
          sectionEmptyLabel: v.partyHistorySectionEmpty,
          backToDemographics: v.partyHistoryBackToDemographics,
          populationLabel: v.partyHistoryPopulation,
          seatsLabel: v.partyHistorySeats,
          religionPalgharNote: v.religionCensusPalgharNote,
          seatsTitle: v.partyHistorySeatsTitle,
          religionTitle: v.partyHistoryReligionTitle,
          trendTitleForYear: v.partyHistoryTrendTitleForYear,
          acUnavailable: v.partyHistoryAcUnavailable,
          districtSeatsMissing: v.partyHistoryDistrictSeatsMissing,
          sourceSeats: v.partyHistorySourceSeats,
          sourceCensus: v.partyHistorySourceCensus,
          sections: [s.history, s.current, s.future],
          partyLabels: {
            bjp: v.demographicsAssemblyPartyBjp,
            shs: v.demographicsAssemblyPartyShs,
            ssut: v.partyHistoryPartySsut,
            ncp: v.demographicsAssemblyPartyNcp,
            ncpsp: v.partyHistoryPartyNcpsp,
            inc: v.demographicsAssemblyPartyInc,
            other: v.demographicsAssemblyPartyOther,
            seatsSuffix: v.demographicsAssemblySeatsSuffix,
          },
          acCopy: {
            listTitle: v.demographicsAssemblyListTitle,
            listHint: v.demographicsAssemblyListHint,
            clear: v.demographicsAssemblyClear,
            mlaLabel: v.demographicsAssemblyMla,
            votesLabel: v.demographicsAssemblyVotes,
            marginLabel: v.demographicsAssemblyMargin,
            reservedSc: v.demographicsAssemblyReservedSc,
            reservedSt: v.demographicsAssemblyReservedSt,
          },
        }}
      />
      )}
    </Box>
  );
}

export function OppositionView() {
  const { bundle } = useDesk();
  const v = bundle.view.mahaNagar;
  return (
    <Box>
      <h2 className="desk-view-title">{bundle.view.workspaceTiles.opposition}</h2>
      <div className="desk-maha-card-grid">
        {v.oppositionLeaders.map((leader) => (
          <article key={leader.name} className="desk-maha-leader-card">
            <h3>{leader.name}</h3>
            <p>{leader.topic}</p>
          </article>
        ))}
      </div>
      <Note>{v.placeholderNote}</Note>
    </Box>
  );
}

export function MeetingPrepView() {
  const { bundle } = useDesk();
  const v = bundle.view.mahaNagar;
  return (
    <Box>
      <h2 className="desk-view-title">{bundle.view.workspaceTiles.meeting}</h2>
      <p className="desk-maha-lede">{v.meetingBrief}</p>
      <ul className="desk-maha-pill-list">
        {v.meetingAgenda.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Note>{v.placeholderNote}</Note>
    </Box>
  );
}
