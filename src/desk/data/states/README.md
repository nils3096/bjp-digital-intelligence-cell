# State demographics data

Each state desk can ship demographics as JSON (no code changes for numbers).

## Folder layout (`<stateId>/`)

| File | Purpose |
|------|---------|
| `manifest.json` | State id, relative file names, assembly party colors, election meta |
| `state.json` | State-wide population, religion (Census rows), choropleth population table, state indicator row |
| `districts.json` | Per-district population, urban/rural/literacy/unemployment, age, religion shares |
| `assembly-seats.json` | `stateTotal` + `byDistrict` seat breakdown |
| `map.json` | District SVG paths (from `scripts/build-maharashtra-map.mjs` for MH) |

## Maharashtra

Active desk state is wired in `src/desk/data/demographics/activeState.ts` (`maharashtra`).

## Adding another state

1. Copy the folder structure and fill JSON.
2. Add `src/desk/data/demographics/states/<stateId>.ts` loader (mirror `maharashtra.ts`).
3. Switch `ACTIVE_DEMOGRAPHICS_STATE_ID` or add routing by desk tenant when multi-state UI lands.