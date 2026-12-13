import { useEffect, useRef } from "react";
import { ASSISTANT_FRAME_COUNT } from "./deskAssistantFrames";
import {
  ASSISTANT_PLAY_MS,
  assistantFrameIndexForElapsed,
  bakeAssistantFrameIndex,
  bakeAssistantRangeParallel,
  maxAssistantBakedIndex,
  pickAssistantBitmap,
  prefetchAssistantJpegs,
} from "./deskAssistantFrameRuntime";

const FAB_DRAW_PX = 84;
const FAB_PREROLL = 36;
const FAB_IDLE_MS = 30_000;
const FAB_CYCLE_MS = ASSISTANT_PLAY_MS + FAB_IDLE_MS;

function fabFrameIndex(elapsedMs: number, maxBaked: number): number {
  const phase = elapsedMs % FAB_CYCLE_MS;
  const capped = Math.max(0, maxBaked);
  if (phase >= ASSISTANT_PLAY_MS) {
    return Math.min(ASSISTANT_FRAME_COUNT - 1, capped);
  }
  return assistantFrameIndexForElapsed(phase, capped, ASSISTANT_PLAY_MS);
}

function fabBufferSize(): number {
  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2.5);
  return Math.max(1, Math.round(FAB_DRAW_PX * dpr));
}

export function DeskAssistantFabCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    prefetchAssistantJpegs(1, 40);
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!ctx) return;
    /* Frames are pre-baked to buffer size — 1:1 draw stays sharp (no CSS scale on hover). */
    ctx.imageSmoothingEnabled = false;

    let cancelled = false;
    const bitmaps: (ImageBitmap | undefined)[] = new Array(ASSISTANT_FRAME_COUNT);
    let raf = 0;
    let startedAt = 0;
    let lastBmp: ImageBitmap | undefined;
    let buf = fabBufferSize();
    let resizeTimer = 0;

    const resize = () => {
      const next = fabBufferSize();
      if (next === buf && canvas.width === buf) return;
      buf = next;
      canvas.width = buf;
      canvas.height = buf;
      canvas.style.width = `${FAB_DRAW_PX}px`;
      canvas.style.height = `${FAB_DRAW_PX}px`;
      lastBmp = undefined;
    };

    const scheduleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (startedAt && !cancelled) {
          const baked = maxAssistantBakedIndex(bitmaps);
          drawIdx(fabFrameIndex(performance.now() - startedAt, baked));
        }
      }, 220);
    };

    const drawIdx = (idx: number) => {
      const bmp = pickAssistantBitmap(bitmaps, idx);
      if (!bmp || bmp === lastBmp) return;
      lastBmp = bmp;
      ctx.clearRect(0, 0, buf, buf);
      if (bmp.width === buf && bmp.height === buf) {
        ctx.drawImage(bmp, 0, 0);
      } else {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bmp, 0, 0, buf, buf);
        ctx.imageSmoothingEnabled = false;
      }
    };

    const tick = () => {
      if (cancelled || !startedAt) return;
      const elapsed = performance.now() - startedAt;
      const baked = maxAssistantBakedIndex(bitmaps);
      drawIdx(fabFrameIndex(elapsed, baked));
      raf = requestAnimationFrame(tick);
    };

    const boot = async () => {
      resize();

      if (reduceMotion) {
        try {
          const bmp = await bakeAssistantFrameIndex(ASSISTANT_FRAME_COUNT - 1, buf, buf);
          ctx.drawImage(bmp, 0, 0, buf, buf);
          bmp.close();
        } catch {
          /* ring still visible */
        }
        return;
      }

      try {
        bitmaps[0] = await bakeAssistantFrameIndex(0, buf, buf);
        if (cancelled) return;
        drawIdx(0);

        const prerollEnd = Math.min(FAB_PREROLL - 1, ASSISTANT_FRAME_COUNT - 1);
        await bakeAssistantRangeParallel(bitmaps, 1, prerollEnd, buf, buf, () => cancelled);
        if (cancelled) return;

        startedAt = performance.now();
        raf = requestAnimationFrame(tick);
        void bakeAssistantRangeParallel(
          bitmaps,
          prerollEnd + 1,
          ASSISTANT_FRAME_COUNT - 1,
          buf,
          buf,
          () => cancelled,
        );
      } catch {
        /* fallback: empty canvas */
      }
    };

    void boot();
    window.addEventListener("resize", scheduleResize, { passive: true });

    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", scheduleResize);
      cancelAnimationFrame(raf);
      bitmaps.forEach((b) => b?.close());
    };
  }, []);

  return (
    <span className="desk-assist-fab-canvas-wrap" aria-hidden>
      <canvas ref={canvasRef} className="desk-assist-fab-canvas" />
    </span>
  );
}