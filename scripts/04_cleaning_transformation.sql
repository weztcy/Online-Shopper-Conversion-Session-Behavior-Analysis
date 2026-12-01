-- ============================================================================
-- 04_cleaning_transformation.sql
-- Populates clean_online_shoppers and transformed_online_shoppers from raw data
-- and logs before/after reconciliation counts.
-- ============================================================================

TRUNCATE TABLE analytics.transformed_online_shoppers RESTART IDENTITY CASCADE;
TRUNCATE TABLE analytics.clean_online_shoppers RESTART IDENTITY CASCADE;
DELETE FROM analytics.pipeline_audit_log;

-- 1. Populate clean_online_shoppers
-- Cleaning rules:
--   a) Standardize Month string ('June' -> 'Jun') and map chronological month_num (1..12)
--   b) Trim string fields (month, visitor_type)
--   c) Annotate exact duplicates across all 18 source columns via window functions
--      rather than silently dropping records lacking session_id
--   d) Flag zero-page sessions, zero-duration-with-pages anomalies, and bounce > exit rows
WITH ranked_raw AS (
    SELECT
        raw_id,
        administrative,
        administrative_duration,
        informational,
        informational_duration,
        product_related,
        product_related_duration,
        bounce_rates,
        exit_rates,
        page_values,
        special_day,
        TRIM(month) AS month_raw,
        CASE TRIM(month)
            WHEN 'June' THEN 'Jun'
            ELSE TRIM(month)
        END AS month_code,
        CASE TRIM(month)
            WHEN 'Jan'  THEN 1
            WHEN 'Feb'  THEN 2
            WHEN 'Mar'  THEN 3
            WHEN 'Apr'  THEN 4
            WHEN 'May'  THEN 5
            WHEN 'June' THEN 6
            WHEN 'Jun'  THEN 6
            WHEN 'Jul'  THEN 7
            WHEN 'Aug'  THEN 8
            WHEN 'Sep'  THEN 9
            WHEN 'Oct'  THEN 10
            WHEN 'Nov'  THEN 11
            WHEN 'Dec'  THEN 12
        END AS month_num,
        operating_systems,
        browser,
        region,
        traffic_type,
        TRIM(visitor_type) AS visitor_type,
        weekend,
        revenue,
        COUNT(*) OVER (
            PARTITION BY
                administrative, administrative_duration,
                informational, informational_duration,
                product_related, product_related_duration,
                bounce_rates, exit_rates, page_values, special_day,
                TRIM(month), operating_systems, browser, region, traffic_type,
                TRIM(visitor_type), weekend, revenue
        ) AS duplicate_group_size,
        ROW_NUMBER() OVER (
            PARTITION BY
                administrative, administrative_duration,
                informational, informational_duration,
                product_related, product_related_duration,
                bounce_rates, exit_rates, page_values, special_day,
                TRIM(month), operating_systems, browser, region, traffic_type,
                TRIM(visitor_type), weekend, revenue
            ORDER BY raw_id
        ) AS duplicate_row_rank
    FROM analytics.raw_online_shoppers
)
INSERT INTO analytics.clean_online_shoppers (
    session_id,
    administrative, administrative_duration,
    informational, informational_duration,
    product_related, product_related_duration,
    bounce_rates, exit_rates, page_values, special_day,
    month_raw, month_code, month_num,
    operating_systems, browser, region, traffic_type,
    visitor_type, weekend, revenue,
    duplicate_group_size, duplicate_row_rank, is_exact_duplicate,
    is_zero_page_session, has_zero_dur_with_pages, has_bounce_gt_exit
)
SELECT
    raw_id AS session_id,
    administrative, administrative_duration,
    informational, informational_duration,
    product_related, product_related_duration,
    bounce_rates, exit_rates, page_values, special_day,
    month_raw, month_code, month_num,
    operating_systems, browser, region, traffic_type,
    visitor_type, weekend, revenue,
    duplicate_group_size,
    duplicate_row_rank,
    (duplicate_row_rank > 1) AS is_exact_duplicate,
    ((administrative + informational + product_related) = 0) AS is_zero_page_session,
    (
        (administrative > 0 AND administrative_duration = 0) OR
        (informational > 0 AND informational_duration = 0) OR
        (product_related > 0 AND product_related_duration = 0)
    ) AS has_zero_dur_with_pages,
    (bounce_rates > exit_rates) AS has_bounce_gt_exit
FROM ranked_raw;

