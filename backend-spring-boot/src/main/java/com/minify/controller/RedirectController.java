package com.minify.controller;

import com.minify.service.UrlShortenerService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.Optional;

@RestController
public class RedirectController {

    @Autowired
    private UrlShortenerService urlShortenerService;

    @GetMapping("/{code:[0-9a-zA-Z_-]+}")
    public ResponseEntity<?> handleRedirect(@PathVariable String code, HttpServletRequest request) {
        // Prevent matching internal system routes
        if ("api".equalsIgnoreCase(code) || "actuator".equalsIgnoreCase(code) || "favicon.ico".equalsIgnoreCase(code)) {
            return ResponseEntity.notFound().build();
        }

        Optional<String> targetUrl = urlShortenerService.resolveAndLogClick(code, request);

        if (targetUrl.isPresent()) {
            HttpHeaders headers = new HttpHeaders();
            headers.setLocation(URI.create(targetUrl.get()));
            // HTTP 302 Found for dynamic telemetry tracking
            return new ResponseEntity<>(headers, HttpStatus.FOUND);
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Short URL not found or expired.");
    }
}
