package me.printweb.service;

import me.printweb.dto.PdfRequest;
import me.printweb.model.PdfHistory;
import me.printweb.model.User;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Service
public class PdfService {

    private final PdfHistoryRepository pdfRepository;
    private final UserRepository userRepository;

    public PdfService(PdfHistoryRepository pdfRepository, UserRepository userRepository) {
        this.pdfRepository = pdfRepository;
        this.userRepository = userRepository;
    }

    public PdfHistory createPdf(Long userId, PdfRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuário não encontrado"));

        String safeHtml = request.htmlContent() != null ? Jsoup.clean(request.htmlContent(), Safelist.relaxed()) : "";
        PdfHistory newPdf = new PdfHistory(request.title(), safeHtml, user);
        newPdf.setTheme(request.theme());
        newPdf.setFormat(request.format());
        return pdfRepository.save(newPdf);
    }

    public Page<PdfHistory> getPdfsByUser(Long userId, Pageable pageable) {
        return pdfRepository.findByUserIdOrderByUpdatedAtDesc(userId, pageable);
    }

    public PdfHistory getPdfById(Long userId, Long pdfId) {
        PdfHistory pdf = pdfRepository.findById(pdfId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: PDF não encontrado"));

        if (!pdf.getUser().getId().equals(userId)) {
            throw new RuntimeException("NOT_FOUND: PDF não encontrado no histórico deste usuário.");
        }
        return pdf;
    }

    public void deletePdf(Long userId, Long pdfId) {
        PdfHistory pdf = getPdfById(userId, pdfId);
        pdfRepository.delete(pdf);
    }

    public PdfHistory updatePdf(Long userId, Long pdfId, PdfRequest request) {
        PdfHistory pdf = getPdfById(userId, pdfId);

        if (request.title() != null && !request.title().isBlank()) {
            pdf.setTitle(request.title());
        }
        if (request.htmlContent() != null) {
            pdf.setHtmlContent(Jsoup.clean(request.htmlContent(), Safelist.relaxed()));
        }
        if (request.theme() != null) {
            pdf.setTheme(request.theme());
        }
        if (request.format() != null) {
            pdf.setFormat(request.format());
        }

        return pdfRepository.save(pdf);
    }

    public PdfHistory togglePublic(Long userId, Long pdfId) {
        PdfHistory pdf = getPdfById(userId, pdfId);
        pdf.setPublic(!pdf.isPublic());
        return pdfRepository.save(pdf);
    }

    public PdfHistory getPublicPdf(String publicToken) {
        return pdfRepository.findByPublicTokenAndIsPublicTrue(publicToken)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Documento público não encontrado ou inválido."));
    }
}
