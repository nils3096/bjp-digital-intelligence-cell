# Technical E2E implementation plan (manual build — no AI on the critical path)

**Product:** State Political Desk — Maharashtra web app  
**Baseline:** React SPA in `src/desk/` (fixtures, client drafts, optional dev OpenAI in browser — **replace in production**)  
**Owner baseline:** `docs/project/source/BJP_Platform_Requirements.pdf`  
**Audience:** You implement every integration yourself with normal engineering tools.  
**Client demos:** **`progressive-client-demos.md`** — full product showcase every meeting (why, script, scorecard). **Build stages below are unchanged;** only **client visibility** is “whole product early.”

---

## 0. Decisions you lock before coding backend

| Decision | Recommended default | Why |
|----------|---------------------|-----|
| Repo shape | **Monorepo**: `apps/web` (move current Vite app), `apps/api` (Node or .NET), `packages/shared` (types) | One PR can change UI + API contract |
| API style | **REST JSON** + OpenAPI spec in repo | Easier to test without GraphQL tooling |
| Auth | **OIDC** (Azure AD / Google Workspace) → JWT with custom `desk_id`, `role_ids` claims | Matches “customer SSO” |
| Database | **PostgreSQL** | JSON for audit, strong consistency for drafts |
| Object storage | **S3-compatible** (Azure Blob / AWS S3) | HTML/PDF snapshots |
| Search | **OpenSearch** or **PostgreSQL + pg_trgm** for pilot | RAG needs scoped search |
| Queue | **Redis** + BullMQ or **Azure Service Bus** | Ingest + digest jobs |
| Secrets | **Vault / Azure Key Vault / AWS Secrets Manager** | LLM + social API keys |
| Hosting | Static web on CDN; API behind WAF; workers separate | Standard pattern |
| Time zone | **Per-tenant IANA zone** (Maharashtra: `Asia/Kolkata`; client Y may differ) | Digest/audit display |
| Multi-tenant | **Single codebase, many tenants** — `tenant_id` on every row and every API call | Party X today, party Y (in or outside India) tomorrow |
| Performance | **Stateless API + CDN + horizontal scale** from Week 1; load test before each stage gate | Thousands of concurrent users without crash |

Write **ADR-001** (stack) and **ADR-002** (tenant isolation) before migrations.  
Write **ADR-003** (performance SLOs) before Stage 2 go-live.  
Optional **ADR-004 (client demo strategy):** full capability showcase every meeting; maturity badges; scorecard — rationale in `progressive-client-demos.md` § “Why we use this approach”.

---

## 0C. Build order vs demo visibility (two timelines)

| Timeline | Question it answers | Owned by |
|----------|----------------------|----------|
| **Stages 1–5** (this doc) | What do we **implement** next, in what order, with what tests? | Engineering |
| **Showcase tour** (`progressive-client-demos.md`) | What does the **client see** every meeting, regardless of stage? | PM + demo lead |

**Principle:** Engineering does **not** wait to **document** or **show** a capability. Preview = slides, wireframes, or stub UI. Live = stage gate passed for that capability.

**Demo readiness (non-code for first meetings):**

1. Maintain **capability scorecard** (spreadsheet/PDF).  
2. Maintain **standard tour deck** with badges.  
3. After each sprint, update which rows moved Live / Pilot / Preview.  

**Later (optional engineering):** in-app badge chip, `demo-scorecard.json`, API stubs for Preview — scheduled in Stage 1 UX backlog, not a blocker for adopting the demo strategy.

---

## 0A. White-label & multi-tenant template (any client — in or outside India)

**Goal:** Onboard client **Y** with **config + secrets + SSO**, not a fork. Maharashtra (party X) is **tenant `maharashtra-pilot`**, not hardcoded strings in code.

### 0A.1 What must never be hardcoded

