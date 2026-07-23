package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrainSearchResponse {
    private UUID trainId;
    private String trainNumber;
    private String trainName;
    private String trainType;
    private StationResponse sourceStation;
    private StationResponse destinationStation;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private LocalDate journeyDate;
    private int durationMinutes;
    private String scheduleStatus;
    private int delayMinutes;
    private List<SeatClassAvailability> availability;
}
