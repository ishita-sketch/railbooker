package com.irctc.booking.controller;

import com.irctc.booking.dto.request.AiChatRequest;
import com.irctc.booking.dto.response.AiChatResponse;
import com.irctc.booking.dto.response.AiDelayPredictionResponse;
import com.irctc.booking.dto.response.AiWaitlistPredictionResponse;
import com.irctc.booking.exception.ApiException;
import com.irctc.booking.security.UserPrincipal;
import com.irctc.booking.service.AiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Every AI feature's HTTP boundary. Thin by design — all real logic (data gathering, calling
 * ml-service) lives in AiService; this class only handles request/response wiring and resolving
 * "who is calling" for session/ownership checks.
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/assistant/chat")
    public AiChatResponse chat(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody AiChatRequest request) {
        String sessionId = resolveSessionId(principal, request.getSessionId());
        return aiService.chat(sessionId, request.getMessage());
    }

    @DeleteMapping("/assistant/chat")
    public void clearChat(@AuthenticationPrincipal UserPrincipal principal, @RequestParam(required = false) String sessionId) {
        aiService.clearChatHistory(resolveSessionId(principal, sessionId));
    }

    @GetMapping("/predict/delay")
    public AiDelayPredictionResponse predictDelay(@RequestParam UUID trainId,
                                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return aiService.predictDelayForTrain(trainId, date);
    }

    @GetMapping("/predict/waitlist/{bookingId}")
    public AiWaitlistPredictionResponse predictWaitlist(@AuthenticationPrincipal UserPrincipal principal,
                                                          @PathVariable UUID bookingId) {
        return aiService.predictWaitlistForBooking(bookingId, principal.getId());
    }

    private String resolveSessionId(UserPrincipal principal, String clientSuppliedSessionId) {
        if (principal != null) {
            // Authenticated users always get a stable, server-derived session id — never trust a
            // client-supplied id here, or one user could read another's conversation memory.
            return "user:" + principal.getId();
        }
        if (clientSuppliedSessionId == null || clientSuppliedSessionId.isBlank()) {
            throw new ApiException("sessionId is required for anonymous assistant chat", HttpStatus.BAD_REQUEST);
        }
        return "anon:" + clientSuppliedSessionId;
    }
}
