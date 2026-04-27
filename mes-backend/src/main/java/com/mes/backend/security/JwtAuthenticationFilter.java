package com.mes.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * JWT 인증 필터
 * - 토큰 클레임에서 username, role, lineNumber를 꺼내 SecurityContext에 등록
 * - lineNumber는 CustomUserDetails를 통해 컨트롤러에서 접근 가능
 */
@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {

        String token = extractBearerToken(request);

        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)
                && !jwtTokenProvider.isRefreshToken(token)) {  // 리프레시 토큰은 /auth/refresh 전용

            String  username   = jwtTokenProvider.getUsernameFromToken(token);
            String  role       = jwtTokenProvider.getRoleFromToken(token);
            Integer lineNumber = jwtTokenProvider.getLineNumberFromToken(token);

            // Principal에 lineNumber를 함께 실어 컨트롤러에서 꺼내 쓸 수 있도록
            MesPrincipal principal = new MesPrincipal(username, role, lineNumber);

            var auth = new UsernamePasswordAuthenticationToken(
                    principal, null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
            log.debug("JWT 인증 - 사용자: {}, 권한: {}, 라인: {}", username, role, lineNumber);
        }

        chain.doFilter(request, response);
    }

    private String extractBearerToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
