/**
 * run_sql_pipeline.mjs
 * Reproducible PostgreSQL ingestion, quality profiling, cleaning, transformation,
 * EDA, and analytical verification runner using persistent PGlite storage.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(
  path.resolve('dashboard/sql/package.json')
);
const { PGlite } = require('@electric-sql/pglite');

const ROOT = process.cwd();
const CSV_PATH = path.join(ROOT, 'dataset', 'online_shoppers_intention.csv');
const PGDATA_DIR = path.join(ROOT, 'dashboard', 'sql', 'pgdata');

function parseCsvLine(line) {
  return line.split(',').map((v) => v.trim());
}

async function execSqlFile(db, filePath, label) {
  const sql = fs.readFileSync(filePath, 'utf8');
  console.log(`\n=== Executing ${label} (${path.basename(filePath)}) ===`);
  const results = await db.exec(sql);
  return results;
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`Dataset not found at ${CSV_PATH}`);
  }

  fs.mkdirSync(PGDATA_DIR, { recursive: true });
  const db = new PGlite(PGDATA_DIR);
  await db.waitReady;

  const ver = await db.query('SELECT version() AS ver;');
  console.log('PostgreSQL Engine:', ver.rows[0].ver);

  // 1. Schema
  await execSqlFile(db, path.join(ROOT, 'script', '01_schema.sql'), 'Schema Setup');

  // 2. Load raw CSV data (equivalent to 02_load_data.sql COPY)
  await execSqlFile(db, path.join(ROOT, 'script', '02_load_data.sql'), 'Truncate Raw');
  const rawText = fs.readFileSync(CSV_PATH, 'utf8').trim();
  const lines = rawText.split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  if (header.length !== 18) {
    throw new Error(`Expected 18 columns, got ${header.length}`);
  }

  const batchSize = 500;
  let inserted = 0;
  await db.exec('BEGIN;');
  for (let i = 1; i < lines.length; i += batchSize) {
    const chunk = lines.slice(i, i + batchSize);
    const values = [];
    const placeholders = chunk.map((line, idx) => {
      const cols = parseCsvLine(line);
      const base = idx * 18;
      values.push(
        Number(cols[0]),
        Number(cols[1]),
        Number(cols[2]),
        Number(cols[3]),
        Number(cols[4]),
        Number(cols[5]),
        Number(cols[6]),
        Number(cols[7]),
        Number(cols[8]),
        Number(cols[9]),
        cols[10],
        Number(cols[11]),
        Number(cols[12]),
        Number(cols[13]),
        Number(cols[14]),
        cols[15],
        cols[16].toLowerCase() === 'true',
        cols[17].toLowerCase() === 'true'
      );
      const p = Array.from({ length: 18 }, (_, k) => `$${base + k + 1}`).join(', ');
      return `(${p})`;
    });

    await db.query(
      `INSERT INTO analytics.raw_online_shoppers (
        administrative, administrative_duration,
        informational, informational_duration,
        product_related, product_related_duration,
        bounce_rates, exit_rates, page_values, special_day,
        month, operating_systems, browser, region, traffic_type,
        visitor_type, weekend, revenue
      ) VALUES ${placeholders.join(', ')}`,
      values
    );
    inserted += chunk.length;
  }
  await db.exec('COMMIT;');
  console.log(`Inserted ${inserted} rows into analytics.raw_online_shoppers`);

  // 3. Data Quality Profiling
  const qualityResults = await execSqlFile(
    db,
    path.join(ROOT, 'script', '03_data_quality.sql'),
    'Data Quality Profiling'
  );
  qualityResults.forEach((res, idx) => {
    if (res.rows && res.rows.length > 0) {
      console.log(`\n[Quality Query #${idx + 1}]`);
      console.table(res.rows);
    }
  });

  // 4. Cleaning & Transformation
  await execSqlFile(
    db,
    path.join(ROOT, 'script', '04_cleaning_transformation.sql'),
    'Cleaning & Transformation'
  );
  const audit = await db.query(
    'SELECT stage_name, check_name, metric_value, notes FROM analytics.pipeline_audit_log ORDER BY audit_id;'
  );
  console.log('\n[Pipeline Reconciliation Audit Log]');
  console.table(audit.rows);

  // Export cleaned and transformed CSV derivatives into dataset/
  const cleanRes = await db.query('SELECT * FROM analytics.clean_online_shoppers ORDER BY session_id;');
  const transRes = await db.query('SELECT * FROM analytics.transformed_online_shoppers ORDER BY session_id;');

  const toCsv = (rows) => {
    if (!rows.length) return '';
    const keys = Object.keys(rows[0]);
    const headerLine = keys.join(',');
    const body = rows.map((r) =>
      keys
        .map((k) => {
          const val = r[k];
          if (val === null || val === undefined) return '';
          const s = String(val);
          return s.includes(',') ? `"${s}"` : s;
        })
        .join(',')
    );
    return [headerLine, ...body].join('\n');
  };

  fs.writeFileSync(path.join(ROOT, 'dataset', 'online_shoppers_cleaned.csv'), toCsv(cleanRes.rows), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'dataset', 'online_shoppers_transformed.csv'), toCsv(transRes.rows), 'utf8');
  console.log('Exported dataset/online_shoppers_cleaned.csv and dataset/online_shoppers_transformed.csv');

  // 5. EDA Queries
  const edaResults = await execSqlFile(db, path.join(ROOT, 'script', '05_eda.sql'), 'EDA');
  edaResults.forEach((res, idx) => {
    if (res.rows && res.rows.length > 0) {
      console.log(`\n[EDA Query #${idx + 1}]`);
      console.table(res.rows);
    }
  });

  // 6. Core Analysis Queries
  const analysisResults = await execSqlFile(
    db,
    path.join(ROOT, 'script', '06_analysis.sql'),
    'Core Analysis'
  );
  analysisResults.forEach((res, idx) => {
    if (res.rows && res.rows.length > 0) {
      console.log(`\n[Analysis Query #${idx + 1}]`);
      console.table(res.rows);
    }
  });

  // 7. Create Views & Verify Executive KPI View
  await execSqlFile(db, path.join(ROOT, 'script', '07_views.sql'), 'Analytical Views');
  const execKpi = await db.query('SELECT * FROM analytics.vw_executive_kpis;');
  console.log('\n[View: analytics.vw_executive_kpis]');
  console.table(execKpi.rows);

  await db.close();
  console.log('\nSQL Pipeline completed cleanly.');
}

main().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});
