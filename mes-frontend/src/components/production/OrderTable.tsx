import React from 'react';
import { useProductionStore } from '../../store/productionStore';
import { standardApi } from '../../api/standards';
import type { OrderSummary } from '../../types';
import dayjs from 'dayjs';
import './OrderTable.css';

interface Props {
  onStandardCheck?: (partNo: string) => void;
}

const OrderTable: React.FC<Props> = ({ onStandardCheck }) => {
  const {
    todoOrders, doneOrders, isLoading, selectedOrder,
    completeOrder, selectOrder, lastUpdated,
  } = useProductionStore();

  const handleComplete = async (e: React.MouseEvent, order: OrderSummary) => {
    e.stopPropagation();
    if (!window.confirm(`"${order.company} / ${order.model}" 완료 처리하시겠습니까?`)) return;
    await completeOrder(order.id);
  };

  const handleRowClick = (order: OrderSummary) => {
    selectOrder(order);
    if (onStandardCheck) onStandardCheck(order.partNo);
  };

  const renderStdDocCell = (order: OrderSummary) => (
    <button
      className="std-btn"
      onClick={(e) => { e.stopPropagation(); if (onStandardCheck) onStandardCheck(order.partNo); }}
      title="작업표준서 확인"
    >
      📄
    </button>
  );

  if (isLoading) return <div className="table-loading">데이터 로딩 중...</div>;

  return (
    <div className="order-table-wrap">
      {/* 갱신 시각 */}
      {lastUpdated && (
        <div className="table-refresh-info">
          최종 갱신: {dayjs(lastUpdated).format('HH:mm:ss')}
        </div>
      )}

      {/* TODO 발주 */}
      <div className="table-section-label">📋 진행 발주 ({todoOrders.length}건)</div>
      <div className="table-scroll">
        <table className="order-table">
          <thead>
            <tr>
              <th>업체명</th><th>차종/모델</th><th>품번</th>
              <th>수량</th><th>납품일</th><th>표준서</th><th>완료</th>
            </tr>
          </thead>
          <tbody>
            {todoOrders.length === 0 ? (
              <tr><td colSpan={7} className="table-empty">진행중인 발주가 없습니다</td></tr>
            ) : todoOrders.map((o) => (
              <tr
                key={o.id}
                className={`order-row ${selectedOrder?.id === o.id ? 'selected' : ''}`}
                onClick={() => handleRowClick(o)}
              >
                <td className="fw-medium">{o.company}</td>
                <td>{o.model}</td>
                <td className="mono">{o.partNo}</td>
                <td className="text-right">{o.quantity.toLocaleString()}</td>
                <td>{dayjs(o.dueDate).format('MM/DD')}</td>
                <td>{renderStdDocCell(o)}</td>
                <td>
                  <button
                    className="complete-btn"
                    onClick={(e) => handleComplete(e, o)}
                  >완료</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DONE 발주 */}
      {doneOrders.length > 0 && (
        <>
          <div className="table-section-label done">✅ 완료 발주 ({doneOrders.length}건)</div>
          <div className="table-scroll done-table-wrap">
            <table className="order-table done-table">
              <thead>
                <tr><th>업체명</th><th>차종/모델</th><th>품번</th><th>수량</th><th>납품일</th></tr>
              </thead>
              <tbody>
                {doneOrders.map((o) => (
                  <tr key={o.id} className="order-row done-row">
                    <td>{o.company}</td>
                    <td>{o.model}</td>
                    <td className="mono">{o.partNo}</td>
                    <td className="text-right">{o.quantity.toLocaleString()}</td>
                    <td>{dayjs(o.dueDate).format('MM/DD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default OrderTable;
