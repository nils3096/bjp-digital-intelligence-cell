# Solution architecture

## Principles

1. **Evidence first** — UI and APIs expose records, links, and counts; models only annotate.  
2. **Deny by default** — Authorization is `(person, desk, operation, resource)` on every request.  
3. **Tenant isolation** — Data, rules, branding, and retention are per tenant.  
4. **Versioned rules** — Sentiment method, alert thresholds, and MCC flags are owner-configured with version ids stored on outputs.  
5. **No silent cross-desk bleed** — Cached URLs and voice commands re-run grants.

## Logical architecture

```mermaid
flowchart TB
  subgraph client [Client tier]
    SPA[React SPA - internal desk web application]
    CFG[Tenant theme + i18n bundle]
  end

  subgraph edge [Edge]
    CDN[Static assets]
    GW[API gateway / BFF]
  end

  subgraph core [Application services]
    IAM[Identity + desk grants]
    EVID[Evidence service - ingest, dedup, tags]
    TOPIC[Topic + geography aggregates]
    ALERT[Watch rules engine]
    DRAFT[Draft + approval workflow]
    AI[GenAI orchestrator]
    AUDIT[Audit + retention]
  end

  subgraph data [Data]
    OBJ[(Object store - raw artifacts)]
    DB[(Relational - metadata, grants, drafts)]
    SRCH[(Search - evidence text)]
    CACHE[(Redis - sessions, rate limits)]
  end

  subgraph external [Owner-controlled]
    SRC[Permitted news / broadcast / social APIs]
    IDP[Org SSO + MFA]
    TTS[Optional TTS - on-device or vendor]
  end

  SPA --> GW
  CFG --> SPA
  GW --> IAM
  GW --> EVID
  GW --> TOPIC
  GW --> ALERT
  GW --> DRAFT
  GW --> AI
  IAM --> IDP
  EVID --> SRC
  EVID --> OBJ
  EVID --> DB
  EVID --> SRCH
  TOPIC --> DB
  AI --> SRCH
  AI --> EVID
  DRAFT --> DB
  DRAFT --> AUDIT
  ALERT --> TOPIC
```

## Mapping from NWCT (current repo)

| NWCT today | Desk target |
|------------|-------------|
| `App.tsx` routes | Route tree: `/desk/*` per nav section |
| `Topbar.tsx` | Top bar (desk title) + **aside rail** (see reference HTML) |
| `HomePage.tsx` sections | Page components: `MorningBrief`, `TopicTrends`, `Sentiment`, … |
| `sample.ts` | Replaced by **tenant fixture loader** (dev) + **BFF APIs** (prod) |
| `demoStore.tsx` | Client cache; server is source of truth for drafts and audit |
| `matchQuestion` / `answers` | **AI orchestrator** with tool calls to evidence search only |
| `screens.tsx` tables | Evidence tables, draft queue, admin controls |

## Backend boundaries (recommended)

| Service | Responsibility |
|---------|----------------|
| **BFF** | Shapes DTOs for UI; merges grants; no business logic duplication in SPA |
| **IAM** | Users, desks, posts, wings, language entitlements, MFA step-up for approval |
| **Evidence** | Admission, normalization, dedup group id, geo tags, source class |
| **Aggregates** | Windowed counts, share change, stance distribution; stores method version |
| **Alerts** | Deterministic rule firing; stores disposition; no ML for “threat” |
| **Drafts** | Revision ids, faithfulness check results, approval chain, MCC restrictions |
| **GenAI** | Prompt templates, retrieval, citation packaging, translation labeling |
| **Admin** | Tenant config, topic register, thresholds, election/MCC flag |

Vendor choice (cloud, DB, LLM host) is **open** per requirements; architecture stays portable.

## Data model (core entities)

- **Tenant** — branding, locales, retention, feature flags  
- **Observation** — admitted public item with provenance, language, topics, stance, geo, dedup key  
- **Case / archive bundle** — curated dated narrative + source list (pilot fixtures → CMS)  
- **Recorded stand** — human-entered or imported official position with citation (never from model approval)  
- **Draft** — action class, owner desk, revision, state machine, signed revision ids  
- **Alert event** — rule version, counts, references, reviewer disposition  
- **Audit entry** — who, desk, action, timestamp (IST), immutable append  

## Security highlights

- Separate permissions: **brief**, **raw**, **internal** (internal ≠ raw).  
- Cross-city draft access: **404/403 without title or snippet**.  
- Voice: same checks as typed; **voice cannot approve**.  
- Government vs party desk: separate approval chains; MCC hides campaign drafts from gov session.  
- PII minimization on citizen excerpts before display.

## Deployment patterns

| Environment | Purpose |
|-------------|---------|
| **Dev** | Tenant fixtures in repo (like today’s `sample.ts`), no external ingest |
| **Pilot** | Single tenant (Maharashtra), limited source list, synthetic + admitted public |
| **Prod** | Multi-tenant, secrets per tenant ingest credentials |

Static SPA on CDN; APIs private; object store for PDFs, screenshots, archived HTML.

## Observability

- Ingest lag and “stale source” banner (matches reference `stale` flag)  
- Faithfulness check failure rate by action class  
- Approval turnaround time  
- Per-tenant API denials (grant debugging)