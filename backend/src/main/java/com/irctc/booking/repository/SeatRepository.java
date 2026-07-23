package com.irctc.booking.repository;

import com.irctc.booking.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SeatRepository extends JpaRepository<Seat, UUID> {
    List<Seat> findByCoachIdOrderBySeatNumberAsc(UUID coachId);

    @org.springframework.data.jpa.repository.Query("""
            SELECT s FROM Seat s
            WHERE s.coach.id = :coachId
              AND s.id NOT IN (
                  SELECT p.seat.id FROM Passenger p
                  WHERE p.seat IS NOT NULL
                    AND p.status IN (com.irctc.booking.entity.PassengerStatus.CONFIRMED, com.irctc.booking.entity.PassengerStatus.RAC)
                    AND p.booking.journeyDate = :journeyDate
                    AND p.booking.status NOT IN (com.irctc.booking.entity.BookingStatus.CANCELLED, com.irctc.booking.entity.BookingStatus.EXPIRED)
              )
            ORDER BY s.seatNumber ASC
            """)
    List<Seat> findAvailableSeats(@org.springframework.data.repository.query.Param("coachId") UUID coachId,
                                   @org.springframework.data.repository.query.Param("journeyDate") java.time.LocalDate journeyDate);
}
