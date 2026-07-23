package com.irctc.booking.service;

import com.irctc.booking.dto.request.LoginRequest;
import com.irctc.booking.dto.request.SignupRequest;
import com.irctc.booking.dto.response.AuthResponse;
import com.irctc.booking.entity.Role;
import com.irctc.booking.entity.User;
import com.irctc.booking.exception.ConflictException;
import com.irctc.booking.repository.UserRepository;
import com.irctc.booking.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtUtil jwtUtil;
    @Mock private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = User.builder()
                .email("jane@example.com")
                .passwordHash("hashed")
                .fullName("Jane Doe")
                .phone("9876543210")
                .role(Role.USER)
                .enabled(true)
                .build();
        // Simulate a persisted entity id via reflection-free approach: BaseEntity id is set on save.
    }

    @Test
    void signupRejectsDuplicateEmail() {
        SignupRequest request = SignupRequest.builder()
                .email("jane@example.com").password("Passw0rd1").fullName("Jane Doe").phone("9876543210").build();
        when(userRepository.existsByEmail("jane@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.signup(request)).isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void signupRejectsDuplicatePhone() {
        SignupRequest request = SignupRequest.builder()
                .email("new@example.com").password("Passw0rd1").fullName("New User").phone("9876543210").build();
        when(userRepository.existsByEmail("new@example.com")).thenReturn(false);
        when(userRepository.existsByPhone("9876543210")).thenReturn(true);

        assertThatThrownBy(() -> authService.signup(request)).isInstanceOf(ConflictException.class);
    }

    @Test
    void signupCreatesUserAndReturnsTokens() {
        SignupRequest request = SignupRequest.builder()
                .email("new@example.com").password("Passw0rd1").fullName("New User").phone("9876543211").build();
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(userRepository.existsByPhone(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Passw0rd1")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtUtil.generateAccessToken(any(), anyString(), anyString())).thenReturn("access-token");
        when(jwtUtil.generateRefreshToken(any(), anyString())).thenReturn("refresh-token");

        AuthResponse response = authService.signup(request);

        assertThat(response.getAccessToken()).isEqualTo("access-token");
        assertThat(response.getRefreshToken()).isEqualTo("refresh-token");
        assertThat(response.getUser().getEmail()).isEqualTo("new@example.com");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void loginThrowsOnBadCredentials() {
        LoginRequest request = new LoginRequest();
        request.setEmail("jane@example.com");
        request.setPassword("wrong-password");

        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad creds"));

        assertThatThrownBy(() -> authService.login(request)).isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void loginSucceedsAndReturnsTokens() {
        LoginRequest request = new LoginRequest();
        request.setEmail("jane@example.com");
        request.setPassword("correct-password");

        when(authenticationManager.authenticate(any())).thenReturn(null);
        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(existingUser));
        when(jwtUtil.generateAccessToken(any(), anyString(), anyString())).thenReturn("access-token");
        when(jwtUtil.generateRefreshToken(any(), anyString())).thenReturn("refresh-token");

        AuthResponse response = authService.login(request);

        assertThat(response.getAccessToken()).isEqualTo("access-token");
        assertThat(response.getUser().getEmail()).isEqualTo("jane@example.com");
    }
}