| Never hardcode in `apps/web` or `apps/api` | Put in tenant config |
|-------------------------------------------|----------------------|
| Party name, logo, saffron/lotus branding | `branding.json` per tenant |
| State/country name, regions, cities | `geography.json` |
| Topic list (15–25 themes) | `topics.json` |
| Languages enabled | `locales[]` (e.g. `en`, `hi`, `mr` or `en`, `fr`) |
| Digest time (07:00) | `digest.cron` + `timezone` |
| Role names shown in UI | `roles.labels` (i18n keys) |
| Legal footer, confidentiality line | `legal.notice` |
| Source allowlist | DB table `sources` scoped by `tenant_id` |
| OIDC issuer / client id | `auth.oidc` in secrets per tenant |
| Credit packs / AI caps | `ai.credits` per tenant |

**Code rule:** Maharashtra fixtures in `fixtures.ts` are **dev seed only**. Production paths read **tenant config** only.

### 0A.2 How the app knows which tenant

Pick **one** (document in ADR-002):

1. **Hostname (recommended):** `desk.client-y.example.com` → resolve `tenant_id` from `tenants.hostname`.
2. **Path prefix:** `example.com/t/client-y/` (harder for SSO callbacks; avoid unless required).
3. **JWT claim:** `tenant_id` set at login after hostname or IdP mapping.

Every API request: `req.tenantId` from hostname **or** JWT; **reject mismatch** if JWT tenant ≠ hostname tenant.

### 0A.3 Tenant configuration package (what you ship per sale)

```
tenants/
  maharashtra-pilot/
    tenant.yaml          # id, name, timezone, feature flags
    branding/            # logo.svg, favicon, theme tokens
    geography.json
    topics.json
    roles.json
    i18n-overrides/      # optional en/hi/mr JSON patches
  client-y/
    ...
```

**Onboarding checklist for new client Y (non-India example):**

1. Create `tenant_id`, hostname, SSL cert.  
2. Upload branding + geography (their states/regions or national).  
3. Register **their** OIDC app (their IdP — may be in EU/US).  
4. Legal sign-off on **their** source allowlist.  
5. Seed topics; map PDF-style rules to **generic** grant templates (rename Party A/B labels in config).  
6. Set `timezone`, digest schedule, retention (may match or differ from PIL-04).  
7. Run smoke tests + **load test** on their hostname (see §0B).  
8. No deploy of custom branch — only config + DB rows + secrets.

### 0A.4 Database isolation

- **Every table** that holds customer data includes `tenant_id UUID NOT NULL`.  
- **Composite keys** where needed: `(tenant_id, id)`.  
- **Row Level Security (RLS)** in Postgres optional but recommended:

```sql
ALTER TABLE drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON drafts
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

API sets `SET app.tenant_id` per request after auth.

- **Search indices:** prefix `{tenant_id}_observations` — never share an index across tenants.  
- **Object storage:** path `/{tenant_id}/snapshots/...`.  
- **Audit / AI logs:** always include `tenant_id` (billing and compliance per client).

### 0A.5 Feature flags (same binary, different product shape)

In `tenant.yaml`:

```yaml
features:
  personalWorkspace: true
  govDeskLocked: true      # India pilot; client Y may set false
  mccElectionMode: true
  internationalIntakeNarrow: true
  voiceTts: true
  aiAssistant: true
  emailDigest: false
