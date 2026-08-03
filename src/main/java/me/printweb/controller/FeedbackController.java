package me.printweb.controller;

import me.printweb.dto.FeedbackRequest;
import me.printweb.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final EmailService emailService;

    public FeedbackController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping
    public ResponseEntity<?> receiveFeedback(@RequestBody FeedbackRequest request, Principal principal) {
        try {
            if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("A mensagem não pode estar vazia.");
            }
            
            // Extrai o e-mail validado do Token JWT em vez de usar request.getUserEmail()
            String userEmail = principal != null ? principal.getName() : request.getUserEmail();
            
            boolean success = emailService.sendFeedbackEmail(request.getType(), userEmail, request.getMessage());
            
            if (success) {
                return ResponseEntity.ok().body("Feedback recebido com sucesso. Obrigado!");
            } else {
                return ResponseEntity.internalServerError().body("Erro ao enviar o e-mail de feedback.");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Erro ao processar o envio de feedback.");
        }
    }
}
