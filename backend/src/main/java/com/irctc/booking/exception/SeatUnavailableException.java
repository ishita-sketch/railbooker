package com.irctc.booking.exception;

import org.springframework.http.HttpStatus;

public class SeatUnavailableException extends ApiException {
    public SeatUnavailableException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
