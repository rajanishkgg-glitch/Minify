package com.minify.controller;

import com.minify.model.ShortLink;
import com.minify.model.UtmParameters;
import com.minify.service.UrlShortenerService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Optional;

@Controller
public class RedirectController {

    private final UrlShortenerService shortenerService;

    public RedirectController(UrlShortenerService shortenerService) {
        this.shortenerService = shortenerService;
    }

    @GetMapping("/{code:[a-zA-Z0-9_-]{3,30}}")
    public ResponseEntity<?> handleRedirect(
        @PathVariable("code") String code,
        HttpServletRequest request
    ) {
        Optional<ShortLink> linkOpt = shortenerService.findByCode(code);
        if (linkOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("<html><body style='font-family:sans-serif;text-align:center;padding:50px;'><h2>404 - Minify Link Not Found</h2><p>The short link <code>/" + code + "</code> does not exist.</p></body></html>");
        }

        ShortLink link = linkOpt.get();

        // If password protected, redirect to unlock interface
        if (link.getPasswordHash() != null) {
            HttpHeaders headers = new HttpHeaders();
            headers.setLocation(URI.create("/?unlock=" + code));
            return new ResponseEntity<>(headers, HttpStatus.FOUND);
        }

        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty()) {
            ip = request.getRemoteAddr();
        } else {
            ip = ip.split(",")[0].trim();
        }

        String userAgent = request.getHeader("User-Agent");
        String referrer = request.getHeader("Referer");

        try {
            shortenerService.resolveAndLogClick(code, ip, userAgent, referrer);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.GONE)
                .body("<html><body style='font-family:sans-serif;text-align:center;padding:50px;'><h2>Link Inactive or Expired</h2><p>" + ex.getMessage() + "</p></body></html>");
        }

        // Apply UTM parameters if configured
        String targetUrl = link.getOriginalUrl();
        UtmParameters utm = link.getUtm();
        if (utm != null) {
            UriComponentsBuilder uriBuilder = UriComponentsBuilder.fromUriString(targetUrl);
            if (utm.getSource() != null && !utm.getSource().isEmpty()) uriBuilder.queryParam("utm_source", utm.getSource());
            if (utm.getMedium() != null && !utm.getMedium().isEmpty()) uriBuilder.queryParam("utm_medium", utm.getMedium());
            if (utm.getCampaign() != null && !utm.getCampaign().isEmpty()) uriBuilder.queryParam("utm_campaign", utm.getCampaign());
            if (utm.getTerm() != null && !utm.getTerm().isEmpty()) uriBuilder.queryParam("utm_term", utm.getTerm());
            if (utm.getContent() != null && !utm.getContent().isEmpty()) uriBuilder.queryParam("utm_content", utm.getContent());
            targetUrl = uriBuilder.build().toUriString();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(URI.create(targetUrl));
        // Using HTTP 302 Found to ensure clicks are counted on subsequent visits
        return new ResponseEntity<>(headers, HttpStatus.FOUND);
    }
}
