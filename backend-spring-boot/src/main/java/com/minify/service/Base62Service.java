package com.minify.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Set;

@Service
public class Base62Service {

    private static final String BASE62_CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final int BASE = BASE62_CHARS.length(); // 62
    private static final SecureRandom RANDOM = new SecureRandom();

    private static final Set<String> RESERVED_WORDS = Set.of(
        "api", "admin", "dashboard", "login", "logout", "auth", "oauth",
        "signup", "register", "terms", "privacy", "analytics", "preview",
        "settings", "user", "links", "health", "metrics", "h2-console", "static", "assets"
    );

    /**
     * Bijective Base62 encoding from a 64-bit counter/ID
     */
    public String encode(long id) {
        if (id == 0) {
            return String.valueOf(BASE62_CHARS.charAt(0));
        }

        StringBuilder sb = new StringBuilder();
        long num = Math.abs(id);
        while (num > 0) {
            int remainder = (int) (num % BASE);
            sb.append(BASE62_CHARS.charAt(remainder));
            num /= BASE;
        }
        return sb.reverse().toString();
    }

    /**
     * Bijective Base62 decoding
     */
    public long decode(String str) {
        long result = 0;
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            int charIndex = BASE62_CHARS.indexOf(c);
            if (charIndex == -1) {
                throw new IllegalArgumentException("Invalid Base62 character: " + c);
            }
            result = result * BASE + charIndex;
        }
        return result;
    }

    /**
     * Generates a random cryptographic 5-7 character alias
     */
    public String generateRandomCode(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(BASE62_CHARS.charAt(RANDOM.nextInt(BASE)));
        }
        return sb.toString();
    }

    public boolean isReserved(String alias) {
        if (alias == null) return false;
        return RESERVED_WORDS.contains(alias.trim().toLowerCase());
    }

    public boolean isValidAlias(String alias) {
        if (alias == null || alias.trim().isEmpty()) return false;
        String trimmed = alias.trim();
        return trimmed.matches("^[a-zA-Z0-9_-]{3,30}$") && !isReserved(trimmed);
    }
}
