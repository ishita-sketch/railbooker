package com.irctc.booking.repository;

import com.irctc.booking.entity.Coach;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CoachRepository extends JpaRepository<Coach, UUID> {
    List<Coach> findByTrainId(UUID trainId);
    List<Coach> findByTrainIdAndCoachType(UUID trainId, String coachType);
}
