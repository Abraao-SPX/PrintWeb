package me.printweb.controller;

import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.ForgotPasswordRequest;
import me.printweb.service.AuthService;
import me.printweb.service.RateLimitingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthControllerUnitTest {

    @Mock
    private AuthService authService;

    private RateLimitingService rateLimitingService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        rateLimitingService = new RateLimitingService();
        authController = new AuthController(authService, rateLimitingService);
    }

    @Test
    void testLoginRateLimitByIp() {
        AuthRequest request = new AuthRequest("user@example.com", "secret123");
        when(authService.login(any(AuthRequest.class))).thenReturn(new AuthResponse("token", "refreshToken", "user@example.com", "ROLE_USER"));

        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("192.168.1.100");

        // 5 tentativas permitidas por IP
        for (int i = 0; i < 5; i++) {
            ResponseEntity<?> response = authController.login(request, httpRequest);
            assertEquals(HttpStatus.OK, response.getStatusCode());
        }

        // 6ª tentativa bloqueada por limite de IP
        ResponseEntity<?> blockedResponse = authController.login(request, httpRequest);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedResponse.getStatusCode());
        assertTrue(blockedResponse.getBody().toString().contains("IP"));
    }

    @Test
    void testLoginRateLimitByEmailAcrossDifferentIps() {
        AuthRequest request = new AuthRequest("targeted@example.com", "wrongPass");
        when(authService.login(any(AuthRequest.class))).thenReturn(new AuthResponse("token", "refreshToken", "targeted@example.com", "ROLE_USER"));

        // Simula ataque distribuído: 5 IPs diferentes atacando a mesma conta
        for (int i = 1; i <= 5; i++) {
            MockHttpServletRequest httpRequest = new MockHttpServletRequest();
            httpRequest.setRemoteAddr("10.0.0." + i);
            ResponseEntity<?> response = authController.login(request, httpRequest);
            assertEquals(HttpStatus.OK, response.getStatusCode());
        }

        // 6ª tentativa vindo de um NOVO IP (10.0.0.6), mas para o MESMO e-mail -> deve bloquear!
        MockHttpServletRequest newIpRequest = new MockHttpServletRequest();
        newIpRequest.setRemoteAddr("10.0.0.6");
        ResponseEntity<?> blockedResponse = authController.login(request, newIpRequest);

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedResponse.getStatusCode());
        assertTrue(blockedResponse.getBody().toString().contains("e-mail"));
    }

    @Test
    void testForgotPasswordRateLimitByIpAndEmail() {
        when(authService.requestPasswordReset(anyString())).thenReturn(Map.of("message", "E-mail enviado"));

        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("200.50.10.5");

        // Limite por e-mail: 3 requisições
        ForgotPasswordRequest request1 = new ForgotPasswordRequest("victim@example.com");
        for (int i = 0; i < 3; i++) {
            ResponseEntity<?> response = authController.forgotPassword(request1, httpRequest);
            assertEquals(HttpStatus.OK, response.getStatusCode());
        }

        // 4ª requisição para o mesmo e-mail -> bloqueado por e-mail
        ResponseEntity<?> blockedEmail = authController.forgotPassword(request1, httpRequest);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedEmail.getStatusCode());

        // Testar limite por IP (10 requisições): o IP já consumiu 4 requisições.
        // Fazer mais 6 requisições com e-mails diferentes
        for (int i = 4; i <= 9; i++) {
            ForgotPasswordRequest diffEmailReq = new ForgotPasswordRequest("diff" + i + "@example.com");
            ResponseEntity<?> response = authController.forgotPassword(diffEmailReq, httpRequest);
            assertEquals(HttpStatus.OK, response.getStatusCode());
        }

        // 11ª requisição do mesmo IP (com outro e-mail) -> deve bloquear por IP!
        ForgotPasswordRequest newEmailReq = new ForgotPasswordRequest("another@example.com");
        ResponseEntity<?> blockedIp = authController.forgotPassword(newEmailReq, httpRequest);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedIp.getStatusCode());
        assertTrue(blockedIp.getBody().toString().contains("IP"));
    }

    @Test
    void testGetClientIpWithSpoofedOrMalformedXForwardedFor() {
        // Se X-Forwarded-For contiver IP válido
        MockHttpServletRequest requestWithValidXff = new MockHttpServletRequest();
        requestWithValidXff.addHeader("X-Forwarded-For", " 177.20.10.5 , 10.0.0.1");
        requestWithValidXff.setRemoteAddr("192.168.1.1");

        // Se X-Forwarded-For contiver lixo/injection
        MockHttpServletRequest requestWithMaliciousXff = new MockHttpServletRequest();
        requestWithMaliciousXff.addHeader("X-Forwarded-For", "<script>alert(1)</script>");
        requestWithMaliciousXff.setRemoteAddr("192.168.1.50");

        // Login deve usar o IP seguro do fallback sem lançar exceção
        when(authService.login(any(AuthRequest.class))).thenReturn(new AuthResponse("token", "refreshToken", "user@test.com", "ROLE_USER"));
        AuthRequest authReq = new AuthRequest("user@test.com", "pass");

        ResponseEntity<?> resp1 = authController.login(authReq, requestWithValidXff);
        assertEquals(HttpStatus.OK, resp1.getStatusCode());

        ResponseEntity<?> resp2 = authController.login(authReq, requestWithMaliciousXff);
        assertEquals(HttpStatus.OK, resp2.getStatusCode());
    }
}
