package me.printweb.dto;

public record AuthResponse(String message, String accessToken, String tokenType, String expiresIn) {}
