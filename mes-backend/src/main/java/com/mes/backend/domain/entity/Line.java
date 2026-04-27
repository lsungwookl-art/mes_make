package com.mes.backend.domain.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * ?�산 ?�인 ?�티??(1�?6�??�인)
 */
@Entity
@Table(name = "`lines`")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Line {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "line_number", nullable = false, unique = true)
    private Integer lineNumber;

    @Column(name = "line_name", nullable = false, length = 50)
    private String lineName;
}
