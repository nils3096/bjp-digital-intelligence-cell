# Delivery standards — professional finish and AI trace removal

These rules apply to **all customer-facing deliverables** and to **final implementation** before CEO or external demo.

## 1. Copy and content

| Do | Don’t |
|----|--------|
| Short sentences; dates and places in full | “Leverage synergies”, “holistic landscape”, “delve into” |
| State what data is **sample / demo / not a poll** | Imply AI wrote official party text |
| Use owner-approved disclaimer strings | Auto-generate legal footers with LLM |
| Marathi as primary for MH pilot; human review for HIN/EN | Machine-translate entire UI without review |
| Match reference tone (e.g. “पुरावा अपुरा”) | Generic English error strings on MR screens |

**Process:** Content owner signs i18n files; engineering does not invent political narrative.

## 2. Visual design

- No glassmorphism, neon gradients, or “AI sparkles” iconography unless tenant brand requires it  
- No stock photos of robots, brains, or faceless corporate teams  
- Charts: simple SVG polylines / bars like the reference — not over-smoothed 3D  
- Favicon and mark from **tenant `branding/`**, not auto-generated logos  

## 3. Code and repository hygiene

Before customer handoff or repo share:

| Area | Action |
|------|--------|
| User-visible strings | Grep for “ChatGPT”, “AI-generated”, “as an AI”, “demo assistant” — remove or replace with product name |
| Comments | Remove joke comments and “TODO: ask GPT” |
| Filenames | No `_v2_final_AI` naming in shipped paths |
| Env samples | No API keys; no prompt dumps in repo |
| Build output | `dist/` rebuilt from clean tree; no stray markdown in `public/` |
| Git history | Optional: squash internal experiment commits before external mirror (policy decision) |

**NWCT-specific:** Warehouse images, fulfilment copy, and “GenAI Assistant” marketing title become **tenant-configurable** or default to desk naming (“सहाय्यक” / “Desk assist” per i18n).

## 4. Product behavior that avoids “AI product” signaling

- Assistant is **“Desk assist”** or localized equivalent — not “GenAI” in nav  
- Answers always show **sources or “no match”** — never open-ended chat transcript UI for pilot  
- No typing indicator / bubble chat metaphor unless required later  
- Approval is clearly **human name + role** (e.g. “परीक्षक ०१”), not “auto-approved”

## 5. Documentation for external readers

- CEO pack (this folder) uses **product language**, not model brand names, unless integration doc  
- Architecture diagrams show **services**, not “LLM does everything”  
- Risks section mentions **human approval** and **evidence limits** upfront  

## 6. QA checklist (pre-submit)

- [ ] Run presentation guide (section 9) end-to-end in MR  
- [ ] Switch role → scope changes; denied actions show refusal copy  
- [ ] Thin evidence hides percentages  
- [ ] MCC on hides campaign draft for restricted role  
- [ ] External links open correct host (no broken marquee images — lesson from NWCT)  
- [ ] Second tenant theme loads on different host with zero X strings visible  
- [ ] Lighthouse: no console errors; accessibility spot check on nav and tables  

## 7. After implementation — “remove AI traces” sprint (1–3 days)

Dedicated pass, not mixed with features:

1. **String audit** — `rg` across `src/` and i18n for banned phrases  
2. **UI audit** — lotus **Desk help** FAB (not robot launcher); “ask credits” in Controls  
3. **Dependency audit** — document LLM usage in ops doc only, not in UI  
4. **Content freeze** — PO re-reads Brief, Trends, News tone in MR/HIN/EN  
5. **Record** — short “delivery sign-off” note in release ticket (who signed copy, security, PO)

**SPA status (engineering):** User-visible copy uses **Desk help** and **ask credits**; charts on Brief/Trends match `03-ui-design-approach.md`. Backend keys (`assistantAi.ts`, env API key) stay internal.

---

*This document is normative for release gates on pilot and customer Y onboarding.*