package com.irctc.booking.repository;

import com.irctc.booking.entity.Passenger;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PassengerRepository extends JpaRepository<Passenger, UUID> {
    List<Passenger> findByBookingId(UUID bookingId);
}
