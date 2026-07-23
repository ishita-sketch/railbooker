package com.irctc.booking.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Built server-side from the booking's real waitlist data (see AiService) — never accepted raw from the client. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class AiWaitlistPredictionRequest {
    private int wlPosition;
    private String quotaType;
    private String coachType;
    private int daysBeforeDepartureAtBooking;
    private int totalSeatsInClass;
    private String journeyDate;
}
