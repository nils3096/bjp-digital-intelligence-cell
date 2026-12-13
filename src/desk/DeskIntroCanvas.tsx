import { useEffect, useRef, useState, type RefObject } from "react";
import { INTRO_FRAME_COUNT, INTRO_MASTER_HEIGHT, INTRO_MASTER_WIDTH } from "./deskIntroFrames";
import {
  INTRO_LOOP_MS,
  bakeIntroFrameIndex,
  bakeIntroRangeParallel,
  fetchIntroJpeg,
  introFrameIndexForElapsed,
  maxContiguousBakedIndex,
  pickIntroBitmap,
  INTRO_FRAME_FIT_SCALE,
  prefetchIntroJpegs,
} from "./deskIntroFrameRuntime";
import { useFrameIntroWelcome } from "./deskPortraitMotion";

/** Bust stale intro bitmaps after layout logic changes (effect re-runs). */
const INTRO_LAYOUT_REV = 7;

const AUTO_PLAY_MS = INTRO_LOOP_MS;
const COMPLETE_HOLD_MS = 320;
/** Do not dismiss intro until the playhead can reach the last frame (slow CDN). */
const INTRO_MAX_WAIT_MS = 14_000;
/** Frames ready before the playhead starts (avoids hitching on first second). */
const INTRO_PREROLL_FRAMES = 24;
const INTRO_STAGE_FILL = "#14100c";
/** Bake caps (viewport aspect, not 16:9 — avoids portrait double-crop + inset square). */
const INTRO_BAKE_MAX_W = 960;
const INTRO_BAKE_MAX_H = 960;
type ViewportBuf = { bufW: number; bufH: number };

function viewportCssSize(): { w: number; h: number } {
  const vv = window.visualViewport;
  return {
    w: Math.max(1, Math.round(vv?.width ?? window.innerWidth)),
    h: Math.max(1, Math.round(vv?.height ?? window.innerHeight)),
  };
}

function viewportBuffer(viewW: number, viewH: number): ViewportBuf {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let bufW = Math.max(1, Math.round(viewW * dpr));
  let bufH = Math.max(1, Math.round(viewH * dpr));
  const maxW = INTRO_MASTER_WIDTH * 2;
  const maxH = INTRO_MASTER_HEIGHT * 2;
  const shrink = Math.max(bufW / maxW, bufH / maxH, 1);
  if (shrink > 1) {
    bufW = Math.max(1, Math.round(bufW / shrink));
    bufH = Math.max(1, Math.round(bufH / shrink));
  }
  return { bufW, bufH };
}

function applyCanvasSize(canvas: HTMLCanvasElement, vp: ViewportBuf): void {
  canvas.width = vp.bufW;
  canvas.height = vp.bufH;
}

function layoutPlateCanvas(
  canvas: HTMLCanvasElement,
  bufW: number,
  bufH: number,
  plate: ImageBitmap,
): { dx: number; dy: number; dw: number; dh: number } {
  const dw = plate.width;
  const dh = plate.height;
  const dx = Math.round((bufW - dw) / 2);
  const dy = Math.round((bufH - dh) / 2);
  if (canvas.width !== dw) canvas.width = dw;
  if (canvas.height !== dh) canvas.height = dh;
  canvas.style.left = `${(dx / bufW) * 100}%`;
  canvas.style.top = `${(dy / bufH) * 100}%`;
  canvas.style.width = `${(dw / bufW) * 100}%`;
  canvas.style.height = `${(dh / bufH) * 100}%`;
  return { dx, dy, dw, dh };
}

function contentBakeSize(bufW: number, bufH: number): ViewportBuf {
  let outW = Math.max(1, bufW);
  let outH = Math.max(1, bufH);
  const shrink = Math.max(outW / INTRO_BAKE_MAX_W, outH / INTRO_BAKE_MAX_H, 1);
  if (shrink > 1) {
    outW = Math.max(1, Math.round(outW / shrink));
    outH = Math.max(1, Math.round(outH / shrink));
  }
  return { bufW: outW, bufH: outH };
}

