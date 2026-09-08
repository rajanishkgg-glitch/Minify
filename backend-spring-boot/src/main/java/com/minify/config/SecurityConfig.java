package com.minify.config;

import com.minify.model.User;
import com.minify.repository.UserRepository;
import com.minify.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.Instant;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    @Value("${minify.app.cors.allowed-origins:http://localhost:3000}")
    private List<String> allowedOrigins;

    public SecurityConfig(JwtTokenProvider tokenProvider, UserRepository userRepository) {
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/shorten/**").permitAll()
                .requestMatchers("/api/links/**").permitAll()
                .requestMatchers("/api/analytics/**").permitAll()
                .requestMatchers("/api/stats").permitAll()
                .requestMatchers("/api/preview/**").permitAll()
                .requestMatchers("/api/unlock/**").permitAll()
                .requestMatchers("/{code:[a-zA-Z0-9_-]{3,30}}").permitAll()
                .anyRequest().permitAll()
            )
            .headers(headers -> headers.frameOptions(frame -> frame.disable())) // Needed for H2 Console
            .oauth2Login(oauth2 -> oauth2
                .userInfoEndpoint(userInfo -> userInfo.userService(oauth2UserService()))
                .successHandler(oauth2AuthenticationSuccessHandler())
            );

        return http.build();
    }

    @Bean
    public OAuth2UserService<OAuth2UserRequest, OAuth2User> oauth2UserService() {
        return new DefaultOAuth2UserService();
    }

    @Bean
    public AuthenticationSuccessHandler oauth2AuthenticationSuccessHandler() {
        return (request, response, authentication) -> {
            OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
            String email = oAuth2User.getAttribute("email");
            String name = oAuth2User.getAttribute("name");
            String picture = oAuth2User.getAttribute("picture");
            String googleSub = oAuth2User.getAttribute("sub");

            String userId = "user_google_" + (googleSub != null ? googleSub : System.currentTimeMillis());

            User user = userRepository.findByEmail(email)
                .orElseGet(() -> User.builder()
                    .id(userId)
                    .email(email)
                    .name(name != null ? name : "Google User")
                    .picture(picture)
                    .provider("google")
                    .createdAt(Instant.now())
                    .build());

            user.setName(name);
            user.setPicture(picture);
            userRepository.save(user);

            String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getName());

            // Render postMessage popup closer HTML for popup OAuth flow
            response.setContentType("text/html");
            response.getWriter().write("""
                <!DOCTYPE html>
                <html>
                <head><title>Authentication Successful</title></head>
                <body style="font-family: sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
                  <div style="text-align: center; padding: 24px; background: #1e293b; border-radius: 12px; border: 1px solid #334155;">
                    <h2 style="color: #38bdf8; margin-top: 0;">Google Sign-In Complete</h2>
                    <p>Completing login with Minify...</p>
                  </div>
                  <script>
                    if (window.opener) {
                      window.opener.postMessage({
                        type: 'GOOGLE_AUTH_SUCCESS',
                        token: '%s',
                        user: {
                          id: '%s',
                          email: '%s',
                          name: '%s',
                          picture: '%s',
                          provider: 'google'
                        }
                      }, '*');
                      setTimeout(function() { window.close(); }, 500);
                    } else {
                      window.location.href = '/?token=%s';
                    }
                  </script>
                </body>
                </html>
                """.formatted(token, user.getId(), user.getEmail(), user.getName(), user.getPicture(), token));
        };
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(List.of("Authorization", "X-RateLimit-Limit", "X-RateLimit-Remaining"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
