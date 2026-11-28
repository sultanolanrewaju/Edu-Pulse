# Edu-pulse

A decision tool for education planners. It shows where retention support and reusable learning
materials will do the most good in Sub-Saharan Africa and South Asia, and what a budget can achieve.

Built by Team Byteforce · 10Alytics Global Hackathon 2026 · Education track (SDG 4 and SDG 12).

## Screens

| Route | Screen | What it does |
| --- | --- | --- |
| `/where` | Where | Ranks countries by a Priority Index. Weights, region, largest-need and search filters (kept in the URL). |
| `/country/:iso3` | Why | Country profile: four themes with medians, out-of-school trend with a 2030 projection, each theme's share of the score, similar countries, country brief. |
| `/compare?c=TCD,NER` | Compare | Up to three countries side by side: index, need by theme and the figures behind it. |
| `/plan` | What to do | Budget scenario for the top countries: reusable learning materials, learner-years, learners kept in school. CSV export and print. |
| `/report` | Full report | Embeds the Power BI report when `VITE_POWERBI_URL` is set. |
| `/data` | Data and limits | Sources, coverage, method, known gaps, roadmap. |

The index weights are shared by every screen and remembered in the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build in dist/
```

Copy `.env.example` to `.env` to set:

- `VITE_POWERBI_URL`: the report's "Publish to web" link (`https://*.powerbi.com` only).
- `VITE_API_URL`: the Edu-pulse backend. The app loads `GET /api/countries` and asks
  `POST /api/brief` for AI-written country briefs. Without it, or if the backend is down, the app uses
  its bundled data and a drafted brief, and says so. The full contract is in
  [docs/API_CONTRACT.md](docs/API_CONTRACT.md). Keep the AI key on the server.

The backend (or analyst) can add a `cluster` and a `forecast` to each country. The Where screen then
filters by cluster, and the country page shows the group and the forecast with its range.

## Data

`src/data/countries.json` is generated, not hand-edited. It comes from the four Education track datasets
inside the analyst's Power BI file:

```bash
python 10alysis/powerbi/analysis/build_app_data.py "10alysis/powerbi/Data Hackathon 26.pbix" src/data/countries.json
```

(needs `pandas` and `pbixray`). Enrolment and out-of-school values older than 2010 are dropped.

## Priority Index

1. Four themes are scaled 0–100 across all 56 countries (100 = greatest need):
   access (share with no formal education), retention (primary minus secondary net enrolment),
   learning (learning-adjusted years, reversed) and gender (how far girls trail boys in secondary).
2. The index is the weighted average of the themes a country has data for.
3. A country needs 3 or more themes to be ranked (32 of 56 today).

## Limits

Country-level data only: it can't identify schools or students. Out-of-school figures are counts, not
rates. Some countries have no recent enrolment data. See the Data and limits screen.
