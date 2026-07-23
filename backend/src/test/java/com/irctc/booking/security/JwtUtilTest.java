package com.irctc.booking.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", "test-secret-key-for-unit-tests-only-not-for-production-use-1234567890");
        ReflectionTestUtils.setField(jwtUtil, "accessTokenExpiryMs", 3600000L);
        ReflectionTestUtils.setField(jwtUtil, "refreshTokenExpiryMs", 604800000L);
        ReflectionTestUtils.invokeMethod(jwtUtil, "init");
    }

    @Test
    void generatesAndValidatesAccessToken() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateAccessToken(userId, "user@example.com", "USER");

        assertThat(jwtUtil.extractEmail(token)).isEqualTo("user@example.com");
        assertThat(jwtUtil.extractUserId(token)).isEqualTo(userId);
        assertThat(jwtUtil.extractRole(token)).isEqualTo("USER");
        assertThat(jwtUtil.extractTokenType(token)).isEqualTo("ACCESS");
        assertThat(jwtUtil.isTokenValid(token, "user@example.com")).isTrue();
    }

    @Test
    void rejectsTokenForWrongUser() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateAccessToken(userId, "user@example.com", "USER");

        assertThat(jwtUtil.isTokenValid(token, "someone-else@example.com")).isFalse();
    }

    @Test
    void refreshTokenHasRefreshType() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateRefreshToken(userId, "user@example.com");

        assertThat(jwtUtil.extractTokenType(token)).isEqualTo("REFRESH");
    }

    @Test
    void rejectsMalformedToken() {
        assertThat(jwtUtil.isTokenValid("not-a-real-token", "user@example.com")).isFalse();
    }
}
