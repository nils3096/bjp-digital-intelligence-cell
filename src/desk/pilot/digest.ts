import { ALERT_LATENCY_MINUTES, DIGEST_DEADLINE_HOUR, SAMPLE_LABEL } from "./maharashtra";

export type DigestStatus = {
  label: typeof SAMPLE_LABEL;
  digestAvailable: boolean;
  digestDeadline: string;
  alertAvailable: boolean;
  crossingAt: string;
  detectedAt: string;
  deliveredAt: string;
  stale: boolean;
  lastGoodIngest: string;
};

export function digestStatus(now: Date, stale: boolean, crossingSeeded = true): DigestStatus {
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const h = ist.getHours();
  const m = ist.getMinutes();
  const digestAvailable = h > DIGEST_DEADLINE_HOUR || (h === DIGEST_DEADLINE_HOUR && m >= 0);
  const minutesSinceCrossing = (h - 6) * 60 + (m - 10);
  const alertAvailable = crossingSeeded && minutesSinceCrossing >= 0 && minutesSinceCrossing <= ALERT_LATENCY_MINUTES + 60;

  return {
    label: SAMPLE_LABEL,
    digestAvailable,
    digestDeadline: `${String(DIGEST_DEADLINE_HOUR).padStart(2, "0")}:00 IST`,
    alertAvailable,
    crossingAt: "06:10 IST",
    detectedAt: crossingSeeded ? "06:12 IST" : "—",
    deliveredAt: alertAvailable ? "06:55 IST" : "—",
    stale,
    lastGoodIngest: stale ? "05:40 IST" : "06:58 IST",
  };
}