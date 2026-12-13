import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DRAFT_ACTIONS, STATE_NAME } from "./fixtures";
import { geoLabel } from "./geo";
import { getBundle, indexFromLocale, localeFromIndex, type DeskBundle, type DeskLocale } from "./i18n";
import { num } from "./format";
import { DESK_PAGE_PARTY_HISTORY } from "./deskPages";
import {
  assertAccess,
  type DeskContext,
  globalAudit,
  digestStatus,
  evaluateWatches,
  validateFaithfulness,
  type Observation,
  type WatchFiring,
  type DigestStatus,
} from "./pilot";
import {
  bundleFrom,
  clearLiveNewsCache,
  fetchLiveNews,
  ingestLiveNews,
  isLiveNewsCacheFresh,
  readLiveNewsCache,
  relocalizeBundle,
  writeLiveNewsCache,
  type LiveNewsBundle,
} from "./liveNews";
import {
  classifyObservationStances,
  clearStanceCache,
  observationsWithStanceStore,
} from "./newsStance";
import type { BreakingItem, MatterStory } from "./promoMedia";
import { canWrite, filterRows, scopeForRole } from "./selectors";
import { resolveTrendingTopics, type TrendingSnapshot } from "./trendingTopics";
import {
  BACKGROUND_STANCE_HEADLINE_CAP,
  LIVE_NEWS_CACHE_TTL_MS,
  MANUAL_REFRESH_STANCE_CAP,
} from "./scalePolicy";
import type { DeskDraft } from "./types";
import { ISSUED_OTP, loadSession, persistSession, sessionFromPerson, type DeskSession } from "./auth";
import {
  activatePerson,
  addPerson,
  consumeCredit,
  creditsLeft,
  refundCredit,
  deskById,
  findPersonByIdentity,
  loadDirectory,
  loginBlockReason,
  personById,
  saveDirectory,
  removePerson,
  setPersonStatus,
  updatePersonContact as patchPersonContact,
  type DirectoryState,
  type NewPersonInput,
  type PersonStatus,
} from "./directory";

const APPROVAL_OTP = "123456";

const DRAFT_PRIVATE = "खासगी";
const DRAFT_AWAIT = "माध्यम कक्षाच्या मंजुरीच्या प्रतीक्षेत";
const MCC_PATTERNS =
  /सरकारी वाहन|शासकीय वाहन|सरकारी निधी|शासकीय निधी|government vehicle|government fund/i;

export type DeskNewsOpen = {
  title: string;
  img: string;
  body: string;
  page: number;
  caseIndex?: number;
  place?: string;
  date?: string;
  href?: string;
};

export type DeskOverlay = "archive" | null;

type DeskState = {
  pg: number;
  deskOverlay: DeskOverlay;
  role: number;
  g: string;
  topicIndex: number;
  party: number;
  period: number;
  ci: number;
  tab: number;
  stale: boolean;
  mcc: boolean;
  flash: string;
  drafts: DeskDraft[];
  notes: Record<number, string>;
  log: string[];
  locale: DeskLocale;
  bundle: DeskBundle;
  draftKind: string;
  records: Observation[];
  scope: string;
  scopeLabel: string;
  canWrite: boolean;
  voiceLang: number;
  go: (n: number) => void;
  say: (s: string) => void;
  setRole: (r: number) => void;
  setG: (v: string) => void;
  setTopicIndex: (v: number) => void;
  setParty: (v: number) => void;
  setPeriod: (v: number) => void;
  setCi: (v: number) => void;
  setTab: (t: number) => void;
  setLocale: (l: DeskLocale) => void;
  setVoiceLang: (l: number) => void;
  setDraftKind: (k: string) => void;
  openCase: (i: number) => void;
  toggleAdmin: (i: number) => void;
  makeDraft: () => void;
  saveNote: (text: string) => void;
  editDraft: (id: number, text: string, send: boolean) => void;
  decideDraft: (id: number, sign: boolean) => void;
  draftTextRefs: React.MutableRefObject<Record<number, string>>;
  pendingReviewId: number | null;
  setPendingReviewId: (id: number | null) => void;
  speakBrief: () => void;
  digit: (x: number | string) => string;
  fmt: (x: number) => string;
  pct: (n: number, d: number) => string;
  newsOpen: DeskNewsOpen | null;
  openNews: (item: DeskNewsOpen) => void;
  closeNews: () => void;
  deskContext: DeskContext;
  setDeskContext: (d: DeskContext) => void;
  secondFactorOk: boolean;
  verifySecondFactor: (code: string) => boolean;
  observations: Observation[];
  digest: DigestStatus;
  watches: WatchFiring[];
  auditOk: boolean | null;
  verifyAudit: () => Promise<void>;
  session: DeskSession | null;
  authOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
  signIn: (session: DeskSession) => void;
  signOut: () => void;
  directory: DirectoryState;
  currentPerson: ReturnType<typeof personById>;
  currentDesk: ReturnType<typeof deskById>;
  isAdmin: boolean;
  creditLeft: number;
  setActiveDesk: (id: string) => void;
  requestOtp: (identity: string) => { ok: true } | { ok: false; reason: "unknown" | "disabled" | "no-desk" };
  verifyIssuedOtp: (otp: string) => { ok: true } | { ok: false; reason: "otp" | "unknown" };
  addPersonRecord: (input: NewPersonInput) => { ok: true } | { ok: false; error: string };
  setIssuedStatus: (personId: string, status: PersonStatus) => void;
  removeIssuedPerson: (personId: string) => void;
  updatePersonContact: (
    personId: string,
    patch: { email?: string; mobile?: string },
  ) => { ok: true } | { ok: false; error: string };
  adminSendLoginOtp: (personId: string) => { ok: true } | { ok: false; reason?: string };
  consumeAssistantCredit: () => { ok: boolean; left: number };
  refundAssistantCredit: () => void;
  liveBreaking: BreakingItem[];
  liveStories: MatterStory[];
  stanceMethod: LiveNewsBundle["stanceMethod"];
  newsRefreshing: boolean;
  stanceTagProgress: string;
  stanceTagging: boolean;
  refreshNewsFeed: () => Promise<void>;
  trending: TrendingSnapshot | null;
  trendingLoading: boolean;
  /** True while lotus frame intro is visible — pauses heavy session fetches. */
  introBlocking: boolean;
  setIntroBlocking: (block: boolean) => void;
  /** District context carried from My Demographics → Party History (null = whole state). */
  partyHistoryDistrict: string | null;
  openPartyHistory: (districtName: string | null) => void;
};

