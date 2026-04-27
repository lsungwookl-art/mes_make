package com.mes.backend.config;

import com.mes.backend.domain.entity.Line;
import com.mes.backend.domain.entity.Order;
import com.mes.backend.domain.entity.Order.OrderStatus;
import com.mes.backend.domain.repository.LineRepository;
import com.mes.backend.domain.repository.OrderRepository;
import com.mes.backend.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * 앱 시작 시 초기 데이터 설정
 * 1) 계정 비밀번호 BCrypt 재설정
 * 2) 발주 샘플 데이터 (없을 때만 INSERT)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository  userRepository;
    private final OrderRepository orderRepository;
    private final LineRepository  lineRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        // ── 1. 비밀번호 재설정 ───────────────────────────────────
        resetPassword("admin",   "admin1234");
        resetPassword("worker1", "worker1234");
        resetPassword("worker2", "worker1234");
        resetPassword("worker3", "worker1234");
        resetPassword("worker4", "worker1234");
        resetPassword("worker5", "worker1234");
        resetPassword("worker6", "worker1234");
        log.info("✅ 초기 계정 비밀번호 BCrypt 업데이트 완료");

        // ── 2. 샘플 발주 (orders 테이블이 비어있을 때만) ─────────
        if (orderRepository.count() == 0) {
            insertSampleOrders();
            log.info("✅ 샘플 발주 데이터 삽입 완료");
        }
    }

    // ────────────────────────────────────────────────────────────
    private void resetPassword(String username, String rawPassword) {
        userRepository.findByUsername(username).ifPresent(user ->
                user.setPassword(passwordEncoder.encode(rawPassword)));
    }

    private void insertSampleOrders() {
        record O(int line, String company, String model, String partNo, int qty, String date) {}

        List<O> samples = List.of(
            new O(1, "현대모비스",   "Avante CN7",   "HAV-2241", 500, "2026-04-30"),
            new O(1, "HL만도",      "Sonata DN8",   "HLS-3312", 300, "2026-05-02"),
            new O(2, "현대트랜시스", "Tucson NX4",   "HTN-1102", 800, "2026-04-29"),
            new O(2, "세종공업",     "Santa Fe MX5", "SJM-2241", 150, "2026-05-04"),
            new O(3, "세종공업",     "Kona OS",      "SJK-4421", 200, "2026-05-01"),
            new O(4, "현대위아",     "K5 DL3",       "HWK-5511", 600, "2026-05-03"),
            new O(5, "성우하이텍",   "Carnival KA4", "SWC-6632", 400, "2026-04-28"),
            new O(6, "HL만도",      "Staria US4",   "HLS-7741", 350, "2026-05-05")
        );

        for (O s : samples) {
            lineRepository.findByLineNumber(s.line()).ifPresent(line -> {
                Order order = Order.builder()
                        .line(line)
                        .company(s.company())
                        .model(s.model())
                        .partNo(s.partNo())
                        .quantity(s.qty())
                        .dueDate(LocalDate.parse(s.date()))
                        .status(OrderStatus.TODO)
                        .build();
                orderRepository.save(order);
            });
        }
    }
}
