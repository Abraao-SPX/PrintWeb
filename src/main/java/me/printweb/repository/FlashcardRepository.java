package me.printweb.repository;

import me.printweb.model.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, Long> {
    Page<Flashcard> findByUserIdOrderByNextReviewAsc(Long userId, Pageable pageable);

    @Query("SELECT f FROM Flashcard f WHERE f.user.id = :userId AND f.nextReview <= :now ORDER BY f.nextReview ASC")
    Page<Flashcard> findDueFlashcards(@Param("userId") Long userId, @Param("now") LocalDateTime now, Pageable pageable);

    List<Flashcard> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Flashcard> findByIdAndUserId(Long id, Long userId);
}
