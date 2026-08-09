package me.printweb.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_subscriptions")
public class UserSubscriptions {

    @Id
    @Column(name = "user_id")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @Column(name = "is_premium", nullable = false)
    private boolean isPremium = false;

    @Column(name = "mp_subscription_id")
    private String mpSubscriptionId;

    @Column(name = "mp_payer_id")
    private String mpPayerId;

    @Column(name = "subscription_expires_at")
    private LocalDateTime subscriptionExpiresAt;

    public UserSubscriptions() {
    }

    public UserSubscriptions(User user) {
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public boolean isPremium() {
        if (!isPremium) return false;
        if (subscriptionExpiresAt != null && subscriptionExpiresAt.isBefore(LocalDateTime.now())) {
            return false;
        }
        return true;
    }

    public void setPremium(boolean premium) {
        isPremium = premium;
    }

    public String getMpSubscriptionId() {
        return mpSubscriptionId;
    }

    public void setMpSubscriptionId(String mpSubscriptionId) {
        this.mpSubscriptionId = mpSubscriptionId;
    }

    public String getMpPayerId() {
        return mpPayerId;
    }

    public void setMpPayerId(String mpPayerId) {
        this.mpPayerId = mpPayerId;
    }

    public LocalDateTime getSubscriptionExpiresAt() {
        return subscriptionExpiresAt;
    }

    public void setSubscriptionExpiresAt(LocalDateTime subscriptionExpiresAt) {
        this.subscriptionExpiresAt = subscriptionExpiresAt;
    }
}
