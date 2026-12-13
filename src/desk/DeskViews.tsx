import { useMemo, useState } from "react";
import { DeskHomeTopicChart } from "./DeskHomeTopicChart";
import { DeskTrendsShareChart } from "./DeskTrendsShareChart";
import type { CaseBundle } from "./types";
import { STANCE_COLORS, TOPIC_COLORS } from "./fixtures";
import { masterLabel } from "./newsTopicMaster";
import {
  assignmentMapFromTrending,
  colorForCategoryId,
  countObservationsInCategory,
  countTrendingTopicInRows,
  masterTrendRowsForPeriod,
  storiesForTrendingTopic,
  TREND_DAILY_LINE_LIMIT,
} from "./trendingTopics";
import { Box, CaseTabs, Ctx, Flag, GeoControls, Note, SrcLink, draftKindOptions } from "./components";
import { buildCtxBlock } from "./ctx";
import { useDesk, useDeskCanSee } from "./deskStore";
import { getBundle, localeFromIndex } from "./i18n";
import type { DeskBundle } from "./i18n";
import { countRows, dedupedCount, filterRows, isThinEvidence, shareDelta, wingPinnedTopic } from "./selectors";
import { uniqueStories, type Observation } from "./pilot/evidence";
import { topicBlocksForCase } from "./pilot/topicBlocks";
import { DeskDirectoryAdmin } from "./DeskDirectoryAdmin";
import { DeskStoryList, type StoryListSpec } from "./DeskStoryList";
import { DESK_UNDER_DEVELOPMENT_PAGES } from "./deskPages";
import {
  DemographicsView,
  ManifestoGovView,
  MeetingPrepView,
  OppositionView,
  PartyHistoryView,
  TopicsStandView,
  TopVoicesView,
} from "./MahaNagarViews";

const DRAFT_AWAIT = "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत";
const TONE_STANCES = 4;

function HomeMood({ rows }: { rows: ReturnType<typeof filterRows> }) {
  const { bundle, pct } = useDesk();
  const v = bundle.view;
  const m = bundle;
  const marked = rows.filter((x) => x.s < TONE_STANCES);
  const shown = m.stances.slice(0, TONE_STANCES);
  const base = marked.length;
  if (isThinEvidence(marked)) return <Note>{v.thinEvidence}</Note>;
  return (
    <>
      <div className="desk-stack">
        {shown.map((_, i) => (
          <span
            key={shown[i]}
            style={{ background: STANCE_COLORS[i], width: `${(100 * countRows(marked, "s", i)) / base}%` }}
          />
        ))}
      </div>
      <div className="desk-key">
        {shown.map((s, i) => (
          <span key={s}>
            <i className="desk-dot" style={{ background: STANCE_COLORS[i] }} />
            {s} {pct(countRows(marked, "s", i), base)}
          </span>
        ))}
      </div>
    </>
  );
}

