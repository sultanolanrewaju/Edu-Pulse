<h1> EduPulse</h1>

<p>EduPulse is an educational platform that monitor educational system health by analyzing,monitoring students data and also provide early warning for at risk students and students who would like dropout.Eduwave also rank countries for ones that needs educational necessity which helps funders know where there are distributing resources that would be utilized not wasted.</p>



![Dashboard screenshot](screenshots/dashboard.png)

**Live demo:** [link] | **Power BI report:** [link] | **Demo video:** [link]

## 1. Problem
Short paragraph: children in Africa drop out or leave school without learning, and funders and schools lack tools to know where and who to help first. Link it to SDG 4 and SDG 12.

## 2. Solution
EduWave has two layers:
- **Layer 1: Country priority analysis.** Combines four global datasets and ranks countries by need, with recommended interventions.
- **Layer 2: Early-warning tool.** Flags students at risk of dropping out and alerts teachers, with reasons for each flag.

## 3. Features
- Country Priority Score and profiles
- Power BI dashboard (access vs learning, retention, gender, ranking)
- At-risk student list with explanations
- Alerts and recommended actions
- Role-based login (teacher, planner)

## 4. Data
| Dataset | Source | Used for |
|---|---|---|
| out_of_school_children.csv | 10Alytics hackathon | Out-of-school rate |
| learning_adjusted_years.csv | World Bank | Learning quality |
| basic_edu_share.csv | 10Alytics hackathon | Access |
| gender_edu_gap.csv | 10Alytics hackathon | Gender gap |

**Limitations:** the global data is country-level. Student records in the demo are **synthetic**.

## 5. Methodology
Summarise the Priority Score formula and the risk-score rules. Link to `docs/methodology.md`.

## 6. Tech stack
MongoDB, Express, React (Vite, Tailwind), Node.js, Power BI, Python (pandas)

## 7. Project structure