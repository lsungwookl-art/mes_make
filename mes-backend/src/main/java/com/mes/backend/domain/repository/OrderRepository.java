package com.mes.backend.domain.repository;

import com.mes.backend.domain.entity.Order;
import com.mes.backend.domain.entity.Order.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    /** 라인 ID + TODO 상태 발주 목록 */
    List<Order> findByLineIdAndStatusOrderByDueDateAsc(Long lineId, OrderStatus status);

    /** 라인 ID 전체 발주 목록 (TODO + DONE) */
    List<Order> findByLineIdOrderByDueDateAsc(Long lineId);
}
