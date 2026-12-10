# White-label and tenant model

## Goal

Ship **one product binary** to customer X (e.g. Maharashtra state desk). Rebrand and reconfigure for customer Y without maintaining separate code lines.

## Tenant configuration (single JSON + assets)

```
tenant/
  manifest.json      # id, locales, retention, feature flags
  theme.json         # colors, fonts, radii
  branding/
    favicon.svg
    mark.svg         # optional
  i18n/
    mr.json
    hi.json
    en.json
  fixtures/          # dev/pilot only
    topics.json
    regions.json
    cases.json
  parties.json       # display names: BJP, Party A, Party B → customer labels
```

### What changes between X and Y

| Item | Customer X | Customer Y |
|------|------------|------------|
| `brand.title` | महाराष्ट्र वार्ताकक्ष | Different state / org name |
| `rail.subtitle` | Party · pilot line | Their legal subtitle |
| Colors / fonts | Green/gold reference | Brand kit |
| Topics register | Vadhvan, Atal Setu, … | Their 15–25 themes |
| Geography tree | MH regions & cities | Their hierarchy |
| Party labels | भाजप, पक्ष अ, पक्ष ब | Neutral or real names per contract |
| Roles list | 10 pilot roles | Owner role matrix |
| Source allowlist | PIB, TOI, … | Y’s licensed sources |
| Retention | 90d raw, 2y audit | Owner policy |
| Disclaimers | MR/HIN/EN pilot text | Legal-approved strings |

### What does **not** change per tenant (code)

- Nav structure (10 sections) unless feature-flagged off  
- State machines: draft, approval, MCC  
- Thin-evidence threshold behavior  
- Grant evaluation logic (only data differs)

## Runtime selection

- **Subdomain:** `x.desk.example.com` → tenant id `x`  
- **Path:** `/t/x/` for static hosting tests  
- **Build-time:** `VITE_TENANT_ID` for single-tenant pilots  

BFF resolves tenant from host header; SPA loads `theme.json` + i18n before first paint (avoid flash of X branding on Y host).

## Content vs code

| Type | Owned by | Delivery |
|------|----------|----------|
| Labels, disclaimers | Customer / legal | i18n JSON |
| Historical cases | Research desk | CMS or `cases.json` import |
| Recorded stands | Authorized data entry | Admin UI (not LLM) |
| Thresholds | Owner admin | Admin UI versioned |

## Commercial packaging

| SKU | Includes |
|-----|----------|
| Pilot | 1 tenant, fixtures, manual ingest, Marathi+ |
| Standard | Multi-desk, SSO, ingest adapters count N |
| Enterprise | Multi-tenant host, custom retention, on-prem LLM option |

## Migration checklist: X → Y

1. Duplicate tenant folder; swap branding and i18n  
2. Import Y topic and geo registers  
3. Configure IdP and roles mapping  
4. Clear X fixtures from prod bundle  
5. UAT using Y’s presentation guide section  
6. CEO sign-off on disclaimers in three languages

## NWCT codebase note

Keep warehouse demo as **optional module** (`/nwct/*`) behind build flag for internal reuse demos, or split repo after desk MVP. Default production build ships **desk only** for customer-facing hosts.