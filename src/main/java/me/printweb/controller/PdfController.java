package me.printweb.controller;

import jakarta.validation.Valid;
import me.printweb.dto.PdfRequest;
import me.printweb.model.PdfHistory;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.service.PdfService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pdfs")
public class PdfController {

    private final PdfService pdfService;
    private final UserRepository userRepository;

    public PdfController(PdfService pdfService, UserRepository userRepository) {
        this.pdfService = pdfService;
        this.userRepository = userRepository;
    }

    private Long getAuthenticatedUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("AUTH_ERROR: Usuário autenticado não encontrado."));
        return user.getId();
    }

    @PostMapping
    public ResponseEntity<?> createPdf(@Valid @RequestBody PdfRequest request) {
        PdfHistory newPdf = pdfService.createPdf(getAuthenticatedUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "PDF salvo no histórico com sucesso!",
                "pdf", toDto(newPdf)
        ));
    }

    @GetMapping
    public ResponseEntity<?> listPdfs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PdfHistory> pdfs = pdfService.getPdfsByUser(getAuthenticatedUserId(), pageable);
        
        // Retorna Page<Map> para o Spring Data serializar com as propriedades de paginação
        return ResponseEntity.ok(pdfs.map(this::toDto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPdf(@PathVariable Long id) {
        PdfHistory pdf = pdfService.getPdfById(getAuthenticatedUserId(), id);
        // Usa HashMap em vez de Map.of() para lidar com valores potencialmente nulos
        Map<String, Object> response = new HashMap<>();
        response.put("id", pdf.getId());
        response.put("title", pdf.getTitle());
        response.put("htmlContent", pdf.getHtmlContent());
        response.put("theme", pdf.getTheme());
        response.put("format", pdf.getFormat());
        response.put("isPublic", pdf.isPublic());
        response.put("publicToken", pdf.getPublicToken());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePdf(@PathVariable Long id, @Valid @RequestBody PdfRequest request) {
        PdfHistory updatedPdf = pdfService.updatePdf(getAuthenticatedUserId(), id, request);
        return ResponseEntity.ok(Map.of(
                "message", "PDF atualizado no histórico com sucesso!",
                "pdf", toDto(updatedPdf)
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePdf(@PathVariable Long id) {
        pdfService.deletePdf(getAuthenticatedUserId(), id);
        return ResponseEntity.ok(Map.of("message", "PDF excluído do histórico com sucesso!"));
    }

    @PostMapping("/{id}/toggle-public")
    public ResponseEntity<?> togglePublic(@PathVariable Long id) {
        PdfHistory pdf = pdfService.togglePublic(getAuthenticatedUserId(), id);
        return ResponseEntity.ok(Map.of(
            "message", pdf.isPublic() ? "Link público gerado." : "Documento tornado privado.",
            "isPublic", pdf.isPublic(),
            "publicToken", pdf.getPublicToken()
        ));
    }

    @GetMapping("/public/{token}")
    public ResponseEntity<?> getPublicPdf(@PathVariable String token) {
        try {
            PdfHistory pdf = pdfService.getPublicPdf(token);
            Map<String, Object> response = new HashMap<>();
            response.put("id", pdf.getId());
            response.put("title", pdf.getTitle());
            response.put("htmlContent", pdf.getHtmlContent());
            response.put("theme", pdf.getTheme());
            response.put("format", pdf.getFormat());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    private Map<String, Object> toDto(PdfHistory pdf) {
        return Map.of(
                "id", pdf.getId(),
                "title", pdf.getTitle()
        );
    }


}
