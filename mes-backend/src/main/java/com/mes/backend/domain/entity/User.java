package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 사용자 계정 엔티티 (신규 ERD 기반)
 * - role: ADMIN / LINE_WORKER
 * - lineNumber: 1~6 (ADMIN은 null)
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "username", nullable = false, unique = true, length = 50)
    private String username;

    @Column(name = "password", nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    @Builder.Default
    private Role role = Role.LINE_WORKER;

    /**
     * 담당 라인 번호 1~6 (ADMIN은 null)
     * LINE_WORKER는 이 번호에 해당하는 발주만 접근 가능
     */
    @Column(name = "line_number")
    private Integer lineNumber;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum Role {
        ADMIN,       // 관리자: 전체 라인 + 불량 대시보드
        LINE_WORKER  // 작업자: 본인 라인 발주만
    }
}
