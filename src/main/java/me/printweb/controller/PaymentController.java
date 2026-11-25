package me.printweb.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.resources.payment.Payment;
import io.github.bucket4j.Bucket;
import jakarta.servlet.http.HttpServletRequest;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.service.RateLimitingService;
import me.printweb.service.SubscriptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final Pattern IPV4_PATTERN = Pattern.compile("^(([0-9]{1,3}\\.){3}[0-9]{1,3})$");
    private static final Pattern IPV6_PATTERN = Pattern.compile("^[0-9a-fA-F:]+$");

    private final SubscriptionService subscriptionService;
    private final UserRepository userRepository;
    private final RateLimitingService rateLimitingService;
    private final String webhookSecret;

    @Autowired
    public PaymentController(
            SubscriptionService subscriptionService,
            UserRepository userRepository,
            RateLimitingService rateLimitingService,
            @Value("${mercado.pago.webhook.secret:}") String webhookSecret) {
        this.subscriptionService = subscriptionService;
        this.userRepository = userRepository;
        this.rateLimitingService = rateLimitingService;
        this.webhookSecret = webhookSecret;
    }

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
    public ResponseEntity<?> handleWebhook(
            @RequestBody(required = false) String payload,
            @RequestParam Map<String, String> params,
            HttpServletRequest httpRequest) {
        String clientIp = getClientIp(httpRequest);
        Bucket bucket = rateLimitingService.resolveBucket("webhook_mp:" + clientIp, 60, Duration.ofMinutes(1));
        if (!bucket.tryConsume(1)) {
            logger.warn("Rate limit excedido no webhook MP para IP {}", clientIp);
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Muitas requisições. Tente novamente em instantes."));
        }

        logger.info("Webhook MP. Params: {}", params);

        String dataId = extractDataId(payload, params);

        if (webhookSecret != null && !webhookSecret.isBlank()) {
            String xSignature = httpRequest.getHeader("x-signature");
            String xRequestId = httpRequest.getHeader("x-request-id");
            if (!isValidWebhookSignature(xSignature, xRequestId, dataId)) {
                logger.warn("Assinatura inválida ou ausente no webhook MP para IP {}", clientIp);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Assinatura do webhook inválida."));
            }
        }

        try {
            String topic = params.get("topic");
            String type = params.get("type");

            if (("payment".equals(topic) || "payment".equals(type)) && dataId != null && !dataId.isBlank()) {
                Payment payment = fetchPayment(Long.parseLong(dataId));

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

    protected Payment fetchPayment(long paymentId) throws Exception {
        return new PaymentClient().get(paymentId);
    }

    private String extractDataId(String payload, Map<String, String> params) {
        if (params != null) {
            String paramId = params.get("data.id");
            if (paramId != null && !paramId.isBlank()) {
                return paramId.trim();
            }
        }

        if (payload != null && !payload.isBlank()) {
            try {
                JsonNode root = OBJECT_MAPPER.readTree(payload);
                if (root.has("data") && root.get("data").has("id")) {
                    String id = root.get("data").get("id").asText();
                    if (id != null && !id.isBlank()) {
                        return id.trim();
                    }
                } else if (root.has("id")) {
                    String id = root.get("id").asText();
                    if (id != null && !id.isBlank()) {
                        return id.trim();
                    }
                }
            } catch (Exception e) {
                logger.debug("Falha ao extrair data.id do payload JSON: {}", e.getMessage());
            }
        }

        return null;
    }

    private boolean isValidWebhookSignature(String xSignature, String xRequestId, String dataId) {
        if (xSignature == null || xSignature.isBlank()
                || xRequestId == null || xRequestId.isBlank()
                || dataId == null || dataId.isBlank()) {
            return false;
        }

        String ts = null;
        String v1 = null;
        for (String part : xSignature.split(",")) {
            String[] kv = part.trim().split("=", 2);
            if (kv.length == 2) {
                String key = kv[0].trim();
                String value = kv[1].trim();
                if ("ts".equals(key)) {
                    ts = value;
                } else if ("v1".equals(key)) {
                    v1 = value;
                }
            }
        }

        if (ts == null || ts.isBlank() || v1 == null || v1.isBlank()) {
            return false;
        }

        String manifest = "id:" + dataId + ";request-id:" + xRequestId.trim() + ";ts:" + ts + ";";
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);
            byte[] hmacBytes = mac.doFinal(manifest.getBytes(StandardCharsets.UTF_8));
            String expectedHex = HexFormat.of().formatHex(hmacBytes);
            String receivedHex = v1.toLowerCase(Locale.ROOT);
            return MessageDigest.isEqual(
                    expectedHex.getBytes(StandardCharsets.UTF_8),
                    receivedHex.getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            logger.error("Erro ao validar HMAC do webhook MP", e);
            return false;
        }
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
}
