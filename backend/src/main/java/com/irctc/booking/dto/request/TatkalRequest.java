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
public class TatkalRequest {

    @NotNull
    private UUID trainId;

    @NotNull
    @Future
    private LocalDate journeyDate;

    @NotBlank
    private String sourceStationCode;

    @NotBlank
    private String destinationStationCode;

    @NotBlank
    private String coachType;

    @NotEmpty
    @Size(max = 4, message = "A maximum of 4 passengers can be booked per Tatkal request")
    @Valid
    private List<PassengerRequest> passengers;

    @NotBlank
    private String idempotencyKey;
}
