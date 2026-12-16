package me.printweb.repository;

import me.printweb.model.PaymentHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentHistoryRepository extends JpaRepository<PaymentHistory, Long> {
    boolean existsByPaymentId(String paymentId);
    List<PaymentHistory> findByUserIdOrderByProcessedAtDesc(Long userId);
}
