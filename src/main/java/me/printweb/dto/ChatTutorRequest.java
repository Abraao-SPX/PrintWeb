package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChatTutorRequest {
    
    @NotBlank(message = "A pergunta não pode estar vazia.")
    @Size(max = 1000, message = "A pergunta não pode exceder 1000 caracteres.")
    private String question;
    
    @NotBlank(message = "O contexto do documento não pode estar vazio.")
    @Size(max = 20000, message = "O contexto não pode exceder 20000 caracteres.")
    private String documentContext;

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getDocumentContext() {
        return documentContext;
    }

    public void setDocumentContext(String documentContext) {
        this.documentContext = documentContext;
    }
}
