package me.printweb.repository;

import me.printweb.model.UserSubscriptions;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

@Repository
public interface UserSubscriptionsRepository extends JpaRepository<UserSubscriptions, Long> {
    long countByIsPremiumTrue();
}
