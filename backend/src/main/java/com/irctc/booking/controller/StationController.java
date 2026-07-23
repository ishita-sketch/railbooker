package com.irctc.booking.controller;

import com.irctc.booking.dto.response.StationResponse;
import com.irctc.booking.service.StationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class StationController {

    private final StationService stationService;

    @GetMapping("/search")
    public List<StationResponse> search(@RequestParam String query) {
        return stationService.search(query);
    }
}
