import type { JourneyLine } from "../bjpMaharashtraJourney";
import type { DeskLocale } from "../../i18n";

/** Static leader roster for Top Voices (per party file). */
export type PartyLeader = {
  id: string;
  photo: string;
  photoPos?: string;
  name: JourneyLine;
  role: JourneyLine;
  wikiHref: string;
  /** Google News RSS search query per desk locale. */
  rssQuery: Record<DeskLocale, string>;
};

/** Runtime row after RSS + quote extraction. */
export type PartyVoice = {
  id: string;
  photo: string;
  photoPos?: string;
  isoDate: string;
  name: JourneyLine;
  role: JourneyLine;
  quote: JourneyLine;
  date: JourneyLine;
  brief: JourneyLine;
  articleHref: string;
  articleTitle: JourneyLine;
  sourceName: string;
  wikiHref: string;
};

/** Per-party Top Voices config — swap `activeParty.ts` to point at another pack. */
export type PartyVoicePack = {
  id: string;
  label: JourneyLine;
  leaders: readonly PartyLeader[];
};