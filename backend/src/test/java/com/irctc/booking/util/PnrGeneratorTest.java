package com.irctc.booking.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.RepeatedTest;

import static org.assertj.core.api.Assertions.assertThat;

class PnrGeneratorTest {

    private final PnrGenerator pnrGenerator = new PnrGenerator();

    @RepeatedTest(20)
    void generatesTenDigitNumericPnr() {
        String pnr = pnrGenerator.generate();

        assertThat(pnr).hasSize(10);
        assertThat(pnr).matches("\\d{10}");
    }

    @Test
    void generatesDifferentValuesAcrossCalls() {
        String first = pnrGenerator.generate();
        String second = pnrGenerator.generate();

        // Not a strict guarantee (random collision is astronomically unlikely for 10 digits),
        // but a useful smoke test that the generator isn't returning a constant.
        assertThat(first).isNotEqualTo(second);
    }
}
