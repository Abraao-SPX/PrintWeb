package me.printweb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

public class SysHealthUserDto {
    private Long id;
    private String name;
    private String username;
    private String email;
    private String role;

    @JsonProperty("premium")
    private boolean premium;

    private int aiUsageCount;
    private LocalDateTime createdAt;
    private LocalDateTime deletedAt;

    public SysHealthUserDto() {
    }

    public SysHealthUserDto(Long id, String username, String email, String role, boolean premium, int aiUsageCount, LocalDateTime createdAt, LocalDateTime deletedAt) {
        this.id = id;
        this.username = username;
        this.name = username;
        this.email = email;
        this.role = role;
        this.premium = premium;
        this.aiUsageCount = aiUsageCount;
        this.createdAt = createdAt;
        this.deletedAt = deletedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
        if (this.username == null) {
            this.username = name;
        }
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
        if (this.name == null) {
            this.name = username;
        }
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public boolean isPremium() {
        return premium;
    }

    public void setPremium(boolean premium) {
        this.premium = premium;
    }

    public int getAiUsageCount() {
        return aiUsageCount;
    }

    public void setAiUsageCount(int aiUsageCount) {
        this.aiUsageCount = aiUsageCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }
}
