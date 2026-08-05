package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class FolderRequest {
    @NotBlank(message = "O nome da pasta não pode estar vazio.")
    @Size(max = 100, message = "O nome não pode exceder 100 caracteres.")
    private String name;

    @Size(max = 7, message = "A cor deve ter no máximo 7 caracteres (ex: #FFFFFF).")
    private String color;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}
