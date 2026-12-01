# Online Shopper Conversion & Session Behavior Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-SQL-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-PostgreSQL_%7C_Next.js-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-PostgreSQL_%7C_Node.js-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Recharts_%7C_Canva-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Next.js_SPA-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

This project analyzes `12,330` e-commerce user sessions across 10 calendar months (`Feb`–`Dec`, excluding `Jan` and `Apr`) to quantify the behavioral, seasonal, technical, and acquisition-channel drivers of purchase conversion (`Revenue = TRUE`). Built on an end-to-end PostgreSQL relational pipeline (`raw`, `clean`, `transformed`, and analytical views), an interactive dark-mode Next.js dashboard, and a 15-slide executive presentation, the analysis isolates high-intent behavioral signals (`PageValues`), exit/bounce friction, and channel efficiency disparities to inform conversion rate optimization.

## Business Understanding

While e-commerce platforms rely on session traffic to generate purchases, `84.53%` of recorded visits (`10,422` of `12,330` sessions) terminate without a transaction, leaving an overall baseline conversion rate of `15.47%` (`1,908` conversions). High traffic periods and major acquisition channels frequently exhibit low conversion efficiency, making it critical to distinguish high-intent navigation from low-intent browsing before reallocating marketing budgets or redesigning product funnels.

- **Business Problem:** Severe non-conversion (`84.53%`), sharp seasonal mismatch (`May` draws peak volume at `3,364` sessions but only `10.85%` conversion vs. `Nov` at `25.35%`), visitor segment gap (`Returning_Visitor` at `13.93%` vs. `New_Visitor` at `24.91%`), and concentrated traffic in low-converting channels (`TrafficType` `1`, `3`, and `13`).
- **Objective 1 — Baseline & Seasonality:** Measure conversion rate, session volume, and `PageValues` across 10 months, weekday vs. weekend splits, and `SpecialDay` proximity.
- **Objective 2 — Funnel Engagement & Friction:** Quantify differences in `Administrative`, `Informational`, and `ProductRelated` depth, session duration, `BounceRates`, `ExitRates`, and `PageValues` between converting and non-converting visits.
- **Objective 3 — Channel & Regional Efficiency:** Evaluate all `20` `TrafficType` codes and `9` `Region` codes by balancing session share against conversion share and friction metrics.
- **Objective 4 — Actionable Prioritization:** Translate descriptive statistical associations and sensitivity-tested findings into prioritized UX, acquisition, and tracking recommendations.

## Dataset & Data Sources

The source dataset ([online_shoppers_intention.csv](dataset/online_shoppers_intention.csv)) is a single flat table of `12,330` anonymous web sessions (`1 row = 1 session`) with `18` attributes spanning page engagement, friction metrics, temporal context, technical environment, and binary purchase outcome (`Revenue`). Downstream PostgreSQL pipeline stages materialize cleaned and feature-engineered CSV derivatives alongside database tables.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---|---|---|
| Raw Session Log (`raw_online_shoppers`) | [online_shoppers_intention.csv](dataset/online_shoppers_intention.csv) | 10 Months (`Feb`–`Dec`, no `Jan`/`Apr`) | 12,330 | 18 | CSV |
| Cleaned Session Table (`clean_online_shoppers`) | [online_shoppers_cleaned.csv](dataset/online_shoppers_cleaned.csv) | 10 Months (`Feb`–`Dec`) | 12,330 | 27 | CSV |
| Transformed Analytical Table (`transformed_online_shoppers`) | [online_shoppers_transformed.csv](dataset/online_shoppers_transformed.csv) | 10 Months (`Feb`–`Dec`) | 12,330 | 38 | CSV |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Relational Database | PostgreSQL (`@electric-sql/pglite`) | Persistent embedded SQL engine executing schema DDL, cleaning, feature engineering, and analytical views |
| Analytical Query Language | SQL | Multi-stage data profiling, window functions (`LAG`, `RANK`, `ROW_NUMBER`), correlations (`CORR`), and KPI views |
| Pipeline Orchestration | Node.js | Automated CSV ingestion, SQL script execution, audit reconciliation logging, and CSV export (`run_sql_pipeline.mjs`) |
| Dashboard Frontend | Next.js, React, TypeScript | Single-page interactive analytics dashboard with server-side API filtering (`/api/dashboard`) |
| UI & Visualization | Tailwind CSS, Recharts, Lucide React | Dark-mode responsive layout, composed/bar charts, semantic conversion heatmap matrix, and interactive tables |
| Statistical Verification | Python | Independent verification of Chi-Square ($\chi^2$), Cramér's $V$, and two-proportion Z-test significance |
| Presentation & Design | Canva | 15-slide executive presentation deck exported to PPTX and PDF formats |

