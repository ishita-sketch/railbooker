package com.irctc.booking.controller;

import com.irctc.booking.dto.request.CreateBookingRequest;
import com.irctc.booking.dto.response.BookingResponse;
import com.irctc.booking.security.UserPrincipal;
import com.irctc.booking.service.BookingService;
import com.irctc.booking.service.CancellationService;
import com.irctc.booking.repository.UserRepository;
import com.irctc.booking.entity.User;
import com.irctc.booking.exception.ResourceNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final CancellationService cancellationService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<BookingResponse> create(@AuthenticationPrincipal UserPrincipal principal,
                                                    @Valid @RequestBody CreateBookingRequest request) {
        User user = currentUser(principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createBooking(user, request));
    }

    @GetMapping("/pnr/{pnr}")
    public BookingResponse getByPnr(@PathVariable String pnr) {
        return bookingService.getByPnr(pnr);
    }

    @GetMapping("/my")
    public Page<BookingResponse> myBookings(@AuthenticationPrincipal UserPrincipal principal,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "10") int size) {
        return bookingService.getMyBookings(principal.getId(), page, Math.min(size, 50));
    }

    @PostMapping("/{bookingId}/cancel")
    public BookingResponse cancel(@AuthenticationPrincipal UserPrincipal principal,
                                   @PathVariable java.util.UUID bookingId,
                                   @RequestParam(required = false) String reason) {
        return cancellationService.cancelBooking(principal.getId(), bookingId, reason);
    }

    private User currentUser(UserPrincipal principal) {
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
