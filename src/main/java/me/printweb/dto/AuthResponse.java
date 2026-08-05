package me.printweb.dto;

public record AuthResponse(String message, String accessToken, String refreshToken, String tokenType, String expiresIn) {}
