package me.printweb.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "user_ai_metrics")
public class UserAiMetrics {

    @Id
    @Column(name = "user_id")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @Column(name = "ai_usage_count", nullable = false)
    private Integer aiUsageCount = 0;

    @Column(name = "last_ai_usage_date")
    private LocalDate lastAiUsageDate;

    @Column(name = "premium_ai_usage_count", nullable = false)
    private Integer premiumAiUsageCount = 0;

    @Column(name = "last_premium_usage_month")
    private Integer lastPremiumUsageMonth;

    public UserAiMetrics() {
    }

    public UserAiMetrics(User user) {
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

    public Integer getAiUsageCount() {
        return aiUsageCount == null ? 0 : aiUsageCount;
    }

    public void setAiUsageCount(Integer aiUsageCount) {
        this.aiUsageCount = aiUsageCount;
    }

    public LocalDate getLastAiUsageDate() {
        return lastAiUsageDate;
    }

    public void setLastAiUsageDate(LocalDate lastAiUsageDate) {
        this.lastAiUsageDate = lastAiUsageDate;
    }

    public Integer getPremiumAiUsageCount() {
        return premiumAiUsageCount == null ? 0 : premiumAiUsageCount;
    }

    public void setPremiumAiUsageCount(Integer premiumAiUsageCount) {
        this.premiumAiUsageCount = premiumAiUsageCount;
    }

    public Integer getLastPremiumUsageMonth() {
        return lastPremiumUsageMonth;
    }

    public void setLastPremiumUsageMonth(Integer lastPremiumUsageMonth) {
        this.lastPremiumUsageMonth = lastPremiumUsageMonth;
    }
}