function HomeView() {
  const { records, g, topicIndex, go, setTopicIndex, setParty, setPeriod, bundle, digit, pct, trending, trendingLoading, locale } =
    useDesk();
  const v = bundle.view;
  const a = filterRows(records, g, topicIndex, 1);
  const b = filterRows(records, g, topicIndex, 0);
  const useAiTopics = Boolean(trending?.topics.length);
  const shares = useAiTopics
    ? trending!.values
    : bundle.topicShort.map((_, i) => countRows(a, "t", i));
  const labels = useAiTopics ? trending!.labels : [...bundle.topicShort];
  const chartColors = useAiTopics ? trending!.topics.map((t) => colorForCategoryId(t.categoryId)) : [...TOPIC_COLORS];
  const legendSubline = useAiTopics ? trending!.topics.map((t) => t.subline) : undefined;
  const t = shares.indexOf(Math.max(...shares));
  const favourLegend = useAiTopics
    ? trending!.favourCounts.map((n) =>
        n > 0 ? v.homeTopicLegendFavour.replace("{n}", digit(n)) : "",
      )
    : undefined;
  const [topicList, setTopicList] = useState<StoryListSpec | null>(null);

  const openTopicStories = (topicI: number) => {
    let rows: Observation[];
    let topic: string;
    if (useAiTopics && trending?.topics[topicI]) {
      rows = storiesForTrendingTopic(a as Observation[], trending.topics[topicI]!);
      topic =
        masterLabel(trending.topics[topicI]!.categoryId, locale, false) ||
        trending.labels[topicI] ||
        trending.topics[topicI]!.label;
    } else {
      rows = uniqueStories(a.filter((row) => row.t === topicI) as Observation[]);
      topic = bundle.topicShort[topicI] ?? bundle.topics[topicI] ?? "";
    }
    if (!rows.length) return;
    if (useAiTopics) {
      rows = [...rows].sort((x, y) => (x.s === 0 ? 0 : 1) - (y.s === 0 ? 0 : 1));
    }
    setTopicList({
      rows,
      title: v.homeTopicListTitle.replace("{n}", digit(rows.length)).replace("{topic}", topic),
    });
  };

  const prevLeadShare = useAiTopics && trending?.topics[t]
    ? pct(countTrendingTopicInRows(b as Observation[], trending.topics[t]!), b.length)
    : pct(countRows(b, "t", t), b.length);

  return (
    <>
      <GeoControls withTopic={false} />
      <div className="desk-stats">
        {[
          [v.homeCountLabel, digit(a.length)],
          [v.homeLeadingTopic, labels[t] ?? "—"],
          [v.homeTopicShare, pct(shares[t]!, a.length)],
        ].map(([l, val]) => (
          <Box key={String(l)}>
            <div className="desk-statlabel">{l}</div>
            <strong className="desk-big">{val}</strong>
          </Box>
        ))}
      </div>
      <Box hero>
        <div className="desk-home-topic">
          <header className="desk-home-topic-head">
            <div className="desk-home-topic-head-copy">
              <div className="desk-k">{bundle.winLabels[1]}</div>
              <h2>{v.homeWhichTopic}</h2>
              <p className="desk-muted desk-home-topic-hint">
                {trendingLoading ? v.homeTopicTrendingLoad : useAiTopics ? v.homeTopicChartHintAi : v.homeTopicChartHint}
              </p>
            </div>
          </header>
          <DeskHomeTopicChart
            labels={labels}
            values={shares}
            colors={chartColors}
            suffix={v.recordsSuffix}
            format={digit}
            pct={pct}
            hint=""
            centerLabel={labels[t] ?? ""}
            legendExtra={favourLegend}
            legendSubline={legendSubline}
            onSelect={openTopicStories}
          />
          <footer className="desk-home-topic-foot">
            <p className="desk-home-topic-delta">
              {v.homeShareChange
                .replaceAll("{topic}", labels[t] ?? "")
                .replaceAll("{from}", prevLeadShare)
                .replaceAll("{to}", pct(shares[t]!, a.length))}
            </p>
            <button type="button" className="primary desk-home-compare" onClick={() => go(1)}>
              {v.homeWeekCompare}
            </button>
          </footer>
          <Ctx text={buildCtxBlock(a, g, 1, bundle)} />
        </div>
      </Box>
      <DeskStoryList spec={topicList} onClose={() => setTopicList(null)} />
      <Box>
        <div className="desk-home-mood">
          <div className="desk-k">{bundle.winLabels[1]}</div>
          <h2>{v.homeMoodTitle}</h2>
          <HomeMood rows={a.filter((x) => x.p === 0)} />
          <footer className="desk-home-topic-foot">
            <p className="desk-home-topic-delta desk-home-topic-foot-space" aria-hidden="true" />
            <button
              type="button"
              className="primary desk-home-compare"
              onClick={() => {
                setTopicIndex(-1);
                setPeriod(1);
                setParty(0);
                go(2);
              }}
            >
              {v.homeMoodBtn}
            </button>
          </footer>
          <p className="desk-home-mood-scope">{v.homeMoodScopeNote}</p>
          <Ctx text={buildCtxBlock(a.filter((x) => x.p === 0), g, 1, bundle)} />
        </div>
      </Box>
    </>
  );
}

