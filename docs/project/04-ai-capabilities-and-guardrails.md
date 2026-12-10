# GenAI capabilities and guardrails

Aligned with requirements **§6 (Sources, tags, topic page)**, **§7 (Geographic sentiment)**, and **§8 (Guidance and approval)**.

## Role of AI in the product

GenAI is a **drafting and explanation assistant** over **admitted evidence**. It is not an analytics engine (counts come from deterministic aggregation) and not an authority on party position.

### Allowed uses

| Capability | Input | Output | Guardrail |
|------------|-------|--------|-----------|
| Brief summarization | Retrieved evidence ids in scope | Short paragraph + bullet next steps **labeled as draft** | Every sentence maps to citation ids; unsupported claims blocked |
| Chart narration | Aggregate DTO + method version | Plain-language change description | Must state window, denominator, thin-evidence if &lt; 30 |
| Contrast dated records | Recorded stand + opposition record + sources | Side-by-side summary preserving dates | No invented quotes |
| Translation | Brief or excerpt | MR/HIN/EN with **“machine translation”** label | One-click to original for raw-clearance users |
| Draft wording assist | User-selected action class + evidence set | Editable textarea only | Faithfulness check before queue |
| Q&A (desk assistant) | Natural language question | Answer card + facts list | Retrieval-only; `none` state if no match |

### Prohibited uses

- Inventing quotes, scores, party positions, senior directives, motives, or alliances  
- Promoting generated text to **recorded stand** on approval  
- Approving or publishing via model or voice  
- Answering outside admitted evidence or user grant geography  
- Implying voter intent or election outcome  

## Architecture of the AI path

```
User question / draft request
        │
        ▼
   Grant + scope filter
        │
        ▼
   Retrieval (search index, evidence ids only)
        │
        ▼
   Context builder (citations, dates, speakers)
        │
        ▼
   LLM generation (fixed templates per action class)
        │
        ▼
   Faithfulness validator (claim ↔ citation)
        │
        ├── fail → return specific unsupported claim to author
        └── pass → show in UI / allow submit to approval queue
```

**NWCT parallel:** Replace `answers` / `matchQuestion` in `sample.ts` with server tools:

- `search_evidence`
- `get_aggregate`
- `get_case`
- `get_recorded_stand` (may return empty)

Client shows the same **kicker + body + facts** pattern as `AnswerNote`, but facts are **citation links**, not decorative metrics.

## Model and prompt governance

- **Templates owned by product/legal** — versioned per tenant  
- **Temperature low** for factual modes; higher only for “propose wording” with validator  
- **No training on tenant raw** without contract  
- Log prompt id, model id, evidence ids used, validator result (retention per owner policy)

## Thin evidence and uncertainty

UI and model must both respect:

- Below **30 deduplicated items** in a cut: show counts but **suppress headline percentages** (show “—” or “insufficient evidence”)  
- **Mixed / unclassified** stances remain visible in breakdown  
- Stale ingest: banner + last successful poll time (admin toggle in reference)

## Voice (AI-adjacent)

- **STT** optional for commands; same authorization as typed  
- **TTS** reads approved brief text + fixed disclaimer string per language  
- Refuse ambiguous geo/leader without clarifying question inside grant  
- **No voice approval** even after MFA

## Pilot vs production

| Mode | Behavior |
|------|----------|
| Pilot (Phase 1) | Fixture answers + scripted faithfulness; optional live LLM behind flag |
| Production | Validator required on all draft submits; LLM host in tenant-approved region |

## Acceptance tests (AI)

1. Ask for voter share → refusal with allowed question hints  
2. Submit draft with uncited claim → validator returns exact failed span  
3. Approve revision → only that revision id marked public-ready; edit creates new revision  
4. Translation displayed → label visible; raw user can open original  
5. MCC on + government role → campaign draft not listable or retrievable