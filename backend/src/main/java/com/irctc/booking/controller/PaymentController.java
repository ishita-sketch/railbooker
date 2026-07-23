package com.irctc.booking.controller;

import com.irctc.booking.dto.request.CreatePaymentOrderRequest;
import com.irctc.booking.dto.request.VerifyPaymentRequest;
import com.irctc.booking.dto.response.PaymentOrderResponse;
import com.irctc.booking.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/order")
    public ResponseEntity<PaymentOrderResponse> createOrder(@Valid @RequestBody CreatePaymentOrderRequest request) {
        return ResponseEntity.ok(paymentService.createOrder(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<Void> verify(@Valid @RequestBody VerifyPaymentRequest request) {
        paymentService.verifyAndCapture(request);
        return ResponseEntity.ok().build();
    }

    /**
     * Razorpay server-to-server webhook. This is the source of truth for payment status —
     * it fires even if the user's browser never returns from the checkout redirect, closing
     * the "money debited but booking never confirmed" gap that plagues naive integrations.
     */
    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(@RequestBody String payload,
                                         @RequestHeader("X-Razorpay-Signature") String signature) {
        paymentService.handleWebhook(payload, signature);
        return ResponseEntity.ok().build();
    }
}
