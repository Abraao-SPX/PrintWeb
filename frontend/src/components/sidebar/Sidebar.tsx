/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  History,
  Plus,
  XCircle,
  FileText,
  Trash2,
  HelpCircle,
  BookOpenText,
  GitFork,
  Info,
  ChevronDown
} from "lucide-react";
import { FORMAT_THEMES } from "../../themes";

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
  selectedFormat: "pdf" | "mindmap";
  handleFormatChange: (format: "pdf" | "mindmap") => void;
  selectedTheme: string;
  setSelectedTheme: (theme: string) => void;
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
  selectedFormat,
  handleFormatChange,
  selectedTheme,
  setSelectedTheme,
}) => {
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);

  return (
    <AnimatePresence initial={false}>
      {sidebarOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="fixed lg:relative inset-y-0 left-0 z-30 h-full border-r border-slate-200 bg-[#FAFAFA] flex flex-col shrink-0 overflow-hidden shadow-2xl lg:shadow-none"
          id="sidebar-panel"
        >
          {/* Sidebar Header */}
          <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
            <span className="font-bold text-xs tracking-widest text-slate-900 uppercase flex items-center gap-2">
              <History className="w-4 h-4 text-sky-500" />
              Histórico
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={startNewDocument}
                className="px-2 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-yellow-400 hover:text-slate-900 border border-slate-200 rounded flex items-center gap-1 shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
                title="Criar novo rascunho em branco"
                id="new-draft-btn"
              >
                <Plus className="w-4 h-4" />
                Novo
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 text-slate-400 hover:text-slate-900 rounded"
                title="Fechar Histórico"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Saved Document History List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {isAuthenticated ? (
              pdfsList.length > 0 ? (
                pdfsList.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (isDirty) {
                        const confirmChange = window.confirm(
                          "Você possui alterações não salvas. Deseja descartar suas alterações atuais para carregar este documento?"
                        );
                        if (!confirmChange) return;
                      }
                      loadPdfDocument(item.id);
                      if (window.innerWidth < 1024) {
                        setSidebarOpen(false);
                      }
                    }}
                    className={`group p-3 rounded-lg flex items-center justify-between text-left cursor-pointer transition-all border-2 ${
                      currentPdfId === item.id
                        ? "bg-slate-100 border-slate-200 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-200 hover:shadow-sm"
                    }`}
                    id={`pdf-history-item-${item.id}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <FileText
                        className={`w-4 h-4 shrink-0 ${
                          currentPdfId === item.id
                            ? "text-slate-900"
                            : "text-slate-400 group-hover:text-slate-900"
                        }`}
                      />
                      <span
                        className={`text-xs font-bold truncate ${
                          currentPdfId === item.id
                            ? "text-slate-900"
                            : "text-slate-600 group-hover:text-slate-900"
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                    <button
                      onClick={(e) => requestDeletePdf(item.id, e)}
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Excluir do histórico"
                      id={`delete-pdf-btn-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="h-40 flex flex-col items-center justify-center text-center p-4">
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Nenhum documento salvo ainda. Escreva ou use a IA e salve para manter seu histórico.
                  </p>
                </div>
              )
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-4 bg-white rounded-lg border border-slate-200 shadow-md mt-2">
                <HelpCircle className="w-8 h-8 text-sky-500 mb-3" />
                <h4 className="text-sm font-bold text-slate-900 mb-1">
                  Modo Visitante
                </h4>
                <p className="text-[10px] text-slate-600 font-medium max-w-[200px] leading-relaxed mb-4">
                  Seu progresso atual é temporário. Faça login para persistir suas fichas em nuvem.
                </p>
                <button
                  onClick={openLoginModal}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] transition-all cursor-pointer"
                >
                  Acessar Conta
                </button>
              </div>
            )}
          </div>

          {/* Sidebar Footer: Options */}
          <div className="p-4 border-t border-slate-200 bg-white space-y-5">
            <div>
              <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                Formato
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleFormatChange("pdf")}
                  className={`py-2 px-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                    selectedFormat === "pdf"
                      ? "bg-sky-400 border-slate-200 text-slate-900 shadow-sm"
                      : "bg-white border-slate-200 text-slate-500 hover:border-slate-200 hover:text-slate-900 hover:shadow-sm"
                  }`}
                >
                  <BookOpenText className="w-4 h-4" />
                  Ficha PDF
                </button>
                <button
                  onClick={() => handleFormatChange("mindmap")}
                  className={`py-2 px-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                    selectedFormat === "mindmap"
                      ? "bg-sky-400 border-slate-200 text-slate-900 shadow-sm"
                      : "bg-white border-slate-200 text-slate-500 hover:border-slate-200 hover:text-slate-900 hover:shadow-sm"
                  }`}
                >
                  <GitFork className="w-4 h-4" />
                  Mapa Mental
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                Tema Visual
              </label>
              
              {isThemeDropdownOpen && (
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsThemeDropdownOpen(false)} 
                />
              )}
              <div className="relative">
                <button 
                  onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-900 flex justify-between items-center focus:outline-none focus:shadow-sm shadow-sm cursor-pointer relative z-50"
                  id="theme-select-dropdown"
                  aria-label="Escolher Tema Visual"
                  type="button"
                >
                  {FORMAT_THEMES[selectedFormat].find(t => t.value === selectedTheme)?.label || FORMAT_THEMES[selectedFormat][0]?.label || 'Selecione'}
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                </button>
                
                <AnimatePresence>
                  {isThemeDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      transition={{ duration: 0.15 }}
                      className="absolute bottom-full mb-1 left-0 w-full bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden"
                    >
                      {FORMAT_THEMES[selectedFormat].map((t) => (
                        <button
                          key={t.value}
                          onClick={() => { setSelectedTheme(t.value); setIsThemeDropdownOpen(false); }}
                          className={`w-full text-left px-3 py-2.5 text-xs font-bold hover:bg-slate-50 transition-colors ${selectedTheme === t.value ? 'bg-sky-50 text-sky-600' : 'text-slate-900'}`}
                          type="button"
                        >
                          {t.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="p-3 bg-slate-100 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex gap-2 text-[10px] leading-relaxed text-slate-900 font-medium">
                <Info className="w-4 h-4 shrink-0 text-slate-900" />
                <div>
                  {selectedTheme === "classic" &&
                    "Azul escuro clássico com toques dourados finos, ideal para resumos acadêmicos e corporativos."}
                  {selectedTheme === "minimalist" &&
                    "Estilo moderno e escandinavo sem serifa, focado no conteúdo e elegância do espaço vazio."}
                  {selectedTheme === "executive" &&
                    "Editorial serifado sóbrio na cor Borgonha, ideal para leituras jurídicas e históricas de peso."}
                  {selectedTheme === "notebook" &&
                    "Caderno escolar pautado horizontalmente com linhas azuis de caneta e detalhes de post-it."}
                  {selectedTheme === "timeline" &&
                    "Design cronológico por marcos de linha vertical contínua, fantástico para história e processos seqüenciais."}
                  {selectedTheme === "mindmap" &&
                    "Neo-brutalist de alta energia. Distribui o assunto em ramos coloridos em disposição paisagem."}
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
