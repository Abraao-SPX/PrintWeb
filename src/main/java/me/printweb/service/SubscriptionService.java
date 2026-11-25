package me.printweb.service;

import com.mercadopago.client.preference.PreferenceBackUrlsRequest;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.resources.preference.Preference;
import me.printweb.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import com.mercadopago.resources.payment.Payment;
import me.printweb.model.PaymentHistory;
import me.printweb.repository.PaymentHistoryRepository;
import me.printweb.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class SubscriptionService {
    
    private static final Logger logger = LoggerFactory.getLogger(SubscriptionService.class);

    @Autowired
    private PaymentHistoryRepository paymentHistoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${app.frontend.url:https://printweb.me}")
    private String frontendUrl;

    public BigDecimal getExpectedPrice(int months) {
        return switch (months) {
            case 1 -> new BigDecimal("9.90");
            case 3 -> new BigDecimal("25.90");
            case 6 -> new BigDecimal("49.90");
            case 12 -> new BigDecimal("89.90");
            default -> throw new IllegalArgumentException("Plano inválido");
        };
    }

    public String createPaymentPreference(User user, int months) {
        try {
            PreferenceClient client = new PreferenceClient();

            String title = "PrintWeb Premium - " + months + (months == 1 ? " Mês" : " Meses");
            BigDecimal price = getExpectedPrice(months);

            PreferenceItemRequest item = PreferenceItemRequest.builder()
                    .title(title)
                    .quantity(1)
                    .unitPrice(price)
                    .currencyId("BRL")
                    .build();

            List<PreferenceItemRequest> items = new ArrayList<>();
            items.add(item);

            PreferenceBackUrlsRequest backUrls = PreferenceBackUrlsRequest.builder()
                    .success(frontendUrl + "/planos?status=success")
                    .failure(frontendUrl + "/planos?status=failure")
                    .pending(frontendUrl + "/planos?status=pending")
                    .build();

            // externalReference enviará o ID do usuário e a quantidade de meses, separados por hífen (ex: "1-3" -> userID 1, 3 meses)
            String externalRef = user.getId().toString() + "-" + months;

            PreferenceRequest request = PreferenceRequest.builder()
                    .items(items)
                    .backUrls(backUrls)
                    .externalReference(externalRef)
                    .build();

            Preference preference = client.create(request);
            return preference.getInitPoint();
        } catch (com.mercadopago.exceptions.MPApiException e) {
            logger.error("Erro API MP: {}", e.getApiResponse().getContent(), e);
            throw new RuntimeException("Não foi possível gerar o link de pagamento.");
        } catch (Exception e) {
            logger.error("Erro ao criar pagamento no Mercado Pago", e);
            throw new RuntimeException("Não foi possível gerar o link de pagamento.");
        }
    }

    @Transactional
    public void processApprovedPayment(Payment payment) {
        if (payment == null || payment.getId() == null) {
            logger.warn("Pagamento nulo ou sem ID recebido no processamento.");
            return;
        }

        String paymentIdStr = String.valueOf(payment.getId());
        if (paymentHistoryRepository.existsByPaymentId(paymentIdStr)) {
            logger.info("Pagamento {} já processado.", paymentIdStr);
            return;
        }

        String externalRef = payment.getExternalReference();
        if (externalRef == null || !externalRef.contains("-")) {
            logger.warn("Pagamento {} sem externalReference válida: {}", paymentIdStr, externalRef);
            return;
        }

        String[] parts = externalRef.split("-");
        if (parts.length != 2) {
            logger.warn("Pagamento {} com externalReference malformada: {}", paymentIdStr, externalRef);
            return;
        }

        final Long userId;
        final int months;
        try {
            userId = Long.parseLong(parts[0]);
            months = Integer.parseInt(parts[1]);
        } catch (NumberFormatException e) {
            logger.warn("Pagamento {} com userId/months inválidos na externalReference: {}", paymentIdStr, externalRef);
            return;
        }

        final BigDecimal expectedPrice;
        try {
            expectedPrice = getExpectedPrice(months);
        } catch (IllegalArgumentException e) {
            logger.warn("Plano inválido ({} meses) para pagamento {}. Ignorando.", months, paymentIdStr);
            return;
        }

        if (!"BRL".equalsIgnoreCase(payment.getCurrencyId())) {
            logger.warn("Moeda inválida ({}) para pagamento {}. Esperado: BRL.", payment.getCurrencyId(), paymentIdStr);
            return;
        }

        if (payment.getTransactionAmount() == null || payment.getTransactionAmount().compareTo(expectedPrice) < 0) {
            logger.warn("Valor pago ({}) inferior ao esperado ({}) para pagamento {} (plano {} meses).",
                    payment.getTransactionAmount(), expectedPrice, paymentIdStr, months);
            return;
        }

        User user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            me.printweb.model.UserSubscriptions subs = user.getUserSubscriptions();
            if (subs == null) {
                subs = new me.printweb.model.UserSubscriptions(user);
                user.setUserSubscriptions(subs);
            }

            subs.setPremium(true);
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime expiresAt = subs.getSubscriptionExpiresAt();
            if (expiresAt == null || expiresAt.isBefore(now)) {
                expiresAt = now;
            }
            subs.setSubscriptionExpiresAt(expiresAt.plusMonths(months));
            userRepository.save(user);

            PaymentHistory history = new PaymentHistory();
            history.setPaymentId(paymentIdStr);
            history.setUser(user);
            history.setMonths(months);
            history.setProcessedAt(LocalDateTime.now());
            paymentHistoryRepository.save(history);
            logger.info("Usuário {} recebeu +{} meses de Premium!", user.getEmail(), months);
        }
    }
}
