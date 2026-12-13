import { ASSISTANT_FRAME_COUNT, assistantFrameUrl } from "./deskAssistantFrames";

export const ASSISTANT_PLAY_MS = 4_000;
export const ASSISTANT_BAKE_ZOOM = 1.06;
export const ASSISTANT_BAKE_WORKERS = 6;

const assistantJpegCache = new Map<number, Blob>();

export async function fetchAssistantJpeg(frameNumber: number): Promise<Blob> {
  const hit = assistantJpegCache.get(frameNumber);
  if (hit) return hit;
  const res = await fetch(assistantFrameUrl(frameNumber));
  if (!res.ok) throw new Error(`assistant frame ${frameNumber}`);
  const blob = await res.blob();
  assistantJpegCache.set(frameNumber, blob);
  return blob;
}

export function prefetchAssistantJpegs(from: number, to: number): void {
  for (let n = from; n <= to; n += 1) {
    void fetchAssistantJpeg(n).catch(() => undefined);
  }
}

export function maxAssistantBakedIndex(bitmaps: (ImageBitmap | undefined)[]): number {
  for (let i = ASSISTANT_FRAME_COUNT - 1; i >= 0; i -= 1) {
    if (bitmaps[i]) return i;
  }
  return -1;
}

export function assistantFrameIndexForElapsed(
  elapsedMs: number,
  maxBaked: number,
  playMs = ASSISTANT_PLAY_MS,
): number {
  if (elapsedMs <= 0) return 0;
  const capped = Math.max(0, maxBaked);
  if (elapsedMs >= playMs) {
    return Math.min(ASSISTANT_FRAME_COUNT - 1, capped);
  }
  const ideal = Math.floor((elapsedMs / playMs) * ASSISTANT_FRAME_COUNT);
  return Math.min(ideal, capped, ASSISTANT_FRAME_COUNT - 1);
}

export async function bakeAssistantFrameIndex(
  index: number,
  bufW: number,
  bufH: number,
  bakeZoom = ASSISTANT_BAKE_ZOOM,
): Promise<ImageBitmap> {
  const n = index + 1;
  const blob = await fetchAssistantJpeg(n);

  const decoded = await createImageBitmap(blob);
  const iw = decoded.width;
  const ih = decoded.height;
  let scale = Math.max(bufW / iw, bufH / ih) * bakeZoom;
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

export function pickAssistantBitmap(
  bitmaps: (ImageBitmap | undefined)[],
  idx: number,
): ImageBitmap | undefined {
  if (bitmaps[idx]) return bitmaps[idx];
  for (let d = 1; d < ASSISTANT_FRAME_COUNT; d += 1) {
    if (idx - d >= 0 && bitmaps[idx - d]) return bitmaps[idx - d];
    if (bitmaps[idx + d]) return bitmaps[idx + d];
  }
  return undefined;
}

export async function bakeAssistantRangeParallel(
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
  const workers = Array.from({ length: ASSISTANT_BAKE_WORKERS }, async () => {
    while (!cancelled()) {
      const i = take();
      if (i < 0) return;
      if (bitmaps[i]) continue;
      bitmaps[i] = await bakeAssistantFrameIndex(i, bakeW, bakeH);
    }
  });
  await Promise.all(workers);
}