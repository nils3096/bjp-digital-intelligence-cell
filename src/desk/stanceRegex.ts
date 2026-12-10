const FAVOUR = /inaugurat|launch|boost|growth|win|victory|record|praise|success|landslide|development|welfare|benefit|शुभारंभ|विजय|विकास/i;
const AGAINST = /protest|critic|allege|scam|fail|controvers|slam|attack|oppose|row|probe|arrest|आक्षेप|निषेध|आलोचना/i;

/** Regex-only stance; used at ingest and as LLM fallback. */
export function stanceFromRegex(text: string): number {
  const fav = FAVOUR.test(text);
  const against = AGAINST.test(text);
  if (fav && against) return 3;
  if (fav) return 0;
  if (against) return 1;
  return 2;
}