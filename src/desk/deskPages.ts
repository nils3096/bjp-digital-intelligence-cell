/** Indices aligned with `bundle.pages` / `VIEWS` in DeskViews.tsx */
export const DESK_PAGE_DEMOGRAPHICS = 0;
export const DESK_PAGE_TRENDING_SENTIMENTS = 1;
export const DESK_PAGE_TOPICS_STAND = 4;
export const DESK_PAGE_PARTY_HISTORY = 5;
export const DESK_PAGE_OPPOSITION = 6;
export const DESK_PAGE_MEETING_PREP = 7;

/** Shown as “Under development” until live data/UI ships. */
export const DESK_UNDER_DEVELOPMENT_PAGES = new Set<number>([
  DESK_PAGE_TRENDING_SENTIMENTS,
  DESK_PAGE_TOPICS_STAND,
  DESK_PAGE_OPPOSITION,
  DESK_PAGE_MEETING_PREP,
]);