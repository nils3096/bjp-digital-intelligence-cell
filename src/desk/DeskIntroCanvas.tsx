import { useEffect, useRef, useState, type RefObject } from "react";
import {
  INTRO_FRAME_COUNT,
  INTRO_MASTER_HEIGHT,
  INTRO_MASTER_WIDTH,
  introFrameUrl,
} from "./deskIntroFrames";
import { useFrameIntroWelcome } from "./deskPortraitMotion";

const AUTO_PLAY_MS = 4_000;
const COMPLETE_HOLD_MS = 320;
/** Do not dismiss intro until the playhead can reach the last frame (slow CDN). */
const INTRO_MAX_WAIT_MS = 14_000;
/** Bake this many frames before starting the playhead (parallel workers). */
const INTRO_PREROLL_FRAMES = 48;
const INTRO_BAKE_WORKERS = 6;
/** ~40% smaller lotus vs full-bleed (centered draw + canvas elliptical feather). */
/** Display scale (0.6175 × 0.9 — extra 10% headroom against edge crop). */
const INTRO_CONTENT_SCALE = 0.55575;
/** Mild center crop when baking (uniform cover — trims outer frame padding only). */
const INTRO_BAKE_ZOOM = 1.06;
/** Ellipse focus vs content tile (5% past tile — fade outside lotus). */
const INTRO_MASK_FOCUS = 1.05;
/** Inner mask radius vs outer (fraction of outer ellipse half-height). */
const INTRO_MASK_INNER = 0.01;
/** Shift lotus tile up (fraction of viewport height) — tucks upper vignette edge. */
const INTRO_CONTENT_OFFSET_Y = -0.07;

type ViewportBuf = { bufW: number; bufH: number };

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
  canvas.style.width = "100%";
  canvas.style.height = "100%";
}

function maxBakedIndex(bitmaps: (ImageBitmap | undefined)[]): number {
  for (let i = INTRO_FRAME_COUNT - 1; i >= 0; i -= 1) {
    if (bitmaps[i]) return i;
  }
  return -1;
}

function frameIndexForElapsed(elapsedMs: number, maxBaked: number): number {
  if (elapsedMs <= 0) return 0;
  const capped = Math.max(0, maxBaked);
  if (elapsedMs >= AUTO_PLAY_MS) {
    return Math.min(INTRO_FRAME_COUNT - 1, capped);
  }
  const ideal = Math.floor((elapsedMs / AUTO_PLAY_MS) * INTRO_FRAME_COUNT);
  return Math.min(ideal, capped, INTRO_FRAME_COUNT - 1);
}

function contentBakeSize(bufW: number, bufH: number): { bakeW: number; bakeH: number } {
  return {
    bakeW: Math.max(1, Math.round(bufW * INTRO_CONTENT_SCALE)),
    bakeH: Math.max(1, Math.round(bufH * INTRO_CONTENT_SCALE)),
  };
}

function drawIntroFrame(
  ctx: CanvasRenderingContext2D,
  bmp: ImageBitmap,
  bufW: number,
  bufH: number,
): void {
  const dw = Math.round(bufW * INTRO_CONTENT_SCALE);
  const dh = Math.round(bufH * INTRO_CONTENT_SCALE);
  const dx = Math.round((bufW - dw) / 2);
  const dy = Math.round((bufH - dh) / 2 + bufH * INTRO_CONTENT_OFFSET_Y);
  ctx.clearRect(0, 0, bufW, bufH);
  ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height, dx, dy, dw, dh);
  applyIntroSoftMask(ctx, bufW, bufH, dy, dh);
}

/** Soft ellipse mask — focus slightly larger than tile so petals/stem are not clipped. */
function applyIntroSoftMask(
  ctx: CanvasRenderingContext2D,
  bufW: number,
  bufH: number,
  tileY: number,
  tileH: number,
): void {
  const cx = bufW * 0.5;
  const cy = tileY + tileH / 2;
  const tileHalfV = (bufH * INTRO_CONTENT_SCALE) / 2;
  const halfH = tileHalfV * INTRO_MASK_FOCUS;
  const aspect = (bufW / bufH) * 0.74 * INTRO_MASK_FOCUS;

  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  ctx.translate(cx, cy);
  ctx.scale(aspect, 1);
  ctx.translate(-cx, -cy);
  const g = ctx.createRadialGradient(cx, cy, halfH * INTRO_MASK_INNER, cx, cy, halfH);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.75, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.88, "rgba(255, 255, 255, 0.45)");
  g.addColorStop(0.97, "rgba(255, 255, 255, 0.08)");
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - bufW, cy - bufH, bufW * 2, bufH * 2);
  ctx.restore();
  ctx.globalCompositeOperation = "source-over";
}

