package com.irctc.booking.controller;

import com.irctc.booking.dto.request.CreateTrainRequest;
import com.irctc.booking.dto.response.AdminDashboardResponse;
import com.irctc.booking.dto.response.BookingResponse;
import com.irctc.booking.dto.response.TrainLiveStatusResponse;
import com.irctc.booking.entity.ScheduleStatus;
import com.irctc.booking.entity.Train;
import com.irctc.booking.service.AdminService;
import com.irctc.booking.service.TrainTrackingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final TrainTrackingService trainTrackingService;

    @GetMapping("/dashboard")
    public AdminDashboardResponse dashboard() {
        return adminService.getDashboard();
    }

    @PostMapping("/trains")
    public ResponseEntity<Train> createTrain(@Valid @RequestBody CreateTrainRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createTrain(request));
    }

    @GetMapping("/trains")
    public Page<Train> listTrains(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return adminService.listTrains(page, size);
    }

    @PatchMapping("/trains/{trainId}/active")
    public ResponseEntity<Void> setActive(@PathVariable UUID trainId, @RequestParam boolean active) {
        adminService.setTrainActive(trainId, active);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/trains/{trainId}/status")
    public TrainLiveStatusResponse updateStatus(@PathVariable UUID trainId,
                                                 @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate journeyDate,
                                                 @RequestParam ScheduleStatus status,
                                                 @RequestParam(required = false) String stationCode,
                                                 @RequestParam(required = false) Integer delayMinutes) {
        return trainTrackingService.updateStatus(trainId, journeyDate, status, stationCode, delayMinutes, null, null);
    }

    @GetMapping("/bookings")
    public Page<BookingResponse> listBookings(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return adminService.listAllBookings(page, size);
    }
}