-- 2. Populate transformed_online_shoppers with derived metrics & business tiers
INSERT INTO analytics.transformed_online_shoppers (
    session_id,
    administrative, administrative_duration,
    informational, informational_duration,
    product_related, product_related_duration,
    bounce_rates, exit_rates, page_values, special_day,
    month_code, month_num, quarter_label,
    operating_systems, browser, region, traffic_type,
    visitor_type, weekend, day_type_label, revenue, revenue_int,
    total_pages, total_duration_sec, avg_sec_per_page,
    product_page_share, admin_page_share, info_page_share,
    has_page_value, page_value_tier, engagement_tier, friction_tier,
    special_day_flag,
    is_exact_duplicate, is_zero_page_session, has_zero_dur_with_pages, has_bounce_gt_exit
)
SELECT
    c.session_id,
    c.administrative, c.administrative_duration,
    c.informational, c.informational_duration,
    c.product_related, c.product_related_duration,
    c.bounce_rates, c.exit_rates, c.page_values, c.special_day,
    c.month_code, c.month_num,
    CASE
        WHEN c.month_num BETWEEN 1 AND 3 THEN 'Q1'
        WHEN c.month_num BETWEEN 4 AND 6 THEN 'Q2'
        WHEN c.month_num BETWEEN 7 AND 9 THEN 'Q3'
        ELSE 'Q4'
    END AS quarter_label,
    c.operating_systems, c.browser, c.region, c.traffic_type,
    c.visitor_type, c.weekend,
    CASE WHEN c.weekend THEN 'Akhir Pekan' ELSE 'Hari Kerja' END AS day_type_label,
    c.revenue,
    CASE WHEN c.revenue THEN 1 ELSE 0 END AS revenue_int,
    (c.administrative + c.informational + c.product_related) AS total_pages,
    (c.administrative_duration + c.informational_duration + c.product_related_duration) AS total_duration_sec,
    CASE
        WHEN (c.administrative + c.informational + c.product_related) > 0
        THEN (c.administrative_duration + c.informational_duration + c.product_related_duration)
             / (c.administrative + c.informational + c.product_related)::double precision
        ELSE 0.0
    END AS avg_sec_per_page,
    CASE
        WHEN (c.administrative + c.informational + c.product_related) > 0
        THEN c.product_related::double precision / (c.administrative + c.informational + c.product_related)::double precision
        ELSE 0.0
    END AS product_page_share,
    CASE
        WHEN (c.administrative + c.informational + c.product_related) > 0
        THEN c.administrative::double precision / (c.administrative + c.informational + c.product_related)::double precision
        ELSE 0.0
    END AS admin_page_share,
    CASE
        WHEN (c.administrative + c.informational + c.product_related) > 0
        THEN c.informational::double precision / (c.administrative + c.informational + c.product_related)::double precision
        ELSE 0.0
    END AS info_page_share,
    (c.page_values > 0) AS has_page_value,
    CASE
        WHEN c.page_values = 0 THEN 'Nol (0)'
        WHEN c.page_values > 0 AND c.page_values <= 10 THEN 'Rendah (0-10]'
        WHEN c.page_values > 10 AND c.page_values <= 30 THEN 'Menengah (10-30]'
        ELSE 'Tinggi (>30)'
    END AS page_value_tier,
    CASE
        WHEN (c.administrative + c.informational + c.product_related) <= 5 THEN 'Ringan (<=5 Hal)'
        WHEN (c.administrative + c.informational + c.product_related) <= 20 THEN 'Sedang (6-20 Hal)'
        WHEN (c.administrative + c.informational + c.product_related) <= 50 THEN 'Mendalam (21-50 Hal)'
        ELSE 'Sangat Mendalam (>50 Hal)'
    END AS engagement_tier,
    CASE
        WHEN c.exit_rates <= 0.02 THEN 'Friksi Rendah (<=2%)'
        WHEN c.exit_rates <= 0.05 THEN 'Friksi Sedang (2-5%)'
        WHEN c.exit_rates < 0.20 THEN 'Friksi Tinggi (5-20%)'
        ELSE 'Pantulan Penuh (20%)'
    END AS friction_tier,
    (c.special_day > 0) AS special_day_flag,
    c.is_exact_duplicate,
    c.is_zero_page_session,
    c.has_zero_dur_with_pages,
    c.has_bounce_gt_exit
FROM analytics.clean_online_shoppers c;

-- 3. Record reconciliation audit log
INSERT INTO analytics.pipeline_audit_log (stage_name, check_name, metric_value, notes)
SELECT 'reconciliation', 'raw_row_count', COUNT(*), 'Total rows in raw_online_shoppers'
FROM analytics.raw_online_shoppers
UNION ALL
SELECT 'reconciliation', 'clean_row_count', COUNT(*), 'Total rows in clean_online_shoppers'
FROM analytics.clean_online_shoppers
UNION ALL
SELECT 'reconciliation', 'transformed_row_count', COUNT(*), 'Total rows in transformed_online_shoppers'
FROM analytics.transformed_online_shoppers
UNION ALL
SELECT 'reconciliation', 'raw_revenue_true_count', COUNT(*) FILTER (WHERE revenue), 'Converting sessions in raw'
FROM analytics.raw_online_shoppers
UNION ALL
SELECT 'reconciliation', 'transformed_revenue_true_count', COUNT(*) FILTER (WHERE revenue), 'Converting sessions in transformed'
FROM analytics.transformed_online_shoppers
UNION ALL
SELECT 'quality_flags', 'exact_duplicate_extra_rows', COUNT(*) FILTER (WHERE is_exact_duplicate), 'Rows flagged as exact 18-col duplicate (rank > 1)'
FROM analytics.clean_online_shoppers
UNION ALL
SELECT 'quality_flags', 'zero_page_sessions', COUNT(*) FILTER (WHERE is_zero_page_session), 'Rows with total_pages = 0'
FROM analytics.clean_online_shoppers
UNION ALL
SELECT 'quality_flags', 'zero_dur_with_pages', COUNT(*) FILTER (WHERE has_zero_dur_with_pages), 'Rows with page count > 0 and duration = 0'
FROM analytics.clean_online_shoppers
UNION ALL
SELECT 'quality_flags', 'bounce_gt_exit', COUNT(*) FILTER (WHERE has_bounce_gt_exit), 'Rows with bounce_rates > exit_rates'
FROM analytics.clean_online_shoppers;
