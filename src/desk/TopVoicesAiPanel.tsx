import { useEffect, useMemo, useRef, useState } from "react";
import type { PartyVoice } from "./data/parties/types";
import { useDesk } from "./deskStore";
import { deskAsset } from "./siteUrl";
import {
  demographicsAiErrorMessage,
  demographicsAiReady,
  streamTopVoicesAiSummary,
} from "./topVoicesAi";

type Props = {
  scopeLabel: string;
  scopeKey: string;
  voices: readonly PartyVoice[];
  title: string;
  loadingLabel: string;
  unavailable: string;
  quotaError: string;
  networkError: string;
  refreshLabel: string;
};

function bulletsFromSummary(text: string): string[] {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const bullets = lines
    .map((l) => (l.startsWith("- ") ? l.slice(2).trim() : l))
    .filter(Boolean);
  return bullets.length ? bullets : lines;
}

export function TopVoicesAiPanel({
  scopeLabel,
  scopeKey,
  voices,
  title,
  loadingLabel,
  unavailable,
  quotaError,
  networkError,
  refreshLabel,
}: Props) {
  const { locale, session, openAuth } = useDesk();
  const ready = demographicsAiReady();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const runGen = useRef(0);
  const voiceKey = voices.map((v) => v.id).join(",");

  useEffect(() => {
    if (!session || !voices.length) {
      setText("");
      setError(null);
      setLoading(false);
      return;
    }
    if (!ready) {
      setError(unavailable.trim() ? unavailable : null);
      setText("");
      setLoading(false);
      return;
    }
    const gen = ++runGen.current;
    const controller = new AbortController();
    setText("");
    setLoading(true);
    setError(null);
    let streamed = "";
    void streamTopVoicesAiSummary(
      locale,
      voices,
      scopeKey,
      (chunk) => {
        if (gen !== runGen.current) return;
        streamed += chunk;
        setText(streamed);
      },
      controller.signal,
      { skipCache: tick > 0 },
    ).then((result) => {
      if (gen !== runGen.current) return;
      setLoading(false);
      if (!result.ok) {
        const msg = demographicsAiErrorMessage(result.reason, {
          unavailable,
          quota: quotaError,
          network: networkError,
        });
        setError(msg.trim() ? msg : null);
      }
    });
    return () => controller.abort();
  }, [
    session,
    ready,
    unavailable,
    quotaError,
    networkError,
    locale,
    scopeKey,
    voiceKey,
    voices,
    tick,
  ]);

  const bullets = useMemo(() => bulletsFromSummary(text), [text]);

  return (
    <section className="desk-mh-brief desk-mh-brief--voices" aria-labelledby="desk-mh-voices-ai-title">
      <h3 className="desk-mh-brief-title" id="desk-mh-voices-ai-title">
        {title}
      </h3>
      <div className={`desk-mh-brief-notebook${session && loading && !text ? " is-loading" : ""}`}>
        <div className="desk-mh-brief-notebook-sheet">
          <img
            className="desk-mh-brief-notebook-bg"
            src={deskAsset("mh-summary-notebook.png")}
            alt=""
            decoding="async"
            aria-hidden
          />
          <div className="desk-mh-brief-notebook-copy desk-mh-brief-content">
            <p className="desk-mh-brief-scope desk-mh-notebook-scope">{scopeLabel}</p>
            {!session && unavailable.trim() ? (
              <p className="desk-mh-brief-muted">{unavailable}</p>
            ) : null}
            {session && loading && !text ? (
              <p className="desk-mh-brief-loading" aria-live="polite">
                {loadingLabel}
              </p>
            ) : null}
            {error ? <p className="desk-mh-brief-error">{error}</p> : null}
            {bullets.length > 0 ? (
              <ul className="desk-mh-manifesto-copy-list" aria-live="polite">
                {bullets.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
      <footer className="desk-mh-brief-toolbar">
        <button
          type="button"
          className="desk-mh-brief-btn desk-mh-brief-btn--refresh"
          onClick={() => {
            if (!session) {
              openAuth();
              return;
            }
            setTick((t) => t + 1);
          }}
          disabled={loading || !voices.length}
        >
          {refreshLabel}
        </button>
      </footer>
    </section>
  );
}