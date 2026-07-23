package com.irctc.booking.controller;

import com.irctc.booking.dto.request.TatkalRequest;
import com.irctc.booking.dto.response.TatkalQueueResponse;
import com.irctc.booking.security.UserPrincipal;
import com.irctc.booking.service.TatkalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/tatkal")
@RequiredArgsConstructor
public class TatkalController {

    private final TatkalService tatkalService;

    @PostMapping
    public ResponseEntity<TatkalQueueResponse> submit(@AuthenticationPrincipal UserPrincipal principal,
                                                        @Valid @RequestBody TatkalRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(tatkalService.submit(principal.getId(), request));
    }

    @GetMapping("/{queueEntryId}")
    public TatkalQueueResponse status(@PathVariable UUID queueEntryId) {
        return tatkalService.getStatus(queueEntryId);
    }
}
