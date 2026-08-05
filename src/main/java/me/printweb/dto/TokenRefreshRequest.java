package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;

public record TokenRefreshRequest(
        @NotBlank(message = "O Refresh Token é obrigatório")
        String refreshToken
) {}
