package com.minify.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class ShortenRequest {

    @NotBlank(message = "Original URL cannot be empty")
    private String url;

    private String customAlias;

    private String title;

    private String passcode;

    private Integer expiresInDays;

    private List<String> tags;

    private UtmParams utm;

    @Data
    public static class UtmParams {
        private String source;
        private String medium;
        private String campaign;
        private String term;
        private String content;
    }
}
