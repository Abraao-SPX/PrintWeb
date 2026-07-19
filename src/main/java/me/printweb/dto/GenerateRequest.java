package me.printweb.dto;

import lombok.Data;

@Data
public class GenerateRequest {
    private String notes;
    private String theme;
    private String promptTemplate;
}
