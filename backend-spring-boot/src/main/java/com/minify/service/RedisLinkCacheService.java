package com.minify.service;

import lombok.Builder;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.io.Serializable;
import java.time.Duration;
import java.util.Optional;

/**
 * Enterprise Redis Cache Service for Minify URL Shortener.
 * Implements Write-Through and Cache-Aside caching strategies.
 * Provides resilient fallbacks in case Redis connection is unavailable.
 */
@Service
@Slf4j
public class RedisLinkCacheService {

    private static final String CACHE_PREFIX = "link:code:";
    private static final Duration DEFAULT_TTL = Duration.ofHours(24);

    @Autowired(required = false)
    private RedisTemplate<String, Object> redisTemplate;

    @Data
    @Builder
    public static class CachedLink implements Serializable {
        private static final long serialVersionUID = 1L;
        private Long id;
        private String code;
        private String originalUrl;
        private boolean active;
        private boolean hasPassword;
        private Long expiresAtEpochMs;
    }

    /**
     * Cache-Aside Read: Fetch link from Redis memory tier (sub-millisecond latency).
     */
    public Optional<CachedLink> getCachedLink(String code) {
        if (redisTemplate == null) return Optional.empty();
        try {
            Object value = redisTemplate.opsForValue().get(CACHE_PREFIX + code.toLowerCase());
            if (value instanceof CachedLink) {
                log.debug("Redis CACHE HIT for code: {}", code);
                return Optional.of((CachedLink) value);
            }
        } catch (Exception e) {
            log.warn("Redis lookup failed for code {}. Gracefully falling back to DB: {}", code, e.getMessage());
        }
        return Optional.empty();
    }

    /**
     * Write-Through Cache: Populate Redis cache on link creation or resolution.
     */
    public void putCachedLink(CachedLink link) {
        if (redisTemplate == null || link == null || link.getCode() == null) return;
        try {
            String key = CACHE_PREFIX + link.getCode().toLowerCase();
            redisTemplate.opsForValue().set(key, link, DEFAULT_TTL);
            log.debug("Redis CACHE WRITE for code: {}", link.getCode());
        } catch (Exception e) {
            log.warn("Redis write failed for code {}: {}", link.getCode(), e.getMessage());
        }
    }

    /**
     * Invalidate Cache on link update or deletion.
     */
    public void evictLink(String code) {
        if (redisTemplate == null || code == null) return;
        try {
            redisTemplate.delete(CACHE_PREFIX + code.toLowerCase());
            log.debug("Redis CACHE EVICTED for code: {}", code);
        } catch (Exception e) {
            log.warn("Redis eviction failed for code {}: {}", code, e.getMessage());
        }
    }
}
