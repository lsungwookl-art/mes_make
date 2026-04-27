import React from 'react';
import { useOrderStore } from '../../store/orderStore';
import dayjs from 'dayjs';
import './OrderDetail.css';

const statusLabel: Record<string, { text: string; className: string }> = {
  PENDING:     { text: '대기',   className: 'status-pending' },
  IN_PROGRESS: { text: '진행중', className: 'status-progress' },
  COMPLETED:   { text: '완료',   className: 'status-completed' },
  ON_HOLD:     { text: '보류',   className: 'status-hold' },
  CANCELLED:   { text: '취소',   className: 'status-cancelled' },
};

const OrderDetail: React.FC = () => {
  const { selectedOrder, isDetailLoading } = useOrderStore();

  if (isDetailLoading) {
    return <div className="detail-empty">상세 정보를 불러오는 중...</div>;
  }

  if (!selectedOrder) {
    return (
      <div className="detail-empty">
        <div className="detail-empty-icon">📋</div>
        <p>좌측 발주 목록에서 항목을 선택하면<br />상세 정보가 표시됩니다.</p>
      </div>
    );
  }

  const { status } = selectedOrder;
  const statusInfo = statusLabel[status] || { text: status, className: '' };
  const dueDate = dayjs(selectedOrder.dueDate);
  const dDiff = dueDate.diff(dayjs(), 'day');

  return (
    <div className="order-detail">
      {/* 상단: 발주번호 + 상태 */}
      <div className="detail-header">
        <div>
          <h2 className="detail-order-no">{selectedOrder.orderNo}</h2>
          <p className="detail-customer">{selectedOrder.customerName}</p>
        </div>
        <span className={`status-badge-lg ${statusInfo.className}`}>{statusInfo.text}</span>
      </div>

      {/* 진행률 */}
      <div className="detail-progress-section">
        <div className="detail-progress-info">
          <span>생산 진행률</span>
          <span className="detail-progress-rate">{selectedOrder.progressRate}%</span>
        </div>
        <div className="detail-progress-bar">
          <div
            className="detail-progress-fill"
            style={{ width: `${selectedOrder.progressRate}%` }}
          />
        </div>
        <div className="detail-qty-row">
          <span>완료: <strong>{selectedOrder.completedQty.toLocaleString()}개</strong></span>
          <span>목표: <strong>{selectedOrder.quantity.toLocaleString()}개</strong></span>
          <span>잔여: <strong>{(selectedOrder.quantity - selectedOrder.completedQty).toLocaleString()}개</strong></span>
        </div>
      </div>

      {/* 상세 정보 그리드 */}
      <div className="detail-grid">
        <div className="detail-card">
          <span className="detail-label">제품명</span>
          <span className="detail-value">{selectedOrder.productName}</span>
        </div>
        <div className="detail-card">
          <span className="detail-label">제품코드</span>
          <span className="detail-value mono">{selectedOrder.productCode}</span>
        </div>
        <div className="detail-card">
          <span className="detail-label">생산라인</span>
          <span className="detail-value">{selectedOrder.lineName || '-'}</span>
        </div>
        <div className="detail-card">
          <span className="detail-label">담당자</span>
          <span className="detail-value">{selectedOrder.managerName || '-'}</span>
        </div>
        <div className="detail-card full-width">
          <span className="detail-label">납기일</span>
          <div className="due-date-row">
            <span className="detail-value">
              {dueDate.format('YYYY년 MM월 DD일 HH:mm')}
            </span>
            <span className={`dday-badge ${dDiff < 0 ? 'over' : dDiff <= 3 ? 'warn' : 'normal'}`}>
              {dDiff < 0 ? `D+${Math.abs(dDiff)}` : dDiff === 0 ? 'D-Day' : `D-${dDiff}`}
            </span>
          </div>
        </div>
        {selectedOrder.remarks && (
          <div className="detail-card full-width">
            <span className="detail-label">비고</span>
            <span className="detail-value">{selectedOrder.remarks}</span>
          </div>
        )}
      </div>

      {/* 타임스탬프 */}
      <div className="detail-timestamps">
        <span>등록: {dayjs(selectedOrder.createdAt).format('YYYY-MM-DD HH:mm')}</span>
        <span>수정: {dayjs(selectedOrder.updatedAt).format('YYYY-MM-DD HH:mm')}</span>
      </div>
    </div>
  );
};

export default OrderDetail;
