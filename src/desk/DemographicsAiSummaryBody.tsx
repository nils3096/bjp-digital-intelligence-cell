import { useMemo } from "react";
import { TypewriterText, usePrefersReducedMotion } from "./DeskAnimate";
import {
  parseDemographicsAiSummary,
  splitSummaryBody,
  type SummaryBodyBlock,
} from "./demographicsAiFormat";

type Props = {
  text: string;
  sectionHeadings: readonly string[];
  /** False while streaming — show live text; true when complete — chained typewriter. */
  typewriter: boolean;
  animateKey: string;
  variant?: "notebook" | "history";
  sectionEmptyLabel?: string;
};

function chainDelays(sections: { heading: string; body: string }[]) {
  const titleChar = 22;
  const bodyChar = 14;
  let delay = 120;
  return sections.map((row) => {
    const headingDelay = delay;
    delay += 180 + row.heading.length * titleChar;
    const bodyDelay = delay;
    delay += 120 + row.body.length * bodyChar;
    return { ...row, headingDelay, bodyDelay };
  });
}

function SectionBlocks({
  blocks,
  typewriter,
  bodyDelay = 0,
  showCursor,
}: {
  blocks: SummaryBodyBlock[];
  typewriter: boolean;
  bodyDelay?: number;
  showCursor?: boolean;
}) {
  const bullets = blocks.filter((b) => b.kind === "bullet");
  const paragraphs = blocks.filter((b) => b.kind === "paragraph");

  return (
    <>
      {paragraphs.map((block, index) => (
        <p key={`p-${index}`} className="desk-mh-brief-section-p">
          {typewriter ? (
            <TypewriterText text={block.text} charMs={14} delayMs={bodyDelay} />
          ) : (
            block.text
          )}
          {showCursor && index === paragraphs.length - 1 && bullets.length === 0 ? (
            <span className="desk-mh-notebook-cursor" aria-hidden />
          ) : null}
        </p>
      ))}
      {bullets.length > 0 ? (
        <ul className="desk-mh-brief-list">
          {bullets.map((block, index) => (
            <li key={`b-${index}`}>
              {typewriter ? (
                <TypewriterText text={block.text} charMs={14} delayMs={bodyDelay + index * 40} />
              ) : (
                block.text
              )}
              {showCursor && index === bullets.length - 1 ? (
                <span className="desk-mh-notebook-cursor" aria-hidden />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

type ChainedSection = { heading: string; body: string; headingDelay: number; bodyDelay: number };

function HistorySummaryBody({
  sections,
  typewriter,
  animateKey,
  chained,
  sectionEmptyLabel,
}: {
  sections: { heading: string; body: string }[];
  typewriter: boolean;
  animateKey: string;
  chained: ChainedSection[];
  sectionEmptyLabel?: string;
}) {
  const rows = typewriter ? chained : sections;

  return (
    <div className="desk-mh-brief-sections desk-mh-brief-sections--history" key={animateKey}>
      {rows.map((row, index) => {
        const blocks = splitSummaryBody(row.body);
        const bodyDelay = typewriter ? chained[index]!.bodyDelay : 0;
        const headingDelay = typewriter ? chained[index]!.headingDelay : 0;
        return (
          <article key={`${row.heading}-${index}`} className="desk-mh-brief-section">
            {row.heading ? (
              <header className="desk-mh-brief-section-head">
                <span className="desk-mh-brief-section-num">{String(index + 1).padStart(2, "0")}</span>
                <h4 className="desk-mh-brief-section-title">
                  {typewriter ? (
                    <TypewriterText text={row.heading} charMs={22} delayMs={headingDelay} />
                  ) : (
                    row.heading
                  )}
                </h4>
              </header>
            ) : null}
            <div className="desk-mh-brief-section-body">
              {blocks.length === 0 && sectionEmptyLabel ? (
                <p className="desk-mh-brief-muted">{sectionEmptyLabel}</p>
              ) : (
                <SectionBlocks
                  blocks={blocks}
                  typewriter={typewriter}
                  bodyDelay={bodyDelay}
                  showCursor={!typewriter && index === sections.length - 1}
                />
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function DemographicsAiSummaryBody({
  text,
  sectionHeadings,
  typewriter,
  animateKey,
  variant = "notebook",
  sectionEmptyLabel,
}: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const sections = useMemo(
    () => parseDemographicsAiSummary(text, sectionHeadings),
    [text, sectionHeadings],
  );
  const chained = useMemo(() => chainDelays(sections), [sections]);
  const structured = sections.some((s) => s.heading);
  const playType = typewriter && !reduceMotion;

  if (variant === "history" && structured) {
    return (
      <HistorySummaryBody
        sections={sections}
        typewriter={playType}
        animateKey={animateKey}
        chained={chained}
        sectionEmptyLabel={sectionEmptyLabel}
      />
    );
  }

  if (!structured) {
    if (playType) {
      return (
        <p className="desk-mh-notebook-prose" key={animateKey}>
          <TypewriterText text={text} charMs={14} delayMs={80} />
        </p>
      );
    }
    return (
      <p className="desk-mh-notebook-prose desk-mh-notebook-prose--live">
        {text}
        <span className="desk-mh-notebook-cursor" aria-hidden />
      </p>
    );
  }

  if (!playType) {
    return (
      <div className="desk-mh-notebook-blocks" key={animateKey}>
        {sections.map((row, index) => (
          <article key={`${row.heading}-${index}`} className="desk-mh-notebook-block">
            {row.heading ? <h4 className="desk-mh-notebook-topic">{row.heading}</h4> : null}
            <p className="desk-mh-notebook-point">
              <span className="desk-mh-notebook-bullet" aria-hidden>
                •
              </span>
              {row.body.replace(/\n+/g, " ")}
              {!typewriter && index === sections.length - 1 ? (
                <span className="desk-mh-notebook-cursor" aria-hidden />
              ) : null}
            </p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="desk-mh-notebook-blocks" key={animateKey}>
      {chained.map((row, index) => (
        <article key={`${row.heading}-${index}`} className="desk-mh-notebook-block">
          {row.heading ? (
            <h4 className="desk-mh-notebook-topic">
              <TypewriterText text={row.heading} charMs={22} delayMs={row.headingDelay} />
            </h4>
          ) : null}
          <p className="desk-mh-notebook-point">
            <span className="desk-mh-notebook-bullet" aria-hidden>
              •
            </span>
            <TypewriterText text={row.body.replace(/\n+/g, " ")} charMs={14} delayMs={row.bodyDelay} />
          </p>
        </article>
      ))}
    </div>
  );
}