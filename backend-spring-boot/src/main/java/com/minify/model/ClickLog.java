package com.minify.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "click_logs", indexes = {
    @Index(name = "idx_click_link_id", columnList = "short_link_id")
})
public class ClickLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "short_link_id", nullable = false)
    private String shortLinkId;

    @Column(nullable = false)
    @Builder.Default
    private Instant timestamp = Instant.now();

    private String referrer;

    private String country;

    private String countryCode;

    private String device; // Desktop, Mobile, Tablet, Bot

    private String browser;

    private String ip;

    @Builder.Default
    private boolean cached = false;
}
