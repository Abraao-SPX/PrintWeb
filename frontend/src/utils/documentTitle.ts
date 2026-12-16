export const DEFAULT_PDF_TITLE = "Manual do PrintWeb";
export const DEFAULT_MINDMAP_TITLE = "Mapa Mental - React Hooks";

const GENERIC_DOCUMENT_TITLES = new Set([
  "manual do printweb",
  "nova ficha de estudos",
  "novo mapa mental",
  "ficha de estudos - ciclo de krebs",
  "sem título",
  "material de estudo",
  "novo documento",
]);

const IGNORED_EXTRACTED_TITLES = new Set([
  "material de estudo",
  "mapa mental de estudo",
  "mapa mental editorial",
  "manual do printweb - como usar",
  "printweb",
]);

/**
 * Checks whether a document title is empty or matches one of the generic placeholder titles.
 */
export function isGenericDocumentTitle(title: string): boolean {
  const normalized = (title ?? "").trim().toLowerCase();
  if (!normalized) return true;
  return GENERIC_DOCUMENT_TITLES.has(normalized);
}

function cleanExtractedText(rawHtml: string): string | null {
  const withoutTags = rawHtml
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "");

  // Decode &amp; last to avoid double-unescaping entities like &amp;lt;
  const decoded = withoutTags
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");

  const collapsed = decoded.replace(/\s+/g, " ").trim().slice(0, 90).trim();
  if (!collapsed) return null;
  if (IGNORED_EXTRACTED_TITLES.has(collapsed.toLowerCase())) return null;

  return collapsed;
}

/**
 * Extracts a clean, meaningful document title from HTML content, preferring the first <h1>
 * and falling back to <title> when no useful <h1> is present.
 */
export function extractDocumentTitle(html: string): string | null {
  if (!html) return null;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Title = h1Match ? cleanExtractedText(h1Match[1]) : null;
  if (h1Title) return h1Title;

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return titleMatch ? cleanExtractedText(titleMatch[1]) : null;
}
