package me.printweb.repository;

import me.printweb.model.UserAiMetrics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserAiMetricsRepository extends JpaRepository<UserAiMetrics, Long> {
}
