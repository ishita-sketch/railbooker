package com.irctc.booking.repository;

import com.irctc.booking.entity.TrainSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface TrainScheduleRepository extends JpaRepository<TrainSchedule, UUID> {
    Optional<TrainSchedule> findByTrainIdAndJourneyDate(UUID trainId, LocalDate journeyDate);
}
