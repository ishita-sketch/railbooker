package com.irctc.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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

import java.time.LocalTime;

@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "train_routes", indexes = {
        @Index(name = "idx_route_train", columnList = "train_id"),
        @Index(name = "idx_route_station", columnList = "station_id")
})
public class TrainRoute extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_id", nullable = false)
    private Train train;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "station_id", nullable = false)
    private Station station;

    @Column(nullable = false)
    private Integer sequenceOrder;

    private LocalTime arrivalTime;

    private LocalTime departureTime;

    @Column(nullable = false)
    private Integer distanceFromSourceKm;

    /** Number of days elapsed since journey start when train reaches this station */
    @Column(nullable = false)
    @Builder.Default
    private Integer dayOffset = 0;
}
