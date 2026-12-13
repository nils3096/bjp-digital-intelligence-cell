# Geography config

Edit these files when states or districts change. Application code reads them via `loadGeography.ts` — you do not need to touch TypeScript for routine updates.

## Files

| File | Purpose |
|------|---------|
| `india-states-districts.json` | All states/UTs and their districts (nested under each state). |
| `geography-extensions.json` | Optional finer levels (region, municipality, ward). Maharashtra’s 288 assembly seats load from `data/states/maharashtra/assembly-constituencies.json`. |

## `india-states-districts.json` schema

```json
{
  "version": 1,
  "states": [
    {
      "id": "in-mh",
      "name": "Maharashtra",
      "districts": [
        { "id": "mh-pune", "name": "Pune" }
      ]
    }
  ]
}
```

- **State `id`**: use the `in-xx` pattern (e.g. `in-mh`, `in-ka`).
- **District `id`**: use `{state-prefix}-{slug}` (e.g. `mh-pune`, `ka-bengaluru-urban`). IDs must be unique across India.
- Keep states sorted by name if you add new ones; the UI sorts alphabetically at runtime.

## Regenerating from upstream (optional)

The bundled dataset was generated from [CodingMation/indian-states-districts](https://github.com/CodingMation/indian-states-districts). To refresh:

```bash
node scripts/generate-india-geography.mjs
```

Review the diff before committing — district splits or renames may change IDs and affect existing member records.