/** Full-stage fill for the CSS-blurred bleed layer (GPU blur hides the 16:9 box). */
function drawBleedLayer(
  ctx: CanvasRenderingContext2D,
  plate: ImageBitmap,
  bufW: number,
  bufH: number,
  dest: { dx: number; dy: number; dw: number; dh: number },
): void {
  ctx.fillStyle = INTRO_STAGE_FILL;
  ctx.fillRect(0, 0, bufW, bufH);
  const { dx, dy, dw, dh } = dest;
  const strip = Math.max(4, Math.round(Math.min(dw, dh) * 0.12));
  const overlap = Math.max(16, Math.round(Math.min(dw, dh) * 0.08));
  ctx.drawImage(plate, 0, 0, dw, strip, 0, 0, bufW, dy + overlap);
  const bottom = dy + dh - overlap;
  ctx.drawImage(plate, 0, dh - strip, dw, strip, 0, bottom, bufW, bufH - bottom);
  ctx.drawImage(plate, 0, 0, strip, dh, 0, 0, dx + overlap, bufH);
  const right = dx + dw - overlap;
  ctx.drawImage(plate, dw - strip, 0, strip, dh, right, 0, bufW - right, bufH);
  ctx.drawImage(plate, dx, dy);
}

function useIntroCanvas(
  bleedRef: RefObject<HTMLCanvasElement | null>,
  plateRef: RefObject<HTMLCanvasElement | null>,
  onComplete: () => void,
  onPlaybackStart: (startedAt: number) => void,
  onFirstFrame: () => void,
  reduceMotion: boolean,
): void {
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    completedRef.current = false;

    if (reduceMotion) {
      const bleed = bleedRef.current;
      const plateEl = plateRef.current;
      if (bleed && plateEl) {
        const bleedCtx = bleed.getContext("2d", { alpha: true });
        const plateCtx = plateEl.getContext("2d", { alpha: true });
        void (async () => {
          if (!bleedCtx || !plateCtx) return;
          const { w, h } = viewportCssSize();
          const vp = viewportBuffer(w, h);
          const baked = contentBakeSize(vp.bufW, vp.bufH);
          applyCanvasSize(bleed, baked);
          const bmp = await bakeIntroFrameIndex(
            INTRO_FRAME_COUNT - 1,
            bleed.width,
            bleed.height,
            INTRO_FRAME_FIT_SCALE,
          );
          const dest = layoutPlateCanvas(plateEl, baked.bufW, baked.bufH, bmp);
          drawBleedLayer(bleedCtx, bmp, baked.bufW, baked.bufH, dest);
          plateCtx.drawImage(bmp, 0, 0);
          bmp.close();
          onFirstFrame();
          onPlaybackStart(performance.now());
        })();
      }
      const t = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
      }, 400);
      return () => window.clearTimeout(t);
    }

    const bleed = bleedRef.current;
    const plateEl = plateRef.current;
    if (!bleed || !plateEl) return;

    const bleedCtx = bleed.getContext("2d", { alpha: true, desynchronized: true });
    const plateCtx = plateEl.getContext("2d", { alpha: true, desynchronized: true });
    if (!bleedCtx || !plateCtx) return;
    bleedCtx.imageSmoothingEnabled = true;
    bleedCtx.imageSmoothingQuality = "medium";
    plateCtx.imageSmoothingEnabled = true;
    plateCtx.imageSmoothingQuality = "medium";

    let cancelled = false;
    const bitmaps: (ImageBitmap | undefined)[] = new Array(INTRO_FRAME_COUNT);
    let startedAt = 0;
    let completeAt = 0;
    let raf = 0;
    let lastIdxDrawn = -1;
    let lastBmpDrawn: ImageBitmap | undefined;
    let bufW = 1;
    let bufH = 1;

    const resize = () => {
      const { w, h } = viewportCssSize();
      const vp = viewportBuffer(w, h);
      const baked = contentBakeSize(vp.bufW, vp.bufH);
      bufW = baked.bufW;
      bufH = baked.bufH;
      applyCanvasSize(bleed, baked);
      lastIdxDrawn = -1;
      lastBmpDrawn = undefined;
    };

    const drawIdx = (idx: number, force = false) => {
      const bmp = pickIntroBitmap(bitmaps, idx);
      if (!bmp) return;
      if (!force && idx === lastIdxDrawn && bmp === lastBmpDrawn) return;
      lastIdxDrawn = idx;
      lastBmpDrawn = bmp;
      const dest = layoutPlateCanvas(plateEl, bufW, bufH, bmp);
      drawBleedLayer(bleedCtx, bmp, bufW, bufH, dest);
      plateCtx.drawImage(bmp, 0, 0);
    };

    const tick = () => {
      if (cancelled || !startedAt) return;
      const contiguous = maxContiguousBakedIndex(bitmaps);
      if (contiguous < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const lastReady = contiguous >= INTRO_FRAME_COUNT - 1;
      const maxElapsed = lastReady
        ? AUTO_PLAY_MS
        : (contiguous / INTRO_FRAME_COUNT) * AUTO_PLAY_MS;
      let elapsed = performance.now() - startedAt;
      if (!lastReady && elapsed > maxElapsed) {
        startedAt += elapsed - maxElapsed;
        elapsed = maxElapsed;
      }

      drawIdx(introFrameIndexForElapsed(elapsed, contiguous, AUTO_PLAY_MS));

      const playheadDone = elapsed >= AUTO_PLAY_MS;
      const timedOut = elapsed >= INTRO_MAX_WAIT_MS;

      if ((playheadDone && lastReady) || timedOut) {
        drawIdx(Math.min(contiguous, INTRO_FRAME_COUNT - 1));
        if (!completeAt) completeAt = performance.now();
        if (!completedRef.current && performance.now() - completeAt >= COMPLETE_HOLD_MS) {
          completedRef.current = true;
          bleed.closest(".desk-intro-frame-stage")?.classList.add("is-leaving");
          window.setTimeout(() => onCompleteRef.current(), 360);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const boot = async () => {
      resize();
      prefetchIntroJpegs(1, INTRO_PREROLL_FRAMES + 18);

      for (let attempt = 0; attempt < 4 && !cancelled; attempt += 1) {
        try {
          await fetchIntroJpeg(1);
          if (cancelled) return;

          const bakeW = bleed.width;
          const bakeH = bleed.height;

          bitmaps[0] = await bakeIntroFrameIndex(0, bakeW, bakeH, INTRO_FRAME_FIT_SCALE);
          if (cancelled) return;
          drawIdx(0, true);
          onFirstFrame();

          const prerollEnd = Math.min(INTRO_PREROLL_FRAMES - 1, INTRO_FRAME_COUNT - 1);
          await bakeIntroRangeParallel(
            bitmaps,
            1,
            prerollEnd,
            bakeW,
            bakeH,
            () => cancelled,
            INTRO_FRAME_FIT_SCALE,
          );
          if (cancelled) return;

          startedAt = performance.now();
          onPlaybackStart(startedAt);
          raf = requestAnimationFrame(tick);

          void bakeIntroRangeParallel(
            bitmaps,
            prerollEnd + 1,
            INTRO_FRAME_COUNT - 1,
            bakeW,
            bakeH,
            () => cancelled,
            INTRO_FRAME_FIT_SCALE,
          );
          return;
        } catch (err) {
          console.error("[desk intro] frame bake failed", err);
          await new Promise((r) => window.setTimeout(r, 400 * (attempt + 1)));
        }
      }
      if (!completedRef.current && !cancelled) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    };

    const onViewportChange = () => resize();
    window.addEventListener("resize", onViewportChange, { passive: true });
    window.visualViewport?.addEventListener("resize", onViewportChange, { passive: true });
    void boot();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onViewportChange);
      window.visualViewport?.removeEventListener("resize", onViewportChange);
      bitmaps.forEach((b) => b?.close());
    };
  }, [bleedRef, plateRef, onFirstFrame, onPlaybackStart, reduceMotion, INTRO_LAYOUT_REV]);
}

