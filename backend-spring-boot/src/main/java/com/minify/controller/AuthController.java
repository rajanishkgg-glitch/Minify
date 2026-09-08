package com.minify.controller;

import com.minify.model.User;
import com.minify.repository.UserRepository;
import com.minify.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    @Value("${spring.security.oauth2.client.registration.google.client-id:}")
    private String googleClientId;

    @Value("${spring.security.oauth2.client.registration.google.client-secret:}")
    private String googleClientSecret;

    @Value("${minify.app.domain:http://localhost:8080}")
    private String appDomain;

    public AuthController(JwtTokenProvider tokenProvider, UserRepository userRepository) {
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
    }

    @GetMapping("/config")
    public ResponseEntity<?> getAuthConfig() {
        boolean isClientIdSet = googleClientId != null && !googleClientId.trim().isEmpty();
        boolean isSecretSet = googleClientSecret != null && !googleClientSecret.trim().isEmpty();

        String callbackUrl = appDomain + "/login/oauth2/code/google";

        return ResponseEntity.ok(Map.of(
            "isConfigured", isClientIdSet && isSecretSet,
            "googleClientIdConfigured", isClientIdSet,
            "googleClientSecretConfigured", isSecretSet,
            "redirectUris", Map.of(
                "current", callbackUrl,
                "dev", "https://ais-dev-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/login/oauth2/code/google",
                "shared", "https://ais-pre-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/login/oauth2/code/google"
            )
        ));
    }

    @GetMapping("/google/url")
    public ResponseEntity<?> getGoogleAuthUrl() {
        boolean configured = googleClientId != null && !googleClientId.trim().isEmpty();
        String authUrl = "/oauth2/authorization/google";

        return ResponseEntity.ok(Map.of(
            "configured", configured,
            "url", authUrl,
            "redirectUri", appDomain + "/login/oauth2/code/google"
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(HttpServletRequest request) {
        String bearer = request.getHeader("Authorization");
        if (bearer == null || !bearer.startsWith("Bearer ")) {
            return ResponseEntity.ok(Map.of(
                "authenticated", false,
                "user", Optional.empty()
            ));
        }

        String token = bearer.substring(7);
        if (!tokenProvider.validateToken(token)) {
            return ResponseEntity.ok(Map.of(
                "authenticated", false,
                "user", Optional.empty()
            ));
        }

        String userId = tokenProvider.getUserIdFromToken(token);
        Optional<User> userOpt = userRepository.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                "authenticated", false,
                "user", Optional.empty()
            ));
        }

        return ResponseEntity.ok(Map.of(
            "authenticated", true,
            "user", userOpt.get()
        ));
    }

    @PostMapping("/demo-login")
    public ResponseEntity<?> demoLogin(@RequestBody(required = false) Map<String, String> body) {
        String name = (body != null && body.get("name") != null) ? body.get("name") : "Google Test User";
        String email = (body != null && body.get("email") != null) ? body.get("email") : "user@gmail.com";
        String userId = "user_google_demo_" + (int)(Math.random() * 9000 + 1000);

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = User.builder()
                .id(userId)
                .email(email)
                .name(name)
                .picture("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80")
                .provider("demo")
                .createdAt(Instant.now())
                .build();
            return userRepository.save(newUser);
        });

        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getName());

        return ResponseEntity.ok(Map.of(
            "success", true,
            "token", token,
            "user", user
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Logged out successfully"
        ));
    }
}
