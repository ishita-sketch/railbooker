package com.irctc.booking.scheduler;

import com.irctc.booking.entity.ScheduleStatus;
import com.irctc.booking.entity.Train;
import com.irctc.booking.repository.TrainRepository;
import com.irctc.booking.service.TrainTrackingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Demo/dev-only simulator that nudges "RUNNING" trains' delay and GPS position so the live
 * tracking UI has something to show without a real GPS feed integration. In production this
 * scheduler would be replaced by a consumer ingesting real telemetry (e.g. from Indian
 * Railways' NTES feed or onboard IoT devices) and calling the same TrainTrackingService.updateStatus.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class LiveStatusSimulator {

    private final TrainRepository trainRepository;
    private final TrainTrackingService trainTrackingService;

    @Scheduled(fixedDelay = 15000)
    public void tick() {
        LocalDate today = LocalDate.now();
        List<Train> trains = trainRepository.findAll();
        for (Train train : trains) {
            try {
                var current = trainTrackingService.getLiveStatus(train.getId(), today);
                if (current.getStatus().equals(ScheduleStatus.SCHEDULED.name()) && ThreadLocalRandom.current().nextInt(10) == 0) {
                    trainTrackingService.updateStatus(train.getId(), today, ScheduleStatus.RUNNING, null, 0, null, null);
                } else if (current.getStatus().equals(ScheduleStatus.RUNNING.name())) {
                    int delayDelta = ThreadLocalRandom.current().nextInt(-2, 5);
                    int newDelay = Math.max(0, current.getDelayMinutes() + delayDelta);
                    double newLat = current.getLat() + ThreadLocalRandom.current().nextDouble(-0.05, 0.05);
                    double newLng = current.getLng() + ThreadLocalRandom.current().nextDouble(-0.05, 0.05);
                    trainTrackingService.updateStatus(train.getId(), today, ScheduleStatus.RUNNING, null, newDelay, newLat, newLng);
                }
            } catch (Exception ex) {
                log.debug("Simulator skipped train {}: {}", train.getTrainNumber(), ex.getMessage());
            }
        }
    }
}
