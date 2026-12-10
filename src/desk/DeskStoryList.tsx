import { useEffect } from "react";
import { createPortal } from "react-dom";
import { SOURCE_KINDS } from "./fixtures";
import { isLiveStoryHref, type Observation } from "./pilot/evidence";
import { useDesk } from "./deskStore";

export type StoryListSpec = {
  rows: Observation[];
  /** Custom dialog title; when omitted, uses sentiment list title + stance. */
  title?: string;
  stance?: number;
};

export function DeskStoryList({ spec, onClose }: { spec: StoryListSpec | null; onClose: () => void }) {
  const { bundle, digit } = useDesk();
  const v = bundle.view;

  useEffect(() => {
    if (!spec) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spec, onClose]);

  if (!spec) return null;

  const title =
    spec.title ??
    v.sentimentListTitle
      .replace("{n}", digit(spec.rows.length))
      .replace("{stance}", bundle.stances[spec.stance ?? 0] ?? "");
  const anyLive = spec.rows.some((row) => isLiveStoryHref(row.href));

  return createPortal(
    <>
      <button type="button" className="desk-news-backdrop" aria-label={bundle.close} onClick={onClose} />
      <aside className="desk-news-panel desk-story-panel" role="dialog" aria-modal="true" aria-labelledby="desk-story-list-title">
        <div className="desk-story-head">
          <div className="desk-news-top">
            <h2 id="desk-story-list-title">{title}</h2>
            <button type="button" className="desk-news-close" onClick={onClose}>
              {bundle.close}
            </button>
          </div>
          {!anyLive && <p className="desk-story-wait desk-story-wait--panel">{v.sentimentLinkWhenLive}</p>}
        </div>
        <ol className="desk-story-items">
          {spec.rows.map((row) => {
            const ki = SOURCE_KINDS.indexOf(row.k as (typeof SOURCE_KINDS)[number]);
            const kind = ki >= 0 ? bundle.sourceKinds[ki]! : row.k;
            const topic = bundle.topics[row.t] ?? "";
            const headline = row.headline ?? (row.city !== "—" ? `${topic} · ${row.city}` : topic);
            const live = isLiveStoryHref(row.href);
            return (
              <li key={row.dedupGroup} className="desk-story-item">
                <strong>{headline}</strong>
                <small>
                  {row.sourceName || kind}
                  {row.city !== "—" ? ` · ${row.city}` : ""}
                </small>
                {live ? (
                  <a className="desk-story-open" href={row.href!} target="_blank" rel="noopener noreferrer">
                    {v.sentimentOpenOriginal}
                  </a>
                ) : anyLive ? (
                  <p className="desk-story-wait">{v.sentimentLinkWhenLive}</p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </aside>
    </>,
    document.querySelector(".desk-app-wrap") ?? document.body,
  );
}
