package com.irctc.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Plain, Jackson-friendly stand-in for Spring Data's Page/PageImpl.
 *
 * Page/PageImpl can be serialized to JSON fine (Spring Boot registers a mixin for that),
 * but it cannot be deserialized back by Jackson because PageImpl has no default or
 * delegate constructor. That makes it unsafe to return directly from a @Cacheable method
 * that gets serialized into Redis and later deserialized on a cache hit. This DTO has a
 * no-arg constructor and mirrors the same field names the frontend already expects
 * (content, totalElements, totalPages, number, size), so the HTTP response shape is
 * unchanged while caching now round-trips correctly.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageResponse<T> {
    private List<T> content;
    private long totalElements;
    private int totalPages;
    private int number;
    private int size;

    public static <T> PageResponse<T> from(Page<T> page) {
        return PageResponse.<T>builder()
                .content(page.getContent())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .number(page.getNumber())
                .size(page.getSize())
                .build();
    }
}
