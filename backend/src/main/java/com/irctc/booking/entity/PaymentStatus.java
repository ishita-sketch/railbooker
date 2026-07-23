package com.irctc.booking.entity;

public enum PaymentStatus {
    CREATED,
    AUTHORIZED,
    CAPTURED,
    FAILED,
    REFUND_INITIATED,
    REFUNDED,
    PARTIALLY_REFUNDED
}
