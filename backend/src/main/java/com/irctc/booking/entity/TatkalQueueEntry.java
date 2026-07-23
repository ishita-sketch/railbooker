package com.irctc.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tatkal_queue_entries", indexes = {
        @Index(name = "idx_tatkal_train_date", columnList = "train_id,journey_date,status"),
        @Index(name = "idx_tatkal_user", columnList = "user_id")
})
public class TatkalQueueEntry extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_id", nullable = false)
    private Train train;

    @Column(name = "journey_date", nullable = false)
    private LocalDate journeyDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private TatkalQueueStatus status = TatkalQueueStatus.QUEUED;

    /** JSON payload of passenger details + preferences, processed FIFO */
    @Column(columnDefinition = "TEXT", nullable = false)
    private String requestPayloadJson;

    @Column(nullable = false, unique = true, length = 100)
    private String idempotencyKey;

    private String resultingBookingId;

    @Column(length = 500)
    private String failureReason;

    @Column(nullable = false)
    @Builder.Default
    private Integer attemptCount = 0;
}
