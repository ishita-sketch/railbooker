package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrainLiveStatusResponse {
    private UUID trainId;
    private String trainNumber;
    private String status;
    private String lastStationCode;
    private String lastStationName;
    private int delayMinutes;
    private double lat;
    private double lng;
    private Instant updatedAt;
}
