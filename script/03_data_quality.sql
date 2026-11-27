-- ============================================================================
-- 03_data_quality.sql
-- Comprehensive Data Profiling & Quality Assessment queries on raw_online_shoppers
-- ============================================================================

-- 1. Record count & basic completeness check
SELECT
    COUNT(*) AS total_rows,
    COUNT(*) FILTER (WHERE administrative IS NULL) AS null_admin,
    COUNT(*) FILTER (WHERE administrative_duration IS NULL) AS null_admin_dur,
    COUNT(*) FILTER (WHERE informational IS NULL) AS null_info,
    COUNT(*) FILTER (WHERE informational_duration IS NULL) AS null_info_dur,
    COUNT(*) FILTER (WHERE product_related IS NULL) AS null_prod,
    COUNT(*) FILTER (WHERE product_related_duration IS NULL) AS null_prod_dur,
    COUNT(*) FILTER (WHERE bounce_rates IS NULL) AS null_bounce,
    COUNT(*) FILTER (WHERE exit_rates IS NULL) AS null_exit,
    COUNT(*) FILTER (WHERE page_values IS NULL) AS null_page_values,
    COUNT(*) FILTER (WHERE special_day IS NULL) AS null_special_day,
    COUNT(*) FILTER (WHERE month IS NULL OR TRIM(month) = '') AS null_month,
    COUNT(*) FILTER (WHERE visitor_type IS NULL OR TRIM(visitor_type) = '') AS null_visitor_type,
    COUNT(*) FILTER (WHERE weekend IS NULL) AS null_weekend,
    COUNT(*) FILTER (WHERE revenue IS NULL) AS null_revenue
FROM analytics.raw_online_shoppers;

-- 2. Exact duplicate assessment across all 18 source columns
WITH dup_groups AS (
    SELECT
        administrative, administrative_duration,
        informational, informational_duration,
        product_related, product_related_duration,
        bounce_rates, exit_rates, page_values, special_day,
        month, operating_systems, browser, region, traffic_type,
        visitor_type, weekend, revenue,
        COUNT(*) AS grp_count
    FROM analytics.raw_online_shoppers
    GROUP BY
        administrative, administrative_duration,
        informational, informational_duration,
        product_related, product_related_duration,
        bounce_rates, exit_rates, page_values, special_day,
        month, operating_systems, browser, region, traffic_type,
        visitor_type, weekend, revenue
    HAVING COUNT(*) > 1
)
SELECT
    COUNT(*) AS duplicate_pattern_count,
    COALESCE(SUM(grp_count), 0) AS total_rows_in_duplicate_groups,
    COALESCE(SUM(grp_count - 1), 0) AS extra_duplicate_rows,
    COALESCE(SUM(CASE WHEN revenue = TRUE THEN grp_count - 1 ELSE 0 END), 0) AS extra_dup_revenue_true
FROM dup_groups;

-- 3. Validity, range, and logical consistency checks
SELECT
    COUNT(*) AS total_rows,
    COUNT(*) FILTER (
        WHERE administrative < 0 OR administrative_duration < 0
           OR informational < 0 OR informational_duration < 0
           OR product_related < 0 OR product_related_duration < 0
           OR bounce_rates < 0 OR exit_rates < 0 OR page_values < 0 OR special_day < 0
    ) AS negative_value_rows,
    COUNT(*) FILTER (WHERE bounce_rates > 0.2000001 OR exit_rates > 0.2000001) AS rate_gt_02_rows,
    COUNT(*) FILTER (WHERE (administrative + informational + product_related) = 0) AS zero_total_pages_rows,
    COUNT(*) FILTER (WHERE administrative = 0 AND administrative_duration > 0) AS admin_cnt0_dur_pos,
    COUNT(*) FILTER (WHERE administrative > 0 AND administrative_duration = 0) AS admin_cnt_pos_dur0,
    COUNT(*) FILTER (WHERE informational = 0 AND informational_duration > 0) AS info_cnt0_dur_pos,
    COUNT(*) FILTER (WHERE informational > 0 AND informational_duration = 0) AS info_cnt_pos_dur0,
    COUNT(*) FILTER (WHERE product_related = 0 AND product_related_duration > 0) AS prod_cnt0_dur_pos,
    COUNT(*) FILTER (WHERE product_related > 0 AND product_related_duration = 0) AS prod_cnt_pos_dur0,
    COUNT(*) FILTER (WHERE bounce_rates > exit_rates) AS bounce_gt_exit_rows,
    ROUND(MAX(CASE WHEN bounce_rates > exit_rates THEN bounce_rates - exit_rates ELSE 0 END)::numeric, 6) AS max_bounce_minus_exit
