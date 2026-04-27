package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 발주 엔티티 (신 ERD)
 * - status: TODO / DONE
 */
@Entity
@Table(name = "`orders`")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 담당 라인 */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "line_id", nullable = false)
    private Line line;

    @Column(name = "company", nullable = false, length = 100)
    private String company;     // 업체명

    @Column(name = "model", nullable = false, length = 100)
    private String model;       // 차종

    @Column(name = "part_no", nullable = false, length = 50)
    private String partNo;      // 품번

    @Column(name = "quantity", nullable = false)
    private Integer quantity;   // 발주수량

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;  // 납품일

    @Column(name = "std_doc", length = 255)
    private String stdDoc;      // 작업표준서 파일명(선택)

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 10)
    @Builder.Default
    private OrderStatus status = OrderStatus.TODO;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum OrderStatus {
        TODO,   // 작업 전
        DONE    // 완료
    }
}
