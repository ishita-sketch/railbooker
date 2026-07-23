package com.irctc.booking.scheduler;

import com.irctc.booking.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Frees up seats held by abandoned checkouts. A booking stuck in PENDING_PAYMENT for more
 * than 15 minutes (user closed the tab mid-payment, payment provider timed out, etc.) is
 * expired so its seats become bookable again.
 */
@Component
@RequiredArgsConstructor
public class BookingExpiryScheduler {

    private final BookingService bookingService;

    @Scheduled(fixedDelay = 60000)
    public void expireStaleBookings() {
        bookingService.expireStaleBookings(Duration.ofMinutes(15));
    }
}
