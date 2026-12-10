# Integrations

Owner supplies **rights-confirmed** platform lists. Nothing is hard-coded to a vendor in architecture.

## Integration map

| Domain | Integration | Direction | Pilot | Production |
|--------|-------------|-----------|-------|------------|
| Identity | Org SSO (SAML/OIDC) | Inbound auth | Mock users | Customer IdP |
| MFA | TOTP / WebAuthn at approval step | Inbound | Simulated | Required for approver |
| Public news | RSS, APIs, licensed feeds | Inbound ingest | Fixture files | Scheduled workers |
| Broadcast | Public pages, YouTube metadata | Inbound | Static URLs (as in HTML) | Poller + store URL |
| Social (public) | Owner-approved APIs | Inbound | Disabled or sample | Per allowlist |
| Geo | State/region/city/AC registers | Config import | JSON in tenant | Owner CSV/API |
| Topics | 15–25 theme register | Config | 3 themes (reference) | Owner CMS |
| Search | OpenSearch / Elastic | Internal | SQLite FTS | Managed cluster |
| Object store | S3-compatible | Internal | Local disk | Cloud bucket |
| LLM | Azure OpenAI / Vertex / on-prem | Outbound | Optional | Tenant choice |
| TTS/STT | Browser APIs + optional vendor | Client / edge | Browser only | Policy per tenant |
| Export | PDF brief, CSV evidence list | Outbound | Print CSS | Signed URLs |
| Notifications | Email / Teams (internal) | Outbound | None | Optional Phase 4 |
| Analytics | Product telemetry (no PII) | Outbound | Off | Opt-in |

**Explicitly out of scope:** Posting to X/Facebook/WhatsApp, ad networks, electoral roll APIs, private messaging surveillance.

## Ingestion pipeline (public sources)

```
Source adapter → Admission check (rights, robots, license)
              → Normalize (language, timestamp, URL, hash)
              → Dedup (group id, syndication parent)
              → Tag (topic, party subject, geo, stance classifier version)
              → Store raw artifact + index text
              → Emit aggregate refresh job
```

**Stance classification** uses a **versioned rules + model** method configured by owner; counts stored with `method_version_id` for reproducibility.

## BFF API surface (UI-facing)

Illustrative groups (REST or GraphQL):

- `GET /brief/morning?geo&window`  
- `GET /trends/topics?...`  
- `GET /sentiment?party&topic&window`  
- `GET /cases/{id}` + `GET /cases/{id}/sources`  
- `GET /watch` + `PATCH /watch/{id}/disposition`  
- `POST /drafts` + `PATCH /drafts/{id}` + `POST /drafts/{id}/submit`  
- `POST /drafts/{id}/approve` (MFA) / `POST .../return`  
- `POST /assistant/query`  
- `GET /admin/flags` + `PATCH` (MCC, stale simulation)  

All endpoints enforce desk grants; responses include `as_of` and rule versions.

## NWCT → Desk integration reuse

| NWCT pattern | Desk integration |
|--------------|------------------|
| Static `asOf` in top bar | Server clock IST + ingest watermark |
| Marquee / footer disclaimer | Tenant legal footer strings (3 languages) |
| Link to `/exceptions` | Deep link to case id or watch id |
| `demoStore` reset | Admin “reset pilot session” (non-prod only) |

## Environment secrets

Per tenant:

- Ingest API keys (per platform)  
- LLM endpoint + key  
- SSO client id/secret  
- Object store credentials  

Managed via vault; never in SPA bundle.

## Failure modes (user-visible)

| Condition | UI |
|-----------|-----|
| Source stale | Banner: last success time; charts show last snapshot label |
| Ingest down | “Coverage gap” on sentiment; no fabricated backfill |
| LLM timeout | Assistant: “Try again” + offline evidence search |
| IdP down | Maintenance page; no local password bypass in prod |