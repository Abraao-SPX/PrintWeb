package me.printweb.util;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

/**
 * Centraliza a política de sanitização do HTML usado nos documentos.
 */
public final class DocumentHtmlSanitizer {

    private static final Safelist DOCUMENT_SAFELIST = Safelist.relaxed()
            .addTags(
                    "section", "article", "figure", "figcaption", "header", "footer",
                    "main", "nav", "aside", "details", "summary", "mark")
            .addAttributes(":all", "class", "id", "style");

    private DocumentHtmlSanitizer() {
    }

    public static String sanitize(String html) {
        return html == null ? "" : Jsoup.clean(html, DOCUMENT_SAFELIST);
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
