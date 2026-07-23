package com.irctc.booking.service;

import com.irctc.booking.dto.response.BookingResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.BadRequestException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.BookingRepository;
import com.irctc.booking.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/**
 * IRCTC's cancellation/refund flow is notorious for silent failures and unpredictable refund
 * amounts. This implementation applies a transparent, deterministic slab-based deduction and
 * issues the Razorpay refund synchronously so the user sees a definitive outcome immediately
 * rather than "refund under process" purgatory.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CancellationService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;
    private final RazorpayClient razorpayClient;

    @Transactional
    public BookingResponse cancelBooking(UUID userId, UUID bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new BadRequestException("You are not authorized to cancel this booking");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled");
        }
        if (booking.getStatus() == BookingStatus.EXPIRED) {
            throw new BadRequestException("Booking already expired");
        }

        BigDecimal refundAmount = calculateRefund(booking);

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(Instant.now());
        booking.setCancellationReason(reason);
        booking.getPassengers().forEach(p -> p.setStatus(PassengerStatus.CANCELLED));
        bookingRepository.save(booking);

        paymentRepository.findByBookingId(bookingId).ifPresent(payment -> {
            if (payment.getStatus() == PaymentStatus.CAPTURED && refundAmount.compareTo(BigDecimal.ZERO) > 0) {
                try {
                    String refundId = issueRefundWithRetry(payment.getRazorpayPaymentId(), refundAmount);
                    payment.setRefundId(refundId);
                    payment.setRefundAmount(refundAmount);
                    payment.setStatus(refundAmount.compareTo(payment.getAmount()) < 0
                            ? PaymentStatus.PARTIALLY_REFUNDED : PaymentStatus.REFUNDED);
                } catch (Exception ex) {
                    log.error("Refund failed for booking {}: {}. Marking for manual reconciliation.", booking.getPnr(), ex.getMessage());
                    payment.setStatus(PaymentStatus.REFUND_INITIATED);
                    payment.setFailureReason("Automated refund failed: " + ex.getMessage() + " — queued for manual reconciliation");
                }
                paymentRepository.save(payment);
            }
        });

        log.info("Booking cancelled: pnr={}, refundAmount={}", booking.getPnr(), refundAmount);
        return bookingService.toResponse(booking);
    }

    @Retryable(retryFor = RazorpayException.class, maxAttempts = 3, backoff = @Backoff(delay = 500, multiplier = 2))
    protected String issueRefundWithRetry(String razorpayPaymentId, BigDecimal amount) throws RazorpayException {
        JSONObject refundRequest = new JSONObject();
        refundRequest.put("amount", amount.multiply(new BigDecimal(100)).intValue());
        var refund = razorpayClient.payments.refund(razorpayPaymentId, refundRequest);
        return refund.get("id");
    }

    /**
     * IRCTC-style slab-based cancellation charges based on time remaining before departure.
     * (Real departure time isn't modeled in this simplified schema, so we approximate using
     * time-until-journey-date at midnight; production systems would use the exact train
     * departure timestamp.)
     */
    private BigDecimal calculateRefund(Booking booking) {
        Instant journeyStart = booking.getJourneyDate().atStartOfDay(java.time.ZoneOffset.UTC).toInstant();
        Duration untilDeparture = Duration.between(Instant.now(), journeyStart);
        BigDecimal fare = booking.getTotalFare();

        BigDecimal deductionPct;
        if (untilDeparture.toHours() >= 48) {
            deductionPct = new BigDecimal("0.05"); // flat minor admin fee
        } else if (untilDeparture.toHours() >= 24) {
            deductionPct = new BigDecimal("0.25");
        } else if (untilDeparture.toHours() >= 4) {
            deductionPct = new BigDecimal("0.50");
        } else {
            deductionPct = BigDecimal.ONE; // no refund inside 4 hours of departure
        }

        BigDecimal deduction = fare.multiply(deductionPct).setScale(2, RoundingMode.HALF_UP);
        BigDecimal refund = fare.subtract(deduction);
        return refund.max(BigDecimal.ZERO);
    }
}