const introJpegCache = new Map<number, Blob>();

async function fetchIntroJpeg(frameNumber: number): Promise<Blob> {
  const hit = introJpegCache.get(frameNumber);
  if (hit) return hit;
  const res = await fetch(introFrameUrl(frameNumber));
  if (!res.ok) throw new Error(`intro frame ${frameNumber}`);
  const blob = await res.blob();
  introJpegCache.set(frameNumber, blob);
  return blob;
}

function prefetchIntroJpegs(from: number, to: number): void {
  for (let n = from; n <= to; n += 1) {
    void fetchIntroJpeg(n).catch(() => undefined);
  }
}

async function bakeRangeParallel(
  bitmaps: (ImageBitmap | undefined)[],
  start: number,
  endInclusive: number,
  bakeW: number,
  bakeH: number,
  cancelled: () => boolean,
): Promise<void> {
  let next = start;
  const take = (): number => {
    if (next > endInclusive) return -1;
    const i = next;
    next += 1;
    return i;
  };
  const workers = Array.from({ length: INTRO_BAKE_WORKERS }, async () => {
    while (!cancelled()) {
      const i = take();
      if (i < 0) return;
      if (bitmaps[i]) continue;
      bitmaps[i] = await bakeFrameIndex(i, bakeW, bakeH);
    }
  });
  await Promise.all(workers);
}

