import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type IntroPhase = "grow" | "hold" | "lotus-fade" | "veil" | "home";

const ENTRANCE_MS = 1000;
const HOLD_MS = 1280;
const LOTUS_FADE_MS = 400;
const VEIL_MS = 450;

const START_Y_VH = 72;
const WELCOME_STAGGER = 0.14;
const HOLD_SCALE = 1;
const EXIT_SCALE = 1.045;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutQuart(t: number) {
  return 1 - (1 - t) ** 4;
}

/** Soft overshoot so the intro elements feel like they settle in place. */
function easeOutBack(t: number) {
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function animateDuration(ms: number, onFrame: (t: number) => void, isCancelled: () => boolean) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      if (isCancelled()) return;
      const raw = Math.min(1, (now - t0) / ms);
      onFrame(raw);
      if (raw < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export function usePortraitIntroSequence(onHome: () => void) {
  const [phase, setPhase] = useState<IntroPhase>("grow");
  const [clusterScale, setClusterScale] = useState(HOLD_SCALE);
  const [lotusOpacity, setLotusOpacity] = useState(0);
  const [welcomeOpacity, setWelcomeOpacity] = useState(0);
  const [lotusYOffsetVh, setLotusYOffsetVh] = useState(-START_Y_VH);
  const [welcomeYOffsetVh, setWelcomeYOffsetVh] = useState(START_Y_VH);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const onHomeRef = useRef(onHome);
  onHomeRef.current = onHome;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPhase("home");
      setClusterScale(HOLD_SCALE);
      setLotusOpacity(1);
      setWelcomeOpacity(1);
      setLotusYOffsetVh(0);
      setWelcomeYOffsetVh(0);
      onHomeRef.current();
      return;
    }

    let cancelled = false;

    const run = async () => {
      setPhase("grow");
      setClusterScale(HOLD_SCALE);
      setLotusOpacity(0);
      setWelcomeOpacity(0);
      setLotusYOffsetVh(-START_Y_VH);
      setWelcomeYOffsetVh(START_Y_VH);
      setOverlayOpacity(1);

      await animateDuration(
        ENTRANCE_MS,
        (t) => {
          const lotusEase = easeOutBack(t);
          const welcomeRaw = Math.max(0, (t - WELCOME_STAGGER) / (1 - WELCOME_STAGGER));
          const welcomeEase = easeOutBack(Math.min(1, welcomeRaw));
          const fadeEase = easeOutQuart(t);
          const welcomeFade = easeOutQuart(Math.min(1, welcomeRaw));

          setLotusYOffsetVh(lerp(-START_Y_VH, 0, lotusEase));
          setWelcomeYOffsetVh(lerp(START_Y_VH, 0, welcomeEase));
          setLotusOpacity(lerp(0, 1, fadeEase));
          setWelcomeOpacity(lerp(0, 1, welcomeFade));
        },
        () => cancelled,
      );
      if (cancelled) return;

      setPhase("hold");
      setClusterScale(HOLD_SCALE);
      setLotusOpacity(1);
      setWelcomeOpacity(1);
      setLotusYOffsetVh(0);
      setWelcomeYOffsetVh(0);
      await sleep(HOLD_MS);
      if (cancelled) return;

      setPhase("lotus-fade");
      await animateDuration(
        LOTUS_FADE_MS,
        (t) => {
          const e = easeInOutCubic(t);
          setLotusOpacity(lerp(1, 0, e));
          setWelcomeOpacity(lerp(1, 0, e));
          setClusterScale(lerp(HOLD_SCALE, EXIT_SCALE, e));
        },
        () => cancelled,
      );
      if (cancelled) return;

      setLotusOpacity(0);
      setWelcomeOpacity(0);
      setPhase("veil");
      await animateDuration(
        VEIL_MS,
        (t) => setOverlayOpacity(1 - easeInOutCubic(t)),
        () => cancelled,
      );
      if (cancelled) return;

      setOverlayOpacity(0);
      setPhase("home");
      onHomeRef.current();
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    phase,
    clusterScale,
    lotusOpacity,
    welcomeOpacity,
    lotusYOffsetVh,
    welcomeYOffsetVh,
    overlayOpacity,
  };
}

/** Fade-in/out aligned to the frame intro bloom (bud → full lotus over `playMs`). */
const FRAME_INTRO_WELCOME_FADE_IN_RATIO = 0.58;
const FRAME_INTRO_WELCOME_FADE_OUT_RATIO = 0.32;
const FRAME_INTRO_WELCOME_DRIFT_VH = 4;

function frameIntroWelcomeOpacity(elapsedMs: number, playMs: number): number {
  if (elapsedMs <= 0 || elapsedMs >= playMs) return 0;
  const t = elapsedMs / playMs;
  const fadeInEnd = FRAME_INTRO_WELCOME_FADE_IN_RATIO;
  const fadeOutStart = 1 - FRAME_INTRO_WELCOME_FADE_OUT_RATIO;
  if (t < fadeInEnd) return easeInOutCubic(t / fadeInEnd);
  if (t < fadeOutStart) return 1;
  return 1 - easeInOutCubic((t - fadeOutStart) / (1 - fadeOutStart));
}

function frameIntroWelcomeDriftVh(elapsedMs: number, playMs: number): number {
  const opacity = frameIntroWelcomeOpacity(elapsedMs, playMs);
  const drift = FRAME_INTRO_WELCOME_DRIFT_VH;
  if (opacity <= 0) return drift;
  if (opacity >= 1) return 0;
  return drift * (1 - opacity);
}

function paintFrameIntroWelcome(el: HTMLElement, elapsedMs: number, playMs: number): void {
  const opacity = frameIntroWelcomeOpacity(elapsedMs, playMs);
  const yVh = frameIntroWelcomeDriftVh(elapsedMs, playMs);
  el.style.opacity = String(opacity);
  el.style.transform = `translate3d(-50%, ${yVh}vh, 0)`;
}

/** Welcome line over the canvas frame intro (styles driven on rAF for smooth fades). */
export function useFrameIntroWelcome(
  reduceMotion: boolean,
  playMs: number,
  playbackStartedAt: number | null,
) {
  const welcomeRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = welcomeRef.current;
    if (!el) return;

    if (reduceMotion) {
      el.style.opacity = "1";
      el.style.transform = "translate3d(-50%, 0, 0)";
      return;
    }

    if (playbackStartedAt === null) {
      el.style.opacity = "0";
      el.style.transform = `translate3d(-50%, ${FRAME_INTRO_WELCOME_DRIFT_VH}vh, 0)`;
      return;
    }

    let cancelled = false;
    const t0 = playbackStartedAt;

    const tick = (now: number) => {
      if (cancelled || !welcomeRef.current) return;
      const elapsed = now - t0;
      paintFrameIntroWelcome(welcomeRef.current, elapsed, playMs);
      if (elapsed < playMs) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    return () => {
      cancelled = true;
    };
  }, [playMs, playbackStartedAt, reduceMotion]);

  return { welcomeRef };
}
