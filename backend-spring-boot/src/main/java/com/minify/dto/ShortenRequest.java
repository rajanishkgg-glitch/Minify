package com.minify.dto;

import com.minify.model.UtmParameters;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShortenRequest {

    @NotBlank(message = "Original URL is required")
    private String url;

    private String customAlias;

    private String domain;

    private String title;

    private String expiresAt;

    private String password;

    private List<String> tags;

    private UtmParameters utm;
}
