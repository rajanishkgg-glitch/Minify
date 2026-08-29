package com.minify.service;

import com.minify.dto.ShortenRequest;
import com.minify.dto.ShortUrlResponse;
import com.minify.entity.ClickLog;
import com.minify.entity.ShortUrl;
import com.minify.repository.ShortUrlRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class UrlShortenerService {

    @Autowired
    private ShortUrlRepository shortUrlRepository;

    @Autowired
    private Base62Service base62Service;

    @Autowired(required = false)
    private StringRedisTemplate redisTemplate;

    private static final String REDIS_PREFIX = "minify:url:";

    @Transactional
    public ShortUrlResponse createShortUrl(ShortenRequest request, String baseUrl) {
        String customAlias = request.getCustomAlias() != null ? request.getCustomAlias().trim() : null;

        if (customAlias != null && !customAlias.isEmpty()) {
            if (shortUrlRepository.existsByCode(customAlias)) {
                throw new IllegalArgumentException("Alias '" + customAlias + "' is already taken. Please choose another.");
            }
        }

        ShortUrl shortUrl = ShortUrl.builder()
                .originalUrl(request.getUrl().trim())
                .title(request.getTitle() != null && !request.getTitle().isBlank() ? request.getTitle() : extractDomain(request.getUrl()))
                .clicks(0L)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .expiresAt(request.getExpiresInDays() != null && request.getExpiresInDays() > 0 ? LocalDateTime.now().plusDays(request.getExpiresInDays()) : null)
                .passcodeHash(request.getPasscode() != null && !request.getPasscode().isBlank() ? request.getPasscode() : null)
                .build();

        // 1. Initial insert to generate atomic database sequence ID
        shortUrl = shortUrlRepository.save(shortUrl);

        // 2. Derive Base62 code or assign custom alias
        String code = (customAlias != null && !customAlias.isEmpty())
                ? customAlias
                : base62Service.encode(shortUrl.getId());

        shortUrl.setCode(code);
        shortUrl = shortUrlRepository.save(shortUrl);

        // 3. Cache-Aside Pattern: Populate Redis key for sub-millisecond lookups
        if (redisTemplate != null) {
            try {
                redisTemplate.opsForValue().set(REDIS_PREFIX + code, shortUrl.getOriginalUrl(), 7, TimeUnit.DAYS);
            } catch (Exception ignored) {
                // Redis fault tolerance
            }
        }

        return toDto(shortUrl, baseUrl);
    }

    public Optional<String> resolveAndLogClick(String code, HttpServletRequest request) {
        // Fast-path: Check Redis cache first
        if (redisTemplate != null) {
            try {
                String cachedUrl = redisTemplate.opsForValue().get(REDIS_PREFIX + code);
                if (cachedUrl != null) {
                    recordTelemetryAsync(code, request);
                    return Optional.of(cachedUrl);
                }
            } catch (Exception ignored) {}
        }

        // Database lookup fallback
        return shortUrlRepository.findByCode(code)
                .filter(ShortUrl::getIsActive)
                .map(entity -> {
                    if (entity.getExpiresAt() != null && entity.getExpiresAt().isBefore(LocalDateTime.now())) {
                        return null; // expired
                    }
                    // Repopulate cache
                    if (redisTemplate != null) {
                        try {
                            redisTemplate.opsForValue().set(REDIS_PREFIX + code, entity.getOriginalUrl(), 7, TimeUnit.DAYS);
                        } catch (Exception ignored) {}
                    }
                    recordTelemetryAsync(code, request);
                    return entity.getOriginalUrl();
                });
    }

    @Transactional(readOnly = true)
    public List<ShortUrlResponse> getAllUrls(String baseUrl) {
        return shortUrlRepository.findAll().stream()
                .map(entity -> toDto(entity, baseUrl))
                .collect(Collectors.toList());
    }

    @Async
    @Transactional
    public void recordTelemetryAsync(String code, HttpServletRequest request) {
        shortUrlRepository.findByCode(code).ifPresent(shortUrl -> {
            shortUrl.setClicks(shortUrl.getClicks() + 1);

            ClickLog log = ClickLog.builder()
                    .shortUrl(shortUrl)
                    .timestamp(LocalDateTime.now())
                    .ipAddress(request != null ? request.getRemoteAddr() : "127.0.0.1")
                    .userAgent(request != null ? request.getHeader("User-Agent") : "Unknown")
                    .referrer(request != null ? request.getHeader("Referer") : "Direct")
                    .country("US")
                    .city("San Francisco")
                    .device("Desktop")
                    .browser("Chrome")
                    .build();

            shortUrl.getClickLogs().add(log);
            shortUrlRepository.save(shortUrl);
        });
    }

    private ShortUrlResponse toDto(ShortUrl entity, String baseUrl) {
        return ShortUrlResponse.builder()
                .id(String.valueOf(entity.getId()))
                .code(entity.getCode())
                .originalUrl(entity.getOriginalUrl())
                .shortUrl(baseUrl + "/" + entity.getCode())
                .title(entity.getTitle())
                .clicks(entity.getClicks())
                .isActive(entity.getIsActive())
                .isPasswordProtected(entity.getPasscodeHash() != null && !entity.getPasscodeHash().isEmpty())
                .expiresAt(entity.getExpiresAt())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    private String extractDomain(String url) {
        try {
            java.net.URI uri = new java.net.URI(url);
            String domain = uri.getHost();
            return domain != null ? domain.replaceFirst("^www\\.", "") : "Website";
        } catch (Exception e) {
            return "Website";
        }
    }
}
