# Executive summary

## Decision requested

Approve a **white-label State Political Desk internal web application** (not a public website) built by **evolving the in-house NWCT front-end** into the Maharashtra pilot experience, backed by services that meet the **GenAI operating platform** acceptance specification. Staff use a logged-in SPA; production access is customer SSO.

## Business outcome

Leaders and desk staff can, on the **same day**:

1. See **what public conversation shows** (volume, topic mix, stance counts) for a chosen geography and window.  
2. Open **dated, linkable evidence** (press, broadcast, public posts) for a pinned issue.  
3. Separate **what was observed**, **what the party has on record**, and **what someone proposes to say**.  
4. Route proposed wording through **named human approval** before it is marked ready for use (no auto-publish to social).

## What we are not building

Per requirements: voter surveys, vote-share prediction, covert collection, bots, impersonation, contact graphs, electoral roll tools, or any channel that **publishes** on approval. The product **stops at approved revision** inside the app.

## Why start from NWCT

The warehouse demo already proves:

- Multi-screen SPA with consistent navigation  
- Demo data with “as of” timestamps  
- Exception/status workflow with audit trail  
- Assistant Q&A with fixed evidence boundaries  

That maps directly to **watch list**, **draft approval**, and **bounded GenAI** on the desk — reducing UI risk and time to first pilot.

## Customer X → customer Y (commercial)

One codebase, **tenant configuration** (name, colors, languages, topics, regions, party labels, retention, thresholds). Implementation for customer Y is primarily **config + content + integrations**, not a fork.

## Investment shape (indicative)

| Phase | Duration (indicative) | Delivers |
|-------|----------------------|----------|
| Phase 1 — Pilot shell | 6–8 weeks | Marathi/Hindi/English UI, roles, fixtures, draft workflow (server-backed) |
| Phase 2 — Evidence platform | 8–12 weeks | Ingestion, dedup, topic pages, thin-evidence gates |
| Phase 3 — GenAI layer | 6–8 weeks | Faithfulness checks, summarization, translation labels |
| Phase 4 — Hardening | 4–6 weeks | SSO, MFA approval, monitoring, tenant ops |

Exact timelines depend on owner-supplied platform allowlists and identity integration.

## Top risks

| Risk | Mitigation |
|------|------------|
| Source rights not cleared | No ingest until admission check passes; empty states in UI |
| AI over-claiming | RAG-only answers; faithfulness validator; no “recorded stand” from model |
| Role complexity | Evaluate grant on every API call; refuse without leaking other cities’ drafts |
| “Demo looks synthetic” | Design standards in doc 03 and 08; real fonts, measured copy, no template phrasing |

## Success measures (pilot)

- State leadership can complete the **presentation guide** flow in the Marathi reference (trends → sentiment → archive → draft → approve → MCC check).  
- Every chart footnote shows **method, window, denominator, and thin-evidence** where required.  
- CEO/observer can run **two tenants** from one build with only config swap.