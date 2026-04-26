import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { defectApi } from '../../api/defects';
import type {
  DefectSummaryItem, DefectWeeklyItem, DefectMonthlyItem, DefectTypeItem,
} from '../../types';
import './DefectDashboard.css';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend,
);

type TabKey = 'today' | 'weekly' | 'monthly' | 'type';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'today',   label: '라인별 현황' },
  { key: 'weekly',  label: '주간 집계' },
  { key: 'monthly', label: '월별 집계' },
  { key: 'type',    label: '유형 집계' },
];

const LINE_COLORS = [
  '#4263eb','#7bc8f6','#51cf66','#ffd43b','#ff6b6b','#cc5de8',
];

const DEFECT_TYPE_COLORS = [
  '#4263eb','#f76707','#2f9e44','#e03131','#7048e8','#0c8599',
];

const DefectDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [todayData, setTodayData]   = useState<DefectSummaryItem[]>([]);
  const [weeklyData, setWeeklyData] = useState<DefectWeeklyItem[]>([]);
  const [monthlyData, setMonthlyData] = useState<DefectMonthlyItem[]>([]);
  const [typeData, setTypeData]     = useState<DefectTypeItem[]>([]);
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    fetchTab(activeTab);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchTab = async (tab: TabKey) => {
    setLoading(true);
    try {
      if (tab === 'today')   setTodayData(await defectApi.todaySummary());
      if (tab === 'weekly')  setWeeklyData(await defectApi.weeklySummary());
      if (tab === 'monthly') setMonthlyData(await defectApi.monthlySummary());
      if (tab === 'type')    setTypeData(await defectApi.typeSummary());
    } catch { /* no-op */ }
    setLoading(false);
  };

  // ── 라인별 현황 (Bar) ──────────────────────────────────────
  const renderToday = () => {
    const lines = [...new Set(todayData.map(d => d.lineNumber))].sort();
    const types  = [...new Set(todayData.map(d => d.defectType))];
    const datasets = types.map((t, i) => ({
      label: t,
      data: lines.map(ln =>
        todayData.filter(d => d.lineNumber === ln && d.defectType === t)
                 .reduce((s, d) => s + d.totalQty, 0)
      ),
      backgroundColor: DEFECT_TYPE_COLORS[i % DEFECT_TYPE_COLORS.length],
      borderRadius: 4,
    }));
    return (
      <Bar
        data={{ labels: lines.map(n => `${n}번 라인`), datasets }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
        }}
      />
    );
  };

  // ── 주간 집계 (Line) ──────────────────────────────────────
  const renderWeekly = () => {
    const weeks = [...new Set(weeklyData.map(d => d.weekLabel))];
    const lines = [...new Set(weeklyData.map(d => d.lineNumber))].sort();
    const datasets = lines.map((ln, i) => ({
      label: `${ln}번 라인`,
      data: weeks.map(w =>
        weeklyData.filter(d => d.lineNumber === ln && d.weekLabel === w)
                  .reduce((s, d) => s + d.totalQty, 0)
      ),
      borderColor: LINE_COLORS[i % LINE_COLORS.length],
      backgroundColor: LINE_COLORS[i % LINE_COLORS.length] + '33',
      tension: .3, fill: false,
    }));
    return (
      <Line
        data={{ labels: weeks, datasets }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: { y: { beginAtZero: true } },
        }}
      />
    );
  };

  // ── 월별 집계 (Stacked Bar) ───────────────────────────────
  const renderMonthly = () => {
    const months = [...new Set(monthlyData.map(d => d.monthLabel))];
    const lines  = [...new Set(monthlyData.map(d => d.lineNumber))].sort();
    const datasets = lines.map((ln, i) => ({
      label: `${ln}번 라인`,
      data: months.map(m =>
        monthlyData.filter(d => d.lineNumber === ln && d.monthLabel === m)
                   .reduce((s, d) => s + d.totalQty, 0)
      ),
      backgroundColor: LINE_COLORS[i % LINE_COLORS.length],
      borderRadius: 4,
    }));
    return (
      <Bar
        data={{ labels: months, datasets }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
        }}
      />
    );
  };

  // ── 유형 집계 (Doughnut + Stacked Bar) ───────────────────
  const renderType = () => {
    const types = [...new Set(typeData.map(d => d.defectType))];
    const totals = types.map(t =>
      typeData.filter(d => d.defectType === t).reduce((s, d) => s + d.totalQty, 0)
    );
    const months  = [...new Set(typeData.filter(d => d.monthLabel).map(d => d.monthLabel!))];
    const stackedDatasets = types.map((t, i) => ({
      label: t,
      data: months.map(m =>
        typeData.filter(d => d.defectType === t && d.monthLabel === m)
                .reduce((s, d) => s + d.totalQty, 0)
      ),
      backgroundColor: DEFECT_TYPE_COLORS[i % DEFECT_TYPE_COLORS.length],
      borderRadius: 4,
    }));
    return (
      <div className="type-charts">
        <div className="doughnut-wrap">
          <Doughnut
            data={{
              labels: types,
              datasets: [{ data: totals, backgroundColor: DEFECT_TYPE_COLORS, hoverOffset: 8 }],
            }}
            options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'right' } },
            }}
          />
        </div>
        <div className="stacked-wrap">
          <Bar
            data={{ labels: months, datasets: stackedDatasets }}
            options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } },
              scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="defect-dashboard">
      <div className="dashboard-header">
        <h2>불량 현황 대시보드</h2>
      </div>

      {/* 탭 */}
      <div className="dashboard-tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`dashboard-tab ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 차트 영역 */}
      <div className="dashboard-chart-area card">
        {loading ? (
          <div className="dashboard-loading">데이터 불러오는 중...</div>
        ) : (
          <>
            {activeTab === 'today'   && renderToday()}
            {activeTab === 'weekly'  && renderWeekly()}
            {activeTab === 'monthly' && renderMonthly()}
            {activeTab === 'type'    && renderType()}
          </>
        )}
      </div>
    </div>
  );
};

export default DefectDashboard;
