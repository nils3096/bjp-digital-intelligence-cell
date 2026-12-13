import { useEffect, useRef, useState } from "react";
import {
  demographicsAiErrorMessage,
  demographicsAiReady,
  streamDemographicsAiSummary,
} from "./demographicsAi";
import { readDemographicsSummaryCache } from "./demographicsAiCache";
import { useDesk } from "./deskStore";
import { deskAsset } from "./siteUrl";
import { DemographicsAiSummaryBody } from "./DemographicsAiSummaryBody";

type Props = {
  districtName: string | null;
  assemblyAcNo?: number | null;
  scopeLabel: string;
  title: string;
  loadingLabel: string;
  unavailable: string;
  quotaError: string;
  networkError: string;
  refreshLabel: string;
  partyHistoryLink: string;
  partyHistoryLinkState: string;
  sectionHeadings: readonly string[];
};

function BriefSkeleton() {
  return (
    <div className="desk-mh-brief-skeleton" aria-hidden>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="desk-mh-brief-skeleton-row">
          <span className="desk-mh-brief-skeleton-num">{String(i + 1).padStart(2, "0")}</span>
          <div className="desk-mh-brief-skeleton-lines">
            <span className="desk-mh-brief-skeleton-label" />
            <span className="desk-mh-brief-skeleton-line" />
            <span className="desk-mh-brief-skeleton-line desk-mh-brief-skeleton-line--short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MaharashtraDemographicsAiPanel({
  districtName,
  assemblyAcNo = null,
  scopeLabel,
  title,
  loadingLabel,
  unavailable,
  quotaError,
  networkError,
  refreshLabel,
  partyHistoryLink,
  partyHistoryLinkState,
  sectionHeadings,
}: Props) {
  const { locale, session, openAuth, openPartyHistory } = useDesk();
  const ready = demographicsAiReady();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const runGen = useRef(0);
  const headingKey = sectionHeadings.join("\u001f");

  useEffect(() => {
    if (!session) {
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
    const cached =
      tick > 0 ? null : readDemographicsSummaryCache(locale, districtName, sectionHeadings, assemblyAcNo);
    setText(cached ?? "");
    setLoading(!cached);
    setError(null);

    let streamed = "";
    void streamDemographicsAiSummary(
      locale,
      districtName,
      sectionHeadings,
      (chunk) => {
        if (gen !== runGen.current) return;
        streamed += chunk;
        setText(streamed);
      },
      controller.signal,
      { skipCache: tick > 0, assemblyAcNo },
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
  }, [session, ready, unavailable, quotaError, networkError, locale, districtName, assemblyAcNo, tick, headingKey, sectionHeadings]);

  const historyCta = districtName
    ? partyHistoryLink.replace("{scope}", scopeLabel)
    : partyHistoryLinkState;

  const animateKey = `${locale}-${districtName ?? "state"}-${assemblyAcNo ?? "district"}-${tick}-${headingKey}`;

  return (
    <section className="desk-mh-brief" aria-labelledby="desk-mh-brief-title">
      <h3 className="desk-mh-brief-title" id="desk-mh-brief-title">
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
            <>
              <p className="desk-mh-brief-loading" aria-live="polite">
                {loadingLabel}
              </p>
              <BriefSkeleton />
            </>
          ) : null}
          {error ? <p className="desk-mh-brief-error">{error}</p> : null}
          {text ? (
            <DemographicsAiSummaryBody
              text={text}
              sectionHeadings={sectionHeadings}
              typewriter={!loading}
              animateKey={animateKey}
            />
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
          disabled={loading}
        >
          {refreshLabel}
        </button>
        <button
          type="button"
          className="desk-mh-brief-btn desk-mh-brief-btn--history"
          onClick={() => {
            if (!session) {
              openAuth();
              return;
            }
            openPartyHistory(districtName);
          }}
        >
          {historyCta}
        </button>
      </footer>
    </section>
  );
}