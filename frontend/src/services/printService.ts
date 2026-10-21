import { buildPrintDocument } from "./printLayout";

interface PrintOptions {
  themeConfig: { css: string };
  selectedFormat: 'pdf' | 'mindmap';
  htmlContent: string;
  mindmapHtmlContent: string;
  title: string;
  watermark?: boolean;
  isPremium?: boolean;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  formatMindMapHTML: (htmlContent: string) => string;
  getCleanHtmlContent: (htmlContent: string) => string;
}

async function waitForPrintAssets(doc: Document) {
  const win = doc.defaultView;
  const loaded = new Promise<void>(resolve => {
    if (doc.readyState === "complete") {
      resolve();
    } else if (win) {
      win.addEventListener("load", () => resolve(), { once: true });
    } else {
      doc.addEventListener("DOMContentLoaded", () => resolve(), { once: true });
    }
  });

  let timeout: ReturnType<typeof setTimeout>;
  // Aguarda carregamento do documento e das fontes Google Fonts com timeout de proteção
  await Promise.race([
    loaded.then(async () => {
      if (doc.fonts) {
        await doc.fonts.ready;
      }
    }),
    new Promise<void>(resolve => {
      timeout = setTimeout(resolve, 8000);
    }),
  ]);
  clearTimeout(timeout!);
}

export const triggerPrint = (options: PrintOptions) => {
  // Mantém window.open síncrono no evento de clique para contornar bloqueadores de pop-up
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    options.showToast("Permita pop-ups para abrir a impressão e salvar o PDF.", "error");
    return;
  }

  options.showToast("Abrindo diálogo de impressão...", "info");

  try {
    const isWatermark = options.watermark !== undefined ? options.watermark : !options.isPremium;
    const displayHtml = options.selectedFormat === 'mindmap'
      ? (options.mindmapHtmlContent || options.formatMindMapHTML(options.htmlContent))
      : options.getCleanHtmlContent(options.htmlContent);

    printWindow.document.open();
    printWindow.document.write(buildPrintDocument({
      title: options.title,
      css: options.themeConfig.css,
      html: displayHtml,
      landscape: options.selectedFormat === 'mindmap',
      watermark: isWatermark,
    }));
    printWindow.document.close();
  } catch (_err) {
    options.showToast("Não foi possível preparar o documento para impressão.", "error");
    return;
  }

  void waitForPrintAssets(printWindow.document).then(() => {
    if (printWindow.closed) return;
    printWindow.focus();
    printWindow.print();
  }).catch(() => {
    options.showToast("Não foi possível abrir a impressão. Tente novamente.", "error");
  });
};

let downloadInProgress = false;
export const downloadPdf = async (options: PrintOptions) => {
  if (downloadInProgress) return;
  downloadInProgress = true;
  options.showToast("Preparando o PDF para download…", "info");
  try {
    const { createPdfDownload, savePdfBlob } = await import("./pdfDownload");
    const html = options.selectedFormat === 'mindmap'
      ? (options.mindmapHtmlContent || options.formatMindMapHTML(options.htmlContent))
      : options.getCleanHtmlContent(options.htmlContent);
    const isWatermark = options.watermark !== undefined ? options.watermark : !options.isPremium;
    const blob = await createPdfDownload({
      title: options.title, css: options.themeConfig.css, html,
      landscape: options.selectedFormat === 'mindmap',
      watermark: isWatermark,
      onProgress: (page, total) => options.showToast(`Gerando PDF: página ${page} de ${total}…`, "info"),
    });
    savePdfBlob(blob, options.title);
    options.showToast("PDF pronto! Download iniciado.", "success");
  } catch (error) {
    console.error("PDF download failed", error);
    options.showToast("Não foi possível gerar o PDF. Tente novamente ou use Imprimir.", "error");
  } finally { downloadInProgress = false; }
};
