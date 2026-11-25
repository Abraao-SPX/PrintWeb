package me.printweb.controller;

import com.mercadopago.resources.payment.Payment;
import me.printweb.repository.UserRepository;
import me.printweb.service.RateLimitingService;
import me.printweb.service.SubscriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentControllerTest {

    private static final String SECRET = "super-secret-webhook-key";

    @Mock
    private SubscriptionService subscriptionService;

    @Mock
    private UserRepository userRepository;

    private RateLimitingService rateLimitingService;
    private TestablePaymentController controller;
    private Payment stubPayment;

    static class TestablePaymentController extends PaymentController {
        private Payment nextPayment;
        private int fetchCount = 0;

        TestablePaymentController(
                SubscriptionService subscriptionService,
                UserRepository userRepository,
                RateLimitingService rateLimitingService,
                String webhookSecret) {
            super(subscriptionService, userRepository, rateLimitingService, webhookSecret);
        }

        void setNextPayment(Payment nextPayment) {
            this.nextPayment = nextPayment;
        }

        int getFetchCount() {
            return fetchCount;
        }

        @Override
        protected Payment fetchPayment(long paymentId) {
            fetchCount++;
            return nextPayment;
        }
    }

    @BeforeEach
    void setUp() {
        rateLimitingService = new RateLimitingService();
        controller = new TestablePaymentController(subscriptionService, userRepository, rateLimitingService, SECRET);
        stubPayment = mock(Payment.class);
    }

    private String computeSignature(String dataId, String requestId, String ts) throws Exception {
        String manifest = "id:" + dataId + ";request-id:" + requestId + ";ts:" + ts + ";";
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(manifest.getBytes(StandardCharsets.UTF_8)));
    }

    @Test
    void shouldReturn401WhenSignatureHeaderIsMissing() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.1");
        request.addHeader("x-request-id", "req-123");

        ResponseEntity<?> response = controller.handleWebhook(
                "{\"data\":{\"id\":\"555\"}}",
                Map.of("type", "payment", "data.id", "555"),
                request
        );

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(0, controller.getFetchCount());
        verifyNoInteractions(subscriptionService);
    }

    @Test
    void shouldReturn401WhenRequestIdHeaderIsMissing() throws Exception {
        String sig = computeSignature("555", "req-123", "1700000000");
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.2");
        request.addHeader("x-signature", "ts=1700000000,v1=" + sig);

        ResponseEntity<?> response = controller.handleWebhook(
                "{}",
                Map.of("type", "payment", "data.id", "555"),
                request
        );

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(0, controller.getFetchCount());
        verifyNoInteractions(subscriptionService);
    }

    @Test
    void shouldReturn401WhenSignatureIsInvalid() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.3");
        request.addHeader("x-request-id", "req-123");
        request.addHeader("x-signature", "ts=1700000000,v1=0000000000000000000000000000000000000000000000000000000000000000");

        ResponseEntity<?> response = controller.handleWebhook(
                "{}",
                Map.of("type", "payment", "data.id", "555"),
                request
        );

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(0, controller.getFetchCount());
        verifyNoInteractions(subscriptionService);
    }

    @Test
    void shouldAcceptValidSignatureAndProcessApprovedPayment() throws Exception {
        String dataId = "999888";
        String requestId = "req-abc-123";
        String ts = "1700000100";
        String sig = computeSignature(dataId, requestId, ts);

        when(stubPayment.getStatus()).thenReturn("approved");
        controller.setNextPayment(stubPayment);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.4");
        request.addHeader("x-request-id", requestId);
        request.addHeader("x-signature", "ts=" + ts + ",v1=" + sig);

        ResponseEntity<?> response = controller.handleWebhook(
                "{\"data\":{\"id\":\"" + dataId + "\"}}",
                Map.of("type", "payment"),
                request
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, controller.getFetchCount());
        verify(subscriptionService, times(1)).processApprovedPayment(stubPayment);
    }

    @Test
    void shouldReturn429WhenRateLimitExceeded() throws Exception {
        String dataId = "777";
        String requestId = "req-rate";
        String ts = "1700000200";
        String sig = computeSignature(dataId, requestId, ts);

        when(stubPayment.getStatus()).thenReturn("pending");
        controller.setNextPayment(stubPayment);

        for (int i = 0; i < 60; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest();
            req.setRemoteAddr("192.168.50.10");
            req.addHeader("x-request-id", requestId);
            req.addHeader("x-signature", "ts=" + ts + ",v1=" + sig);

            ResponseEntity<?> resp = controller.handleWebhook("{}", Map.of("type", "payment", "data.id", dataId), req);
            assertEquals(HttpStatus.OK, resp.getStatusCode());
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest();
        blockedReq.setRemoteAddr("192.168.50.10");
        blockedReq.addHeader("x-request-id", requestId);
        blockedReq.addHeader("x-signature", "ts=" + ts + ",v1=" + sig);

        ResponseEntity<?> blockedResp = controller.handleWebhook("{}", Map.of("type", "payment", "data.id", dataId), blockedReq);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedResp.getStatusCode());
    }
}
