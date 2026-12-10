import { useEffect, useState } from "react";
import { num } from "./format";
import type { DeskLocale } from "./i18n";
import { useDesk } from "./deskStore";

const LOCALE_TAG: Record<DeskLocale, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export function formatIstTime(locale: DeskLocale, western: boolean, at = new Date()): string {
  const raw = new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: locale === "en",
  }).format(at);
  return western ? raw : num(raw, false);
}

export function DeskIstClock() {
  const { locale, bundle } = useDesk();
  const western = bundle.useWesternDigits;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = formatIstTime(locale, western, now);

  return (
    <time className="desk-ist-clock" dateTime={now.toISOString()} aria-label={`${bundle.istAriaLabel} ${time}`}>
      <span className="desk-ist-clock-time">{time}</span>
      <span className="desk-ist-clock-tz">{bundle.istAbbr}</span>
    </time>
  );
}