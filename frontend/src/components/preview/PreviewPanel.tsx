/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import {
  Minimize,
  Maximize,
  Printer,
  Download,
  Save,
  MoreHorizontal,
  FileText,
  Scissors,
  LoaderCircle,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  Moon,
  Sun,
  Eye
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
  isAppDarkMode?: boolean;
  isPaperNightMode?: boolean;
  setIsPaperNightMode?: (val: boolean) => void;
  isZenMode?: boolean;
  setIsZenMode?: (val: boolean) => void;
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
  zoomLevel = 1,
  setZoomLevel,
  pageCount = 1,
  insertPageBreak,
  isReadOnly = false,
  isAppDarkMode = false,
  isPaperNightMode = false,
  setIsPaperNightMode,
  isZenMode = false,
  setIsZenMode,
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
    try {
      await downloadPdf();
    } finally {
      downloadInProgress.current = false;
      setDownloading(false);
    }
  };

  return (
    <section
      className={`flex-1 lg:flex flex-col min-w-0 min-h-0 bg-[var(--pw-canvas)] overflow-hidden relative ${
        mobileView === "preview" ? "flex" : "hidden"
      }`}
    >
      {/* Palco Principal (Folha A4 / Mapa Mental) — sem barra superior pesada */}
      <div
        className={`flex-1 bg-[var(--pw-canvas)] ${
          previewExpanded && selectedFormat === "mindmap"
            ? "p-2 sm:p-3"
            : "p-3 sm:p-5"
        } overflow-auto flex flex-col items-center transition-all duration-300`}
      >
        <div
          className={`w-full flex-1 ${
            previewExpanded && selectedFormat === "mindmap"
              ? "max-w-none h-[calc(100vh-110px)]"
              : selectedFormat === "mindmap"
              ? "max-w-6xl h-full min-h-[580px]"
              : "max-w-4xl h-full min-h-[600px] sm:min-h-[820px]"
          } bg-[var(--pw-paper)] rounded-xl overflow-hidden relative border border-[var(--pw-border)] shadow-md transition-all duration-300`}
          style={
            zoomLevel !== 1
              ? {
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: "top center",
                }
              : undefined
          }
        >
          <iframe
            ref={iframeRef}
            key={
              previewRefreshKey +
              selectedTheme +
              (previewExpanded ? "-exp" : "-norm") +
              (isAppDarkMode ? "-dark" : "-light") +
              (isPaperNightMode ? "-night" : "-paper")
            }
            srcDoc={getBaseIframeHtml()}
            className="w-full h-full border-none block"
            title="Previsualização do Documento"
          />
        </div>
      </div>

      {/* Barra Dedicada de Controles FORA da folha (nunca cobre o texto) */}
      <div className="h-11 border-t border-[var(--pw-border)] bg-[var(--pw-surface)] flex items-center justify-between gap-2 px-3 sm:px-4 shrink-0 z-20">
        {/* Esquerda: Paginação + Zoom + Leitura Noturna */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 text-[var(--pw-ink-muted)]">
          <span className="text-xs font-semibold text-[var(--pw-ink)] truncate">
            {selectedFormat === "mindmap" ? "Mapa Mental" : "A4"}
          </span>
          {selectedFormat !== "mindmap" && (
            <span
              className="text-[11px] whitespace-nowrap text-[var(--pw-ink-muted)]"
              title="Estimativa com base na altura útil de 279mm; confira a paginação final ao imprimir."
            >
              Pág. 1 de {pageCount}
            </span>
          )}

          {setZoomLevel && (
            <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-[var(--pw-border)]">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.7, +(z - 0.1).toFixed(1)))}
                className="p-1 rounded hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                title="Diminuir zoom"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold tabular-nums w-10 text-center text-[var(--pw-ink)]">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
                className="p-1 rounded hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                title="Aumentar zoom"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isAppDarkMode && setIsPaperNightMode && (
            <button
              type="button"
              onClick={() => setIsPaperNightMode(!isPaperNightMode)}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                isPaperNightMode
                  ? "bg-[var(--pw-accent-soft)] border-[var(--pw-accent)]/40 text-[var(--pw-accent-strong)]"
                  : "bg-[var(--pw-paper)] border-[var(--pw-border)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)]"
              }`}
              title="Suaviza o fundo da folha à noite (PDF continua exportando em branco)"
            >
              {isPaperNightMode ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              <span>{isPaperNightMode ? "Leitura Noturna" : "Papel Real"}</span>
            </button>
          )}
        </div>

        {/* Direita: Modo Foco (quando passado), Imprimir, Baixar PDF e Mais ações */}
        <div className="flex items-center gap-1.5 shrink-0">
          {setIsZenMode && (
            <button
              type="button"
              onClick={() => setIsZenMode(!isZenMode)}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isZenMode
                  ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                  : "text-[var(--pw-ink-muted)] hover:bg-[var(--pw-surface-hover)] hover:text-[var(--pw-ink)]"
              }`}
              title="Alternar Modo Foco"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isZenMode ? "Sair Foco" : "Modo Foco"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={triggerPrint}
            id="print-btn"
            aria-label="Imprimir documento"
            title="Imprimir (A4 / Impressora) ou salvar PDF com texto selecionável"
            className="p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            id="download-pdf-btn"
            aria-label={downloading ? "Gerando PDF" : "Baixar PDF"}
            title="Baixar arquivo PDF"
            aria-busy={downloading}
            className="px-3 py-1.5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] rounded-lg flex items-center gap-1.5 text-xs font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-wait hover:opacity-90 transition-opacity"
          >
            {downloading ? (
              <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {downloading ? "Gerando…" : "PDF"}
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              ref={menuButtonRef}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Mais ações"
              aria-expanded={menuOpen}
              className="p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] cursor-pointer transition-colors"
              title="Mais ações"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 bottom-full mb-2 w-56 max-w-[calc(100vw-2rem)] max-h-[70vh] overflow-y-auto rounded-xl border border-[var(--pw-border)] bg-[var(--pw-paper)] shadow-xl p-1.5 text-xs text-[var(--pw-ink)]"
                role="group"
                aria-label="Ações do documento"
              >
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() => runAction(savePdfDocument)}
                    id="save-draft-btn"
                    className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                  >
                    <Save className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                    Salvar documento
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => runAction(() => setPreviewExpanded(!previewExpanded))}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                >
                  {previewExpanded ? (
                    <Minimize className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                  ) : (
                    <Maximize className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                  )}
                  {previewExpanded ? "Restaurar layout" : "Expandir visualização"}
                </button>
                {!isReadOnly && triggerImageUpload && (
                  <button
                    type="button"
                    onClick={() => runAction(triggerImageUpload)}
                    id="insert-image-header-btn"
                    className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                  >
                    <ImageIcon className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                    Inserir imagem
                  </button>
                )}
                {!isReadOnly && selectedFormat !== "mindmap" && insertPageBreak && (
                  <button
                    type="button"
                    onClick={() => runAction(insertPageBreak)}
                    id="insert-pagebreak-btn"
                    className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                  >
                    <Scissors className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                    Inserir quebra de página A4
                  </button>
                )}
                <div className="border-t border-[var(--pw-border)] my-1" />
                <button
                  type="button"
                  onClick={() => runAction(downloadMarkdown)}
                  id="download-md-btn"
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                >
                  <FileText className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                  Baixar Markdown
                </button>
                <button
                  type="button"
                  onClick={() => runAction(downloadImage)}
                  id="download-png-btn"
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                >
                  <ImageIcon className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                  Baixar imagem PNG
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreviewPanel;
