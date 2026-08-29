package com.minify.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "click_logs", indexes = {
    @Index(name = "idx_click_url", columnList = "short_url_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClickLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "short_url_id", nullable = false)
    private ShortUrl shortUrl;

    private LocalDateTime timestamp;

    private String ipAddress;

    private String country;

    private String city;

    private String referrer;

    private String userAgent;

    private String device;

    private String browser;
}
