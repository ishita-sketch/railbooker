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

/**
 * Represents a specific run of a train on a specific date, carrying live status.
 */
@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "train_schedules", indexes = {
        @Index(name = "idx_schedule_train_date", columnList = "train_id,journey_date", unique = true)
})
public class TrainSchedule extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_id", nullable = false)
    private Train train;

    @Column(name = "journey_date", nullable = false)
    private LocalDate journeyDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private ScheduleStatus status = ScheduleStatus.SCHEDULED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "last_station_id")
    private Station lastKnownStation;

    @Column(nullable = false)
    @Builder.Default
    private Integer delayMinutes = 0;

    @Column(nullable = false)
    @Builder.Default
    private Double lastKnownLat = 0.0;

    @Column(nullable = false)
    @Builder.Default
    private Double lastKnownLng = 0.0;
}
