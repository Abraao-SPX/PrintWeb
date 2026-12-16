package me.printweb.service;

import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.RegisterRequest;
import me.printweb.model.User;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import me.printweb.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PdfHistoryRepository pdfHistoryRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private AuthService authService;

    private User mockUser;

    @BeforeEach
    void setUp() {
        mockUser = new User("Test User", "test@example.com", "encodedPassword");
    }

    @Test
    void testRegisterSuccess() {
        RegisterRequest request = new RegisterRequest("Test User", "test@example.com", "password123");
        
        when(userRepository.findByEmailIncludingDeleted(anyString())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);
        when(jwtUtils.generateToken(anyString(), any())).thenReturn("mockedAccessToken");
        when(jwtUtils.generateRefreshToken(anyString(), any())).thenReturn("mockedRefreshToken");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("Usuário registrado com sucesso!", response.message());
        assertEquals("mockedAccessToken", response.accessToken());
        
        verify(userRepository).save(any(User.class));
    }

    @Test
    void testRegisterEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest("Test User", "test@example.com", "password123");
        
        when(userRepository.findByEmailIncludingDeleted(anyString())).thenReturn(Optional.of(mockUser));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> authService.register(request));
        assertTrue(exception.getMessage().contains("UNIQUE_CONSTRAINT_ERROR"));
        
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testLoginSuccess() {
        AuthRequest request = new AuthRequest("test@example.com", "password123");
        
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtUtils.generateToken(anyString(), any())).thenReturn("mockedAccessToken");
        when(jwtUtils.generateRefreshToken(anyString(), any())).thenReturn("mockedRefreshToken");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("Login realizado com sucesso!", response.message());
        assertEquals("mockedAccessToken", response.accessToken());
    }

    @Test
    void testLoginInvalidCredentials() {
        AuthRequest request = new AuthRequest("test@example.com", "wrongPassword");
        
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> authService.login(request));
        assertTrue(exception.getMessage().contains("AUTH_ERROR"));
    }
}
