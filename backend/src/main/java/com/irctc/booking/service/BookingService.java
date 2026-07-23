package com.irctc.booking.service;

import com.irctc.booking.dto.request.CreateBookingRequest;
import com.irctc.booking.dto.request.PassengerRequest;
import com.irctc.booking.dto.response.BookingResponse;
import com.irctc.booking.dto.response.PassengerResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.BadRequestException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.exception.SeatUnavailableException;
import com.irctc.booking.repository.*;
import com.irctc.booking.util.FareCalculator;
import com.irctc.booking.util.PnrGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingService {

    private static final int RAC_CAPACITY = 6;
    private static final int MAX_WAITLIST = 30;

    private final BookingRepository bookingRepository;
    private final PassengerRepository passengerRepository;
    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;
    private final CoachRepository coachRepository;
    private final SeatRepository seatRepository;
    private final TrainRouteRepository trainRouteRepository;
    private final SeatLockService seatLockService;
    private final FareCalculator fareCalculator;
    private final PnrGenerator pnrGenerator;
    private final RedisTemplate<String, Object> redisTemplate;

    @Transactional
    public BookingResponse createBooking(User user, CreateBookingRequest request) {
        return bookingRepository.findByIdempotencyKey(request.getIdempotencyKey())
                .map(this::toResponse)
                .orElseGet(() -> doCreateBooking(user, request));
    }

    private BookingResponse doCreateBooking(User user, CreateBookingRequest request) {
        Train train = trainRepository.findById(request.getTrainId())
                .orElseThrow(() -> new ResourceNotFoundException("Train not found"));

        Station source = stationRepository.findByCode(request.getSourceStationCode().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown source station"));
        Station destination = stationRepository.findByCode(request.getDestinationStationCode().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown destination station"));

        List<TrainRoute> routes = trainRouteRepository.findByTrainIdOrderBySequenceOrderAsc(train.getId());
        TrainRoute sourceRoute = routes.stream().filter(r -> r.getStation().getId().equals(source.getId())).findFirst()
                .orElseThrow(() -> new BadRequestException("Train does not stop at source station"));
        TrainRoute destRoute = routes.stream().filter(r -> r.getStation().getId().equals(destination.getId())).findFirst()
                .orElseThrow(() -> new BadRequestException("Train does not stop at destination station"));

        if (sourceRoute.getSequenceOrder() >= destRoute.getSequenceOrder()) {
            throw new BadRequestException("Destination must come after source on this train's route");
        }
        int distanceKm = destRoute.getDistanceFromSourceKm() - sourceRoute.getDistanceFromSourceKm();

        QuotaType quota = parseQuota(request.getQuotaType());

        List<Coach> coaches = coachRepository.findByTrainIdAndCoachType(train.getId(), request.getCoachType().toUpperCase());
        if (coaches.isEmpty()) {
            throw new ResourceNotFoundException("Requested coach type not available on this train");
        }
        Coach representativeCoach = coaches.get(0);
        BigDecimal farePerPassenger = fareCalculator.calculateFarePerPassenger(train, representativeCoach, distanceKm, quota);

        String holderToken = UUID.randomUUID().toString();
        List<Seat> candidateSeats = new ArrayList<>();
        for (Coach coach : coaches) {
            candidateSeats.addAll(seatRepository.findAvailableSeats(coach.getId(), request.getJourneyDate()));
        }

        int neededSeats = request.getPassengers().size();
        List<Seat> seatsToAssign = candidateSeats.stream().limit(neededSeats).toList();

        List<UUID> seatIds = seatsToAssign.stream().map(Seat::getId).toList();
        boolean locked = seatLockService.tryLockSeats(seatIds, holderToken);
        if (!locked) {
            throw new SeatUnavailableException("Seats were just taken by another passenger. Please retry seat selection.");
        }

        try {
            // Re-verify availability inside the transaction to close the race window.
            List<Seat> confirmedAvailable = new ArrayList<>();
            for (Seat seat : seatsToAssign) {
                boolean stillAvailable = seatRepository.findAvailableSeats(seat.getCoach().getId(), request.getJourneyDate())
                        .stream().anyMatch(s -> s.getId().equals(seat.getId()));
                if (stillAvailable) {
                    confirmedAvailable.add(seat);
                }
            }

            Booking booking = Booking.builder()
                    .pnr(generateUniquePnr())
                    .user(user)
                    .train(train)
                    .journeyDate(request.getJourneyDate())
                    .sourceStation(source)
                    .destinationStation(destination)
                    .status(BookingStatus.PENDING_PAYMENT)
                    .quotaType(quota)
                    .idempotencyKey(request.getIdempotencyKey())
                    .totalFare(BigDecimal.ZERO)
                    .build();

            List<Passenger> passengers = new ArrayList<>();
            BigDecimal totalFare = BigDecimal.ZERO;
            int seatCursor = 0;
            String waitlistCounterKey = "waitlist-counter:" + train.getId() + ":" + request.getJourneyDate() + ":" + request.getCoachType();

            for (PassengerRequest pr : request.getPassengers()) {
                Passenger.PassengerBuilder pb = Passenger.builder()
                        .booking(booking)
                        .name(pr.getName())
                        .age(pr.getAge())
                        .gender(pr.getGender());

                if (seatCursor < confirmedAvailable.size()) {
                    Seat seat = confirmedAvailable.get(seatCursor++);
                    pb.seat(seat).status(PassengerStatus.CONFIRMED);
                    totalFare = totalFare.add(farePerPassenger);
                } else {
                    long racRank = redisTemplate.opsForValue().increment(waitlistCounterKey + ":rac", 1);
                    if (racRank <= RAC_CAPACITY) {
                        pb.status(PassengerStatus.RAC).queuePosition((int) racRank);
                        totalFare = totalFare.add(farePerPassenger.multiply(new BigDecimal("0.5")));
                    } else {
                        long wlRank = redisTemplate.opsForValue().increment(waitlistCounterKey + ":wl", 1);
                        if (wlRank > MAX_WAITLIST) {
                            seatLockService.releaseSeats(seatIds, holderToken);
                            throw new SeatUnavailableException("Waitlist is full for this train/date/class. Try another train or date.");
                        }
                        pb.status(PassengerStatus.WAITLIST).queuePosition((int) wlRank);
                    }
                }
                passengers.add(pb.build());
            }

            booking.setTotalFare(totalFare);
            booking.setPassengers(passengers);

            boolean anyConfirmedOrRac = passengers.stream()
                    .anyMatch(p -> p.getStatus() == PassengerStatus.CONFIRMED || p.getStatus() == PassengerStatus.RAC);
            boolean allWaitlisted = passengers.stream().allMatch(p -> p.getStatus() == PassengerStatus.WAITLIST);
            booking.setStatus(allWaitlisted ? BookingStatus.WAITLISTED : BookingStatus.PENDING_PAYMENT);

            booking = bookingRepository.save(booking);
            log.info("Booking created: pnr={}, user={}, status={}", booking.getPnr(), user.getEmail(), booking.getStatus());

            return toResponse(booking);
        } finally {
            seatLockService.releaseSeats(seatIds, holderToken);
        }
    }

    private String generateUniquePnr() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String pnr = pnrGenerator.generate();
            if (bookingRepository.findByPnr(pnr).isEmpty()) {
                return pnr;
            }
        }
        throw new IllegalStateException("Failed to generate a unique PNR after multiple attempts");
    }

    private QuotaType parseQuota(String quota) {
        try {
            return QuotaType.valueOf(quota.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Invalid quota type: " + quota);
        }
    }

    @Transactional(readOnly = true)
    public BookingResponse getByPnr(String pnr) {
        Booking booking = bookingRepository.findByPnr(pnr)
                .orElseThrow(() -> new ResourceNotFoundException("No booking found with PNR: " + pnr));
        return toResponse(booking);
    }

    @Transactional(readOnly = true)
    public Page<BookingResponse> getMyBookings(UUID userId, int page, int size) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional
    public void markConfirmed(UUID bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (booking.getStatus() == BookingStatus.PENDING_PAYMENT) {
            boolean hasWaitlisted = booking.getPassengers().stream().anyMatch(p -> p.getStatus() == PassengerStatus.WAITLIST);
            boolean hasRac = booking.getPassengers().stream().anyMatch(p -> p.getStatus() == PassengerStatus.RAC);
            booking.setStatus(hasWaitlisted ? BookingStatus.PARTIALLY_CONFIRMED : hasRac ? BookingStatus.PARTIALLY_CONFIRMED : BookingStatus.CONFIRMED);
            bookingRepository.save(booking);
        }
    }

    /** Scheduled cleanup: expires stale PENDING_PAYMENT bookings so their seats free up. */
    @Transactional
    public int expireStaleBookings(Duration olderThan) {
        Instant cutoff = Instant.now().minus(olderThan);
        List<Booking> stale = bookingRepository.findByStatusOrderByCreatedAtDesc(BookingStatus.PENDING_PAYMENT, PageRequest.of(0, 500))
                .stream().filter(b -> b.getCreatedAt().isBefore(cutoff)).toList();
        for (Booking booking : stale) {
            booking.setStatus(BookingStatus.EXPIRED);
            booking.getPassengers().forEach(p -> p.setStatus(PassengerStatus.CANCELLED));
        }
        bookingRepository.saveAll(stale);
        if (!stale.isEmpty()) {
            log.info("Expired {} stale pending-payment bookings", stale.size());
        }
        return stale.size();
    }

    public BookingResponse toResponse(Booking booking) {
        List<PassengerResponse> passengerResponses = booking.getPassengers().stream()
                .map(p -> PassengerResponse.builder()
                        .name(p.getName())
                        .age(p.getAge())
                        .gender(p.getGender())
                        .status(p.getStatus().name())
                        .coachNumber(p.getSeat() != null ? p.getSeat().getCoach().getCoachNumber() : null)
                        .seatNumber(p.getSeat() != null ? p.getSeat().getSeatNumber() : null)
                        .berthType(p.getSeat() != null ? p.getSeat().getBerthType() : null)
                        .queuePosition(p.getQueuePosition())
                        .build())
                .toList();

        return BookingResponse.builder()
                .bookingId(booking.getId())
                .pnr(booking.getPnr())
                .status(booking.getStatus().name())
                .quotaType(booking.getQuotaType().name())
                .trainNumber(booking.getTrain().getTrainNumber())
                .trainName(booking.getTrain().getName())
                .sourceStation(booking.getSourceStation().getCode())
                .destinationStation(booking.getDestinationStation().getCode())
                .journeyDate(booking.getJourneyDate())
                .totalFare(booking.getTotalFare())
                .passengers(passengerResponses)
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
