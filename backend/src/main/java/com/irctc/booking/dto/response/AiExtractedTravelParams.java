package com.irctc.booking.dto.response;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Mirrors ml-service's ExtractedTravelParams (snake_case on the wire between our two services). */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class AiExtractedTravelParams {
    private String sourceStationCode;
    private String destinationStationCode;
    private String journeyDate;
    private Double budgetMax;
    private String preference;
    private String arriveBefore;
}
