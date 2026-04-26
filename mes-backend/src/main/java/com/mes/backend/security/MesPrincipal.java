package com.mes.backend.security;

import lombok.Getter;

/**
 * SecurityContext Principal
 * - JWT 클레임에서 추출한 사용자 정보를 담는 불변 객체
 * - 컨트롤러에서 @AuthenticationPrincipal MesPrincipal principal로 접근
 */
@Getter
public class MesPrincipal {
    private final String  username;
    private final String  role;
    private final Integer lineNumber; // LINE_WORKER의 담당 라인 (ADMIN은 null)

    public MesPrincipal(String username, String role, Integer lineNumber) {
        this.username   = username;
        this.role       = role;
        this.lineNumber = lineNumber;
    }

    public boolean isAdmin()      { return "ADMIN".equals(role); }
    public boolean isLineWorker() { return "LINE_WORKER".equals(role); }

    @Override
    public String toString() {
        return username + "(" + role + (lineNumber != null ? ", 라인=" + lineNumber : "") + ")";
    }
}
