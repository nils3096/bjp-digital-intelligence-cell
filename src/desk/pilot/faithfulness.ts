const FORBIDDEN_PATTERNS = [
  /\b(shall|must|will)\s+(ban|arrest|allocate|announce)\b/i,
  /\b(आदेश|निर्देश)\s*[:：]/,
  /\bdirective\b/i,
  /\bquote:\s*["']/i,
  /"[^"]{120,}"/,
];

const SUPPORTED_MARKERS = [/\bST1\b/, /\bPA1\b/, /\bOP1\b/];

export type FaithfulnessResult = { pass: boolean; unsupported: string[] };

export function validateFaithfulness(text: string, base: string): FaithfulnessResult {
  const unsupported: string[] = [];
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.test(text)) unsupported.push(pat.source);
  }
  if (text.length > base.length * 1.8 && !SUPPORTED_MARKERS.some((m) => m.test(text))) {
    unsupported.push("unsupported-expansion");
  }
  return { pass: unsupported.length === 0, unsupported };
}