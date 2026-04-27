package com.mes.backend.api.controller;

import com.mes.backend.api.dto.ApiResponse;
import com.mes.backend.api.dto.OrderDto;
import com.mes.backend.domain.service.OrderService;
import com.mes.backend.security.MesPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 발주 REST 컨트롤러
 *
 * GET  /orders?lineId={n}     → 라인별 발주 목록 (TODO만)
 *   - LINE_WORKER: 본인 lineNumber == lineId 일치할 때만 허용
 *   - ADMIN: 전체 lineId 허용
 *
 * POST /orders                → 발주 등록 (SecurityConfig에서 ADMIN만 진입 가능)
 * PATCH /orders/{id}/complete → 작업 완료 처리
 */
@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /** 라인별 발주 목록 조회 */
    @GetMapping
    public ResponseEntity<ApiResponse<List<OrderDto.Summary>>> getOrders(
            @RequestParam Integer lineId,
            @AuthenticationPrincipal MesPrincipal principal) {

        // LINE_WORKER 권한 분리: 본인 라인 번호와 다른 lineId 요청이면 403 반환
        if (principal.isLineWorker()) {
            Integer myLine = principal.getLineNumber();
            if (myLine == null || !myLine.equals(lineId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("본인 담당 라인(" + myLine + "번)의 발주만 조회할 수 있습니다."));
            }
        }

        List<OrderDto.Summary> orders = orderService.getOrdersByLine(lineId);
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    /** 발주 등록 (SecurityConfig에서 ADMIN만 접근 허용) */
    @PostMapping
    public ResponseEntity<ApiResponse<OrderDto.Summary>> createOrder(
            @RequestBody OrderDto.CreateRequest request) {
        OrderDto.Summary created = orderService.createOrder(request);
        return ResponseEntity.ok(ApiResponse.ok(created, "발주가 등록되었습니다."));
    }

    /** 작업 완료 처리 → production_logs INSERT + order.status = DONE */
    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<OrderDto.Summary>> completeOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal MesPrincipal principal) {
        OrderDto.Summary updated = orderService.completeOrder(id, principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(updated, "완료 처리되었습니다."));
    }
}
