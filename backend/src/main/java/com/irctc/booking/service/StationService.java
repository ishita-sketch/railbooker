package com.irctc.booking.service;

import com.irctc.booking.dto.response.StationResponse;
import com.irctc.booking.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StationService {

    private final StationRepository stationRepository;

    @Cacheable(value = "stationSearch", key = "#query")
    public List<StationResponse> search(String query) {
        return stationRepository.findByNameContainingIgnoreCaseOrCityContainingIgnoreCase(query, query)
                .stream()
                .map(s -> StationResponse.builder()
                        .code(s.getCode())
                        .name(s.getName())
                        .city(s.getCity())
                        .state(s.getState())
                        .build())
                .toList();
    }
}
