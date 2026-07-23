package com.irctc.booking.service;

import com.irctc.booking.client.MlServiceClient;
import com.irctc.booking.dto.request.AiDelayPredictionRequest;
import com.irctc.booking.dto.request.AiWaitlistPredictionRequest;
import com.irctc.booking.dto.request.MlAssistantChatRequest;
import com.irctc.booking.dto.response.AiChatResponse;
import com.irctc.booking.dto.response.AiDelayPredictionResponse;
import com.irctc.booking.dto.response.AiWaitlistPredictionResponse;
import com.irctc.booking.entity.Booking;
import com.irctc.booking.entity.Passenger;
import com.irctc.booking.entity.PassengerStatus;
import com.irctc.booking.entity.Train;
import com.irctc.booking.entity.TrainRoute;
import com.irctc.booking.exception.ApiException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.BookingRepository;
import com.irctc.booking.repository.TrainRepository;
import com.irctc.booking.repository.TrainRouteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

/**
 * Orchestration layer for every AI feature exposed to the frontend. Deliberately thin: its whole
 * job is to gather the *real* data a prediction needs from our own database (never trust the
 * client to supply it) and hand it to MlServiceClient, then hand the typed result back to the
 * controller. Keeping this separate from MlServiceClient (transport) and AiController (HTTP)
 * follows the same layered-architecture pattern the rest of the app already uses
 * (Controller -> Service -> Repository).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private static final double DEFAULT_HISTORICAL_AVG_DELAY_MINUTES = 15.0;
    private static final String DEFAULT_COACH_TYPE = "SLEEPER";
    private static final int DEFAULT_COACH_CAPACITY = 72;

    private final MlServiceClient mlServiceClient;
    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final BookingRepository bookingRepository;

    public AiChatResponse chat(String userSessionId, String message) {
        MlAssistantChatRequest request = MlAssistantChatRequest.builder()
                .sessionId(userSessionId)
                .message(message)
                .today(LocalDate.now().toString())
                .build();
        return mlServiceClient.chat(request);
    }

    public void clearChatHistory(String sessionId) {
        mlServiceClient.clearConversation(sessionId);
    }

    @Transactional(readOnly = true)
    public AiDelayPredictionResponse predictDelayForTrain(UUID trainId, LocalDate journeyDate) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found"));

        List<TrainRoute> routes = trainRouteRepository.findByTrainIdOrderBySequenceOrderAsc(trainId);
        int departureHour = routes.stream()
                .findFirst()
                .map(TrainRoute::getDepartureTime)
                .map(LocalTime::getHour)
                .orElse(8);

        AiDelayPredictionRequest request = AiDelayPredictionRequest.builder()
                .trainType(train.getTrainType())
                .distanceKm(train.getTotalDistanceKm() != null ? train.getTotalDistanceKm() : 500)
                .journeyDate(journeyDate.toString())
                .departureHour(departureHour)
                // A real implementation would aggregate this train's TrainSchedule history;
                // kept as a documented baseline default to keep this feature's scope contained.
                .historicalAvgDelay(DEFAULT_HISTORICAL_AVG_DELAY_MINUTES)
                .build();

        return mlServiceClient.predictDelay(request);
    }

    @Transactional(readOnly = true)
    public AiWaitlistPredictionResponse predictWaitlistForBooking(UUID bookingId, UUID currentUserId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getUser().getId().equals(currentUserId)) {
            throw new ApiException("You do not have permission to view this booking", HttpStatus.FORBIDDEN);
        }

        Passenger waitlisted = booking.getPassengers().stream()
                .filter(p -> p.getStatus() == PassengerStatus.WAITLIST && p.getQueuePosition() != null)
                .min((a, b) -> Integer.compare(a.getQueuePosition(), b.getQueuePosition()))
                .orElseThrow(() -> new ApiException("This booking has no waitlisted passengers", HttpStatus.BAD_REQUEST));

        long daysBeforeDeparture = Math.max(0, ChronoUnit.DAYS.between(
                booking.getCreatedAt().atZone(java.time.ZoneOffset.UTC).toLocalDate(), booking.getJourneyDate()));

        AiWaitlistPredictionRequest request = AiWaitlistPredictionRequest.builder()
                .wlPosition(waitlisted.getQueuePosition())
                .quotaType(booking.getQuotaType().name())
                // The current schema doesn't persist the requested coach class once a passenger is
                // waitlisted (no seat is allocated yet). Using a documented default keeps this
                // feature shippable now; a natural follow-up is adding a coachType column to Booking.
                .coachType(DEFAULT_COACH_TYPE)
                .daysBeforeDepartureAtBooking((int) daysBeforeDeparture)
                .totalSeatsInClass(DEFAULT_COACH_CAPACITY)
                .journeyDate(booking.getJourneyDate().toString())
                .build();

        return mlServiceClient.predictWaitlist(request);
    }
}
