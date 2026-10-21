import DOMPurify from "dompurify";

export const PRINT_FONT_URL = "https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Fira+Code:wght@300..700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap";

export const getPrintCss = (landscape = false) => `
  @page { size: A4 ${landscape ? "landscape" : "portrait"}; margin: 10mm 12mm 8mm 12mm; }
  @media print {
    html, body, #editor-content {
      width: 100% !important; max-width: 100% !important;
      height: auto !important; min-height: 0 !important;
      margin: 0 !important; padding: 0 !important;
      overflow: visible !important; display: block !important;
      background: white !important; box-shadow: none !important; border: none !important;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    *, *::before, *::after { box-sizing: border-box; }
    body { overflow-wrap: anywhere; }

    /* Cabeçalhos nunca ficam órfãos no fim da página e evitam quebra interna */
    h1, h2, h3, h4, h5, h6 {
      break-after: avoid !important;
      page-break-after: avoid !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    /* Parágrafos e listas controlam órfãos e viúvas */
    p, li {
      orphans: 2;
      widows: 2;
    }
    ul, ol {
      orphans: 2;
      widows: 2;
    }
    p, li, ul, ol {
      break-inside: auto;
      page-break-inside: auto;
      overflow: visible !important;
      max-width: 100% !important;
    }

    /* Caixas evitam quebra no meio, a menos que o bloco seja maior que uma página inteira */
    .info, .warn, .crit, .card, .what, blockquote, .codewrap {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      overflow: visible !important;
      max-width: 100% !important;
      height: auto !important;
      max-height: none !important;
      box-sizing: border-box !important;
    }

    /* Tabelas e linhas de tabela nunca quebram ao meio */
    table {
      width: 100% !important;
      table-layout: fixed;
      break-inside: auto !important;
      page-break-inside: auto !important;
      border-collapse: collapse !important;
      overflow: visible !important;
      max-width: 100% !important;
    }
    tbody { break-inside: auto !important; page-break-inside: auto !important; }
    thead { display: table-header-group; }
    tfoot { display: table-footer-group; }
    tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    th, td {
      overflow-wrap: anywhere;
      white-space: normal !important;
    }

    /* Código pré-formatado e quebras */
    pre, .codewrap, pre code {
      white-space: pre-wrap !important;
      overflow-wrap: anywhere !important;
      word-break: break-word !important;
      overflow: visible !important;
    }

    /* Imagens e mídias */
    img, figure, .resizable-img-container {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    img, svg { max-width: 100% !important; }
    img { height: auto !important; max-height: ${landscape ? 175 : 262}mm; object-fit: contain; }
    .resizable-img-container { height: auto !important; overflow: visible !important; resize: none !important; }

    /* Quebras de página deliberadas */
    .pagebreak {
      break-before: page !important;
      page-break-before: always !important;
      display: block !important;
      height: 0 !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      visibility: hidden !important;
    }
    ${landscape ? "" : '.pagebreak:not([data-pagebreak="true"]) { display: none !important; }'}
    .pagebreak > *, #page-guides-container, .a4-collision-badge, .a4-page-boundary,
    #floating-toolbar, .mindmap-handles { display: none !important; }
    .a4-collision-warning { outline: none !important; }

    /* Flashcards em Impressão A4 / PDF */
    .flashcard-container {
      display: grid !important;
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 8mm !important;
      padding: 0 !important;
      margin: 12px 0 !important;
    }
    .flashcard {
      height: auto !important;
      min-height: 48mm !important;
      perspective: none !important;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      margin-bottom: 6mm !important;
      border: 1px solid #cbd5e1 !important;
      border-radius: 6px !important;
      background: #ffffff !important;
      box-shadow: none !important;
      cursor: default !important;
    }
    .flashcard-inner {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      transform: none !important;
      transform-style: flat !important;
      box-shadow: none !important;
      display: flex !important;
      flex-direction: column !important;
    }
    .flashcard.flipped .flashcard-inner,
    .flashcard[data-flipped="true"] .flashcard-inner {
      transform: none !important;
    }
    .flashcard-front, .flashcard-back {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      transform: none !important;
      backface-visibility: visible !important;
      -webkit-backface-visibility: visible !important;
      padding: 8px 12px !important;
      box-sizing: border-box !important;
      text-align: left !important;
      display: block !important;
    }
    .flashcard-front {
      background-color: #f8fafc !important;
      border: none !important;
      border-bottom: 1px dashed #cbd5e1 !important;
      border-radius: 6px 6px 0 0 !important;
      color: #1e293b !important;
    }
    .flashcard-front::before {
      content: "PERGUNTA:" !important;
      position: static !important;
      font-size: 9px !important;
      font-weight: 700 !important;
      letter-spacing: 0.05em !important;
      color: #0284c7 !important;
      display: block !important;
      margin-bottom: 3px !important;
      opacity: 1 !important;
    }
    .flashcard-back {
      background-color: #ffffff !important;
      border: none !important;
      border-radius: 0 0 6px 6px !important;
      color: #0f172a !important;
    }
    .flashcard-back::before {
      content: "RESPOSTA:" !important;
      position: static !important;
      font-size: 9px !important;
      font-weight: 700 !important;
      letter-spacing: 0.05em !important;
      color: #10b981 !important;
      display: block !important;
      margin-bottom: 3px !important;
      opacity: 1 !important;
    }
    .flashcard-text {
      font-size: 10pt !important;
      font-weight: 500 !important;
      line-height: 1.35 !important;
    }

    /* Marca d'água para usuários gratuitos */
    body.free-watermark::after, .free-watermark .pagedjs_page::after {
      content: "PRINTWEB";
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-45deg);
      font-size: 140px;
      font-weight: 900;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: rgba(0, 0, 0, 0.06);
      z-index: 9999;
      pointer-events: none;
      white-space: nowrap;
    }
  }
`;

