import { INTRO_FRAME_COUNT, INTRO_MASTER_WIDTH, INTRO_MASTER_HEIGHT, introFrameUrl } from "./deskIntroFrames";

export const INTRO_LOOP_MS = 4_000;
export const INTRO_BAKE_WORKERS = 6;
/** Master 16:9 size inside the viewport (lotus scale). Bleed fills the rest. */
export const INTRO_FRAME_FIT_SCALE = 0.7;

const introJpegCache = new Map<number, Blob>();

export function introFrameDestRect(
  bufW: number,
  bufH: number,
  iw: number,
  ih: number,
  fitScale = INTRO_FRAME_FIT_SCALE,
): { dx: number; dy: number; dw: number; dh: number } {
  const band = Math.max(0.38, Math.min(1.05, fitScale));
  const scale = Math.min(bufW / iw, bufH / ih) * band;
  const dw = Math.max(1, Math.round(iw * scale));
  const dh = Math.max(1, Math.round(ih * scale));
  const dx = Math.round((bufW - dw) / 2);
  const dy = Math.round((bufH - dh) / 2);
  return { dx, dy, dw, dh };
}

export function introPlateSize(
  bufW: number,
  bufH: number,
  fitScale = INTRO_FRAME_FIT_SCALE,
): { dw: number; dh: number } {
  return introFrameDestRect(bufW, bufH, INTRO_MASTER_WIDTH, INTRO_MASTER_HEIGHT, fitScale);
}

export async function fetchIntroJpeg(frameNumber: number): Promise<Blob> {
  const hit = introJpegCache.get(frameNumber);
  if (hit) return hit;
  const res = await fetch(introFrameUrl(frameNumber));
  if (!res.ok) throw new Error(`intro frame ${frameNumber}`);
  const blob = await res.blob();
  introJpegCache.set(frameNumber, blob);
  return blob;
}

export function prefetchIntroJpegs(from: number, to: number): void {
  const last = Math.min(INTRO_FRAME_COUNT, to);
  for (let n = from; n <= last; n += 1) {
    void fetchIntroJpeg(n).catch(() => undefined);
  }
}

/** Highest index with no gaps from frame 0 (playback must stay contiguous). */
export function maxContiguousBakedIndex(bitmaps: (ImageBitmap | undefined)[]): number {
  let i = 0;
  while (i < bitmaps.length && bitmaps[i]) i += 1;
  return i - 1;
}

export function maxIntroBakedIndex(bitmaps: (ImageBitmap | undefined)[]): number {
  return maxContiguousBakedIndex(bitmaps);
}

/** One-shot playhead (guest intro). */
export function introFrameIndexForElapsed(
  elapsedMs: number,
  maxBaked: number,
  playMs = INTRO_LOOP_MS,
): number {
  if (elapsedMs <= 0) return 0;
  const capped = Math.max(0, maxBaked);
  if (elapsedMs >= playMs) {
    return Math.min(INTRO_FRAME_COUNT - 1, capped);
  }
  const ideal = Math.floor((elapsedMs / playMs) * INTRO_FRAME_COUNT);
  return Math.min(ideal, capped, INTRO_FRAME_COUNT - 1);
}

/** Decode+scale the 16:9 JPEG only — bleed is composited at draw time (no per-frame blur). */
export async function bakeIntroFrameIndex(
  index: number,
  bufW: number,
  bufH: number,
  fitScale = INTRO_FRAME_FIT_SCALE,
): Promise<ImageBitmap> {
  const blob = await fetchIntroJpeg(index + 1);
  const { dw, dh } = introPlateSize(bufW, bufH, fitScale);
  return createImageBitmap(blob, {
    resizeWidth: dw,
    resizeHeight: dh,
    resizeQuality: "low",
  });
}

export function pickIntroBitmap(bitmaps: (ImageBitmap | undefined)[], idx: number): ImageBitmap | undefined {
  if (bitmaps[idx]) return bitmaps[idx];
  for (let d = 1; d < 8; d += 1) {
    if (idx - d >= 0 && bitmaps[idx - d]) return bitmaps[idx - d];
  }
  return undefined;
}

export async function bakeIntroRangeParallel(
  bitmaps: (ImageBitmap | undefined)[],
  start: number,
  endInclusive: number,
  bakeW: number,
  bakeH: number,
  cancelled: () => boolean,
  fitScale = INTRO_FRAME_FIT_SCALE,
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
      prefetchIntroJpegs(i + 2, i + 18);
      bitmaps[i] = await bakeIntroFrameIndex(i, bakeW, bakeH, fitScale);
    }
  });
  await Promise.all(workers);
}
