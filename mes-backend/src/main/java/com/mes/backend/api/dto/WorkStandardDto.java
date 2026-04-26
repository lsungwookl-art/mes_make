package com.mes.backend.api.dto;

import lombok.*;

public class WorkStandardDto {

    /**
     * GET /standards/{partNo}/exists 응답
     * - exists: 파일 존재 여부
     * - url: 존재할 경우 PDF 조회 URL (프론트에서 iframe src로 사용)
     */
    @Getter
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ExistsResponse {
        private String partNo;
        private boolean exists;
        private String url;   // null if not exists
    }
}
