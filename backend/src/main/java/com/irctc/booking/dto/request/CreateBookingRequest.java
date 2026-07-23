package com.irctc.booking.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookingRequest {

    @NotNull
    private UUID trainId;

    @NotNull
    @Future(message = "Journey date must be in the future")
    private LocalDate journeyDate;

    @NotBlank
    private String sourceStationCode;

    @NotBlank
    private String destinationStationCode;

    @NotBlank
    private String coachType;

    @NotNull
    private String quotaType;

    @NotEmpty
    @Size(max = 6, message = "A maximum of 6 passengers can be booked per transaction")
    @Valid
    private List<PassengerRequest> passengers;

    /** Client-generated key to guarantee at-most-once booking creation under retries */
    @NotBlank
    private String idempotencyKey;
}
