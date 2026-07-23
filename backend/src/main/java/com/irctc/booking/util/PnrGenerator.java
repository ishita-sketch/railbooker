package com.irctc.booking.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class PnrGenerator {

    private static final String DIGITS = "0123456789";
    private final SecureRandom random = new SecureRandom();

    /** Generates a 10-digit numeric PNR, IRCTC style. Uniqueness enforced at DB level with retry. */
    public String generate() {
        StringBuilder sb = new StringBuilder(10);
        for (int i = 0; i < 10; i++) {
            sb.append(DIGITS.charAt(random.nextInt(DIGITS.length())));
        }
        return sb.toString();
    }
}
