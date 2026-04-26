package com.mes.backend.api.dto;

import lombok.*;

public class AuthDto {

    /** 로그인 요청 */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;
    }

    /** 리프레시 토큰 갱신 요청 */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefreshRequest {
        private String refreshToken;
    }

    /** 로그인 / 토큰 갱신 응답 */
    @Getter
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class TokenResponse {
        private String  accessToken;
        private String  refreshToken;
        private String  tokenType;     // "Bearer"
        private String  username;
        private String  role;          // "ADMIN" | "LINE_WORKER"
        private Integer lineNumber;    // ADMIN은 null
    }

    /** GET /auth/me 응답 */
    @Getter
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class MeResponse {
        private Long    id;
        private String  username;
        private String  role;
        private Integer lineNumber;
    }
}
