import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  getPromoCopy,
  heroSlidesFor,
  storyDetail,
  type BreakingItem,
  type HeroSlide,
} from "./promoMedia";
import { useDesk } from "./deskStore";
import type { DeskBundle } from "./i18n";
import { DeskIntroCanvas } from "./DeskIntroCanvas";

function DeskPortraitIntro({ bundle, onHomeReady }: { bundle: DeskBundle; onHomeReady: () => void }) {
  const v = bundle.view;
  const screenTitle = `${v.heroTitleLead} ${v.heroTitleAccent} ${v.heroTitleTail}`.trim();

  return (
    <DeskIntroCanvas
      screenTitle={screenTitle}
      welcomeText={v.introWelcome}
      onComplete={onHomeReady}
    />
  );
}

const GUEST_WIPE_MS = 1450;

function DeskGuestLanding() {
  const { bundle, locale } = useDesk();
  const guestBrand = bundle.view.guestReport;
  const [brandLead, brandAi] = useMemo(() => {
    const title = bundle.brandTitle;
    const splitAt = title.toUpperCase().lastIndexOf("-AI");
    if (splitAt > 0) {
      return [title.slice(0, splitAt), title.slice(splitAt)];
    }
    return [title, ""];
  }, [bundle.brandTitle]);
  const slides = useMemo(() => heroSlidesFor(locale), [locale]);
  const pageCount = slides.length + 1;
  const [page, setPage] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const pinRef = useRef<HTMLDivElement>(null);
  const mhRef = useRef<HTMLImageElement>(null);
  const [mhReady, setMhReady] = useState(false);
  const lockRef = useRef(false);
  const pageRef = useRef(0);
  const reduceMotion = useRef(false);
  const touchY = useRef(0);
  pageRef.current = page;
  const highlight = page > 0 ? slides[page - 1] : null;

  const go = useCallback(
    (to: number, forced?: 1 | -1) => {
      const next = Math.max(0, Math.min(pageCount - 1, to));
      const from = pageRef.current;
      if (next === from || lockRef.current) return;
      lockRef.current = true;
      setDir(forced ?? (next > from ? 1 : -1));
      setLeaving(from);
      setPage(next);
      pageRef.current = next;
      window.setTimeout(() => {
        setLeaving(null);
        lockRef.current = false;
      }, reduceMotion.current ? 0 : GUEST_WIPE_MS);
    },
    [pageCount],
  );

  useLayoutEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    setPage(0);
    setLeaving(null);
    setDir(1);
    pageRef.current = 0;
    lockRef.current = false;
  }, [locale, slides]);

  useEffect(() => {
    let acc = 0;
    const blocked = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("input, textarea, select, [role='dialog']"));
    const onWheel = (event: WheelEvent) => {
      if (blocked(event.target)) return;
      event.preventDefault();
      if (reduceMotion.current) return;
      acc += event.deltaY;
      if (Math.abs(acc) < 70) return;
      go(pageRef.current + (acc > 0 ? 1 : -1), acc > 0 ? 1 : -1);
      acc = 0;
    };
    const onKey = (event: KeyboardEvent) => {
      if (blocked(event.target)) return;
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        go(pageRef.current + 1, 1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        go(pageRef.current - 1, -1);
      } else if (event.key === "Home") {
        event.preventDefault();
        go(0, -1);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [go]);

  useEffect(() => {
    const el = mhRef.current;
    if (el?.complete && el.naturalWidth > 0) setMhReady(true);
  }, []);

  return (
    <div
      ref={pinRef}
      id="desk-guest-home"
      className="desk-guest-landing-pin"
      aria-live="polite"
      onTouchStart={(event) => {
        touchY.current = event.touches[0]?.clientY ?? 0;
      }}
      onTouchEnd={(event) => {
        const end = event.changedTouches[0]?.clientY ?? touchY.current;
        const dy = touchY.current - end;
        if (Math.abs(dy) < 36) return;
        go(pageRef.current + (dy > 0 ? 1 : -1), dy > 0 ? 1 : -1);
      }}
    >
      <section
        className="desk-photo-show desk-photo-show--guest is-ready"
        data-dir={dir}
        aria-label="Highlights"
      >
        <div className="desk-guest-highlight-view">
          <div className="desk-photo-frame desk-guest-highlight-frame">
            <div className="desk-photo-stage">
              <article
                className={[
                  "desk-photo-slide",
                  "desk-guest-slide",
                  "desk-guest-home-slide",
                  page === 0 ? "is-active" : "",
                  leaving === 0 ? "is-leaving" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-hidden={page !== 0}
                aria-labelledby="desk-guest-landing-title"
              >
                <div className="desk-guest-signin-layer">
                  <article className="desk-guest-card">
                    <div className="desk-guest-card-bg" aria-hidden />
                    <div className="desk-guest-card-inner desk-guest-card-inner--solo">
                      <div id="desk-guest-about" className="desk-guest-card-mh">
                        <div className={`desk-guest-card-mh-stage${mhReady ? " is-ready" : ""}`}>
                          <img
                            ref={mhRef}
                            className={`desk-guest-card-mh-img${mhReady ? " is-ready" : ""}`}
                            src={`${import.meta.env.BASE_URL}desk/maharashtra-landing.png?v=sunset`}
                            alt=""
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                            onLoad={() => setMhReady(true)}
                            onError={() => setMhReady(true)}
                          />
                          <img
                            className="desk-guest-card-bjp-emblem"
                            src={`${import.meta.env.BASE_URL}desk/guest-bjp-lotus-emblem.png?v=3`}
                            alt=""
                            aria-hidden
                            decoding="async"
                          />
                          <img
                            className="desk-guest-card-leaders-trio"
                            src={`${import.meta.env.BASE_URL}desk/guest-mh-leaders-trio.png?v=5`}
                            alt=""
                            aria-hidden
                            decoding="async"
                          />
                          <div className="desk-guest-card-mh-brand">
                            <h2 id="desk-guest-landing-title" className="desk-guest-card-mh-brand-title">
                              <span className="desk-guest-card-mh-brand-title-core">{brandLead}</span>
                              {brandAi ? (
                                <span className="desk-guest-card-mh-brand-title-ai">{brandAi}</span>
                              ) : null}
                            </h2>
                            <div className="desk-guest-card-mh-brand-sub">
                              <p className="desk-guest-card-mh-brand-tagline">{guestBrand.landingTagline}</p>
                              <div className="desk-guest-card-mh-brand-swoosh" aria-hidden />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                  <p id="desk-guest-contact" className="desk-guest-card-hint">
                    {bundle.view.guestLandingHint}
                  </p>
                  <p className="desk-guest-scroll-cue" aria-hidden>
                    ↓
                  </p>
                </div>
              </article>
              {slides.map((s, i) => {
                const index = i + 1;
                const active = page === index;
                const isLeaving = leaving === index;
                return (
                  <article
                    key={`${i}-${s.src}`}
                    className={[
                      "desk-photo-slide",
                      "desk-guest-slide",
                      active ? "is-active" : "",
                      isLeaving ? "is-leaving" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-hidden={!active}
                  >
                    <div
                      className={[
                        "desk-guest-slide-frame",
                        s.graphic ? "is-graphic" : "",
                        s.fit === "contain" ? "is-contain" : "",
                        s.frame === "wide" ? "is-wide" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <img
                        className="desk-guest-slide-depth"
                        src={s.src}
                        alt=""
                        aria-hidden
                        decoding="async"
                        draggable={false}
                      />
                      <img
                        className="desk-guest-slide-img"
                        src={s.src}
                        alt={active ? s.alt : ""}
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : "low"}
                        decoding={i === 0 ? "sync" : "async"}
                        draggable={false}
                      />
                    </div>
                    {s.caption ? <p className="desk-photo-caption">{s.caption}</p> : null}
                  </article>
                );
              })}
              <div
                className={highlight?.graphic ? "desk-photo-wash is-off" : "desk-photo-wash"}
                aria-hidden
              />
            </div>
          </div>
        </div>
        {page > 0 ? (
          <button type="button" className="desk-guest-highlight-back" onClick={() => go(0, -1)}>
            {bundle.view.guestNav.home}
          </button>
        ) : null}
        <div className="desk-photo-dots desk-photo-dots--guest" role="tablist" aria-label="Highlight slides">
          <button
            type="button"
            role="tab"
            aria-selected={page === 0}
            aria-label={bundle.view.guestNav.home}
            className={page === 0 ? "on" : undefined}
            onClick={() => go(0, -1)}
          />
          {slides.map((s, i) => (
            <button
              key={`guest-dot-${i}-${s.src}`}
              type="button"
              role="tab"
              aria-selected={page === i + 1}
              aria-label={s.alt}
              className={page === i + 1 ? "on" : undefined}
              onClick={() => go(i + 1)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function DeskHero({ introDone, onIntroDone }: { introDone: boolean; onIntroDone: () => void }) {
  const { bundle, session } = useDesk();

  if (!introDone) {
    return <DeskPortraitIntro bundle={bundle} onHomeReady={onIntroDone} />;
  }

  if (!session) {
    return <DeskGuestLanding />;
  }

  return null;
}

const SLIDE_MS = 5600;
const WIPE_MS = 1450;

function slideDir(from: number, to: number, count: number): 1 | -1 {
  const forward = (to - from + count) % count;
  const back = (from - to + count) % count;
  return forward <= back ? 1 : -1;
}

function DeskPhotoShowcase({ inline, fullPage }: { inline?: boolean; fullPage?: boolean }) {
  const { locale } = useDesk();
  const slides = useMemo(() => heroSlidesFor(locale), [locale]);
  const slideCount = slides.length;
  const [slide, setSlide] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hold, setHold] = useState(false);
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);
  const reduceMotion = useRef(false);
  const touchY = useRef(0);
  const tiltTarget = useRef({ x: 0, y: 0 });
  const tiltNow = useRef({ x: 0, y: 0 });
  const tiltRaf = useRef(0);

  useLayoutEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    setSlide(0);
    setLeaving(null);
  }, [locale]);

  const applyTilt = (x: number, y: number) => {
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--px", x.toFixed(4));
    el.style.setProperty("--py", y.toFixed(4));
  };

  const runTilt = () => {
    const cur = tiltNow.current;
    const to = tiltTarget.current;
    cur.x += (to.x - cur.x) * 0.1;
    cur.y += (to.y - cur.y) * 0.1;
    applyTilt(cur.x, cur.y);
    if (Math.abs(to.x - cur.x) < 0.001 && Math.abs(to.y - cur.y) < 0.001) {
      tiltRaf.current = 0;
      applyTilt(to.x, to.y);
      return;
    }
    tiltRaf.current = window.requestAnimationFrame(runTilt);
  };

  const kickTilt = () => {
    if (!tiltRaf.current) tiltRaf.current = window.requestAnimationFrame(runTilt);
  };

  useEffect(() => () => window.cancelAnimationFrame(tiltRaf.current), []);

  const go = (to: number, forced?: 1 | -1) => {
    const next = ((to % slideCount) + slideCount) % slideCount;
    if (next === slide || lockRef.current) return;
    lockRef.current = true;
    setReady(true);
    setDir(forced ?? slideDir(slide, next, slideCount));
    setLeaving(slide);
    setSlide(next);
    window.setTimeout(() => {
      setLeaving(null);
      lockRef.current = false;
    }, reduceMotion.current ? 0 : WIPE_MS);
  };

  useLayoutEffect(() => {
    if (hold || reduceMotion.current) return;
    const id = window.setInterval(() => go((slide + 1) % slideCount, 1), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [hold, slide, slideCount]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (event: WheelEvent) => {
      if (reduceMotion.current) return;
      acc += event.deltaY;
      if (Math.abs(acc) < 70) return;
      event.preventDefault();
      go(slide + (acc > 0 ? 1 : -1), acc > 0 ? 1 : -1);
      acc = 0;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [slide]);

  const onPointerMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    tiltTarget.current = {
      x: (event.clientX - box.left) / box.width - 0.5,
      y: (event.clientY - box.top) / box.height - 0.5,
    };
    kickTilt();
  };

  const current = slides[slide];

  return (
    <section
      ref={rootRef}
      className={[
        "desk-photo-show",
        inline ? "desk-photo-show--inline" : "",
        fullPage ? "desk-photo-show--fullpage" : "",
        "desk-photo-show--parallax",
        ready ? "is-ready" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Highlights slideshow"
      data-dir={dir}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => {
        setHold(false);
        tiltTarget.current = { x: 0, y: 0 };
        kickTilt();
      }}
    >
      <div
        ref={frameRef}
        className="desk-photo-frame"
        onMouseMove={onPointerMove}
        onTouchStart={(event) => {
          touchY.current = event.touches[0]?.clientY ?? 0;
        }}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientY ?? touchY.current;
          const dy = touchY.current - end;
          if (Math.abs(dy) < 36) return;
          go(slide + (dy > 0 ? 1 : -1), dy > 0 ? 1 : -1);
        }}
      >
        <div className="desk-photo-stage">
          {slides.map((s, index) => {
            const active = index === slide;
            const isLeaving = index === leaving;
            return (
              <article
                key={`${index}-${s.src}`}
                className={[
                  "desk-photo-slide",
                  s.graphic ? "is-graphic" : "",
                  s.fit === "contain" ? "is-contain" : "",
                  active ? "is-active" : "",
                  isLeaving ? "is-leaving" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-hidden={!active}
              >
                <img className="desk-photo-depth" src={s.src} alt="" aria-hidden />
                <div className="desk-photo-layer">
                  <img
                    src={s.src}
                    alt={active ? s.alt : ""}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "low"}
                  />
                </div>
                {s.caption ? <p className="desk-photo-caption">{s.caption}</p> : null}
              </article>
            );
          })}
          <div className="desk-photo-light" aria-hidden />
          <div className={current?.graphic ? "desk-photo-wash is-off" : "desk-photo-wash"} />
        </div>
      </div>
      <div className="desk-photo-dots" role="tablist" aria-label="Slides">
        {slides.map((s, index) => (
          <button
            key={`dot-${index}-${s.src}`}
            type="button"
            role="tab"
            aria-selected={index === slide}
            aria-label={s.alt}
            className={index === slide ? "on" : undefined}
            onClick={() => {
              setHold(true);
              go(index);
            }}
          />
        ))}
      </div>
    </section>
  );
}

/** Slideshow for future brief hero; guest landing uses report page instead. */
export { DeskPhotoShowcase };

export function DeskBreakingTicker() {
  const { bundle, openNews, liveBreaking, liveStories } = useDesk();
  const promo = getPromoCopy(bundle, { breaking: liveBreaking, stories: liveStories });

  const openBreaking = (item: BreakingItem) => {
    openNews(storyDetail(bundle, item));
  };

  return (
    <div className="desk-breaking" aria-live="polite">
      <div className="desk-breaking-track">
        {[0, 1].map((copy) => (
          <div className="desk-breaking-set" key={copy} aria-hidden={copy === 1 || undefined}>
            {promo.breaking.map((item) => (
              <button
                key={`${copy}-${item.id}`}
                type="button"
                className="desk-breaking-btn"
                onClick={() => openBreaking(item)}
              >
                <span className="desk-breaking-label">{promo.breakingLabel}</span>
                {item.line}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}