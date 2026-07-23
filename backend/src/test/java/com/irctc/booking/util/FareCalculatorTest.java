package com.irctc.booking.util;

import com.irctc.booking.entity.Coach;
import com.irctc.booking.entity.QuotaType;
import com.irctc.booking.entity.Train;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class FareCalculatorTest {

    private final FareCalculator fareCalculator = new FareCalculator();

    @Test
    void calculatesGeneralFareWithGst() {
        Train train = Train.builder().baseFarePerKm(new BigDecimal("2.00")).build();
        Coach coach = Coach.builder().fareMultiplier(new BigDecimal("1.5")).build();

        BigDecimal fare = fareCalculator.calculateFarePerPassenger(train, coach, 500, QuotaType.GENERAL);

        // base = 2.00 * 500 * 1.5 = 1500; + 5% GST = 1575.00
        assertThat(fare).isEqualByComparingTo("1575.00");
    }

    @Test
    void tatkalFareIncludesSurcharge() {
        Train train = Train.builder().baseFarePerKm(new BigDecimal("2.00")).build();
        Coach coach = Coach.builder().fareMultiplier(new BigDecimal("1.0")).build();

        BigDecimal generalFare = fareCalculator.calculateFarePerPassenger(train, coach, 500, QuotaType.GENERAL);
        BigDecimal tatkalFare = fareCalculator.calculateFarePerPassenger(train, coach, 500, QuotaType.TATKAL);

        assertThat(tatkalFare).isGreaterThan(generalFare);
    }
}
