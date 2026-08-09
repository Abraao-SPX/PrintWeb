package me.printweb.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.resources.payment.Payment;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.service.SubscriptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody Map<String, Integer> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName().equals("anonymousUser")) {
            return ResponseEntity.status(401).body(Map.of("error", "Não autenticado"));
        }

        Optional<User> userOpt = userRepository.findByEmail(auth.getName());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Usuário não encontrado"));
        }

        User user = userOpt.get();
        
        Integer months = payload.get("months");
        if (months == null) {
            months = 1; // Default
        }

        try {
            String initPoint = subscriptionService.createPaymentPreference(user, months);
            return ResponseEntity.ok(Map.of("url", initPoint));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/webhook-mp")
    public ResponseEntity<?> handleWebhook(@RequestBody String payload, @RequestParam Map<String, String> params) {
        logger.info("Webhook MP. Params: {}", params);
        
        try {
            String topic = params.get("topic");
            String type = params.get("type");
            String dataId = params.get("data.id");

            if (dataId == null) {
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(payload);
                if (root.has("data") && root.get("data").has("id")) {
                    dataId = root.get("data").get("id").asText();
                } else if (root.has("id")) {
                    // Às vezes o ID vem direto dependendo do tipo de notificação (IPN)
                    dataId = root.get("id").asText();
                }
            }
            
            if (("payment".equals(topic) || "payment".equals(type)) && dataId != null) {
                PaymentClient client = new PaymentClient();
                Payment payment = client.get(Long.parseLong(dataId));
                
                if (payment != null && "approved".equals(payment.getStatus())) {
                    subscriptionService.processApprovedPayment(payment);
                }
            }

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Erro processar Webhook", e);
            return ResponseEntity.ok().build(); 
        }
    }
}
