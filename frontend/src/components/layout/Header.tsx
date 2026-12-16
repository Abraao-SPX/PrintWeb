/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  Eye,
  Share2,
  Users,
  Copy,
  LogIn,
  HelpCircle,
  Download,
  ChevronDown,
  Printer,
  Save,
  Image as ImageIcon,
  FileText,
  MoreHorizontal,
  BookOpenText,
  GitFork,
  LoaderCircle,
  CreditCard
} from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean) => void;
  title: string;
  setTitle: (val: string) => void;
  isReadOnly: boolean;
  isDirty: boolean;
  isAutoSaving?: boolean;
  isZenMode: boolean;
  setIsZenMode: (val: boolean) => void;
  currentPdfId: number | null;
  togglePublic: () => void;
  isPublic: boolean;
  copyPromptToClipboard: () => void;
  isAuthenticated: boolean;
  username: string | null;
  userEmail: string | null;
  activeTab: string;
  setActiveTab: (val: any) => void;
  setAuthMode: (val: any) => void;
  setAuthModalOpen: (val: boolean) => void;
  setTutorialModalOpen: (val: boolean) => void;
  selectedFormat: "pdf" | "mindmap";
  handleFormatChange: (format: "pdf" | "mindmap") => void;
  downloadPdf: () => void | Promise<void>;
  triggerPrint: () => void;
  downloadImage: () => void;
  downloadMarkdown: () => void;
  savePdfDocument: () => void;
}

