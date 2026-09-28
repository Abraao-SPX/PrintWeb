package me.printweb.controller;

import jakarta.servlet.http.HttpServletRequest;
import me.printweb.dto.ConsentRequest;
import me.printweb.model.ConsentLog;
import me.printweb.model.User;
import me.printweb.repository.ConsentLogRepository;
import me.printweb.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/lgpd")
public class LGPDController {

    private final ConsentLogRepository consentLogRepository;
    private final UserRepository userRepository;

    public LGPDController(ConsentLogRepository consentLogRepository, UserRepository userRepository) {
        this.consentLogRepository = consentLogRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/consent")
    public ResponseEntity<?> saveConsent(@RequestBody ConsentRequest request, HttpServletRequest httpRequest) {
        String ipAddress = httpRequest.getHeader("X-Forwarded-For");
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = httpRequest.getRemoteAddr();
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
