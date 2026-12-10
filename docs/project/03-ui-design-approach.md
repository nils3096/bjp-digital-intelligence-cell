# UI design approach

Works with `jira-backlog.docx` (DIC epics). Code lives in `src/desk`.

## What this app is

Internal desk tool for invited staff. Not a public site, not a campaign page, no SEO.

Product name on screen: **BJP Digital Intelligence Cell**. Maharashtra pilot is one **desk** among others, not a separate product name.

Out of scope: NWCT warehouse visuals, fulfilment rings, anything that posts or sends to social from the app.

## Terms (same as Jira)

- **Desk** — who you work as; credit pool boundary.
- **Group** — team on a desk.
- **Person** — invited user (admin issues email/mobile).
- **Area** — geography filter on Brief, Trends, and News tone. Not a desk.

## Stage 1 vs later

**Shipped in the shell today (E1 demo path):** ten tabs, portrait chrome, Brief intro, home feed, Brief / Trends / News tone, Controls rehearsal, login gate.

**Placeholder tabs:** Archive through Voice and Guide nav entries use a simple “not in this release” view. Fuller layouts sit in `deferredDeskViews` until DIC-6–11 land.

**Stage 2:** My speeches, my decisions, today’s recommendations (DIC-34) — not in nav yet.

Sign-in required for all tabs. No session → login gate. OTP on server later; SPA rehearses auth in storage.

---

## Look and feel

**Portrait theme (`desk-theme-portrait`)**

- Saffron–navy gradient behind the page; faint lotus marks in the field (decorative only).
- White cards on top; charts often sit in a dark navy frame.
- Active nav tab: saffron. Lotus mark in the brand block.

**Top bar (DIC-1)**

- Brand + lotus, **IST clock**, ten sections, language, auth.
- Desk switcher when the user has more than one desk (E2).
- Breaking ticker under the bar (EN / HI / MR).

**Brief intro (DIC-1-T2)**

- Full screen once on Morning brief: lotus animation + welcome line under the mark.
- Then fades to the home workspace. Skip animation if the user prefers reduced motion.

**Copy rules (DIC-1-T5)**

- Say brief, evidence, draft, approve, **Desk help**, **ask credits**.
- Do not say AI, chat, or GenAI in UI strings.

---

## Ten tabs — design intent

| Tab | Name | Now | Target UI (backlog) |
|-----|------|-----|---------------------|
| 0 | Morning brief | Intro, slideshow, live news column, stat tiles, Trending News donut, mood, ticker. Desk help FAB (hidden during intro). News panel for reader / open original (DIC-1-T6). | Same-day brief shell links to digest/alerts when backend is ready (OUT-01). |
| 1 | Topic trends | 14-day volume chart, Share Dynamics bars. | Drill-down shows window, counts, method (TRU-01). |
| 2 | News tone | Party pills, stance rows, story list. | Under 30 deduped items: thin evidence, no headline % (SNT-02). Real links only (DIC-5-T2). |
| 3 | Archive | Placeholder | Dated case; five blocks per topic (sentiment, stand, past, direction, opposition) with empty labels (DIC-6). |
| 4 | Figures | Placeholder | People cards on cases (DIC-7). |
| 5 | Watch | Placeholder | Burning topic, focus shift, opposition pressure, election issue (DIC-8). |
| 6 | Drafts | Placeholder; MFA approve dialog exists in shell | Six action types, queue, return/revise; approve one revision with MFA; no publish button (DIC-9). |
| 7 | Voice | Placeholder | TTS brief MR/HI/EN; refuse other desk and voice approve (DIC-10). |
| 8 | Controls | Admin directory rehearsal | Desks, groups, invites, credits; MCC toggle affects gov vs party (DIC-28). Non-admin sees refusal. |
| 9 | Guide | Placeholder | Step list matching pilot script (DIC-11, E6). |

**Shared filters (DIC-12):** area + topic on Brief, Trends, News tone. Constituency when owner supplies seats. Same time window when comparing geo levels (SNT-01).

**E1 design sign-off:** sponsor walks Brief → Trends → News tone without workaround slides.

---

## Layout (Brief)

```
┌──────────────────────────────────────────────────┐
│ bar: brand · IST · nav · desk · lang · auth      │
│ ticker                                           │
├──────────────────────────────────────────────────┤
│ [first visit] lotus + welcome → dismiss          │
├──────────────────────────────────────────────────┤
│ slideshow  |  live news (wide screens side by side) │
│ chapter: filters · tiles · donut · mood         │
│ news panel overlay · desk help FAB               │
└──────────────────────────────────────────────────┘
```

Below ~860px, slideshow and news stack.

Page head can show flash messages and stale-feed note.

---

## Components

| Piece | Notes |
|-------|--------|
| `.desk-box` | White card; hero variant has saffron top edge |
| `.desk-vnews` | Scrolling headlines; opens `DeskNewsPanel` |
| `.desk-topic-chart` | Donut + legend; click → story list |
| `.desk-trends-share-chart` | Week compare bars, delta in points |
| `.desk-chart-frame` | Navy background for line/bar charts |
| `.desk-flag` | Chips: stale, thin evidence, draft state |
| `.desk-ctx` | One footer block where scope needs saying (e.g. mood card) |
| `.desk-assist-fab` | Lotus ring; opens Desk help |
| Dialogs | Auth, story pick, MFA approve |
| `LoginGateView` | Block content until signed in |

Theme via CSS variables / tenant config later (DIC-62 second tenant).

---

## Typography

Nirmala UI, Noto Sans Devanagari, system fallback. Body ~16px. Chapter titles ~22–26px. Intro welcome sized so the line fits on a typical laptop. Tabular numbers on charts.

Devanagari line-height at least 1.5.

---

## UX habits

1. One context footer per view where it helps; don’t repeat under every chart.
2. Honest empty states: thin evidence, feed updating, “no recorded stand”, etc.
3. Compare and primary actions aligned right on brief cards.
4. Publisher links open reader or new tab — never fake news URLs (DIC-48).
5. Desk help shows credits and refuses when out or signed out.
6. Pilot fixtures label numbers as **sample** until live ingest (E6).
7. Government desk visibly locked for dual-hat users; campaign drafts hidden when MCC on (E2).

---

## Language and voice (E4)

MR / HI / EN in UI and brief playback. Translation shown as translation when used; raw clearance gets one-click original (LNG-01, LNG-02). Voice follows same grants as typing.

---

## Accessibility

- `focus-visible` rings on controls
- Chart `aria-label` + visible legend
- Keyboard nav and filters
- Intro welcome visible; sr-only `h1` still carries full hero title for screen readers

---

## PO deliverables

1. SPA at three widths: Brief home (with intro), Trends, News tone.
2. Theme sample for Maharashtra + schema for another tenant.
3. Copy in `src/desk/i18n/` (EN, HI, MR), including intro welcome.
4. Guide tab wired to E6 script when DIC-11 ships.
5. Must-ID trace sheet (DIC-70-T3) — design only signs E1 screens; rest tracked in Jira.

---

*Aligns with current `desk-theme-portrait` shell and DIC-E1 chrome stories in `jira-backlog.docx`.*