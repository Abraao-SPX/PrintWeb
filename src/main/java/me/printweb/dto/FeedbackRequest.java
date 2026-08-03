package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class FeedbackRequest {

    @Size(max = 50, message = "O tipo não pode exceder 50 caracteres.")
    private String type; // SUGGESTION, ERROR, OTHER

    @Size(max = 255, message = "O e-mail não pode exceder 255 caracteres.")
    private String userEmail;

    @NotBlank(message = "A mensagem é obrigatória.")
    @Size(max = 5000, message = "A mensagem não pode exceder 5.000 caracteres.")
    private String message;

    // Getters and Setters

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
