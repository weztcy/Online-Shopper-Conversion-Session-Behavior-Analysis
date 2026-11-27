-- ============================================================================
-- 07_views.sql
-- Production Analytical Views consumed by the server-side Dashboard API
-- ============================================================================

CREATE OR REPLACE VIEW analytics.vw_executive_kpis AS
SELECT
    COUNT(*) AS total_sessions,
    COUNT(*) FILTER (WHERE revenue) AS total_conversions,
    COUNT(*) FILTER (WHERE NOT revenue) AS non_conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND((COUNT(*) FILTER (WHERE has_page_value) * 100.0 / COUNT(*))::numeric, 2) AS positive_pv_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue AND has_page_value) * 100.0 / NULLIF(COUNT(*) FILTER (WHERE revenue), 0))::numeric, 2) AS conv_from_positive_pv_pct,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct,
    ROUND(AVG(total_pages)::numeric, 1) AS avg_total_pages,
    ROUND(AVG(total_duration_sec)::numeric, 1) AS avg_duration_sec,
    COUNT(*) FILTER (WHERE NOT is_exact_duplicate) AS dedup_sessions,
    ROUND((COUNT(*) FILTER (WHERE revenue AND NOT is_exact_duplicate) * 100.0 / NULLIF(COUNT(*) FILTER (WHERE NOT is_exact_duplicate), 0))::numeric, 2) AS dedup_conversion_rate_pct
FROM analytics.transformed_online_shoppers;

CREATE OR REPLACE VIEW analytics.vw_monthly_performance AS
SELECT
    month_num,
    month_code,
    quarter_label,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(product_related)::numeric, 1) AS avg_product_pages,
    ROUND(AVG(total_duration_sec)::numeric, 1) AS avg_duration_sec,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY month_num, month_code, quarter_label
ORDER BY month_num;

CREATE OR REPLACE VIEW analytics.vw_visitor_weekend_matrix AS
SELECT
    visitor_type,
    weekend,
    day_type_label,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(total_pages)::numeric, 1) AS avg_total_pages,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY visitor_type, weekend, day_type_label;

CREATE OR REPLACE VIEW analytics.vw_traffic_channel_summary AS
SELECT
    traffic_type,
    COUNT(*) AS sessions,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ())::numeric, 2) AS session_share_pct,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(SUM(COUNT(*) FILTER (WHERE revenue)) OVER (), 0))::numeric, 2) AS conversion_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(bounce_rates * 100)::numeric, 2) AS avg_bounce_pct,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct,
    ROUND((COUNT(*) FILTER (WHERE visitor_type = 'New_Visitor') * 100.0 / COUNT(*))::numeric, 2) AS new_visitor_share_pct
FROM analytics.transformed_online_shoppers
GROUP BY traffic_type
ORDER BY sessions DESC;

CREATE OR REPLACE VIEW analytics.vw_region_summary AS
SELECT
    region,
    COUNT(*) AS sessions,
    ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ())::numeric, 2) AS session_share_pct,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(SUM(COUNT(*) FILTER (WHERE revenue)) OVER (), 0))::numeric, 2) AS conversion_share_pct,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY region
ORDER BY sessions DESC;

CREATE OR REPLACE VIEW analytics.vw_behavior_tiers AS
SELECT
    page_value_tier,
    engagement_tier,
    friction_tier,
    COUNT(*) AS sessions,
    COUNT(*) FILTER (WHERE revenue) AS conversions,
    ROUND((COUNT(*) FILTER (WHERE revenue) * 100.0 / COUNT(*))::numeric, 2) AS conversion_rate_pct,
    ROUND(AVG(page_values)::numeric, 2) AS avg_page_values,
    ROUND(AVG(total_pages)::numeric, 1) AS avg_total_pages,
    ROUND(AVG(exit_rates * 100)::numeric, 2) AS avg_exit_pct
FROM analytics.transformed_online_shoppers
GROUP BY page_value_tier, engagement_tier, friction_tier;
