import React from 'react';
import { useProductionStore } from '../../store/productionStore';
import DefectInput from '../defect/DefectInput';
import PdfViewer from '../standard/PdfViewer';
import './OrderDetail.css';

interface Props {
  activePdfPartNo: string | null;
}

const OrderDetailPanel: React.FC<Props> = ({ activePdfPartNo }) => {
  const { selectedOrder } = useProductionStore();

  if (!selectedOrder) {
    return (
      <div className="detail-empty">
        <div className="detail-empty-icon">📋</div>
        <p>발주 행을 클릭하면<br />상세 정보가 표시됩니다.</p>
      </div>
    );
  }

  const order = selectedOrder;
  // 모의 생산수량 / 불량수량: 실 백엔드 집계 연동 시 production_logs + defects 조회
  const produced = order.status === 'DONE' ? order.quantity : Math.floor(order.quantity * 0.6);
  const defectQty = 0; // 실제는 DefectSummary API 연동
  const progressRate = Math.min(100, Math.round((produced / order.quantity) * 100));

  return (
    <div className="order-detail-panel">
      {/* 스탯 카드 */}
      <div className="detail-stats">
        <div className="stat-card">
          <span className="stat-label">발주수량</span>
          <span className="stat-value">{order.quantity.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">생산수량</span>
          <span className="stat-value blue">{produced.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">불량수량</span>
          <span className="stat-value red">{defectQty}</span>
        </div>
      </div>

      {/* 진행률 */}
      <div className="detail-progress-section card">
        <div className="detail-progress-header">
          <span>생산 진행률</span>
          <span className="detail-progress-rate">{progressRate}%</span>
        </div>
        <div className="progress-wrap">
          <div className="progress-fill" style={{ width: `${progressRate}%` }} />
        </div>
      </div>

      {/* 업체 정보 */}
      <div className="detail-info-grid card">
        <div className="info-item"><span className="info-label">업체명</span><span>{order.company}</span></div>
        <div className="info-item"><span className="info-label">차종/모델</span><span>{order.model}</span></div>
        <div className="info-item"><span className="info-label">품번</span><span className="mono">{order.partNo}</span></div>
        <div className="info-item"><span className="info-label">납품일</span><span>{order.dueDate}</span></div>
      </div>

      {/* 불량 입력 */}
      <DefectInput orderId={order.id} />

      {/* 작업표준서 PDF */}
      {activePdfPartNo && (
        <div className="detail-pdf-section">
          <PdfViewer partNo={activePdfPartNo} />
        </div>
      )}
    </div>
  );
};

export default OrderDetailPanel;
