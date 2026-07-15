package me.printweb.repository;

import me.printweb.model.PdfHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PdfHistoryRepository extends JpaRepository<PdfHistory, Long> {
    List<PdfHistory> findByUserId(Long userId);
}
