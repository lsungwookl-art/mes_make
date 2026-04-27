package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 작업표준서 엔티티
 * - 품번(part_no)과 PDF 파일 경로를 1:1로 매핑
 */
@Entity
@Table(name = "work_standards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkStandard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 부품번호 — orders.part_no와 동일한 값 */
    @Column(name = "part_no", nullable = false, unique = true, length = 50)
    private String partNo;

    /** 서버 파일시스템 절대 경로 (예: C:/mes/standards/HAV-2241.pdf) */
    @Column(name = "file_path", nullable = false, length = 255)
    private String filePath;

    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;
}
