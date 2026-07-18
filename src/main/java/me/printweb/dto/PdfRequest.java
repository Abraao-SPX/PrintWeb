package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;

public record PdfRequest(
        @NotBlank(message = "O título é obrigatório.")
        String title,

        @NotBlank(message = "O conteúdo HTML é obrigatório.")
        String htmlContent,
        
        String theme,
        String format
) {}
