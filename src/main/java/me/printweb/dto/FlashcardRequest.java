package me.printweb.dto;

import jakarta.validation.constraints.NotBlank;

public class FlashcardRequest {
    @NotBlank(message = "A frente do cartão não pode estar vazia.")
    private String front;

    @NotBlank(message = "O verso do cartão não pode estar vazio.")
    private String back;

    private Long pdfHistoryId; // Opcional, para atrelar a um documento

    public String getFront() { return front; }
    public void setFront(String front) { this.front = front; }
    public String getBack() { return back; }
    public void setBack(String back) { this.back = back; }
    public Long getPdfHistoryId() { return pdfHistoryId; }
    public void setPdfHistoryId(Long pdfHistoryId) { this.pdfHistoryId = pdfHistoryId; }
}
