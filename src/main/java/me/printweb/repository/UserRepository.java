package me.printweb.repository;

import me.printweb.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByResetCode(String resetCode);

    @Query(value = "SELECT * FROM users WHERE email = ?1", nativeQuery = true)
    Optional<User> findByEmailIncludingDeleted(String email);

    @Modifying
    @Transactional
    @Query(value = "UPDATE users SET email = CONCAT('anon_', id), username = 'Deleted User', password = '', reset_code = NULL, verification_code = NULL WHERE deleted_at IS NOT NULL AND deleted_at < ?1 AND email NOT LIKE 'anon_%'", nativeQuery = true)
    int anonymizeDeletedUsers(LocalDateTime cutoffDate);

    @Query(value = "SELECT COUNT(*) FROM users WHERE deleted_at IS NOT NULL", nativeQuery = true)
    long countUsersInQuarantine();

    long countByDeletedAtIsNotNull();


}
