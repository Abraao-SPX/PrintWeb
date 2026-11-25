package me.printweb.controller;

import io.github.bucket4j.Bucket;
import jakarta.servlet.http.HttpServletRequest;
import me.printweb.dto.ConsentRequest;
import me.printweb.model.ConsentLog;
import me.printweb.model.User;
import me.printweb.repository.ConsentLogRepository;
import me.printweb.repository.UserRepository;
import me.printweb.service.RateLimitingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/lgpd")
public class LGPDController {

    private static final int MAX_CONSENT_TYPES = 10;
    private static final int MAX_CONSENT_TYPE_LENGTH = 64;
    private static final Pattern IPV4_PATTERN = Pattern.compile("^(([0-9]{1,3}\\.){3}[0-9]{1,3})$");
    private static final Pattern IPV6_PATTERN = Pattern.compile("^[0-9a-fA-F:]+$");

    private final ConsentLogRepository consentLogRepository;
    private final UserRepository userRepository;
    private final RateLimitingService rateLimitingService;

    public LGPDController(
            ConsentLogRepository consentLogRepository,
            UserRepository userRepository,
            RateLimitingService rateLimitingService) {
        this.consentLogRepository = consentLogRepository;
        this.userRepository = userRepository;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping("/consent")
    public ResponseEntity<?> saveConsent(@RequestBody(required = false) ConsentRequest request, HttpServletRequest httpRequest) {
        String ipAddress = getClientIp(httpRequest);
        Bucket bucket = rateLimitingService.resolveBucket("lgpd_consent:" + ipAddress, 20, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Muitas solicitações de consentimento. Tente novamente em alguns minutos."));
        }

        if (request != null && request.consentTypes() != null) {
            if (request.consentTypes().size() > MAX_CONSENT_TYPES) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Máximo de 10 tipos de consentimento permitidos."));
            }
            for (String type : request.consentTypes()) {
                if (type == null || type.isBlank() || type.length() > MAX_CONSENT_TYPE_LENGTH) {
                    return ResponseEntity.badRequest()
                            .body(Map.of("error", "Cada tipo de consentimento deve ser não vazio e ter no máximo 64 caracteres."));
                }
            }
        }

        String userAgent = httpRequest.getHeader("User-Agent");

        User user = null;
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            user = userRepository.findByEmail(auth.getName()).orElse(null);
        }

        if (request != null && request.consentTypes() != null) {
            for (String type : request.consentTypes()) {
                ConsentLog log = new ConsentLog(
                    ipAddress,
                    userAgent,
                    user,
                    type,
                    request.consentVersion(),
                    LocalDateTime.now()
                );
                consentLogRepository.save(log);
            }
        }
        return ResponseEntity.ok(Map.of("message", "Consentimento registrado com sucesso."));
    }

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
            return remoteAddr.trim();
        }
        return "unknown";
    }

    @GetMapping("/my-data")
    public ResponseEntity<?> getMyData(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("error", "Não autorizado"));
        }
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> data = new HashMap<>();
        data.put("id", user.getId());
        data.put("username", user.getUsername());
        data.put("email", user.getEmail());
        data.put("role", user.getRole());
        data.put("emailVerified", user.isEmailVerified());
        
        // Retorna as métricas de uso e assinaturas
        data.put("aiMetrics", user.getUserAiMetrics() != null ? user.getUserAiMetrics() : "Nenhuma métrica registrada");
        data.put("subscription", user.getUserSubscriptions() != null ? user.getUserSubscriptions() : "Nenhuma assinatura ativa");

        // Retorna o histórico de consentimentos atrelado ao usuário
        data.put("consents", consentLogRepository.findByUserId(user.getId()));

        return ResponseEntity.ok(data);
    }

    @DeleteMapping("/my-data")
    public ResponseEntity<?> deleteMyData(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("error", "Não autorizado"));
        }
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Executa a exclusão lógica configurada via @SQLDelete em User
        userRepository.delete(user);

        return ResponseEntity.ok(Map.of("message", "Conta e dados deletados com sucesso (Right to be forgotten)."));
    }
}
