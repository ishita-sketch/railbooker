package com.irctc.booking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateTrainRequest {

    @NotBlank
    private String trainNumber;

    @NotBlank
    private String name;

    @NotBlank
    private String sourceStationCode;

    @NotBlank
    private String destinationStationCode;

    private String trainType;

    @NotNull
    @Positive
    private Integer totalDistanceKm;

    @NotNull
    @Positive
    private BigDecimal baseFarePerKm;

    @NotBlank
    private String runsOnDays;
}
