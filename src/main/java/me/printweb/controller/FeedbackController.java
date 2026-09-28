package me.printweb.controller;

import io.github.bucket4j.Bucket;
import jakarta.validation.Valid;
import me.printweb.dto.FeedbackRequest;
import me.printweb.service.EmailService;
import me.printweb.service.RateLimitingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final EmailService emailService;
    private final RateLimitingService rateLimitingService;

    public FeedbackController(EmailService emailService, RateLimitingService rateLimitingService) {
        this.emailService = emailService;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping
    public ResponseEntity<?> receiveFeedback(@Valid @RequestBody FeedbackRequest request, Principal principal) {
        String userEmail = principal != null ? principal.getName() : request.getUserEmail();
        String limitKey = userEmail != null && !userEmail.isBlank() ? userEmail : "anonymous";

        // Rate limit: 5 requisições por hora por usuário
        Bucket bucket = rateLimitingService.resolveBucket("feedback:" + limitKey, 5, Duration.ofHours(1));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Limite de envio de feedback excedido. Tente novamente em 1 hora."));
        }

        try {
            boolean success = emailService.sendFeedbackEmail(request.getType(), userEmail, request.getMessage());
            
            if (success) {
                return ResponseEntity.ok(Map.of("message", "Feedback recebido com sucesso. Obrigado!"));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Erro ao enviar o e-mail de feedback."));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao processar o envio de feedback."));
        }
    }
}
