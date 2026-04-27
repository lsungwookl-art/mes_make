package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 생산현황 실적 엔티티
 * - 발주건별 세부 생산 실적 기록
 */
@Entity
@Table(name = "production_status")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductionStatus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;              // 연결된 발주

    @Column(name = "work_date", nullable = false)
    private LocalDateTime workDate;   // 작업일시

    @Column(name = "produced_qty", nullable = false)
    private Integer producedQty;      // 생산수량 (이번 실적)

    @Column(name = "defect_qty", nullable = false)
    @Builder.Default
    private Integer defectQty = 0;    // 불량수량

    @Column(name = "worker_name", length = 50)
    private String workerName;        // 작업자명

    @Column(name = "machine_id", length = 30)
    private String machineId;         // 설비 ID

    @Enumerated(EnumType.STRING)
    @Column(name = "work_type", length = 20)
    @Builder.Default
    private WorkType workType = WorkType.NORMAL; // 작업구분

    @Column(name = "notes", length = 500)
    private String notes;             // 특이사항

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum WorkType {
        NORMAL,     // 정규
        OVERTIME,   // 잔업
        REWORK      // 재작업
    }
}
