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
@Table(name = "coaches", indexes = {
        @Index(name = "idx_coach_train", columnList = "train_id")
})
public class Coach extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_id", nullable = false)
    private Train train;

    @Column(nullable = false, length = 10)
    private String coachNumber;

    /** SLEEPER, THIRD_AC, SECOND_AC, FIRST_AC, CHAIR_CAR */
    @Column(nullable = false, length = 20)
    private String coachType;

    @Column(nullable = false)
    private Integer totalSeats;

    @Column(nullable = false)
    private BigDecimal fareMultiplier;
}
