package com.irctc.booking.client;

import com.irctc.booking.dto.request.AiDelayPredictionRequest;
import com.irctc.booking.dto.request.AiWaitlistPredictionRequest;
import com.irctc.booking.dto.request.MlAssistantChatRequest;
import com.irctc.booking.dto.response.AiChatResponse;
import com.irctc.booking.dto.response.AiDelayPredictionResponse;
import com.irctc.booking.dto.response.AiWaitlistPredictionResponse;
import com.irctc.booking.exception.ApiException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

/**
 * Thin, typed wrapper around calls to the ml-service. Every method translates transport-level
 * failures (timeouts, connection refused, 5xx) into a single consistent ApiException so callers
 * (AiService) don't need to know about RestClientException — and so the rest of the app degrades
 * gracefully with a clear "AI feature unavailable" message instead of crashing a booking flow if
 * the ml-service container is down.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MlServiceClient {

    private static final String AI_UNAVAILABLE_MESSAGE = "This AI feature is temporarily unavailable. Please try again shortly.";

    private final RestClient mlServiceRestClient;

    public AiChatResponse chat(MlAssistantChatRequest request) {
        return post("/api/v1/assistant/chat", request, AiChatResponse.class);
    }

    public AiDelayPredictionResponse predictDelay(AiDelayPredictionRequest request) {
        return post("/api/v1/predict/delay", request, AiDelayPredictionResponse.class);
    }

    public AiWaitlistPredictionResponse predictWaitlist(AiWaitlistPredictionRequest request) {
        return post("/api/v1/predict/waitlist", request, AiWaitlistPredictionResponse.class);
    }

    private <T> T post(String path, Object body, Class<T> responseType) {
        try {
            return mlServiceRestClient.post()
                    .uri(path)
                    .body(body)
                    .retrieve()
                    .body(responseType);
        } catch (RestClientException ex) {
            log.error("ml-service call failed: {} -> {}", path, ex.getMessage());
            throw new ApiException(AI_UNAVAILABLE_MESSAGE, HttpStatus.SERVICE_UNAVAILABLE);
        }
    }

    public void clearConversation(String sessionId) {
        try {
            mlServiceRestClient.delete()
                    .uri("/api/v1/assistant/chat/{sessionId}", Map.of("sessionId", sessionId))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException ex) {
            log.warn("Failed to clear ml-service conversation memory for session {}: {}", sessionId, ex.getMessage());
            // Non-fatal — memory will simply expire via its own TTL.
        }
    }
}
