/** Client-side caps so one tab cannot flood OpenAI / RSS when many users are online. */

/** Reuse session RSS snapshot this long before refetching (matches poll cadence). */
export const LIVE_NEWS_CACHE_TTL_MS = 12 * 60 * 1000;

/** Headlines tagged via LLM per feed refresh (rest stay regex-tagged). */
export const BACKGROUND_STANCE_HEADLINE_CAP = 28;

/** Manual “refresh feed” may tag a few more headlines once. */
export const MANUAL_REFRESH_STANCE_CAP = 36;

/** Parallel OpenAI stance batches per browser tab. */
export const STANCE_BATCH_CONCURRENCY = 2;