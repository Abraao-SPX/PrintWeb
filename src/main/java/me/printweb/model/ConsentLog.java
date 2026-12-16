package me.printweb.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "consent_logs")
public class ConsentLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ip_address", nullable = false)
    private String ipAddress;

    @Column(name = "user_agent", length = 1000)
    private String userAgent;
    
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user; // Pode ser nulo se o usuário não estiver logado

    @Column(name = "consent_type", nullable = false)
    private String consentType; // ex: "COOKIES_ESSENTIAL", "COOKIES_ANALYTICS", "TERMS_OF_SERVICE"

    @Column(name = "consent_version")
    private String consentVersion; // ex: "v1.0"

    @Column(name = "consented_at", nullable = false)
    private LocalDateTime consentedAt;

    public ConsentLog() {
    }

    public ConsentLog(String ipAddress, String userAgent, User user, String consentType, String consentVersion, LocalDateTime consentedAt) {
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
        this.user = user;
        this.consentType = consentType;
        this.consentVersion = consentVersion;
        this.consentedAt = consentedAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getConsentType() { return consentType; }
    public void setConsentType(String consentType) { this.consentType = consentType; }

    public String getConsentVersion() { return consentVersion; }
    public void setConsentVersion(String consentVersion) { this.consentVersion = consentVersion; }
    
    public LocalDateTime getConsentedAt() { return consentedAt; }
    public void setConsentedAt(LocalDateTime consentedAt) { this.consentedAt = consentedAt; }
}
