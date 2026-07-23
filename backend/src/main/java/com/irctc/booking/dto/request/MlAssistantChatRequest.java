package com.irctc.booking.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The outbound request body sent to ml-service's /assistant/chat (snake_case on the wire,
 * matching ml-service's Pydantic ChatRequest). Deliberately a separate class from AiChatRequest
 * (which is the inbound, camelCase body the *frontend* sends us) — reusing one DTO for both
 * directions is what caused the 422 bug: the frontend's "sessionId" was going out to ml-service
 * as "sessionId" instead of the "session_id" it requires.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class MlAssistantChatRequest {
    private String sessionId;
    private String message;
    private String today;
}
