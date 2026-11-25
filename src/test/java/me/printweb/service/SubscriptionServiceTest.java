package me.printweb.service;

import com.mercadopago.resources.payment.Payment;
import me.printweb.model.PaymentHistory;
import me.printweb.model.User;
import me.printweb.repository.PaymentHistoryRepository;
import me.printweb.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubscriptionServiceTest {

    @Mock
    private PaymentHistoryRepository paymentHistoryRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SubscriptionService subscriptionService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User("Bob", "bob@example.com", "hash");
        user.setId(7L);
    }

    @Test
    void shouldReturnExpectedPricesForValidPlans() {
        assertEquals(new BigDecimal("9.90"), subscriptionService.getExpectedPrice(1));
        assertEquals(new BigDecimal("25.90"), subscriptionService.getExpectedPrice(3));
        assertEquals(new BigDecimal("49.90"), subscriptionService.getExpectedPrice(6));
        assertEquals(new BigDecimal("89.90"), subscriptionService.getExpectedPrice(12));
    }

    @Test
    void shouldThrowExceptionForInvalidPlan() {
        assertThrows(IllegalArgumentException.class, () -> subscriptionService.getExpectedPrice(2));
        assertThrows(IllegalArgumentException.class, () -> subscriptionService.getExpectedPrice(0));
        assertThrows(IllegalArgumentException.class, () -> subscriptionService.getExpectedPrice(24));
    }

    @Test
    void shouldGrantPremiumAndSaveHistoryForValidApprovedPayment() {
        Payment payment = mock(Payment.class);
        when(payment.getId()).thenReturn(987654L);
        when(payment.getExternalReference()).thenReturn("7-3");
        when(payment.getCurrencyId()).thenReturn("BRL");
        when(payment.getTransactionAmount()).thenReturn(new BigDecimal("25.90"));

        when(paymentHistoryRepository.existsByPaymentId("987654")).thenReturn(false);
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));

        subscriptionService.processApprovedPayment(payment);

        assertNotNull(user.getUserSubscriptions());
        assertTrue(user.getUserSubscriptions().isPremium());
        assertTrue(user.getUserSubscriptions().getSubscriptionExpiresAt().isAfter(LocalDateTime.now().plusMonths(2)));

        verify(userRepository).save(user);
        verify(paymentHistoryRepository).save(any(PaymentHistory.class));
    }

    @Test
    void shouldRejectPaymentWithInvalidCurrency() {
        Payment payment = mock(Payment.class);
        when(payment.getId()).thenReturn(111L);
        when(payment.getExternalReference()).thenReturn("7-1");
        when(payment.getCurrencyId()).thenReturn("USD");

        when(paymentHistoryRepository.existsByPaymentId("111")).thenReturn(false);

        subscriptionService.processApprovedPayment(payment);

        verify(userRepository, never()).findById(any());
        verify(userRepository, never()).save(any());
        verify(paymentHistoryRepository, never()).save(any());
    }

    @Test
    void shouldRejectPaymentWithUnderpaidAmount() {
        Payment payment = mock(Payment.class);
        when(payment.getId()).thenReturn(222L);
        when(payment.getExternalReference()).thenReturn("7-12");
        when(payment.getCurrencyId()).thenReturn("BRL");
        when(payment.getTransactionAmount()).thenReturn(new BigDecimal("9.90"));

        when(paymentHistoryRepository.existsByPaymentId("222")).thenReturn(false);

        subscriptionService.processApprovedPayment(payment);

        verify(userRepository, never()).findById(any());
        verify(userRepository, never()).save(any());
        verify(paymentHistoryRepository, never()).save(any());
    }

    @Test
    void shouldRejectPaymentWithInvalidMonthsPlan() {
        Payment payment = mock(Payment.class);
        when(payment.getId()).thenReturn(333L);
        when(payment.getExternalReference()).thenReturn("7-5");

        when(paymentHistoryRepository.existsByPaymentId("333")).thenReturn(false);

        subscriptionService.processApprovedPayment(payment);

        verify(userRepository, never()).findById(any());
        verify(userRepository, never()).save(any());
        verify(paymentHistoryRepository, never()).save(any());
    }

    @Test
    void shouldSkipAlreadyProcessedPaymentIdempotently() {
        Payment payment = mock(Payment.class);
        when(payment.getId()).thenReturn(444L);
        when(paymentHistoryRepository.existsByPaymentId("444")).thenReturn(true);

        subscriptionService.processApprovedPayment(payment);

        verify(userRepository, never()).findById(any());
        verify(userRepository, never()).save(any());
        verify(paymentHistoryRepository, never()).save(any());
    }
}
