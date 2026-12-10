import { siteUrl } from "./siteUrl";

export const INTRO_FRAME_COUNT = 150;

/** 1080p masters — Lanczos upscale from originals (watermark unchanged). */
export const INTRO_FRAME_PRESET = "1080" as const;
export const INTRO_MASTER_WIDTH = 1920;
export const INTRO_MASTER_HEIGHT = 1080;
const INTRO_FRAME_EXT = "jpg";

export const INTRO_FRAME_DIR = siteUrl(`desk/intro-frames-${INTRO_FRAME_PRESET}`);

export function introFrameUrl(frameNumber: number): string {
  const n = Math.max(1, Math.min(INTRO_FRAME_COUNT, Math.floor(frameNumber)));
  return `${INTRO_FRAME_DIR}/frame_${String(n).padStart(3, "0")}.${INTRO_FRAME_EXT}`;
}