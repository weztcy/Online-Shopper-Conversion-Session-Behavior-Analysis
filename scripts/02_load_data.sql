-- ============================================================================
-- 02_load_data.sql
-- Standard PostgreSQL CSV ingestion script for psql / COPY execution.
-- Note: When executed via automated Node/PGlite pipeline (run_sql_pipeline.mjs),
--       CSV rows are streamed directly into analytics.raw_online_shoppers
--       using parameterized batch INSERTs equivalent to the COPY command below.
-- ============================================================================

TRUNCATE TABLE analytics.raw_online_shoppers RESTART IDENTITY CASCADE;

-- Standard psql client ingestion command (run from project root):
-- \copy analytics.raw_online_shoppers (
--     administrative, administrative_duration,
--     informational, informational_duration,
--     product_related, product_related_duration,
--     bounce_rates, exit_rates, page_values, special_day,
--     month, operating_systems, browser, region, traffic_type,
--     visitor_type, weekend, revenue
-- ) FROM 'dataset/online_shoppers_intention.csv' WITH (FORMAT csv, HEADER true);
