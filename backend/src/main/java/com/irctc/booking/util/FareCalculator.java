package com.irctc.booking.util;

import com.irctc.booking.entity.Coach;
import com.irctc.booking.entity.QuotaType;
import com.irctc.booking.entity.Train;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class FareCalculator {

    private static final BigDecimal TATKAL_SURCHARGE_PCT = new BigDecimal("0.30");
    private static final BigDecimal GST_PCT = new BigDecimal("0.05");

    public BigDecimal calculateFarePerPassenger(Train train, Coach coach, int distanceKm, QuotaType quota) {
        BigDecimal base = train.getBaseFarePerKm()
                .multiply(BigDecimal.valueOf(distanceKm))
                .multiply(coach.getFareMultiplier());

        if (quota == QuotaType.TATKAL || quota == QuotaType.PREMIUM_TATKAL) {
            base = base.add(base.multiply(TATKAL_SURCHARGE_PCT));
        }

        BigDecimal withTax = base.add(base.multiply(GST_PCT));
        return withTax.setScale(2, RoundingMode.HALF_UP);
    }
}