async function bakeFrameIndex(index: number, bufW: number, bufH: number): Promise<ImageBitmap> {
  const n = index + 1;
  const blob = await fetchIntroJpeg(n);

  const decoded = await createImageBitmap(blob);
  const iw = decoded.width;
  const ih = decoded.height;
  let scale = Math.max(bufW / iw, bufH / ih) * INTRO_BAKE_ZOOM;
  let sw = bufW / scale;
  if (sw > iw) {
    scale = Math.max(bufW / iw, bufH / ih);
    sw = bufW / scale;
  }
  const sh = bufH / scale;
  const sx = Math.max(0, Math.round((iw - sw) / 2));
  const sy = Math.max(0, Math.round((ih - sh) / 2));
  const cw = Math.min(iw - sx, Math.round(sw));
  const ch = Math.min(ih - sy, Math.round(sh));
  const baked = await createImageBitmap(decoded, sx, sy, cw, ch, {
    resizeWidth: bufW,
    resizeHeight: bufH,
    resizeQuality: "high",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  decoded.close();
  return baked;
}

function pickBitmap(bitmaps: (ImageBitmap | undefined)[], idx: number): ImageBitmap | undefined {
  if (bitmaps[idx]) return bitmaps[idx];
  for (let d = 1; d < INTRO_FRAME_COUNT; d += 1) {
    if (idx - d >= 0 && bitmaps[idx - d]) return bitmaps[idx - d];
    if (bitmaps[idx + d]) return bitmaps[idx + d];
  }
  return undefined;
}

function useIntroCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  onComplete: () => void,
  onPlaybackStart: (startedAt: number) => void,
  reduceMotion: boolean,
): void {
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    completedRef.current = false;

    if (reduceMotion) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d", { alpha: true });
        void (async () => {
          if (!ctx) return;
          const vp = viewportBuffer(window.innerWidth, window.innerHeight);
          applyCanvasSize(canvas, vp);
          const { bakeW: bw, bakeH: bh } = contentBakeSize(vp.bufW, vp.bufH);
          const bmp = await bakeFrameIndex(INTRO_FRAME_COUNT - 1, bw, bh);
          drawIntroFrame(ctx, bmp, vp.bufW, vp.bufH);
          bmp.close();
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

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    let cancelled = false;
    const bitmaps: (ImageBitmap | undefined)[] = new Array(INTRO_FRAME_COUNT);
    let startedAt = 0;
    let completeAt = 0;
    let raf = 0;
    let lastBmpDrawn: ImageBitmap | undefined;
    let vp = viewportBuffer(window.innerWidth, window.innerHeight);
    const { bakeW, bakeH } = contentBakeSize(vp.bufW, vp.bufH);

    const resize = () => {
      vp = viewportBuffer(window.innerWidth, window.innerHeight);
      applyCanvasSize(canvas, vp);
      lastBmpDrawn = undefined;
    };

    const drawIdx = (idx: number) => {
      const bmp = pickBitmap(bitmaps, idx);
      if (!bmp || bmp === lastBmpDrawn) return;
      lastBmpDrawn = bmp;
      drawIntroFrame(ctx, bmp, vp.bufW, vp.bufH);
    };

    const tick = () => {
      if (cancelled || !startedAt) return;
      const elapsed = performance.now() - startedAt;
      const baked = maxBakedIndex(bitmaps);
      drawIdx(frameIndexForElapsed(elapsed, baked));

      const playheadDone = elapsed >= AUTO_PLAY_MS;
      const lastFrameReady = baked >= INTRO_FRAME_COUNT - 1;
      const timedOut = elapsed >= INTRO_MAX_WAIT_MS;

      if ((playheadDone && lastFrameReady) || timedOut) {
        drawIdx(Math.min(baked, INTRO_FRAME_COUNT - 1));
        if (!completeAt) completeAt = performance.now();
        if (!completedRef.current && performance.now() - completeAt >= COMPLETE_HOLD_MS) {
          completedRef.current = true;
          canvas.closest(".desk-intro-frame-stage")?.classList.add("is-leaving");
          window.setTimeout(() => onCompleteRef.current(), 360);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const boot = async () => {
      resize();
      prefetchIntroJpegs(1, 60);

      for (let attempt = 0; attempt < 4 && !cancelled; attempt += 1) {
        try {
          bitmaps[0] = await bakeFrameIndex(0, bakeW, bakeH);
          if (cancelled) return;
          drawIdx(0);

          const prerollEnd = Math.min(INTRO_PREROLL_FRAMES - 1, INTRO_FRAME_COUNT - 1);
          await bakeRangeParallel(bitmaps, 1, prerollEnd, bakeW, bakeH, () => cancelled);
          if (cancelled) return;

          prefetchIntroJpegs(prerollEnd + 2, INTRO_FRAME_COUNT);

          startedAt = performance.now();
          onPlaybackStart(startedAt);
          raf = requestAnimationFrame(tick);
          void bakeRangeParallel(
            bitmaps,
            prerollEnd + 1,
            INTRO_FRAME_COUNT - 1,
            bakeW,
            bakeH,
            () => cancelled,
          );
          return;
        } catch {
          await new Promise((r) => window.setTimeout(r, 400 * (attempt + 1)));
        }
      }
      if (!completedRef.current && !cancelled) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    void boot();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      bitmaps.forEach((b) => b?.close());
    };
  }, [canvasRef, onPlaybackStart, reduceMotion]);
}

type DeskIntroCanvasProps = {
  screenTitle: string;
  welcomeText: string;
  onComplete: () => void;
};

export function DeskIntroCanvas({ screenTitle, welcomeText, onComplete }: DeskIntroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduceMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playbackStartedAt, setPlaybackStartedAt] = useState<number | null>(null);
  const onPlaybackStart = useRef((t: number) => setPlaybackStartedAt(t)).current;
  const welcome = useFrameIntroWelcome(reduceMotion, AUTO_PLAY_MS, playbackStartedAt);

  useIntroCanvas(canvasRef, onComplete, onPlaybackStart, reduceMotion);

  useEffect(() => {
    prefetchIntroJpegs(1, 24);
  }, []);

  return (
    <div className="desk-intro-frame-stage" aria-hidden={false}>
      <div
        className="desk-intro-frame-media"
        style={{ opacity: playbackStartedAt === null ? 0 : 1 }}
        aria-hidden
      >
        <canvas ref={canvasRef} className="desk-intro-frame-canvas" aria-hidden />
      </div>
      <p ref={welcome.welcomeRef} className="desk-intro-welcome desk-intro-frame-welcome">
        {welcomeText}
      </p>
      <h1 className="sr-only">{screenTitle}</h1>
    </div>
  );
}