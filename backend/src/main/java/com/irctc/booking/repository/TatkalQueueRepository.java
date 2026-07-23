package com.irctc.booking.repository;

import com.irctc.booking.entity.TatkalQueueEntry;
import com.irctc.booking.entity.TatkalQueueStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TatkalQueueRepository extends JpaRepository<TatkalQueueEntry, UUID> {
    Optional<TatkalQueueEntry> findByIdempotencyKey(String idempotencyKey);
    List<TatkalQueueEntry> findTop50ByStatusOrderByCreatedAtAsc(TatkalQueueStatus status);
}
