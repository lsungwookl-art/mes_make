package com.mes.backend.domain.repository;

import com.mes.backend.domain.entity.ProductionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ProductionStatusRepository extends JpaRepository<ProductionStatus, Long> {

    // 발주 ID로 생산실적 전체 조회 (최신순)
    List<ProductionStatus> findByOrderIdOrderByWorkDateDesc(Long orderId);

    // 오늘 생산 실적 합계
    @Query("SELECT COALESCE(SUM(p.producedQty), 0) FROM ProductionStatus p " +
           "WHERE p.order.id = :orderId AND p.workDate >= :startOfDay")
    Integer sumTodayProducedQty(@Param("orderId") Long orderId,
                                @Param("startOfDay") LocalDateTime startOfDay);

    // 기간별 실적 조회
    @Query("SELECT p FROM ProductionStatus p WHERE p.order.id = :orderId " +
           "AND p.workDate BETWEEN :from AND :to ORDER BY p.workDate DESC")
    List<ProductionStatus> findByOrderAndDateRange(@Param("orderId") Long orderId,
                                                   @Param("from") LocalDateTime from,
                                                   @Param("to") LocalDateTime to);
}
