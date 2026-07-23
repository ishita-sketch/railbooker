package com.irctc.booking.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Built server-side from real train/route data (see AiService) — never accepted raw from the client. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class AiDelayPredictionRequest {
    private String trainType;
    private int distanceKm;
    private String journeyDate;
    private int departureHour;
    private double historicalAvgDelay;
}
