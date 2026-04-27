package com.mes.backend.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * JWT 액세스 / 리프레시 토큰 생성 및 검증
 * - 클레임: sub(username), role, lineNumber, tokenType
 */
@Slf4j
@Component
public class JwtTokenProvider {

    private static final String CLAIM_ROLE        = "role";
    private static final String CLAIM_LINE_NUMBER = "lineNumber";
    private static final String CLAIM_TOKEN_TYPE  = "tokenType";
    private static final String TYPE_ACCESS       = "ACCESS";
    private static final String TYPE_REFRESH      = "REFRESH";

    private final SecretKey secretKey;
    private final long      accessExpirationMs;
    private final long      refreshExpirationMs;

    public JwtTokenProvider(
            @Value("${jwt.secret}")             String secret,
            @Value("${jwt.expiration}")         long   accessExpirationMs,
            @Value("${jwt.refresh-expiration}") long   refreshExpirationMs) {
        this.secretKey           = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationMs  = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    // ── 토큰 생성 ──────────────────────────────────────────────

    /** 액세스 토큰 발급 */
    public String generateAccessToken(String username, String role, Integer lineNumber) {
        return buildToken(username, role, lineNumber, TYPE_ACCESS, accessExpirationMs);
    }

    /** 리프레시 토큰 발급 (클레임 최소화) */
    public String generateRefreshToken(String username) {
        return buildToken(username, null, null, TYPE_REFRESH, refreshExpirationMs);
    }

    private String buildToken(String username, String role, Integer lineNumber,
                              String tokenType, long expirationMs) {
        Date now    = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        var builder = Jwts.builder()
                .subject(username)
                .claim(CLAIM_TOKEN_TYPE, tokenType)
                .issuedAt(now)
                .expiration(expiry);

        if (role != null)       builder.claim(CLAIM_ROLE, role);
        if (lineNumber != null) builder.claim(CLAIM_LINE_NUMBER, lineNumber);

        return builder.signWith(secretKey).compact();
    }

    // ── 클레임 추출 ────────────────────────────────────────────

    public String  getUsernameFromToken(String token)   { return parseClaims(token).getSubject(); }
    public String  getRoleFromToken(String token)       { return parseClaims(token).get(CLAIM_ROLE, String.class); }
    public Integer getLineNumberFromToken(String token) { return parseClaims(token).get(CLAIM_LINE_NUMBER, Integer.class); }

    /** 리프레시 토큰인지 확인 */
    public boolean isRefreshToken(String token) {
        return TYPE_REFRESH.equals(parseClaims(token).get(CLAIM_TOKEN_TYPE, String.class));
    }

    // ── 검증 ──────────────────────────────────────────────────

    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (ExpiredJwtException e) {
            log.warn("JWT 만료: {}", e.getMessage());
        } catch (JwtException e) {
            log.warn("JWT 오류: {}", e.getMessage());
        }
        return false;
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
