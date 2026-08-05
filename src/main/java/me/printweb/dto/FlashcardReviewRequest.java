package me.printweb.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class FlashcardReviewRequest {
    @NotNull(message = "A nota (quality) não pode ser nula.")
    @Min(value = 0, message = "A nota mínima é 0 (Blackout).")
    @Max(value = 5, message = "A nota máxima é 5 (Perfeito).")
    private Integer quality;

    public Integer getQuality() { return quality; }
    public void setQuality(Integer quality) { this.quality = quality; }
}
