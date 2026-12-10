# Client demos — full product showcase (every meeting)

**Companion:** `technical-e2e-implementation-plan.md` (build order) · this doc (client visibility).  
**Status:** **Plan only** — adopt with scorecard + slides first; in-app badges and stubs are optional later.

---

## Why we use this approach (not “new features next demo”)

### What goes wrong with phased reveal

When D1 = UI only, D2 = login, D3 = ingest, **recurring demos** often produce:

| Client reaction | Cause |
|-----------------|--------|
| “Is that all we get so far?” | Only a **slice** of the contract is visible. |
| “Where is AI / SSO / digest?” | High-value items stay **off-screen**. |
| “Why fund the next sprint?” | Value feels **back-loaded**. |
| “Are you hiding problems?” | Withheld areas look like **gaps**. |

Sponsors need to **justify the full investment** in a multi-month program — not just this sprint’s increment.

### What we optimize for

| Goal | Full showcase |
|------|----------------|
| **Complete product picture** | All capabilities on the map in **meeting 1**. |
| **Trust** | **Live | Pilot demo | Preview** badges — no false “production ready”. |
| **Clear progress** | Same tour each time; **scorecard** rows turn Live. |
| **Build vs show** | Stages 1–5 = engineering order; showcase = **visibility** order. |
| **Platform sale (party Y)** | Multi-tenant, credits, digest as **Preview** early. |

### Honesty and acceptance

Preview is not production. Owner PDF §14 remains the **engineering** done test. The showcase is the **steering / commercial** view of what was purchased.

### Internal vs external

| Use phased gates? | Where |
|-------------------|--------|
| **Yes** | Jira, QA, D1–D5 internal exit criteria |
| **No** (for hiding UI) | Client meetings — always full tour + scorecard |

### Sponsor one-liner (for your deck)

> We show the **entire desk every meeting**. Badges show what is Live today. Follow-ups prove **progress on the same map**, not “wait until next demo for feature X.”

---

## Operating model

From **the first demo onward**, walk the **entire product** — every major capability visible or on a **Preview** slide. Later meetings repeat the **same tour** with more badges → **Live**.

**Audience:** Sponsor, state media cell, leadership, observer (where relevant).

**Golden rule:** Do not say *“we will show that in the next demo.”* Say: *“Here it is — **Pilot demo** today; **Live** with your SSO / feeds on the plan in the scorecard.”*

---

## Maturity badges (show on every screen)

Use a small chip in the UI or on the slide next to each area:

| Badge | Meaning | Client message |
|-------|---------|----------------|
| **Live** | Works against real backend / real rules in this environment | “This is how it runs in pilot.” |
| **Pilot demo** | Real UI + realistic sample data or client-side simulation; behavior is truthful | “Logic is right; data is sample until ingest is on.” |
| **Preview** | UI + one happy-path interaction (click works; edge cases later) | “You see the full experience; we harden in this sprint.” |

Optional footer on every page: `Pilot sample · not a live measurement` (already in app).

**Delivery scorecard (leave-behind):** One-page table of all capabilities with R/A/G — update after every client meeting.

---

## Full capability map — what to show **every time**

Walk these in **one narrative** (e.g. Vadhvan / morning of day D). Client sees **100% of the product surface area** in meeting 1.

| # | Capability | Where in app | Show in demo 1 (minimum) | Typical badge in demo 1 | Becomes Live by |
|---|------------|--------------|---------------------------|-------------------------|-----------------|
| 1 | Multilingual desk | Language bar | Switch EN → HI → MR on same screen | Live | — |
| 2 | Morning brief & digest story | Brief | Volume, lead topic, crossing times (sample) | Pilot demo | Stage 3 digest job |
| 3 | Topic trends & windows | Trends | 14-day bars; same method note | Pilot demo | Stage 3 aggregates API |
| 4 | Sentiment & thin evidence | Sentiment | Nagpur &lt;30 → no headline % | Live (rules) / Pilot demo (counts) | Stage 3 live counts |
| 5 | Five-block topic view | Archive / topic | Stand, past, opposition, senior empty | Pilot demo | Stage 3 TOP-01 |
| 6 | Public evidence links | Archive | Open PIB/press in browser | Live (links) | Stage 3 ingest enriches |
| 7 | Watch / burning topic | Watch | Alert card + evidence link | Pilot demo | Stage 3 rules + data |
| 8 | Draft types & workflow | Drafts | Create → submit → approve dialog | Pilot demo | Stage 2 server + MFA |
| 9 | Faithfulness gate | Drafts | Show blocked submit on bad line (script or partial) | Preview → Pilot | Stage 4 TRU-02 |
| 10 | MCC / gov desk locked | Controls + role | Toggle MCC; switch dual-hat role | Pilot demo | Stage 2 grants |
| 11 | Stale feed watermark | Controls | Pause feed → stale badge on brief | Pilot demo | Stage 3 OPS-02 |
| 12 | Login & identity | Login UI | Email, OTP, Google, MS, Apple **screens** | Preview | Stage 2 SSO |
| 13 | SSO session (real) | Bar | After Stage 2: name + desk, no dropdown | — | Stage 2 |
| 14 | MFA approve | Drafts | Approver step (demo click → Stage 2 MFA) | Preview | Stage 2 |
| 15 | Cross-desk refuse | Voice / deep link | Scripted “open other city draft” refusal | Preview | Stage 2 API |
| 16 | Observer read-only | Role | National observer: no approve button | Pilot demo | Stage 2 N1 |
| 17 | **My speeches** | Nav | Table of past approved lines + evidence | Pilot demo | Stage 2 `/me/speeches` |
| 18 | **My decisions** | Nav | Approvals / watch dispositions | Pilot demo | Stage 2 audit |
| 19 | **Today's recommendations** | Nav | Rule-based next steps (thin, compare, burning) | Pilot demo | Stage 2–3 engine |
| 20 | Desk help | Home | Prompts + Q&A from filters and live feed | Pilot demo | Stage 4 server RAG |
| 21 | Server answers + citations | Desk help | Mock answer with citation chips labeled Preview | Preview | Stage 4 |
| 22 | Ask credits meter | Controls or profile | Bar “482 / 500” + exhaust message | Preview | Stage 4 |
| 23 | Voice / TTS brief | Voice | Play MR/HI/EN (browser TTS or sample audio) | Preview | Stage 4 |
| 24 | Voice command refuse | Voice | “Open Mumbai draft” → refused message | Preview | Stage 4 |
| 25 | Personal workspace | 9–11 | Already listed | | |
| 26 | Email digest opt-in | Brief or settings | Checkbox + sample email preview (PDF/HTML) | Preview | Stage 4–5 |
| 27 | Multi-tenant / white-label | Controls or URL | Second theme screenshot or tab “Client Y skin” | Preview | Stage 2 config |
| 28 | Audit log | Controls | Scrollable log lines IST | Pilot demo | Stage 2 append-only |
| 29 | Scale & ops | Slide only | “2k users, CDN, load test” chart | Preview (slide) | Stage 5 |

