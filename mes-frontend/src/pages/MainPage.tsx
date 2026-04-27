import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar/Sidebar';
import OrderTable from '../components/production/OrderTable';
import OrderDetailPanel from '../components/production/OrderDetailPanel';
import DefectDashboard from '../components/defect/DefectDashboard';
import { useAuthStore } from '../store/authStore';
import { useProductionStore } from '../store/productionStore';
import './MainPage.css';

const POLL_MS = 60_000; // 1분 Polling

const MainPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { fetchOrders, selectedLineId } = useProductionStore();
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState<'production' | 'dashboard'>('production');
  const [activePdfPartNo, setActivePdfPartNo] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
  }, [isAuthenticated, navigate]);

  // 1분 Polling
  useEffect(() => {
    if (!selectedLineId) return;
    const id = setInterval(fetchOrders, POLL_MS);
    return () => clearInterval(id);
  }, [selectedLineId, fetchOrders]);

  const handleStandardCheck = (partNo: string) => {
    setActivePdfPartNo(partNo);
  };

  return (
    <div className="main-page">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      <div className="main-content">
        {activeView === 'dashboard' ? (
          <div className="dashboard-page-wrap">
            <DefectDashboard />
          </div>
        ) : (
          <div className="production-page-wrap">
            {!selectedLineId ? (
              <div className="no-line-selected">
                <div className="no-line-icon">⬅</div>
                <p>좌측 사이드바에서 라인을 선택하세요</p>
              </div>
            ) : (
              <>
                {/* 좌측: 발주 테이블 */}
                <section className="production-left">
                  <OrderTable onStandardCheck={handleStandardCheck} />
                </section>
                {/* 우측: 상세 패널 */}
                <section className="production-right">
                  <OrderDetailPanel activePdfPartNo={activePdfPartNo} />
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MainPage;
