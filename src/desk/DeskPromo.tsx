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

const GUEST_SIGNIN_MS = 5000;
const GUEST_SLIDE_MS = 2000;
const GUEST_WIPE_MS = 1450;

function guestSlideDir(from: number, to: number, count: number): 1 | -1 {
  const forward = (to - from + count) % count;
  const back = (from - to + count) % count;
  return forward <= back ? 1 : -1;
}

function DeskGuestHighlightShow({
  slides,
  index,
  highlightActive,
  onPausedChange,
  onSelect,
}: {
  slides: HeroSlide[];
  index: number;
  /** False on sign-in step — slides rest off-screen until the same wipe as other highlights. */
  highlightActive: boolean;
  onPausedChange: (paused: boolean) => void;
  onSelect: (index: number) => void;
}) {
  const [slide, setSlide] = useState(index);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);

  useEffect(() => {
    setSlide(0);
    setLeaving(null);
    setDir(1);
  }, [slides]);

  useEffect(() => {
    if (index === slide) return;
    setDir(guestSlideDir(slide, index, slides.length));
    setLeaving(slide);
    setSlide(index);
    const id = window.setTimeout(() => setLeaving(null), GUEST_WIPE_MS);
    return () => window.clearTimeout(id);
  }, [index, slide, slides.length]);

  return (
    <section
      className={["desk-photo-show", "desk-photo-show--guest", "is-ready", highlightActive ? "" : "is-dormant"]
        .filter(Boolean)
        .join(" ")}
      data-dir={dir}
      aria-label="Highlights"
      aria-hidden={!highlightActive}
    >
      <div
        className="desk-guest-highlight-view"
        onPointerDown={() => onPausedChange(true)}
        onPointerUp={() => onPausedChange(false)}
        onPointerLeave={() => onPausedChange(false)}
        onPointerCancel={() => onPausedChange(false)}
      >
        <div className="desk-photo-frame desk-guest-highlight-frame">
          <div className="desk-photo-stage">
            {slides.map((s, i) => {
              const active = highlightActive && i === slide;
              const isLeaving = highlightActive && i === leaving;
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
              className={slides[slide]?.graphic ? "desk-photo-wash is-off" : "desk-photo-wash"}
              aria-hidden
            />
          </div>
        </div>
      </div>
      <div className="desk-photo-dots" role="tablist" aria-label="Highlight slides">
        {slides.map((s, i) => (
          <button
            key={`guest-dot-${i}-${s.src}`}
            type="button"
            role="tab"
            aria-selected={i === slide}
            aria-label={s.alt}
            className={i === slide ? "on" : undefined}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => onSelect(i)}
          />
        ))}
      </div>
    </section>
  );
}

function DeskGuestLanding() {
  const { bundle, locale } = useDesk();
  const r = bundle.view.guestReport;
  const [t1, t2, t3] = r.title;
  const slides = useMemo(() => heroSlidesFor(locale), [locale]);
  const pageCount = 1 + slides.length;
  const [step, setStep] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  const holdRef = useRef(false);
  const reduceMotion = useRef(false);

  const advance = useCallback(() => {
    setStep((prev) => (prev + 1 >= pageCount ? 0 : prev + 1));
  }, [pageCount]);

  const goToSlide = useCallback((index: number) => {
    setStep(index + 1);
  }, []);

  useLayoutEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    setStep(0);
    setSlidePaused(false);
  }, [locale, pageCount]);

  useEffect(() => {
    if (step === 0) setSlidePaused(false);
  }, [step]);

  useEffect(() => {
    if (reduceMotion.current || pageCount < 2) return;
    const hold = step === 0 ? GUEST_SIGNIN_MS : GUEST_SLIDE_MS;
    let cancelled = false;
    let timer = 0;
    const tick = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if (holdRef.current || (step > 0 && slidePaused)) {
          tick(400);
          return;
        }
        advance();
      }, delay);
    };
    tick(hold);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [step, pageCount, advance, slidePaused]);

  const slideIndex = step > 0 ? step - 1 : 0;
  const portraitRef = useRef<HTMLImageElement>(null);
  const [portraitReady, setPortraitReady] = useState(false);

  useEffect(() => {
    const el = portraitRef.current;
    if (el?.complete && el.naturalWidth > 0) setPortraitReady(true);
  }, []);

  return (
    <div className="desk-guest-landing-pin" aria-live="polite">
      <div className={`desk-guest-highlight-wrap${step > 0 ? " is-live" : ""}`}>
        <DeskGuestHighlightShow
          slides={slides}
          index={slideIndex}
          highlightActive={step > 0}
          onPausedChange={setSlidePaused}
          onSelect={goToSlide}
        />
      </div>
      <section
        className={`desk-guest-signin-layer${step > 0 ? " is-away" : ""}`}
        aria-labelledby="desk-guest-landing-title"
        aria-hidden={step > 0}
        onMouseEnter={() => {
          holdRef.current = true;
        }}
        onMouseLeave={() => {
          holdRef.current = false;
        }}
        onFocusCapture={() => {
          holdRef.current = true;
        }}
        onBlurCapture={() => {
          holdRef.current = false;
        }}
      >
        <article className="desk-guest-card">
          <div className="desk-guest-card-bg" aria-hidden />
          <div className="desk-guest-card-inner">
            <div className="desk-guest-card-copy">
              <p className="desk-guest-card-eyebrow">{r.eyebrow}</p>
              <h2 id="desk-guest-landing-title" className="desk-guest-card-title">
                <span>{t1}</span>
                <span>{t2}</span>
                <span>{t3}</span>
              </h2>
              <p className="desk-guest-card-lede">{r.lede}</p>
              <ul className="desk-guest-card-stats">
                {r.stats.map((stat) => (
                  <li key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="desk-guest-card-art" aria-hidden>
              <img
                ref={portraitRef}
                className={`desk-guest-card-portrait${portraitReady ? " is-ready" : ""}`}
                src={`${import.meta.env.BASE_URL}desk/guest-card-modi-lotus.png?v=cutout`}
                alt=""
                loading="eager"
                fetchPriority="high"
                decoding="async"
                onLoad={() => setPortraitReady(true)}
              />
            </div>
          </div>
        </article>
        <p className="desk-guest-card-hint">{bundle.view.guestLandingHint}</p>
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