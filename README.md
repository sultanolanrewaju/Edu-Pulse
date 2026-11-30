# EduPulse

**A decision tool for education planners and funders in Sub-Saharan Africa and South Asia.**

EduPulse ranks countries by education need, explains what is driving it, and shows where retention support and reusable learning materials can have the most impact, so funding is used well and not wasted. Built for the 10Alytics Global Hackathon 2026 (Education track,   SDG 12).

![Dashboard screenshot] <br>
**Power BI dasboard**
<img src="/Screenshots/bi1.jpeg">

**Live Demo**
Webapp: <a href="https://edu-pulse-brown.vercel.app">Here</a>

**Demo Video**
<!-- **Live demo:** [link] | **Power BI report:** [link] | **Demo video:** [link] -->

## 1. Problem
Hundreds of millions of children are out of school, especially at secondary level, and many who attend do not learn basic skills. Funders and planners lack a clear, data-based way to decide which countries to prioritise and what to fund. When money does not translate into learning or completion, books, classrooms and devices are wasted (  SDG 12).

## 2. Solution
- **Where:** a Priority Index that ranks countries across four themes: access, retention, learning and gender. Weights are adjustable.
- **Why:** a country profile showing what drives its score, trends, and similar countries.
- **What to do:** recommended interventions, with a budget scenario for reusable learning materials.
- **Evidence:** a Power BI report built on the provided datasets.

## 3. Features
- Country ranking with filters and adjustable weights
- Country profiles with regional comparison
- Power BI dashboard (access, out-of-school trends, gender, ranking)
- Plain-language country briefs that use only computed figures
- Data and limitations page

## 4. Data
<!-- | Dataset | Source | Used for |
|---|---|---|
| out_of_school_children.csv | Provided by organisers | Out-of-school children |
| learning_adjusted_years.csv | World Bank | Learning quality |
| basic_edu_share.csv | Provided by organisers | Access and enrolment |
| gender_edu_gap.csv | Provided by organisers | Gender gap | -->

**Limitations:** the data is country-level, so EduPulse cannot identify individual schools or students. Coverage varies by country and year. Counts are not rates, so large countries can look worse than they are.

## 5. Methodology
Each theme is scaled 0-100 across countries, and the Priority Index is the weighted average of the available themes. See docs/methodology.md.

## 6. Tech stack
React-for designing the UI 
Node.js + express - For designing the backend.
Power BI + Python - For Designing the Dashboard and the data cleaning.

## 7. Project structure
Edu-Pulse/
├── data/
│   ├── raw/          # the four supplied CSV datasets
│   └── processed/    # countries.json, priority_index.csv
├── data_prep/
│   └── build_index.py   # cleans data and builds the Priority Index
├── frontend/
│   ├── api/
│   │   └── brief.js     # serverless function for the country brief
│   ├── public/
│   │   ├── data/        # data used by the web app
│   │   └── report/      # Power BI .pbix file and report image
│   └── src/             # React app: ranking, country pages, tour, report page
│       └── lib/api.js   # fetches the country brief
└── README.md
