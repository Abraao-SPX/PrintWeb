package me.printweb.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;

public record AuthResponse(String message, @JsonIgnore String accessToken, String tokenType, String expiresIn) {}
