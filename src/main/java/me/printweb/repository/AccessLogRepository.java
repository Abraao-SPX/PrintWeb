package me.printweb.repository;

import me.printweb.model.AccessLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Repository
public interface AccessLogRepository extends JpaRepository<AccessLog, Long> {
    
    @Modifying
    @Transactional
    @Query("DELETE FROM AccessLog a WHERE a.accessedAt < :date")
    void deleteOlderThan(LocalDateTime date);
}
