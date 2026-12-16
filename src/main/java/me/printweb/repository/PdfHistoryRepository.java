package me.printweb.repository;

import me.printweb.model.PdfHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface PdfHistoryRepository extends JpaRepository<PdfHistory, Long> {
    Page<PdfHistory> findByUserIdOrderByUpdatedAtDesc(Long userId, Pageable pageable);
    List<PdfHistory> findByUserId(Long userId);
    Optional<PdfHistory> findByIdAndUserId(Long id, Long userId);
    Optional<PdfHistory> findByPublicTokenAndIsPublicTrue(String publicToken);

    @Modifying
    @Transactional
    @Query("UPDATE PdfHistory p SET p.isPublic = false WHERE p.user.id = :userId AND p.isPublic = true")
    int unpublishAllByUserId(@Param("userId") Long userId);
}
