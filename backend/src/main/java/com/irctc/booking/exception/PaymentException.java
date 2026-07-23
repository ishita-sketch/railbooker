package com.irctc.booking.exception;

import org.springframework.http.HttpStatus;

public class PaymentException extends ApiException {
    public PaymentException(String message) {
        super(message, HttpStatus.PAYMENT_REQUIRED);
    }
}
