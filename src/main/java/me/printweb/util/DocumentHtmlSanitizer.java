package me.printweb.util;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.safety.Safelist;

import java.util.Locale;
import java.util.Set;

/**
 * Centraliza a política de sanitização do HTML usado nos documentos.
 */
public final class DocumentHtmlSanitizer {

    private static final int MAX_DATA_IMAGE_LENGTH = 5_600_000;
    private static final Set<String> ALLOWED_DATA_IMAGE_PREFIXES = Set.of(
            "data:image/png;base64,",
            "data:image/jpeg;base64,",
            "data:image/gif;base64,",
            "data:image/webp;base64,");

    private static final Safelist DOCUMENT_SAFELIST = Safelist.relaxed()
            .addTags(
                    "section", "article", "figure", "figcaption", "header", "footer",
                    "main", "nav", "aside", "details", "summary", "mark",
                    "input", "svg", "line")
            .addAttributes(":all", "class", "id", "style")
            .addAttributes("div", "data-pagebreak")
            .addAttributes("input", "type", "checked", "disabled")
            .addAttributes("svg", "data-from", "data-to", "viewBox")
            .addAttributes("line", "x1", "y1", "x2", "y2", "stroke", "stroke-width", "stroke-dasharray")
            .addProtocols("img", "src", "data");

    private DocumentHtmlSanitizer() {
    }

    public static String sanitize(String html) {
        if (html == null) {
            return "";
        }

        Document document = Jsoup.parseBodyFragment(html);
        document.select("input").forEach(input -> {
            if (!"checkbox".equalsIgnoreCase(input.attr("type"))) {
                input.remove();
            }
        });
        document.select("img[src]").forEach(image -> {
            String src = image.attr("src");
            if (src.regionMatches(true, 0, "data:", 0, 5) && !isAllowedDataImage(src)) {
                image.removeAttr("src");
            }
        });
        return Jsoup.clean(document.body().html(), DOCUMENT_SAFELIST);
    }

    private static boolean isAllowedDataImage(String src) {
        if (src.length() > MAX_DATA_IMAGE_LENGTH) {
            return false;
        }
        String normalized = src.toLowerCase(Locale.ROOT);
        return ALLOWED_DATA_IMAGE_PREFIXES.stream().anyMatch(normalized::startsWith);
    }

    public static boolean hasMinimumVisualComponents(String html) {
        if (html == null || html.isBlank()) {
            return false;
        }

        var document = Jsoup.parseBodyFragment(html);
        int componentTypes = 0;
        String[] selectors = { ".info", ".what", ".warn", ".crit", "table.lines", "blockquote" };
        for (String selector : selectors) {
            if (!document.select(selector).isEmpty()) {
                componentTypes++;
            }
        }
        return componentTypes >= 2;
    }
}
