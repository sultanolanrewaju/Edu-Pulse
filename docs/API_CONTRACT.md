# Edu-pulse API contract (frontend ⇄ backend)

The frontend works with no backend at all: it falls back to the bundled
`src/data/countries.json` and a drafted country brief. Point it at the backend
by setting `VITE_API_URL` (for example `https://edu-pulse-api.onrender.com`).
Every endpoint below is relative to that base URL.

General rules

- JSON in and out, UTF-8. Enable CORS for the frontend's origin (the Vercel
  domain and `http://localhost:3000`).
- No login. The data is public, country-level and contains no personal data.
- The frontend gives up after 10 seconds and falls back, so keep responses fast
  (cache the dataset; it changes only when the data is rebuilt).
- Keep any AI key on the server. Never return it or send it to the browser.

---

## `GET /api/countries`

Returns the whole dataset. **Same shape as `src/data/countries.json`**, which
is the reference example. The simplest correct backend serves the file that
`build_app_data.py` writes, then adds the optional fields below.

```jsonc
{
  "generatedAt": "2026-11-28",          // date the data was built
  "minYear": 2010,                      // enrolment/out-of-school values older than this are excluded
  "source": "10Alytics Global Hackathon 2026, Education track datasets",
  "medians": { "noEdu": 23.0, "retGap": 44.7, "lays": 5.0, "genderGap": -0.1, "secNER": 35.9, "primNER": 84.2 },
  "coverage": { "noEdu": 47, "enrolment": 33, "lays": 49, "oos": 38, "total": 56 },
  "flags": [ { "iso3": "IND", "note": "India shows 61M children out of school in 2013, ..." } ],
  "countries": [
    {
      "iso3": "TCD",
      "name": "Chad",
      "region": "Sub-Saharan Africa",            // or "South Asia"
      "themes": { "a": 79.1, "r": 71.4, "l": 91.7, "g": 86.8 },   // 0-100 need, null if missing
      "raw": {
        "noEdu": 56.0, "noEduYear": 2020, "noEdu2015": 59.0,
        "primNER": 73.1, "secNER": 18.8, "secF": 12.3, "secM": 25.4,
        "retGap": 54.3, "genderGap": 13.1, "nerYear": 2016,
        "lays": 2.83, "laysYear": 2020, "laysFirst": 2.78, "laysFirstYear": 2010,
        "oos": 2513503, "oosF": 1472056, "oosM": 1041447, "oosYear": 2019
      },
      "oosSeries": [[1998, 1660273], [1999, 1690991], [2019, 2513503]],

      // ---- optional: the UI shows these as soon as they appear ----
      "cluster": { "id": 2, "label": "Low learning, high dropout", "description": "Short plain-language explanation" },
      "forecast": { "method": "Linear regression 2010-2019", "points": [[2025, 3137000, 2800000, 3470000], [2030, 3610000, 3050000, 4170000]] }
    }
  ]
}
```

Field notes

| Field | Meaning |
| --- | --- |
| `themes.a` | Access need: share with no formal education, scaled 0–100 across the 56 countries |
| `themes.r` | Retention need: primary minus secondary net enrolment, scaled |
| `themes.l` | Learning need: learning-adjusted years, reversed and scaled |
| `themes.g` | Gender need: how far girls trail boys in secondary enrolment, scaled (gaps against boys count as 0) |
| `raw.*` | The real values behind the themes, each with its year. Missing values are omitted. |
| `oosSeries` | `[year, children out of school]`, oldest first |
| `cluster` | Optional. One group per country from k-means or similar. When present, the Where screen filters and labels by `cluster.label` instead of "largest need". |
| `forecast` | Optional. `points` are `[year, value, low, high]`. `low`/`high` may be omitted. When present, it replaces the frontend's simple trend line. |

The frontend computes the Priority Index itself (weighted average of the
available themes, weights set by the user), so the backend doesn't need to.

---

## `POST /api/brief`

Writes a short country brief with an AI model.

Request

```json
{
  "iso3": "TCD",
  "name": "Chad",
  "region": "Sub-Saharan Africa",
  "rank": 1,
  "total": 32,
  "largestNeed": "Learning",
  "profile": "Low learning, high dropout",
  "figures": { "noEdu": 56.0, "noEduYear": 2020, "secNER": 18.8, "nerYear": 2016, "lays": 2.83, "laysYear": 2020 },
  "medians": { "noEdu": 23.0, "lays": 5.0 }
}
```

Response

```json
{ "text": "Chad ranks first of 32 countries ... \n\nSuggested focus: ..." }
```

Rules for the prompt

- Use **only** the numbers in `figures` and `medians`, and give each one's year.
  No outside facts or invented numbers.
- 2 short paragraphs, under 120 words: the situation, then a suggested focus
  (reusable learning materials, retention support, girls-focused support or
  access, depending on the largest needs).
- Plain language for an education planner. Separate paragraphs with a blank line.
- On any error return a non-2xx status; the frontend then shows its drafted brief.

---

## Checking it works

1. Run the backend, then set `VITE_API_URL` in `.env` and run `npm run dev`.
2. The header's "Live data" badge tooltip says "Data loaded from the Edu-pulse API".
3. A country page shows "Written by AI from the figures on this page" above the brief.
4. If the API is down, a notice says the app is using its bundled data.