function TrendsView() {
  const { records, g, topicIndex, bundle, fmt, digit, pct, trending, locale } = useDesk();
  const v = bundle.view;
  const western = bundle.useWesternDigits;
  const data = filterRows(records, g, topicIndex, 2) as Observation[];
  const a = filterRows(records, g, topicIndex, 1) as Observation[];
  const b = filterRows(records, g, topicIndex, 0) as Observation[];
  const assignMap = useMemo(() => assignmentMapFromTrending(trending), [trending]);
  const trendRows = useMemo(
    () => masterTrendRowsForPeriod(data, locale, assignMap, a),
    [data, locale, assignMap, a],
  );
  const lineRows = trendRows.slice(0, TREND_DAILY_LINE_LIMIT);
  const daily = useMemo(
    () =>
      Array.from({ length: 14 }, (_, d) =>
        lineRows.map((row) =>
          countObservationsInCategory(
            data.filter((x) => x.d === d),
            row.categoryId,
            assignMap,
          ),
        ),
      ),
    [data, lineRows, assignMap],
  );
  const peak = Math.max(1, ...daily.flat());
  const shareColors = trendRows.map((r) => r.color);

  return (
    <>
      <h2 className="desk-view-title desk-view-title--inset">{bundle.pages[1]}</h2>
      <div className="desk-trends-first">
      <GeoControls withTopic={false} />
      <Box>
        <h2>{v.trendsDailyTitle}</h2>
        <p className="desk-muted">{v.trendsDailyHint}</p>
        <div className="desk-chart-frame">
          <svg
            className="desk-chart desk-chart--trend"
            viewBox="0 0 640 200"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={v.trendsDailyTitle}
          >
            <defs>
              <pattern id="desk-trend-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="rgba(90, 190, 230, 0.28)" strokeWidth="1" />
              </pattern>
              <filter id="desk-trend-glow" x="-8%" y="-8%" width="116%" height="116%">
                <feGaussianBlur stdDeviation="1.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              {lineRows.map((row, i) => (
                <marker
                  key={row.categoryId}
                  id={`desk-trend-arrow-${i}`}
                  markerWidth="8"
                  markerHeight="8"
                  refX="7"
                  refY="4"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M0 0L8 4L0 8Z" fill={row.color} />
                </marker>
              ))}
            </defs>
            <rect width="640" height="200" fill="#061428" />
            <rect x="48" y="14" width="576" height="150" fill="url(#desk-trend-grid)" />
            {[0, 1, 2, 3].map((i) => {
              const y = 164 - 50 * i;
              return (
                <text key={i} x={8} y={y + 4} className="desk-chartLabel">
                  {fmt((peak * i) / 3)}
                </text>
              );
            })}
            {lineRows.map((row, t) => {
              const pts = daily.map((dayCounts, d) => {
                const x = 56 + (d * 552) / 13;
                const y = 160 - (142 * (dayCounts[t] ?? 0)) / peak;
                return `${x},${y}`;
              });
              return (
                <polyline
                  key={row.categoryId}
                  fill="none"
                  stroke={row.color}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pts.join(" ")}
                  filter="url(#desk-trend-glow)"
                  markerEnd={`url(#desk-trend-arrow-${t})`}
                />
              );
            })}
            <text x={56} y={188} className="desk-chartLabel">
              {v.day1}
            </text>
            <text x={310} y={188} className="desk-chartLabel">
              {v.day7}
            </text>
            <text x={568} y={188} className="desk-chartLabel">
              {v.day14}
            </text>
          </svg>
        </div>
        <div className="desk-key">
          {lineRows.map((row) => (
            <span key={row.categoryId}>
              <i className="desk-dot" style={{ background: row.color }} />
              {row.label}
            </span>
          ))}
        </div>
        {trendRows.length > TREND_DAILY_LINE_LIMIT ? (
          <p className="desk-muted desk-trends-daily-note">{v.trendsDailyTopLines.replace("{n}", digit(TREND_DAILY_LINE_LIMIT))}</p>
        ) : null}
      </Box>
      </div>
      <Box>
        <h2>{v.trendsShareTitle}</h2>
        <DeskTrendsShareChart
          labels={trendRows.map((r) => r.label)}
          colors={shareColors}
          lastCounts={trendRows.map((r) => countObservationsInCategory(b, r.categoryId, assignMap))}
          thisCounts={trendRows.map((r) => countObservationsInCategory(a, r.categoryId, assignMap))}
          lastTotal={b.length}
          thisTotal={a.length}
          lastWeekLabel={bundle.winLabels[0]!}
          thisWeekLabel={bundle.winLabels[1]!}
          changeLabel={v.trendsShareColChange}
          storiesLabel={v.trendsShareColCount}
          digit={digit}
          pct={pct}
          delta={(lx, ty, lt, tt) => shareDelta(ty, tt, lx, lt, western)}
        />
      </Box>
    </>
  );
}

