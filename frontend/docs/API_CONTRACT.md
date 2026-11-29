# Edu-pulse API contract (frontend ⇄ backend)

This describes the backend as it is in `backend/` on `main` (Express,
`backend/src/index.js`), and how the frontend uses it. The frontend still works
with no backend: it falls back to a bundled copy of `backend/src/data/countries.json`.

Point the frontend at the backend with `VITE_API_URL`, for example
`VITE_API_URL=https://edu-pulse-api.onrender.com`.

## Endpoints the frontend uses

### `GET /api/countries`

A list of 56 country records, exactly as written by `data_prep/build_index.py`
(`data/processed/countries.json`).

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

### `GET /api/brief/:iso3`

```json
{ "brief": "Chad ranks #1 with a Priority Index of 73. ..." }
```

The frontend shows it in the Country brief box. If the call fails, it shows its
own brief drafted from the same figures.

`GET /api/health` and `GET /api/countries/:iso3` exist too; the frontend doesn't
need them yet.

## Requests for the backend

1. **CORS: set `CLIENT_ORIGIN`.** Without it the server sends no
   `Access-Control-Allow-Origin` header and the browser blocks every call. Set it
   to the frontend's address (the Vercel or Cloudflare URL). For local work, use
   `http://localhost:3000`. To allow several, `cors` accepts an array, for example
   `origin: process.env.CLIENT_ORIGIN.split(',')`.
2. **Say where a brief came from.** Add `"source": "ai"` or `"source": "fallback"`
   to the brief response. Without an `ANTHROPIC_API_KEY` (or with no
   `CLAUDE_MODEL` set), the server quietly returns its fallback sentence, and the
   frontend can't tell the difference. With `source`, it labels the brief correctly.
3. **Set `CLAUDE_MODEL`** in the backend's environment, or `makeBrief` always
   falls back. Keep the API key on the server only.
4. **Port.** The server defaults to 8080, which the local Docker frontend also
   uses. Run the backend with another `PORT` locally (for example 8081).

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

1. Run the backend: `cd backend && PORT=8081 CLIENT_ORIGIN=http://localhost:3000 node src/index.js`.
2. In `frontend/.env`, set `VITE_API_URL=http://localhost:8081`, then `npm run dev`.
3. The header's "Live data" badge tooltip says "Data loaded from the Edu-pulse API".
4. Stop the backend and reload: a notice says the app is using its bundled data.
