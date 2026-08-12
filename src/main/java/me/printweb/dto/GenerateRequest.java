package me.printweb.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class GenerateRequest {
    @Size(max = 10000, message = "As anotações não podem exceder 10.000 caracteres.")
    private String notes;

    @Size(max = 200, message = "O tema não pode exceder 200 caracteres.")
    private String theme;

    @Size(max = 7500, message = "O template de prompt não pode exceder 7.500 caracteres.")
    private String promptTemplate;

    @Pattern(regexp = "generate|format|flashcard|quiz", message = "O modo de IA é inválido.")
    private String mode;

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getPromptTemplate() {
        return promptTemplate;
    }

    public void setPromptTemplate(String promptTemplate) {
        this.promptTemplate = promptTemplate;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }
}
