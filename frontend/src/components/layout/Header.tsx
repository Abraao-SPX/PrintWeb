import React from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  Printer,
  Eye,
  Share2,
  Users,
  Copy,
  User,
  LogIn,
  HelpCircle
} from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean) => void;
  title: string;
  setTitle: (val: string) => void;
  isReadOnly: boolean;
  isDirty: boolean;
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
  setActiveTab: (val: string) => void;
  setAuthMode: (val: any) => void;
  setAuthModalOpen: (val: boolean) => void;
  setTutorialModalOpen: (val: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  setSidebarOpen,
  title,
  setTitle,
  isReadOnly,
  isDirty,
  isZenMode,
  setIsZenMode,
  currentPdfId,
  togglePublic,
  isPublic,
  copyPromptToClipboard,
  isAuthenticated,
  username,
  userEmail,
  activeTab,
  setActiveTab,
  setAuthMode,
  setAuthModalOpen,
  setTutorialModalOpen
}) => {
  const startTour = () => {
    // @ts-ignore
    if (typeof window.driver !== "undefined") {
      // @ts-ignore
      const driverObj = window.driver.js.driver({
        showProgress: true,
        allowClose: true,
        nextBtnText: 'Próximo',
        prevBtnText: 'Anterior',
        doneBtnText: 'Pronto!',
        steps: [
          { popover: { title: 'Bem-vindo ao PrintWeb!', description: 'Vamos conhecer as funcionalidades da plataforma.', align: 'center' } },
          { element: '#ai-tab-btn', popover: { title: 'Gerador com IA', description: 'Crie fichas, resumos e flashcards automaticamente.', side: "bottom" } },
          { element: '#editor-tab-btn', popover: { title: 'Editor HTML', description: 'Ajuste os detalhes finos do código gerado se precisar.', side: "bottom" } },
          { element: '#components-tab-btn', popover: { title: 'Blocos & Design', description: 'Insira rapidamente títulos, avisos, tabelas e imagens.', side: "bottom" } },
          { element: '#document-title-input', popover: { title: 'Título', description: 'Altere o título do seu material aqui.', side: "bottom" } },
          { element: '#download-pdf-btn', popover: { title: 'Exportar PDF', description: 'Quando terminar, baixe seu material com qualidade profissional.', side: "left" } },
        ]
      });
      driverObj.drive();
    }
  };

  return (
    <header className="h-14 sm:h-20 border-b border-slate-200 bg-[#FAFAFA] flex items-center justify-between px-3 sm:px-6 z-20 shrink-0 gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 hover:bg-slate-200 rounded-md text-slate-900 transition-colors cursor-pointer shrink-0"
          title="Toggle Sidebar"
          id="toggle-sidebar-btn"
        >
          <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <Link to="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-85 transition-opacity shrink-0" title="Voltar ao início">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-sky-400 border border-slate-200 flex items-center justify-center shadow-sm">
            <Printer className="w-4 h-4 sm:w-6 sm:h-6 text-slate-900" />
          </div>
          <div>
            <span className="font-bold text-base sm:text-2xl tracking-tighter text-slate-900">
              PrintWeb
            </span>
          </div>
        </Link>

        <div className="hidden sm:block w-0.5 h-8 bg-slate-900 mx-2 opacity-20 shrink-0"></div>

        {/* Title display & Save State badge */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 max-w-[130px] xs:max-w-[180px] sm:max-w-xs md:max-w-md">
          <span className="hidden sm:inline text-[10px] font-bold tracking-widest text-slate-500 uppercase shrink-0">Título</span>
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:shadow-sm px-2 py-1.5 w-full min-w-0 rounded-md transition-all truncate"
              placeholder="Título do Documento..."
              id="document-title-input"
              disabled={isReadOnly}
            />
            {isReadOnly ? (
              <span className="text-[9px] font-bold uppercase px-2 py-1 bg-amber-100 text-slate-900 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Somente Leitura">
                <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                Visualização
              </span>
            ) : isDirty ? (
              <span className="text-[9px] font-bold uppercase px-2 py-1 bg-slate-50 text-slate-900 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Alterações não salvas">
                <span className="w-1.5 h-1.5 bg-slate-900 rounded-full animate-pulse" />
                Alterado
              </span>
            ) : currentPdfId !== null ? (
              <span className="text-[9px] font-bold uppercase px-2 py-1 bg-emerald-200 text-slate-900 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Todas as alterações foram salvas">
                <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                Salvo
              </span>
            ) : (
              <span className="text-[9px] font-bold uppercase px-2 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Rascunho ainda não salvo na nuvem">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
                Rascunho
              </span>
            )}
          </div>
        </div>
      </div>

      {/* User profile controls / Authentication */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsZenMode(!isZenMode)}
          className={`hidden sm:flex items-center gap-2 px-3 py-2 border text-xs font-bold rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer ${
            isZenMode 
              ? "bg-slate-900 text-white border-slate-900" 
              : "bg-white text-slate-900 border-slate-200 hover:bg-slate-100"
          }`}
          title="Alternar Modo Foco (Zen Mode)"
        >
          <Eye className="w-4 h-4" />
          <span className="hidden sm:inline">Modo Foco</span>
        </button>

        <button
          onClick={() => setTutorialModalOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-2 bg-indigo-100 text-indigo-700 border border-indigo-200 hover:bg-indigo-200 text-xs font-bold rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
          title="Ver tutorial passo a passo"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Como Usar</span>
        </button>

        {!isReadOnly && currentPdfId && (
          <button
            onClick={togglePublic}
            className={`flex items-center gap-2 px-3 py-2 border text-xs font-bold rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer ${
              isPublic 
                ? "bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200" 
                : "bg-white text-slate-900 border-slate-200 hover:bg-slate-100"
            }`}
            title={isPublic ? "Documento Público. Clique para desativar." : "Tornar Público (Compartilhar Link)"}
          >
            {isPublic ? <Users className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isPublic ? "Público" : "Compartilhar"}</span>
          </button>
        )}

        <button
          onClick={copyPromptToClipboard}
          className="flex items-center gap-2 px-3 py-2 bg-white text-slate-900 border border-slate-200 hover:bg-yellow-300 text-xs font-bold rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
          title="Copie o prompt e cole no ChatGPT se a geração interna estiver fora do ar."
        >
          <Copy className="w-4 h-4" />
          <span className="hidden sm:inline">Copiar Prompt</span>
        </button>

        {isAuthenticated ? (
          <div className="flex items-center gap-2.5 bg-white pl-3 pr-1 py-1 rounded-full border border-slate-200 shadow-sm">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-900">{username}</span>
              <span className="text-[9px] text-slate-500 font-bold">{userEmail}</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-sky-400 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-900 uppercase">
              {username ? username[0] : "U"}
            </div>
            <button
              onClick={() => setActiveTab("profile")}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                activeTab === "profile" 
                  ? "bg-slate-900 text-white" 
                  : "hover:bg-slate-200 text-slate-500 hover:text-slate-900"
              }`}
              title="Perfil"
              id="profile-header-btn"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setAuthMode("login");
              setAuthModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg border border-slate-200 shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] transition-all cursor-pointer"
            id="open-login-btn"
          >
            <LogIn className="w-4 h-4" />
            <span className="hidden sm:inline">Acessar Plataforma</span>
            <span className="sm:hidden">Entrar</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
