package com.mes.backend.domain.service;

import com.mes.backend.api.dto.OrderDto;
import com.mes.backend.domain.entity.Line;
import com.mes.backend.domain.entity.Order;
import com.mes.backend.domain.entity.Order.OrderStatus;
import com.mes.backend.domain.entity.ProductionLog;
import com.mes.backend.domain.repository.LineRepository;
import com.mes.backend.domain.repository.OrderRepository;
import com.mes.backend.domain.repository.ProductionLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 발주 서비스 (신 ERD 기반)
 * - getOrdersByLine : 라인번호로 TODO 발주 목록 조회
 * - createOrder     : 발주 등록 (ADMIN)
 * - completeOrder   : 작업 완료 처리 → status=DONE + production_logs INSERT
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {

    private final OrderRepository       orderRepository;
    private final LineRepository        lineRepository;
    private final ProductionLogRepository productionLogRepository;

    /** 라인별 TODO 발주 목록 조회 */
    public List<OrderDto.Summary> getOrdersByLine(Integer lineNumber) {
        Line line = lineRepository.findByLineNumber(lineNumber)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 라인번호입니다: " + lineNumber));

        return orderRepository
                .findByLineIdAndStatusOrderByDueDateAsc(line.getId(), OrderStatus.TODO)
                .stream()
                .map(OrderDto.Summary::from)
                .toList();
    }

    /** 발주 등록 */
    @Transactional
    public OrderDto.Summary createOrder(OrderDto.CreateRequest request) {
        Line line = lineRepository.findByLineNumber(request.getLineNumber())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 라인번호입니다: " + request.getLineNumber()));

        Order order = Order.builder()
                .line(line)
                .company(request.getCompany())
                .model(request.getModel())
                .partNo(request.getPartNo())
                .quantity(request.getQuantity())
                .dueDate(request.getDueDate())
                .stdDoc(request.getStdDoc())
                .status(OrderStatus.TODO)
                .build();

        Order saved = orderRepository.save(order);
        log.info("발주 등록 - 라인: {}, 품번: {}", line.getLineNumber(), saved.getPartNo());
        return OrderDto.Summary.from(saved);
    }

    /** 작업 완료 처리 */
    @Transactional
    public OrderDto.Summary completeOrder(Long orderId, String completedBy) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("발주를 찾을 수 없습니다. ID: " + orderId));

        if (order.getStatus() == OrderStatus.DONE) {
            throw new IllegalStateException("이미 완료된 발주입니다.");
        }

        // 상태 변경
        order.setStatus(OrderStatus.DONE);

        // 완료 이력 저장
        ProductionLog productionLog = ProductionLog.builder()
                .order(order)
                .completedBy(completedBy)
                .completedAt(LocalDateTime.now())
                .build();
        productionLogRepository.save(productionLog);

        log.info("작업 완료 - orderId: {}, 처리자: {}", orderId, completedBy);
        return OrderDto.Summary.from(order);
    }
}
