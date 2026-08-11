package me.printweb.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DocumentHtmlSanitizerTest {

    @Test
    void shouldPreserveDocumentFormattingAndHtml5Tags() {
        String html = """
                <section id="resumo" class="info destaque" style="color: #0f172a">
                    <details class="topico"><summary>Resumo</summary><mark>Importante</mark></details>
                </section>
                """;

        String sanitized = DocumentHtmlSanitizer.sanitize(html);

        assertThat(sanitized)
                .contains("<section id=\"resumo\" class=\"info destaque\" style=\"color: #0f172a\">")
                .contains("<details class=\"topico\">")
                .contains("<summary>Resumo</summary>")
                .contains("<mark>Importante</mark>");
    }

    @Test
    void shouldStillRemoveExecutableHtml() {
        String html = """
                <section class="info" onclick="alert('xss')">
                    Texto<script>alert('xss')</script>
                    <a href="javascript:alert('xss')">link</a>
                    <img src="javascript:alert('xss')" onerror="alert('xss')">
                </section>
                """;

        String sanitized = DocumentHtmlSanitizer.sanitize(html);

        assertThat(sanitized)
                .contains("class=\"info\"")
                .doesNotContain("<script", "onclick", "onerror", "javascript:");
    }

    @Test
    void shouldReturnEmptyHtmlWhenInputIsNull() {
        assertThat(DocumentHtmlSanitizer.sanitize(null)).isEmpty();
    }

    @Test
    void shouldRequireAtLeastTwoVisualComponentTypes() {
        assertThat(DocumentHtmlSanitizer.hasMinimumVisualComponents(
                "<div class=\"info\">Dica</div><table class=\"lines\"><tr><td>Dado</td></tr></table>"))
                .isTrue();

        assertThat(DocumentHtmlSanitizer.hasMinimumVisualComponents(
                "<div class=\"warn\">Um aviso</div><div class=\"warn\">Outro aviso</div>"))
                .isFalse();

        assertThat(DocumentHtmlSanitizer.hasMinimumVisualComponents("<h1>Título</h1><p>Texto comum</p>"))
                .isFalse();
    }
}
