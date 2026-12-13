import { useCallback, useEffect, useRef, useState } from "react";
import {
  BJP_MH_JOURNEY,
  bjpJourneyFoot,
  bjpJourneyTitle,
} from "./data/bjpMaharashtraJourney";
import { useDesk } from "./deskStore";
import { deskAsset } from "./siteUrl";

const SPIN_MS = 900;
const FOCUS_MS = 480;
const HOLD_MS = 2400;
const SHRINK_MS = 420;
const CARD_STEP = 38;
/** Open on Jana Sangh (1951) so 1947 sits to the left. */
const OPEN_INDEX = 1;

function journeyCardOpacity(distance: number): number {
  if (distance === 0) return 1;
  if (distance === 1) return 0.8;
  if (distance === 2) return 0.6;
  if (distance === 3) return 0.5;
  return 0;
}

type Phase = "spin" | "focus" | "hold" | "shrink";

type Props = {
  onClose: () => void;
};

function WheatMark({ flip }: { flip?: boolean }) {
  return (
    <svg className={`desk-mh-journey-wheat${flip ? " is-flip" : ""}`} viewBox="0 0 28 52" aria-hidden>
      <path
        fill="#c9a227"
        d="M14 50c-1.2-8-1.2-16 0-24 1.2 8 1.2 16 0 24Z"
      />
      <ellipse fill="#e4c35a" cx="14" cy="8" rx="5.2" ry="7" />
      <ellipse fill="#d4a82e" cx="8" cy="16" rx="4.6" ry="6.4" transform="rotate(-28 8 16)" />
      <ellipse fill="#d4a82e" cx="20" cy="16" rx="4.6" ry="6.4" transform="rotate(28 20 16)" />
      <ellipse fill="#c49218" cx="7.2" cy="26" rx="4.2" ry="6" transform="rotate(-32 7.2 26)" />
      <ellipse fill="#c49218" cx="20.8" cy="26" rx="4.2" ry="6" transform="rotate(32 20.8 26)" />
      <ellipse fill="#e8cc6a" cx="14" cy="20" rx="4.8" ry="6.6" />
      <ellipse fill="#b8860b" cx="14" cy="32" rx="4.4" ry="6.2" />
    </svg>
  );
}

function JourneyCardFace({
  yearLabel,
  badge,
  title,
  foot,
  seatsLabel,
}: {
  yearLabel: string;
  badge: string;
  title: string;
  foot: string;
  seatsLabel?: string;
}) {
  return (
    <div className="desk-mh-journey-face">
      <img className="desk-mh-journey-face-plate" src={deskAsset("journey-card-plate.jpg")} alt="" />
      <img className="desk-mh-journey-face-logo" src={deskAsset("party-bjp.png")} alt="" />
      <p className="desk-mh-journey-card-year">
        <WheatMark />
        <span>{yearLabel}</span>
        <WheatMark flip />
      </p>
      <p className="desk-mh-journey-face-badge">{badge}</p>
      <p className="desk-mh-journey-card-copy">{title}</p>
      {seatsLabel ? (
        <p className="desk-mh-journey-face-chip">
          <svg className="desk-mh-journey-face-chip-ico" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="currentColor"
              d="M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h8.07a6.7 6.7 0 0 1-.07-1 6 6 0 0 1 2.24-4.7C10.3 13.1 9.2 13 8 13Zm8 0c-.7 0-1.53.08-2.4.24A6 6 0 0 1 18 19h4v-2.5C22 14.17 17.33 13 16 13Z"
            />
          </svg>
          <span className="desk-mh-journey-face-chip-rule" />
          {seatsLabel}
        </p>
      ) : null}
      {foot ? <p className="desk-mh-journey-face-foot">{foot}</p> : null}
    </div>
  );
}

