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
    void shouldPreserveInteractiveDocumentComponents() {
        String html = """
                <div style="border: 1px solid #ddd"><h3>Resumo</h3><p>Conteúdo</p></div>
                <ul><li><input type="checkbox" checked style="margin-right: 8px"> Tarefa</li></ul>
                <div class="resizable-img-container img-left" style="width: 320px">
                    <img src="data:image/png;base64,iVBORw0KGgo=" alt="Imagem">
                </div>
                <svg class="mindmap-connector" data-from="origem" data-to="destino">
                    <line x1="10" y1="20" x2="30" y2="40" stroke="#0284c7" stroke-width="3"></line>
                </svg>
                """;

        String sanitized = DocumentHtmlSanitizer.sanitize(html);

        assertThat(sanitized)
                .contains("style=\"border: 1px solid #ddd\"")
                .contains("type=\"checkbox\"")
                .contains("checked")
                .contains("src=\"data:image/png;base64,iVBORw0KGgo=\"")
                .contains("class=\"mindmap-connector\"")
                .contains("data-from=\"origem\"")
                .contains("stroke-width=\"3\"");
    }

    @Test
    void shouldRejectUnsupportedDataImagesAndNonCheckboxInputs() {
        String html = """
                <img src="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=">
                <input type="text" value="não permitido">
                """;

        String sanitized = DocumentHtmlSanitizer.sanitize(html);

        assertThat(sanitized)
                .doesNotContain("data:image/svg+xml", "type=\"text\"");
    }

    @Test
    void shouldPreserveManualPageBreaksWithoutExecutableControls() {
        String sanitized = DocumentHtmlSanitizer.sanitize(
                "<p>Antes</p><div class=\"pagebreak\" data-pagebreak=\"true\" onclick=\"alert(1)\"></div><p>Depois</p>");
        assertThat(sanitized).contains("data-pagebreak=\"true\"", "class=\"pagebreak\"")
                .doesNotContain("onclick");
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
