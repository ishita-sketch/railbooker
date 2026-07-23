package com.irctc.booking.service;

import com.irctc.booking.dto.response.TrainLiveStatusResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.TrainRepository;
import com.irctc.booking.repository.TrainRouteRepository;
import com.irctc.booking.repository.TrainScheduleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Tracks and broadcasts live train position/status over WebSocket (STOMP topic per train+date).
 * Backed by train_schedules so the latest known position survives app restarts and is visible
 * via REST for clients that haven't opened a socket yet.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TrainTrackingService {

    private final TrainScheduleRepository trainScheduleRepository;
    private final TrainRepository trainRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public TrainLiveStatusResponse getLiveStatus(UUID trainId, LocalDate journeyDate) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found"));

        TrainSchedule schedule = trainScheduleRepository.findByTrainIdAndJourneyDate(trainId, journeyDate)
                .orElseGet(() -> TrainSchedule.builder()
                        .train(train)
                        .journeyDate(journeyDate)
                        .status(ScheduleStatus.SCHEDULED)
                        .delayMinutes(0)
                        .lastKnownLat(0.0)
                        .lastKnownLng(0.0)
                        .build());

        return toResponse(train, schedule);
    }

    @Transactional
    public TrainLiveStatusResponse updateStatus(UUID trainId, LocalDate journeyDate, ScheduleStatus status,
                                                 String stationCode, Integer delayMinutes, Double lat, Double lng) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found"));

        TrainSchedule schedule = trainScheduleRepository.findByTrainIdAndJourneyDate(trainId, journeyDate)
                .orElseGet(() -> TrainSchedule.builder().train(train).journeyDate(journeyDate).status(ScheduleStatus.SCHEDULED).build());

        if (status != null) schedule.setStatus(status);
        if (delayMinutes != null) schedule.setDelayMinutes(delayMinutes);
        if (lat != null) schedule.setLastKnownLat(lat);
        if (lng != null) schedule.setLastKnownLng(lng);
        if (stationCode != null) {
            List<TrainRoute> routes = trainRouteRepository.findByTrainIdOrderBySequenceOrderAsc(trainId);
            TrainSchedule scheduleRef = schedule;
            routes.stream().filter(r -> r.getStation().getCode().equalsIgnoreCase(stationCode)).findFirst()
                    .ifPresent(r -> scheduleRef.setLastKnownStation(r.getStation()));
        }

        schedule = trainScheduleRepository.save(schedule);
        TrainLiveStatusResponse response = toResponse(train, schedule);

        String topic = "/topic/trains/" + trainId + "/" + journeyDate;
        messagingTemplate.convertAndSend(topic, response);

        return response;
    }

    private TrainLiveStatusResponse toResponse(Train train, TrainSchedule schedule) {
        return TrainLiveStatusResponse.builder()
                .trainId(train.getId())
                .trainNumber(train.getTrainNumber())
                .status(schedule.getStatus().name())
                .lastStationCode(schedule.getLastKnownStation() != null ? schedule.getLastKnownStation().getCode() : null)
                .lastStationName(schedule.getLastKnownStation() != null ? schedule.getLastKnownStation().getName() : null)
                .delayMinutes(schedule.getDelayMinutes())
                .lat(schedule.getLastKnownLat())
                .lng(schedule.getLastKnownLng())
                .updatedAt(schedule.getUpdatedAt() != null ? schedule.getUpdatedAt() : java.time.Instant.now())
                .build();
    }
}
