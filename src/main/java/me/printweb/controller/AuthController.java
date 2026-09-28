package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.ForgotPasswordRequest;
import me.printweb.dto.RegisterRequest;
import me.printweb.dto.ResetPasswordRequest;
import me.printweb.dto.TokenRefreshRequest;
import me.printweb.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.Map;

@RestController
public class AuthController {

    private static final java.util.regex.Pattern IPV4_PATTERN =
            java.util.regex.Pattern.compile("^(([0-9]{1,3}\\.){3}[0-9]{1,3})$");
    private static final java.util.regex.Pattern IPV6_PATTERN =
            java.util.regex.Pattern.compile("^[0-9a-fA-F:]+$");

    /**
     * Valida formato básico de endereço IPv4 ou IPv6 para mitigar spoofing.
     */
    private boolean isValidIp(String ip) {
        if (ip == null || ip.isBlank() || "unknown".equalsIgnoreCase(ip.trim())) {
            return false;
        }
        String trimmed = ip.trim();
        if (IPV4_PATTERN.matcher(trimmed).matches()) {
            return true;
        }
        return trimmed.contains(":") && IPV6_PATTERN.matcher(trimmed).matches() && trimmed.length() <= 45;
    }

    /**
     * Obtém o IP do cliente tratando com segurança o cabeçalho X-Forwarded-For.
     * Se ausente, malformado ou em branco, utiliza request.getRemoteAddr().
     */
    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader != null && !xfHeader.isBlank()) {
            String[] parts = xfHeader.split(",");
            if (parts.length > 0) {
                String candidate = parts[0].trim();
                if (isValidIp(candidate)) {
                    return candidate;
                }
            }
        }
        String remoteAddr = request.getRemoteAddr();
        if (remoteAddr != null && !remoteAddr.isBlank()) {
            String trimmedRemote = remoteAddr.trim();
            if (isValidIp(trimmedRemote)) {
                return trimmedRemote;
            }
            return trimmedRemote;
        }
        return "unknown";
    }

    private final AuthService authService;
    private final me.printweb.service.RateLimitingService rateLimitingService;

    public AuthController(AuthService authService, me.printweb.service.RateLimitingService rateLimitingService) {
        this.authService = authService;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("register:" + ip, 3, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de registro por este IP. Tente novamente em 1 hora."));
        }

        AuthResponse authResponse = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(authResponse);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        io.github.bucket4j.Bucket ipBucket = rateLimitingService.resolveBucket("login:" + ip, 5, Duration.ofMinutes(15));
        if (!ipBucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de login por este IP. Tente novamente em 15 minutos."));
        }

        String emailKey = (request.email() != null ? request.email().trim().toLowerCase() : "");
        io.github.bucket4j.Bucket emailBucket = rateLimitingService.resolveBucket("login_email:" + emailKey, 5, Duration.ofMinutes(15));
        if (!emailBucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de login para este e-mail. Tente novamente em 15 minutos."));
        }

        AuthResponse authResponse = authService.login(request);
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@Valid @RequestBody TokenRefreshRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("refresh:" + ip, 10, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de renovação de token."));
        }

        AuthResponse authResponse = authService.refreshToken(request.refreshToken());
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        io.github.bucket4j.Bucket ipBucket = rateLimitingService.resolveBucket("forgot_ip:" + ip, 10, Duration.ofHours(1));
        if (!ipBucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas requisições de recuperação de senha por este IP. Tente novamente em 1 hora."));
        }

        String emailKey = (request.email() != null ? request.email().trim().toLowerCase() : "");
        io.github.bucket4j.Bucket emailBucket = rateLimitingService.resolveBucket("forgot:" + emailKey, 3, Duration.ofHours(1));
        if (!emailBucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas requisições de recuperação de senha para este e-mail. Tente novamente em 1 hora."));
        }

        return ResponseEntity.ok(authService.requestPasswordReset(request.email()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("reset:" + ip, 5, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de reset de senha por este IP. Tente novamente em 1 hora."));
        }
        return ResponseEntity.ok(authService.verifyAndResetPassword(request));
    }

    @GetMapping("/protected")
    public ResponseEntity<?> getProtectedData() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("message", "Acesso autorizado! Bem-vindo ao painel seguro, " + auth.getName());
        Map<String, String> session = new java.util.HashMap<>();
        session.put("email", auth.getName());
        response.put("session", session);
        return ResponseEntity.ok(response);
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
        
        io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("verify_email_attempt:" + auth.getName(), 5, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", "Muitas tentativas de verificação de e-mail. Tente novamente em 15 minutos."));
        }

        String code = request.get("code");
        if (code == null || code.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Código é obrigatório."));
        }
        return ResponseEntity.ok(authService.verifyEmail(auth.getName(), code));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // Sem cookies, o logout apenas informa ao cliente para deletar o token localmente.
        return ResponseEntity.ok(Map.of(
                "message", "Logout efetuado com sucesso."
        ));
    }

    @DeleteMapping("/me")
    public ResponseEntity<?> deleteAccount(Authentication authentication, @RequestBody Map<String, String> request) {
        String password = request != null ? request.get("password") : null;
        if (password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "A senha é obrigatória para excluir a conta."));
        }
        authService.deleteUserAccount(authentication.getName(), password);
        return ResponseEntity.ok(Map.of("message", "Conta excluída com sucesso."));
    }

}
