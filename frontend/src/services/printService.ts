import { fetchWithAuth } from "./api";

interface PrintOptions {
  themeConfig: any;
  selectedFormat: 'pdf' | 'mindmap';
  htmlContent: string;
  mindmapHtmlContent: string;
  title: string;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  formatMindMapHTML: (htmlContent: string) => string;
  getCleanHtmlContent: (htmlContent: string) => string;
}

export const triggerPrint = (options: PrintOptions) => {
  const { themeConfig, selectedFormat, mindmapHtmlContent, htmlContent, showToast, formatMindMapHTML, getCleanHtmlContent } = options;
  
  const displayHtml = selectedFormat === 'mindmap' 
    ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) 
    : getCleanHtmlContent(htmlContent);
    
  const printHtml = `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <style>
          @page {
            size: A4;
            margin: 20mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          ${themeConfig.css}
        </style>
        <script>
          window.PagedConfig = {
            auto: true,
            after: (flow) => {
              window.print();
            }
          };
        </script>
        <script src="https://unpkg.com/pagedjs/dist/paged.polyfill.js"></script>
      </head>
      <body style="outline: none;">
        ${displayHtml}
      </body>
    </html>
  `;
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(printHtml);
    printWindow.document.close();
    printWindow.focus();
  } else {
    showToast("Erro ao abrir caixa de impressão. Verifique se os pop-ups estão bloqueados.", "error");
  }
};

export const downloadPdf = (options: PrintOptions) => {
  // Como o Paged.js é a engine oficial e perfeita para as quebras de página via CSS Paged Media,
  // vamos direcionar o download direto para a janela de impressão nativa, 
  // orientando o usuário a clicar em "Salvar como PDF".
  options.showToast("Iniciando motor de impressão. Selecione 'Salvar como PDF' no destino.", "info");
  
  // Pequeno delay para o toast aparecer antes de travar a tela com o print
  setTimeout(() => {
    triggerPrint(options);
  }, 1500);
};
