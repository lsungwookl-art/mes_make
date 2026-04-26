package com.mes.backend.domain.service;

import com.mes.backend.api.dto.AuthDto;
import com.mes.backend.domain.entity.User;
import com.mes.backend.domain.repository.UserRepository;
import com.mes.backend.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 인증 서비스 (단일 책임)
 * - login()       : 로그인 → 액세스 + 리프레시 토큰 발급
 * - refreshToken(): 리프레시 토큰 검증 → 새 액세스 토큰 발급
 * - getMe()       : 현재 로그인 사용자 정보 조회
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository     userRepository;
    private final PasswordEncoder    passwordEncoder;
    private final JwtTokenProvider   jwtTokenProvider;

    /** 로그인 */
    @Transactional
    public AuthDto.TokenResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        log.info("로그인 - 사용자: {}, 권한: {}, 라인: {}", user.getUsername(), user.getRole(), user.getLineNumber());
        return buildTokenResponse(user);
    }

    /** 리프레시 토큰으로 액세스 토큰 갱신 */
    public AuthDto.TokenResponse refreshToken(AuthDto.RefreshRequest request) {
        String rt = request.getRefreshToken();

        if (!jwtTokenProvider.validateToken(rt) || !jwtTokenProvider.isRefreshToken(rt)) {
            throw new IllegalArgumentException("유효하지 않은 리프레시 토큰입니다.");
        }

        String username = jwtTokenProvider.getUsernameFromToken(rt);
        User   user     = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        return buildTokenResponse(user);
    }

    /** 내 정보 조회 */
    public AuthDto.MeResponse getMe(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        return AuthDto.MeResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole().name())
                .lineNumber(user.getLineNumber())
                .build();
    }

    // ── 내부 헬퍼 ──────────────────────────────────────────────

    private AuthDto.TokenResponse buildTokenResponse(User user) {
        String roleName    = user.getRole().name();
        Integer lineNumber = user.getLineNumber();

        String accessToken  = jwtTokenProvider.generateAccessToken(user.getUsername(), roleName, lineNumber);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getUsername());

        return AuthDto.TokenResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .username(user.getUsername())
                .role(roleName)
                .lineNumber(lineNumber)
                .build();
    }
}