type DeskIntroCanvasProps = {
  screenTitle: string;
  welcomeText: string;
  onComplete: () => void;
};

export function DeskIntroCanvas({ screenTitle, welcomeText, onComplete }: DeskIntroCanvasProps) {
  const bleedRef = useRef<HTMLCanvasElement>(null);
  const plateRef = useRef<HTMLCanvasElement>(null);
  const [reduceMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playbackStartedAt, setPlaybackStartedAt] = useState<number | null>(null);
  const [frameVisible, setFrameVisible] = useState(false);
  const onPlaybackStart = useRef((t: number) => setPlaybackStartedAt(t)).current;
  const onFirstFrame = useRef(() => setFrameVisible(true)).current;
  const welcome = useFrameIntroWelcome(reduceMotion, AUTO_PLAY_MS, playbackStartedAt);

  useIntroCanvas(bleedRef, plateRef, onComplete, onPlaybackStart, onFirstFrame, reduceMotion);

  useEffect(() => {
    prefetchIntroJpegs(1, INTRO_PREROLL_FRAMES + 18);
  }, []);

  return (
    <div className="desk-intro-frame-stage" aria-hidden={false}>
      <div
        className="desk-intro-frame-media"
        style={{ opacity: frameVisible ? 1 : 0 }}
        aria-hidden
      >
        <canvas ref={bleedRef} className="desk-intro-frame-bleed" aria-hidden />
        <canvas ref={plateRef} className="desk-intro-frame-plate" aria-hidden />
      </div>
      <p ref={welcome.welcomeRef} className="desk-intro-welcome desk-intro-frame-welcome">
        {welcomeText}
      </p>
      <h1 className="sr-only">{screenTitle}</h1>
    </div>
  );
}