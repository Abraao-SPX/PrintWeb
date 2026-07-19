package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.ForgotPasswordRequest;
import me.printweb.dto.RegisterRequest;
import me.printweb.dto.ResetPasswordRequest;
import me.printweb.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Map;

@RestController
public class AuthController {

    private final AuthService authService;
    private final me.printweb.service.RateLimitingService rateLimitingService;

    public AuthController(AuthService authService, me.printweb.service.RateLimitingService rateLimitingService) {
        this.authService = authService;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request, HttpServletRequest httpRequest) {
        String ip = httpRequest.getRemoteAddr();
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("register:" + ip, 3, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de registro por este IP. Tente novamente em 1 hora."));
        }

        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request, HttpServletRequest httpRequest) {
        String ip = httpRequest.getRemoteAddr();
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("login:" + ip, 5, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de login. Tente novamente em 15 minutos."));
        }

        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("forgot:" + request.email(), 3, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas requisições de recuperação de senha. Tente novamente em 1 hora."));
        }

        return ResponseEntity.ok(authService.requestPasswordReset(request.email()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(authService.verifyAndResetPassword(request));
    }

    @GetMapping("/protected")
    public ResponseEntity<?> getProtectedData() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return ResponseEntity.ok(Map.of(
                "message", "Acesso autorizado! Bem-vindo ao painel seguro, " + auth.getName(),
                "session", Map.of("email", auth.getName())
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return ResponseEntity.ok(authService.getUserProfile(auth.getName()));
    }

    @PostMapping("/request-verification")
    public ResponseEntity<?> requestVerification() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("verify:" + auth.getName(), 3, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas requisições. Tente novamente em 1 hora."));
        }

        return ResponseEntity.ok(authService.requestEmailVerification(auth.getName()));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String code = request.get("code");
        if (code == null || code.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Código é obrigatório."));
        }
        return ResponseEntity.ok(authService.verifyEmail(auth.getName(), code));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of(
                "message", "Logout sinalizado com sucesso no servidor.",
                "guidance", "Como o sistema utiliza tokens stateless (JWT), certifique-se de descartar e deletar o token do lado do cliente (ex: localStorage, sessionStorage ou cookies de sessão) para garantir o encerramento completo da sessão."
        ));
    }


}
