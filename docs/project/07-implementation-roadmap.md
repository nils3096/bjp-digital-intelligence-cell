# Implementation roadmap

## Phase 0 — Alignment (1–2 weeks)

**Outputs:** Signed scope from requirements PDF; tenant manifest schema; Maharashtra fixture parity checklist against HTML reference.

| Task | Owner |
|------|-------|
| Map 10 HTML pages → React route components | FE |
| Map 10 roles → grant matrix draft | PO + security |
| Extract copy from reference into i18n MR base | Content |
| Decide: monorepo desk + nwct flag vs split | Architect |

**Exit:** PO approves doc 03 + 04; no code merge without grant model review.

---

## Phase 1 — Pilot shell (reuse NWCT SPA)

**Goal:** Pixel-close shell to `Maharashtra_Desk_Marathi.html` with server-agnostic fixtures.

| Work item | NWCT reuse |
|-----------|------------|
| App shell: `aside` + `top` + `main` | Replace `Topbar` layout |
| Theme CSS variables | Replace `styles.css` tokens (desk theme file) |
| 10 page components | Pattern from `screens.tsx` pages |
| Role select + scope filters | Extend `sample.ts` → `tenant/fixtures` |
| Draft workflow UI | Extend `demoStore` pattern; prepare API interface |
| Footer disclaimer | Replace `App.tsx` footer with tenant strings |
| Remove warehouse hero, map, reel | Delete or `VITE_APP=desk` guard |

**Data:** TypeScript fixtures mirroring reference `cases`, `records`, `roles` until API exists.

**Exit:** Stakeholder demo runs presentation guide without backend.

---

## Phase 2 — BFF + IAM + drafts API

**Goal:** Real auth, grants, draft persistence, audit log.

- SSO integration (pilot: mock + one real IdP)  
- Draft CRUD + revision + submit/approve/return  
- Media cell MFA on approve endpoint  
- MCC flag behavior (hide campaign drafts)  
- Audit log API backing admin page  

**Exit:** Same UI against APIs; cross-city draft access test fails closed.

---

## Phase 3 — Evidence + aggregates

**Goal:** Replace synthetic `records` generator with ingested observations.

- Ingest adapters (pilot: CSV + scheduled fetch)  
- Dedup + topic tagging  
- Trend and sentiment endpoints with method version  
- Case/archive CMS or import  
- Watch rule engine (deterministic)  

**Exit:** Morning brief and trends use live or imported data; stale banner wired to ingest health.

---

## Phase 4 — GenAI + faithfulness

**Goal:** Production assistant and draft assist.

- Retrieval index over evidence  
- Validator service  
- Translation labeling  
- TTS disclaimer playback  

**Exit:** Requirements §6–8 acceptance scenarios pass.

---

## Phase 5 — Multi-tenant + hardening

- Second tenant config (dry-run customer Y)  
- Load test aggregates  
- Retention jobs  
- Security review and pen test scope  

---

## Trace removal and “human finish” (ongoing + gate before CEO demo)

See [08-delivery-standards.md](./08-delivery-standards.md). Phase 1 ends with:

- No “lorem” or ChatGPT-shaped paragraphs in UI  
- No purple gradients / generic stock AI icons  
- Comments in code reviewed for assistant/tool mentions in user-facing strings  
- `dist` and `public` contain only tenant assets  

---

## Suggested team (indicative)

| Role | FTE |
|------|-----|
| FE (React) | 1–2 |
| BE (BFF + workflow) | 1–2 |
| Data / ingest | 1 |
| PO + content (MR/HIN/EN) | 0.5 |
| Security / IAM | 0.25 ongoing |

---

## Definition of done (pilot)

Maharashtra pilot acceptance record: same-day brief path with **linked public evidence**, **recorded vs proposed** separation, **human approval** of a specific revision, and **observer role** read-only without approve — per requirements §2–3.