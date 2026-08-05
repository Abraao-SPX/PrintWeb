package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class GeneratePartialRequest {
    
    @NotBlank(message = "O texto base não pode estar vazio.")
    @Size(max = 2000, message = "O texto não pode exceder 2000 caracteres.")
    private String text;

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