**Client takeaway after demo 1:** *“I have seen the whole desk. Badges tell me what is already firm vs what will harden on agreed dates.”*

---

## Recommended script — **full showcase** (~75 min, every major meeting)

Use the **same order** each time so progress is visible (more **Live** badges, not new menus).

1. **5 min — Scorecard**  
   Open with one slide: capability map + % Live / Pilot / Preview.  
   *“Today we walk everything; we are not holding features back for later.”*

2. **5 min — Brand & languages**  
   Home, ticker, intro (if on), EN/HI/MR.

3. **10 min — Morning intelligence**  
   Brief → Trends → Sentiment (thin evidence story).

4. **15 min — Evidence**  
   Archive five blocks, external links, watch alert.

5. **15 min — Action**  
   Drafts (create, faithfulness preview if available, approve demo), MCC, stale feed.

6. **10 min — Personal desk**  
   My speeches, My decisions, Today's recommendations (sample tied to role).

7. **10 min — Login + identity story**  
   Login UI walkthrough; View as / future SSO side by side on slide.  
   Observer cannot approve (switch role).

8. **8 min — Assistant + AI + voice**  
   Assistant live; **show Preview panels** for server AI, credits, TTS, voice refuse (clickable stubs OK).

9. **5 min — Admin & future**  
   Audit log, white-label screenshot, digest email preview, load-test slide.

10. **2 min — Close**  
    Update scorecard: *“Since last meeting, these 3 moved from Preview → Pilot.”*  
    **Do not** end with “next demo we will show X for the first time.”

---

## Ongoing demos (D2–D5) — same tour, deeper maturity

| Meeting | What changes (client-visible) | What you say |
|---------|------------------------------|--------------|
| **D1** | Full tour; most badges Pilot/Preview | “This is the complete product map.” |
| **D2** | Login Live, drafts persist, MFA, personal data real, audit Live | “Same tour — 8 more capabilities are Live.” |
| **D3** | Ingest Live, five blocks Live, stale Live, digest numbers match | “Same tour — evidence is now real.” |
| **D4** | AI server, credits, TTS, faithfulness Live | “Same tour — intelligence hardened.” |
| **D5** | §14 script + go-live checklist on same UI | “Same tour — acceptance proved.” |

Book **recurring** demos (biweekly) with the **same agenda** and an updated scorecard — client sees **progress**, not **withheld scope**.

---

## Delivery assets (plan — implement when engineering schedules them)

So the client never hears “empty tab” or “next demo.” These are **planned deliverables**, not necessarily built yet:

| Asset | Purpose | Owner |
|-------|---------|--------|
| **Capability scorecard** (Excel/PDF) | One page, 29 rows, badge per capability; updated each meeting | PM |
| **Standard tour deck** | 75-min script slides; badges on each section | PM + design |
| **Preview panels spec** | Wireframes for AI, credits, TTS, digest email, white-label (can be slides first) | UX |
| **`demo-scorecard.json`** (optional later) | Machine-readable badges for slide generation | Eng, when convenient |
| **Meeting notes template** | “Badges changed since last time: …” | PM |

**Planned engineering “showcase mode”** (when Stage 1 UX work is scheduled): all nav visible; Preview screens with realistic copy; stubs for Preview APIs; feature flags for legal only — see `technical-e2e-implementation-plan.md` §10A.

**Before first client meeting (documentation minimum):**

| P | Deliverable |
|---|-------------|
| P0 | Scorecard v1 — all capabilities with initial badge (mostly Pilot demo / Preview) |
| P0 | Tour deck aligned to script below |
| P0 | One narrative thread (e.g. Vadhvan) scripted across sections |
| P1 | Preview slide pack (AI, credits, TTS, voice, digest, tenant Y) |
| P2 | In-app badge spec (for future UI — not required for first meeting if slides carry badges) |


---

## Honesty guardrails (still required)

- Badges must be **visible** — never pass Pilot demo as Live.  
- Sample data label stays on charts where ingest is not Live.  
- Do not claim auto-post, AI approval, or voter predictions.  
- Preview clicks must not show lorem ipsum — use realistic Maharashtra (or tenant) copy.

---

## Mapping to stages (for *you*, not for client script)

Stages still define **build order**. Client demos define **visibility order**: *everything visible early, maturity deepens on schedule.*

See `technical-e2e-implementation-plan.md` for implementation order; this doc for **what to show in every meeting**.

---

*Update `demo-scorecard.json` after each client session. Attach PDF scorecard to meeting notes.*