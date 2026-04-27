package com.mes.backend.api.dto;

import com.mes.backend.domain.entity.Order;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class OrderDto {

    /** 발주 목록/상세 응답 */
    @Getter
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Summary {
        private Long   id;
        private Integer lineNumber;
        private String lineName;
        private String company;
        private String model;
        private String partNo;
        private Integer quantity;
        private LocalDate dueDate;
        private String stdDoc;
        private String status;
        private LocalDateTime createdAt;

        public static Summary from(Order o) {
            return Summary.builder()
                    .id(o.getId())
                    .lineNumber(o.getLine().getLineNumber())
                    .lineName(o.getLine().getLineName())
                    .company(o.getCompany())
                    .model(o.getModel())
                    .partNo(o.getPartNo())
                    .quantity(o.getQuantity())
                    .dueDate(o.getDueDate())
                    .stdDoc(o.getStdDoc())
                    .status(o.getStatus().name())
                    .createdAt(o.getCreatedAt())
                    .build();
        }
    }

    /** 발주 등록 요청 (ADMIN) */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        private Integer lineNumber;
        private String  company;
        private String  model;
        private String  partNo;
        private Integer quantity;
        private LocalDate dueDate;
        private String  stdDoc;
    }
}
