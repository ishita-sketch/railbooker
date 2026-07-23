package com.irctc.booking.service;

import com.irctc.booking.dto.response.PageResponse;
import com.irctc.booking.dto.response.SeatClassAvailability;
import com.irctc.booking.dto.response.StationResponse;
import com.irctc.booking.dto.response.TrainSearchResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.*;
import com.irctc.booking.util.FareCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;

/**
 * Handles train search with route matching, seat availability aggregation, and Redis caching.
 * Search results are cached per (source, destination, date, page) for a short TTL to absorb
 * read-heavy traffic spikes (e.g. Tatkal opening, festival rush) without hammering Postgres.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TrainSearchService {

    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final CoachRepository coachRepository;
    private final SeatRepository seatRepository;
    private final TrainScheduleRepository trainScheduleRepository;
    private final BookingRepository bookingRepository;
    private final StationRepository stationRepository;
    private final FareCalculator fareCalculator;

    @Transactional(readOnly = true)
    @Cacheable(value = "trainSearch", key = "#sourceCode + '_' + #destCode + '_' + #journeyDate + '_' + #page + '_' + #size")
    public PageResponse<TrainSearchResponse> search(String sourceCode, String destCode, LocalDate journeyDate, int page, int size) {
        stationRepository.findByCode(sourceCode.toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown source station code: " + sourceCode));
        stationRepository.findByCode(destCode.toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown destination station code: " + destCode));

        Pageable pageable = PageRequest.of(page, size);
        Page<Train> trains = trainRepository.searchByRoute(sourceCode.toUpperCase(), destCode.toUpperCase(), pageable);

        String dayOfWeek = journeyDate.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();

        Page<TrainSearchResponse> responsePage =
                trains.map(train -> buildSearchResponse(train, sourceCode.toUpperCase(), destCode.toUpperCase(), journeyDate, dayOfWeek));

        // Converted to a plain DTO (see PageResponse) instead of returning the Page/PageImpl
        // directly: PageImpl has no default constructor, so Jackson can serialize it into Redis
        // fine but blows up trying to deserialize it back out on a cache hit.
        return PageResponse.from(responsePage);
    }

    private TrainSearchResponse buildSearchResponse(Train train, String sourceCode, String destCode, LocalDate journeyDate, String dayOfWeek) {
        List<TrainRoute> routes = trainRouteRepository.findByTrainIdOrderBySequenceOrderAsc(train.getId());

        TrainRoute sourceRoute = routes.stream().filter(r -> r.getStation().getCode().equals(sourceCode)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Train does not stop at " + sourceCode));
        TrainRoute destRoute = routes.stream().filter(r -> r.getStation().getCode().equals(destCode)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Train does not stop at " + destCode));

        int distanceKm = destRoute.getDistanceFromSourceKm() - sourceRoute.getDistanceFromSourceKm();

        int durationMinutes = 0;
        if (sourceRoute.getDepartureTime() != null && destRoute.getArrivalTime() != null) {
            int dayDiff = destRoute.getDayOffset() - sourceRoute.getDayOffset();
            durationMinutes = (int) Duration.between(sourceRoute.getDepartureTime(), destRoute.getArrivalTime()).toMinutes()
                    + dayDiff * 24 * 60;
            if (durationMinutes < 0) durationMinutes += 24 * 60;
        }

        boolean runsToday = train.getRunsOnDays().contains(dayOfWeek);

        var scheduleOpt = trainScheduleRepository.findByTrainIdAndJourneyDate(train.getId(), journeyDate);
        ScheduleStatus status = scheduleOpt.map(TrainSchedule::getStatus).orElse(ScheduleStatus.SCHEDULED);
        int delay = scheduleOpt.map(TrainSchedule::getDelayMinutes).orElse(0);

        List<SeatClassAvailability> availability = coachRepository.findByTrainId(train.getId()).stream()
                .collect(java.util.stream.Collectors.groupingBy(Coach::getCoachType))
                .entrySet().stream()
                .map(entry -> {
                    String coachType = entry.getKey();
                    List<Coach> coaches = entry.getValue();
                    Coach representative = coaches.get(0);
                    int total = coaches.stream().mapToInt(Coach::getTotalSeats).sum();
                    int available = coaches.stream()
                            .mapToInt(c -> seatRepository.findAvailableSeats(c.getId(), journeyDate).size())
                            .sum();
                    var fare = fareCalculator.calculateFarePerPassenger(train, representative, distanceKm, QuotaType.GENERAL);
                    return SeatClassAvailability.builder()
                            .coachType(coachType)
                            .totalSeats(total)
                            .availableSeats(runsToday ? available : 0)
                            .fare(fare)
                            .build();
                })
                .sorted((a, b) -> a.getCoachType().compareTo(b.getCoachType()))
                .toList();

        return TrainSearchResponse.builder()
                .trainId(train.getId())
                .trainNumber(train.getTrainNumber())
                .trainName(train.getName())
                .trainType(train.getTrainType())
                .sourceStation(toStationResponse(sourceRoute))
                .destinationStation(toStationResponse(destRoute))
                .departureTime(sourceRoute.getDepartureTime())
                .arrivalTime(destRoute.getArrivalTime())
                .journeyDate(journeyDate)
                .durationMinutes(durationMinutes)
                .scheduleStatus(status.name())
                .delayMinutes(delay)
                .availability(availability)
                .build();
    }

    private StationResponse toStationResponse(TrainRoute route) {
        Station s = route.getStation();
        return StationResponse.builder().code(s.getCode()).name(s.getName()).city(s.getCity()).state(s.getState()).build();
    }
}
