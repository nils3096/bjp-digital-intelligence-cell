# Jira backlog — BJP Digital Intelligence Cell

Internal web app (`src/desk`). Jira project **DIC**. Epic → Story → Task.

Stuff here stays backlog until the board says otherwise. What’s in git is rehearsal only. If a story says server-backed, that’s what closes it.

**Don’t build:** scrape publishers, fake article links, public signup, social login, “view as” without real IAM, or anything that posts/sends from the app (see platform PDF section 2).

Owner PDF: `BJP_Platform_Requirements`. ACC-06 and ACC-07 are waived for pilot — note in E0, don’t ticket.

---

## Nav vs code (today)

| Tab | Title | Code | Shell today |
|-----|-------|------|-------------|
| Brief | Morning brief | `DeskPromo`, `DeskHomeFeed`, `HomeView`, charts, ticker | Lotus intro + welcome, slideshow, live news column, donut, mood |
| Trends | Topic trends | `TrendsView`, `DeskTrendsShareChart` | Line chart + Share Dynamics bars |
| Sentiment | News tone | `SentimentView`, `DeskStoryList` | Stance rows → story list; real URLs only |
| Archive–Voice | — | `DevelopingView` | Placeholder (fuller views in `deferredDeskViews`) |
| Controls | Controls & log | `DeskDirectoryAdmin` (admin) | Directory rehearsal in browser storage |
| Guide | Presentation guide | placeholder | Step script exists deferred |

Not signed in → login gate on all tabs.

**Naming for IAM tickets**

- **Desk** — who you work as + ask-credit pool.
- **Group** — team on a desk.
- **Person** — invited user (email/mobile from admin).
- **Area** — geography filter on Brief/Trends/Sentiment, not a desk.

---

## DIC-E0 — Program alignment

Sign-off before we call numbers “live”.

- **DIC-0** Owner signs Must vs later on the PDF; list ACC-06/07 waivers.
- **DIC-0-T1** Role matrix: desk, group, clearance (drop old view-as demo).
- **DIC-0-T2** Owner checklist: platforms, 15–25 themes, seat names, party/alliance snapshot + dates.
- **DIC-0-T3** Legal ok on each ingest source. No scrape.
- **DIC-0-T4** Product name everywhere: **BJP Digital Intelligence Cell** (Maharashtra is a desk, not the product name).

---

## DIC-E1 — Desk shell (10 tabs)

Header, nav, and the three pages we demo. Fixtures are fine here — not “ingest done.”

**Chrome**

- **DIC-1** Portrait background, lotus marks, IST under brand, two-row header, ten tabs. No NWCT warehouse look.
- **DIC-1-T1** Breaking ticker, EN / HI / MR.
- **DIC-1-T2** Lotus intro on Brief only (welcome line under mark); respect reduced motion.
- **DIC-1-T3** Slideshow captions full-bleed; no slide numbers; road slide looks like roads.
- **DIC-1-T4** Language switch without jumping layout.
- **DIC-1-T5** Desk help on Brief: need sign-in + credits; refuse otherwise. Say “Desk help” / “ask credits”, not AI.
- **DIC-1-T6** News side panel: reader + open original; hide help FAB while intro is up.

**Brief, Trends, Sentiment**

- **DIC-3** Morning brief: feed row, stat tiles, Trending News donut → stories, mood, link to Trends. Same-day brief shell ties to OUT-01 once backend is there.
- **DIC-3-T1** Donut legend; thin slices labeled; no double % on lead slice.
- **DIC-3-T2** Compare/nav buttons on the right; one context footer on mood card.
- **DIC-4** Trends: daily volume chart + Share Dynamics bars. TRU-01 when drill-down shows window, counts, method.
- **DIC-4-T1** Share chart: legend, story count, delta in points.
- **DIC-5** News tone: party pills, stance rows, compare. SNT-02 for thin evidence (&lt;30 → no headline %).
- **DIC-5-T1** Rows open deduped list by group.
- **DIC-5-T2** Open original only for real http(s) links.
- **DIC-12** Shared area + topic filters on all three; add constituency when owner gives seat list. SNT-01: same window/method when comparing geo levels.

**Other tabs**

- **DIC-6** Archive: dated case, five evidence blocks per topic. TOP-01, TOP-02 (stand register separate from drafts).
- **DIC-7** Figures: people cards tied to cases.
- **DIC-8** Watch: burning topic, focus shift, opposition pressure, election issue rules. WCH-01–03.
- **DIC-9** Drafts: six action types from PDF section 8; submit queue; no publish/send from app. GDE-01, GDE-02, GDE-03.
- **DIC-10** Voice: brief playback MR/HI/EN; refuse cross-desk and voice approve. VOI-01, VOI-02.
- **DIC-11** Guide: walkthrough matches §14 demo steps.

Until those ship, **DevelopingView** stays; wire `deferredDeskViews` when ready.

**E1 done:** walk Brief → Trends → News tone without apologizing. Rest can stay open.

---

## DIC-E2 — Directory, invites, credits

Server IAM. Browser `localStorage` is demo only.

