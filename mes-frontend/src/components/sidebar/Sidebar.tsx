import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useProductionStore } from '../../store/productionStore';
import { useDefectStore } from '../../store/defectStore';
import './Sidebar.css';

const LINES = [1, 2, 3, 4, 5, 6];

interface SidebarProps {
  activeView: 'production' | 'dashboard';
  onViewChange: (v: 'production' | 'dashboard') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const { role, lineNumber, fullName } = useAuthStore();
  const { selectedLineId, setLine, fetchOrders } = useProductionStore();
  const { todaySummary, fetchTodaySummary } = useDefectStore();

  useEffect(() => {
    fetchTodaySummary();
    const id = setInterval(fetchTodaySummary, 60_000);
    return () => clearInterval(id);
  }, [fetchTodaySummary]);

  const handleLineClick = (lineNum: number) => {
    const lineId = lineNum; // lineNumber == id 매핑 (1번 라인 → id=1)
    setLine(lineId, lineNum);
    onViewChange('production');
    fetchOrders();
  };

  /** 해당 라인의 금일 불량 합계 */
  const lineDefectTotal = (lineNum: number) =>
    todaySummary
      .filter((s) => s.lineNumber === lineNum)
      .reduce((sum, s) => sum + s.totalQty, 0);

  /** 라인 목록: ADMIN은 전체, LINE_WORKER는 본인만 */
  const visibleLines = role === 'ADMIN' ? LINES : LINES.filter((n) => n === lineNumber);

  return (
    <aside className="sidebar">
      {/* 브랜드 */}
      <div className="sidebar-brand">
        <span className="sidebar-logo">⚙</span>
        <span className="sidebar-title">MES</span>
      </div>

      {/* 사용자 */}
      <div className="sidebar-user">
        <div className="sidebar-user-name">{fullName}</div>
        <div className="sidebar-user-role">{role === 'ADMIN' ? '관리자' : '작업자'}</div>
      </div>

      <nav className="sidebar-nav">
        {/* 라인 목록 */}
        <div className="sidebar-section-label">생산 라인</div>
        {visibleLines.map((lineNum) => {
          const defectTotal = lineDefectTotal(lineNum);
          const isActive = activeView === 'production' && selectedLineId === lineNum;
          return (
            <button
              key={lineNum}
              className={`sidebar-line-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleLineClick(lineNum)}
            >
              <span className="sidebar-line-label">{lineNum}번 라인</span>
              {defectTotal > 0 && (
                <span className="sidebar-defect-badge">{defectTotal}</span>
              )}
            </button>
          );
        })}

        {/* 전체현황 (관리자만) */}
        {role === 'ADMIN' && (
          <button
            className={`sidebar-menu-btn ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => onViewChange('dashboard')}
          >
            <span className="sidebar-menu-icon">📊</span>
            전체 불량현황
          </button>
        )}

        {/* 불량 미니패널 */}
        {todaySummary.length > 0 && (
          <div className="sidebar-mini-panel">
            <div className="sidebar-mini-title">금일 불량 현황</div>
            {LINES.map((lineNum) => {
              const total = lineDefectTotal(lineNum);
              if (total === 0) return null;
              return (
                <div key={lineNum} className="sidebar-mini-row">
                  <span>{lineNum}라인</span>
                  <span className="sidebar-mini-val">{total}</span>
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