function isBlankParagraph(el: Element): boolean {
  if (el.tagName !== "P") return false;
  if (el.querySelector("img, svg, canvas, iframe, video, audio, input, hr, table, math, object, embed")) {
    return false;
  }
  const text = (el.textContent || "").replace(/[\s\u00a0\u200b\ufeff]+/g, "");
  return text.length === 0;
}

// Export a copy; never modify the saved HTML. Explicit editor breaks remain opt-in.
export function preparePrintContent(html: string, landscape = false, _watermark = false): string {
  const doc = new DOMParser().parseFromString(DOMPurify.sanitize(html), "text/html");
  doc.querySelectorAll("style, #page-guides-container, #floating-toolbar, .mindmap-handles, .a4-collision-badge, .pagebreak-del, .pagebreak-label").forEach(el => el.remove());
  doc.querySelectorAll(".a4-collision-warning").forEach(el => el.classList.remove("a4-collision-warning"));

  // Elimina quebras artificiais não intencionais em modo retrato
  doc.querySelectorAll(".pagebreak button").forEach(el => el.remove());
  doc.querySelectorAll(".pagebreak").forEach(el => {
    const keepBreak = landscape || el.getAttribute("data-pagebreak") === "true";
    const hasContent = (el.textContent || "").trim() || el.querySelector("img, svg, table, input, hr, math, video, audio");
    if (hasContent) {
      // Imported HTML may use pagebreak as a wrapper, not just an empty marker.
      // Keep its content even when automatic pagination discards the break.
      if (keepBreak) {
        const marker = doc.createElement("div");
        marker.className = "pagebreak";
        marker.setAttribute("data-pagebreak", "true");
        el.before(marker);
      }
      el.classList.remove("pagebreak");
      el.removeAttribute("data-pagebreak");
    } else if (!keepBreak) {
      el.remove();
    } else {
      el.replaceChildren();
    }
  });

  // Elimina parágrafos <p><br></p> vazios/desnecessários que causam páginas em branco
  doc.querySelectorAll("p").forEach(el => {
    if (isBlankParagraph(el)) el.remove();
  });
  doc.querySelectorAll("body > br, .pagebreak + br").forEach(el => el.remove());

  // Elimina quebras vazias, quebras no início/fim e quebras duplicadas
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let hasContent = false;
  let pendingBreak: Element | null = null;
  const emptyBreaks: Element[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.ELEMENT_NODE && (node as Element).matches(".pagebreak")) {
      const marker = node as Element;
      if (!hasContent || pendingBreak) {
        emptyBreaks.push(marker);
      } else {
        pendingBreak = marker;
      }
    } else if (
      (node.nodeType === Node.TEXT_NODE && (node.textContent || "").replace(/[\s\u00a0\u200b\ufeff]+/g, "").length > 0) ||
      (node.nodeType === Node.ELEMENT_NODE && (node as Element).matches("img, svg, input, hr, canvas, table, math, iframe, video, audio"))
    ) {
      hasContent = true;
      pendingBreak = null;
    }
  }

  pendingBreak?.remove();
  emptyBreaks.forEach(el => el.remove());

  return doc.body.innerHTML;
}

export function buildPrintDocument(options: { title: string; css: string; html: string; landscape?: boolean; watermark?: boolean }) {
  const title = options.title.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
    <title>${title}</title><link rel="stylesheet" href="${PRINT_FONT_URL}">
    <style>${options.css}
      @media screen { body { box-sizing: content-box; width: ${options.landscape ? 273 : 186}mm; max-width: none; margin: 0 auto; padding: 10mm 12mm 8mm 12mm; } }
      ${getPrintCss(options.landscape)}
    </style></head><body class="${options.watermark ? "free-watermark" : ""}">${preparePrintContent(options.html, options.landscape, options.watermark)}</body></html>`;
}
