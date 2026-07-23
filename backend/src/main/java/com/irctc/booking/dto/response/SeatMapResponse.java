package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatMapResponse {
    private UUID coachId;
    private String coachNumber;
    private String coachType;
    private List<SeatInfo> seats;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatInfo {
        private UUID seatId;
        private int seatNumber;
        private String berthType;
        private boolean available;
        private boolean locked;
    }
}
