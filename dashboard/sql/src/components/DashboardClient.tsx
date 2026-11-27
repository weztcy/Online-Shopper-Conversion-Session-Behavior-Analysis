'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Compass,
  Filter,
  Globe,
  Layers,
  Lightbulb,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Table2,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { DashboardData, DashboardFilters } from '@/lib/queries';

interface Props {
  initialData: DashboardData;
}

const MONTHS = ['Feb', 'Mar', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NAV_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan Eksekutif', icon: Activity },
  { id: 'tren', label: 'Tren & Perilaku Funnel', icon: TrendingUp },
  { id: 'perilaku', label: 'Nilai Halaman & Friksi', icon: Layers },
  { id: 'segmen', label: 'Segmen & Kanal Trafik', icon: Users },
  { id: 'tabel', label: 'Tabel Rincian Kinerja', icon: Table2 },
  { id: 'insight', label: 'Insight & Rekomendasi', icon: Lightbulb },
];

const PV_TIERS = ['Nol (0)', 'Rendah (0-10]', 'Menengah (10-30]', 'Tinggi (>30)'];
const FRICTION_TIERS = [
  'Friksi Rendah (<=2%)',
  'Friksi Sedang (2-5%)',
  'Friksi Tinggi (5-20%)',
  'Pantulan Penuh (20%)',
];

