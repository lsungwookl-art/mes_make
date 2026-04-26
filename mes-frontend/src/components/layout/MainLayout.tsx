import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';
import OrderList from '../order/OrderList';
import OrderDetail from '../order/OrderDetail';
import './MainLayout.css';

const POLLING_INTERVAL = 60 * 1000; // 1분

/**
 * 메인 레이아웃
 * - 상단 헤더 + 50:50 분할 (좌측 발주목록 / 우측 상세)
 * - 1분마다 발주 목록 자동 갱신 (Polling)
 */
const MainLayout: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { fetchOrders, lastUpdated, isLoading } = useOrderStore();
  const navigate = useNavigate();

  // 첫 로드 + 1분 Polling
  useEffect(() => {
    fetchOrders();
    const intervalId = setInterval(fetchOrders, POLLING_INTERVAL);
    return () => clearInterval(intervalId); // 컴포넌트 언마운트 시 정리
  }, [fetchOrders]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatTime = (date: Date | null) => {
    if (!date) return '-';
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="main-wrapper">
      {/* 상단 헤더 */}
      <header className="main-header">
        <div className="header-left">
          <span className="header-logo">⚙️</span>
          <h1>MES 생산현황 시스템</h1>
          {isLoading && <span className="loading-badge">갱신 중...</span>}
        </div>
        <div className="header-right">
          <span className="last-update">
            마지막 갱신: {formatTime(lastUpdated)}
          </span>
          <div className="user-info">
            <span className="user-name">{user?.fullName}</span>
            <span className="user-role">{user?.role}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
        </div>
      </header>

      {/* 50:50 분할 본문 */}
      <main className="main-content">
        <section className="panel panel-left">
          <OrderList />
        </section>
        <div className="panel-divider" />
        <section className="panel panel-right">
          <OrderDetail />
        </section>
      </main>
    </div>
  );
};

export default MainLayout;
