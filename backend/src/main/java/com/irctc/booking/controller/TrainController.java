package com.irctc.booking.controller;

import com.irctc.booking.dto.response.PageResponse;
import com.irctc.booking.dto.response.SeatMapResponse;
import com.irctc.booking.dto.response.TrainSearchResponse;
import com.irctc.booking.service.SeatMapService;
import com.irctc.booking.service.TrainSearchService;
import com.irctc.booking.service.TrainTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/trains")
@RequiredArgsConstructor
public class TrainController {

    private final TrainSearchService trainSearchService;
    private final SeatMapService seatMapService;
    private final TrainTrackingService trainTrackingService;

    @GetMapping("/search")
    public PageResponse<TrainSearchResponse> search(@RequestParam String source,
                                             @RequestParam String destination,
                                             @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "10") int size) {
        return trainSearchService.search(source, destination, date, page, Math.min(size, 50));
    }

    @GetMapping("/{trainId}/seat-map")
    public List<SeatMapResponse> seatMap(@PathVariable UUID trainId,
                                          @RequestParam String coachType,
                                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return seatMapService.getSeatMap(trainId, coachType, date);
    }

    @GetMapping("/{trainId}/status")
    public Object liveStatus(@PathVariable UUID trainId,
                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return trainTrackingService.getLiveStatus(trainId, date);
    }
}