function formatInt(n: number) {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

function formatDec(n: number, digits = 2) {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

function MatrixCellBadge({ cr, sessions }: { cr: number; sessions: number }) {
  let bg = 'bg-slate-800/70 border-slate-700/60 text-slate-300';
  if (cr >= 70) bg = 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200';
  else if (cr >= 50) bg = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300';
  else if (cr >= 30) bg = 'bg-sky-500/20 border-sky-400/40 text-sky-200';
  else if (cr >= 10) bg = 'bg-amber-500/15 border-amber-400/40 text-amber-200';
  else if (sessions > 0) bg = 'bg-rose-500/15 border-rose-500/30 text-rose-200';

  return (
    <div className={`rounded-lg border px-1.5 py-1.5 text-center ${bg}`}>
      <div className="text-xs font-bold tabular-nums">{formatDec(cr, 2)}%</div>
      <div className="mt-0.5 text-[10px] text-slate-300/80 tabular-nums whitespace-nowrap">
        {formatInt(sessions)} sesi
      </div>
    </div>
  );
}

export default function DashboardClient({ initialData }: Props) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [filters, setFilters] = useState<DashboardFilters>({
    month: 'ALL',
    visitorType: 'ALL',
    dayType: 'ALL',
    excludeDuplicates: false,
  });
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('ringkasan');
  const [tableTab, setTableTab] = useState<'traffic' | 'region'>('traffic');

  const applyFilter = async (next: DashboardFilters) => {
    setFilters(next);
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        month: next.month,
        visitorType: next.visitorType,
        dayType: next.dayType,
        excludeDuplicates: String(next.excludeDuplicates),
      });
      const res = await fetch(`/api/dashboard?${qs.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as DashboardData;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    applyFilter({
      month: 'ALL',
      visitorType: 'ALL',
      dayType: 'ALL',
      excludeDuplicates: false,
    });
  };

  const { kpis } = data;
  const baselineCr = 15.47;
  const crDelta = Number((kpis.conversion_rate_pct - baselineCr).toFixed(2));

  const convTrue = data.revenueComparison.find((r) => r.revenue);
  const convFalse = data.revenueComparison.find((r) => !r.revenue);

  const visitorChartData = useMemo(() => {
    const types = ['New_Visitor', 'Returning_Visitor', 'Other'];
    return types.map((vt) => {
      const wkday = data.visitorDay.find(
        (d) => d.visitor_type === vt && d.day_type_label === 'Hari Kerja'
      );
      const wkend = data.visitorDay.find(
        (d) => d.visitor_type === vt && d.day_type_label === 'Akhir Pekan'
      );
      return {
        visitorType: vt === 'Returning_Visitor' ? 'Returning' : vt === 'New_Visitor' ? 'New Visitor' : 'Other',
        hariKerjaCr: wkday?.conversion_rate_pct ?? 0,
        akhirPekanCr: wkend?.conversion_rate_pct ?? 0,
        hariKerjaSessions: wkday?.sessions ?? 0,
        akhirPekanSessions: wkend?.sessions ?? 0,
      };
    });
  }, [data.visitorDay]);

  const trafficChartData = useMemo(
    () =>
      data.trafficTypes.slice(0, 10).map((t) => ({
        name: `Kode ${t.traffic_type}`,
        sessions: t.sessions,
        conversions: t.conversions,
        conversionRate: t.conversion_rate_pct,
        pageValues: t.avg_page_values,
      })),
    [data.trafficTypes]
  );

  const regionChartData = useMemo(
    () =>
      data.regions.map((r) => ({
        name: `Reg. ${r.region}`,
        sessions: r.sessions,
        conversions: r.conversions,
        conversionRate: r.conversion_rate_pct,
      })),
    [data.regions]
  );

  const matrixLookup = useMemo(() => {
    const map = new Map<string, { cr: number; sessions: number }>();
    for (const m of data.matrix) {
      map.set(`${m.page_value_tier}__${m.friction_tier}`, {
        cr: m.conversion_rate_pct,
        sessions: m.sessions,
      });
    }
    return map;
  }, [data.matrix]);

  return (
    <div className="flex min-h-screen bg-[#070b14] text-slate-100">
      {/* Sticky full-height Sidebar */}
      <aside className="w-[248px] shrink-0 border-r border-slate-800/80 bg-[#0b1120] self-stretch">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-2.5 pb-5 border-b border-slate-800/80">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  E-Commerce BI
                </p>
                <p className="text-xs text-slate-400">Analisis Konversi Sesi</p>
              </div>
            </div>

            <nav className="mt-5 space-y-1">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Bagian Dashboard
              </p>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setActiveSection(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl border border-slate-800 bg-[#101829] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                Cakupan Data Aktif
              </div>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-400">Periode</dt>
                  <dd className="font-medium text-slate-200">Feb–Dec 2026</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Bulan Absen</dt>
                  <dd className="font-medium text-amber-300">Jan &amp; Apr</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Granularitas</dt>
                  <dd className="font-medium text-slate-200">Per Sesi</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Duplikat 18-Kolom</dt>
                  <dd className="font-medium text-slate-200">
                    {formatInt(kpis.duplicate_rows_in_scope)} baris
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0f172a]/70 p-3 text-[11px] leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-300">Disusun oleh</p>
            <p className="text-slate-200">Yohanes Dimas Pratama</p>
            <p className="text-slate-400">Data Analyst · 2026</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-6 py-5 lg:px-8">
        {/* Header */}
        <header
          id="ringkasan"
          className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-300">
                <Calendar className="h-3 w-3" />
                Periode Observasi: 2026 (10 Bulan: Feb–Dec)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-slate-300">
                Sumber: Log Sesi Pengunjung E-Commerce
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white lg:text-[26px]">
              Online Shopper Conversion &amp; Session Behavior Analysis
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Pemantauan tingkat konversi pembelian, kedalaman penelusuran funnel, sinyal nilai halaman, friksi keluar, dan efektivitas kanal akuisisi.
            </p>
          </div>
          {loading && (
            <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300">
              Memperbarui metrik...
            </span>
          )}
        </header>

        {/* Global Filters */}
        <section
          aria-label="Filter Global Dashboard"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-[#0d1424] p-3.5"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 pr-1">
            <Filter className="h-3.5 w-3.5 text-emerald-400" />
            Filter
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Bulan:</span>
            <select
              value={filters.month}
              onChange={(e) => applyFilter({ ...filters, month: e.target.value })}
              className="rounded-lg border border-slate-700 bg-[#131d33] px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="ALL">Semua Bulan (10)</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Pengunjung:</span>
            <select
              value={filters.visitorType}
              onChange={(e) => applyFilter({ ...filters, visitorType: e.target.value })}
              className="rounded-lg border border-slate-700 bg-[#131d33] px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="Returning_Visitor">Returning_Visitor</option>
              <option value="New_Visitor">New_Visitor</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Tipe Hari:</span>
            <select
              value={filters.dayType}
              onChange={(e) => applyFilter({ ...filters, dayType: e.target.value })}
              className="rounded-lg border border-slate-700 bg-[#131d33] px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="ALL">Hari Kerja &amp; Akhir Pekan</option>
              <option value="WEEKDAY">Hari Kerja</option>
              <option value="WEEKEND">Akhir Pekan</option>
            </select>
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700/80 bg-[#131d33] px-2.5 py-1.5 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={filters.excludeDuplicates}
              onChange={(e) =>
                applyFilter({ ...filters, excludeDuplicates: e.target.checked })
              }
              className="h-3.5 w-3.5 accent-emerald-500"
            />
            <span>Keluarkan Duplikat Identik (125)</span>
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700/80 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </section>

        {/* 5 KPI Cards */}
        <section className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-800 bg-[#11192c] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Sesi</span>
              <Activity className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white tabular-nums">
              {formatInt(kpis.total_sessions)}
            </div>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {formatInt(kpis.non_conversions)} sesi tanpa transaksi
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#11192c] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Konversi (Revenue)</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-300 tabular-nums">
              {formatInt(kpis.total_conversions)}
            </div>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {formatDec(kpis.conv_from_positive_pv_pct, 1)}% berasal dari PageValues &gt; 0
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-[#11192c] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Conversion Rate</span>
              <ArrowUpRight className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white tabular-nums">
              {formatDec(kpis.conversion_rate_pct, 2)}%
            </div>
            <p className="mt-1 text-xs tabular-nums">
              <span className={crDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {crDelta >= 0 ? `+${formatDec(crDelta, 2)}` : formatDec(crDelta, 2)} pp
              </span>{' '}
              <span className="text-slate-400">vs baseline 15,47%</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#11192c] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Rata-Rata PageValues</span>
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-amber-300 tabular-nums">
              {formatDec(kpis.avg_page_values, 2)}
            </div>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {formatDec(kpis.positive_pv_share_pct, 2)}% sesi bernilai positif
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#11192c] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Rata-Rata Exit &amp; Bounce</span>
              <AlertTriangle className="h-4 w-4 text-rose-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-rose-300 tabular-nums">
              {formatDec(kpis.avg_exit_pct, 2)}%
            </div>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              Bounce Rate: {formatDec(kpis.avg_bounce_pct, 2)}% · {formatDec(kpis.avg_total_pages, 1)} hal/sesi
            </p>
          </div>
        </section>

        {/* Section 2: Monthly Trend + Revenue vs Non-Revenue Behavior Comparison */}
        <section id="tren" className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Tren Volume Sesi &amp; Conversion Rate Bulanan
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Puncak konversi terjadi pada Nov (25,35%), sedangkan puncak trafik May hanya mengonversi 10,85%
                </p>
              </div>
              <span className="rounded-md bg-slate-800 px-2 py-1 text-[11px] text-slate-300">
                10 Bulan Observasi
              </span>
            </div>
            <div className="mt-4 h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data.monthly} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month_code" stroke="#94a3b8" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#10b981"
                    fontSize={12}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    yAxisId="left"
                    dataKey="sessions"
                    name="Total Sesi"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="conversions"
                    name="Konversi"
                    fill="#0ea5e9"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="conversion_rate_pct"
                    name="Conversion Rate (%)"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10b981' }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#11192c] p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Profil Perilaku: Berkonversi vs Non-Konversi
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Perbandingan rata-rata metrik sesi antara transaksi berhasil dan gagal
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {[
                {
                  label: 'Rata-Rata PageValues',
                  tVal: convTrue ? formatDec(convTrue.avg_page_values, 2) : '0,00',
                  fVal: convFalse ? formatDec(convFalse.avg_page_values, 2) : '0,00',
                  note: '13,8x lebih tinggi pada sesi berkonversi',
                  accent: 'text-emerald-300',
                },
                {
                  label: 'Halaman Produk (ProductRelated)',
                  tVal: convTrue ? `${formatDec(convTrue.avg_product, 1)} hal` : '0',
                  fVal: convFalse ? `${formatDec(convFalse.avg_product, 1)} hal` : '0',
                  note: '+67,9% eksplorasi katalog lebih dalam',
                  accent: 'text-sky-300',
                },
                {
                  label: 'Total Durasi Sesi',
                  tVal: convTrue ? `${formatInt(convTrue.avg_duration_sec)} dtk` : '0',
                  fVal: convFalse ? `${formatInt(convFalse.avg_duration_sec)} dtk` : '0',
                  note: '±34,2 menit vs ±19,6 menit',
                  accent: 'text-sky-300',
                },
                {
                  label: 'Rata-Rata Exit Rate',
                  tVal: convTrue ? `${formatDec(convTrue.avg_exit_pct, 2)}%` : '0%',
                  fVal: convFalse ? `${formatDec(convFalse.avg_exit_pct, 2)}%` : '0%',
                  note: '2,42x lebih rendah pada sesi berkonversi',
                  accent: 'text-amber-300',
                },
                {
                  label: 'Rata-Rata Bounce Rate',
                  tVal: convTrue ? `${formatDec(convTrue.avg_bounce_pct, 2)}%` : '0%',
                  fVal: convFalse ? `${formatDec(convFalse.avg_bounce_pct, 2)}%` : '0%',
                  note: '~5x lebih rendah pada sesi berkonversi',
                  accent: 'text-rose-300',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-slate-800/90 bg-[#0d1424] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{row.label}</span>
                    <span className="text-[11px] text-slate-400">{row.note}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-sm tabular-nums">
                    <div>
                      <span className="text-[11px] text-slate-400 mr-1.5">Revenue = True:</span>
                      <span className={`font-bold ${row.accent}`}>{row.tVal}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 mr-1.5">False:</span>
                      <span className="font-semibold text-slate-300">{row.fVal}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: PageValue Tier, Engagement Tier, and Matrix */}
        <section id="perilaku" className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-3 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <h2 className="text-base font-semibold text-white">
              Conversion Rate menurut Tier PageValues
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              22,14% sesi bernilai positif menyumbang 80,61% seluruh pembelian
            </p>
            <div className="mt-4 h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.pageValueTiers} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="page_value_tier"
                    stroke="#94a3b8"
                    fontSize={10}
                    interval={0}
                    tickFormatter={(v: string) =>
                      v
                        .replace('Rendah ', '')
                        .replace('Menengah ', '')
                        .replace('Tinggi ', '')
                    }
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="conversion_rate_pct"
                    name="Conversion Rate (%)"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  >
                    {data.pageValueTiers.map((entry, idx) => (
                      <Cell
                        key={entry.page_value_tier}
                        fill={['#64748b', '#38bdf8', '#10b981', '#059669'][idx] || '#10b981'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <h2 className="text-base font-semibold text-white">
              Conversion Rate menurut Kedalaman Sesi
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Eksplorasi halaman yang lebih dalam berasosiasi dengan CR naik hingga 25,36%
            </p>
            <div className="mt-4 h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.engagementTiers} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="engagement_tier"
                    stroke="#94a3b8"
                    fontSize={10}
                    interval={0}
                    tickFormatter={(v: string) => v.split(' ')[0]}
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="conversion_rate_pct"
                    name="Conversion Rate (%)"
                    fill="#38bdf8"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <h2 className="text-base font-semibold text-white">
              Matriks Konversi: PageValues × Friksi Keluar
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Kombinasi PageValues Tinggi (&gt;30) dan Exit Rate rendah (&le;2%) mencapai 80,98%
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-separate border-spacing-1 text-left text-[11px]">
                <thead>
                  <tr>
                    <th className="text-slate-400 font-medium">PageValue</th>
                    <th className="text-center text-slate-400 font-medium">&le;2%</th>
                    <th className="text-center text-slate-400 font-medium">2–5%</th>
                    <th className="text-center text-slate-400 font-medium">5–20%</th>
                    <th className="text-center text-slate-400 font-medium">20%</th>
                  </tr>
                </thead>
                <tbody>
                  {PV_TIERS.slice()
                    .reverse()
                    .map((pv) => (
                      <tr key={pv}>
                        <td className="pr-1 font-medium text-slate-200 whitespace-nowrap">
                          {pv.replace('Menengah ', '').replace('Rendah ', '').replace('Tinggi ', '')}
                        </td>
                        {FRICTION_TIERS.map((fr) => {
                          const cell = matrixLookup.get(`${pv}__${fr}`);
                          return (
                            <td key={fr}>
                              {cell ? (
                                <MatrixCellBadge cr={cell.cr} sessions={cell.sessions} />
                              ) : (
                                <div className="rounded-lg border border-slate-800 bg-slate-900/40 px-1.5 py-1.5 text-center text-slate-600">
                                  —
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 4: VisitorType x Weekend, TrafficType, Region */}
        <section id="segmen" className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-4 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <h2 className="text-base font-semibold text-white">
              Tipe Pengunjung × Hari Kerja vs Akhir Pekan
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              New_Visitor unggul di Hari Kerja (26,09%); Returning_Visitor lebih tinggi di Akhir Pekan (16,50%)
            </p>
            <div className="mt-4 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visitorChartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="visitorType" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="hariKerjaCr"
                    name="Hari Kerja (%)"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="akhirPekanCr"
                    name="Akhir Pekan (%)"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Kinerja Top 10 Kanal Trafik (TrafficType)
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Kode 2 menyumbang 44,39% total konversi (21,65% CR); Kode 1, 3, &amp; 13 di bawah rata-rata
                </p>
              </div>
              <BarChart3 className="h-4 w-4 text-emerald-400 shrink-0 mt-1" />
            </div>
            <div className="mt-4 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trafficChartData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine
                    yAxisId="right"
                    y={15.47}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="sessions"
                    name="Total Sesi"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="conversionRate"
                    name="Conversion Rate (%)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#10b981' }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-3 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Sebaran Wilayah (Region 1–9)
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Wilayah 1 &amp; 3 menyerap 58,26% total trafik
                </p>
              </div>
              <Globe className="h-4 w-4 text-sky-400 shrink-0 mt-1" />
            </div>
            <div className="mt-4 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={regionChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 6, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={68} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="sessions"
                    name="Total Sesi"
                    fill="#0ea5e9"
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Section 5: Detailed Table */}
        <section id="tabel" className="mt-5 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-white">
                Tabel Rincian Kinerja Kanal Trafik &amp; Wilayah
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Kode numerik ditampilkan apa adanya karena kamus label bisnis belum tersedia pada sumber data
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-700 bg-[#0b1120] p-1">
              <button
                type="button"
                onClick={() => setTableTab('traffic')}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  tableTab === 'traffic'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Kanal Trafik (Top 12)
              </button>
              <button
                type="button"
                onClick={() => setTableTab('region')}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  tableTab === 'region'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Wilayah (Region 1–9)
              </button>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            {tableTab === 'traffic' ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Kode TrafficType</th>
                    <th className="py-2.5 px-3 text-right font-medium">Total Sesi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Porsi Sesi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Konversi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Porsi Konversi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Conversion Rate</th>
                    <th className="py-2.5 px-3 text-right font-medium">Avg PageValues</th>
                    <th className="py-2.5 px-3 text-right font-medium">Avg Bounce</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Porsi New Visitor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {data.trafficTypes.map((row) => (
                    <tr key={row.traffic_type} className="hover:bg-slate-800/30">
                      <td className="py-2 pr-3 font-semibold text-slate-100">
                        TrafficType {row.traffic_type}
                      </td>
                      <td className="py-2 px-3 text-right">{formatInt(row.sessions)}</td>
                      <td className="py-2 px-3 text-right text-slate-400">
                        {formatDec(row.session_share_pct, 2)}%
                      </td>
                      <td className="py-2 px-3 text-right font-medium text-emerald-300">
                        {formatInt(row.conversions)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-300">
                        {formatDec(row.conversion_share_pct, 2)}%
                      </td>
                      <td className="py-2 px-3 text-right">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 font-semibold ${
                            row.conversion_rate_pct >= 20
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : row.conversion_rate_pct >= 15
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {formatDec(row.conversion_rate_pct, 2)}%
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right text-amber-300">
                        {formatDec(row.avg_page_values, 2)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-300">
                        {formatDec(row.avg_bounce_pct, 2)}%
                      </td>
                      <td className="py-2 pl-3 text-right text-slate-300">
                        {formatDec(row.new_visitor_share_pct, 2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Kode Region</th>
                    <th className="py-2.5 px-3 text-right font-medium">Total Sesi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Porsi Sesi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Konversi</th>
                    <th className="py-2.5 px-3 text-right font-medium">Conversion Rate</th>
                    <th className="py-2.5 px-3 text-right font-medium">Avg PageValues</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Avg Exit Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {data.regions.map((row) => (
                    <tr key={row.region} className="hover:bg-slate-800/30">
                      <td className="py-2 pr-3 font-semibold text-slate-100">
                        Region {row.region}
                      </td>
                      <td className="py-2 px-3 text-right">{formatInt(row.sessions)}</td>
                      <td className="py-2 px-3 text-right text-slate-400">
                        {formatDec(row.session_share_pct, 2)}%
                      </td>
                      <td className="py-2 px-3 text-right font-medium text-emerald-300">
                        {formatInt(row.conversions)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold text-sky-300">
                        {formatDec(row.conversion_rate_pct, 2)}%
                      </td>
                      <td className="py-2 px-3 text-right text-amber-300">
                        {formatDec(row.avg_page_values, 2)}
                      </td>
                      <td className="py-2 pl-3 text-right text-slate-300">
                        {formatDec(row.avg_exit_pct, 2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Section 6: Evidence-Backed Insights & Recommendations + Limitations */}
        <section id="insight" className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#11192c] p-5">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-semibold text-white">
                Temuan Utama Berbasis Bukti
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300">
              <li className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3">
                <span className="font-semibold text-emerald-300">
                  1. PageValues Sebagai Penanda Niat Terkuat:
                </span>{' '}
                Sesi dengan <code className="text-slate-200">PageValues &gt; 0</code> (22,14% trafik) menghasilkan{' '}
                <strong className="text-white">80,61% total konversi</strong> (CR 56,34% vs 3,85% saat nol).
              </li>
              <li className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3">
                <span className="font-semibold text-sky-300">
                  2. Kesenjangan Segmen &amp; Bulan May vs Nov:
                </span>{' '}
                <code className="text-slate-200">New_Visitor</code> mengonversi 24,91% vs 13,93% pada{' '}
                <code className="text-slate-200">Returning_Visitor</code>. Bulan <code className="text-slate-200">Nov</code>{' '}
                menyumbang 39,83% pembelian (25,35% CR), sedangkan puncak trafik <code className="text-slate-200">May</code> hanya 10,85% CR.
              </li>
              <li className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3">
                <span className="font-semibold text-rose-300">
                  3. Ketimpangan Efisiensi Kanal Trafik:
                </span>{' '}
                <code className="text-slate-200">TrafficType 2</code> menghasilkan 44,39% konversi (CR 21,65%), sedangkan gabungan{' '}
                <code className="text-slate-200">TrafficType 1, 3, &amp; 13</code> (42,51% sesi) hanya mengonversi 9,25%.
              </li>
            </ul>
          </div>

          <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#11192c] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">
                  Rekomendasi Strategis &amp; Konteks Batasan
                </h2>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300">
                <li className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3">
                  <span className="font-semibold text-emerald-300">
                    Prioritas 1 — Optimasi Kanal &amp; Landing Experience:
                  </span>{' '}
                  Audit kualitas landing page dan penargetan pada <code className="text-slate-200">TrafficType 1, 3, 13</code> serta perluas kapasitas kanal berkinerja tinggi (<code className="text-slate-200">TrafficType 2, 8, 20</code>).
                </li>
                <li className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3">
                  <span className="font-semibold text-sky-300">
                    Prioritas 2 — Konversi Ulang Returning_Visitor &amp; Periode May/SpecialDay:
                  </span>{' '}
                  Sederhanakan jalur dari halaman produk ke keranjang agar sesi <code className="text-slate-200">Returning_Visitor</code> dan penjelajah awal <code className="text-slate-200">SpecialDay</code> berlanjut ke halaman bernilai konversi.
                </li>
              </ul>
            </div>

            <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-slate-400">
              <strong className="text-amber-300">Konteks &amp; Keterbatasan:</strong> Analisis bersifat asosiatif deskriptif (bukan kausal). Bulan <code className="text-slate-300">Jan</code> &amp; <code className="text-slate-300">Apr</code> tidak tersedia, nilai nominal transaksi dalam mata uang tidak tercatat, dan kamus label untuk kode <code className="text-slate-300">TrafficType</code>, <code className="text-slate-300">Region</code>, <code className="text-slate-300">OS</code>, serta <code className="text-slate-300">Browser</code> belum tersedia.
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-6 border-t border-slate-800/80 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Online Shopper Conversion &amp; Session Behavior Analysis · Cakupan: 12.330 Sesi (Deduplikasi: 12.205 Sesi)
          </span>
          <span>
            Formula CR: (Total Konversi / Total Sesi) × 100 · Disusun oleh Yohanes Dimas Pratama (2026)
          </span>
        </footer>
      </main>
    </div>
  );
}
