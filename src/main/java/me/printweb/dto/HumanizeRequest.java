package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class HumanizeRequest {
    @NotBlank(message = "O texto não pode estar vazio.")
    @Size(max = 15000, message = "O texto não pode exceder 15.000 caracteres.")
    private String text;

    public HumanizeRequest() {
    }

    public HumanizeRequest(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
