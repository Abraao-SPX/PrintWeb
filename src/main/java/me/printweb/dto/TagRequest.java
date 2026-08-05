package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TagRequest {
    @NotBlank(message = "O nome da tag não pode estar vazio.")
    @Size(max = 50, message = "O nome não pode exceder 50 caracteres.")
    private String name;

    @Size(max = 7, message = "A cor deve ter no máximo 7 caracteres (ex: #FFFFFF).")
    private String color;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}
