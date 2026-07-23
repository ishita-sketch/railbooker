package com.irctc.booking.repository;

import com.irctc.booking.entity.Booking;
import com.irctc.booking.entity.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {
    Optional<Booking> findByPnr(String pnr);
    Optional<Booking> findByIdempotencyKey(String idempotencyKey);
    Page<Booking> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
    Page<Booking> findByStatusOrderByCreatedAtDesc(BookingStatus status, Pageable pageable);
    long countByTrainIdAndJourneyDateAndStatusIn(UUID trainId, java.time.LocalDate journeyDate, java.util.List<BookingStatus> statuses);
}
