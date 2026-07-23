package com.irctc.booking.service;

import com.irctc.booking.dto.request.CreateTrainRequest;
import com.irctc.booking.dto.response.AdminDashboardResponse;
import com.irctc.booking.dto.response.BookingResponse;
import com.irctc.booking.entity.*;
import com.irctc.booking.exception.BadRequestException;
import com.irctc.booking.exception.ConflictException;
import com.irctc.booking.exception.ResourceNotFoundException;
import com.irctc.booking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final TatkalQueueRepository tatkalQueueRepository;
    private final BookingService bookingService;

    @Transactional
    public Train createTrain(CreateTrainRequest request) {
        if (trainRepository.findByTrainNumber(request.getTrainNumber()).isPresent()) {
            throw new ConflictException("A train with this number already exists");
        }
        Station source = stationRepository.findByCode(request.getSourceStationCode().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown source station"));
        Station destination = stationRepository.findByCode(request.getDestinationStationCode().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Unknown destination station"));

        Train train = Train.builder()
                .trainNumber(request.getTrainNumber())
                .name(request.getName())
                .sourceStation(source)
                .destinationStation(destination)
                .trainType(request.getTrainType())
                .totalDistanceKm(request.getTotalDistanceKm())
                .baseFarePerKm(request.getBaseFarePerKm())
                .runsOnDays(request.getRunsOnDays())
                .active(true)
                .build();

        return trainRepository.save(train);
    }

    @Transactional
    public void setTrainActive(UUID trainId, boolean active) {
        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found"));
        train.setActive(active);
        trainRepository.save(train);
    }

    @Transactional(readOnly = true)
    public Page<Train> listTrains(int page, int size) {
        return trainRepository.findAll(PageRequest.of(page, size));
    }

    @Transactional(readOnly = true)
    public Page<BookingResponse> listAllBookings(int page, int size) {
        return bookingRepository.findAll(PageRequest.of(page, size)).map(bookingService::toResponse);
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        Instant startOfDay = LocalDate.now().atStartOfDay().toInstant(ZoneOffset.UTC);

        long totalUsers = userRepository.count();
        long totalTrains = trainRepository.count();

        List<Booking> todayBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getCreatedAt().isAfter(startOfDay))
                .toList();

        long confirmed = todayBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.PARTIALLY_CONFIRMED)
                .count();
        long cancelled = todayBookings.stream().filter(b -> b.getStatus() == BookingStatus.CANCELLED).count();

        BigDecimal revenue = paymentRepository.findAll().stream()
                .filter(p -> p.getStatus() == PaymentStatus.CAPTURED && p.getCreatedAt().isAfter(startOfDay))
                .map(com.irctc.booking.entity.Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long activeTatkalQueue = tatkalQueueRepository.findTop50ByStatusOrderByCreatedAtAsc(TatkalQueueStatus.QUEUED).size();

        return AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .totalTrains(totalTrains)
                .totalBookingsToday(todayBookings.size())
                .confirmedBookingsToday(confirmed)
                .cancelledBookingsToday(cancelled)
                .revenueToday(revenue)
                .activeTatkalQueueSize(activeTatkalQueue)
                .build();
    }
}
