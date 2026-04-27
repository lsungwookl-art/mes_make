package com.mes.backend.api.controller;

import com.mes.backend.api.dto.ApiResponse;
import com.mes.backend.api.dto.AuthDto;
import com.mes.backend.domain.service.AuthService;
import com.mes.backend.security.MesPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * 인증 컨트롤러
 * POST /auth/login    → JWT 로그인 (인증 불필요)
 * POST /auth/refresh  → 토큰 갱신 (인증 불필요)
 * GET  /auth/me       → 내 정보 (인증 필요)
 */
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthDto.TokenResponse>> login(
            @RequestBody AuthDto.LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(request), "로그인 성공"));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthDto.TokenResponse>> refresh(
            @RequestBody AuthDto.RefreshRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.refreshToken(request), "토큰 갱신 성공"));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthDto.MeResponse>> me(
            @AuthenticationPrincipal MesPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(authService.getMe(principal.getUsername())));
    }
}
