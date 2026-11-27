-- ============================================================================
-- 06_analysis.sql
-- Deep-dive analytical queries answering the 5 Core Business Questions
-- ============================================================================

-- Q1. Seasonality & Quarter / Month Performance with MoM delta (Window Functions)
WITH monthly AS (
    SELECT
        month_num,
        month_code,
        quarter_label,
        COUNT(*) AS sessions,
        COUNT(*) FILTER (WHERE revenue) AS conversions,
        ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
        ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
        ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
    FROM analytics.transformed_online_shoppers
    GROUP BY month_num, month_code, quarter_label
)
SELECT
    month_num,
    month_code,
    quarter_label,
    sessions,
    conversions,
    conversion_rate_pct,
    ROUND((conversion_rate_pct - LAG(conversion_rate_pct) OVER (ORDER BY month_num))::numeric, 2) AS cr_mom_pp_change,
    avg_page_values,
    avg_exit_pct,
    RANK() OVER (ORDER BY conversion_rate_pct DESC) AS cr_rank,
    RANK() OVER (ORDER BY conversions DESC) AS volume_conv_rank
FROM monthly
ORDER BY month_num;

-- Q1b. SpecialDay Impact & Month Context (e.g. May & Feb concentration)
SELECT
    special_day_flag,
    special_day,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct
FROM analytics.transformed_online_shoppers
GROUP BY special_day_flag, special_day
ORDER BY special_day;

-- Q2 & Q3. Page Value Tier x Friction Tier Matrix (Conversion Probability Surface)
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

-- Q4a. VisitorType x Month Matrix (why New_Visitor outperforms Returning_Visitor)
SELECT
    month_num,
    month_code,
    visitor_type,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct
FROM analytics.transformed_online_shoppers
WHERE visitor_type IN ('Returning_Visitor', 'New_Visitor')
GROUP BY month_num, month_code, visitor_type
ORDER BY month_num, visitor_type;

-- Q4b. TrafficType Performance & Contribution (Pareto + Benchmark vs Overall 15.47%)
WITH overall AS (
    SELECT COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*) AS overall_cr
    FROM analytics.transformed_online_shoppers
),
tt AS (
    SELECT
        traffic_type,
        COUNT(*) AS sessions,
        COUNT(*) FILTER (WHERE revenue) AS conversions,
        ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
        ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
        ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
        ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct,
        ROUND((COUNT(*) FILTER (WHERE visitor_type = 'New_Visitor') * 100.0 / COUNT(*))::numeric, 2) AS new_visitor_share_pct
    FROM analytics.transformed_online_shoppers
    GROUP BY traffic_type
)
SELECT
    tt.traffic_type,
    tt.sessions,
    ROUND((tt.sessions * 100.0 / SUM(tt.sessions) OVER ())::numeric, 2) AS session_share_pct,
    tt.conversions,
    ROUND((tt.conversions * 100.0 / SUM(tt.conversions) OVER ())::numeric, 2) AS conversion_share_pct,
    tt.conversion_rate_pct,
    ROUND((tt.conversion_rate_pct - o.overall_cr)::numeric, 2) AS cr_diff_vs_avg_pp,
    tt.avg_page_values,
    tt.avg_bounce_pct,
    tt.avg_exit_pct,
    tt.new_visitor_share_pct
FROM tt
CROSS JOIN overall o
ORDER BY tt.sessions DESC;

-- Q4c. Region Performance & Contribution
SELECT
    region,
    COUNT(*) AS sessions,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ())::numeric, 2) AS session_share_pct,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / SUM(COUNT(*) FILTER (WHERE revenue)) OVER ())::numeric, 2) AS conversion_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY region
ORDER BY sessions DESC;

-- Q4d. OperatingSystems & Browser Top Breakdown
SELECT
    operating_systems,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values
FROM analytics.transformed_online_shoppers
GROUP BY operating_systems
ORDER BY sessions DESC;

SELECT
    browser,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values
FROM analytics.transformed_online_shoppers
GROUP BY browser
ORDER BY sessions DESC;

-- Q5. High-Converting Segment Profile (VisitorType x PageValue Tier x Engagement Tier)
SELECT
    visitor_type,
    has_page_value,
    engagement_tier,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
WHERE visitor_type IN ('Returning_Visitor', 'New_Visitor')
GROUP BY visitor_type, has_page_value, engagement_tier
HAVING COUNT(*) >= 30
ORDER BY conversion_rate_pct DESC;
