import { siteUrl } from "./siteUrl";

export const ASSISTANT_FRAME_COUNT = 150;

export const ASSISTANT_FRAME_PRESET = "1080" as const;
export const ASSISTANT_MASTER_WIDTH = 1920;
export const ASSISTANT_MASTER_HEIGHT = 1080;
const ASSISTANT_FRAME_EXT = "jpg";

export const ASSISTANT_FRAME_DIR = siteUrl(`desk/assistant-frames-${ASSISTANT_FRAME_PRESET}`);

export function assistantFrameUrl(frameNumber: number): string {
  const n = Math.max(1, Math.min(ASSISTANT_FRAME_COUNT, Math.floor(frameNumber)));
  return `${ASSISTANT_FRAME_DIR}/frame_${String(n).padStart(3, "0")}.${ASSISTANT_FRAME_EXT}`;
}