package me.printweb.dto;

public record ResetPasswordRequest(String email, String code, String newPassword, String confirmPassword) {}
