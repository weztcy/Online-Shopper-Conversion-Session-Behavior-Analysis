-- ============================================================================
-- 05_eda.sql
-- Exploratory Data Analysis (Univariate, Bivariate, Multivariate, Anomalies)
-- ============================================================================

-- 1. Overall Baseline & Duplicate Sensitivity Check
SELECT
    'Full Dataset (12,330)' AS scope,
    COUNT(*) AS total_sessions,
    COUNT(*) FILTER (WHERE revenue) AS total_conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 4) AS avg_page_values,
    ROUND(AVG(bounce_rates * 100)::numeric, 4) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 4) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
UNION ALL
SELECT
    'Deduplicated (Exact 18-col)' AS scope,
    COUNT(*) AS total_sessions,
    COUNT(*) FILTER (WHERE revenue) AS total_conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 4) AS avg_page_values,
    ROUND(AVG(bounce_rates * 100)::numeric, 4) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 4) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
WHERE NOT is_exact_duplicate;

-- 2. Bivariate: Behavioral Metrics by Revenue Outcome (Mean, Median, P75, P90)
SELECT
    revenue,
    COUNT(*) AS sessions,
    ROUND(AVG(administrative)::numeric, 2) AS avg_admin,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY administrative)::numeric, 2) AS med_admin,
    ROUND(AVG(informational)::numeric, 2) AS avg_info,
    ROUND(AVG(product_related)::numeric, 2) AS avg_prod,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY product_related)::numeric, 2) AS med_prod,
    ROUND(AVG(total_pages)::numeric, 2) AS avg_total_pages,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_pages)::numeric, 2) AS med_total_pages,
    ROUND(AVG(total_duration_sec)::numeric, 2) AS avg_duration_sec,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_duration_sec)::numeric, 2) AS med_duration_sec,
    ROUND(AVG(bounce_rates * 100)::numeric, 3) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 3) AS avg_exit_pct,
    ROUND(AVG(page_values)::numeric, 3) AS avg_page_values,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY page_values)::numeric, 3) AS med_page_values
FROM analytics.transformed_online_shoppers
GROUP BY revenue
ORDER BY revenue DESC;

-- 3. Monthly Trend Exploration (Chronological)
SELECT
    month_num,
    month_code,
    quarter_label,
    COUNT(*) AS sessions,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ())::numeric, 2) AS session_share_pct,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / SUM(COUNT(*) FILTER (WHERE revenue)) OVER ())::numeric, 2) AS conversion_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(product_related)::numeric, 2) AS avg_product_pages,
    ROUND(AVG(total_duration_sec)::numeric, 1) AS avg_duration_sec,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY month_num, month_code, quarter_label
ORDER BY month_num;

-- 4. VisitorType x Weekend Multivariate Breakdown
SELECT
    visitor_type,
    day_type_label,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(total_pages)::numeric, 2) AS avg_total_pages,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY visitor_type, day_type_label
ORDER BY visitor_type, day_type_label;

-- 5. Pearson Correlation Matrix against Revenue & PageValues
SELECT
    ROUND(CORR(administrative, revenue_int)::numeric, 4) AS corr_admin_rev,
    ROUND(CORR(administrative_duration, revenue_int)::numeric, 4) AS corr_admin_dur_rev,
    ROUND(CORR(informational, revenue_int)::numeric, 4) AS corr_info_rev,
    ROUND(CORR(informational_duration, revenue_int)::numeric, 4) AS corr_info_dur_rev,
    ROUND(CORR(product_related, revenue_int)::numeric, 4) AS corr_prod_rev,
    ROUND(CORR(product_related_duration, revenue_int)::numeric, 4) AS corr_prod_dur_rev,
    ROUND(CORR(total_pages, revenue_int)::numeric, 4) AS corr_total_pages_rev,
    ROUND(CORR(total_duration_sec, revenue_int)::numeric, 4) AS corr_total_dur_rev,
    ROUND(CORR(bounce_rates, revenue_int)::numeric, 4) AS corr_bounce_rev,
    ROUND(CORR(exit_rates, revenue_int)::numeric, 4) AS corr_exit_rev,
    ROUND(CORR(page_values, revenue_int)::numeric, 4) AS corr_pv_rev,
    ROUND(CORR(special_day, revenue_int)::numeric, 4) AS corr_special_day_rev,
    ROUND(CORR(bounce_rates, exit_rates)::numeric, 4) AS corr_bounce_exit,
    ROUND(CORR(product_related, product_related_duration)::numeric, 4) AS corr_prod_cnt_dur
FROM analytics.transformed_online_shoppers;

-- 6. Engagement Tier & Page Value Tier Distribution
SELECT
    engagement_tier,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY engagement_tier
ORDER BY conversion_rate_pct DESC;

SELECT
    page_value_tier,
    COUNT(*) AS sessions,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ())::numeric, 2) AS session_share_pct,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / SUM(COUNT(*) FILTER (WHERE revenue)) OVER ())::numeric, 2) AS conversion_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct
FROM analytics.transformed_online_shoppers
GROUP BY page_value_tier
ORDER BY conversion_rate_pct ASC;
