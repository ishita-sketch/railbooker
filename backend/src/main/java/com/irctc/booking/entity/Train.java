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

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "trains", indexes = {
        @Index(name = "idx_trains_number", columnList = "train_number", unique = true),
        @Index(name = "idx_trains_source_dest", columnList = "source_station_id,destination_station_id")
})
public class Train extends BaseEntity {

    @Column(name = "train_number", nullable = false, unique = true, length = 10)
    private String trainNumber;

    @Column(nullable = false, length = 150)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_station_id", nullable = false)
    private Station sourceStation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_station_id", nullable = false)
    private Station destinationStation;

    @Column(length = 40)
    private String trainType;

    @Column(nullable = false)
    private Integer totalDistanceKm;

    @Column(nullable = false)
    private BigDecimal baseFarePerKm;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    /** Comma separated days train runs: MON,TUE,WED... */
    @Column(nullable = false, length = 60)
    private String runsOnDays;
}
