# Edu-Pulse data and brief contract (frontend ⇄ backend)

Architecture, all in the one Vercel project that serves this frontend (`frontend/`
in the team repo, deployed by `.github/workflows/deploy-frontend.yml`):

```
raw CSVs -> data_prep/build_index.py -> frontend/public/data/countries.json -> React app
                                                    |
                         GET /api/brief?iso3=XXX (frontend/api/brief.js) -> Claude
```

Both are same-origin, so there's no CORS and no `VITE_API_URL` to set. If either
is missing, the app still works: it falls back to its bundled copy of
`countries.json` (`src/data/countries.json`) and drafts the brief itself.

## Endpoints the frontend uses

### `GET /data/countries.json`

A static file: 56 country records, exactly as written by `data_prep/build_index.py`
(`data/processed/countries.json`). Copy it to `frontend/public/data/countries.json`
(and to `frontend/src/data/countries.json`, the bundled fallback) whenever the build changes.

```jsonc
[
  {
    "iso3": "TCD",
    "country": "Chad",
    "region": "Sub-Saharan Africa",          // or "South Asia"
    "priority_index": 73.0,                  // equal weights; null if fewer than 3 themes
    "rank": 1,                               // null if not ranked
    "themes_available": 4,
    "largest_need": "learning",
    "profile": "Learning gap",
    "themes": {
      "access":    { "score": 79.1, "value": 56.0,  "year": 2020 },   // % no formal education
      "retention": { "score": 71.4, "value": 54.3,  "year": 2016 },   // primary minus secondary net enrolment, pts
      "learning":  { "score": 91.7, "value": 2.83,  "year": 2020 },   // learning-adjusted years
      "gender":    { "score": 50.0, "value": 13.09, "year": 2016 }    // boys minus girls, secondary net enrolment, pts
    },
    "out_of_school": {
      "latest": { "value": 2513503, "year": 2019 },
      "trend": [ { "year": 1998, "value": 1660273 }, { "year": 2019, "value": 2513503 } ]
    },
    "regional_median": { "access": 23.0, "retention": 44.71, "learning": 5.05, "gender": 0.0 }
  }
]
```

How the frontend uses it

- `themes.*.score` (0–100 need) drives the ranking. The frontend recomputes the
  index with the user's weights using the same formula as `build_index.py`, so
  with equal weights it matches `priority_index` and `rank`.
- `themes.*.value` and `.year` are shown on screen, always with the year.
- `out_of_school.trend` draws the trend chart; the frontend adds a simple 2030
  trend projection unless the backend sends a `forecast` (below).
- `src/lib/adapt.js` is the only frontend file that knows this format.

### `GET /api/brief?iso3=XXX`

A Vercel serverless function, `frontend/api/brief.js`. It reads the country from
`countries.json`, asks Claude for a short brief using only those figures, and returns:

```json
{ "brief": "Chad ranks #1 with a Priority Index of 73. ...", "source": "ai" }
```

- `source` is optional: send `"fallback"` when the function couldn't reach Claude
  and wrote its own sentence, so the frontend labels it correctly.
- Return a non-2xx status on errors. The frontend then shows its own drafted brief.
- Server-side environment variables in Vercel (never prefixed with `VITE_`, which
  would expose them to the browser): `ANTHROPIC_API_KEY`, `CLAUDE_MODEL=claude-haiku-5-5`.
- The function needs `@anthropic-ai/sdk` in `frontend/package.json`.

## Optional fields the frontend already supports

Add these to a country record and the UI picks them up with no frontend change:

```jsonc
"cluster":  { "id": 2, "label": "Low learning, high dropout", "description": "Plain-language explanation" },
"forecast": { "method": "Linear regression 2010-2019", "points": [[2025, 3137000, 2800000, 3470000], [2030, 3610000, 3050000, 4170000]] }
```

- `cluster` (for example from k-means): the Where screen filters and labels by
  it, and the country page shows the group.
- `forecast.points` are `[year, value, low, high]`; the chart draws them with
  their range instead of the frontend's simple trend.

## Checking it works

1. `npm run dev` serves `/data/countries.json` but not `/api` functions. Run
   `npx vercel dev` in `frontend/` (it reads `.env.local` for the key), or test a
   Vercel preview deployment.
2. The header's "Live data" badge tooltip says "Data loaded from countries.json".
3. On a country page, the brief label says "Written by AI from the figures on this page".
4. The Data and limits page shows "Live file" in the "Data and AI brief" card.
