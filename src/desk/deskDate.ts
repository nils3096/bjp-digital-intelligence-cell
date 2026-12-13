/** Calendar date for desk filters (IST), `YYYY-MM-DD`. */
export function deskCalendarYmd(now = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}