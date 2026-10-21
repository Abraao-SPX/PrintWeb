/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import {
  Eye,
  Minimize,
  Maximize,
  Printer,
  Download,
  Save,
  MoreHorizontal,
  FileText,
  Scissors,
  LoaderCircle,
  Image as ImageIcon
} from "lucide-react";

interface PreviewPanelProps {
  mobileView: "edit" | "preview";
  previewExpanded: boolean;
  setPreviewExpanded: (expanded: boolean) => void;
  selectedFormat: "pdf" | "mindmap";
  triggerPrint: () => void;
  downloadPdf: () => void | Promise<void>;
  downloadImage: () => void;
  downloadMarkdown: () => void;
  savePdfDocument: () => void;
  execIframeCommand?: (command: string, value?: string) => void;
  triggerImageUpload?: () => void;
  iframeRef: React.RefObject<HTMLIFrameElement>;
  previewRefreshKey: number;
  selectedTheme: string;
  getBaseIframeHtml: () => string;
  zoomLevel?: number;
  setZoomLevel?: React.Dispatch<React.SetStateAction<number>>;
  pageCount?: number;
  insertPageBreak?: () => void;
  isReadOnly?: boolean;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  mobileView,
  previewExpanded,
  setPreviewExpanded,
  selectedFormat,
  triggerPrint,
  downloadPdf,
  downloadImage,
  downloadMarkdown,
  savePdfDocument,
  triggerImageUpload,
  iframeRef,
  previewRefreshKey,
  selectedTheme,
  getBaseIframeHtml,
  pageCount = 1,
  insertPageBreak,
  isReadOnly = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const downloadInProgress = useRef(false);

  useEffect(() => {
    if (!menuOpen) return;
    const outside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);

  const runAction = (action: () => void) => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
    action();
  };
  const handleDownload = async () => {
    if (downloadInProgress.current) return;
    downloadInProgress.current = true;
    setDownloading(true);
    try { await downloadPdf(); }
    finally { downloadInProgress.current = false; setDownloading(false); }
  };

  return (
    <section
      className={`flex-1 lg:flex flex-col min-w-0 min-h-0 bg-slate-100 overflow-hidden relative ${
        mobileView === "preview" ? "flex" : "hidden"
      }`}
    >
      <div className="min-h-14 border-b border-slate-200 bg-white flex items-center justify-between gap-2 px-2 sm:px-3 py-2 shrink-0 shadow-xs z-20">
        <div className="flex items-center gap-2 min-w-0 text-slate-700">
          <Eye className="w-4 h-4 shrink-0 hidden sm:block" />
          <span className="text-xs font-semibold truncate">
            {selectedFormat === "mindmap" ? "Mapa mental" : "A4"}
          </span>
          {selectedFormat !== "mindmap" && (
            <span className="text-[11px] whitespace-nowrap text-slate-500" title="Estimativa com base na altura útil de 279mm; confira a paginação final ao imprimir.">
              ≈ {pageCount} {pageCount === 1 ? "pág." : "págs."}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={triggerPrint} id="print-btn" aria-label="Imprimir documento" title="Imprimir (A4 / Impressora) ou salvar PDF com texto selecionável"
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer">
            <Printer className="w-4 h-4" />
          </button>
          <button onClick={handleDownload} disabled={downloading} id="download-pdf-btn" aria-label={downloading ? "Gerando PDF" : "Baixar PDF"}
            title="Baixar arquivo PDF" aria-busy={downloading}
            className="px-3 py-2 bg-slate-900 text-white rounded-lg flex items-center gap-2 text-xs font-bold cursor-pointer disabled:opacity-60 disabled:cursor-wait">
            {downloading ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {downloading ? "Gerando…" : "PDF"}
          </button>
          <div className="relative" ref={menuRef}>
            <button ref={menuButtonRef} onClick={() => setMenuOpen(!menuOpen)} aria-label="Mais ações" aria-expanded={menuOpen}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer" title="Mais ações">
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-2rem)] max-h-[70vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl p-1 text-xs text-slate-700"
                role="group" aria-label="Ações do documento">
                {!isReadOnly && (
                  <button onClick={() => runAction(savePdfDocument)} id="save-draft-btn" className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer"><Save className="w-4 h-4" />Salvar documento</button>
                )}
                <button onClick={() => runAction(() => setPreviewExpanded(!previewExpanded))} className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer">
                  {previewExpanded ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}{previewExpanded ? "Restaurar layout" : "Expandir visualização"}
                </button>
                {!isReadOnly && triggerImageUpload && <button onClick={() => runAction(triggerImageUpload)} id="insert-image-header-btn" className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer"><ImageIcon className="w-4 h-4" />Inserir imagem</button>}
                {!isReadOnly && selectedFormat !== "mindmap" && insertPageBreak && <button onClick={() => runAction(insertPageBreak)} id="insert-pagebreak-btn" className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer"><Scissors className="w-4 h-4" />Inserir quebra de página A4</button>}
                <div className="border-t border-slate-100 my-1" />
                <button onClick={() => runAction(downloadMarkdown)} id="download-md-btn" className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer"><FileText className="w-4 h-4" />Baixar Markdown</button>
                <button onClick={() => runAction(downloadImage)} id="download-png-btn" className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 rounded-lg text-left cursor-pointer"><ImageIcon className="w-4 h-4" />Baixar imagem PNG</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Preview Workarea */}
      <div
        className={`flex-1 bg-[#F1F5F9] ${
          previewExpanded && selectedFormat === "mindmap"
            ? "p-2 sm:p-3"
            : "p-2 sm:p-4"
        } overflow-y-auto flex flex-col items-center transition-all duration-300`}
      >
        <div
          className={`w-full flex-1 ${
            previewExpanded && selectedFormat === "mindmap"
              ? "max-w-none h-[calc(100vh-100px)]"
              : "max-w-4xl h-full min-h-[600px] sm:min-h-[850px]"
          } bg-white rounded-2xl overflow-hidden relative border border-slate-200 shadow-xl mb-4 sm:mb-8 transition-all duration-300`}
        >
          <iframe
            ref={iframeRef}
            key={
              previewRefreshKey +
              selectedTheme +
              (previewExpanded ? "-exp" : "-norm")
            }
            srcDoc={getBaseIframeHtml()}
            className="w-full h-full border-none block"
            title="Previsualização do Documento"
          />
        </div>
      </div>
    </section>
  );
};

export default PreviewPanel;
