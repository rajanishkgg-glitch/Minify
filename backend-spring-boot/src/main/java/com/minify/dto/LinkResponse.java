package com.minify.dto;

import com.minify.model.ClickLog;
import com.minify.model.UtmParameters;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LinkResponse {
    private String id;
    private String code;
    private String originalUrl;
    private String customAlias;
    private String domain;
    private String title;
    private Instant createdAt;
    private Instant updatedAt;
    private long clicks;
    private boolean isActive;
    private Instant expiresAt;
    private boolean hasPassword;
    private List<String> tags;
    private String shortUrl;
    private UtmParameters utm;
    private String userId;
    private String userEmail;
    private List<ClickLog> clickLogs;
}
