package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PdfRequest(
        @NotBlank(message = "O título é obrigatório.")
        @Size(max = 255, message = "O título deve ter no máximo 255 caracteres.")
        String title,

        @NotBlank(message = "O conteúdo HTML é obrigatório.")
        @Size(max = 8_000_000, message = "O documento excede o tamanho máximo permitido.")
        String htmlContent,
        
        String theme,
        String format
) {}
