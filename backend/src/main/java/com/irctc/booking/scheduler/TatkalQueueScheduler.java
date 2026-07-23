package com.irctc.booking.scheduler;

import com.irctc.booking.entity.TatkalQueueEntry;
import com.irctc.booking.service.TatkalService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Drains the Tatkal FIFO queue at a fixed cadence. Runs every 500ms so a burst of requests
 * submitted at the Tatkal opening bell is worked off quickly without overwhelming the DB
 * connection pool (bounded by the tatkalExecutor thread pool size).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TatkalQueueScheduler {

    private final TatkalService tatkalService;

    @Scheduled(fixedDelay = 500)
    public void drainQueue() {
        for (TatkalQueueEntry entry : tatkalService.nextBatch()) {
            tatkalService.processEntry(entry.getId());
        }
    }
}
