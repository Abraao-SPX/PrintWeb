package me.printweb.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank(message = "O e-mail é obrigatório.")
        @Email(message = "Formato de e-mail inválido.")
        String email,

        @NotBlank(message = "O código de verificação é obrigatório.")
        String code,

        @NotBlank(message = "A nova senha é obrigatória.")
        @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres.")
        @jakarta.validation.constraints.Pattern(
            regexp = "^(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9]).{8,}$", 
            message = "A senha deve conter pelo menos uma letra maiúscula, um número e um caractere especial."
        )
        String newPassword,

        @NotBlank(message = "A confirmação de senha é obrigatória.")
        String confirmPassword
) {}