function SentimentView() {
  const {
    records,
    g,
    topicIndex,
    period,
    setPeriod,
    bundle,
    digit,
    pct,
    newsRefreshing,
    refreshNewsFeed,
  } = useDesk();
  const v = bundle.view;
  const party = 0;
  const shown = bundle.stances.slice(0, TONE_STANCES);
  const a = filterRows(records, g, topicIndex, period).filter(
    (x) => x.p === party && x.s < TONE_STANCES,
  ) as Observation[];
  const n = dedupedCount(a);
  const c = shown.map((_, i) => countRows(a, "s", i));
  const thin = isThinEvidence(a);
  const favShare = n ? pct(c[0]!, n) : "—";
  const [list, setList] = useState<StoryListSpec | null>(null);

  function openStance(stance: number) {
    const rows = uniqueStories(a.filter((x) => x.s === stance));
    if (!rows.length) return;
    setList({ stance, rows });
  }

  return (
    <>
      <GeoControls />
      <Box hero>
        <div className="desk-tone">
          <header className="desk-tone-head">
            <div>
              <h2>{v.sentimentTitle}</h2>
            </div>
            <div className="desk-tone-tools">
              <button
                type="button"
                className="primary desk-home-compare"
                disabled={newsRefreshing}
                onClick={() => void refreshNewsFeed()}
              >
                {newsRefreshing ? v.newsRefreshing : v.newsRefreshBtn}
              </button>
              <div className="desk-tone-pills" role="group" aria-label={v.sentimentWindow}>
                {bundle.winLabels.map((w, i) => (
                  <button key={w} type="button" className={i === period ? "is-on" : undefined} onClick={() => setPeriod(i)}>
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {thin ? (
            <Note>{v.thinEvidenceLong}</Note>
          ) : (
            <>
              <div className="desk-tone-hero">
                <div className="desk-tone-hero-num">
                  <strong>{favShare}</strong>
                  <span>
                    {v.sentimentFav} ({digit(c[0]!)}/{digit(n)})
                  </span>
                </div>
                <div className="desk-tone-lead-wrap">
                  <button type="button" className="desk-tone-open" disabled={!c[0]} onClick={() => openStance(0)}>
                    {v.sentimentSeeStories}
                  </button>
                </div>
              </div>
              <div className="desk-stack" aria-hidden>
                {c.map((val, i) => (
                  <span
                    key={shown[i]}
                    style={{ width: `${n ? (100 * val) / n : 0}%`, background: STANCE_COLORS[i] }}
                  />
                ))}
              </div>
              <ul className="desk-tone-rows">
                {c.map((val, i) => (
                  <li key={shown[i]}>
                    <button
                      type="button"
                      className="desk-tone-row"
                      disabled={!val}
                      onClick={() => openStance(i)}
                    >
                      <b>
                        <i className="desk-dot" style={{ background: STANCE_COLORS[i] }} />
                        {shown[i]}
                      </b>
                      <div className="desk-track">
                        <div
                          className="desk-fill"
                          style={{ width: `${n ? (100 * val) / n : 0}%`, background: STANCE_COLORS[i] }}
                        />
                      </div>
                      <span>
                        {pct(val, n)} · {digit(val)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <hr className="desk-tone-split" />
          <h3>{v.sentimentCompareTitle}</h3>
          <div className="desk-tone-parties">
            {bundle.parties.map((p, i) => {
              const z = filterRows(records, g, topicIndex, period).filter((x) => x.p === i && x.s < TONE_STANCES);
              const total = z.length;
              const fav = countRows(z, "s", 0);
              const against = countRows(z, "s", 1);
              const rest = Math.max(0, total - fav - against);
              const enough = total >= 30;
              return (
                <article key={p} className={i === party ? "desk-tone-party is-on" : "desk-tone-party"}>
                  <strong>{p}</strong>
                  {enough ? (
                    <>
                      <em>{pct(fav, total)}</em>
                      <span className="desk-stack desk-stack--slim" aria-hidden>
                        <span style={{ width: `${(100 * fav) / total}%`, background: STANCE_COLORS[0] }} />
                        <span style={{ width: `${(100 * against) / total}%`, background: STANCE_COLORS[1] }} />
                        <span style={{ width: `${(100 * rest) / total}%`, background: STANCE_COLORS[2] }} />
                      </span>
                      <small>
                        {digit(total)} {v.records}
                      </small>
                    </>
                  ) : (
                    <small>{v.sentimentCompareThin}</small>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </Box>
      <DeskStoryList spec={list} onClose={() => setList(null)} />
    </>
  );
}

function archiveCtx(c: CaseBundle, bundle: DeskBundle, digit: (n: number | string) => string) {
  const v = bundle.view;
  const types = [...new Set(c.sources.map((x) => x[1]))].join(", ");
  return `${c.place} · ${c.window} · ${v.archiveRefsLabel}: ${digit(c.sources.length)}\n${v.archiveSourceTypesLabel}: ${types}\n${v.archiveMethod}`;
}

function ArchiveView() {
  const { ci, tab, setTab, go, bundle, digit } = useDesk();
  const v = bundle.view;
  const { hist } = useDeskCanSee();
  if (!hist) return <Note>{v.archiveNoCase}</Note>;
  const c = bundle.cases[ci]!;
  const tabs = [v.archiveOverview, v.archiveEvidence, v.archiveSources];

  return (
    <>
      <CaseTabs />
      <div className="desk-act">
        {tabs.map((s, i) => (
          <button key={s} type="button" className={tab === i ? "primary" : undefined} onClick={() => setTab(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <div className="desk-grid">
          <Box hero>
            <div className="desk-k">
              {c.date} · {c.place}
            </div>
            <h2>{c.head}</h2>
            <p>{c.summary}</p>
            <button type="button" className="primary" onClick={() => setTab(2)}>
              {v.archiveAllSources}
            </button>
            <Ctx text={archiveCtx(c, bundle, digit)} />
          </Box>
          <Box>
            <h2>{v.archiveNextCheck}</h2>
            <p>{c.next}</p>
            <button type="button" className="primary" onClick={() => go(7)}>
              {v.archiveDraftBtn}
            </button>
          </Box>
        </div>
      )}
      {tab === 1 && (
        <div className="desk-grid">
          {topicBlocksForCase(ci, v.evidenceSlots).map((block) => (
            <Box key={block.id}>
              <h3>{block.title}</h3>
              <p>{block.body}</p>
              {block.id === "opposition" && !block.empty && (
                <SrcLink caseIndex={ci} sourceIndex={ci === 0 ? 3 : 0} />
              )}
            </Box>
          ))}
        </div>
      )}
      {tab === 2 && (
        <Box>
          <h2>{v.archiveLog}</h2>
          {c.sources.map(([_d, k, , h], j) => (
            <div key={h} className="desk-entry">
              <div className="desk-k">
                {_d} · {k}
              </div>
              <h3>{h}</h3>
              <SrcLink caseIndex={ci} sourceIndex={j} />
            </div>
          ))}
          {ci === 1 && <Note>{v.archiveXNote}</Note>}
        </Box>
      )}
    </>
  );
}

function PeopleView() {
  const { ci, bundle } = useDesk();
  const v = bundle.view;
  const { hist } = useDeskCanSee();
  if (!hist) return <Note>{v.peopleNoCase}</Note>;
  const c = bundle.cases[ci]!;
  return (
    <>
      <h2 className="desk-view-title">{bundle.view.workspaceTiles.topVoices}</h2>
      <CaseTabs />
      <div className="desk-cards">
        {c.people.map(([n, r, d, srcIdx]) => (
          <Box key={n}>
            <div className="desk-k">
              {v.peopleFromArchive} {c.date}
            </div>
            <h2>{n}</h2>
            <small>{r}</small>
            <p>{d}</p>
            <SrcLink caseIndex={ci} sourceIndex={srcIdx} />
          </Box>
        ))}
      </div>
    </>
  );
}

function WatchView() {
  const { records, g, topicIndex, stale, bundle, digit, pct } = useDesk();
  const v = bundle.view;
  const y = filterRows(records, g, topicIndex, 1);
  const x = filterRows(records, g, topicIndex, 0);
  const max = bundle.topicShort.map((_, i) => countRows(y, "t", i));
  const i = max.indexOf(Math.max(...max));

  const descriptions: React.ReactNode[] = [
    `${bundle.topicShort[i]} · ${digit(max[i]!)} ${v.recordsSuffix}`,
    stale
      ? v.watchStale
      : `${bundle.topicShort[0]}: ${pct(countRows(x, "t", 0), x.length)} → ${pct(countRows(y, "t", 0), y.length)}`,
    v.evidenceMissing,
    v.evidenceMissing,
    v.evidenceMissing,
  ];

  return (
    <>
      <GeoControls withTopic={false} />
      <Box>
        <h2>{v.watchTitle}</h2>
        {v.watchItems.map((t, idx) => (
          <div key={t} className="desk-entry">
            <h3>{t}</h3>
            {descriptions[idx]}
          </div>
        ))}
        <Ctx text={buildCtxBlock(y, g, 1, bundle)} />
      </Box>
    </>
  );
}

function WorkflowView() {
  const {
    role,
    ci,
    drafts,
    notes,
    makeDraft,
    saveNote,
    editDraft,
    decideDraft,
    setPendingReviewId,
    draftKind,
    setDraftKind,
    canWrite,
    bundle,
  } = useDesk();
  const v = bundle.view;
  const { hist, canSee, choices } = useDeskCanSee();
  const visible = drafts.filter(canSee);
  const kindOpts = draftKindOptions(bundle, choices());

  if (!canWrite) return <Note>{v.workflowNoWrite}</Note>;

  return (
    <>
      {hist && <CaseTabs />}
      <div className="desk-grid">
        <Box>
          <div className="desk-k">{v.workflowHuman}</div>
          <h2>{v.workflowNew}</h2>
          <p>{hist ? bundle.cases[ci]!.head : v.workflowLocalCheck}</p>
          <div className="desk-act">
            <select aria-label={v.workflowNew} value={draftKind} onChange={(e) => setDraftKind(e.target.value)}>
              {kindOpts.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button type="button" className="primary" onClick={makeDraft}>
              {v.workflowNewDraft}
            </button>
          </div>
        </Box>
        <Box>
          <h3>{v.workflowPrivateNote}</h3>
          <textarea aria-label={v.workflowPrivateNote} defaultValue={notes[role] ?? ""} id="desk-private-note" />
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("desk-private-note") as HTMLTextAreaElement;
              saveNote(el.value);
            }}
          >
            {v.workflowSaveNote}
          </button>
        </Box>
      </div>
      {visible.map((d) => (
        <DraftCard
          key={d.id}
          draft={d}
          onSave={(text) => editDraft(d.id, text, false)}
          onSubmit={(text) => editDraft(d.id, text, true)}
          onReview={() => setPendingReviewId(d.id)}
          onReturn={() => decideDraft(d.id, false)}
        />
      ))}
    </>
  );
}

function DraftCard({
  draft: d,
  onSave,
  onSubmit,
  onReview,
  onReturn,
}: {
  draft: import("./types").DeskDraft;
  onSave: (text: string) => void;
  onSubmit: (text: string) => void;
  onReview: () => void;
  onReturn: () => void;
}) {
  const { role, bundle, digit } = useDesk();
  const v = bundle.view;
  const { draftKindLabel } = useDeskCanSee();
  return (
    <Box>
      <div className="desk-row">
        <div className="desk-k">
          {draftKindLabel(d.kind)} · {bundle.roles[d.owner]} · {digit(d.rev)}
        </div>
        <Flag>{v.draftStates[d.state] ?? d.state}</Flag>
      </div>
      {d.i >= 0 && (
        <p>
          {bundle.topics[d.i]} ·{" "}
          {bundle.cases[d.i]!.sources.map((_, j) => (
            <span key={j}>
              <SrcLink caseIndex={d.i} sourceIndex={j} />{" "}
            </span>
          ))}
        </p>
      )}
      <textarea aria-label={v.workflowNew} id={`draft-${d.id}`} readOnly={role !== d.owner} defaultValue={d.text} />
      <div className="desk-act">
        {role === d.owner && (
          <>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById(`draft-${d.id}`) as HTMLTextAreaElement;
                onSave(el.value);
              }}
            >
              {v.workflowSave}
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => {
                const el = document.getElementById(`draft-${d.id}`) as HTMLTextAreaElement;
                onSubmit(el.value);
              }}
            >
              {v.workflowSubmit}
            </button>
          </>
        )}
        {role === 0 && d.state === DRAFT_AWAIT && (
          <>
            <button type="button" className="primary" onClick={onReview}>
              {v.workflowApprove}
            </button>
            <button type="button" onClick={onReturn}>
              {v.workflowReturn}
            </button>
          </>
        )}
      </div>
      {d.signed.length > 0 && (
        <small>
          {v.workflowSigned}: {d.signed.map(digit).join(", ")}
        </small>
      )}
    </Box>
  );
}

function VoiceView() {
  const { scopeLabel, voiceLang, setVoiceLang, speakBrief, say, bundle } = useDesk();
  const v = bundle.view;
  const langs = ["en", "hi", "mr"] as const;
  const briefLocale = localeFromIndex(voiceLang);

  return (
    <div className="desk-grid">
      <Box>
        <h2>{v.voiceListen}</h2>
        <p>
          {v.voiceScope}: {scopeLabel}
        </p>
        <label>
          {v.voiceReadLang}{" "}
          <select value={voiceLang} onChange={(e) => setVoiceLang(Number(e.target.value))}>
            {langs.map((code, i) => (
              <option key={code} value={i}>
                {bundle.languageNames[i]}
              </option>
            ))}
          </select>
        </label>
        <p lang={langs[voiceLang] ?? "en"}>{getBundle(briefLocale).spokenBrief}</p>
        <button type="button" className="primary" onClick={speakBrief}>
          {v.voiceReadAloud}
        </button>
      </Box>
      <Box>
        <h2>{v.voiceTestTitle}</h2>
        <p>{v.voiceTestHint}</p>
        <div className="desk-act">
          <button type="button" onClick={() => say(bundle.flash.voiceApproveDenied)}>
            {v.voiceBtn1}
          </button>
          <button type="button" onClick={() => say(bundle.flash.voiceDraftDenied)}>
            {v.voiceBtn2}
          </button>
        </div>
      </Box>
    </div>
  );
}

function AdminView() {
  const { role, scopeLabel, stale, mcc, toggleAdmin, log, bundle, digest, watches, deskContext, setDeskContext } =
    useDesk();
  const v = bundle.view;
  const pin = wingPinnedTopic(role);

  return (
    <>
      <div className="desk-grid">
        <Box>
          <h2>{v.adminActive}</h2>
          <p>
            {bundle.roles[role]} · {scopeLabel} · {deskContext}
          </p>
          <Flag>{v.adminPartyOn}</Flag>
          {role === 6 && (
            <div className="desk-act">
              <button type="button" onClick={() => setDeskContext("government")}>
                {v.adminGovClosed}
              </button>
            </div>
          )}
          {pin != null && (
            <p>
              {v.adminWingPin}: {bundle.topics[pin]}
            </p>
          )}
          <small>{v.adminRoleHint}</small>
        </Box>
        <Box>
          <h2>{v.adminRulesTitle}</h2>
          <p>{v.adminRules1}</p>
          <p>{v.adminRules2}</p>
          <p>
            {digest.digestAvailable ? v.adminDigestReady : v.adminDigestPending} · {digest.digestDeadline}
          </p>
          <p>{digest.alertAvailable ? digest.deliveredAt : v.adminAlertNone}</p>
          <ul>
            {watches.map((w) => (
              <li key={w.class}>
                {w.label}: {w.detail}
              </li>
            ))}
          </ul>
        </Box>
      </div>
      <Box>
        <h2>{v.adminControls}</h2>
        {[
          [v.adminMcc, mcc ? v.mccOn : v.mccOff],
          [v.adminFeed, stale ? v.adminFeedStale : v.adminFeedOk],
        ].map(([n, s], i) => (
          <div key={String(n)} className="desk-entry desk-row">
            <span>
              {n} · {s}
            </span>
            {role === 9 ? (
              <button type="button" onClick={() => toggleAdmin(i)}>
                {v.adminToggle}
              </button>
            ) : (
              <Flag>{v.adminOnly}</Flag>
            )}
          </div>
        ))}
        <h3>{v.adminLogTitle}</h3>
        {role === 0 || role === 9 ? (
          log.length ? (
            log.map((x) => <p key={x}>{x}</p>)
          ) : (
            <p>{v.adminLogEmpty}</p>
          )
        ) : (
          <p>{v.adminLogDenied}</p>
        )}
      </Box>
    </>
  );
}

function DevelopingView() {
  const { bundle, pg } = useDesk();
  const v = bundle.view;
  const section = bundle.pages[pg] ?? "";
  return (
    <Box>
      {section ? <h2 className="desk-view-title">{section}</h2> : null}
      <div className="desk-developing">
        <p className="desk-developing-kicker">{v.developingTitle}</p>
        {v.developingBody ? <p>{v.developingBody}</p> : null}
      </div>
    </Box>
  );
}

function LoginGateView() {
  const { bundle, openAuth } = useDesk();
  const d = bundle.view.directory;
  return (
    <Box hero>
      <div className="desk-developing">
        <h2>{d.gateTitle}</h2>
        <p>{d.gateBody}</p>
        <div className="desk-act">
          <button type="button" className="primary" onClick={openAuth}>
            {d.gateCta}
          </button>
        </div>
      </div>
    </Box>
  );
}

function ControlsView() {
  const { isAdmin, bundle } = useDesk();
  if (!isAdmin) {
    return (
      <Box>
        <div className="desk-developing">
          <h2>{bundle.view.directory.noAccess}</h2>
        </div>
      </Box>
    );
  }
  return <DeskDirectoryAdmin />;
}

function GuideView() {
  const { go, bundle } = useDesk();
  const v = bundle.view;
  return (
    <Box>
      <h2>{v.guideTitle}</h2>
      {v.guideSteps.map(([n, d, j]) => (
        <div key={n} className="desk-entry">
          <h3>{n}</h3>
          <p>{d}</p>
          <button type="button" onClick={() => go(j)}>
            {bundle.pages[j]}
          </button>
        </div>
      ))}
    </Box>
  );
}

const VIEWS = [
  DemographicsView,
  TrendsView,
  ManifestoGovView,
  TopVoicesView,
  TopicsStandView,
  PartyHistoryView,
  OppositionView,
  MeetingPrepView,
];

/** Full pages kept until Archive, Figures, Watch, Drafts, Voice, Controls, and Guide reopen. */
export const deferredDeskViews = {
  HomeView,
  SentimentView,
  ArchiveView,
  WatchView,
  WorkflowView,
  VoiceView,
  AdminView,
  GuideView,
  DevelopingView,
  ControlsView,
};

export function DeskCurrentView() {
  const { pg, session, deskOverlay } = useDesk();
  if (!session) {
    if (pg === 0) return null;
    return <LoginGateView />;
  }
  if (deskOverlay === "archive") {
    return <ArchiveView />;
  }
  if (DESK_UNDER_DEVELOPMENT_PAGES.has(pg)) {
    return <DevelopingView />;
  }
  const View = VIEWS[pg] ?? DemographicsView;
  return <View />;
}