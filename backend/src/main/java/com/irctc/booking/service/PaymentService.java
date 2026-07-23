package com.irctc.booking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.irctc.booking.dto.request.CreatePaymentOrderRequest;
import com.irctc.booking.dto.request.VerifyPaymentRequest;
import com.irctc.booking.dto.response.PaymentOrderResponse;
import com.irctc.booking.entity.Booking;
import com.irctc.booking.entity.BookingStatus;
import com.irctc.booking.entity.Payment;
import com.irctc.booking.entity.PaymentStatus;
import com.irctc.booking.exception.BadRequestException;
import com.irctc.booking.exception.PaymentException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.BookingRepository;
import com.irctc.booking.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Wraps Razorpay order creation / verification with idempotency and retry to avoid the two
 * classic IRCTC payment failure modes: (1) duplicate charges when a client retries a timed-out
 * request, and (2) money debited but booking never confirmed because a transient network blip
 * dropped the callback. Idempotency keys make order creation safe to retry; the webhook handler
 * is the source of truth for payment confirmation so client-side callback loss can't strand a
 * paid booking in PENDING_PAYMENT.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;
    private final RazorpayClient razorpayClient;
    private final ObjectMapper objectMapper;

    @Value("${app.razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${app.razorpay.key-secret}")
    private String razorpayKeySecret;

    @Value("${app.razorpay.webhook-secret}")
    private String webhookSecret;

    @Transactional
    public PaymentOrderResponse createOrder(CreatePaymentOrderRequest request) {
        var existing = paymentRepository.findByIdempotencyKey(request.getIdempotencyKey());
        if (existing.isPresent()) {
            Payment payment = existing.get();
            return PaymentOrderResponse.builder()
                    .razorpayOrderId(payment.getRazorpayOrderId())
                    .razorpayKeyId(razorpayKeyId)
                    .amount(payment.getAmount())
                    .currency("INR")
                    .bookingPnr(payment.getBooking().getPnr())
                    .build();
        }

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (booking.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Booking is not awaiting payment (current status: " + booking.getStatus() + ")");
        }

        String razorpayOrderId;
        try {
            razorpayOrderId = createRazorpayOrderWithRetry(booking, request.getIdempotencyKey());
        } catch (RazorpayException ex) {
            throw new PaymentException("Unable to create payment order: " + ex.getMessage());
        }

        Payment payment = Payment.builder()
                .booking(booking)
                .razorpayOrderId(razorpayOrderId)
                .amount(booking.getTotalFare())
                .status(PaymentStatus.CREATED)
                .idempotencyKey(request.getIdempotencyKey())
                .build();
        paymentRepository.save(payment);

        return PaymentOrderResponse.builder()
                .razorpayOrderId(razorpayOrderId)
                .razorpayKeyId(razorpayKeyId)
                .amount(booking.getTotalFare())
                .currency("INR")
                .bookingPnr(booking.getPnr())
                .build();
    }

    @Retryable(retryFor = RazorpayException.class, maxAttempts = 3, backoff = @Backoff(delay = 500, multiplier = 2))
    protected String createRazorpayOrderWithRetry(Booking booking, String idempotencyKey) throws RazorpayException {
        try {
            JSONObject orderRequest = new JSONObject();
            // Razorpay expects amount in paise
            orderRequest.put("amount", booking.getTotalFare().multiply(new BigDecimal(100)).intValue());
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", booking.getPnr());
            orderRequest.put("payment_capture", 1);
            JSONObject notes = new JSONObject();
            notes.put("bookingId", booking.getId().toString());
            notes.put("idempotencyKey", idempotencyKey);
            orderRequest.put("notes", notes);

            var order = razorpayClient.orders.create(orderRequest);
            return order.get("id");
        } catch (RazorpayException ex) {
            log.error("Razorpay order creation failed for booking {}: {}", booking.getPnr(), ex.getMessage());
            throw ex;
        }
    }

    @Transactional
    public void verifyAndCapture(VerifyPaymentRequest request) {
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found"));

        if (payment.getStatus() == PaymentStatus.CAPTURED) {
            return; // Already processed (idempotent no-op) — protects against duplicate client callbacks
        }

        boolean signatureValid;
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", request.getRazorpayOrderId());
            options.put("razorpay_payment_id", request.getRazorpayPaymentId());
            options.put("razorpay_signature", request.getRazorpaySignature());
            signatureValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);
        } catch (RazorpayException ex) {
            log.error("Signature verification error for order {}: {}", request.getRazorpayOrderId(), ex.getMessage());
            signatureValid = false;
        }

        if (!signatureValid) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Signature verification failed");
            paymentRepository.save(payment);
            throw new PaymentException("Payment verification failed. If money was debited, it will be auto-refunded within 5-7 business days.");
        }

        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.CAPTURED);
        paymentRepository.save(payment);

        bookingService.markConfirmed(payment.getBooking().getId());
        log.info("Payment captured and booking confirmed: pnr={}", payment.getBooking().getPnr());
    }

    /** Webhook is the source of truth: guards against lost client-side callbacks. */
    @Transactional
    public void handleWebhook(String payload, String signatureHeader) {
        try {
            boolean valid = Utils.verifyWebhookSignature(payload, signatureHeader, webhookSecret);
            if (!valid) {
                log.warn("Rejected webhook with invalid signature");
                throw new PaymentException("Invalid webhook signature");
            }
        } catch (RazorpayException ex) {
            throw new PaymentException("Webhook signature verification error: " + ex.getMessage());
        }

        try {
            JSONObject event = new JSONObject(payload);
            String eventType = event.optString("event");
            if ("payment.captured".equals(eventType)) {
                JSONObject paymentEntity = event.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
                String orderId = paymentEntity.optString("order_id");
                paymentRepository.findByRazorpayOrderId(orderId).ifPresent(payment -> {
                    if (payment.getStatus() != PaymentStatus.CAPTURED) {
                        payment.setStatus(PaymentStatus.CAPTURED);
                        payment.setRazorpayPaymentId(paymentEntity.optString("id"));
                        paymentRepository.save(payment);
                        bookingService.markConfirmed(payment.getBooking().getId());
                        log.info("Booking confirmed via webhook fallback: pnr={}", payment.getBooking().getPnr());
                    }
                });
            } else if ("payment.failed".equals(eventType)) {
                JSONObject paymentEntity = event.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
                String orderId = paymentEntity.optString("order_id");
                paymentRepository.findByRazorpayOrderId(orderId).ifPresent(payment -> {
                    payment.setStatus(PaymentStatus.FAILED);
                    payment.setFailureReason(paymentEntity.optString("error_description", "Payment failed"));
                    paymentRepository.save(payment);
                });
            }
        } catch (Exception ex) {
            log.error("Error processing Razorpay webhook payload", ex);
        }
    }

    public UUID getBookingIdForOrder(String orderId) {
        return paymentRepository.findByRazorpayOrderId(orderId)
                .map(p -> p.getBooking().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order " + orderId));
    }
}