- **DIC-20** CRUD desks: name, monthly credits, per-person cap. ACC-01.
- **DIC-21** Groups on each desk (dropdown on row). Wing pins for nine lenses; Mahila/Yuva pilot. ACC-04.
- **DIC-22** Invite: name, email/mobile, role, desk(s), group.
- **DIC-23** Sign-in OTP from cell; works on second device after logout.
- **DIC-24** Disable person; keep at least one admin per desk.
- **DIC-25** Switch desk → re-check grants.
- **DIC-26** Add state/unit desks from Controls (area filters stay separate).
- **DIC-27** Every API: person + desk + action + resource. JWT/BFF. N10. ACC-03 brief vs raw on same link.
- **DIC-28** Dual-hat: party desk works, government desk locked. MCC hides campaign drafts for gov login; resource wording warning. ACC-05, ELC-01, ELC-02, PIL-02.
- **DIC-29** National observer: read MH, cannot approve. N1.
- **DIC-30** Drafts on server with revisions.
- **DIC-31** Approve exact revision with MFA. SEC-01, N2.
- **DIC-32** Audit trail for edits and approvals. AUD-01.
- **DIC-33** Block other desk’s draft by URL or voice. ACC-02.
- **DIC-34** My speeches / decisions / recommendations — Stage 2, grant-scoped.

Tasks: DIC-20-T1 schema; DIC-23-T1 real OTP; DIC-27-T1 middleware tests; DIC-30-T1 draft states; DIC-31-T1 MFA on approve.

---

## DIC-E3 — Ingest and links

Real feeds from allowlist. One story = one real publisher URL.

- **DIC-40** Allowlist ingest only. SRC-01. Reject rolls, contact graphs, covert feeds. SEC-02, N9.
- **DIC-41** Tag provenance, dedupe syndication once per group. SRC-02.
- **DIC-42** Five blocks on topic page + empty labels. SRC-03 on citizen excerpts (aggregate default).
- **DIC-43** Under 30 deduped items → thin evidence, hide headline score. N8.
- **DIC-44** Stale watermark, retry, fix counts after recovery. OPS-02.
- **DIC-45** International only through pilot gate. INT-01, PIL-03.
- **DIC-46** Owner’s 15–25 themes + party/alliance snapshot by date. SRC-04, PIL-01.
- **DIC-47** Store headline + href; open publisher from News tone.
- **DIC-48** Demo data never uses fake TOI/IE URLs.

Tasks: DIC-40-T1 legal per source; DIC-40-T2 scheduler; DIC-47-T1 persist links; DIC-42-T1 empty senior direction; DIC-46-T1 tenant regions/cities.

---

## DIC-E4 — Voice, assist, digests

App works at zero credits; TTS and assist spend the pool.

- **DIC-50** TTS brief in three languages; thin-evidence caveats in audio.
- **DIC-51** Voice can’t fetch another desk’s draft; no voice approval.
- **DIC-52** Faithfulness check before queue. TRU-02, N5.
- **DIC-53** Assist on server with citations; keys off the SPA.
- **DIC-54** Credit ledger matches Controls.
- **DIC-55** Digest by 07:00 IST; crossing alert within 60 min. OPS-01, PIL-04.
- **DIC-56** Optional email digest, same numbers as UI.

Language: Devanagari + English input; translation labels; raw readers get one-click original. LNG-01, LNG-02.

---

## DIC-E5 — Hardening

- **DIC-60** Retention: 90d raw, 2y briefs/approvals. OPS-03.
- **DIC-61** Pen-test fixes before prod.
- **DIC-62** Second tenant from config.
- **DIC-63** §14 demo on controlled clock.
- **DIC-64** Boundary tests N1–N10.
- **DIC-65** Runbook: digest, stale feed, OTP, credits out.

---

## DIC-E6 — Pilot script (§14)

MH is a desk in the script. Fixture numbers say “sample” until owner swaps data.

1. 07:00 digest + burning topic times  
2. 07:05 two regions, five blocks  
3. 07:10 Nagpur 29 items, thin evidence  
4. 07:15 voice blocked on other city draft  
5. 07:20 brief audio in MR/HI/EN  
6. 07:30–45 draft → MFA approve  
7. 07:50 MCC on, gov desk locked  
8. 08:00 wing lead blocked on other city  
9. 08:10 stale feed then recover  
10. News tone list + live open original  

---

## DIC-E7 — Docs and config

- **DIC-70-T1** Config export: desks, groups, regions, cities, roles, topics, MCC, credits, wing pins.
- **DIC-70-T2** Arch diagram: IAM + ingest href.
- **DIC-70-T3** Must-ID trace sheet with pass/waiver.
- **DIC-70-T4** Steering deck — PO gate only.

---

## Jira import notes

- Epic link on each story.
- Label PDF ids when useful (`PDF-ACC-01`).
- SPA merge ≠ pilot done.

**Order:** E0 → E1 → E2 → E3, then E4 when credits exist, E5 last, E6 when ingest is real, E7 ongoing.

---

## Old SPD → DIC

| Old | New |
|-----|-----|
| SPD-E0 | DIC-E0 |
| SPD-E1 | DIC-E1 |
| SPD-2 social login | dropped — use DIC-22/23 OTP |
| SPD-11 Controls | DIC-20–26 + MCC in E2/E3 |
| SPD-E2–E3 | DIC-E2–E3 |
| SPD-E4–E7 | DIC-E4–E7 |

*Dec 2025. Matches `03-ui-design-approach.md` and current portrait shell.*