export type SummaryBodyBlock = { kind: "paragraph" | "bullet"; text: string };

function escRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeHeadingLine(line: string): string {
  return line
    .trim()
    .replace(/^\*\*|\*\*$/g, "")
    .replace(/:$/, "")
    .trim()
    .toLowerCase();
}

/** Normalize markdown headings and inline bold titles into line-based sections. */
function normalizeSummaryText(text: string, headings: readonly string[]): string {
  let out = text.trim();
  for (const heading of headings) {
    out = out.replace(new RegExp(`\\*\\*\\s*${escRe(heading)}\\s*\\*\\*`, "gi"), `\n\n${heading}\n`);
  }
  out = out.replace(/\s*\*\*([^*]+)\*\*\s*/g, "\n\n$1\n");
  out = out.replace(/\n{3,}/g, "\n\n");
  return out.trim();
}

function findHeadingLines(raw: string, headings: readonly string[]): { heading: string; lineIndex: number }[] {
  const lines = raw.split("\n");
  const found: { heading: string; lineIndex: number }[] = [];
  for (const heading of headings) {
    const want = heading.toLowerCase();
    const lineIndex = lines.findIndex((line) => normalizeHeadingLine(line) === want);
    if (lineIndex >= 0) found.push({ heading, lineIndex });
  }
  found.sort((a, b) => a.lineIndex - b.lineIndex);
  return found;
}

function isEmptyBody(body: string): boolean {
  const t = body.trim();
  return !t || t === "-" || /^[-•–—]\s*$/.test(t);
}

/** Split section body into paragraphs and bullet lines for layout. */
export function splitSummaryBody(body: string): SummaryBodyBlock[] {
  const trimmed = body.trim();
  if (!trimmed || isEmptyBody(trimmed)) return [];

  const lines = trimmed
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== "-" && !/^[-•–—]\s*$/.test(l));

  if (lines.length === 0) return [];

  const bulletLines = lines.filter((l) => /^[-•–—]\s+/.test(l));
  if (bulletLines.length > 0) {
    const blocks: SummaryBodyBlock[] = [];
    for (const line of lines) {
      if (/^[-•–—]\s+/.test(line)) {
        const text = line.replace(/^[-•–—]\s+/, "").trim();
        if (text) blocks.push({ kind: "bullet", text });
      } else if (line.length > 0) {
        blocks.push({ kind: "paragraph", text: line });
      }
    }
    return blocks;
  }

  const inlineBullets = trimmed.split(/\s+-\s+(?=\S)/);
  if (inlineBullets.length >= 3 && trimmed.includes(" - ")) {
    return inlineBullets
      .map((part, index) => {
        const text = part.trim().replace(/^[-•–—]\s+/, "").trim();
        if (!text || text === "-") return null;
        const kind: SummaryBodyBlock["kind"] =
          index === 0 && !/^[-•–—]/.test(part) ? "paragraph" : "bullet";
        return { kind, text };
      })
      .filter((row): row is SummaryBodyBlock => row !== null);
  }

  if (lines.length <= 1) {
    return [{ kind: "paragraph", text: trimmed.replace(/\s+/g, " ") }];
  }

  return lines.map((line) => ({ kind: "paragraph" as const, text: line }));
}

/** Split AI demographics summary into titled sections (headings must match prompt / i18n). */
export function parseDemographicsAiSummary(
  text: string,
  headings: readonly string[],
): { heading: string; body: string }[] {
  const raw = normalizeSummaryText(text, headings);
  if (!raw) return [];

  const marks = findHeadingLines(raw, headings);
  if (!marks.length) return [{ heading: "", body: raw }];

  const lines = raw.split("\n");
  const sections: { heading: string; body: string }[] = [];

  for (let i = 0; i < marks.length; i++) {
    const { heading, lineIndex } = marks[i]!;
    const nextLine = marks[i + 1]?.lineIndex ?? lines.length;
    const bodyLines = lines.slice(lineIndex + 1, nextLine);
    const body = bodyLines.join("\n").trim();
    sections.push({ heading, body });
  }

  return sections;
}