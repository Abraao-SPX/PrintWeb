/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import {
  Eye,
  Minimize,
  Maximize,
  Printer,
  Download,
  Save,
  Image as ImageIcon
} from "lucide-react";

interface PreviewPanelProps {
  mobileView: "edit" | "preview";
  previewExpanded: boolean;
  setPreviewExpanded: (expanded: boolean) => void;
  selectedFormat: "pdf" | "mindmap";
  triggerPrint: () => void;
  downloadPdf: () => void;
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
  execIframeCommand,
  triggerImageUpload,
  iframeRef,
  previewRefreshKey,
  selectedTheme,
  getBaseIframeHtml,
  pageCount = 1,
  insertPageBreak,
}) => {
  return (
    <section
      className={`flex-1 lg:flex flex-col min-w-0 min-h-0 bg-slate-100 overflow-hidden relative ${
        mobileView === "preview" ? "flex" : "hidden"
      }`}
    >
      {/* Preview Header Toolbar */}
      <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0 shadow-xs z-10">
        <div className="flex items-center gap-1 sm:gap-2">
          <Eye className="w-5 h-5 text-slate-900" />
          <span className="hidden sm:inline text-xs font-bold text-slate-900">
            {selectedFormat === "mindmap"
              ? "Visualização (Mapa Mental)"
              : "Visualização (Folha A4)"}
          </span>
          {selectedFormat !== "mindmap" && (
            <span
              className="px-2 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded-md text-[11px] font-bold"
              title="Estimativa com base na altura útil de ~267mm (A4 com margens de 15mm/20mm)"
            >
              📄 ≈ {pageCount} {pageCount === 1 ? "folha A4" : "folhas A4"}
            </span>
          )}
        </div>

        {/* Print & Download Action Buttons */}
        <div className="flex gap-1 sm:gap-2 flex-wrap justify-end">
          {selectedFormat !== "mindmap" && insertPageBreak && (
            <button
              onClick={insertPageBreak}
              className="p-2 hover:bg-slate-200 active:scale-95 text-slate-900 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer border border-dashed border-slate-400 bg-slate-50"
              title="Inserir quebra de página A4 manual"
              aria-label="Inserir quebra de página A4"
              id="insert-pagebreak-btn"
            >
              <span>✂</span>
              <span className="hidden md:inline">+ Quebra A4</span>
            </button>
          )}

          <button
            onClick={() => setPreviewExpanded(!previewExpanded)}
            className="p-2 hover:bg-slate-200 text-slate-900 rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer border-2 border-transparent hover:border-slate-200"
            title={previewExpanded ? "Restaurar layout" : "Expandir para Tela Cheia"}
            aria-label={previewExpanded ? "Restaurar layout" : "Expandir para Tela Cheia"}
          >
            {previewExpanded ? (
              <Minimize className="w-4 h-4 text-slate-900" />
            ) : (
              <Maximize className="w-4 h-4 text-slate-900" />
            )}
            <span className="hidden sm:inline">
              {previewExpanded ? "Minimizar" : "Expandir"}
            </span>
          </button>

          <button
            onClick={triggerPrint}
            className="p-2 hover:bg-slate-200 active:bg-slate-300 text-slate-900 rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer border-2 border-transparent hover:border-slate-200"
            title="Imprimir documento em alta definição (A4 / Impressora)"
            aria-label="Imprimir documento"
            id="print-btn"
          >
            <Printer className="w-4 h-4 text-slate-900" />
            <span className="hidden sm:inline">Imprimir</span>
          </button>

          <button
            onClick={downloadPdf}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-sm border border-slate-200 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-none"
            title="Exportar como PDF vetorial de alta definição (via janela de impressão)"
            aria-label="Exportar como PDF"
            id="download-pdf-btn"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          
          <button
            onClick={downloadMarkdown}
            className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-lg hidden sm:flex items-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-sm border border-slate-200 hover:-translate-y-0.5 hover:shadow-none"
            title="Baixar conteúdo como Markdown (.md)"
            id="download-md-btn"
          >
            MD
          </button>
          
          <button
            onClick={downloadImage}
            className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-lg hidden sm:flex items-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-sm border border-slate-200 hover:-translate-y-0.5 hover:shadow-none"
            title="Baixar imagem em formato PNG"
            id="download-png-btn"
          >
            PNG
          </button>

          <button
            onClick={triggerImageUpload}
            className="p-2 hover:bg-sky-100 text-slate-900 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer border-2 border-sky-200 hover:border-sky-400 bg-sky-50 shadow-xs"
            title="Enviar uma imagem do seu computador/celular ou colar link"
            id="insert-image-header-btn"
          >
            <ImageIcon className="w-4 h-4 text-sky-600" />
            <span className="hidden sm:inline">+ Imagem</span>
          </button>

          <button
            onClick={savePdfDocument}
            className="p-2 hover:bg-slate-200 text-slate-900 rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer border-2 border-transparent hover:border-slate-200"
            title="Salvar alterações no banco de dados"
            id="save-draft-btn"
          >
            <Save className="w-4 h-4 text-slate-900" />
            <span className="hidden sm:inline">Salvar</span>
          </button>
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
