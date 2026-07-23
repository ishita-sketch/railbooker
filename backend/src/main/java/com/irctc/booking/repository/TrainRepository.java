package com.irctc.booking.repository;

import com.irctc.booking.entity.Train;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface TrainRepository extends JpaRepository<Train, UUID> {

    Optional<Train> findByTrainNumber(String trainNumber);

    /**
     * Finds trains that have a route passing through both source and destination stations,
     * with the source appearing before the destination in the sequence.
     */
    @Query("""
            SELECT DISTINCT t FROM Train t
            JOIN TrainRoute r1 ON r1.train = t
            JOIN TrainRoute r2 ON r2.train = t
            WHERE r1.station.code = :sourceCode
              AND r2.station.code = :destCode
              AND r1.sequenceOrder < r2.sequenceOrder
              AND t.active = true
            """)
    Page<Train> searchByRoute(@Param("sourceCode") String sourceCode,
                               @Param("destCode") String destCode,
                               Pageable pageable);
}
