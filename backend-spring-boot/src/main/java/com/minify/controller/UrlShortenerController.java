package com.minify.controller;

import com.minify.dto.AnalyticsResponse;
import com.minify.dto.LinkResponse;
import com.minify.dto.ShortenRequest;
import com.minify.model.ShortLink;
import com.minify.model.User;
import com.minify.repository.UserRepository;
import com.minify.security.JwtTokenProvider;
import com.minify.service.UrlShortenerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class UrlShortenerController {

    private final UrlShortenerService shortenerService;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    public UrlShortenerController(
        UrlShortenerService shortenerService,
        JwtTokenProvider tokenProvider,
        UserRepository userRepository
    ) {
        this.shortenerService = shortenerService;
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
    }

    @PostMapping("/shorten")
    public ResponseEntity<?> shortenUrl(
        @Valid @RequestBody ShortenRequest request,
        HttpServletRequest httpRequest
    ) {
        try {
            User user = resolveCurrentUser(httpRequest);
            LinkResponse response = shortenerService.shortenUrl(request, user);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "success", true,
                "data", response
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping("/shorten/bulk")
    public ResponseEntity<?> bulkShorten(
        @RequestBody Map<String, List<String>> body,
        HttpServletRequest httpRequest
    ) {
        List<String> urls = body.getOrDefault("urls", Collections.emptyList());
        if (urls.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No URLs provided"));
        }

        User user = resolveCurrentUser(httpRequest);
        List<LinkResponse> results = new ArrayList<>();
        List<Map<String, String>> failed = new ArrayList<>();

        for (String url : urls) {
            try {
                ShortenRequest req = ShortenRequest.builder().url(url).build();
                results.add(shortenerService.shortenUrl(req, user));
            } catch (Exception ex) {
                failed.add(Map.of("url", url, "error", ex.getMessage()));
            }
        }

        return ResponseEntity.ok(Map.of(
            "success", true,
            "created", results.size(),
            "failedCount", failed.size(),
            "data", results,
            "failed", failed
        ));
    }

    @GetMapping("/links")
    public ResponseEntity<?> getLinks(
        @RequestParam(value = "filter", required = false) String filter,
        HttpServletRequest httpRequest
    ) {
        User user = resolveCurrentUser(httpRequest);
        String userId = user != null ? user.getId() : null;
        List<LinkResponse> links = shortenerService.getLinks(userId, filter);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "total", links.size(),
            "data", links
        ));
    }

    @GetMapping("/links/{id}")
    public ResponseEntity<?> getLinkById(@PathVariable("id") String id) {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "data", shortenerService.getAnalytics(id).getLink()
        ));
    }

    @DeleteMapping("/links/{id}")
    public ResponseEntity<?> deleteLink(@PathVariable("id") String id) {
        shortenerService.deleteLink(id);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Link deleted successfully"
        ));
    }

    @PATCH
    @RequestMapping(value = "/links/{id}/toggle", method = {RequestMethod.PATCH, RequestMethod.POST})
    public ResponseEntity<?> toggleLink(@PathVariable("id") String id) {
        LinkResponse updated = shortenerService.toggleActive(id);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "data", updated
        ));
    }

    @GetMapping("/analytics/{id}")
    public ResponseEntity<?> getAnalytics(@PathVariable("id") String id) {
        AnalyticsResponse analytics = shortenerService.getAnalytics(id);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "data", analytics
        ));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "data", shortenerService.getStats()
        ));
    }

    @PostMapping("/unlock/{code}")
    public ResponseEntity<?> unlockPassword(
        @PathVariable("code") String code,
        @RequestBody Map<String, String> body
    ) {
        String password = body.get("password");
        boolean valid = shortenerService.verifyPassword(code, password);

        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "success", false,
                "error", "Invalid password provided"
            ));
        }

        Optional<ShortLink> linkOpt = shortenerService.findByCode(code);
        if (linkOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Link not found"));
        }

        return ResponseEntity.ok(Map.of(
            "success", true,
            "targetUrl", linkOpt.get().getOriginalUrl()
        ));
    }

    private User resolveCurrentUser(HttpServletRequest request) {
        String bearer = request.getHeader("Authorization");
        if (bearer != null && bearer.startsWith("Bearer ")) {
            String token = bearer.substring(7);
            if (tokenProvider.validateToken(token)) {
                String userId = tokenProvider.getUserIdFromToken(token);
                return userRepository.findById(userId).orElse(null);
            }
        }
        return null;
    }
}
