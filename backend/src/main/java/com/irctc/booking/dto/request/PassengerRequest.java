package com.irctc.booking.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PassengerRequest {

    @NotBlank
    private String name;

    @NotNull
    @Min(1)
    @Max(120)
    private Integer age;

    @NotBlank
    private String gender;

    /** Optional: client-chosen seat from live seat map. If null, system auto-assigns. */
    private UUID preferredSeatId;

    private String berthPreference;
}
