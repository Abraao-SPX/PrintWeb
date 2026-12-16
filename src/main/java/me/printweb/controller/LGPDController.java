package me.printweb.controller;

import io.github.bucket4j.Bucket;
import jakarta.servlet.http.HttpServletRequest;
import me.printweb.dto.ConsentRequest;
import me.printweb.model.ConsentLog;
import me.printweb.model.Flashcard;
import me.printweb.model.Folder;
import me.printweb.model.PaymentHistory;
import me.printweb.model.PdfHistory;
import me.printweb.model.Tag;
import me.printweb.model.User;
import me.printweb.model.UserAiMetrics;
import me.printweb.model.UserSubscriptions;
import me.printweb.repository.ConsentLogRepository;
import me.printweb.repository.FlashcardRepository;
import me.printweb.repository.FolderRepository;
import me.printweb.repository.PaymentHistoryRepository;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.TagRepository;
import me.printweb.repository.UserRepository;
import me.printweb.service.RateLimitingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/lgpd")
public class LGPDController {

    private static final String DEFAULT_CONSENT_VERSION = "v1.1";
    private static final int MAX_CONSENT_TYPES = 10;
    private static final int MAX_CONSENT_TYPE_LENGTH = 64;
    private static final int MAX_CONSENT_VERSION_LENGTH = 32;
    private static final int MAX_USER_AGENT_LENGTH = 1000;
    private static final int MIN_USERNAME_LENGTH = 2;
    private static final int MAX_USERNAME_LENGTH = 80;
    private static final Pattern IPV4_PATTERN = Pattern.compile("^(([0-9]{1,3}\\.){3}[0-9]{1,3})$");
    private static final Pattern IPV6_PATTERN = Pattern.compile("^[0-9a-fA-F:]+$");

    private final ConsentLogRepository consentLogRepository;
    private final UserRepository userRepository;
    private final PdfHistoryRepository pdfHistoryRepository;
    private final FlashcardRepository flashcardRepository;
    private final FolderRepository folderRepository;
    private final TagRepository tagRepository;
    private final PaymentHistoryRepository paymentHistoryRepository;
    private final RateLimitingService rateLimitingService;

