package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 작업 완료 이력 엔티티
 * - orders.status = DONE 처리 시 INSERT
 */
@Entity
@Table(name = "production_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    /** 완료 처리한 사용자 username */
    @Column(name = "completed_by", nullable = false, length = 50)
    private String completedBy;

    @Column(name = "completed_at", nullable = false)
    private LocalDateTime completedAt;
}
