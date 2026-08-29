package com.minify.service;

import org.springframework.stereotype.Service;

/**
 * Bijective Base62 Encoding Engine (0-9, a-z, A-Z)
 * 6 characters = 62^6 = 56.8 Billion unique URLs without collision.
 */
@Service
public class Base62Service {

    private static final String ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final int BASE = ALPHABET.length();

    public String encode(long id) {
        if (id <= 0) {
            return String.valueOf(ALPHABET.charAt(0));
        }
        StringBuilder sb = new StringBuilder();
        long n = id;
        while (n > 0) {
            sb.append(ALPHABET.charAt((int) (n % BASE)));
            n /= BASE;
        }
        return sb.reverse().toString();
    }

    public long decode(String str) {
        if (str == null || str.isEmpty()) {
            return 0;
        }
        long id = 0;
        for (int i = 0; i < str.length(); i++) {
            int charIndex = ALPHABET.indexOf(str.charAt(i));
            if (charIndex == -1) {
                throw new IllegalArgumentException("Invalid Base62 character: " + str.charAt(i));
            }
            id = id * BASE + charIndex;
        }
        return id;
    }
}
