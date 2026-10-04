import { buildPrintDocument } from "./printLayout";

interface PrintOptions {
  themeConfig: { css: string };
  selectedFormat: 'pdf' | 'mindmap';
  htmlContent: string;
  mindmapHtmlContent: string;
  title: string;
  watermark?: boolean;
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

export const triggerPrint = (options: PrintOptions, isPdfDownload = false) => {
  // Mantém window.open síncrono no evento de clique para contornar bloqueadores de pop-up
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    options.showToast("Permita pop-ups para abrir a impressão e salvar o PDF.", "error");
    return;
  }

  if (!isPdfDownload) {
    options.showToast("Abrindo diálogo de impressão...", "info");
  }

  try {
    const displayHtml = options.selectedFormat === 'mindmap'
      ? (options.mindmapHtmlContent || options.formatMindMapHTML(options.htmlContent))
      : options.getCleanHtmlContent(options.htmlContent);

    printWindow.document.open();
    printWindow.document.write(buildPrintDocument({
      title: options.title,
      css: options.themeConfig.css,
      html: displayHtml,
      landscape: options.selectedFormat === 'mindmap',
      watermark: options.watermark,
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

export const downloadPdf = (options: PrintOptions) => {
  options.showToast("Na janela de impressão, escolha ‘Salvar como PDF’ e desative cabeçalhos e rodapés.", "info");
  triggerPrint(options, true);
};
