package com.irctc.booking.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

/**
 * Distributed seat-hold lock backed by Redis. Prevents two concurrent users from being
 * assigned the same seat while one is mid-checkout, without holding a DB row lock for the
 * entire payment flow (which would tank throughput under load).
 *
 * Lock key: seat-lock:{seatId} -> holder token, with TTL so abandoned checkouts self-heal.
 * Release uses a Lua script for atomic "unlock only if I'm the owner" semantics.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SeatLockService {

    private final RedisTemplate<String, Object> redisTemplate;

    @Value("${app.booking.seat-lock-ttl-seconds:300}")
    private long lockTtlSeconds;

    private static final String LOCK_PREFIX = "seat-lock:";

    private static final DefaultRedisScript<Long> RELEASE_SCRIPT = new DefaultRedisScript<>(
            "if redis.call('get', KEYS[1]) == ARGV[1] then " +
            "  return redis.call('del', KEYS[1]) " +
            "else return 0 end", Long.class);

    /**
     * Attempts to lock all given seats atomically for the given holder token.
     * If any seat is already locked by someone else, rolls back any locks acquired so far.
     */
    public boolean tryLockSeats(List<UUID> seatIds, String holderToken) {
        List<UUID> acquired = new java.util.ArrayList<>();
        try {
            for (UUID seatId : seatIds) {
                String key = LOCK_PREFIX + seatId;
                Boolean success = redisTemplate.opsForValue()
                        .setIfAbsent(key, holderToken, Duration.ofSeconds(lockTtlSeconds));
                if (Boolean.TRUE.equals(success)) {
                    acquired.add(seatId);
                } else {
                    releaseSeats(acquired, holderToken);
                    return false;
                }
            }
            return true;
        } catch (Exception ex) {
            log.error("Seat lock acquisition failed, rolling back partial locks", ex);
            releaseSeats(acquired, holderToken);
            return false;
        }
    }

    public void releaseSeats(List<UUID> seatIds, String holderToken) {
        for (UUID seatId : seatIds) {
            try {
                redisTemplate.execute(RELEASE_SCRIPT,
                        List.of(LOCK_PREFIX + seatId), holderToken);
            } catch (Exception ex) {
                log.warn("Failed to release seat lock {}: {}", seatId, ex.getMessage());
            }
        }
    }

    public boolean isLocked(UUID seatId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(LOCK_PREFIX + seatId));
    }
}