export function BjpMaharashtraJourneyPanel({ onClose }: Props) {
  const { locale, digit, bundle } = useDesk();
  const v = bundle.view.mahaNagar;
  const total = BJP_MH_JOURNEY.length;
  const [index, setIndex] = useState(OPEN_INDEX);
  const [phase, setPhase] = useState<Phase>("focus");
  const [dir, setDir] = useState<1 | -1>(1);
  const [playing, setPlaying] = useState(true);
  const reduceRef = useRef(false);
  const indexRef = useRef(0);
  indexRef.current = index;

  useEffect(() => {
    reduceRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const goTo = useCallback((next: number, direction: 1 | -1) => {
    const current = indexRef.current;
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped === current) {
      setPhase("focus");
      setPlaying(true);
      return;
    }
    setDir(direction);
    setIndex(clamped);
    setPhase(reduceRef.current ? "hold" : "spin");
    setPlaying(true);
  }, [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goTo(indexRef.current + 1, 1);
      if (e.key === "ArrowLeft") goTo(indexRef.current - 1, -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, onClose]);

  useEffect(() => {
    if (!playing) return;
    const last = index >= total - 1;
    const reduce = reduceRef.current;
    const wait = reduce
      ? HOLD_MS
      : phase === "spin"
        ? SPIN_MS
        : phase === "focus"
          ? FOCUS_MS
          : phase === "hold"
            ? HOLD_MS
            : SHRINK_MS;

    const t = window.setTimeout(() => {
      if (reduce) {
        if (last) {
          setPlaying(false);
          return;
        }
        setDir(1);
        setIndex((i) => i + 1);
        return;
      }
      if (phase === "spin") {
        setPhase("focus");
        return;
      }
      if (phase === "focus") {
        setPhase("hold");
        return;
      }
      if (phase === "hold") {
        if (last) {
          setPlaying(false);
          setPhase("focus");
          return;
        }
        setPhase("shrink");
        return;
      }
      setDir(1);
      setIndex((i) => i + 1);
      setPhase("spin");
    }, wait);
    return () => window.clearTimeout(t);
  }, [playing, phase, index, total]);

  const progress = ((index + (phase === "shrink" ? 1 : phase === "hold" ? 0.7 : 0.3)) / total) * 100;

  return (
    <section
      className={`desk-mh-journey desk-mh-journey--deck${dir < 0 ? " is-reverse" : ""}`}
      aria-labelledby="desk-mh-journey-title"
      aria-live="polite"
    >
      <header className="desk-mh-journey-bar">
        <div className="desk-mh-journey-bar-copy">
          <h3 id="desk-mh-journey-title" className="desk-mh-journey-kicker">
            {v.partyHistoryJourneyTitle}
          </h3>
          <p className="desk-mh-journey-count">
            {v.partyHistoryJourneyProgress
              .replace("{n}", digit(String(index + 1)))
              .replace("{total}", digit(String(total)))}
          </p>
        </div>
        <div className="desk-mh-journey-controls">
          <button
            type="button"
            className="desk-mh-journey-ctrl"
            onClick={() => goTo(index - 1, -1)}
            disabled={index === 0}
          >
            {v.partyHistoryJourneyPrev}
          </button>
          <button
            type="button"
            className="desk-mh-journey-ctrl desk-mh-journey-ctrl--play"
            onClick={() => {
              if (!playing && index >= total - 1) {
                goTo(0, 1);
                return;
              }
              setPlaying((p) => !p);
            }}
          >
            {!playing && index >= total - 1
              ? v.partyHistoryJourneyReplay
              : playing
                ? v.partyHistoryJourneyPause
                : v.partyHistoryJourneyPlay}
          </button>
          <button
            type="button"
            className="desk-mh-journey-ctrl"
            onClick={() => goTo(index + 1, 1)}
            disabled={index >= total - 1}
          >
            {v.partyHistoryJourneyNext}
          </button>
          <button type="button" className="desk-mh-journey-ctrl desk-mh-journey-ctrl--close" onClick={onClose}>
            {v.partyHistoryJourneyClose}
          </button>
        </div>
      </header>

      <div className="desk-mh-journey-progress" aria-hidden>
        <span className="desk-mh-journey-progress-fill" style={{ width: `${Math.min(100, progress)}%` }} />
      </div>
      <div className="desk-mh-journey-watermark" aria-hidden>
        <span className="desk-mh-journey-watermark-3d">
          {digit(String(BJP_MH_JOURNEY[index]!.year))}
        </span>
      </div>

      <div className="desk-mh-journey-stage">
        <div
          className={`desk-mh-journey-deck is-${phase}`}
          data-dir={dir}
          style={{ ["--mh-turn" as string]: String(-index * CARD_STEP) }}
        >
          {BJP_MH_JOURNEY.map((item, i) => {
            const distance = Math.abs(i - index);
            const far = distance > 3;
            const yearLabel = digit(String(item.year));
            const title = bjpJourneyTitle(item, locale);
            const foot = bjpJourneyFoot(item, locale);
            const seatsLabel =
              item.seats != null
                ? v.partyHistoryJourneySeats.replace("{n}", digit(String(item.seats)))
                : undefined;
            return (
              <article
                key={item.year}
                className={`desk-mh-journey-card${i === index ? " is-active" : ""}${far ? " is-off" : ""}`}
                style={{
                  ["--mh-slot" as string]: `${i * CARD_STEP}deg`,
                  zIndex: 20 - distance,
                  opacity: journeyCardOpacity(distance),
                }}
                aria-hidden={i !== index}
                onClick={() => {
                  if (i === index || far) return;
                  goTo(i, i > index ? 1 : -1);
                }}
              >
                <JourneyCardFace
                  yearLabel={yearLabel}
                  badge={v.partyHistoryJourneyMilestone}
                  title={title}
                  foot={foot}
                  seatsLabel={seatsLabel}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
