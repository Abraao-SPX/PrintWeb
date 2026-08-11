package me.printweb.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class GenerateRequest {
    @Size(max = 10000, message = "As anotações não podem exceder 10.000 caracteres.")
    private String notes;

    @Size(max = 200, message = "O tema não pode exceder 200 caracteres.")
    private String theme;

    @Size(max = 7500, message = "O template de prompt não pode exceder 7.500 caracteres.")
    private String promptTemplate;

    @Pattern(regexp = "generate|format|flashcard|quiz", message = "O modo de IA é inválido.")
    private String mode;
}
