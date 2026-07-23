package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PassengerResponse {
    private String name;
    private int age;
    private String gender;
    private String status;
    private String coachNumber;
    private Integer seatNumber;
    private String berthType;
    private Integer queuePosition;
}
