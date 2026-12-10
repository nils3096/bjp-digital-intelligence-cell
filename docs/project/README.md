# BJP Digital Intelligence Cell — Project documentation pack

**Package version:** 1.2  
**Date:** 5 December 2026  
**Status:** Jira epics and stories are **Not started**. SPA in `src/desk` is rehearsal only and does not close a stage.  
**Form:** Internal **web application** (React SPA) — not a public website  
**Current UI:** `src/desk` (BJP Digital Intelligence Cell; National and Maharashtra desks; ten sections)  
**Steering plan:** [State-Political-Desk-ProjectPlan.docx](./State-Political-Desk-ProjectPlan.docx) (Downloads copy stays Not started until a stage gate is signed)  
**Requirements baseline:** *BJP GenAI Operating Platform — Product requirements and Maharashtra pilot acceptance specification*  
**Jira:** [jira-backlog.docx](./jira-backlog.docx) ([Markdown](./jira-backlog.md)) — project key `DIC`

---

## Purpose of this pack

This folder is the submission set for **CEO**, **product owner**, and **engineering leads**. It describes the **BJP Digital Intelligence Cell**: evidence-led briefings, news tone, archive, drafts, and approval for authorized desks — without rebuilding from scratch.

Documents are written for decision-makers first; technical detail is in the architecture and integration notes.

| Document | Audience | Contents |
|----------|----------|----------|
| [01-executive-summary.md](./01-executive-summary.md) | CEO, sponsor | Outcomes, scope, risks, investment framing |
| [02-solution-architecture.md](./02-solution-architecture.md) | CTO, architects | Layers, services, data, security, deployment |
| [03-ui-design-approach.docx](./03-ui-design-approach.docx) | PO, design | Visual system, layout, white-label, “human” UI rules ([md](./03-ui-design-approach.md)) |
| [04-ai-capabilities-and-guardrails.md](./04-ai-capabilities-and-guardrails.md) | PO, legal, AI lead | What GenAI does and must not do |
| [05-integrations.md](./05-integrations.md) | Integration lead | Sources, identity, voice, exports |
| [06-white-label-tenant-model.md](./06-white-label-tenant-model.md) | Sales, PO | Selling to customer X, rebrand for Y |
| [07-implementation-roadmap.md](./07-implementation-roadmap.md) | PO, delivery | Phases, reuse from NWCT, acceptance |
| [08-delivery-standards.docx](./08-delivery-standards.docx) | All | Copy, code, and release rules ([md](./08-delivery-standards.md)) |

### Engineering & delivery (from desktop `data/`)

| Document | Audience | Contents |
|----------|----------|----------|
| [technical-e2e-implementation-plan.md](./technical-e2e-implementation-plan.md) | Engineering | Stages 1–5, stack, tenant isolation, ingest, tests |
| [jira-backlog.docx](./jira-backlog.docx) | PM, delivery | DIC epics, stories, and tasks ([md](./jira-backlog.md)) |
| [progressive-client-demos.docx](./progressive-client-demos.docx) | PM, demo lead | Showcase script; Live / Pilot / Preview ([md](./progressive-client-demos.md)) |
| [desk-solution-architecture-diagram.html](./desk-solution-architecture-diagram.html) | Architects | Solution architecture board (open in browser) |
| [architecture-portfolio-diagram.html](./architecture-portfolio-diagram.html) | Architects, sponsors | Portfolio architecture board (open in browser) |
| [desk-aws-architecture.svg](./desk-aws-architecture.svg) | Architects | AWS layered diagram |

---

## One-line product definition

A **logged-in Cell web application** that helps authorized desks **brief leaders on public conversation** using **attributed evidence**, **explicit uncertainty**, and **human approval** — not a public website, not polls, not auto-publishing, not synthetic party positions. Invite-only directory (desk → group → person); live story counts must keep the original publisher URL.

---

## Reuse from the existing NWCT build

| NWCT asset | Desk reuse |
|------------|------------|
| React + TypeScript + Vite SPA | Same shell; replace routes and screens |
| `sample.ts` pattern | Tenant fixtures + API-backed entities |
| `demoStore.tsx` (session overrides, audit) | Draft states, approval log, MCC flags |
| `Turnable` / panel patterns | Reduced: prefer flat boxes like the Marathi reference |
| `TrendChart`, tables, filters | Topic trends, sentiment tables, watch list |
| Role label in top bar | Full **role + desk** model with server-side grants |

NWCT-specific assets (India warehouse map, fulfilment KPIs, warehouse photos) are **removed or tenant-disabled**, not carried forward as defaults.

---

## How to read the Maharashtra HTML reference

The Marathi single-file demo is the **interaction model**, not the production stack:

- Top bar navigation (10 sections)
- Geography filters on Brief / Trends / News tone
- White cards, saffron accent, charts on Brief and Trends (see **03-ui-design-approach.md**)
- Embedded **seed data** plus live RSS rehearsal where configured

Production keeps the **same information architecture** but moves data, auth, and approval to **backend services** aligned with the requirements PDF.

---

## Approval and next step

Recommended gate: PO signs **03** and **04**, security signs **02** and **05**, then **Phase 1** in **07** starts in the existing repo (new app module or new route tree behind feature flag).