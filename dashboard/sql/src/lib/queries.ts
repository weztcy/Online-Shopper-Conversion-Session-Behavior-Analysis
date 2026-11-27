import { getDb } from './db';

export interface DashboardFilters {
  month: string;
  visitorType: string;
  dayType: string;
  excludeDuplicates: boolean;
}

export interface DashboardData {
  kpis: {
    total_sessions: number;
    total_conversions: number;
    non_conversions: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    positive_pv_share_pct: number;
    conv_from_positive_pv_pct: number;
    avg_bounce_pct: number;
    avg_exit_pct: number;
    avg_total_pages: number;
    avg_duration_sec: number;
    duplicate_rows_in_scope: number;
  };
  monthly: Array<{
    month_num: number;
    month_code: string;
    quarter_label: string;
    sessions: number;
    conversions: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    avg_product_pages: number;
    avg_exit_pct: number;
  }>;
  pageValueTiers: Array<{
    page_value_tier: string;
    sessions: number;
    session_share_pct: number;
    conversions: number;
    conversion_share_pct: number;
    conversion_rate_pct: number;
  }>;
  engagementTiers: Array<{
    engagement_tier: string;
    sessions: number;
    conversions: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    avg_exit_pct: number;
  }>;
  visitorDay: Array<{
    visitor_type: string;
    day_type_label: string;
    sessions: number;
    conversions: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    avg_bounce_pct: number;
    avg_exit_pct: number;
  }>;
  matrix: Array<{
    page_value_tier: string;
    friction_tier: string;
    sessions: number;
    conversions: number;
    conversion_rate_pct: number;
  }>;
  trafficTypes: Array<{
    traffic_type: number;
    sessions: number;
    session_share_pct: number;
    conversions: number;
    conversion_share_pct: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    avg_bounce_pct: number;
    avg_exit_pct: number;
    new_visitor_share_pct: number;
  }>;
  regions: Array<{
    region: number;
    sessions: number;
    session_share_pct: number;
    conversions: number;
    conversion_rate_pct: number;
    avg_page_values: number;
    avg_exit_pct: number;
  }>;
  revenueComparison: Array<{
    revenue: boolean;
    sessions: number;
    avg_admin: number;
    avg_info: number;
    avg_product: number;
    avg_duration_sec: number;
    avg_bounce_pct: number;
    avg_exit_pct: number;
    avg_page_values: number;
  }>;
}

