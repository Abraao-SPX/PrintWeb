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

    public String createPaymentPreference(User user, int months) {
        try {
            PreferenceClient client = new PreferenceClient();

            String title = "PrintWeb Premium - " + months + (months == 1 ? " Mês" : " Meses");
            BigDecimal price;
            
            switch (months) {
                case 1:
                    price = new BigDecimal("9.90");
                    break;
                case 3:
                    price = new BigDecimal("25.90");
                    break;
                case 6:
                    price = new BigDecimal("49.90");
                    break;
                case 12:
                    price = new BigDecimal("89.90");
                    break;
                default:
                    throw new IllegalArgumentException("Plano inválido");
            }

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
        String paymentIdStr = String.valueOf(payment.getId());
        if (paymentHistoryRepository.existsByPaymentId(paymentIdStr)) {
            logger.info("Pagamento {} já processado.", paymentIdStr);
            return;
        }

        String externalRef = payment.getExternalReference();
        if (externalRef != null && externalRef.contains("-")) {
            String[] parts = externalRef.split("-");
            Long userId = Long.parseLong(parts[0]);
            int months = Integer.parseInt(parts[1]);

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
}
