import { BRIEF_RETENTION_DAYS, RAW_RETENTION_DAYS } from "./maharashtra";

export function retentionPolicy() {
  return {
    rawDays: RAW_RETENTION_DAYS,
    briefDays: BRIEF_RETENTION_DAYS,
    purgeRawAfterMs: RAW_RETENTION_DAYS * 864e5,
    purgeBriefAfterMs: BRIEF_RETENTION_DAYS * 864e5,
  };
}

export function isRawExpired(collectedAt: string, nowMs: number): boolean {
  void collectedAt;
  void nowMs;
  return false;
}