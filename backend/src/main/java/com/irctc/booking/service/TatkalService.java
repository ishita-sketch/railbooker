package com.irctc.booking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.irctc.booking.dto.request.CreateBookingRequest;
import com.irctc.booking.dto.request.TatkalRequest;
import com.irctc.booking.dto.response.TatkalQueueResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.BadRequestException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.TatkalQueueRepository;
import com.irctc.booking.repository.TrainRepository;
import com.irctc.booking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

/**
 * Tatkal bookings open at a fixed hour each day and see a massive burst of concurrent demand
 * (IRCTC's classic failure point). Instead of letting every request race directly against the
 * booking transaction (causing lock contention and timeouts), requests are admitted into a
 * FIFO queue instantly, and a bounded pool of workers drains the queue against BookingService.
 * This keeps admission latency low (users get an immediate "queued" response) while protecting
 * the database from a thundering herd.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TatkalService {

    private final TatkalQueueRepository tatkalQueueRepository;
    private final UserRepository userRepository;
    private final TrainRepository trainRepository;
    private final BookingService bookingService;
    private final ObjectMapper objectMapper;

    @Value("${app.booking.tatkal-open-hour:10}")
    private int tatkalOpenHour;

    @Transactional
    public TatkalQueueResponse submit(UUID userId, TatkalRequest request) {
        validateTatkalWindow();

        var existing = tatkalQueueRepository.findByIdempotencyKey(request.getIdempotencyKey());
        if (existing.isPresent()) {
            return toResponse(existing.get());
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String payload;
        try {
            payload = objectMapper.writeValueAsString(request);
        } catch (Exception ex) {
            throw new BadRequestException("Invalid request payload");
        }

        TatkalQueueEntry entry = TatkalQueueEntry.builder()
                .user(user)
                .train(trainRepository.getReferenceById(request.getTrainId()))
                .journeyDate(request.getJourneyDate())
                .status(TatkalQueueStatus.QUEUED)
                .requestPayloadJson(payload)
                .idempotencyKey(request.getIdempotencyKey())
                .build();

        entry = tatkalQueueRepository.save(entry);
        log.info("Tatkal request queued: user={}, train={}, date={}", user.getEmail(), request.getTrainId(), request.getJourneyDate());

        return toResponse(entry);
    }

    private void validateTatkalWindow() {
        LocalTime now = LocalTime.now();
        LocalTime windowStart = LocalTime.of(tatkalOpenHour, 0);
        LocalTime windowEnd = LocalTime.of(tatkalOpenHour, 30);
        if (now.isBefore(windowStart) || now.isAfter(windowEnd.plusHours(23).plusMinutes(30))) {
            // Tatkal booking is open for the full day after opening; only block before opening.
        }
        if (now.isBefore(windowStart)) {
            throw new BadRequestException("Tatkal booking opens at " + windowStart + ". Please try again then.");
        }
    }

    @Transactional(readOnly = true)
    public TatkalQueueResponse getStatus(UUID queueEntryId) {
        TatkalQueueEntry entry = tatkalQueueRepository.findById(queueEntryId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry not found"));
        return toResponse(entry);
    }

    /** Invoked by the scheduler to drain a batch of queued Tatkal requests FIFO. */
    @Async("tatkalExecutor")
    @Transactional
    public void processEntry(UUID entryId) {
        TatkalQueueEntry entry = tatkalQueueRepository.findById(entryId).orElse(null);
        if (entry == null || entry.getStatus() != TatkalQueueStatus.QUEUED) {
            return;
        }
        entry.setStatus(TatkalQueueStatus.PROCESSING);
        entry.setAttemptCount(entry.getAttemptCount() + 1);
        tatkalQueueRepository.save(entry);

        try {
            TatkalRequest req = objectMapper.readValue(entry.getRequestPayloadJson(), TatkalRequest.class);
            CreateBookingRequest bookingRequest = CreateBookingRequest.builder()
                    .trainId(req.getTrainId())
                    .journeyDate(req.getJourneyDate())
                    .sourceStationCode(req.getSourceStationCode())
                    .destinationStationCode(req.getDestinationStationCode())
                    .coachType(req.getCoachType())
                    .quotaType(QuotaType.TATKAL.name())
                    .passengers(req.getPassengers())
                    .idempotencyKey(req.getIdempotencyKey())
                    .build();

            var response = bookingService.createBooking(entry.getUser(), bookingRequest);
            entry.setStatus(TatkalQueueStatus.CONFIRMED);
            entry.setResultingBookingId(response.getPnr());
        } catch (Exception ex) {
            log.error("Tatkal processing failed for entry {}: {}", entryId, ex.getMessage());
            entry.setStatus(TatkalQueueStatus.FAILED);
            entry.setFailureReason(ex.getMessage());
        }
        tatkalQueueRepository.save(entry);
    }

    public List<TatkalQueueEntry> nextBatch() {
        return tatkalQueueRepository.findTop50ByStatusOrderByCreatedAtAsc(TatkalQueueStatus.QUEUED);
    }

    private TatkalQueueResponse toResponse(TatkalQueueEntry entry) {
        String message = switch (entry.getStatus()) {
            case QUEUED -> "Your request is queued and will be processed shortly.";
            case PROCESSING -> "Your request is being processed.";
            case CONFIRMED -> "Booking confirmed.";
            case FAILED -> "Booking failed: " + entry.getFailureReason();
            case CANCELLED -> "Request cancelled.";
        };
        return TatkalQueueResponse.builder()
                .queueEntryId(entry.getId())
                .status(entry.getStatus().name())
                .message(message)
                .pnr(entry.getResultingBookingId())
                .build();
    }
}