    public LGPDController(
            ConsentLogRepository consentLogRepository,
            UserRepository userRepository,
            PdfHistoryRepository pdfHistoryRepository,
            FlashcardRepository flashcardRepository,
            FolderRepository folderRepository,
            TagRepository tagRepository,
            PaymentHistoryRepository paymentHistoryRepository,
            RateLimitingService rateLimitingService) {
        this.consentLogRepository = consentLogRepository;
        this.userRepository = userRepository;
        this.pdfHistoryRepository = pdfHistoryRepository;
        this.flashcardRepository = flashcardRepository;
        this.folderRepository = folderRepository;
        this.tagRepository = tagRepository;
        this.paymentHistoryRepository = paymentHistoryRepository;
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

        String consentVersion = DEFAULT_CONSENT_VERSION;
        if (request != null && request.consentVersion() != null && !request.consentVersion().isBlank()) {
            consentVersion = request.consentVersion().trim();
            if (consentVersion.length() > MAX_CONSENT_VERSION_LENGTH) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "A versão do consentimento deve ter no máximo 32 caracteres."));
            }
        }

        String userAgent = truncateUserAgent(httpRequest.getHeader("User-Agent"));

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
                        type.trim(),
                        consentVersion,
                        LocalDateTime.now()
                );
                consentLogRepository.save(log);
            }
        }
        return ResponseEntity.ok(Map.of("message", "Consentimento registrado com sucesso."));
    }

    @GetMapping("/my-data")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getMyData(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Não autorizado"));
        }

        String email = authentication.getName();
        Bucket bucket = rateLimitingService.resolveBucket("lgpd_export:" + email, 10, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Muitas solicitações de exportação. Tente novamente em alguns minutos."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole());
        profile.put("emailVerified", user.isEmailVerified());

        Map<String, Object> aiMetricsData = null;
        UserAiMetrics metrics = user.getUserAiMetrics();
        if (metrics != null) {
            aiMetricsData = new LinkedHashMap<>();
            aiMetricsData.put("aiUsageCount", metrics.getAiUsageCount());
            aiMetricsData.put("lastAiUsageDate", metrics.getLastAiUsageDate() != null ? metrics.getLastAiUsageDate().toString() : null);
            aiMetricsData.put("premiumAiUsageCount", metrics.getPremiumAiUsageCount());
            aiMetricsData.put("lastPremiumUsageMonth", metrics.getLastPremiumUsageMonth());
        }

        Map<String, Object> subscriptionData = new LinkedHashMap<>();
        UserSubscriptions subscriptions = user.getUserSubscriptions();
        subscriptionData.put("isPremium", subscriptions != null && subscriptions.isPremium());
        subscriptionData.put("subscriptionExpiresAt",
                subscriptions != null && subscriptions.getSubscriptionExpiresAt() != null
                        ? subscriptions.getSubscriptionExpiresAt().toString()
                        : null);

        List<Map<String, Object>> documents = pdfHistoryRepository.findByUserId(user.getId()).stream()
                .map(this::toDocumentMap)
                .toList();

        List<Map<String, Object>> folders = folderRepository.findByUserId(user.getId()).stream()
                .map(this::toFolderMap)
                .toList();

        List<Map<String, Object>> tags = tagRepository.findByUserId(user.getId()).stream()
                .map(this::toTagMap)
                .toList();

        List<Map<String, Object>> flashcards = flashcardRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toFlashcardMap)
                .toList();

        List<Map<String, Object>> payments = paymentHistoryRepository.findByUserIdOrderByProcessedAtDesc(user.getId()).stream()
                .map(this::toPaymentMap)
                .toList();

        List<Map<String, Object>> consents = consentLogRepository.findByUserIdOrderByConsentedAtDesc(user.getId()).stream()
                .map(this::toConsentMap)
                .toList();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("exportedAt", LocalDateTime.now().toString());
        data.put("policyVersion", DEFAULT_CONSENT_VERSION);
        data.put("controller", "PrintWeb");
        data.put("dpoContact", "privacidade@printweb.me");
        data.put("profile", profile);
        data.put("aiMetrics", aiMetricsData);
        data.put("subscription", subscriptionData);
        data.put("documents", documents);
        data.put("folders", folders);
        data.put("tags", tags);
        data.put("flashcards", flashcards);
        data.put("payments", payments);
        data.put("consents", consents);

        return ResponseEntity.ok(data);
    }

    @PatchMapping("/my-data")
    @Transactional
    public ResponseEntity<?> updateMyData(
            Authentication authentication,
            @RequestBody(required = false) Map<String, String> body) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Não autorizado"));
        }

        String email = authentication.getName();
        Bucket bucket = rateLimitingService.resolveBucket("lgpd_update:" + email, 10, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Muitas solicitações de atualização. Tente novamente em alguns minutos."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        String rawUsername = body != null ? body.get("username") : null;
        String trimmed = rawUsername != null ? rawUsername.trim() : "";
        if (trimmed.length() < MIN_USERNAME_LENGTH || trimmed.length() > MAX_USERNAME_LENGTH) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "O nome de usuário deve ter entre 2 e 80 caracteres."));
        }

        user.setUsername(trimmed);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Dados atualizados com sucesso.",
                "username", trimmed
        ));
    }

    @DeleteMapping("/my-data")
    @Transactional
    public ResponseEntity<?> deleteMyData(Authentication authentication, HttpServletRequest httpRequest) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Não autorizado"));
        }

        String email = authentication.getName();
        Bucket bucket = rateLimitingService.resolveBucket("lgpd_delete:" + email, 5, Duration.ofMinutes(15));
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Muitas solicitações de exclusão. Tente novamente em alguns minutos."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Revoga imediatamente qualquer link público compartilhado antes do soft delete.
        pdfHistoryRepository.unpublishAllByUserId(user.getId());

        ConsentLog deletionAudit = new ConsentLog(
                getClientIp(httpRequest),
                truncateUserAgent(httpRequest != null ? httpRequest.getHeader("User-Agent") : null),
                user,
                "ACCOUNT_DELETION_REQUESTED",
                DEFAULT_CONSENT_VERSION,
                LocalDateTime.now()
        );
        consentLogRepository.save(deletionAudit);

        // Executa a exclusão lógica configurada via @SQLDelete em User; a anonimização irreversível ocorre em até 7 dias.
        userRepository.delete(user);

        return ResponseEntity.ok(Map.of(
                "message",
                "Conta desativada e links compartilhados removidos imediatamente. A anonimização irreversível dos seus dados ocorrerá automaticamente em até 7 dias."
        ));
    }

    private Map<String, Object> toDocumentMap(PdfHistory doc) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", doc.getId());
        item.put("title", doc.getTitle());
        item.put("format", doc.getFormat());
        item.put("theme", doc.getTheme());
        item.put("isPublic", Boolean.TRUE.equals(doc.isPublic()));
        item.put("createdAt", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
        item.put("updatedAt", doc.getUpdatedAt() != null ? doc.getUpdatedAt().toString() : null);
        item.put("htmlContent", doc.getHtmlContent());
        return item;
    }

    private Map<String, Object> toFolderMap(Folder folder) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", folder.getId());
        item.put("name", folder.getName());
        item.put("color", folder.getColor());
        return item;
    }

    private Map<String, Object> toTagMap(Tag tag) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", tag.getId());
        item.put("name", tag.getName());
        item.put("color", tag.getColor());
        return item;
    }

    private Map<String, Object> toFlashcardMap(Flashcard card) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", card.getId());
        item.put("front", card.getFront());
        item.put("back", card.getBack());
        item.put("repetitions", card.getRepetitions());
        item.put("intervalDays", card.getIntervalDays());
        item.put("nextReview", card.getNextReview() != null ? card.getNextReview().toString() : null);
        item.put("createdAt", card.getCreatedAt() != null ? card.getCreatedAt().toString() : null);
        return item;
    }

    private Map<String, Object> toPaymentMap(PaymentHistory payment) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("paymentId", payment.getPaymentId());
        item.put("months", payment.getMonths());
        item.put("processedAt", payment.getProcessedAt() != null ? payment.getProcessedAt().toString() : null);
        return item;
    }

    private Map<String, Object> toConsentMap(ConsentLog consent) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", consent.getId());
        item.put("consentType", consent.getConsentType());
        item.put("consentVersion", consent.getConsentVersion());
        item.put("consentedAt", consent.getConsentedAt() != null ? consent.getConsentedAt().toString() : null);
        item.put("ipAddress", consent.getIpAddress());
        return item;
    }

    private String truncateUserAgent(String userAgent) {
        if (userAgent == null) {
            return null;
        }
        return userAgent.length() > MAX_USER_AGENT_LENGTH
                ? userAgent.substring(0, MAX_USER_AGENT_LENGTH)
                : userAgent;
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
        if (request == null) {
            return "unknown";
        }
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
