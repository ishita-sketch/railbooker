package com.irctc.booking.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.ClientHttpRequestFactories;
import org.springframework.boot.web.client.ClientHttpRequestFactorySettings;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * RestClient wired to the internal ml-service (Python/FastAPI). Uses plain
 * spring-web's RestClient (no reactive/WebFlux dependency needed) since this
 * app is a standard servlet-stack Spring MVC application.
 */
@Configuration
public class AiClientConfig {

    @Value("${app.ai.ml-service-base-url}")
    private String mlServiceBaseUrl;

    @Value("${app.ai.ml-service-internal-token}")
    private String mlServiceInternalToken;

    @Value("${app.ai.request-timeout-ms}")
    private long requestTimeoutMs;

    @Bean
    public RestClient mlServiceRestClient() {
        ClientHttpRequestFactorySettings settings = ClientHttpRequestFactorySettings.DEFAULTS
                .withConnectTimeout(Duration.ofMillis(requestTimeoutMs))
                .withReadTimeout(Duration.ofMillis(requestTimeoutMs));
        ClientHttpRequestFactory requestFactory = ClientHttpRequestFactories.get(settings);

        return RestClient.builder()
                .baseUrl(mlServiceBaseUrl)
                .requestFactory(requestFactory)
                .defaultHeader("X-Internal-Token", mlServiceInternalToken)
                .build();
    }
}