export async function queryDashboardData(filters: DashboardFilters): Promise<DashboardData> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: (string | boolean)[] = [];

  if (filters.month && filters.month !== 'ALL') {
    params.push(filters.month);
    conditions.push(`month_code = $${params.length}`);
  }
  if (filters.visitorType && filters.visitorType !== 'ALL') {
    params.push(filters.visitorType);
    conditions.push(`visitor_type = $${params.length}`);
  }
  if (filters.dayType === 'WEEKEND') {
    params.push(true);
    conditions.push(`weekend = $${params.length}`);
  } else if (filters.dayType === 'WEEKDAY') {
    params.push(false);
    conditions.push(`weekend = $${params.length}`);
  }
  if (filters.excludeDuplicates) {
    conditions.push(`is_exact_duplicate = FALSE`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [
    kpiRes,
    monthlyRes,
    pvTierRes,
    engTierRes,
    visitorDayRes,
    matrixRes,
    trafficRes,
    regionRes,
    revCompRes,
  ] = await Promise.all([
    db.query(
      `SELECT
        COUNT(*)::int AS total_sessions,
        COUNT(*) FILTER (WHERE revenue)::int AS total_conversions,
        COUNT(*) FILTER (WHERE NOT revenue)::int AS non_conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE has_page_value) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS positive_pv_share_pct,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue AND has_page_value) * 100.0 / NULLIF(COUNT(*) FILTER (WHERE revenue), 0), 0)::numeric, 2)::float AS conv_from_positive_pv_pct,
        ROUND(COALESCE(AVG(bounce_rates * 100), 0)::numeric, 2)::float AS avg_bounce_pct,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct,
        ROUND(COALESCE(AVG(total_pages), 0)::numeric, 1)::float AS avg_total_pages,
        ROUND(COALESCE(AVG(total_duration_sec), 0)::numeric, 1)::float AS avg_duration_sec,
        COUNT(*) FILTER (WHERE is_exact_duplicate)::int AS duplicate_rows_in_scope
      FROM analytics.transformed_online_shoppers
      ${whereClause};`,
      params
    ),
    db.query(
      `SELECT
        month_num::int,
        TRIM(month_code) AS month_code,
        quarter_label,
        COUNT(*)::int AS sessions,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(AVG(product_related), 0)::numeric, 1)::float AS avg_product_pages,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY month_num, month_code, quarter_label
      ORDER BY month_num;`,
      params
    ),
    db.query(
      `SELECT
        page_value_tier,
        COUNT(*)::int AS sessions,
        ROUND(COALESCE(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 0)::numeric, 2)::float AS session_share_pct,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(SUM(COUNT(*) FILTER (WHERE revenue)) OVER (), 0), 0)::numeric, 2)::float AS conversion_share_pct,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY page_value_tier
      ORDER BY CASE page_value_tier
        WHEN 'Nol (0)' THEN 1
        WHEN 'Rendah (0-10]' THEN 2
        WHEN 'Menengah (10-30]' THEN 3
        ELSE 4
      END;`,
      params
    ),
    db.query(
      `SELECT
        engagement_tier,
        COUNT(*)::int AS sessions,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY engagement_tier
      ORDER BY CASE engagement_tier
        WHEN 'Ringan (<=5 Hal)' THEN 1
        WHEN 'Sedang (6-20 Hal)' THEN 2
        WHEN 'Mendalam (21-50 Hal)' THEN 3
        ELSE 4
      END;`,
      params
    ),
    db.query(
      `SELECT
        visitor_type,
        day_type_label,
        COUNT(*)::int AS sessions,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(AVG(bounce_rates * 100), 0)::numeric, 2)::float AS avg_bounce_pct,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY visitor_type, day_type_label
      ORDER BY visitor_type, day_type_label;`,
      params
    ),
    db.query(
      `SELECT
        page_value_tier,
        friction_tier,
        COUNT(*)::int AS sessions,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY page_value_tier, friction_tier;`,
      params
    ),
    db.query(
      `SELECT
        traffic_type::int,
        COUNT(*)::int AS sessions,
        ROUND(COALESCE(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 0)::numeric, 2)::float AS session_share_pct,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(SUM(COUNT(*) FILTER (WHERE revenue)) OVER (), 0), 0)::numeric, 2)::float AS conversion_share_pct,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(AVG(bounce_rates * 100), 0)::numeric, 2)::float AS avg_bounce_pct,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE visitor_type = 'New_Visitor') * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS new_visitor_share_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY traffic_type
      ORDER BY sessions DESC
      LIMIT 12;`,
      params
    ),
    db.query(
      `SELECT
        region::int,
        COUNT(*)::int AS sessions,
        ROUND(COALESCE(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 0)::numeric, 2)::float AS session_share_pct,
        COUNT(*) FILTER (WHERE revenue)::int AS conversions,
        ROUND(COALESCE(COUNT(*) FILTER (WHERE revenue) * 100.0 / NULLIF(COUNT(*), 0), 0)::numeric, 2)::float AS conversion_rate_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY region
      ORDER BY sessions DESC;`,
      params
    ),
    db.query(
      `SELECT
        revenue,
        COUNT(*)::int AS sessions,
        ROUND(COALESCE(AVG(administrative), 0)::numeric, 2)::float AS avg_admin,
        ROUND(COALESCE(AVG(informational), 0)::numeric, 2)::float AS avg_info,
        ROUND(COALESCE(AVG(product_related), 0)::numeric, 2)::float AS avg_product,
        ROUND(COALESCE(AVG(total_duration_sec), 0)::numeric, 1)::float AS avg_duration_sec,
        ROUND(COALESCE(AVG(bounce_rates * 100), 0)::numeric, 2)::float AS avg_bounce_pct,
        ROUND(COALESCE(AVG(exit_rates * 100), 0)::numeric, 2)::float AS avg_exit_pct,
        ROUND(COALESCE(AVG(page_values), 0)::numeric, 2)::float AS avg_page_values
      FROM analytics.transformed_online_shoppers
      ${whereClause}
      GROUP BY revenue
      ORDER BY revenue DESC;`,
      params
    ),
  ]);

  return {
    kpis: kpiRes.rows[0] as DashboardData['kpis'],
    monthly: monthlyRes.rows as DashboardData['monthly'],
    pageValueTiers: pvTierRes.rows as DashboardData['pageValueTiers'],
    engagementTiers: engTierRes.rows as DashboardData['engagementTiers'],
    visitorDay: visitorDayRes.rows as DashboardData['visitorDay'],
    matrix: matrixRes.rows as DashboardData['matrix'],
    trafficTypes: trafficRes.rows as DashboardData['trafficTypes'],
    regions: regionRes.rows as DashboardData['regions'],
    revenueComparison: revCompRes.rows as DashboardData['revenueComparison'],
  };
}
