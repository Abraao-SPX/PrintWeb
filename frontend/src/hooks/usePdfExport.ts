import { triggerPrint as serviceTriggerPrint, downloadPdf as serviceDownloadPdf } from "../services/printService";
import { THEME_CONFIGS } from "../themes";
import { formatMindMapHTML, getCleanHtmlContent } from "../utils/formatters";
import { useDocument } from "../contexts/DocumentContext";
import { useTheme } from "../contexts/ThemeContext";

export function usePdfExport(showToast: (message: string, type: "success" | "error" | "info") => void) {
  const { selectedTheme } = useTheme();
  const { selectedFormat, htmlContent, mindmapHtmlContent, title } = useDocument();

  const handleTriggerPrint = () => {
    serviceTriggerPrint({
      themeConfig: { css: THEME_CONFIGS[selectedTheme]?.css || '' },
      selectedFormat,
      htmlContent,
      mindmapHtmlContent,
      title,
      showToast,
      formatMindMapHTML,
      getCleanHtmlContent: () => getCleanHtmlContent(htmlContent)
    });
  };

  const handleDownloadPdf = () => {
    serviceDownloadPdf({
      themeConfig: { css: THEME_CONFIGS[selectedTheme]?.css || '' },
      selectedFormat,
      htmlContent,
      mindmapHtmlContent,
      title,
      showToast,
      formatMindMapHTML,
      getCleanHtmlContent: () => getCleanHtmlContent(htmlContent)
    });
  };

  return {
    exportToPdf: handleTriggerPrint,
    downloadPdf: handleDownloadPdf
  };
}
