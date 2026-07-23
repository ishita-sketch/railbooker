package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {
    private long totalUsers;
    private long totalTrains;
    private long totalBookingsToday;
    private long confirmedBookingsToday;
    private long cancelledBookingsToday;
    private BigDecimal revenueToday;
    private long activeTatkalQueueSize;
}
