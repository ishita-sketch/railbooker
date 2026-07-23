package com.irctc.booking.repository;

import com.irctc.booking.entity.TrainRoute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TrainRouteRepository extends JpaRepository<TrainRoute, UUID> {
    List<TrainRoute> findByTrainIdOrderBySequenceOrderAsc(UUID trainId);
}
