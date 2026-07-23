package com.irctc.booking.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SeatLockServiceTest {

    @Mock private RedisTemplate<String, Object> redisTemplate;
    @Mock private ValueOperations<String, Object> valueOperations;

    private SeatLockService seatLockService;

    @BeforeEach
    void setUp() {
        seatLockService = new SeatLockService(redisTemplate);
        ReflectionTestUtils.setField(seatLockService, "lockTtlSeconds", 300L);
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
    }

    @Test
    void locksAllSeatsWhenAllAvailable() {
        UUID seat1 = UUID.randomUUID();
        UUID seat2 = UUID.randomUUID();
        when(valueOperations.setIfAbsent(any(), any(), any(Duration.class))).thenReturn(true);

        boolean result = seatLockService.tryLockSeats(List.of(seat1, seat2), "holder-1");

        assertThat(result).isTrue();
    }

    @Test
    void rollsBackPartialLocksWhenOneSeatUnavailable() {
        UUID seat1 = UUID.randomUUID();
        UUID seat2 = UUID.randomUUID();

        when(valueOperations.setIfAbsent(eq("seat-lock:" + seat1), any(), any(Duration.class))).thenReturn(true);
        when(valueOperations.setIfAbsent(eq("seat-lock:" + seat2), any(), any(Duration.class))).thenReturn(false);

        boolean result = seatLockService.tryLockSeats(List.of(seat1, seat2), "holder-1");

        assertThat(result).isFalse();
    }
}