FROM analytics.raw_online_shoppers;

-- 4. Descriptive statistics for continuous & count variables
WITH unpivoted AS (
    SELECT 'Administrative' AS metric, administrative::double precision AS val FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Administrative_Duration', administrative_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Informational', informational::double precision FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Informational_Duration', informational_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ProductRelated', product_related::double precision FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ProductRelated_Duration', product_related_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'BounceRates', bounce_rates FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ExitRates', exit_rates FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'PageValues', page_values FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'SpecialDay', special_day FROM analytics.raw_online_shoppers
)
SELECT
    metric,
    COUNT(*) AS n,
    ROUND(MIN(val)::numeric, 4) AS min_val,
    ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY val)::numeric, 4) AS p25,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY val)::numeric, 4) AS median_val,
    ROUND(AVG(val)::numeric, 4) AS mean_val,
    ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY val)::numeric, 4) AS p75,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY val)::numeric, 4) AS p95,
    ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY val)::numeric, 4) AS p99,
    ROUND(MAX(val)::numeric, 4) AS max_val,
    ROUND(STDDEV_SAMP(val)::numeric, 4) AS stddev_val
FROM unpivoted
GROUP BY metric
ORDER BY metric;

-- 5. IQR extreme value counts (statistical extremes vs errors)
WITH bounds AS (
    SELECT
        metric,
        PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY val) AS q1,
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY val) AS q3
    FROM (
        SELECT 'Administrative' AS metric, administrative::double precision AS val FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'Administrative_Duration', administrative_duration FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'Informational', informational::double precision FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'Informational_Duration', informational_duration FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'ProductRelated', product_related::double precision FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'ProductRelated_Duration', product_related_duration FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'BounceRates', bounce_rates FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'ExitRates', exit_rates FROM analytics.raw_online_shoppers
        UNION ALL SELECT 'PageValues', page_values FROM analytics.raw_online_shoppers
    ) u
    GROUP BY metric
),
vals AS (
    SELECT 'Administrative' AS metric, administrative::double precision AS val FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Administrative_Duration', administrative_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Informational', informational::double precision FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'Informational_Duration', informational_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ProductRelated', product_related::double precision FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ProductRelated_Duration', product_related_duration FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'BounceRates', bounce_rates FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'ExitRates', exit_rates FROM analytics.raw_online_shoppers
    UNION ALL SELECT 'PageValues', page_values FROM analytics.raw_online_shoppers
)
SELECT
    v.metric,
    ROUND(b.q1::numeric, 4) AS q1,
    ROUND(b.q3::numeric, 4) AS q3,
    ROUND((b.q3 - b.q1)::numeric, 4) AS iqr,
    ROUND((b.q3 + 1.5 * (b.q3 - b.q1))::numeric, 4) AS upper_fence_15iqr,
    COUNT(*) FILTER (WHERE v.val > b.q3 + 1.5 * (b.q3 - b.q1)) AS upper_outliers,
    ROUND((COUNT(*) FILTER (WHERE v.val > b.q3 + 1.5 * (b.q3 - b.q1)) * 100.0 / COUNT(*))::numeric, 2) AS upper_outlier_pct
FROM vals v
JOIN bounds b ON v.metric = b.metric
GROUP BY v.metric, b.q1, b.q3
ORDER BY upper_outlier_pct DESC;
