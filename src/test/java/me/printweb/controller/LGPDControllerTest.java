package me.printweb.controller;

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
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class LGPDControllerTest {

    @Mock
    private ConsentLogRepository consentLogRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PdfHistoryRepository pdfHistoryRepository;

    @Mock
    private FlashcardRepository flashcardRepository;

    @Mock
    private FolderRepository folderRepository;

    @Mock
    private TagRepository tagRepository;

    @Mock
    private PaymentHistoryRepository paymentHistoryRepository;

    private RateLimitingService rateLimitingService;
    private LGPDController lgpdController;

    @BeforeEach
    void setUp() {
        rateLimitingService = new RateLimitingService();
        lgpdController = new LGPDController(
                consentLogRepository,
                userRepository,
                pdfHistoryRepository,
                flashcardRepository,
                folderRepository,
                tagRepository,
                paymentHistoryRepository,
                rateLimitingService
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void saveConsentAnonymousUsesDefaultVersion() {
        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("192.168.10.1");
        httpRequest.addHeader("User-Agent", "JUnit-Browser");

        ConsentRequest request = new ConsentRequest(List.of("COOKIES_ESSENTIAL", "COOKIES_ANALYTICS"), null, null);
        ResponseEntity<?> response = lgpdController.saveConsent(request, httpRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        ArgumentCaptor<ConsentLog> captor = ArgumentCaptor.forClass(ConsentLog.class);
        verify(consentLogRepository, times(2)).save(captor.capture());

        List<ConsentLog> savedLogs = captor.getAllValues();
        assertNull(savedLogs.get(0).getUser());
        assertEquals("v1.1", savedLogs.get(0).getConsentVersion());
        assertEquals("COOKIES_ESSENTIAL", savedLogs.get(0).getConsentType());
        assertEquals("COOKIES_ANALYTICS", savedLogs.get(1).getConsentType());
    }

    @Test
    void saveConsentRejectsTooManyOrBlankTypes() {
        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("192.168.10.2");

        List<String> elevenTypes = List.of("T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11");
        ResponseEntity<?> tooManyResp = lgpdController.saveConsent(new ConsentRequest(elevenTypes, "v1.1", null), httpRequest);
        assertEquals(HttpStatus.BAD_REQUEST, tooManyResp.getStatusCode());

        ResponseEntity<?> blankResp = lgpdController.saveConsent(new ConsentRequest(List.of("  "), "v1.1", null), httpRequest);
        assertEquals(HttpStatus.BAD_REQUEST, blankResp.getStatusCode());

        verify(consentLogRepository, never()).save(any());
    }

    @Test
    void saveConsentAuthenticatedAssociatesUser() {
        User user = new User("Abraao", "abraao@example.com", "hash");
        user.setId(42L);
        when(userRepository.findByEmail("abraao@example.com")).thenReturn(Optional.of(user));

        Authentication auth = new UsernamePasswordAuthenticationToken("abraao@example.com", null, Collections.emptyList());
        SecurityContextHolder.getContext().setAuthentication(auth);

        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("192.168.10.3");

        ResponseEntity<?> response = lgpdController.saveConsent(
                new ConsentRequest(List.of("TERMS_OF_SERVICE", "PRIVACY_POLICY"), "v1.1", null),
                httpRequest
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        ArgumentCaptor<ConsentLog> captor = ArgumentCaptor.forClass(ConsentLog.class);
        verify(consentLogRepository, times(2)).save(captor.capture());
        assertEquals(user, captor.getValue().getUser());
    }

    @Test
    @SuppressWarnings("unchecked")
    void getMyDataRequiresAuthAndReturnsFullPortabilityBundle() {
        ResponseEntity<?> unauthResponse = lgpdController.getMyData(null);
        assertEquals(HttpStatus.UNAUTHORIZED, unauthResponse.getStatusCode());

        User user = new User("Estudante", "estudante@example.com", "hash");
        user.setId(7L);
        user.setEmailVerified(true);
        user.setUserAiMetrics(new UserAiMetrics(user));
        UserSubscriptions sub = new UserSubscriptions(user);
        sub.setPremium(true);
        sub.setSubscriptionExpiresAt(LocalDateTime.now().plusDays(30));
        user.setUserSubscriptions(sub);

        PdfHistory doc = new PdfHistory("Resumo LGPD", "<p>Conteudo</p>", user);
        doc.setId(100L);
        doc.setFormat("pdf");
        doc.setTheme("editorial-warm");
        doc.setPublic(true);

        Folder folder = new Folder("Direito", "#C2592B", user);
        folder.setId(10L);

        Tag tag = new Tag("Prova", "#1C1917", user);
        tag.setId(20L);

        Flashcard card = new Flashcard("O que e LGPD?", "Lei 13.709/2018", user, doc);
        card.setId(30L);

        PaymentHistory payment = new PaymentHistory();
        payment.setPaymentId("mp-123");
        payment.setMonths(3);
        payment.setProcessedAt(LocalDateTime.now());
        payment.setUser(user);

        ConsentLog consent = new ConsentLog("127.0.0.1", "Agent", user, "COOKIES_ESSENTIAL", "v1.1", LocalDateTime.now());
        consent.setId(50L);

        when(userRepository.findByEmail("estudante@example.com")).thenReturn(Optional.of(user));
        when(pdfHistoryRepository.findByUserId(7L)).thenReturn(List.of(doc));
        when(folderRepository.findByUserId(7L)).thenReturn(List.of(folder));
        when(tagRepository.findByUserId(7L)).thenReturn(List.of(tag));
        when(flashcardRepository.findByUserIdOrderByCreatedAtDesc(7L)).thenReturn(List.of(card));
        when(paymentHistoryRepository.findByUserIdOrderByProcessedAtDesc(7L)).thenReturn(List.of(payment));
        when(consentLogRepository.findByUserIdOrderByConsentedAtDesc(7L)).thenReturn(List.of(consent));

        Authentication auth = new UsernamePasswordAuthenticationToken("estudante@example.com", null, Collections.emptyList());
        ResponseEntity<?> okResponse = lgpdController.getMyData(auth);

        assertEquals(HttpStatus.OK, okResponse.getStatusCode());
        Map<String, Object> body = (Map<String, Object>) okResponse.getBody();
        assertNotNull(body);
        assertEquals("v1.1", body.get("policyVersion"));
        assertEquals("privacidade@printweb.me", body.get("dpoContact"));
        assertEquals(1, ((List<?>) body.get("documents")).size());
        assertEquals(1, ((List<?>) body.get("folders")).size());
        assertEquals(1, ((List<?>) body.get("tags")).size());
        assertEquals(1, ((List<?>) body.get("flashcards")).size());
        assertEquals(1, ((List<?>) body.get("payments")).size());
        assertEquals(1, ((List<?>) body.get("consents")).size());
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateMyDataValidatesAndUpdatesUsername() {
        User user = new User("Antigo", "user@example.com", "hash");
        user.setId(9L);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));

        Authentication auth = new UsernamePasswordAuthenticationToken("user@example.com", null, Collections.emptyList());

        ResponseEntity<?> badResp = lgpdController.updateMyData(auth, Map.of("username", "A"));
        assertEquals(HttpStatus.BAD_REQUEST, badResp.getStatusCode());
        verify(userRepository, never()).save(any());

        ResponseEntity<?> okResp = lgpdController.updateMyData(auth, Map.of("username", "  Novo Nome  "));
        assertEquals(HttpStatus.OK, okResp.getStatusCode());
        Map<String, Object> body = (Map<String, Object>) okResp.getBody();
        assertNotNull(body);
        assertEquals("Novo Nome", body.get("username"));
        assertEquals("Novo Nome", user.getUsername());
        verify(userRepository).save(user);
    }

    @Test
    void deleteMyDataUnpublishesLinksLogsAuditAndSoftDeletesUser() {
        User user = new User("Titular", "delete@example.com", "hash");
        user.setId(15L);
        when(userRepository.findByEmail("delete@example.com")).thenReturn(Optional.of(user));

        Authentication auth = new UsernamePasswordAuthenticationToken("delete@example.com", null, Collections.emptyList());
        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRemoteAddr("192.168.10.9");

        ResponseEntity<?> response = lgpdController.deleteMyData(auth, httpRequest);
        assertEquals(HttpStatus.OK, response.getStatusCode());

        verify(pdfHistoryRepository).unpublishAllByUserId(15L);
        ArgumentCaptor<ConsentLog> auditCaptor = ArgumentCaptor.forClass(ConsentLog.class);
        verify(consentLogRepository).save(auditCaptor.capture());
        assertEquals("ACCOUNT_DELETION_REQUESTED", auditCaptor.getValue().getConsentType());
        assertEquals("v1.1", auditCaptor.getValue().getConsentVersion());
        verify(userRepository).delete(user);
    }
}
