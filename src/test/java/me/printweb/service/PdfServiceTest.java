package me.printweb.service;

import me.printweb.dto.PdfRequest;
import me.printweb.model.PdfHistory;
import me.printweb.model.User;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PdfServiceTest {

    @Mock
    private PdfHistoryRepository pdfRepository;

    @Mock
    private UserRepository userRepository;

    private PdfService pdfService;
    private User user;

    @BeforeEach
    void setUp() {
        pdfService = new PdfService(pdfRepository, userRepository);
        user = new User("usuario", "usuario@example.com", "senha");
        user.setId(7L);
        when(pdfRepository.save(any(PdfHistory.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void shouldPreserveFormattingWhenCreatingPdf() {
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        PdfRequest request = new PdfRequest(
                "Resumo",
                "<section id=\"topico\" class=\"info\" style=\"color: blue\">Texto</section>",
                "padrao",
                "a4");

        PdfHistory created = pdfService.createPdf(7L, request);

        assertThat(created.getHtmlContent())
                .contains("<section id=\"topico\" class=\"info\" style=\"color: blue\">");
    }

    @Test
    void shouldPreserveFormattingWhenUpdatingPdf() {
        PdfHistory existing = new PdfHistory("Antigo", "<p>Antigo</p>", user);
        existing.setId(15L);
        when(pdfRepository.findById(15L)).thenReturn(Optional.of(existing));
        PdfRequest request = new PdfRequest(
                "Atualizado",
                "<article class=\"warn\" style=\"border: 1px solid red\">Novo</article>",
                "padrao",
                "a4");

        PdfHistory updated = pdfService.updatePdf(7L, 15L, request);

        assertThat(updated.getHtmlContent())
                .contains("<article class=\"warn\" style=\"border: 1px solid red\">");
    }
}
