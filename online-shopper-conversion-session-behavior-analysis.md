# Portfolio Project Data — Online Shopper Conversion & Session Behavior Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/online_shopper_conversion_session/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "online-shopper-conversion-session-behavior-analysis",
  "code": "PRO-80 // DA-11",
  "title": "Online Shopper Conversion & Session Behavior Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Online-Shopper-Conversion-Session-Behavior-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/online_shopper_conversion_session/banner.webp",
  "summary": "SQL behavioral analysis of 12,330 e-commerce sessions isolating PageValues intent signals, exit friction, and channel disparities driving conversion.",
  "projectDescription": "End-to-end PostgreSQL and Next.js analytics pipeline evaluating 12,330 e-commerce sessions across 10 months to uncover why 84.53% fail to convert. Identifies PageValues, exit friction, seasonal shifts, and channel efficiency gaps through statistical testing and an interactive dark-mode BI dashboard.",
  "architectureSummary": "Raw CSV -> PostgreSQL Pipeline (Raw/Clean/Transformed & Analytical Views) -> Next.js Server API -> Interactive Recharts Dashboard",
  "techStack": [
    "PostgreSQL",
    "SQL",
    "Node.js",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Recharts",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "Code-Based SQL & BI Dashboard",
    "targetPlatform": "PostgreSQL & Next.js Web SPA",
    "primaryDomain": "E-Commerce Conversion Analytics",
    "architecturePipeline": "CSV -> SQL ETL -> Views -> SPA",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "SQL Behavioral Analytics & Interactive Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "E-Commerce Conversion & Web Session Analytics",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "With 84.53% of 12,330 e-commerce sessions ending without a purchase (15.47% baseline conversion), leadership faces severe traffic-to-revenue inefficiency. High-volume months like May (10.85% CR) and major channels underperform, requiring behavioral diagnostics to pinpoint intent signals and friction before reallocating spend.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Baseline & Seasonal Dynamics",
      "description": "Measure conversion rate, session volume, and PageValues across 10 observed months, weekday vs. weekend splits, and SpecialDay proximity.",
      "targetMetric": "15.47% Baseline CR"
    },
    {
      "title": "Funnel Depth & Intent Signal Attribution",
      "description": "Quantify differences in Administrative, Informational, and ProductRelated depth, duration, and PageValues between converting and non-converting sessions.",
      "targetMetric": "PageValues > 0 Share"
    },
    {
      "title": "Friction & Exit Barrier Diagnostics",
      "description": "Evaluate how BounceRates and ExitRates interact with PageValues tiers to constrain purchase completion across visitor segments.",
      "targetMetric": "ExitRates <= 2.0%"
    },
    {
      "title": "Acquisition Channel & Regional Efficiency",
      "description": "Benchmark all 20 TrafficType and 9 Region codes by comparing traffic volume share against conversion contribution and bounce friction.",
      "targetMetric": "Channel CR > 20.0%"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "online_shoppers_intention.csv (PostgreSQL analytics schema)",
    "dataPeriod": "10 Calendar Months (Feb–Dec, excluding Jan & Apr)",
    "recordsCount": "12,330 Sessions (12,205 Deduplicated)",
    "variablesCount": "18 Raw Variables (38 Engineered Columns)",
    "description": "Session-level e-commerce clickstream dataset where each row represents an anonymous web visit capturing page counts, page durations, bounce/exit rates, PageValues, promotional proximity, temporal context, technical metadata, and binary Revenue conversion."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Relational Schema & Surrogate Key Assignment",
      "description": "Loaded all 12,330 raw records into analytics.raw_online_shoppers with deterministic session_id keys and strict CHECK constraints in analytics.clean_online_shoppers.",
      "badge": "Schema Integrity"
    },
    {
      "step": "02",
      "title": "Month Format Standardization & Ordering",
      "description": "Standardized 288 inconsistent 'June' records to 'Jun' (month_code) and mapped chronological month_num (2–12) plus quarter_label (Q1–Q4) for accurate SQL time-series sorting.",
      "badge": "Standardization"
    },
    {
      "step": "03",
      "title": "Non-Destructive Quality Flagging",
      "description": "Annotated 125 exact 18-column duplicate bounce rows (1.01%), 6 zero-page sessions, 175 BounceRates > ExitRates rows, and 1,069 zero-duration-with-pages anomalies without dropping data.",
      "badge": "Audit Flags"
    },
    {
      "step": "04",
      "title": "Behavioral Feature Engineering & Tiering",
      "description": "Computed total_pages, total_duration_sec, avg_sec_per_page, page-type shares, and stratified sessions into page_value_tier, engagement_tier, and friction_tier across 6 SQL views.",
      "badge": "Feature Engineering"
    }
  ],
  "analyticalMethodology": {
    "summary": "A multi-layered SQL analytical framework combined window-function trend tracking, Pareto channel contribution, and behavioral tier matrices with Pearson correlation, Chi-Square tests (Cramer's V), and two-proportion Z-tests, framing all findings strictly as descriptive associations.",
    "methods": [
      {
        "name": "Window-Function Trend & Pareto Analysis",
        "description": "Applied LAG(), RANK(), and SUM() OVER () in PostgreSQL to measure month-over-month conversion shifts and isolate TrafficType conversion concentration.",
        "badge": "SQL Analytics"
      },
      {
        "name": "Multi-Dimensional Tier & Friction Matrix",
        "description": "Cross-tabulated PageValue tiers against ExitRates friction bands and VisitorType x Weekend interactions to map conversion probability surfaces.",
        "badge": "Segmentation"
      },
      {
        "name": "Chi-Square & Two-Proportion Z-Testing",
        "description": "Validated categorical associations using Chi-Square with Cramer's V effect sizes and two-proportion Z-tests for New vs. Returning Visitors and Weekend effects.",
        "badge": "Statistical Testing"
      },
      {
        "name": "Deduplication Sensitivity Verification",
        "description": "Executed parallel KPI baselines across all 12,330 sessions (15.47% CR) and the 12,205 deduplicated subset (15.63% CR) to verify robustness.",
        "badge": "Sensitivity Check"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage analytical pipeline spanning business framing, PostgreSQL ETL, statistical hypothesis testing, interactive Next.js dashboarding, and executive presentation delivery.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Problem Framing",
        "title": "Business Understanding",
        "description": "Defined four business objectives, five analytical questions, eight KPIs, and scope constraints around the 84.53% non-conversion gap."
      },
      {
        "stepNumber": "02",
        "phase": "Data Discovery",
        "title": "Data Understanding & Inspection",
        "description": "Cataloged 18 source columns, session-level granularity, 10-month calendar coverage (missing Jan/Apr), and unmapped numeric category IDs."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Audit",
        "title": "Data Profiling & Quality Assessment",
        "description": "Verified 100% completeness (0 nulls), profiled right-skewed distributions via percentiles, and quantified duplicates and tracking anomalies."
      },
      {
        "stepNumber": "04",
        "phase": "Data Hygiene",
        "title": "Data Cleaning",
        "description": "Standardized 'June' to 'Jun', enforced PostgreSQL CHECK constraints, and flagged 125 duplicates and tracking edge cases non-destructively."
      },
      {
        "stepNumber": "05",
        "phase": "Feature Engineering",
        "title": "Data Transformation & Preparation",
        "description": "Engineered 11 derived behavioral features and built 6 reusable PostgreSQL analytical views totaling 38 columns."
      },
      {
        "stepNumber": "06",
        "phase": "Exploration",
        "title": "Exploratory Data Analysis",
        "description": "Compared converting vs. non-converting profiles, revealing 13.8x higher PageValues and 2.42x lower ExitRates among buyers."
      },
      {
        "stepNumber": "07",
        "phase": "Inferential Testing",
        "title": "Statistical Analysis",
        "description": "Confirmed strong PageValues association (Cramer's V = 0.6025) and significant VisitorType conversion gaps (z = 11.61) via SQL and Python."
      },
      {
        "stepNumber": "08",
        "phase": "BI Engineering",
        "title": "Data Visualization & Dashboard",
        "description": "Built a dark-mode Next.js + Recharts SPA dashboard powered by live PGlite SQL queries with dynamic filters and full-page PNG exports."
      },
      {
        "stepNumber": "09",
        "phase": "Synthesis",
        "title": "Insight Generation & Interpretation",
        "description": "Translated quantitative patterns into evidence-bound insights on intent orchestration, exit friction reduction, and channel efficiency."
      },
      {
        "stepNumber": "10",
        "phase": "Executive Delivery",
        "title": "Reporting & Business Recommendation",
        "description": "Produced 10 analytical markdown reports, a prioritized P1–P3 action plan, and a 15-slide Canva executive presentation (PPTX & PDF)."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover Slide: Online Shopper Conversion & Session Behavior Analysis",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary: Value Signals Over Raw Volume",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Efficiency Gap",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Business Objectives & Five Decision Questions",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview, Temporal Coverage & Scope",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality Audit & Non-Destructive Preparation",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Analytical Methodology & Statistical Approach",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall Session Performance Scorecard",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "PageValues Tier Gradient & Funnel Intent Separation",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Seasonality Surge, December Drop & Visitor Gap",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Traffic Channel Efficiency & Conversion Matrix",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Three Strategic Implications for Growth",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Prioritized Business Recommendations & Action Plan",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & Continuous Optimization Loop",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix: Inferential Statistics & Reconciliation",
      "imageUrl": "/images/projects/online_shopper_conversion_session/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "80.61%",
      "metricLabel": "Conversion Share from PV > 0",
      "title": "PageValues Signals Dominate Purchase Conversion",
      "description": "Only 22.14% of sessions (2,730) record PageValues > 0, yet they generate 80.61% of all purchases (1,538 of 1,908) at a 56.34% conversion rate versus 3.85% when PageValues = 0 (Cramer's V = 0.6025).",
      "impactTag": "Primary Intent Driver"
    },
    {
      "metricValue": "25.35%",
      "metricLabel": "November Peak CR",
      "title": "Sharp Seasonal Volume-Efficiency Mismatch",
      "description": "November combines high traffic (2,998 sessions) with deepest product exploration (46.04 pages) to deliver 39.83% of annual conversions, whereas peak-traffic May (3,364 sessions) converts at only 10.85% and December drops -12.84 pp.",
      "impactTag": "Seasonality"
    },
    {
      "metricValue": "+10.98 pp",
      "metricLabel": "New vs. Returning Visitor Gap",
      "title": "New Visitors Outperform Returning Visitors Across Months",
      "description": "New_Visitor sessions (13.74% of traffic) convert at 24.91% compared to 13.93% for Returning_Visitor (85.57% of traffic; z = 11.61), exhibiting nearly 5x lower bounce rates (0.53% vs. 2.48%) and double the mean PageValues.",
      "impactTag": "Segment Disparity"
    },
    {
      "metricValue": "44.39%",
      "metricLabel": "TrafficType 2 Conversion Share",
      "title": "Severe Acquisition Channel Polarization",
      "description": "TrafficType 2 (31.74% of traffic) drives 44.39% of conversions (21.65% CR) while niche channels 8 (27.70% CR) and 20 (25.25% CR) excel; meanwhile channels 1, 3, and 13 absorb 42.51% of traffic at just 9.25% combined CR.",
      "impactTag": "Channel Efficiency"
    },
    {
      "metricValue": "80.98%",
      "metricLabel": "High PV + Low Exit CR",
      "title": "Low Exit Friction Compounds Value-Path Conversion",
      "description": "Sessions combining PageValues > 30 with ExitRates <= 2% reach an 80.98% conversion rate (498/615), rising to 95.24% (160/168) for New_Visitor sessions with PageValues > 0 and 6–20 pages viewed.",
      "impactTag": "Friction Optimization"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Audit TrafficType 1, 3, 13 & Scale High-Efficiency Channels",
        "action": "Map numeric TrafficType codes to internal media sources, resolve landing-page bounce issues on channels 1, 3, and 13, and test shifting 10–20% of spend toward >20% CR channels (2, 8, 5, 20).",
        "priority": "HIGH"
      },
      {
        "title": "Optimize Value-Path CTAs & Reduce Exit Friction (>5% Exit)",
        "action": "Strengthen Add-to-Cart CTAs, product comparison modules, and streamlined checkout entry on pages with ExitRates > 5% to increase the share of sessions reaching PageValues > 0, validated via A/B tests.",
        "priority": "HIGH"
      },
      {
        "title": "Launch Returning Visitor & Pre-Holiday Retargeting",
        "action": "Deploy wishlist reminders, time-bound bundles, and price-lock nudges targeting weekday Returning_Visitor sessions (13.18% CR) and May/SpecialDay browsers (6.16% CR) to capture delayed purchase intent.",
        "priority": "MEDIUM"
      },
      {
        "title": "Fortify November Peak Readiness & December Retention",
        "action": "Ensure server capacity, stock allocation, and fulfillment SLAs ahead of November (39.83% of conversions) and introduce inventory-led year-end offers to mitigate the -12.84 pp December decline.",
        "priority": "MEDIUM"
      },
      {
        "title": "Standardize Telemetry Dictionaries & Order-Value Logging",
        "action": "Create internal lookup tables for TrafficType, Region, OS, and Browser codes, instrument unique session_id and monetary order values (AOV/ROAS), and capture missing Jan/Apr months.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "E-commerce conversion performance is governed by whether sessions reach high-value transaction pathways (PageValues > 0) with minimal exit friction rather than raw traffic volume. Aligning acquisition spend, UX friction removal, and telemetry governance can lift conversion efficiency sustainably."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "online_shoppers_intention.csv",
      "format": "CSV"
    },
    {
      "name": "online_shoppers_cleaned.csv",
      "format": "CSV"
    },
    {
      "name": "online_shoppers_transformed.csv",
      "format": "CSV"
    },
    {
      "name": "01_schema.sql",
      "format": "SQL"
    },
    {
      "name": "04_cleaning_transformation.sql",
      "format": "SQL"
    },
    {
      "name": "06_analysis.sql",
      "format": "SQL"
    },
    {
      "name": "07_views.sql",
      "format": "SQL"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    },
    {
      "name": "Online_Shopper_Conversion_and_Session_Behavior_Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Online_Shopper_Conversion_and_Session_Behavior_Analysis.pdf",
      "format": "PDF"
    }
  ]
}
```
