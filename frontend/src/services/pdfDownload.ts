import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import pagedScriptUrl from '../../node_modules/pagedjs/dist/paged.js?url';
import { getPrintCss, preparePrintContent, PRINT_FONT_URL } from './printLayout';

interface DownloadOptions {
  title: string;
  css: string;
  html: string;
  landscape: boolean;
  watermark?: boolean;
  onProgress?: (page: number, total: number) => void;
}

async function withTimeout<T>(promise: Promise<T>, milliseconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('O carregamento do PDF demorou demais. Tente novamente.')), milliseconds); }),
    ]);
  } finally { clearTimeout(timer!); }
}

/** Paginate HTML first, then capture one bounded A4 canvas at a time.
 * Never slice a screenshot of the whole document: that cuts text and exceeds
 * browser canvas limits on long study sheets. The native print action remains
 * available for searchable/vector PDF output.
 */
export async function createPdfDownload(options: DownloadOptions) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.tabIndex = -1;
  iframe.dataset.pdfExport = 'true';
  // Keep a real viewport for layout without displaying or focusing it.
  iframe.style.cssText = `position:fixed;left:-20000px;top:0;width:${options.landscape ? 1123 : 794}px;height:1123px;border:0;pointer-events:none;`;
  document.body.appendChild(iframe);
  try {
    const doc = iframe.contentDocument!;
    doc.open();
    doc.write('<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"></head><body></body></html>');
    doc.close();
    const script = doc.createElement('script');
    const scriptLoaded = new Promise<void>((resolve, reject) => {
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Não foi possível carregar o paginador.'));
    });
    script.src = pagedScriptUrl;
    doc.head.appendChild(script);

    const fontLink = doc.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = PRINT_FONT_URL;
    const fontsLoaded = new Promise<void>(resolve => {
      fontLink.onload = () => resolve();
      fontLink.onerror = () => resolve(); // Local theme fallbacks remain usable offline.
    });
    doc.head.appendChild(fontLink);
    await withTimeout(scriptLoaded, 15000);
    await withTimeout(fontsLoaded, 8000).catch(() => {});

    if (options.watermark) {
      doc.body.classList.add('free-watermark');
    }

    const content = doc.createElement('div');
    content.innerHTML = preparePrintContent(options.html, options.landscape, options.watermark);
    // Paged.js can lose a trailing bare text node after an inline tag when a
    // callout crosses a page boundary. Give inline runs a real paragraph box.
    content.querySelectorAll('.info, .what, .warn, .crit, .card, blockquote').forEach(box => {
      let paragraph: HTMLParagraphElement | null = null;
      for (const node of Array.from(box.childNodes)) {
        const isBlock = node.nodeType === Node.ELEMENT_NODE &&
          /^(P|DIV|H[1-6]|TABLE|UL|OL|PRE|BLOCKQUOTE|FIGURE|SECTION)$/.test((node as Element).tagName);
        if (isBlock) { paragraph = null; continue; }
        if (!paragraph) {
          paragraph = doc.createElement('p');
          paragraph.style.cssText = 'margin:0;text-align:inherit';
          box.insertBefore(paragraph, node);
        }
        paragraph.appendChild(node);
      }
    });
    content.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    // Load the faces used by the selected theme before determining line breaks.
    const preload = doc.createElement('style');
    preload.textContent = options.css;
    doc.head.appendChild(preload);
    doc.body.appendChild(content);
    await withTimeout(doc.fonts.ready, 8000).catch(() => {});
    content.remove();
    preload.remove();

    const Paged = (iframe.contentWindow as Window & { Paged: { Previewer: new () => { preview: (content: HTMLElement, css: Record<string, string>[], target: HTMLElement) => Promise<unknown> } } }).Paged;
    const previewer = new Paged.Previewer();
    await withTimeout(previewer.preview(content, [{ [window.location.href]: options.css + getPrintCss(options.landscape) }], doc.body), 60000);
    const pages = Array.from(doc.querySelectorAll<HTMLElement>('.pagedjs_page'));
    if (!pages.length) throw new Error('O documento está vazio.');

    const pdf = new jsPDF({ orientation: options.landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
    pdf.setProperties({ title: options.title, creator: 'PrintWeb' });
    for (let i = 0; i < pages.length; i++) {
      options.onProgress?.(i + 1, pages.length);
      const canvas = await html2canvas(pages[i], {
        scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false,
        windowWidth: options.landscape ? 1123 : 794, windowHeight: 1123,
      });
      if (i) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0,
        options.landscape ? 297 : 210, options.landscape ? 210 : 297);
      canvas.width = 0;
      canvas.height = 0;
    }
    return pdf.output('blob');
  } finally {
    iframe.remove();
  }
}

export function savePdfBlob(blob: Blob, title: string) {
  const filename = (title.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/\.pdf$/i, '').slice(0, 150) || 'documento') + '.pdf';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