const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  setSidebarOpen,
  title,
  setTitle,
  isReadOnly,
  isDirty,
  isAutoSaving,
  isZenMode,
  setIsZenMode,
  currentPdfId,
  togglePublic,
  isPublic,
  copyPromptToClipboard,
  isAuthenticated,
  setAuthMode,
  setAuthModalOpen,
  setTutorialModalOpen,
  selectedFormat,
  handleFormatChange,
  downloadPdf,
  triggerPrint,
  downloadImage,
  downloadMarkdown,
  savePdfDocument,
}) => {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (!exportMenuRef.current?.contains(e.target as Node)) setExportMenuOpen(false);
      if (!moreMenuRef.current?.contains(e.target as Node)) setMoreMenuOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExportMenuOpen(false);
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handlePrimaryExport = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadPdf();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <header className="h-14 border-b border-[var(--pw-border)] bg-[var(--pw-surface)] flex items-center justify-between px-3 sm:px-5 z-20 shrink-0 gap-2 sm:gap-4 transition-colors">
      {/* Esquerda: Menu Mobile + Breadcrumb + Título Inline + Status */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-1.5 hover:bg-[var(--pw-surface-hover)] rounded-lg text-[var(--pw-ink)] transition-colors cursor-pointer shrink-0"
          title="Abrir menu"
          id="toggle-sidebar-btn"
          type="button"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0 flex-1 max-w-md">
          <span className="hidden md:inline text-xs font-medium text-[var(--pw-ink-subtle)] shrink-0">
            Minhas Fichas
          </span>
          <span className="hidden md:inline text-xs text-[var(--pw-ink-subtle)] opacity-60 shrink-0">/</span>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent hover:bg-[var(--pw-paper)] focus:bg-[var(--pw-paper)] border border-transparent hover:border-[var(--pw-border)] focus:border-[var(--pw-border-strong)] text-xs sm:text-sm font-semibold text-[var(--pw-ink)] focus:outline-none px-2 py-1 w-full min-w-0 rounded-lg transition-all truncate"
            placeholder="Título do documento..."
            id="document-title-input"
            disabled={isReadOnly}
          />

          {isAutoSaving ? (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] rounded-full flex items-center gap-1.5 shrink-0"
              title="Salvando alterações automaticamente"
            >
              <LoaderCircle className="w-3 h-3 animate-spin" />
              <span>Salvando...</span>
            </span>
          ) : isReadOnly ? (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 rounded-full flex items-center gap-1.5 shrink-0"
              title="Somente Leitura"
            >
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
              Visualização
            </span>
          ) : isDirty ? (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] rounded-full flex items-center gap-1.5 shrink-0"
              title="Alterações não salvas"
            >
              <span className="w-1.5 h-1.5 bg-[var(--pw-accent)] rounded-full animate-pulse" />
              <span className="hidden sm:inline">Alterado</span>
            </span>
          ) : currentPdfId !== null ? (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 rounded-full flex items-center gap-1.5 shrink-0"
              title="Todas as alterações foram salvas"
            >
              <span className="w-1.5 h-1.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
              <span className="hidden sm:inline">Salvo</span>
            </span>
          ) : (
            <span
              className="text-[10px] font-medium px-2 py-0.5 bg-[var(--pw-surface-hover)] text-[var(--pw-ink-muted)] rounded-full flex items-center gap-1.5 shrink-0"
              title="Rascunho ainda não salvo na nuvem"
            >
              <span className="w-1.5 h-1.5 bg-[var(--pw-ink-subtle)] rounded-full" />
              <span className="hidden sm:inline">Rascunho</span>
            </span>
          )}
        </div>
      </div>

      {/* Centro: Seletor de Formato Global (Ficha A4 | Mapa Mental) */}
      {!isReadOnly && (
        <div
          className="hidden md:flex items-center p-1 bg-[var(--pw-canvas)] border border-[var(--pw-border)] rounded-xl shrink-0"
          role="group"
          aria-label="Formato do documento"
        >
          <button
            type="button"
            onClick={() => handleFormatChange("pdf")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedFormat === "pdf"
                ? "bg-[var(--pw-paper)] text-[var(--pw-ink)] shadow-xs border border-[var(--pw-border)]"
                : "text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] border border-transparent"
            }`}
          >
            <BookOpenText className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
            Ficha A4
          </button>
          <button
            type="button"
            onClick={() => handleFormatChange("mindmap")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedFormat === "mindmap"
                ? "bg-[var(--pw-paper)] text-[var(--pw-ink)] shadow-xs border border-[var(--pw-border)]"
                : "text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] border border-transparent"
            }`}
          >
            <GitFork className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
            Mapa Mental
          </button>
        </div>
      )}

      {/* Direita: Copiar Prompt, Compartilhar, Split-Button Exportar PDF, Menu ••• e Entrar */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={copyPromptToClipboard}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[var(--pw-paper)] hover:bg-[var(--pw-accent-soft)]/60 border border-[var(--pw-border-strong)] text-xs font-semibold text-[var(--pw-ink)] rounded-lg transition-colors cursor-pointer"
          title="Copiar prompt pronto para colar no ChatGPT ou Gemini"
        >
          <Copy className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
          <span className="hidden sm:inline">Copiar Prompt</span>
        </button>

        {!isReadOnly && currentPdfId && (
          <button
            type="button"
            onClick={togglePublic}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 border text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              isPublic
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20"
                : "bg-[var(--pw-paper)] text-[var(--pw-ink)] border-[var(--pw-border)] hover:bg-[var(--pw-surface-hover)]"
            }`}
            title={isPublic ? "Documento Público. Clique para desativar." : "Compartilhar link público"}
          >
            {isPublic ? <Users className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isPublic ? "Público" : "Compartilhar"}</span>
          </button>
        )}

        {/* Split-button Exportar PDF */}
        <div className="relative flex items-center" ref={exportMenuRef}>
          <button
            type="button"
            onClick={handlePrimaryExport}
            disabled={downloading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 text-xs font-semibold rounded-l-lg transition-all cursor-pointer disabled:opacity-60"
            title="Baixar arquivo PDF"
          >
            {downloading ? (
              <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{downloading ? "Gerando…" : "Exportar PDF"}</span>
            <span className="sm:hidden">PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setExportMenuOpen((prev) => !prev)}
            aria-label="Mais opções de exportação"
            aria-expanded={exportMenuOpen}
            className="px-2 py-1.5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 border-l border-white/15 dark:border-black/15 rounded-r-lg transition-all cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {exportMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-[var(--pw-border)] bg-[var(--pw-paper)] shadow-xl p-1.5 text-xs text-[var(--pw-ink)] z-50">
              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen(false);
                  triggerPrint();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <Printer className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                Imprimir (A4)
              </button>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    savePdfDocument();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
                >
                  <Save className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                  Salvar na nuvem
                </button>
              )}
              <div className="border-t border-[var(--pw-border)] my-1" />
              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen(false);
                  downloadImage();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <ImageIcon className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                Baixar imagem PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen(false);
                  downloadMarkdown();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <FileText className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                Baixar Markdown (.md)
              </button>
            </div>
          )}
        </div>

        {/* Menu Secundário ••• */}
        <div className="relative" ref={moreMenuRef}>
          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            className="p-1.5 rounded-lg border border-[var(--pw-border)] bg-[var(--pw-paper)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
            title="Mais opções"
            aria-label="Mais opções do aplicativo"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {moreMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[var(--pw-border)] bg-[var(--pw-paper)] shadow-xl p-1.5 text-xs text-[var(--pw-ink)] z-50">
              {!isReadOnly && (
                <div className="md:hidden px-2 py-1.5 space-y-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--pw-ink-subtle)] px-1">
                    Formato
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleFormatChange("pdf");
                        setMoreMenuOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        selectedFormat === "pdf"
                          ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                          : "bg-[var(--pw-surface)] text-[var(--pw-ink-muted)]"
                      }`}
                    >
                      Ficha A4
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleFormatChange("mindmap");
                        setMoreMenuOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        selectedFormat === "mindmap"
                          ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                          : "bg-[var(--pw-surface)] text-[var(--pw-ink-muted)]"
                      }`}
                    >
                      Mapa Mental
                    </button>
                  </div>
                  <div className="border-t border-[var(--pw-border)] my-1" />
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsZenMode(!isZenMode);
                  setMoreMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <Eye className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                {isZenMode ? "Sair do Modo Foco" : "Modo Foco (Zen)"}
              </button>
              <button
                type="button"
                onClick={() => {
                  copyPromptToClipboard();
                  setMoreMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <Copy className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                Copiar Prompt de IA
              </button>
              <button
                type="button"
                onClick={() => {
                  setTutorialModalOpen(true);
                  setMoreMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left cursor-pointer font-medium"
              >
                <HelpCircle className="w-4 h-4 text-[var(--pw-ink-muted)]" />
                Como Usar (Tutorial)
              </button>
              <div className="border-t border-[var(--pw-border)] my-1" />
              <Link
                to="/planos"
                onClick={() => setMoreMenuOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--pw-surface-hover)] rounded-lg text-left font-medium text-[var(--pw-accent-strong)]"
              >
                <CreditCard className="w-4 h-4" />
                Planos &amp; Assinatura
              </Link>
            </div>
          )}
        </div>

        {!isAuthenticated && (
          <button
            type="button"
            onClick={() => {
              setAuthMode("login");
              setAuthModalOpen(true);
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--pw-paper)] text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] text-xs font-semibold rounded-lg transition-all cursor-pointer"
            id="open-login-btn"
          >
            <LogIn className="w-3.5 h-3.5" />
            Entrar
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
