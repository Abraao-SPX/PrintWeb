/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Printer,
  Plus,
  Sparkles,
  FileCode2,
  Layers,
  Search,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  HelpCircle,
  LogIn,
  X
} from "lucide-react";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  startNewDocument: () => void;
  isAuthenticated: boolean;
  pdfsList: Array<{ id: number; title: string }>;
  currentPdfId: number | null;
  isDirty: boolean;
  loadPdfDocument: (id: number) => void;
  requestDeletePdf: (id: number, e: React.MouseEvent) => void;
  openLoginModal: () => void;
  activeTab: "ai" | "editor" | "components" | "profile" | "srs";
  setActiveTab: (tab: "ai" | "editor" | "components" | "profile" | "srs") => void;
  isReadOnly: boolean;
  username: string | null;
  isAppDarkMode: boolean;
  setIsAppDarkMode: (dark: boolean) => void;
  setTutorialModalOpen: (open: boolean) => void;
  onSelectWorkspaceTab?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
  startNewDocument,
  isAuthenticated,
  pdfsList,
  currentPdfId,
  isDirty,
  loadPdfDocument,
  requestDeletePdf,
  openLoginModal,
  activeTab,
  setActiveTab,
  isReadOnly,
  username,
  isAppDarkMode,
  setIsAppDarkMode,
  setTutorialModalOpen,
  onSelectWorkspaceTab,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPdfs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return pdfsList || [];
    return (pdfsList || []).filter((item) =>
      (item.title || "").toLowerCase().includes(q)
    );
  }, [pdfsList, searchQuery]);

  const handleNavClick = (tab: "ai" | "editor" | "components" | "srs" | "profile") => {
    setActiveTab(tab);
    onSelectWorkspaceTab?.();
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const isEditorGroupActive = activeTab === "editor" || activeTab === "components";

  return (
    <aside
      id="sidebar-panel"
      className={`fixed lg:relative inset-y-0 left-0 z-30 h-full border-r border-[var(--pw-border)] bg-[var(--pw-surface)] flex flex-col shrink-0 transition-all duration-200 ease-out overflow-hidden ${
        sidebarOpen
          ? "translate-x-0 w-[252px] lg:w-[236px] shadow-2xl lg:shadow-none"
          : "-translate-x-full lg:translate-x-0 lg:w-[58px]"
      }`}
    >
      {/* Topo: Logo PrintWeb + Botão Recolher/Expandir */}
      <div
        className={`h-14 px-3 flex items-center shrink-0 border-b border-[var(--pw-border)] ${
          sidebarOpen ? "justify-between" : "justify-center"
        }`}
      >
        {sidebarOpen ? (
          <Link
            to="/"
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
            title="PrintWeb"
          >
            <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] flex items-center justify-center shrink-0 shadow-2xs">
              <Printer className="w-4 h-4 text-[var(--pw-accent)]" />
            </div>
            <span className="font-[family-name:var(--font-editorial)] font-bold text-lg tracking-tight text-[var(--pw-ink)] truncate">
              PrintWeb
            </span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="hidden lg:flex w-8 h-8 rounded-lg hover:bg-[var(--pw-surface-hover)] items-center justify-center text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
            title="Expandir barra lateral"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {sidebarOpen && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="hidden lg:flex p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
              title="Recolher barra lateral"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] cursor-pointer"
              title="Fechar menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Botão + Nova Ficha */}
      <div className="p-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            startNewDocument();
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              setSidebarOpen(false);
            }
          }}
          id="new-draft-btn"
          title="Criar nova ficha em branco"
          className={`w-full rounded-xl border border-[var(--pw-border-strong)] bg-[var(--pw-paper)] hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs ${
            sidebarOpen ? "py-2 px-3" : "h-9 px-0"
          }`}
        >
          <Plus className="w-4 h-4 text-[var(--pw-accent)] shrink-0" />
          {sidebarOpen && <span>Nova Ficha</span>}
        </button>
      </div>

      {/* Navegação Única (Fonte Única de Verdade) */}
      <nav className="px-2.5 py-1.5 space-y-1 shrink-0" aria-label="Navegação principal">
        {!isReadOnly && (
          <button
            type="button"
            onClick={() => handleNavClick("ai")}
            id="ai-tab-btn"
            title="Assistente IA"
            className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              sidebarOpen ? "px-3 py-2" : "h-9 justify-center px-0"
            } ${
              activeTab === "ai"
                ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                : "text-[var(--pw-ink-muted)] hover:bg-[var(--pw-surface-hover)] hover:text-[var(--pw-ink)]"
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Assistente IA</span>}
          </button>
        )}

        {!isReadOnly && (
          <button
            type="button"
            onClick={() => handleNavClick("components")}
            id="editor-tab-btn"
            title="Editor & Blocos"
            className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              sidebarOpen ? "px-3 py-2" : "h-9 justify-center px-0"
            } ${
              isEditorGroupActive
                ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                : "text-[var(--pw-ink-muted)] hover:bg-[var(--pw-surface-hover)] hover:text-[var(--pw-ink)]"
            }`}
          >
            <FileCode2 className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Editor &amp; Blocos</span>}
          </button>
        )}

        <button
          type="button"
          onClick={() => handleNavClick("srs")}
          title="Flashcards (Revisão Espaçada)"
          className={`w-full flex items-center gap-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            sidebarOpen ? "px-3 py-2" : "h-9 justify-center px-0"
          } ${
            activeTab === "srs"
              ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
              : "text-[var(--pw-ink-muted)] hover:bg-[var(--pw-surface-hover)] hover:text-[var(--pw-ink)]"
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          {sidebarOpen && <span>Flashcards</span>}
        </button>
      </nav>

      {/* Divisor + Minhas Fichas (visível no modo expandido) */}
      <div className="mx-3 my-2 border-t border-[var(--pw-border)]" />

      {sidebarOpen ? (
        <div className="flex-1 min-h-0 flex flex-col px-3 pb-2">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-[10px] font-bold tracking-wider uppercase text-[var(--pw-ink-subtle)]">
              Minhas Fichas
            </span>
            {isAuthenticated && pdfsList.length > 0 && (
              <span className="text-[10px] font-medium text-[var(--pw-ink-subtle)]">
                {pdfsList.length}
              </span>
            )}
          </div>

          {isAuthenticated ? (
            <>
              <div className="relative mb-2 shrink-0">
                <Search className="w-3.5 h-3.5 text-[var(--pw-ink-subtle)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar ficha..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[var(--pw-canvas)] border border-[var(--pw-border)] rounded-lg text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none focus:border-[var(--pw-accent)] transition-colors"
                />
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
                {filteredPdfs.length > 0 ? (
                  filteredPdfs.map((item) => {
                    const isSelected = currentPdfId === item.id;
                    return (
                      <div
                        key={item.id}
                        id={`pdf-history-item-${item.id}`}
                        onClick={() => {
                          if (isDirty) {
                            const confirmChange = window.confirm(
                              "Você possui alterações não salvas. Deseja descartar suas alterações atuais para carregar este documento?"
                            );
                            if (!confirmChange) return;
                          }
                          loadPdfDocument(item.id);
                          if (typeof window !== "undefined" && window.innerWidth < 1024) {
                            setSidebarOpen(false);
                          }
                        }}
                        className={`group px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] font-semibold"
                            : "text-[var(--pw-ink-muted)] hover:bg-[var(--pw-surface-hover)]/70 hover:text-[var(--pw-ink)]"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isSelected ? "bg-[var(--pw-accent)]" : "bg-transparent"
                            }`}
                          />
                          <span className="text-xs truncate">{item.title}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => requestDeletePdf(item.id, e)}
                          className="p-1 rounded text-[var(--pw-ink-subtle)] hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                          title="Excluir do histórico"
                          id={`delete-pdf-btn-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-[11px] text-[var(--pw-ink-subtle)] text-center py-6 px-2 leading-relaxed">
                    {searchQuery
                      ? "Nenhuma ficha encontrada para essa busca."
                      : "Nenhuma ficha salva ainda. Gere com IA e salve na nuvem."}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="mt-1 p-3.5 rounded-xl bg-[var(--pw-paper)] border border-[var(--pw-border)] text-center space-y-2.5">
              <p className="text-xs font-semibold text-[var(--pw-ink)]">Modo Visitante</p>
              <p className="text-[11px] text-[var(--pw-ink-muted)] leading-relaxed">
                Entre na sua conta para salvar suas fichas na nuvem e sincronizar flashcards.
              </p>
              <button
                type="button"
                onClick={openLoginModal}
                className="w-full py-2 px-3 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 text-xs font-semibold rounded-lg transition-opacity cursor-pointer"
              >
                Acessar Conta
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {sidebarOpen && (
        <div className="px-3 py-1.5 border-t border-[var(--pw-border)] flex items-center justify-between gap-2 text-[10px] font-medium text-[var(--pw-ink-subtle)]">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-privacy-policy"))}
            className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
          >
            Privacidade
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-terms"))}
            className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
          >
            Termos
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-cookie-preferences"))}
            className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
          >
            Cookies
          </button>
        </div>
      )}

      {/* Rodapé: Perfil / Dark Mode / Ajuda */}
      <div
        className={`p-2.5 border-t border-[var(--pw-border)] flex items-center shrink-0 ${
          sidebarOpen ? "justify-between" : "flex-col gap-2"
        }`}
      >
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => handleNavClick("profile")}
            id="profile-header-btn"
            title="Perfil e Conta"
            className={`flex items-center gap-2.5 rounded-xl transition-colors cursor-pointer ${
              sidebarOpen ? "px-2 py-1.5 min-w-0 flex-1" : "p-1 justify-center"
            } ${
              activeTab === "profile"
                ? "bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]"
                : "hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)]"
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-[var(--pw-accent)] text-[#FFFDF9] flex items-center justify-center text-xs font-bold uppercase shrink-0">
              {username ? username[0] : "U"}
            </div>
            {sidebarOpen && (
              <span className="text-xs font-semibold truncate">{username || "Minha Conta"}</span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={openLoginModal}
            title="Entrar na conta"
            className={`flex items-center gap-2 rounded-xl text-xs font-semibold text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer ${
              sidebarOpen ? "px-2.5 py-1.5" : "p-1.5 justify-center"
            }`}
          >
            <LogIn className="w-4 h-4 text-[var(--pw-accent)]" />
            {sidebarOpen && <span>Entrar</span>}
          </button>
        )}

        <div className={`flex items-center gap-1 ${sidebarOpen ? "" : "flex-col"}`}>
          <button
            type="button"
            onClick={() => setIsAppDarkMode(!isAppDarkMode)}
            className="p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
            title={isAppDarkMode ? "Alternar para Papel & Tinta (Claro)" : "Alternar para Carvão Quente (Escuro)"}
            aria-label="Alternar tema claro ou escuro"
          >
            {isAppDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setTutorialModalOpen(true)}
            className="p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
            title="Como Usar (Tutorial)"
            aria-label="Ajuda e Tutorial"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
