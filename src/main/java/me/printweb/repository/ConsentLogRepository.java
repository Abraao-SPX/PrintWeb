package me.printweb.repository;

import me.printweb.model.ConsentLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConsentLogRepository extends JpaRepository<ConsentLog, Long> {
    List<ConsentLog> findByUserId(Long userId);
    List<ConsentLog> findByUserIdOrderByConsentedAtDesc(Long userId);
    List<ConsentLog> findByIpAddress(String ipAddress);
}