```

UI hides nav tabs and API returns **404** (not empty data) for disabled features — avoids leaking capability.

### 0A.6 i18n for any country

- Keep **structure** in code: page keys (`brief`, `trends`, …).  
- **Copy** from `packages/i18n-base` + tenant overrides.  
- For client Y: add `locales/en.json` only, or `en` + local language.  
- **Numbers/dates:** `Intl` with tenant `defaultLocale` and `timezone` (IST is not global).  
- Do not assume Devanagari — load fonts only for enabled scripts.

### 0A.7 What stays the same for all clients (product core)

- Grant model: person + desk + action + resource.  
- Five topic blocks, thin evidence, draft workflow, faithfulness, MFA approve.  
- “No auto-post”, evidence-first, audit.  
- Requirement **IDs** in code comments/tests can stay; **labels** come from config.

**Stage 1 actions (do now):**

1. Extract Maharashtra strings from `en.ts` / CSS into `tenants/maharashtra-pilot/` (incremental OK).  
2. Add `TenantProvider` in React: loads `/api/tenant/config` → CSS variables + document title.  
3. Add `tenant_id` column to migration design **before** first production table.

---

## 0B. Performance & scale — actions from the initial phase

**Target (set in ADR-003):** e.g. **2,000 concurrent active users**, **p95 API &lt; 500 ms** for read endpoints, **0% error rate** under sustained load at 2× expected peak for 15 minutes. Adjust with sponsor; write numbers down.

Thousands of users **will not** crash the app if you design for scale **before** Stage 2, not only at go-live.

### 0B.1 Architecture choices (Week 0–1 — non-negotiable)

| Layer | Choice | Why |
|-------|--------|-----|
| Web | Static SPA on **CDN** (CloudFront / Azure Front Door / Cloudflare) | Edge caches `js/css`; origin not hit per user |
| API | **Stateless** containers behind load balancer | Scale out replicas; no sticky session required |
| Session | JWT short + refresh **or** Redis session store | Any replica can serve any request |
| DB | **PgBouncer** (transaction mode) + connection limit per API pod | Avoid “too many connections” at 1k users |
| Reads | **Redis cache** for brief/trends aggregates (TTL 60–300 s) | Same filters → same key; stampede protection |
| Writes | Queue heavy work (ingest, digest, AI) — **never** in request thread | API stays fast under load |
| Search | Separate OpenSearch cluster; query timeout 2 s | Slow search must not block API worker pool |

### 0B.2 Frontend performance (Stage 1 — start immediately)

| Action | When | Detail |
|--------|------|--------|
| **Route-level code split** | Stage 1 | `React.lazy()` per major view (`DeskViews` chunks) — smaller first paint |
| **Limit re-renders** | Ongoing | Server state in React Query; keep `deskStore` for UI-only |
| **Virtualize long tables** | Stage 1 | Watch list / archive tables → `react-window` if &gt; 100 rows |
| **Debounce filter changes** | Stage 1 | Geo/topic changes → 300 ms debounce before API |
| **No giant JSON in bundle** | Now | Move large fixtures to `/public/fixtures/` or API only |
| **Asset budget** | CI | Fail build if main chunk &gt; 250 KB gzip (tune as needed) |
| **CDN cache headers** | Deploy | `immutable` for hashed assets; short cache for `index.html` |

### 0B.3 API performance (Stage 2 — before first prod users)

| Action | Detail |
|--------|--------|
| Pagination | All lists: `?limit=50&cursor=` — never return full history |
| N+1 queries | Use joins or batched loaders for drafts + authors |
| Indexes | `(tenant_id, observed_at)`, `(tenant_id, topic_id, geo)`, draft state indexes |
| Rate limiting | Per-user + per-tenant (Redis): e.g. 120 req/min reads, 20/min writes |
| Timeouts | HTTP 30 s max; DB 5 s; search 2 s; AI async job + poll |
| Circuit breaker | Social ingest adapters — fail open to stale watermark, not 500 storm |
| Health | `/health` liveness; `/ready` checks DB + Redis |

### 0B.4 Load testing schedule (manual — k6 or Locust)

Run **even in pilot** so you find breakage early:

| When | Scenario | Pass criteria |
|------|----------|----------------|
| End Week 2 | 200 virtual users, mostly `GET /brief`, `GET /trends` | p95 &lt; 800 ms, 0% 5xx |
| End Stage 2 | 1,000 VUs mixed read + draft submit | No DB connection exhaustion |
| End Stage 3 | 2,000 VUs + ingest worker running | CPU autoscale triggers; queue lag &lt; 5 min |
| Pre go-live | **2× peak** for 15 min | Error budget not burned; runbook for scale-up |

Store scripts in `tests/load/` and run in staging on every release candidate.

### 0B.5 What *not* to do under load

- Do not run LLM calls inside synchronous `GET /brief`.  
- Do not open SSE/WebSockets for all users unless needed — prefer polling/React Query with cache.  
- Do not use one global Postgres without pooler for &gt;50 API workers.  
- Do not log full evidence bodies at INFO in production (I/O choke).

### 0B.6 Observability (from Week 2)

- **Metrics:** request rate, p95 latency, 5xx, pool usage, Redis hit rate, queue depth.  
- **Alerts:** 5xx &gt; 1% for 5 min; p95 &gt; SLO; digest job missed.  
- **Tracing:** OpenTelemetry on API → find slow grant or SQL.

---

## 1. What exists today (inventory)

| Layer | Location | Production fate |
|-------|----------|-------------------|
| UI shell | `src/desk/*` | Keep; swap data layer |
| State | `deskStore.tsx` | Shrink to UI state; server owns drafts/filters grants |
| Fixtures | `fixtures.ts`, `buildRecords()` | Replace with API; keep for dev mock |
| Assistant | `assistantEngine.ts` | **Delete from browser** for prod; call `/api/assistant` |
| i18n | `src/desk/i18n/*` | Keep |
| Auth | Role dropdown only | Replace with session from SSO |
| Build | Vite → `dist/` | Unchanged |

**Rule:** No third-party API keys in `VITE_*` for production builds.

---

## 2. Target repository layout

```
c:\wh\
  apps\
    web\                 # move src/App.tsx, src/desk, public
    api\                 # Node 20 + Fastify or Express
  packages\
    shared\              # TypeScript types: Draft, Observation, Grant, ApiError
  infra\
    docker\              # compose: postgres, redis, opensearch (local)
    migrations\          # SQL versioned
  openapi\
    desk-api.yaml        # single source for FE client generation
  scripts\
    seed\                 # per-tenant seed: maharashtra-pilot, demo-tenant
  tenants\                # white-label config packages (§0A.3)
  tests\
    load\                 # k6/Locust (§0B.4)
  docs\project\            # plans (existing)
```

**Week 0 tasks:**

1. Create `packages/shared` — Zod schemas (drafts, five topic blocks).  
2. Create `tenants/maharashtra-pilot/tenant.yaml` + ADR-002 isolation model.  
3. Add `tests/load/smoke.js` (50 VUs) — run against local API once it exists.  
4. Document SLOs in ADR-003.

---

## 3. Stage 1 — Finish web shell (no backend)

Do this so D1 demo matches your Implementation Plan UI checklist.

### 3.1 CSS / layout (manual steps)

1. Add design tokens in `desk.css`: `--saffron`, `--navy-ticker`, `--card-shadow`.
2. Top bar: grid two rows — row1 brand + clock + login; row2 `display: grid; grid-template-columns: repeat(10, 1fr)`.
3. Breaking ticker: `position` full width; marquee or CSS scroll; data from config JSON.
4. Intro animation: CSS `@keyframes` on lotus SVG; `sessionStorage` flag `desk.introSeen`.
5. Remove `/legacy` footer link from production build via `import.meta.env.PROD`.

### 3.2 Login UI (mock only)

1. Add route `/login` (React Router).
2. Forms: email/password, OTP (call stub `POST /api/auth/otp` → 501 until Stage 2).
3. OAuth buttons redirect to real OIDC in Stage 2; for now `onClick` → toast “SSO in Stage 2”.
4. Passkey: use `@simplewebauthn/browser` only after backend exists.

### 3.3 Replace “View as” with session indicator (prep)

1. When no session: show **Demo mode** badge + role dropdown (current).
2. When session exists (Stage 2): hide dropdown; show name + desk from JWT.

**Exit test:** `npm run build` → deploy `dist/` to static host; all 10 tabs load; Lighthouse a11y on nav keyboard.

---

## 4. Stage 2 — Identity, BFF, grants, drafts, personal workspace

This is the longest critical path. Do in **this order**.

### 4.1 PostgreSQL schema (migrations)

Create tables in order (foreign keys last):

1. `tenants` — id, slug, hostname, name, timezone, config_json (branding refs, features, digest), status.
2. `users` — id, external_sub (OIDC), email, display_name.
3. `desks` — id, tenant_id, type (party, gov, observer), geo_scope JSON.
4. `user_desk_grants` — user_id, desk_id, role (media_cell, city_lead, …), wing_pins JSON.
5. `drafts` — id, desk_id, author_user_id, action_class, body_text, state, revision_of, created_at.
6. `draft_events` — draft_id, actor_id, event_type, payload JSON, at (timestamptz).
7. `audit_log` — append-only: actor, desk, action, resource, ist_time, hash chain optional.
8. `sessions` or rely on stateless JWT + refresh in Redis.

**Tasks:**

- Write `001_init.sql` … `008_audit.sql`.
- Seed script: Maharashtra regions/cities from PDF §13.
- Never store passwords if using OIDC only; if email login later, use Argon2.

### 4.2 API app bootstrap

1. `apps/api/src/index.ts` — Fastify, helmet, cors (only your web origin).
2. Health: `GET /health`.
3. Request context middleware: parse JWT → `req.user`, `req.desk`, `req.grants`.
4. Error shape: `{ code, message, requirementId? }` (map 403 → ACC tests).

### 4.3 OIDC integration (hands-on)

1. Register app in Azure AD (or Google Cloud OAuth).
2. **Authorization code + PKCE** for SPA:
   - Web: redirect to IdP login.
   - Callback route `/auth/callback` exchanges code at **BFF** `POST /auth/token` (client secret stays on server).
3. Issue **your** JWT (15 min) + refresh token (httpOnly cookie).
4. Claims: `sub`, `tenant_id`, `desk_ids[]`, `active_desk`, `roles[]`.
5. **Desk switch:** `POST /auth/desk` with new desk_id → re-issue JWT after grant check.
6. **MFA:** Use IdP conditional access for approver role OR step-up `acr` claim on `POST /drafts/:id/approve`.

**Manual test:** Postman collection — login, switch desk, call protected route.

### 4.4 Grant engine (ACC-01–05)

Implement as pure functions + unit tests (no UI):

```text
can(actor, desk, action, resource) → allow | deny
```

Actions: `read_brief`, `read_raw`, `write_draft`, `approve_public`, `admin_mcc`, …  
Resources: `draft:{id}`, `topic:{id}`, `geo:{region}`, `other_desk:{id}`.

**Rules to code first:**

- Observer: `read_brief` only; `approve_*` always deny (N1).
- Cross-desk draft: deny without title leak (N10, Step 4).
- Gov desk: locked; MCC hides campaign drafts (ELC-01).
- Wing lead: state aggregates OK; peer city draft deny (Step 8).

Wire: every route calls `assertGrant(...)` before handler.

### 4.5 Draft API (replace `deskStore` drafts)

| Method | Path | Grant |
|--------|------|-------|
| GET | `/drafts?mine=1` | `read_draft` scoped |
| POST | `/drafts` | `write_draft` |
| PATCH | `/drafts/:id` | author or media cell |
| POST | `/drafts/:id/submit` | author |
| POST | `/drafts/:id/approve` | approver + **MFA step-up** |
| POST | `/drafts/:id/return` | approver |

States: `private` → `awaiting_media` → `ready_public` | `returned`.

**Frontend migration:**

1. Add `api/client.ts` with `fetch` + credentials.
2. On load: `GET /drafts` replaces in-memory list.
3. Remove `editDraft` local-only path; optimistic UI optional.

### 4.6 Personal workspace APIs

| GET | `/me/speeches` | approved statements by `author_user_id` |
| GET | `/me/decisions` | audit filter `actor_id = me` |
| GET | `/me/recommendations` | **deterministic** rules engine output JSON |

Recommendations service (no LLM):

- Input: user grants + current geo/topic filters.
- Output: array `{ id, message, deepLink, evidenceIds[] }`.
- Rules: thin count &lt; 30 → rec; burning topic exists → rec; etc.

**Frontend:** Enable nav tabs 10–12 only when `session` present; hide in demo mode.

### 4.7 Audit log (AUD-01)

1. On approve/return/grant change/MCC toggle: insert `audit_log`.
2. `GET /audit?desk_id=` for admin only.
3. No UPDATE/DELETE on audit table (DB permissions).

**Stage 2 exit:** D2 demo on real SSO; Step 6 draft path hits server; N1, N10 manual tests documented.

---

## 5. Stage 3 — Ingest, evidence, topic blocks, aggregates

### 5.1 Allowlist and legal gate

1. Table `sources` — domain, adapter_type (rss, html, social), legal_approval_doc_id, enabled.
2. **No worker runs** unless `enabled=true` and legal doc attached.
3. Admin UI on Controls tab → `PATCH /admin/sources` (grant `admin`).

### 5.2 Ingest worker (per source type)

**Architecture:**

```text
Scheduler (cron) → enqueue job → Worker → Fetch → Normalize → Store → Index
```

1. **RSS/Atom:** `rss-parser` → items with `guid`, `link`, `pubDate`.
2. **HTML article:** Readability-style extract; store canonical URL + `content_sha256`.
3. **Public social:** Official API only (X API v2, Meta if licensed). Respect rate limits in Redis.
4. **Dedup:** Same `content_sha256` or syndication `guid` → one observation group (SRC-02).
5. **Snapshot:** Save raw HTML to object storage; DB row points to key.

Tables:

- `observations` — source_id, url, observed_at, language, geo_tags, topic_ids, dedup_group_id.
- `observation_parties` — subject tags (BJP, party A, party B).

### 5.3 Search index

1. Index fields: text, url, topic, geo, observed_at, tenant_id, desk_visibility.
2. Ingest pipeline: after insert, bulk index document.
3. Query API: `GET /search?q=&topic=&geo=` with grant filter (cannot search internal).

### 5.4 Aggregates / trends service

1. Nightly + incremental: roll up counts per (topic, geo, window, party, stance).
2. Store `aggregation_runs` with **method_version** (design rule 4).
3. `GET /brief/morning` — digest payload for UI.
4. **Thin evidence:** SQL `HAVING COUNT(DISTINCT dedup_group_id) >= 30` else flag `thin=true`, suppress headline %.

### 5.5 Five blocks per topic (TOP-01)

`GET /topics/:id/view?geo=&window=` returns:

```json
{
  "sentiment": { "counts": {}, "thin": true },
  "recordedStand": { "docId", "url" } | null,
  "pastPositions": [],
  "seniorDirection": null | { "text", "citation" },
  "opposition": []
}
```

Fixture doc IDs ST1, PA1, OP1 for demo; production = CMS or uploaded PDFs with provenance.

### 5.6 Stale feeds (OPS-02)

1. `source_last_success_at` per source.
2. If `now - last > freshness_interval` → mark stale on UI + digest.
3. Recovery job: replay backlog; reconcile counts; no duplicate alert (Step 9).

**Frontend:** Replace `buildRecords()` with hooks `useBrief()`, `useTopicView()`, `useTrends()` — SWR or TanStack Query with cache keys = filters.

**Stage 3 exit:** D3; live ingest from **one** approved RSS; Steps 1–3, 9 on fixture clock or real data.

---

## 6. Stage 4 — Voice, server AI, credits, digests

### 6.1 TTS (VOI-01)

1. Browser: `speechSynthesis` for pilot OR server-generated audio URLs.
2. Production: Azure Speech / Google TTS — **server** `POST /brief/speak?lang=mr` returns `audio/mpeg`.
3. Same brief JSON as morning API; do not TTS different numbers.

### 6.2 Voice commands (VOI-02)

1. `POST /voice/intent` — text from browser Web Speech API.
2. Intent classifier: **rules first** (regex + grant check), not LLM.
3. “Open Mumbai draft” → if not granted, return 403 **without** draft title (Step 4).

### 6.3 AI service (your plan — manual pipeline)

**Do not** call OpenAI from the browser.

1. `POST /ai/assistant` body `{ question, filters }`.
2. Handler:
   - `assertGrant(read_brief)`
   - Build OpenSearch query from filters + tenant.
   - Top-k evidence chunks (max tokens budget).
   - Fill **fixed template** (store templates in `ai_templates` table, versioned).
   - HTTP to Azure OpenAI with system prompt: cite only provided chunks.
   - Run **faithfulness validator** (see 6.4).
   - Debit credits (6.5).
   - Write audit row.

Keys: load from Key Vault at process start; rotate via ops runbook.

### 6.4 Faithfulness (TRU-02, N5)

1. `POST /drafts/:id/validate` before submit.
2. Heuristic v1: extract sentences; each must match substring or embedding distance to evidence corpus **you** store (no external API required for v1 — string match + optional local embeddings).
3. Failure returns `{ failures: [{ sentence, reason }] }` — UI blocks submit.

### 6.5 Credits ledger

Tables: `credit_pools`, `credit_ledger` (user_id, delta, reason, at).

1. Middleware on `/ai/*` checks balance.
2. Admin API: set caps; tenant top-up.
3. At zero: return 402 with code `CREDITS_EXHAUSTED`; UI disables buttons (per your doc).

### 6.6 Digest job (OPS-01, PIL-04)

1. Cron **06:50 IST** (testable with env `DIGEST_CRON_TZ`).
2. Compute crossing events; if threshold at 06:10, ensure alert row exists.
3. **07:00:** materialize digest document; `GET /digest/today`.
4. Email optional: same JSON → SendGrid template (Stage 4b).

**Stage 4 exit:** D4; Step 5 TTS; N2, N5; assistant only via server.

---

## 7. Stage 5 — Hardening, CI/CD, acceptance

### 7.1 CI pipeline (GitHub Actions or Azure DevOps)

1. lint + `tsc` on web and api.
2. Unit tests: grant matrix, thin evidence, draft state machine.
3. Integration tests: Testcontainers Postgres + API routes.
4. Contract test: OpenAPI examples vs responses.
5. Build docker images; scan with Trivy.

### 7.2 Environments

| Env | Data | Auth |
|-----|------|------|
| local | docker compose + seed | mock OIDC or dev IdP |
| staging | anonymized fixtures | real IdP test tenant |
| pilot | Maharashtra allowlist | production IdP |

### 7.3 Retention jobs (OPS-03)

1. Daily job: delete observations older than 90d; briefs/approvals 2y.
2. Purge object storage keys referenced by deleted rows.
3. Reindex search after purge.

### 7.4 Acceptance automation

1. Script `tests/acceptance/pdf-step-14.ts` — Playwright + API clock override.
2. One markdown result file per step for sponsor sign-off.
3. Negative tests N1–N10 as **separate** API integration tests (not Playwright).

---

## 8. Integration playbooks (you do each manually)

### 8.1 Microsoft Entra ID (Azure AD)

1. App registration: SPA redirect URIs + client secret for BFF.
2. API permissions: `openid profile email`.
3. App roles: map to `desk` grants on first login webhook or nightly sync.
4. Conditional Access MFA for approver group.

### 8.2 Google Workspace OIDC

Same pattern; use Google as IdP if customer is on Google.

### 8.3 OpenAI / Azure OpenAI

1. Deploy model in **your** subscription (India region if required).
2. Private endpoint; no public internet from worker if policy says so.
3. Log `model`, `tokens`, `request_id` per call.

### 8.4 Email (SendGrid / ACS)

1. Domain verification SPF/DKIM.
2. Template with unsubscribe link; store `subscriptions` table.

### 8.5 X (Twitter) API

1. Apply for project with documented use case.
2. Store bearer token in vault; worker polls **allowlisted** handles only.

### 8.6 OpenSearch

1. Managed cluster; IAM role for API and workers.
2. Index template per tenant prefix `{tenant}_observations`.

---

## 9. Frontend ↔ API contract (minimum set)

Implement OpenAPI first; generate types:

```text
GET  /health
POST /auth/token
POST /auth/refresh
POST /auth/desk
GET  /me
GET  /me/speeches
GET  /me/decisions
GET  /me/recommendations
GET  /brief/morning
GET  /trends
GET  /sentiment
GET  /topics/:id/view
GET  /archive/cases
GET  /watch
GET  /drafts
POST /drafts
POST /drafts/:id/submit
POST /drafts/:id/approve
POST /drafts/:id/validate
POST /ai/assistant
GET  /digest/today
GET  /admin/sources
PATCH /admin/mcc
```

Web app: single `ApiProvider` + React Query; **401** → redirect login; **403** → toast with requirement hint.

---

## 10. Suggested week-by-week order (solo developer)

| Weeks | Focus | Deliverable |
|-------|--------|-------------|
| 1 | Repo split, OpenAPI v0, Postgres migrations, docker compose, **tenant packages**, **lazy routes** | API boots; tenant config API; k6 smoke |
| 2 | OIDC end-to-end, JWT, grant library + tests, **PgBouncer**, **Redis cache** for brief | Login works; 200 VU load pass |
| 3 | Draft CRUD + approve + MFA step-up | Step 6 partial |
| 4 | Personal workspace APIs + UI wire | My speeches/decisions/recs live |
| 5 | One RSS ingest + observations + search | Real link in archive |
| 6 | Aggregates + thin gate + topic five blocks | Steps 2–3 |
| 7 | Stale feed + digest cron | Steps 1, 9 |
| 8 | Faithfulness validator + block submit | N5 |
| 9 | Server assistant + credits + audit fields | AI path safe |
| 10 | TTS + voice intent refuse | Steps 4–5 |
| 11 | Playwright acceptance + pen-test fixes | D5 pack |
| 12 | Pilot deploy + runbook | Go-live |

Adjust parallel work if you have more than one developer (FE/BE split at week 3).

---

## 10A. Client demos — full product showcase (aligned with implementation)

### Why (summary)

Clients funding a **staged build** still need to **see the full product value** at every steering meeting. A **phased reveal** (“SSO in D2”) makes ongoing demos feel small. We **show all capabilities every time**, labeled **Live | Pilot demo | Preview**, and prove progress by **moving badges**, not by hiding menus. Full rationale: **`progressive-client-demos.md` → “Why we use this approach.”**

### Impact on technical work

| Area | Implementation plan behavior |
|------|-------------------------------|
| **OpenAPI / routes** | Define endpoints for Preview features early (stub 501 or mock JSON) so UI can be wired when built — contract-first. |
| **Feature flags** | Per-tenant `features.*` — hide only for **legal/compliance**, not for “not ready to show client.” |
| **Multi-tenant** | Second tenant on scorecard as **Preview** long before second deploy. |
| **Performance** | Load targets unchanged; showcase does not add prod traffic for Preview. |
| **Stage gates (D1–D5)** | Still used **internally** for done criteria; **client** always gets full tour + scorecard. |

### Demo deliverables (planning track — parallel to Stage 1)

| Deliverable | Stage when typically ready | Notes |
|-------------|---------------------------|--------|
| Capability scorecard v1 | Before first client demo | PM artifact |
| Standard 75-min tour deck | Before first client demo | Badges on every slide |
| Preview slide pack (AI, credits, TTS, digest, tenant Y) | Before first client demo | No code |
| `demo-scorecard.json` in tenant package | Optional, Stage 1+ | Feeds slide gen |
| In-app maturity badge component | Optional, Stage 1 UX | Spec in demo doc |
| Preview API stubs | Stage 1–2 | Same paths as production |
| Full nav + no dead ends | Stage 1 FE | Showcase mode |

**Do not block client meetings** on engineering Preview work if slides + scorecard + live Pilot areas are ready.

Full capability table and script: **`progressive-client-demos.md`**.

---

## 11. What you deliberately do NOT automate with AI

- Grant checks  
- Watch rule firing  
- MFA approve  
- Ingest allowlist  
- Thin-evidence gate  
- Credit debit arithmetic  
- Audit hash chain  

Use **code + tests** for these. Use the model only inside `POST /ai/assistant` and draft **wording assist** after retrieve.

---

## 12. Definition of done per layer

| Layer | Done when |
|-------|-----------|
| Client showcase (PM) | Scorecard + tour deck maintained; each sprint notes badge changes |
| Multi-tenant | Second tenant hostname runs with **only** config + seed; no code fork |
| Performance | Staging load test at 2× target peak passes ADR-003 |
| Auth | N1, N10 API tests green |
| Drafts | Step 6 + N5 |
| Ingest | N9 + one legal source live |
| Brief | Step 1–3 on controlled clock |
| Ops | Step 9 + retention test |
| AI | Keys not in `dist/assets/*`; audit row on every call |

---

*This plan assumes you implement integrations with vendor docs, Postman, and integration tests — not codegen assistants. Keep requirement IDs from the owner PDF on each epic in Jira (`docs/project/jira-backlog.md`).*