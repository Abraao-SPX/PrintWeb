package me.printweb.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class GenerateRequest {
    @Size(max = 10000, message = "As anotações não podem exceder 10.000 caracteres.")
    private String notes;

    @Size(max = 200, message = "O tema não pode exceder 200 caracteres.")
    private String theme;

    @Size(max = 5000, message = "O template de prompt não pode exceder 5.000 caracteres.")
    private String promptTemplate;
}
