package com.irctc.booking.service;

import com.irctc.booking.dto.response.SeatMapResponse;
import com.irctc.booking.entity.Coach;
import com.irctc.booking.entity.Seat;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.CoachRepository;
import com.irctc.booking.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SeatMapService {

    private final CoachRepository coachRepository;
    private final SeatRepository seatRepository;
    private final SeatLockService seatLockService;

    @Transactional(readOnly = true)
    public List<SeatMapResponse> getSeatMap(UUID trainId, String coachType, LocalDate journeyDate) {
        List<Coach> coaches = coachRepository.findByTrainIdAndCoachType(trainId, coachType.toUpperCase());
        if (coaches.isEmpty()) {
            throw new ResourceNotFoundException("Coach type not found for this train");
        }

        return coaches.stream().map(coach -> {
            List<Seat> allSeats = seatRepository.findByCoachIdOrderBySeatNumberAsc(coach.getId());
            Set<UUID> availableIds = seatRepository.findAvailableSeats(coach.getId(), journeyDate)
                    .stream().map(Seat::getId).collect(Collectors.toSet());

            List<SeatMapResponse.SeatInfo> seatInfos = allSeats.stream()
                    .map(seat -> SeatMapResponse.SeatInfo.builder()
                            .seatId(seat.getId())
                            .seatNumber(seat.getSeatNumber())
                            .berthType(seat.getBerthType())
                            .available(availableIds.contains(seat.getId()))
                            .locked(seatLockService.isLocked(seat.getId()))
                            .build())
                    .toList();

            return SeatMapResponse.builder()
                    .coachId(coach.getId())
                    .coachNumber(coach.getCoachNumber())
                    .coachType(coach.getCoachType())
                    .seats(seatInfos)
                    .build();
        }).toList();
    }
}
