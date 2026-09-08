package com.minify.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "short_links", indexes = {
    @Index(name = "idx_code", columnList = "code", unique = true),
    @Index(name = "idx_user_id", columnList = "user_id")
})
public class ShortLink {

    @Id
    private String id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "original_url", nullable = false, length = 2048)
    private String originalUrl;

    @Column(name = "custom_alias")
    private String customAlias;

    @Column(nullable = false)
    private String domain;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    @Column(nullable = false)
    @Builder.Default
    private long clicks = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    private Instant expiresAt;

    private String passwordHash;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "short_link_tags", joinColumns = @JoinColumn(name = "short_link_id"))
    @Column(name = "tag")
    @Builder.Default
    private List<String> tags = new ArrayList<>();

    @Embedded
    private UtmParameters utm;

    @Column(name = "user_id")
    private String userId;

    @Column(name = "user_email")
    private String userEmail;
}
