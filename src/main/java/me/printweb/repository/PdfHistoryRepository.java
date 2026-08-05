package me.printweb.repository;

import me.printweb.model.PdfHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;

@Repository
public interface PdfHistoryRepository extends JpaRepository<PdfHistory, Long> {
    Page<PdfHistory> findByUserIdOrderByUpdatedAtDesc(Long userId, Pageable pageable);
    Optional<PdfHistory> findByIdAndUserId(Long id, Long userId);
    Optional<PdfHistory> findByPublicTokenAndIsPublicTrue(String publicToken);
}
