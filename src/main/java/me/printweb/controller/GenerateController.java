package me.printweb.controller;

import me.printweb.dto.GenerateRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class GenerateController {

    @PostMapping("/generate")
    public ResponseEntity<Map<String, String>> generate(@RequestBody GenerateRequest request) {
        // Placeholder implementation for Google Gemini AI
        // This makes the frontend project work without errors before the API key is integrated.
        
        String notes = request.getNotes() != null ? request.getNotes() : "";
        String theme = request.getTheme() != null ? request.getTheme() : "default";

        String mockHtml = "<div class=\"p-6\">\n" +
                "  <h1 class=\"text-2xl font-bold mb-4\">Conteúdo Gerado (Exemplo)</h1>\n" +
                "  <div class=\"info mb-4\">\n" +
                "    <span class=\"tag\">Aviso</span>\n" +
                "    Este é um conteúdo de exemplo porque a integração com a API Gemini ainda será feita.\n" +
                "  </div>\n" +
                "  <p class=\"mb-2\"><strong>Suas anotações foram:</strong> " + notes + "</p>\n" +
                "  <p><strong>Tema selecionado:</strong> " + theme + "</p>\n" +
                "</div>";

        return ResponseEntity.ok(Map.of("htmlContent", mockHtml));
    }
}
