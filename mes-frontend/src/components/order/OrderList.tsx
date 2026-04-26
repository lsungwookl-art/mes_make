import React from 'react';
import { useOrderStore } from '../../store/orderStore';
import type { OrderSummary } from '../../types';
import dayjs from 'dayjs';
import './OrderList.css';

const statusLabel: Record<string, { text: string; className: string }> = {
  PENDING:     { text: '대기',   className: 'status-pending' },
  IN_PROGRESS: { text: '진행중', className: 'status-progress' },
  COMPLETED:   { text: '완료',   className: 'status-completed' },
  ON_HOLD:     { text: '보류',   className: 'status-hold' },
  CANCELLED:   { text: '취소',   className: 'status-cancelled' },
};

const OrderList: React.FC = () => {
  const {
    orders, isLoading, selectedOrder,
    statusFilter, keyword,
    setStatusFilter, setKeyword,
    fetchOrders, fetchOrderDetail,
  } = useOrderStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleSelectOrder = (order: OrderSummary) => {
    fetchOrderDetail(order.id);
  };

  const getDdayBadge = (dueDate: string) => {
    const diff = dayjs(dueDate).diff(dayjs(), 'day');
    if (diff < 0) return <span className="dday dday-over">D+{Math.abs(diff)}</span>;
    if (diff === 0) return <span className="dday dday-today">D-Day</span>;
    if (diff <= 3) return <span className="dday dday-warn">D-{diff}</span>;
    return <span className="dday dday-normal">D-{diff}</span>;
  };

  return (
    <div className="order-list-container">
      <div className="order-list-header">
        <h2>발주 현황</h2>
        <span className="order-count">{orders.length}건</span>
      </div>

      {/* 필터 + 검색 */}
      <div className="filter-bar">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); fetchOrders(); }}
          className="status-select"
        >
          <option value="">전체</option>
          <option value="PENDING">대기</option>
          <option value="IN_PROGRESS">진행중</option>
          <option value="COMPLETED">완료</option>
          <option value="ON_HOLD">보류</option>
          <option value="CANCELLED">취소</option>
        </select>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="고객사 / 제품명 검색"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn">🔍</button>
        </form>
      </div>

      {/* 발주 목록 */}
      {isLoading ? (
        <div className="loading-state">데이터를 불러오는 중...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">해당 조건의 발주가 없습니다.</div>
      ) : (
        <ul className="order-items">
          {orders.map((order) => {
            const statusInfo = statusLabel[order.status] || { text: order.status, className: '' };
            const isSelected = selectedOrder?.id === order.id;

            return (
              <li
                key={order.id}
                className={`order-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectOrder(order)}
              >
                <div className="order-item-top">
                  <span className="order-no">{order.orderNo}</span>
                  <span className={`status-badge ${statusInfo.className}`}>{statusInfo.text}</span>
                </div>
                <div className="order-item-middle">
                  <span className="customer">{order.customerName}</span>
                  <span className="product">{order.productName}</span>
                </div>
                <div className="order-item-bottom">
                  <div className="progress-info">
                    <span>{order.completedQty.toLocaleString()} / {order.quantity.toLocaleString()}개</span>
                    <span className="progress-rate">{order.progressRate}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${order.progressRate}%` }}
                    />
                  </div>
                  <div className="order-meta">
                    <span className="line-name">📍 {order.lineName || '-'}</span>
                    {getDdayBadge(order.dueDate)}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default OrderList;
