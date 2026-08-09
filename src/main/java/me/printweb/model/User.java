package me.printweb.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
@SQLDelete(sql = "UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id=?")
@SQLRestriction("deleted_at IS NULL")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role = "user";

    @JsonIgnore
    @Column(name = "reset_code")
    private String resetCode;

    @JsonIgnore
    @Column(name = "reset_expires")
    private LocalDateTime resetExpires;

    @JsonIgnore
    @Column(name = "reset_attempts")
    private Integer resetAttempts = 0;

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PdfHistory> pdfs = new ArrayList<>();

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;

    @JsonIgnore
    @Column(name = "verification_code")
    private String verificationCode;

    @JsonIgnore
    @Column(name = "verification_attempts")
    private Integer verificationAttempts = 0;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private UserAiMetrics userAiMetrics;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private UserSubscriptions userSubscriptions;

    public User() {
    }

    public User(String username, String email, String password) {
        this.username = username;
        this.email = email;
        this.password = password;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getResetCode() {
        return resetCode;
    }

    public void setResetCode(String resetCode) {
        this.resetCode = resetCode;
    }

    public LocalDateTime getResetExpires() {
        return resetExpires;
    }

    public void setResetExpires(LocalDateTime resetExpires) {
        this.resetExpires = resetExpires;
    }

    public Integer getResetAttempts() {
        return resetAttempts == null ? 0 : resetAttempts;
    }

    public void setResetAttempts(Integer resetAttempts) {
        this.resetAttempts = resetAttempts;
    }

    public List<PdfHistory> getPdfs() {
        return pdfs;
    }

    public void setPdfs(List<PdfHistory> pdfs) {
        this.pdfs.clear();
        if (pdfs != null) {
            this.pdfs.addAll(pdfs);
        }
    }

    public boolean isEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public String getVerificationCode() {
        return verificationCode;
    }

    public void setVerificationCode(String verificationCode) {
        this.verificationCode = verificationCode;
    }

    public Integer getVerificationAttempts() {
        return verificationAttempts == null ? 0 : verificationAttempts;
    }

    public void setVerificationAttempts(Integer verificationAttempts) {
        this.verificationAttempts = verificationAttempts;
    }

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }

    public UserAiMetrics getUserAiMetrics() {
        return userAiMetrics;
    }

    public void setUserAiMetrics(UserAiMetrics userAiMetrics) {
        this.userAiMetrics = userAiMetrics;
        if (userAiMetrics != null) userAiMetrics.setUser(this);
    }

    public UserSubscriptions getUserSubscriptions() {
        return userSubscriptions;
    }

    public void setUserSubscriptions(UserSubscriptions userSubscriptions) {
        this.userSubscriptions = userSubscriptions;
        if (userSubscriptions != null) userSubscriptions.setUser(this);
    }
}