const DeskCtx = createContext<DeskState | null>(null);

function stamp(western: boolean): string {
  const raw = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
  return western ? raw : num(raw);
}

export function DeskProvider({ children }: { children: ReactNode }) {
  const draftTextRefs = useRef<Record<number, string>>({});

  const [pg, setPg] = useState(0);
  const [deskOverlay, setDeskOverlay] = useState<DeskOverlay>(null);
  const [role, setRoleState] = useState(0);
  const [g, setGState] = useState(scopeForRole(0));
  const [topicIndex, setTopicIndex] = useState(-1);
  const [party, setParty] = useState(0);
  const [period, setPeriod] = useState(1);
  const [ci, setCi] = useState(0);
  const [tab, setTab] = useState(0);
  const [stale, setStale] = useState(() => !readLiveNewsCache("en"));
  const [mcc, setMcc] = useState(false);
  const [flash, setFlash] = useState("");
  const [drafts, setDrafts] = useState<DeskDraft[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [log, setLog] = useState<string[]>([]);
  const [locale, setLocaleState] = useState<DeskLocale>("en");
  const [observations, setObservations] = useState<Observation[]>(
    () => readLiveNewsCache("en")?.observations ?? [],
  );
  const records = observations;
  const [liveBreaking, setLiveBreaking] = useState<BreakingItem[]>(() => readLiveNewsCache("en")?.breaking ?? []);
  const [liveStories, setLiveStories] = useState<MatterStory[]>(() => readLiveNewsCache("en")?.stories ?? []);
  const [stanceMethod, setStanceMethod] = useState<LiveNewsBundle["stanceMethod"]>(
    () => readLiveNewsCache("en")?.stanceMethod ?? "regex",
  );
  const [newsRefreshing, setNewsRefreshing] = useState(false);
  const [trending, setTrending] = useState<TrendingSnapshot | null>(null);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const trendingGen = useRef(0);
  const [stanceTagProgress, setStanceTagProgress] = useState("");
  const [stanceTagging, setStanceTagging] = useState(false);
  const backgroundStanceGen = useRef(0);
  const stanceTagInFlight = useRef(false);
  const localeRef = useRef(locale);
  localeRef.current = locale;
  const [voiceLang, setVoiceLang] = useState(0);
  const [draftKind, setDraftKind] = useState<string>(DRAFT_ACTIONS[0]!);
  const [pendingReviewId, setPendingReviewId] = useState<number | null>(null);
  const [newsOpen, setNewsOpen] = useState<DeskNewsOpen | null>(null);
  const [deskContext, setDeskContextState] = useState<DeskContext>("party");
  const [secondFactorOk, setSecondFactorOk] = useState(false);
  const [auditOk, setAuditOk] = useState<boolean | null>(null);
  const [session, setSession] = useState<DeskSession | null>(loadSession);
  const [introBlocking, setIntroBlocking] = useState(true);
  const [partyHistoryDistrict, setPartyHistoryDistrict] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [directory, setDirectory] = useState<DirectoryState>(() => loadDirectory());
  const pendingIdentity = useRef<string | null>(null);

  const bundle = useMemo(() => getBundle(locale), [locale]);
  const currentPerson = personById(directory, session?.personId);
  const currentDesk = deskById(directory, session?.activeDeskId);
  const isAdmin = currentPerson?.kind === "admin";
  const creditLeft = currentPerson ? creditsLeft(null, currentPerson) : 0;

  const commitDirectory = useCallback((next: DirectoryState) => {
    saveDirectory(next);
    setDirectory(next);
    return next;
  }, []);
  const scope = scopeForRole(role);
  const scopeLabel = geoLabel(scope, bundle);
  const western = bundle.useWesternDigits;
  const digit = useCallback((x: number | string) => num(x, western), [western]);
  const fmtLocal = useCallback((x: number) => num(Number(x.toFixed(1)), western), [western]);
  const pctLocal = useCallback((n: number, d: number) => (d ? `${fmtLocal((100 * n) / d)}%` : "—"), [fmtLocal]);

  useEffect(() => {
    document.documentElement.lang = bundle.htmlLang;
    document.title = bundle.brandTitle;
  }, [bundle.htmlLang, bundle.brandTitle]);

  const loadGeneration = useRef(0);
  const runLiveLoadRef = useRef<
    (opts?: { reclassify?: boolean; clearSession?: boolean; silent?: boolean }) => Promise<void>
  >(() => Promise.resolve());
  const feedFetchFailRef = useRef(bundle.view.feedFetchFail);
  const feedEmptyHintRef = useRef(bundle.view.feedEmptyHint);
  feedFetchFailRef.current = bundle.view.feedFetchFail;
  feedEmptyHintRef.current = bundle.view.feedEmptyHint;

  const applyLiveBundle = useCallback((data: LiveNewsBundle, markStale: boolean) => {
    const synced = observationsWithStanceStore(data.observations);
    const merged = bundleFrom(synced.observations, data.fetchedAt, synced.method);
    setObservations(merged.observations);
    setLiveBreaking(merged.breaking);
    setLiveStories(merged.stories);
    setStanceMethod(synced.method);
    setStale(markStale);
  }, []);

  const runBackgroundStanceTag = useCallback(
    (observations: Observation[], fetchedAt: string, opts?: { reclassify?: boolean }) => {
      if (!observations.length) return;
      if (stanceTagInFlight.current && opts?.reclassify !== true) return;

      const loc = localeRef.current;
      const gen = ++backgroundStanceGen.current;
      let partialTimer = 0;

      const flushPartial = (result: { observations: Observation[]; method: LiveNewsBundle["stanceMethod"] }) => {
        if (gen !== backgroundStanceGen.current) return;
        const data = bundleFrom(result.observations, fetchedAt, result.method);
        applyLiveBundle(data, false);
        writeLiveNewsCache(loc, data);
      };

      stanceTagInFlight.current = true;
      setStanceTagging(true);
      setStanceTagProgress("");

      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

      void classifyObservationStances(observations, {
        reclassify: opts?.reclassify,
        maxItems: BACKGROUND_STANCE_HEADLINE_CAP,
        onBatchProgress: (done, total) => {
          if (gen !== backgroundStanceGen.current) return;
          setStanceTagProgress(`${done}/${total}`);
        },
        onPartial: (result) => {
          if (gen !== backgroundStanceGen.current) return;
          if (partialTimer) window.clearTimeout(partialTimer);
          partialTimer = window.setTimeout(() => flushPartial(result), 450);
        },
      })
        .then((final) => {
          if (partialTimer) window.clearTimeout(partialTimer);
          if (gen !== backgroundStanceGen.current) return;
          flushPartial(final);
        })
        .finally(() => {
          if (partialTimer) window.clearTimeout(partialTimer);
          if (gen === backgroundStanceGen.current) {
            stanceTagInFlight.current = false;
            setStanceTagging(false);
            setStanceTagProgress("");
          }
        });
    },
    [applyLiveBundle],
  );

  const runBackgroundStanceTagRef = useRef(runBackgroundStanceTag);
  runBackgroundStanceTagRef.current = runBackgroundStanceTag;

  const runLiveLoad = useCallback(
    async (opts?: { reclassify?: boolean; clearSession?: boolean; silent?: boolean }) => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

      const loc = localeRef.current;
      const gen = ++loadGeneration.current;
      if (!opts?.silent) setNewsRefreshing(true);
      try {
        if (opts?.clearSession) {
          clearLiveNewsCache(loc);
          if (opts.reclassify) clearStanceCache();
        }

        const cached = readLiveNewsCache(loc);
        if (
          !opts?.clearSession &&
          !opts?.reclassify &&
          isLiveNewsCacheFresh(cached, LIVE_NEWS_CACHE_TTL_MS)
        ) {
          applyLiveBundle(cached, false);
          runBackgroundStanceTagRef.current(cached.observations, cached.fetchedAt, { reclassify: false });
          return;
        }

        if (loc !== "en" && !isLiveNewsCacheFresh(readLiveNewsCache("en"), LIVE_NEWS_CACHE_TTL_MS)) {
          await ingestLiveNews("en", { skipPublisherResolve: true });
        }

        const ingested = await ingestLiveNews(loc, { skipPublisherResolve: true });
        if (gen !== loadGeneration.current) return;

        if (ingested.ok) {
          applyLiveBundle(ingested.data, false);
          writeLiveNewsCache(loc, ingested.data);
        }

        const base = ingested.ok
          ? ingested.data
          : readLiveNewsCache(loc) ?? (loc !== "en" ? readLiveNewsCache("en") : null);
        if (!base) {
          if (ingested.ok === false) {
            setFlash(
              ingested.reason === "feed" ? feedFetchFailRef.current : feedEmptyHintRef.current,
            );
          }
          setStale(true);
          return;
        }

        let stanceTagScheduled = false;
        const startStanceTag = (bundle: LiveNewsBundle) => {
          if (stanceTagScheduled || gen !== loadGeneration.current) return;
          stanceTagScheduled = true;
          if (opts?.silent && stanceTagInFlight.current) return;
          runBackgroundStanceTag(bundle.observations, bundle.fetchedAt, {
            reclassify: opts?.reclassify,
          });
        };

        if (loc === "en") {
          startStanceTag(base);
        }

        if (loc !== "en") {
          try {
            const localized = await relocalizeBundle(base, loc);
            if (gen !== loadGeneration.current) return;
            applyLiveBundle(localized, false);
            writeLiveNewsCache(loc, localized);
            startStanceTag(localized);
          } catch {
            /* English headlines until translation */
            startStanceTag(base);
          }
        }

        if (loc !== "en" && !ingested.ok) {
          let english = readLiveNewsCache("en");
          if (!english) {
            const enPull = await fetchLiveNews("en");
            if (enPull.ok) english = enPull.data;
          }
          if (english && gen === loadGeneration.current) {
            const localized = await relocalizeBundle(english, loc);
            applyLiveBundle(localized, false);
            writeLiveNewsCache(loc, localized);
            startStanceTag(localized);
          }
        }
      } catch {
        setStale(true);
      } finally {
        if (!opts?.silent) setNewsRefreshing(false);
      }
    },
    [applyLiveBundle, runBackgroundStanceTag],
  );

  runLiveLoadRef.current = runLiveLoad;

  const refreshNewsFeed = useCallback(async () => {
    const loc = localeRef.current;
    const gen = ++loadGeneration.current;
    backgroundStanceGen.current += 1;
    stanceTagInFlight.current = false;
    setStanceTagging(false);
    setNewsRefreshing(true);
    setStanceTagProgress("");
    try {
      clearStanceCache();
      let base = readLiveNewsCache(loc);
      if (!base?.observations?.length) {
        const ingested = await ingestLiveNews(loc, { skipPublisherResolve: true });
        if (gen !== loadGeneration.current) return;
        if (!ingested.ok) {
          setFlash(ingested.reason === "feed" ? feedFetchFailRef.current : feedEmptyHintRef.current);
          setStale(true);
          return;
        }
        base = ingested.data;
        applyLiveBundle(base, false);
        writeLiveNewsCache(loc, base);
      }

      const applyClassified = (observations: Observation[], method: LiveNewsBundle["stanceMethod"]) => {
        if (gen !== loadGeneration.current) return;
        const data = bundleFrom(observations, base!.fetchedAt, method);
        applyLiveBundle(data, false);
        writeLiveNewsCache(loc, data);
      };

      const classifyWork = classifyObservationStances(base.observations, {
        reclassify: true,
        maxItems: MANUAL_REFRESH_STANCE_CAP,
        onBatchProgress: (done, total) => {
          if (gen !== loadGeneration.current) return;
          setStanceTagProgress(`${done}/${total}`);
        },
        onPartial: (result) => {
          applyClassified(result.observations, result.method);
        },
      });

      await Promise.race([
        classifyWork,
        new Promise<void>((resolve) => window.setTimeout(resolve, 50_000)),
      ]);

      if (gen === loadGeneration.current) setNewsRefreshing(false);

      const final = await classifyWork;
      if (gen === loadGeneration.current) {
        applyClassified(final.observations, final.method);
        setStanceTagProgress("");
      }
    } catch {
      setStale(true);
      if (gen === loadGeneration.current) {
        setNewsRefreshing(false);
        setStanceTagProgress("");
      }
    }
  }, [applyLiveBundle]);

  const prevFeedLocale = useRef(locale);

  useEffect(() => {
    if (!session) return;
    if (introBlocking) return;

    let cancelled = false;
    if (prevFeedLocale.current !== locale) {
      backgroundStanceGen.current += 1;
      stanceTagInFlight.current = false;
      prevFeedLocale.current = locale;
    }
    const primed = readLiveNewsCache(locale);
    if (primed) {
      const synced = observationsWithStanceStore(primed.observations);
      const merged = bundleFrom(synced.observations, primed.fetchedAt, synced.method);
      setObservations(merged.observations);
      setLiveBreaking(merged.breaking);
      setLiveStories(merged.stories);
      setStanceMethod(synced.method);
    } else if (locale !== "en") {
      const english = readLiveNewsCache("en");
      if (english) {
        setObservations(english.observations);
        setLiveBreaking(english.breaking);
        setLiveStories(english.stories);
        setStanceMethod(english.stanceMethod ?? "regex");
        setStale(true);
        void relocalizeBundle(english, locale).then((bundle) => {
          if (cancelled) return;
          setObservations(bundle.observations);
          setLiveBreaking(bundle.breaking);
          setLiveStories(bundle.stories);
          setStale(true);
        });
      }
    }
    void runLiveLoadRef.current({ silent: false });
    const id = window.setInterval(() => void runLiveLoadRef.current({ silent: true }), 12 * 60 * 1000);
    return () => {
      cancelled = true;
      loadGeneration.current += 1;
      window.clearInterval(id);
    };
  }, [introBlocking, locale, session]);

  useEffect(() => {
    if (!session) return;
    const person = personById(directory, session.personId);
    if (!person || loginBlockReason(person)) {
      setSession(null);
      persistSession(null);
      return;
    }
    const nextRole = person.kind === "admin" ? 9 : 2;
    setRoleState(nextRole);
    setGState(scopeForRole(nextRole));
    const deskIdsChanged =
      session.deskIds.length !== person.deskIds.length ||
      session.deskIds.some((id) => !person.deskIds.includes(id)) ||
      person.deskIds.some((id) => !session.deskIds.includes(id));
    if (deskIdsChanged || !person.deskIds.includes(session.activeDeskId)) {
      const next = sessionFromPerson(person, session.activeDeskId);
      setSession(next);
      persistSession(next);
    }
  }, [session, directory]);

  const hist = scope === STATE_NAME || scope === "महाराष्ट्र";

  useEffect(() => {
    if (!session) {
      setTrending(null);
      setTrendingLoading(false);
      return;
    }
    if (introBlocking) return;
    const gen = ++trendingGen.current;
    const weekRows = filterRows(observations, g, -1, 1) as Observation[];
    if (!weekRows.length) {
      setTrending(null);
      setTrendingLoading(false);
      return;
    }
    setTrendingLoading(true);
    void resolveTrendingTopics(weekRows, locale)
      .then((snap) => {
        if (gen !== trendingGen.current) return;
        setTrending(snap.topics.length ? snap : null);
        setTrendingLoading(false);
      })
      .catch(() => {
        if (gen !== trendingGen.current) return;
        setTrending(null);
        setTrendingLoading(false);
      });
  }, [observations, g, introBlocking, locale, session]);

  const digest = useMemo(() => digestStatus(new Date(), stale), [stale]);
  const watches = useMemo(() => {
    const cur = observations.filter((o) => o.windowDay === 1);
    const prior = observations.filter((o) => o.windowDay === 0);
    return evaluateWatches(cur, prior, mcc);
  }, [observations, mcc]);

  const event = useCallback(
    (s: string) => {
      void globalAudit.append(role, deskContext, "event", s);
      setLog((prev) => [`${stamp(western)} · ${bundle.roles[role]} · ${s}`, ...prev]);
    },
    [role, bundle.roles, western, deskContext],
  );

  const go = useCallback((n: number) => {
    setDeskOverlay(null);
    setPg(n);
    setFlash("");
  }, []);

  const openPartyHistory = useCallback(
    (districtName: string | null) => {
      setPartyHistoryDistrict(districtName);
      go(DESK_PAGE_PARTY_HISTORY);
    },
    [go],
  );

  const say = useCallback((s: string) => setFlash(s), []);

  const openNews = useCallback((item: DeskNewsOpen) => setNewsOpen(item), []);
  const closeNews = useCallback(() => setNewsOpen(null), []);

  const setRole = useCallback((r: number) => {
    setRoleState(r);
    setGState(scopeForRole(r));
    setDeskContextState("party");
    setSecondFactorOk(false);
    if (r === 7) setCi(2);
    else if (r === 8) setCi(0);
    setFlash("");
    window.speechSynthesis?.cancel();
  }, []);

  const setDeskContext = useCallback(
    (d: DeskContext) => {
      const gate = assertAccess({ roleId: role, desk: d, op: "read_government_desk" });
      if (!gate.allow) {
        say(gate.reason);
        return;
      }
      setDeskContextState(d);
    },
    [role, say],
  );

  const verifySecondFactor = useCallback((code: string) => {
    const ok = code.trim() === APPROVAL_OTP;
    setSecondFactorOk(ok);
    if (ok) event("2FA verified");
    return ok;
  }, [event]);

  const verifyAudit = useCallback(async () => {
    const res = await globalAudit.verify();
    setAuditOk(res.ok);
  }, []);

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const closeAuth = useCallback(() => setAuthOpen(false), []);

  const signIn = useCallback(
    (next: DeskSession) => {
      setSession(next);
      persistSession(next);
      setAuthOpen(false);
      event(`signed in (${next.method})`);
      say(bundle.auth.signedIn.replace("{name}", next.name));
    },
    [event, say, bundle.auth.signedIn],
  );

  const signOut = useCallback(() => {
    setSession(null);
    persistSession(null);
    pendingIdentity.current = null;
    event("signed out");
    say(bundle.auth.signedOut);
  }, [event, say, bundle.auth.signedOut]);

  const requestOtp = useCallback(
    (identity: string) => {
      const person = findPersonByIdentity(directory, identity);
      const reason = loginBlockReason(person);
      if (reason || !person) return { ok: false as const, reason: reason ?? "unknown" };
      pendingIdentity.current = identity.trim();
      return { ok: true as const };
    },
    [directory],
  );

  const verifyIssuedOtp = useCallback(
    (otp: string) => {
      if (otp !== ISSUED_OTP) return { ok: false as const, reason: "otp" as const };
      const identity = pendingIdentity.current;
      if (!identity) return { ok: false as const, reason: "unknown" as const };
      const person = findPersonByIdentity(directory, identity);
      if (loginBlockReason(person) || !person) return { ok: false as const, reason: "unknown" as const };
      const nextDir = commitDirectory(activatePerson(directory, person.id));
      const live = personById(nextDir, person.id) ?? person;
      const next = sessionFromPerson(live);
      pendingIdentity.current = null;
      setSession(next);
      persistSession(next);
      setAuthOpen(false);
      event(`signed in (${live.name})`);
      say(bundle.auth.signedIn.replace("{name}", live.name));
      return { ok: true as const };
    },
    [directory, commitDirectory, event, say, bundle.auth.signedIn],
  );

  const setActiveDesk = useCallback(
    (id: string) => {
      if (!session || !session.deskIds.includes(id)) return;
      const next = { ...session, activeDeskId: id };
      setSession(next);
      persistSession(next);
    },
    [session],
  );

  const addPersonRecord = useCallback(
    (input: NewPersonInput) => {
      if (!isAdmin) return { ok: false as const, error: "desk" };
      const result = addPerson(directory, input);
      if (result.error) return { ok: false as const, error: result.error };
      commitDirectory(result.dir);
      return { ok: true as const };
    },
    [isAdmin, directory, commitDirectory],
  );

  const setIssuedStatus = useCallback(
    (personId: string, status: PersonStatus) => {
      if (!isAdmin) return;
      commitDirectory(setPersonStatus(directory, personId, status));
    },
    [isAdmin, directory, commitDirectory],
  );

  const removeIssuedPerson = useCallback(
    (personId: string) => {
      if (!isAdmin) return;
      commitDirectory(removePerson(directory, personId));
    },
    [isAdmin, directory, commitDirectory],
  );

  const updatePersonContact = useCallback(
    (personId: string, patch: { email?: string; mobile?: string }) => {
      if (!isAdmin) return { ok: false as const, error: "desk" };
      const result = patchPersonContact(directory, personId, patch);
      if (result.error) return { ok: false as const, error: result.error };
      const nextDir = commitDirectory(result.dir);
      if (session?.personId === personId) {
        const live = personById(nextDir, personId);
        if (live) {
          const next = sessionFromPerson(live, session.activeDeskId);
          setSession(next);
          persistSession(next);
        }
      }
      return { ok: true as const };
    },
    [isAdmin, directory, commitDirectory, session],
  );

  const adminSendLoginOtp = useCallback(
    (personId: string) => {
      if (!isAdmin) return { ok: false as const, reason: "desk" };
      const person = personById(directory, personId);
      const identity = person?.email ?? person?.mobile;
      if (!identity) return { ok: false as const, reason: "identity" };
      const result = requestOtp(identity);
      if (!result.ok) return { ok: false as const, reason: result.reason };
      return { ok: true as const };
    },
    [isAdmin, directory, requestOtp],
  );

  const consumeAssistantCredit = useCallback(() => {
    if (!session) return { ok: false, left: 0 };
    const result = consumeCredit(directory, session.personId, session.activeDeskId);
    if (result.ok) commitDirectory(result.dir);
    return { ok: result.ok, left: result.left };
  }, [session, directory, commitDirectory]);

  const refundAssistantCredit = useCallback(() => {
    if (!session) return;
    commitDirectory(refundCredit(directory, session.personId));
  }, [session, directory, commitDirectory]);

  const setLocale = useCallback((l: DeskLocale) => {
    setLocaleState(l);
    setVoiceLang(indexFromLocale(l));
    setFlash("");
    window.speechSynthesis?.cancel();
  }, []);

  const openCase = useCallback((i: number) => {
    setCi(i);
    setTab(0);
    setDeskOverlay("archive");
    setFlash("");
  }, []);

  const choices = useCallback(() => {
    return DRAFT_ACTIONS.filter((_, i) => !(role === 6 && mcc && i === 2));
  }, [role, mcc]);

  const canSee = useCallback(
    (d: DeskDraft) => {
      if (role === 6 && mcc && d.kind === DRAFT_ACTIONS[2]) return false;
      if (d.owner !== role && role !== 0) {
        const peer = assertAccess({
          roleId: role,
          desk: deskContext,
          op: "read_peer_draft",
          draftOwnerRole: d.owner,
          resourceGeo: scopeForRole(d.owner),
          mccOn: mcc,
        });
        if (!peer.allow) return false;
      }
      return d.owner === role || (role === 0 && d.state !== DRAFT_PRIVATE);
    },
    [role, mcc, deskContext],
  );

  const makeDraft = useCallback(() => {
    if (!canWrite(role)) return;
    if (!choices().includes(draftKind as (typeof DRAFT_ACTIONS)[number])) return;
    const i = hist ? ci : -1;
    const base =
      i >= 0
        ? `${bundle.cases[i]!.summary} ${bundle.cases[i]!.next}`
        : bundle.view.workflowLocalCheck;
    const draft: DeskDraft = {
      id: Date.now(),
      owner: role,
      kind: draftKind,
      base,
      text: base,
      state: DRAFT_PRIVATE,
      rev: 1,
      signed: [],
      i,
    };
    setDrafts((prev) => [draft, ...prev]);
    draftTextRefs.current[draft.id] = base;
    say(bundle.flash.draftCreated);
  }, [role, draftKind, ci, hist, choices, say, bundle]);

  const saveNote = useCallback(
    (text: string) => {
      setNotes((prev) => ({ ...prev, [role]: text }));
      say(bundle.flash.noteSaved);
    },
    [role, say, bundle.flash.noteSaved],
  );

  const editDraft = useCallback(
    (id: number, text: string, send: boolean) => {
      const val = text.trim();
      if (!val) {
        say(bundle.flash.draftEmpty);
        return;
      }
      setDrafts((prev) => {
        const d = prev.find((x) => x.id === id);
        if (!d || role !== d.owner || !canSee(d)) return prev;
        const next = { ...d };
        if (val !== next.text) {
          next.text = val;
          next.rev += 1;
          next.state = DRAFT_PRIVATE;
        }
        const warn = mcc && MCC_PATTERNS.test(val) ? bundle.flash.mccWarn : "";
        if (send) {
          const faith = validateFaithfulness(val, next.base);
          if (!faith.pass) {
            say(bundle.flash.draftFaithfulnessFail);
            event(`faithfulness fail: ${faith.unsupported.join(", ")}`);
            return prev;
          }
          if (val !== next.base) {
            say(warn + bundle.flash.draftBlockedEdit);
            return prev.map((x) => (x.id === id ? next : x));
          }
          next.state = DRAFT_AWAIT;
          event(`rev ${digit(next.rev)} submitted`);
          say(warn + bundle.flash.draftSubmitted);
          return prev.map((x) => (x.id === id ? next : x));
        }
        say(warn + bundle.flash.draftSaved);
        return prev.map((x) => (x.id === id ? next : x));
      });
    },
    [role, mcc, canSee, event, say, bundle.flash, digit],
  );

  const decideDraft = useCallback(
    (id: number, sign: boolean) => {
      const appr = assertAccess({
        roleId: role,
        desk: deskContext,
        op: "approve",
        secondFactorOk,
      });
      if (sign && !appr.allow) {
        say(appr.reason);
        return;
      }
      setDrafts((prev) => {
        const d = prev.find((x) => x.id === id);
        if (role !== 0 || !d || d.state !== DRAFT_AWAIT) return prev;
        const next = { ...d };
        if (sign) {
          next.state =
            next.kind === DRAFT_ACTIONS[0] ? "अंतर्गत वापरासाठी मंजूर" : "सार्वजनिक वापरासाठी मंजूर";
          next.signed = [...next.signed, next.rev];
          event(`rev ${digit(next.rev)} approved`);
        } else {
          next.state = "दुरुस्तीसाठी परत";
          event("draft returned");
        }
        say(sign ? bundle.flash.draftApproved : bundle.flash.draftReturned);
        return prev.map((x) => (x.id === id ? next : x));
      });
      setPendingReviewId(null);
    },
    [role, deskContext, secondFactorOk, event, say, bundle.flash, digit],
  );

  const toggleAdmin = useCallback(
    (i: number) => {
      if (role !== 9) return;
      if (i === 0) {
        setMcc((v) => {
          event(`mcc ${!v ? "on" : "off"}`);
          return !v;
        });
      } else {
        setStale((v) => {
          event(`feed ${!v ? "stale" : "ok"}`);
          return !v;
        });
      }
    },
    [role, event],
  );

  const speakBrief = useCallback(() => {
    const langs: DeskLocale[] = ["mr", "hi", "en"];
    const uiLocale = localeFromIndex(voiceLang);
    const brief = getBundle(uiLocale).spokenBrief;
    const u = window.speechSynthesis;
    const voice = u?.getVoices().find((v) => v.lang.startsWith(langs[voiceLang]!));
    if (!voice) {
      say(bundle.flash.voiceNoTts);
      return;
    }
    const utter = new SpeechSynthesisUtterance(brief);
    utter.voice = voice;
    u.cancel();
    u.speak(utter);
  }, [voiceLang, say, bundle.flash.voiceNoTts]);

  const value: DeskState = {
    pg,
    deskOverlay,
    role,
    g,
    topicIndex,
    party,
    period,
    ci,
    tab,
    stale,
    mcc,
    flash,
    drafts,
    notes,
    log,
    locale,
    bundle,
    draftKind,
    records,
    scope,
    scopeLabel,
    canWrite: canWrite(role),
    voiceLang,
    go,
    say,
    setRole,
    setG: setGState,
    setTopicIndex,
    setParty,
    setPeriod,
    setCi,
    setTab,
    setLocale,
    setVoiceLang,
    setDraftKind,
    openCase,
    toggleAdmin,
    makeDraft,
    saveNote,
    editDraft,
    decideDraft,
    draftTextRefs,
    pendingReviewId,
    setPendingReviewId,
    speakBrief,
    digit,
    fmt: fmtLocal,
    pct: pctLocal,
    newsOpen,
    openNews,
    closeNews,
    deskContext,
    setDeskContext,
    secondFactorOk,
    verifySecondFactor,
    observations,
    digest,
    watches,
    auditOk,
    verifyAudit,
    session,
    authOpen,
    openAuth,
    closeAuth,
    signIn,
    signOut,
    directory,
    currentPerson,
    currentDesk,
    isAdmin,
    creditLeft,
    setActiveDesk,
    requestOtp,
    verifyIssuedOtp,
    addPersonRecord,
    setIssuedStatus,
    removeIssuedPerson,
    updatePersonContact,
    adminSendLoginOtp,
    consumeAssistantCredit,
    refundAssistantCredit,
    liveBreaking,
    liveStories,
    stanceMethod,
    newsRefreshing,
    stanceTagProgress,
    stanceTagging,
    refreshNewsFeed,
    trending,
    trendingLoading,
    introBlocking,
    setIntroBlocking,
    partyHistoryDistrict,
    openPartyHistory,
  };

  return <DeskCtx.Provider value={value}>{children}</DeskCtx.Provider>;
}

export function useDesk() {
  const ctx = useContext(DeskCtx);
  if (!ctx) throw new Error("useDesk requires DeskProvider");
  return ctx;
}

export function useDeskCanSee() {
  const { role, mcc, bundle } = useDesk();
  return {
    canSee: (d: DeskDraft) =>
      (d.owner === role || (role === 0 && d.state !== DRAFT_PRIVATE)) &&
      !(role === 6 && mcc && d.kind === DRAFT_ACTIONS[2]),
    choices: () => DRAFT_ACTIONS.filter((_, i) => !(role === 6 && mcc && i === 2)),
    draftKindLabel: (kind: string) => {
      const i = DRAFT_ACTIONS.indexOf(kind as (typeof DRAFT_ACTIONS)[number]);
      return i >= 0 ? bundle.draftActions[i]! : kind;
    },
    hist: scopeForRole(role) === STATE_NAME,
    mccBlockedKind: DRAFT_ACTIONS[2],
  };
}