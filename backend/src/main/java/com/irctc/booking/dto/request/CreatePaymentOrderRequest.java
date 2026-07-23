package com.irctc.booking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreatePaymentOrderRequest {

    @NotNull
    private UUID bookingId;

    /** Idempotency key so retried "pay now" clicks don't create duplicate Razorpay orders. */
    @NotBlank
    private String idempotencyKey;
}
