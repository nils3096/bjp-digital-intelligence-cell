import { CASES, DRAFT_ACTIONS, SOURCE_URLS } from "./fixtures";
import { geoLabel } from "./geo";
import { scopeOptions } from "./selectors";
import { useDesk } from "./deskStore";

export function Box({
  children,
  hero,
  revealDelay,
  className,
}: {
  children: React.ReactNode;
  hero?: boolean;
  revealDelay?: 1 | 2 | 3;
  className?: string;
}) {
  const delay = revealDelay ? ` desk-reveal-d${revealDelay}` : "";
  const extra = className ? ` ${className}` : "";
  return (
    <article className={`desk-box desk-reveal${delay}${hero ? " hero" : ""}${extra}`}>
      {children}
    </article>
  );
}

export function Flag({ children }: { children: React.ReactNode }) {
  return <span className="desk-flag">{children}</span>;
}

export function Note({ children }: { children: React.ReactNode }) {
  return <div className="desk-note">{children}</div>;
}

export function Bar({
  name,
  value,
  max,
  color,
  suffix,
  format,
}: {
  name: string;
  value: number;
  max: number;
  color: string;
  suffix: string;
  format: (n: number) => string;
}) {
  return (
    <div className="desk-bars">
      <b>{name}</b>
      <div className="desk-track">
        <div className="desk-fill" style={{ width: `${(100 * value) / Math.max(max, 1)}%`, background: color }} />
      </div>
      <span>
        {format(value)} {suffix}
      </span>
    </div>
  );
}

export function Ctx({ text }: { text: string }) {
  return <div className="desk-ctx">{text}</div>;
}

export function SrcLink({ caseIndex, sourceIndex }: { caseIndex: number; sourceIndex: number }) {
  const { bundle } = useDesk();
  const url = SOURCE_URLS[caseIndex]?.[sourceIndex];
  const c = bundle.cases[caseIndex] ?? CASES[caseIndex];
  const label = c?.sources[sourceIndex]?.[2] ?? "source";
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label} ↗
    </a>
  );
}

export function GeoControls({ withTopic = true }: { withTopic?: boolean }) {
  const { g, topicIndex, setG, setTopicIndex, scope, bundle } = useDesk();
  const m = bundle;
  const scopeOpts = scopeOptions(scope);
  return (
    <div className="desk-act">
      <label>
        {m.view.geo}{" "}
        <select value={g} onChange={(e) => setG(e.target.value)}>
          {scopeOpts.map((o) => (
            <option key={o} value={o}>
              {geoLabel(o, m)}
            </option>
          ))}
        </select>
      </label>
      {withTopic && (
        <label>
          {m.view.topic}{" "}
          <select value={topicIndex} onChange={(e) => setTopicIndex(Number(e.target.value))}>
            <option value={-1}>{m.allTopics}</option>
            {m.topics.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

export function CaseTabs() {
  const { ci, setCi, bundle } = useDesk();
  return (
    <div className="desk-act">
      <label>
        {bundle.view.event}{" "}
        <select value={ci} onChange={(e) => setCi(Number(e.target.value))}>
          {bundle.topics.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function draftKindOptions(bundle: ReturnType<typeof useDesk>["bundle"], kinds: readonly string[]) {
  return kinds.map((k) => {
    const i = DRAFT_ACTIONS.indexOf(k as (typeof DRAFT_ACTIONS)[number]);
    return { value: k, label: i >= 0 ? bundle.draftActions[i]! : k };
  });
}