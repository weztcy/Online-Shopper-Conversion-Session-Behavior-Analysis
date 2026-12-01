-- ============================================================================
-- 01_schema.sql
-- Online Shopper Conversion & Session Behavior Analysis
-- Target Engine: PostgreSQL 16+
-- Purpose: Create analytics schema, raw ingestion table, cleaned session table,
--          transformed analytical table, and data quality audit log table.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS analytics;

-- 1. Raw source table (preserves original CSV fields without alteration)
DROP TABLE IF EXISTS analytics.raw_online_shoppers CASCADE;
CREATE TABLE analytics.raw_online_shoppers (
    raw_id                   SERIAL PRIMARY KEY,
    administrative           INTEGER NOT NULL,
    administrative_duration  DOUBLE PRECISION NOT NULL,
    informational            INTEGER NOT NULL,
    informational_duration   DOUBLE PRECISION NOT NULL,
    product_related          INTEGER NOT NULL,
    product_related_duration DOUBLE PRECISION NOT NULL,
    bounce_rates             DOUBLE PRECISION NOT NULL,
    exit_rates               DOUBLE PRECISION NOT NULL,
    page_values              DOUBLE PRECISION NOT NULL,
    special_day              DOUBLE PRECISION NOT NULL,
    month                    VARCHAR(10) NOT NULL,
    operating_systems        SMALLINT NOT NULL,
    browser                  SMALLINT NOT NULL,
    region                   SMALLINT NOT NULL,
    traffic_type             SMALLINT NOT NULL,
    visitor_type             VARCHAR(30) NOT NULL,
    weekend                  BOOLEAN NOT NULL,
    revenue                  BOOLEAN NOT NULL,
    ingested_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_raw_month ON analytics.raw_online_shoppers (month);
CREATE INDEX idx_raw_revenue ON analytics.raw_online_shoppers (revenue);

-- 2. Cleaned session table (preserves all 12,330 raw rows with standardized
--    month format and explicit data-quality audit flags instead of silent drops)
DROP TABLE IF EXISTS analytics.clean_online_shoppers CASCADE;
CREATE TABLE analytics.clean_online_shoppers (
    session_id               INTEGER PRIMARY KEY,
    administrative           INTEGER NOT NULL CHECK (administrative >= 0),
    administrative_duration  DOUBLE PRECISION NOT NULL CHECK (administrative_duration >= 0),
    informational            INTEGER NOT NULL CHECK (informational >= 0),
    informational_duration   DOUBLE PRECISION NOT NULL CHECK (informational_duration >= 0),
    product_related          INTEGER NOT NULL CHECK (product_related >= 0),
    product_related_duration DOUBLE PRECISION NOT NULL CHECK (product_related_duration >= 0),
    bounce_rates             DOUBLE PRECISION NOT NULL CHECK (bounce_rates >= 0 AND bounce_rates <= 0.25),
    exit_rates               DOUBLE PRECISION NOT NULL CHECK (exit_rates >= 0 AND exit_rates <= 0.25),
    page_values              DOUBLE PRECISION NOT NULL CHECK (page_values >= 0),
    special_day              DOUBLE PRECISION NOT NULL CHECK (special_day >= 0 AND special_day <= 1),
    month_raw                VARCHAR(10) NOT NULL,
    month_code               CHAR(3) NOT NULL,
    month_num                SMALLINT NOT NULL CHECK (month_num BETWEEN 1 AND 12),
    operating_systems        SMALLINT NOT NULL,
    browser                  SMALLINT NOT NULL,
    region                   SMALLINT NOT NULL,
    traffic_type             SMALLINT NOT NULL,
    visitor_type             VARCHAR(30) NOT NULL,
    weekend                  BOOLEAN NOT NULL,
    revenue                  BOOLEAN NOT NULL,
    duplicate_group_size     INTEGER NOT NULL DEFAULT 1,
    duplicate_row_rank       INTEGER NOT NULL DEFAULT 1,
    is_exact_duplicate       BOOLEAN NOT NULL DEFAULT FALSE,
    is_zero_page_session     BOOLEAN NOT NULL DEFAULT FALSE,
    has_zero_dur_with_pages  BOOLEAN NOT NULL DEFAULT FALSE,
    has_bounce_gt_exit       BOOLEAN NOT NULL DEFAULT FALSE
);

-- 3. Transformed feature-engineered analytical table
DROP TABLE IF EXISTS analytics.transformed_online_shoppers CASCADE;
CREATE TABLE analytics.transformed_online_shoppers (
    session_id               INTEGER PRIMARY KEY REFERENCES analytics.clean_online_shoppers(session_id),
    administrative           INTEGER NOT NULL,
    administrative_duration  DOUBLE PRECISION NOT NULL,
    informational            INTEGER NOT NULL,
    informational_duration   DOUBLE PRECISION NOT NULL,
    product_related          INTEGER NOT NULL,
    product_related_duration DOUBLE PRECISION NOT NULL,
    bounce_rates             DOUBLE PRECISION NOT NULL,
    exit_rates               DOUBLE PRECISION NOT NULL,
    page_values              DOUBLE PRECISION NOT NULL,
    special_day              DOUBLE PRECISION NOT NULL,
    month_code               CHAR(3) NOT NULL,
    month_num                SMALLINT NOT NULL,
    quarter_label            VARCHAR(10) NOT NULL,
    operating_systems        SMALLINT NOT NULL,
    browser                  SMALLINT NOT NULL,
    region                   SMALLINT NOT NULL,
    traffic_type             SMALLINT NOT NULL,
    visitor_type             VARCHAR(30) NOT NULL,
    weekend                  BOOLEAN NOT NULL,
    day_type_label           VARCHAR(15) NOT NULL,
    revenue                  BOOLEAN NOT NULL,
    revenue_int              SMALLINT NOT NULL,
    -- Engineered engagement & behavioral features
    total_pages              INTEGER NOT NULL,
    total_duration_sec       DOUBLE PRECISION NOT NULL,
    avg_sec_per_page         DOUBLE PRECISION NOT NULL,
    product_page_share       DOUBLE PRECISION NOT NULL,
    admin_page_share         DOUBLE PRECISION NOT NULL,
    info_page_share          DOUBLE PRECISION NOT NULL,
    has_page_value           BOOLEAN NOT NULL,
    page_value_tier          VARCHAR(30) NOT NULL,
    engagement_tier          VARCHAR(30) NOT NULL,
    friction_tier            VARCHAR(30) NOT NULL,
    special_day_flag         BOOLEAN NOT NULL,
    is_exact_duplicate       BOOLEAN NOT NULL,
    is_zero_page_session     BOOLEAN NOT NULL,
    has_zero_dur_with_pages  BOOLEAN NOT NULL,
    has_bounce_gt_exit       BOOLEAN NOT NULL
);

CREATE INDEX idx_trans_month_num ON analytics.transformed_online_shoppers (month_num);
CREATE INDEX idx_trans_visitor_type ON analytics.transformed_online_shoppers (visitor_type);
CREATE INDEX idx_trans_traffic_type ON analytics.transformed_online_shoppers (traffic_type);
CREATE INDEX idx_trans_region ON analytics.transformed_online_shoppers (region);
CREATE INDEX idx_trans_pv_tier ON analytics.transformed_online_shoppers (page_value_tier);
CREATE INDEX idx_trans_eng_tier ON analytics.transformed_online_shoppers (engagement_tier);
CREATE INDEX idx_trans_revenue ON analytics.transformed_online_shoppers (revenue);

-- 4. Quality & reconciliation audit log
DROP TABLE IF EXISTS analytics.pipeline_audit_log CASCADE;
CREATE TABLE analytics.pipeline_audit_log (
    audit_id                 SERIAL PRIMARY KEY,
    stage_name               VARCHAR(60) NOT NULL,
    check_name               VARCHAR(100) NOT NULL,
    metric_value             DOUBLE PRECISION NOT NULL,
    notes                    TEXT NOT NULL,
    recorded_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
