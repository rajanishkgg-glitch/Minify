package com.minify.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ShortUrlResponse {
    private String id;
    private String code;
    private String originalUrl;
    private String shortUrl;
    private String title;
    private Long clicks;
    private Boolean isActive;
    private Boolean isPasswordProtected;
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
}
