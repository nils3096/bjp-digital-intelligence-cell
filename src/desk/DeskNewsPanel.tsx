import { useEffect, useMemo, useRef, useState } from "react";
import {
  deskArticleFrameUrl,
  embedModesForHref,
  openArticleReaderWindow,
  type ArticleEmbedMode,
} from "./articleEmbed";
import { isGoogleNewsRssArticle, resolvePublisherHref } from "./publisherHref";
import { isLiveStoryHref } from "./pilot/evidence";
import { useDesk } from "./deskStore";

function safePublisherHref(href: string | undefined): string | null {
  if (!href) return null;
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function frameSrc(href: string, mode: ArticleEmbedMode): string {
  return mode === "proxy" ? deskArticleFrameUrl(href) : href;
}

function sameOriginFrameFailed(frame: HTMLIFrameElement): boolean {
  try {
    const doc = frame.contentDocument;
    if (!doc?.body) return false;
    const text = doc.body.innerText.trim();
    if (/^(Missing url|Invalid url|Unsupported protocol|Blocked host|Could not load publisher page\.|Not an HTML page)/.test(text)) {
      return true;
    }
    return /Redirect notice/i.test(doc.title || "") || /invalid web address/i.test(text);
  } catch {
    return false;
  }
}

export function DeskNewsPanel() {
  const { newsOpen, closeNews, bundle, openCase, go } = useDesk();
  const v = bundle.view;
  const [canonicalHref, setCanonicalHref] = useState<string | undefined>(() => newsOpen?.href);
  const [attempt, setAttempt] = useState(0);
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const live = Boolean(newsOpen && isLiveStoryHref(canonicalHref ?? newsOpen.href));

  const modes = useMemo(
    () => (canonicalHref ? embedModesForHref(canonicalHref) : []),
    [canonicalHref],
  );
  const mode = modes[attempt] ?? null;
  const frameUrl = useMemo(() => {
    if (!canonicalHref || !mode) return null;
    return frameSrc(canonicalHref, mode);
  }, [canonicalHref, mode]);

  useEffect(() => {
    if (!newsOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeNews();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newsOpen, closeNews]);

  useEffect(() => {
    if (!newsOpen?.href) {
      setCanonicalHref(undefined);
      return;
    }
    setAttempt(0);
    setEmbedLoaded(false);
    setEmbedFailed(false);
    setCanonicalHref(newsOpen.href);

    let cancelled = false;
    void (async () => {
      let href = newsOpen.href!;
      if (isGoogleNewsRssArticle(href)) href = await resolvePublisherHref(href);
      const safe = safePublisherHref(href);
      if (!cancelled && safe) setCanonicalHref(safe);
    })();

    return () => {
      cancelled = true;
    };
  }, [newsOpen?.href]);

  const onFrameLoad = () => {
    const frame = frameRef.current;
    if (!frame) return;

    const failed = sameOriginFrameFailed(frame);
    if (failed && attempt + 1 < modes.length) {
      setAttempt((n) => n + 1);
      setEmbedLoaded(false);
      setEmbedFailed(false);
      return;
    }

    setEmbedLoaded(true);
    setEmbedFailed(failed);
  };

  if (!newsOpen) return null;

  const openHref = canonicalHref ?? newsOpen.href;
  const showEmbed = frameUrl && !embedFailed;
  const panelClass = frameUrl ? "desk-news-panel desk-news-panel--embed" : "desk-news-panel";

  return (
    <>
      <button type="button" className="desk-news-backdrop" aria-label={bundle.close} onClick={closeNews} />
      <aside className={panelClass} role="dialog" aria-modal="true" aria-labelledby="desk-news-title">
        <div className="desk-news-top">
          <span className="desk-flag">{v.latestNewsTitle}</span>
          <button type="button" className="desk-news-close" onClick={closeNews}>
            {bundle.close}
          </button>
        </div>
        {newsOpen.img && !frameUrl ? <img className="desk-news-img" src={newsOpen.img} alt="" /> : null}
        {newsOpen.date ? <p className="eyebrow">{newsOpen.date}</p> : null}
        <h2 id="desk-news-title" className={frameUrl ? "desk-news-title--embed" : undefined}>
          {newsOpen.title}
        </h2>

        {frameUrl ? (
          <div className="desk-news-embed">
            {showEmbed ? (
              <>
                {!embedLoaded ? <p className="desk-news-embed-loading">{v.newsOpenBody}</p> : null}
                <iframe
                  ref={frameRef}
                  key={`${frameUrl}::${attempt}`}
                  className="desk-news-iframe"
                  title={newsOpen.title}
                  src={frameUrl}
                  referrerPolicy="no-referrer-when-downgrade"
                  onLoad={onFrameLoad}
                />
              </>
            ) : (
              <div className="desk-news-embed-fallback">
                <p className="desk-news-body">{v.newsEmbedBlockedBody}</p>
              </div>
            )}
            {embedFailed ? <p className="desk-news-embed-hint is-warn">{v.newsEmbedFailed}</p> : null}
          </div>
        ) : (
          newsOpen.body.split("\n\n").map((para) => (
            <p key={para.slice(0, 40)} className="desk-news-body">
              {para}
            </p>
          ))
        )}

        <div className="desk-act desk-act--news">
          {live ? (
            <>
              {openHref ? (
                <button
                  type="button"
                  className="primary"
                  onClick={() => openArticleReaderWindow(openHref, newsOpen.title)}
                >
                  {v.newsOpenReader}
                </button>
              ) : null}
              <a className={openHref ? "secondary" : "primary"} href={openHref} target="_blank" rel="noopener noreferrer">
                {v.sentimentOpenOriginal}
              </a>
            </>
          ) : newsOpen.caseIndex != null ? (
            <button
              type="button"
              className="primary"
              onClick={() => {
                openCase(newsOpen.caseIndex!);
                closeNews();
              }}
            >
              {v.archiveAllSources}
            </button>
          ) : (
            <button type="button" className="primary" onClick={() => (go(newsOpen.page), closeNews())}>
              {bundle.pages[newsOpen.page]}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}