## Analytical Workflow

All ten analytical stages were executed sequentially and documented in full inside `reports/`, cross-verified directly against PostgreSQL outputs and dashboard queries.

| No. | Workflow | Status | Documentation |
|---:|---|---|---|
| 1 | Business Understanding | Mandatory · Completed | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory · Completed | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory · Completed | [03. Data Profiling%20%26%20Quality%20Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional · Completed | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional · Completed | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory · Completed | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) |
| 7 | Statistical Analysis | Conditional · Completed | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory · Completed | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory · Completed | [09. Business Insights%20%26%20Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory · Completed | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Data cleaning followed a non-destructive, audit-first principle implemented in [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) and enforced via `CHECK` constraints in [01_schema.sql](scripts/01_schema.sql). Because the source lacked a native `session_id`, all `12,330` records and `1,908` conversions were preserved while anomalies were explicitly flagged for transparent sensitivity testing.

| Rule ID | Condition / Target | SQL Intervention | Affected Rows |
|---|---|---|---:|
| `CLN-01` | Raw ingestion records | Assigned deterministic surrogate `session_id` (`raw_id`) | 12,330 |
| `CLN-02` | `month = 'June'` | Standardized `month_code = 'Jun'` and mapped `month_num` (`2`–`12`) | 288 |
| `CLN-03` | Exact 18-column duplicates | Annotated `duplicate_group_size`, `duplicate_row_rank`, and `is_exact_duplicate` (`rank > 1`) | 125 |
| `CLN-04` | `administrative + informational + product_related = 0` | Flagged `is_zero_page_session = TRUE` | 6 |
| `CLN-05` | Page count `> 0` with duration `= 0` | Flagged `has_zero_dur_with_pages = TRUE` | 1,069 |
| `CLN-06` | `bounce_rates > exit_rates` | Flagged `has_bounce_gt_exit = TRUE` | 175 |

1. **Zero Missing Values:** All `221,940` cells across `18` columns passed `NOT NULL` validation with `0` nulls.
2. **Duplicate Sensitivity Control:** All `125` extra exact duplicate rows (`1.01%`) represent single-page bounce sessions (`ProductRelated = 1`, `BounceRates = 0.2`, `ExitRates = 0.2`, `Revenue = FALSE`). Flagging rather than dropping preserves the `15.47%` baseline while allowing toggleable deduplicated sensitivity checks (`12,205` sessions, `15.63%` CR).
3. **Outlier Preservation:** High values in `PageValues` (up to `361.76`), `ProductRelated` (up to `705`), and `ProductRelated_Duration` (up to `63,973.52`s) reflect genuine high-intent buyers and were retained intact.

## Data Transformation & Preparation

Feature engineering in [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) and [07_views.sql](scripts/07_views.sql) enriched the cleaned `1:1` session grain from `27` to `38` columns and materialized six production analytical views.

| Derived Variable | Type | Formula / Business Logic | Analytical Purpose |
|---|---|---|---|
| `total_pages` | `INTEGER` | `administrative + informational + product_related` | Overall session browsing depth |
| `total_duration_sec` | `DOUBLE PRECISION` | Sum of durations across all three page types | Total session dwell time in seconds |
| `avg_sec_per_page` | `DOUBLE PRECISION` | `total_duration_sec / total_pages` (safe `0.0` fallback) | Pacing and engagement intensity per page |
| `product_page_share` / `admin` / `info` | `DOUBLE PRECISION` | Page type share of `total_pages` | Funnel mix profiling per session |
| `has_page_value` | `BOOLEAN` | `page_values > 0` | Binary indicator of high-intent value path |
| `page_value_tier` | `VARCHAR(30)` | `Nol (0)`, `Rendah (0-10]`, `Menengah (10-30]`, `Tinggi (>30)` | Value-signal stratification |
| `engagement_tier` | `VARCHAR(30)` | `Ringan (<=5 Hal)`, `Sedang (6-20 Hal)`, `Mendalam (21-50 Hal)`, `Sangat Mendalam (>50 Hal)` | Browsing depth segmentation |
| `friction_tier` | `VARCHAR(30)` | `<=2%`, `2-5%`, `5-20%`, `20%` (`ExitRates` bands) | Exit friction surface analysis |
| `quarter_label` / `day_type_label` / `revenue_int` | `VARCHAR` / `SMALLINT` | Calendar quarter (`Q1`–`Q4`), `Akhir Pekan`/`Hari Kerja`, `1`/`0` | Temporal grouping and SQL correlation aggregation |

1. **Zero-Division Guards:** Explicit `CASE WHEN total_pages > 0` checks protect `avg_sec_per_page` and page-share ratios for the `6` zero-page sessions.
2. **Reconciliation Audit Log:** `analytics.pipeline_audit_log` verifies identical `12,330` row counts and `1,908` `Revenue = TRUE` records across `raw`, `clean`, and `transformed` tables.
3. **Analytical Views:** `vw_executive_kpis`, `vw_monthly_performance`, `vw_visitor_weekend_matrix`, `vw_traffic_channel_summary`, `vw_region_summary`, and `vw_behavior_tiers` power the server-side dashboard API.

## Statistical Analysis

Descriptive associations and subgroup disparities were evaluated using PostgreSQL `CORR()` alongside Chi-Square ($\chi^2$) independence tests, Cramér's $V$ effect sizes, and two-proportion Z-tests. All statistical findings represent observational associations rather than causal proof.

| Statistical Test / Variable Pair | Test Statistic | Degrees of Freedom | Effect Size / Difference | Interpretation |
|---|---|---:|---|---|
| $\chi^2$ `has_page_value` vs. `revenue` | $\chi^2 = 4,476.12$ | 1 | Cramér's $V = 0.6025$ | Very strong association (`56.34%` vs. `3.85%` CR) |
| $\chi^2$ `month_code` vs. `revenue` | $\chi^2 = 384.93$ | 9 | Cramér's $V = 0.1767$ | Significant moderate seasonal effect |
| $\chi^2$ `visitor_type` vs. `revenue` | $\chi^2 = 135.25$ | 2 | Cramér's $V = 0.1047$ | Significant visitor segment disparity |
| $\chi^2$ `special_day_flag` vs. `revenue` | $\chi^2 = 92.45$ | 1 | Cramér's $V = 0.0866$ | Significant negative association (`6.16%` vs. `16.53%`) |
| $\chi^2$ `weekend` vs. `revenue` | $\chi^2 = 10.58$ | 1 | Cramér's $V = 0.0293$ | Significant small temporal effect |
| $\chi^2$ `region` vs. `revenue` | $\chi^2 = 9.25$ | 8 | Cramér's $V = 0.0274$ | Weak / not significant at $\alpha = 0.05$ |
| Z-Test `New_Visitor` vs. `Returning_Visitor` | $z = 11.61$ | — | $+10.98\text{ pp}$ (`24.91%` vs. `13.93%`) | Highly significant ($p < 10^{-10}$) |
| Z-Test `Weekend` vs. `Weekday` | $z = 3.253$ | — | $+2.51\text{ pp}$ (`17.40%` vs. `14.89%`) | Significant ($p = 0.001142$) |

```sql
-- Linear correlation against binary revenue_int and deduplication sensitivity check
SELECT
    ROUND(CORR(page_values, revenue_int)::numeric, 4) AS corr_page_values,
    ROUND(CORR(exit_rates, revenue_int)::numeric, 4) AS corr_exit_rates,
    ROUND(CORR(total_pages, revenue_int)::numeric, 4) AS corr_total_pages,
    ROUND(CORR(bounce_rates, revenue_int)::numeric, 4) AS corr_bounce_rates
FROM analytics.transformed_online_shoppers;
```

## Data Dictionary

| Column | Type | Range / Values | Description |
|---|---|---|---|
| `Administrative` / `_Duration` | `INTEGER` / `DOUBLE` | `0–27` / `0–3,398.75`s | Count and total seconds spent on account, profile, or cart-management pages |
| `Informational` / `_Duration` | `INTEGER` / `DOUBLE` | `0–24` / `0–2,549.38`s | Count and total seconds spent on store info, guides, and policy pages |
| `ProductRelated` / `_Duration` | `INTEGER` / `DOUBLE` | `0–705` / `0–63,973.52`s | Count and total seconds spent on product catalog and detail pages |
| `BounceRates` | `DOUBLE PRECISION` | `0.0–0.2` (`0%–20%`) | Average percentage of visitors entering and leaving without further requests |
| `ExitRates` | `DOUBLE PRECISION` | `0.0–0.2` (`0%–20%`) | Average percentage of exits occurring from pages visited during the session |
| `PageValues` | `DOUBLE PRECISION` | `0.0–361.76` | Average attribution value of pages visited prior to completing an e-commerce transaction |
| `SpecialDay` | `DOUBLE PRECISION` | `0.0–1.0` | Closeness of the session date to a promotional holiday (e.g., Mother's Day, Valentine's Day) |
| `Month` | `VARCHAR(10)` | `Feb`–`Dec` (no `Jan`/`Apr`) | Calendar month of the session (raw `'June'` standardized to `'Jun'` in cleaned/transformed layers) |
| `OperatingSystems` | `SMALLINT` | `1–8` | Numeric identifier for the visitor's operating system (business labels unmapped) |
| `Browser` | `SMALLINT` | `1–13` | Numeric identifier for the web browser (business labels unmapped) |
| `Region` | `SMALLINT` | `1–9` | Numeric identifier for the geographic region (business labels unmapped) |
| `TrafficType` | `SMALLINT` | `1–20` | Numeric identifier for the acquisition traffic source (business labels unmapped) |
| `VisitorType` | `VARCHAR(30)` | `Returning_Visitor`, `New_Visitor`, `Other` | Visitor classification recorded by session tracking |
| `Weekend` | `BOOLEAN` | `TRUE` / `FALSE` | Indicates whether the session occurred on a weekend |
| `Revenue` | `BOOLEAN` | `TRUE` / `FALSE` | Target indicator specifying whether the session resulted in a purchase |

## SQL Queries

Analytical queries are modularized across seven SQL scripts in [scripts/](scripts/) covering schema creation, CSV loading, quality auditing, cleaning/transformation, EDA, deep-dive business questions, and production views.

```sql
-- Conversion Probability Surface: PageValue Tier x Friction Tier (06_analysis.sql)
SELECT
    page_value_tier,
    friction_tier,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(total_pages)::numeric, 1) AS avg_total_pages
FROM analytics.transformed_online_shoppers
GROUP BY page_value_tier, friction_tier
ORDER BY page_value_tier, friction_tier;
```

## Data Pipeline & ETL

The ETL workflow ingests the raw CSV via Node.js into an embedded PostgreSQL (`PGlite`) store, applies deterministic cleaning and feature engineering in SQL, exports cleaned/transformed CSVs, and exposes filtered aggregations to the Next.js API route.

```mermaid
flowchart LR
    A["Raw CSV<br/>(12,330 x 18)"] --> B["01_schema.sql &<br/>02_load_data.sql"]
    B --> C["03_data_quality.sql<br/>Profiling & Anomalies"]
    C --> D["04_cleaning_transformation.sql<br/>Clean (27 cols) & Transformed (38 cols)"]
    D --> E["CSV Exports<br/>cleaned & transformed"]
    D --> F["05_eda.sql &<br/>06_analysis.sql"]
    D --> G["07_views.sql<br/>6 Analytical Views"]
    G --> H["Next.js /api/dashboard<br/>& SPA Dashboard"]
```

## Dashboard

The dark-mode Single Page Application (SPA) dashboard built with Next.js, TypeScript, Recharts, and PGlite gives e-commerce leads, marketing managers, and UX teams interactive visibility into conversion efficiency, behavioral funnels, and channel performance.

![Online Shopper Conversion Full-Page Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page vertical layout anchors a persistent left navigation sidebar (`248px`) alongside an active-scope metadata panel, followed by global filter controls, five executive KPI summary cards, a 10-month session-volume vs. conversion-rate chart, a converting vs. non-converting behavioral profile panel, `PageValues` and session-depth tier charts, a 16-cell `PageValues × ExitRates` semantic heatmap matrix, `VisitorType × DayType` comparisons, top traffic channel and regional charts, a tabbed detail table, and evidence-backed insight cards.

**Key Performance Indicators (KPIs):**
- **Total Sessions:** `12,330` total visits (`10,422` non-converting sessions; `12,205` deduplicated baseline).
- **Total Conversions (`Revenue`):** `1,908` purchase sessions, with `80.6%` (`1,538`) originating from sessions with `PageValues > 0`.
- **Conversion Rate (CR):** `15.47%` overall (`+0.00 pp` baseline variance; dynamically updates vs. `15.47%` benchmark on filter selection).
- **Average PageValues:** `5.89` across all sessions, with `22.14%` (`2,730` sessions) recording positive page values.
- **Average Exit & Bounce Rate:** `4.31%` average exit rate alongside `2.22%` bounce rate and `34.6` average total pages per session.

**Interactive Features & Slicers:**
- **Month Filter (`Bulan`):** Filters all KPIs, charts, matrix cells, and tables across any of the `10` observed calendar months (`Feb`–`Dec`).
- **Visitor Type Selector (`Pengunjung`):** Isolates `Returning_Visitor`, `New_Visitor`, or `Other` segments dynamically via parameterized SQL.
- **Day Type Filter (`Tipe Hari`):** Compares `Hari Kerja` (Weekday) vs. `Akhir Pekan` (Weekend) performance across every visual.
- **Duplicate Sensitivity Toggle:** Excludes the `125` exact 18-column duplicate bounce rows (`is_exact_duplicate = FALSE`) in real time, plus a one-click `Reset` button.
- **Tabbed Channel & Region Table:** Switches seamlessly between Top 12 `TrafficType` channels and `Region 1–9` performance breakdowns.

**Deliverable & Access Links:**
- **Dashboard Full-Page Export:** [dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)
- **Dashboard Client Component:** [DashboardClient.tsx](dashboard/sql/src/components/DashboardClient.tsx)
- **Parameterized SQL Query Layer:** [queries.ts](dashboard/sql/src/lib/queries.ts)
- **Dashboard API Route:** [route.ts](dashboard/sql/src/app/api/dashboard/route.ts)

## Data Visualizations

Beyond the live interactive dashboard, the analytical narrative is distilled into 15 structured presentation slides (`Slide 01` through `Slide 15`) designed to communicate problem framing, methodology, statistical proof, and prioritized business actions.

### Slide 01 — Cover Slide: Online Shopper Conversion & Session Behavior Analysis

![Slide 01 — Cover Slide](screenshots/Slide%2001.webp)

This title slide establishes the analytical focus on e-commerce session behavior and purchase conversion drivers for the 2026 analysis cycle. It sets a clean dark-theme executive visual system shared across all subsequent analytical slides.

### Slide 02 — Executive Summary: Value Signals Over Raw Volume

![Slide 02 — Executive Summary](screenshots/Slide%2002.webp)

The executive summary contrasts conversion rates across key slices, demonstrating that while overall conversion stands at `15.47%` (`1,908` of `12,330` sessions, or `15.63%` deduplicated), sessions with `PageValues > 0` surge to `56.34%` conversion compared to `3.85%` when `PageValues = 0`. Although positive `PageValues` sessions represent only `22.14%` of total traffic, they generate `80.61%` of all recorded purchases.

### Slide 03 — Business Context & Efficiency Gap

![Slide 03 — Business Context & Efficiency Gap](screenshots/Slide%2003.webp)

This visual decomposes the `84.5%` non-conversion share alongside a cross-segment bar comparison exposing where traffic efficiency breaks down. It highlights sharp conversion deficits in `TrafficType 13` (`5.83%`), `TrafficType 3` (`8.77%`), `TrafficType 1` (`10.69%`), `May` (`10.85%`), and `Returning_Visitor` (`13.93%`) relative to peak `November` performance (`25.35%`).

### Slide 04 — Business Objectives & Five Core Decision Questions

![Slide 04 — Business Objectives & Decision Questions](screenshots/Slide%2004.webp)

The framework slide maps four strategic objectives to five measurable business questions covering 10-month seasonality, page-type funnel depth, `PageValues` vs. exit/bounce friction, acquisition channel/region efficiency, and high-converting profile identification. Structuring the investigation around these pillars keeps SQL exploration tied directly to operational decisions.

### Slide 05 — Dataset Overview, Temporal Coverage & Scope Limitations

![Slide 05 — Dataset Overview & Scope](screenshots/Slide%2005.webp)

This overview documents the `12,330 x 18` session-level grain (`1 row = 1 session`) across 10 observed months (`Feb` through `Dec`, highlighting `Nov` as the conversion peak while noting the absence of `Jan` and `Apr`). It also surfaces critical scope constraints, including the absence of monetary order values, `session_id`, and business lookup dictionaries for numeric channel, region, OS, and browser codes.

### Slide 06 — Data Quality Audit & Non-Destructive Preparation

![Slide 06 — Data Quality & Preparation](screenshots/Slide%2006.webp)

The data-quality scorecard confirms `100%` completeness (`0` missing values) while transparently auditing `125` exact 18-column duplicates (`1.01%`), `288` `'June'` to `'Jun'` standardizations, `6` zero-page sessions, `175` rows with `BounceRates > ExitRates`, and `1,069` zero-duration-with-pages anomalies. Rather than dropping questionable rows, quality flags and five engineered behavioral features (`total_pages`, `total_duration_sec`, `page_value_tier`, `engagement_tier`, `friction_tier`) preserve full analytical lineage.

### Slide 07 — Analytical Methodology & Statistical Rigor

![Slide 07 — Analytical Methodology](screenshots/Slide%2007.webp)

This process diagram traces the six-layer analytical progression from descriptive/comparative aggregations and Pareto contribution analysis through interaction matrices, Pearson correlation, Chi-Square ($\chi^2$) with Cramér's $V$, and two-proportion Z-tests. It explicitly anchors interpretation on descriptive association rather than unverified causal claims.

### Slide 08 — Overall Session Performance Scorecard

![Slide 08 — Overall Performance Scorecard](screenshots/Slide%2008.webp)

The eight-card baseline scorecard summarizes whole-dataset benchmarks: `12,330` total sessions, `1,908` conversions, `15.47%` conversion rate, `5.89` mean `PageValues`, `2.22%` mean `BounceRates`, `4.31%` mean `ExitRates`, `34.6` total pages per session, and `1,310` seconds mean session duration. These metrics establish the reference line used to judge monthly, segment, and channel variances.

### Slide 09 — PageValues Tier Gradient & Funnel Intent Separation

![Slide 09 — PageValues Intent Signal](screenshots/Slide%2009.webp)

The tier progression chart illustrates how conversion probability climbs monotonically across `PageValues` bands, rising from `3.85%` (`Nol`) to `38.36%` (`0–10`), `55.44%` (`10–30`), and `77.78%` (`>30`). Paired callouts confirm that converting sessions average `27.26` `PageValues` vs. `1.98` for non-converters and view `48.2` vs. `28.7` product pages, backed by a strong `0.6025` Cramér's $V$ and `r = +0.4926` correlation.

### Slide 10 — Seasonality Surge, December Drop & Visitor Segment Gap

![Slide 10 — Seasonality & Visitor Gap](screenshots/Slide%2010.webp)

This dual-chart slide contrasts the `May` high-volume trough (`10.85%` CR) and `Nov` peak (`25.35%` CR) against the sharp `-12.84 pp` drop in `Dec` (`12.51%`), alongside `New_Visitor` (`24.91%`) outperforming `Returning_Visitor` (`13.93%`, $z = 11.61$). Supplementary notes highlight higher weekend conversion (`17.40%` vs. `14.89%`) and the `SpecialDay > 0` browsing paradox (`6.16%` CR vs. `16.53%` on normal days).

### Slide 11 — Traffic Channel Efficiency & High-Converting Segment Matrix

![Slide 11 — Traffic Channels & Matrix](screenshots/Slide%2011.webp)

The channel comparison isolates quality disparities across major acquisition sources: `TrafficType 2` delivers `44.39%` of all conversions at `21.65%` CR, while high-efficiency niche channels `TrafficType 8` (`27.70%`) and `TrafficType 20` (`25.25%`) dwarf `TrafficType 1`, `3`, and `13` (`5.83%`–`10.69%`). Matrix callouts spotlight `80.98%` CR when `PageValues > 30` coincides with `ExitRates <= 2%`, peaking at `95.24%` (`160/168`) for `New_Visitor` sessions with `PageValues > 0` and `6–20` pages.

### Slide 12 — Three Strategic Implications for E-Commerce Growth

![Slide 12 — Strategic Implications](screenshots/Slide%2012.webp)

This synthesis translates quantitative evidence into three operational shifts: guiding sessions onto high-value transaction pathways (`PageValues > 0`), systematically reducing page exit friction (`ExitRates <= 2%`), and separating exploratory price-comparison visits (`Returning_Visitor` and `SpecialDay` traffic) from immediate purchase-intent workflows.

### Slide 13 — Prioritized Business Recommendations & Action Plan

![Slide 13 — Business Recommendations](screenshots/Slide%2013.webp)

The roadmap organizes five concrete initiatives into `P1` (Immediate), `P2` (Medium-Term), and `P3` (Foundational) priorities. Top-tier actions target auditing and reallocating budget from `TrafficType 1, 3, 13` toward `>20%` CR channels and redesigning CTAs and UX on pages with `ExitRates > 5%`, followed by `Returning_Visitor` retargeting, Q4 peak/post-peak readiness, and telemetry dictionary standardization.

### Slide 14 — Conclusion & Continuous Optimization Loop

![Slide 14 — Conclusion & Next Steps](screenshots/Slide%2014.webp)

This closing operational framework outlines a three-phase execution loop—`Validasi` (mapping internal channel and regional code dictionaries), `Eksperimen` (running controlled A/B tests on high-exit product pages), and `Monitor` (tracking weekly KPI and conversion-rate shifts in the live dashboard)—underpinned by continuous iterative refinement.

### Slide 15 — Appendix: Inferential Statistics & Session Reconciliation

![Slide 15 — Appendix & Reconciliation](screenshots/Slide%2015.webp)

The technical appendix consolidates key inferential statistics ($\chi^2 = 4,476.12$ for `has_page_value`, $\chi^2 = 384.93$ for `month`, $\chi^2 = 135.25$ for `visitor_type`) alongside the `12,330 -> 12,205` duplicate reconciliation check. It concludes with explicit caveats noting the absence of order values, `session_id`, and unmapped category codes so stakeholders validate internal metadata before capital commitment.

## Key Findings & Insights

- **PageValues as the Primary Intent Separator:** Only `22.14%` of sessions (`2,730`) achieve `PageValues > 0`, yet they generate `80.61%` of all conversions (`1,538` of `1,908`) at a `56.34%` conversion rate compared to `3.85%` when `PageValues = 0` ($\chi^2 = 4,476.12$, Cramér's $V = 0.6025$).
- **Traffic Volume vs. Conversion Quality Mismatch:** `May` captures the largest traffic share (`3,364` sessions, `27.28%`) at a sluggish `10.85%` CR (`365` conversions), whereas `Nov` pairs high volume (`2,998` sessions) with peak catalog depth (`46.04` product pages) to achieve `25.35%` CR (`760` conversions, `39.83%` of annual purchases) before dropping `-12.84 pp` in `Dec` (`12.51%`).
- **New vs. Returning Visitor Paradox:** `New_Visitor` sessions (`13.74%` of traffic) convert at `24.91%` vs. `13.93%` for `Returning_Visitor` (`85.57%` of traffic; $z = 11.61, p < 10^{-10}$), driven by nearly `5x` lower bounce rates (`0.53%` vs. `2.48%`) and double the mean `PageValues` (`10.77` vs. `5.01`).
- **Acquisition Channel Polarization:** `TrafficType 2` (`31.74%` of sessions) produces `44.39%` of total conversions (`21.65%` CR), while `TrafficType 8` (`27.70%` CR) and `TrafficType 20` (`25.25%` CR) excel on smaller volumes; conversely, `TrafficType 1`, `3`, and `13` absorb `42.51%` of traffic (`5,241` sessions) at just `9.25%` combined CR.
- **Compounding Effect of Low Exit Friction:** Across every `PageValues` band, lowering `ExitRates` to `<=2%` substantially lifts conversion—reaching `80.98%` (`498/615`) when `PageValues > 30` and `ExitRates <= 2%`, and peaking at `95.24%` (`160/168`) for `New_Visitor` sessions with `PageValues > 0` and `6–20` pages.

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Value-Path Concentration | `56.34%` CR (`PageValues > 0`) vs. `3.85%` (`PageValues = 0`); $r = +0.4926$ | Reaching commercial/checkout-adjacent pages strongly separates buyers from browsers |
| High-Friction Bounce Drag | `ExitRates` $r = -0.2071$; `1.96%` mean exit (buyers) vs. `4.74%` (non-buyers) | Reducing exit friction unlocks higher conversion across identical `PageValues` tiers |
| Seasonal Efficiency Gap | `Nov` `25.35%` CR (`39.83%` of conversions) vs. `May` `10.85%` & `Dec` `12.51%` | High traffic from promotions or post-holiday browsing lacks mid-funnel conversion capture |
| SpecialDay Early Browsing | `SpecialDay > 0` (`1,251` sessions): `6.16%` CR vs. `16.53%` (`SpecialDay = 0`) | Pre-holiday visits likely reflect early price comparison rather than immediate checkout |
| Browser Technical Outlier | `Browser 3` (`105` sessions): `4.76%` CR vs. `Browser 2` (`15.36%`) & `Browser 1` (`14.83%`) | Warrants UX/compatibility testing on `Browser 3` to rule out rendering or checkout bugs |

## Reporting & Business Recommendations

The analytical findings demonstrate that e-commerce conversion growth depends more on guiding visitors toward value-generating pages and eliminating exit friction than on buying raw top-of-funnel traffic. Because all results reflect observational associations and numeric codes lack business labels, interventions should be paired with internal dictionary mapping and controlled A/B testing.

1. **[HIGH] Audit and Reallocate `TrafficType 1, 3, 13` Toward High-Converting Channels (`TrafficType 2, 8, 20`):** Map numeric channel IDs to internal media sources, diagnose landing-page mismatches driving `3.23%`–`4.87%` bounce rates on channels `1/3/13`, and incrementally shift `10%`–`20%` of underperforming spend toward channels exceeding `20%` CR.
2. **[HIGH] Strengthen Value-Path CTAs & Reduce Exit Friction on High-Drop Pages:** Redesign product-to-cart CTAs, comparison modules, and checkout entry points on pages with `ExitRates > 5%` to move more visitors past the `PageValues > 0` threshold, validating UI changes via controlled A/B tests.
3. **[MEDIUM] Deploy Retargeting & Intent Capture for `Returning_Visitor`, `May`, and `SpecialDay` Browsers:** Implement wishlist reminders, limited-time bundles, and price-lock nudges for returning weekday visitors (`13.18%` CR) and pre-holiday browsers (`6.16%` CR) to convert comparison shopping into purchases.
4. **[MEDIUM] Fortify `November` Peak Operations & `December` Retention Mechanics:** Stress-test infrastructure, inventory buffers, and fulfillment SLAs ahead of `Nov` (`39.83%` of annual conversions) and deploy targeted post-peak inventory promotions to cushion the `-12.84 pp` `Dec` drop.
5. **[STRATEGIC] Standardize Tracking Dictionaries, `session_id`, and Monetary Order Values:** Establish lookup tables for `TrafficType`, `Region`, `OperatingSystems`, and `Browser`, instrument unique `session_id` and order revenue (AOV/ROAS) logging, and capture missing `Jan`/`Apr` periods for full-year visibility.

## Analysis Presentation

The executive 15-slide presentation summarizes the analytical storyline, statistical evidence, and prioritized roadmap for e-commerce leadership, performance marketing, and UX stakeholders. Both official export deliverables are stored in `presentation/`:

- **Scope Covered:** Executive KPI summary (`12,330` sessions, `15.47%` CR), efficiency problem framing, dataset constraints and quality flags, SQL & statistical methodology, `PageValues`/seasonality/channel deep dives, prioritized P1–P3 action plan, and inferential statistics appendix.
- **PowerPoint Deck (`.pptx`):** [Online_Shopper_Conversion_and_Session_Behavior_Analysis.pptx](presentation/Online_Shopper_Conversion_and_Session_Behavior_Analysis.pptx)
- **PDF Presentation (`.pdf`):** [Online_Shopper_Conversion_and_Session_Behavior_Analysis.pdf](presentation/Online_Shopper_Conversion_and_Session_Behavior_Analysis.pdf)

## Reproducibility & Execution

Follow these steps to reproduce the PostgreSQL data pipeline, verify analytical SQL queries, and launch the interactive Next.js dashboard locally:

1. **Clone the repository and navigate to the project root:**
   ```bash
   git clone https://github.com/weztcy/Online-Shopper-Conversion-Session-Behavior-Analysis.git
   cd "Online-Shopper-Conversion-Session-Behavior-Analysis"
   ```
2. **Install dashboard and PGlite dependencies:**
   ```bash
   cd dashboard/sql
   npm install
   cd ../..
   ```
3. **Run the end-to-end PostgreSQL SQL pipeline (`schema` -> `load` -> `quality` -> `clean/transform` -> `EDA/analysis` -> `views`):**
   ```bash
   node scripts/run_sql_pipeline.mjs
   ```
   This populates the embedded `dashboard/sql/pgdata` PostgreSQL database, verifies reconciliation counts in `analytics.pipeline_audit_log`, and regenerates `dataset/online_shoppers_cleaned.csv` and `dataset/online_shoppers_transformed.csv`.
4. **Launch the interactive Next.js analytics dashboard:**
   ```bash
   cd dashboard/sql
   npm run dev
   ```
   Open `http://localhost:3099` in a browser to explore dynamic slicers, KPIs, charts, and tables.

## Contributing

Contributions to extend the statistical modeling, refine SQL queries, or enhance dashboard visualizations are welcome through the following workflow:

1. Fork the repository.
2. Create a feature branch for your change (`git checkout -b feature/your-feature`).
3. Make your changes and preserve data reconciliation integrity.
4. Validate SQL pipeline execution (`node scripts/run_sql_pipeline.mjs`) and dashboard rendering (`npm run build` inside `dashboard/sql`).
5. Commit and push the branch to your fork.
6. Open a pull request with a clear explanation of the analytical or visual improvement.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
