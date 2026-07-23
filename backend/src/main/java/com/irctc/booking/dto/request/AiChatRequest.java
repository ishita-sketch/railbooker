package com.irctc.booking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Incoming request from the frontend to the AI Smart Travel Assistant. sessionId is optional —
 * authenticated users get one derived from their account so their conversation follows them
 * across devices; anonymous visitors can supply a client-generated id instead.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiChatRequest {

    @NotBlank
    @Size(max = 1000)
    private String message;

    private String sessionId;
}
