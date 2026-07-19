/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useState, useEffect, useRef, useTransition } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Printer,
  Sparkles,
  Save,
  Download,
  Trash2,
  Plus,
  User,
  LogOut,
  LogIn,
  BookOpenText,
  GitFork,
  FileText,
  History,
  Code,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ChevronRight,
  Mail,
  Lock,
  Loader2,
  Eye,
  Settings,
  HelpCircle,
  Copy
} from "lucide-react";
import {
  THEME_CONFIGS,
  FORMAT_THEMES,
  SAMPLE_STUDY_SHEET,
  SAMPLE_MINDMAP
} from "./themes";
import Editor from "@monaco-editor/react";

declare var html2pdf: any;

const QUICK_TEMPLATES = [
  {
    label: "📝 Resumo de História",
    text: "Fazer um resumo didático sobre a Revolução Industrial contendo causas, principais invenções (máquina a vapor, tear mecânico) e consequências sociais e econômicas. Adicionar uma tabela comparativa dos blocos sociais."
  },
  {
    label: "🧪 Ficha de Anatomia",
    text: "Ficha explicativa detalhada sobre o Sistema Cardiovascular. Descrever o trajeto do sangue (pequena e grande circulação), as funções do coração e vasos sanguíneos principais, usando caixas coloridas para termos chaves."
  },
  {
    label: "📐 Fórmulas de Física",
    text: "Um guia de fórmulas rápidas para a Cinemática e Dinâmica no ENEM. Incluir explicações breves das variáveis, dicas práticas de resolução de exercícios e blocos de atenção para as armadilhas comuns."
  },
  {
    label: "🗺️ Mapa de Programação",
    text: "Estrutura passo a passo sobre os principais conceitos do JavaScript moderno (Arrow Functions, Promises, Destructuring, ES Modules). Ideal para revisão rápida antes de uma prova prática."
  }
];

const formatMindMapHTML = (htmlContent: string) => {
  if (!htmlContent || htmlContent.trim() === '') return htmlContent;
  if (htmlContent.includes('mindmap-container')) {
    return htmlContent;
  }

  // Remove tags de estilo para evitar conflitos na extração
  const cleanHTML = htmlContent.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '');

  const parser = new DOMParser();
  const doc = parser.parseFromString(cleanHTML, 'text/html');

  const h1 = doc.querySelector('h1');
  let h1Text = h1 ? h1.innerHTML : '';
  let skipFirstH2 = false;

  if (!h1Text) {
    const firstH2 = doc.querySelector('h2');
    if (firstH2) {
      h1Text = firstH2.innerHTML;
      skipFirstH2 = true;
    } else {
      h1Text = 'TÓPICO CENTRAL';
    }
  }

  const branches: any[] = [];
  let currentBranch: any = null;

  const elements = Array.from(doc.body ? doc.body.children : doc.children);

  elements.forEach((node: any) => {
    if (node.tagName === 'H1') {
      return;
    }

    if (node.tagName === 'H2') {
      if (skipFirstH2) {
        skipFirstH2 = false;
        return;
      }
      if (currentBranch) {
        branches.push(currentBranch);
      }
      currentBranch = {
        title: node.innerHTML,
        content: []
      };
    } else {
      if (currentBranch) {
        currentBranch.content.push(node.outerHTML);
      }
    }
  });

  if (currentBranch) {
    branches.push(currentBranch);
  }

  if (branches.length === 0 && !h1) {
    return htmlContent;
  }

  // Limita a 4 ramos por página para caber perfeitamente no A4 paisagem
  const maxBranchesPerPage = 4;
  const pagesHTML: string[] = [];
  const colors = ['node-pink', 'node-green', 'node-purple', 'node-orange', 'node-blue', 'node-yellow'];

  for (let i = 0; i < branches.length; i += maxBranchesPerPage) {
    const pageBranches = branches.slice(i, i + maxBranchesPerPage);

    // Distribui os ramos da página (metade esquerda, metade direita)
    const half = Math.ceil(pageBranches.length / 2);
    const leftBranches = pageBranches.slice(0, half);
    const rightBranches = pageBranches.slice(half);

    const renderBranch = (branch: any, index: number) => {
      const colorClass = colors[(i + index) % colors.length];
      return `
        <div class="mindmap-node ${colorClass}">
          <h2>${branch.title}</h2>
          ${branch.content.join('\n')}
        </div>
      `;
    };

    const leftHTML = leftBranches.map((b: any, idx: number) => renderBranch(b, idx)).join('\n');
    const rightHTML = rightBranches.map((b: any, idx: number) => renderBranch(b, idx + half)).join('\n');

    const pageHTML = `
      <div class="mindmap-container">
        <div class="mindmap-column column-left">
          ${leftHTML}
        </div>
        <div class="mindmap-center">
          <div class="center-icon">💡</div>
          <h1>${h1Text}</h1>
        </div>
        <div class="mindmap-column column-right">
          ${rightHTML}
        </div>
      </div>
    `;
    pagesHTML.push(pageHTML);
  }

  // Une as páginas com uma quebra de página A4
  return pagesHTML.join('\n<div class="pagebreak"></div>\n');
};

export default function App() {
  // Authentication & Session States
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  // PDF / Document Management States
  const [pdfsList, setPdfsList] = useState<Array<{ id: number; title: string }>>([]);
  const [currentPdfId, setCurrentPdfId] = useState<number | null>(null);
  const [title, setTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [htmlContent, setHtmlContent] = useState<string>(SAMPLE_STUDY_SHEET);

  // Nielsen's Heuristics: State tracking for Visibility of System Status (Heuristic 1)
  const [initialTitle, setInitialTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [initialHtml, setInitialHtml] = useState<string>(SAMPLE_STUDY_SHEET);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Nielsen's Heuristics: User Control and Freedom (Heuristic 3) - Undo history
  const [lastDeletedPdf, setLastDeletedPdf] = useState<{ title: string; htmlContent: string } | null>(null);

  // Nielsen's Heuristics: Aesthetic and consistent dialogs - Custom Delete Confirmation modal states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [pdfIdToDelete, setPdfIdToDelete] = useState<number | null>(null);

  // Theme & Format selection
  const [selectedFormat, setSelectedFormat] = useState<"pdf" | "mindmap">("pdf");
  const [selectedTheme, setSelectedTheme] = useState<string>("classic");

  // UI Tabs & Views
  const [activeTab, setActiveTab] = useState<"ai" | "editor" | "guide">("ai");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(0);

  // AI Generator Form States
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGenerating, startGeneratingTransition] = useTransition();

  // Auth UI Modal States
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot" | "reset">("login");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authCode, setAuthCode] = useState<string>("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState<string>("");
  const [serverOtpHint, setServerOtpHint] = useState<string | null>(null);

  // Notification Toast state
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const monacoEditorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any) => {
    monacoEditorRef.current = editor;
  };

  const insertSnippet = (snippetHtml: string) => {
    const iframe = iframeRef.current;
    if (iframe && document.activeElement === iframe) {
      iframe.contentWindow?.document.execCommand('insertHTML', false, snippetHtml);
      iframe.contentWindow?.document.body.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    const editor = monacoEditorRef.current;
    if (editor) {
      const selection = editor.getSelection();
      const op = { identifier: { major: 1, minor: 1 }, range: selection, text: snippetHtml, forceMoveMarkers: true };
      editor.executeEdits("snippets", [op]);
      editor.focus();
    } else {
      setHtmlContent((prev: string) => prev + '\n' + snippetHtml);
    }
  };

  const execIframeCommand = (command: string, value: string | undefined = undefined) => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.document.execCommand(command, false, value);
      iframe.contentWindow.document.body.dispatchEvent(new Event('input', { bubbles: true }));
      iframe.contentWindow.focus();
    }
  };

  const triggerImageUpload = () => {
    const url = prompt("Digite a URL da imagem:");
    if (url) {
      execIframeCommand('insertImage', url);
    }
  };

  // Auto-hide notification toast
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Nielsen's Heuristics: Visibility of System Status (Heuristic 1) - Sync unsaved modifications state
  useEffect(() => {
    if (title.trim() !== initialTitle.trim() || htmlContent.trim() !== initialHtml.trim()) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [title, htmlContent, initialTitle, initialHtml]);

  // Nielsen's Heuristics: Flexibility and Efficiency of Use (Heuristic 7) - Keyboards accelerators for quick interactions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid capturing shortcuts if modal forms or typical inputs are typing
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      
      // Save: Ctrl + S / Cmd + S
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        savePdfDocument();
      }

      // Print: Ctrl + P / Cmd + P
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        triggerPrint();
      }

      // Toggle views: Ctrl + E / Cmd + E
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
        e.preventDefault();
        if (window.innerWidth < 1024) {
          setMobileView((prev: "edit" | "preview") => prev === "edit" ? "preview" : "edit");
        } else {
          setActiveTab((prev: "ai" | "editor" | "guide") => prev === "editor" ? "ai" : "editor");
        }
        showToast("Visualização alternada via atalho!", "info");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [token, isAuthenticated, currentPdfId, title, htmlContent, isDirty]);

  // Load session from localStorage on initial render
  useEffect(() => {
    const savedToken = localStorage.getItem("printweb_token");
    if (savedToken) {
      setToken(savedToken);
      fetchProtectedProfile(savedToken);
    }
  }, []);

  // Sync historical document list when logged in
  useEffect(() => {
    if (isAuthenticated && token) {
      fetchPdfsHistory();
    } else {
      setPdfsList([]);
    }
  }, [isAuthenticated, token]);

  // Handle format and theme changes to load template defaults if the user hasn't modified much
  const handleFormatChange = (format: "pdf" | "mindmap") => {
    setSelectedFormat(format);
    if (format === "pdf") {
      setSelectedTheme("classic");
      // Only swap default sample if editor matches the other template's default
      if (htmlContent.trim() === SAMPLE_MINDMAP.trim() || htmlContent === "") {
        setHtmlContent(SAMPLE_STUDY_SHEET);
        setTitle("Ficha de Estudos - Ciclo de Krebs");
        setInitialHtml(SAMPLE_STUDY_SHEET);
        setInitialTitle("Ficha de Estudos - Ciclo de Krebs");
      }
    } else {
      setSelectedTheme("mindmap");
      if (htmlContent.trim() === SAMPLE_STUDY_SHEET.trim() || htmlContent === "") {
        setHtmlContent(SAMPLE_MINDMAP);
        setTitle("Mapa Mental - React Hooks");
        setInitialHtml(SAMPLE_MINDMAP);
        setInitialTitle("Mapa Mental - React Hooks");
      }
    }
  };

  // Profile Fetch to verify Session Validity
  const fetchProtectedProfile = async (sessionToken: string) => {
    try {
      const res = await fetch("/protected", {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIsAuthenticated(true);
        setUserEmail(data.session?.email || "");
        setUsername(data.session?.username || "Estudante");
      } else {
        // Token expired or invalid
        handleLogoutLocal();
      }
    } catch (err) {
      console.error("Error verifying profile:", err);
    }
  };

  // Fetch PDFs List from Backend
  const fetchPdfsHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch("/pdfs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPdfsList(data);
      }
    } catch (err) {
      console.error("Error fetching PDFs:", err);
    }
  };

  // Show Toast Toast Notification helper
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ type, message });
  };

  // Trigger Local Logout
  const handleLogoutLocal = () => {
    localStorage.removeItem("printweb_token");
    setToken(null);
    setIsAuthenticated(false);
    setUserEmail(null);
    setUsername(null);
    setCurrentPdfId(null);
    showToast("Sessão encerrada.", "info");
  };

  // Authenticate (Login, Register, Forgot, Reset) submissions
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === "login") {
        const res = await fetch("/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem("printweb_token", data.accessToken);
          setToken(data.accessToken);
          setIsAuthenticated(true);
          setAuthModalOpen(false);
          // Refresh profile details
          fetchProtectedProfile(data.accessToken);
          showToast("Bem-vindo de volta ao PrintWeb!", "success");
        } else {
          showToast(data.error || "Erro ao realizar login.", "error");
        }
      } else if (authMode === "register") {
        const res = await fetch("/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: authUsername, email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem("printweb_token", data.accessToken);
          setToken(data.accessToken);
          setIsAuthenticated(true);
          setAuthModalOpen(false);
          fetchProtectedProfile(data.accessToken);
          showToast("Cadastro realizado com sucesso!", "success");
        } else {
          showToast(data.error || "Erro ao realizar cadastro.", "error");
        }
      } else if (authMode === "forgot") {
        const res = await fetch("/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthMode("reset");
          showToast("Código enviado com sucesso!", "success");
          // Extract visual helper since it is in testing environment
          setServerOtpHint("Para testes locais, o código de 6 dígitos foi enviado no terminal do servidor.");
        } else {
          showToast(data.error || "Erro ao processar solicitação.", "error");
        }
      } else if (authMode === "reset") {
        const res = await fetch("/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: authEmail,
            code: authCode,
            newPassword: authPassword,
            confirmPassword: authConfirmPassword
          })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthMode("login");
          setServerOtpHint(null);
          showToast("Senha redefinida com sucesso! Faça seu login.", "success");
        } else {
          showToast(data.error || "Erro ao redefinir senha.", "error");
        }
      }
    } catch (err) {
      console.error("Auth action error:", err);
      showToast("Falha ao comunicar com o servidor.", "error");
    }
  };

  // Load an existing PDF into the Workspace
  const loadPdfDocument = async (id: number) => {
    if (!token) return;
    try {
      const res = await fetch(`/pdfs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentPdfId(data.id);
        setTitle(data.title);
        setHtmlContent(data.htmlContent);
        
        // Update initial state for tracking modifications (Heuristic 1: Visibility of system status)
        setInitialTitle(data.title);
        setInitialHtml(data.htmlContent);
        setIsDirty(false);
        
        // Auto-detect format based on keywords or structure inside the html content
        if (data.htmlContent.includes("mindmap-container")) {
          setSelectedFormat("mindmap");
          setSelectedTheme("mindmap");
        } else {
          setSelectedFormat("pdf");
          setSelectedTheme("classic");
        }
        
        showToast(`Documento "${data.title}" carregado.`, "success");
      } else {
        showToast("Erro ao carregar o documento.", "error");
      }
    } catch (err) {
      showToast("Não foi possível carregar o documento.", "error");
    }
  };

  // Save or Update document in DB
  const savePdfDocument = async () => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      setAuthMode("login");
      showToast("Por favor, faça login para salvar seus documentos.", "info");
      return;
    }

    if (!title.trim() || !htmlContent.trim()) {
      showToast("O título e o conteúdo não podem estar vazios.", "error");
      return;
    }

    try {
      const method = currentPdfId ? "PUT" : "POST";
      const url = currentPdfId ? `/pdfs/${currentPdfId}` : "/pdfs";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, htmlContent })
      });

      const data = await res.json();
      if (res.ok) {
        showToast(data.message, "success");
        
        // Reset original baseline to track subsequent changes (Heuristic 1: Visibility of system status)
        setInitialTitle(title);
        setInitialHtml(htmlContent);
        setIsDirty(false);

        if (method === "POST" && data.pdf?.id) {
          setCurrentPdfId(data.pdf.id);
        }
        fetchPdfsHistory();
      } else {
        showToast(data.error || "Erro ao salvar documento.", "error");
      }
    } catch (err) {
      showToast("Falha ao salvar no banco de dados.", "error");
    }
  };

  // Nielsen's Heuristics: User Control and Freedom (Heuristic 3) - Custom Delete Request & Undo support
  const requestDeletePdf = (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid loading document on sidebar
    setPdfIdToDelete(id);
    setDeleteConfirmOpen(true);
  };

  // Nielsen's Heuristics: Restore deleted documents from history (Emergency Exit / Heuristic 3)
  const restoreDeletedDocument = async () => {
    if (!lastDeletedPdf || !token) return;
    try {
      const res = await fetch("/pdfs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: lastDeletedPdf.title,
          htmlContent: lastDeletedPdf.htmlContent
        })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.pdf?.id) {
          setCurrentPdfId(data.pdf.id);
          setTitle(lastDeletedPdf.title);
          setHtmlContent(lastDeletedPdf.htmlContent);
          setInitialTitle(lastDeletedPdf.title);
          setInitialHtml(lastDeletedPdf.htmlContent);
          setIsDirty(false);
        }
        showToast("Documento restaurado com sucesso!", "success");
        setLastDeletedPdf(null);
        fetchPdfsHistory();
      } else {
        showToast("Não foi possível restaurar o rascunho.", "error");
      }
    } catch (err) {
      showToast("Falha de conexão ao restaurar.", "error");
    }
  };

  // Confirm delete and save state backup for "Undo" (Heuristic 3)
  const confirmDeletePdf = async () => {
    if (!pdfIdToDelete || !token) return;
    const id = pdfIdToDelete;
    
    // Backup item first to enable instant "Undo" (Heuristic 3)
    const itemToBackup = pdfsList.find((p: { id: number; title: string }) => p.id === id);
    if (itemToBackup) {
      if (currentPdfId === id) {
        setLastDeletedPdf({ title: title, htmlContent: htmlContent });
      } else {
        try {
          const detailRes = await fetch(`/pdfs/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (detailRes.ok) {
            const detailData = await detailRes.json();
            setLastDeletedPdf({ title: detailData.title, htmlContent: detailData.htmlContent });
          }
        } catch (backupErr) {
          console.error("Backup failed", backupErr);
        }
      }
    }

    setDeleteConfirmOpen(false);
    setPdfIdToDelete(null);

    try {
      const res = await fetch(`/pdfs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast("Documento excluído. Clique em 'Desfazer' para restaurar.", "success");
        if (currentPdfId === id) {
          setCurrentPdfId(null);
          
          const defaultTitle = selectedFormat === "pdf" ? "Nova Ficha de Estudos" : "Novo Mapa Mental";
          const defaultHtml = selectedFormat === "pdf" ? SAMPLE_STUDY_SHEET : SAMPLE_MINDMAP;
          setTitle(defaultTitle);
          setHtmlContent(defaultHtml);
          setInitialTitle(defaultTitle);
          setInitialHtml(defaultHtml);
          setIsDirty(false);
        }
        fetchPdfsHistory();
      } else {
        showToast("Erro ao excluir o documento.", "error");
      }
    } catch (err) {
      showToast("Falha ao comunicar com o servidor.", "error");
    }
  };

  // Nielsen's Heuristics: Error Prevention (Heuristic 5) - Safety confirmation on reset
  const startNewDocument = () => {
    if (isDirty) {
      const confirmReset = window.confirm("Você possui alterações não salvas. Tem certeza que deseja descartar suas alterações atuais e iniciar uma nova ficha?");
      if (!confirmReset) return;
    }
    
    setCurrentPdfId(null);
    const defaultTitle = selectedFormat === "pdf" ? "Nova Ficha de Estudos" : "Novo Mapa Mental";
    const defaultHtml = selectedFormat === "pdf" ? SAMPLE_STUDY_SHEET : SAMPLE_MINDMAP;
    
    setTitle(defaultTitle);
    setHtmlContent(defaultHtml);
    setInitialTitle(defaultTitle);
    setInitialHtml(defaultHtml);
    setIsDirty(false);
    
    showToast("Rascunho limpo! Comece a escrever ou use a IA.", "info");
  };

  // Call Gemini Direct Generation via Backend Proxy
  const generateWithAI = () => {
    if (!aiNotes.trim()) {
      showToast("Escreva o assunto ou anotações para gerar.", "error");
      return;
    }

    const themePrompt = THEME_CONFIGS[selectedTheme]?.prompt || THEME_CONFIGS["classic"].prompt;

    startGeneratingTransition(async () => {
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            notes: aiNotes,
            theme: selectedTheme,
            promptTemplate: themePrompt
          })
        });

        const data = await res.json();
        if (res.ok) {
          setHtmlContent(data.htmlContent);
          
          let newTitle = `Ficha - ${aiNotes.slice(0, 30)}...`;
          const match = data.htmlContent.match(/<h1>([^<]+)<\/h1>/i);
          if (match && match[1]) {
            newTitle = match[1].trim();
          }
          
          setTitle(newTitle);
          setInitialHtml(data.htmlContent);
          setInitialTitle(newTitle);
          setIsDirty(false);
          
          setActiveTab("editor");
          showToast("Ficha de estudos gerada com perfeição!", "success");
        } else {
          showToast(data.error || "Ocorreu um erro ao gerar com IA.", "error");
        }
      } catch (err: any) {
        console.error(err);
        showToast("Não foi possível conectar com a IA.", "error");
      }
    });
  };

  const copyPromptToClipboard = async () => {
    const themePrompt = THEME_CONFIGS[selectedTheme]?.prompt || THEME_CONFIGS["classic"].prompt;
    try {
      await navigator.clipboard.writeText(themePrompt);
      showToast("Prompt copiado para a área de transferência!", "success");
    } catch (err) {
      showToast("Erro ao copiar o prompt.", "error");
    }
  };

  const isSyncingRef = useRef(false);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'IFRAME_CONTENT_UPDATE') {
        isSyncingRef.current = true;
        setHtmlContent(e.data.html);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Update iframe innerHTML manually to preserve focus during WYSIWYG edits
  useEffect(() => {
    const iframe = iframeRef.current;
    
    const updateIframe = () => {
      if (iframe && iframe.contentDocument) {
        if (!isSyncingRef.current) {
          const body = iframe.contentDocument.body;
          const displayHtml = selectedFormat === 'mindmap' ? formatMindMapHTML(htmlContent) : getCleanHtmlContent();
          if (body && body.innerHTML !== displayHtml) {
            const scrollTop = iframe.contentWindow?.scrollY || 0;
            body.innerHTML = displayHtml;
            // Only scroll if there's actually a height to scroll to
            if (scrollTop > 0) {
              iframe.contentWindow?.scrollTo(0, scrollTop);
            }
          }
        }
        isSyncingRef.current = false;
      }
    };

    updateIframe();
    if (iframe) {
      iframe.addEventListener('load', updateIframe);
      return () => iframe.removeEventListener('load', updateIframe);
    }
  }, [htmlContent, selectedFormat, selectedTheme, previewRefreshKey]);

  // Strip <style> tags generated by AI so the Theme CSS takes full effect
  const getCleanHtmlContent = () => {
    return htmlContent.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '');
  };

  // Build the live visual preview styled code to put in iframe srcDoc (without content to prevent reloads)
  const getBaseIframeHtml = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <style>
            ${config.css}
          </style>
        </head>
        <body contenteditable="true" style="outline: none;">
        </body>
        <script>
          document.body.addEventListener('input', function() {
            window.parent.postMessage({ type: 'IFRAME_CONTENT_UPDATE', html: document.body.innerHTML }, '*');
          });
        </script>
      </html>
    `;
  };

  // Print PDF using native engine from Iframe context
  const triggerPrint = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === 'mindmap' ? formatMindMapHTML(htmlContent) : getCleanHtmlContent();
    const printHtml = `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <style>
            ${config.css}
          </style>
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
      setTimeout(function() {
        printWindow.print();
      }, 500);
    } else {
      showToast("Erro ao abrir caixa de impressão. Tente baixar o PDF.", "error");
    }
  };

  // Download high-fidelity PDF locally via html2pdf.js bundle
  const downloadPdf = () => {
    if (!html2pdf) {
      showToast("Biblioteca PDF ainda não carregada. Aguarde.", "error");
      return;
    }

    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === 'mindmap' ? formatMindMapHTML(htmlContent) : getCleanHtmlContent();
    
    const overrideStyle = `
      <style>
        body {
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          box-shadow: none !important;
          border: none !important;
          background: #ffffff !important;
        }
        html { background: #ffffff !important; }
      </style>
    `;

    const finalHTMLForDownload = `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <style>
            ${config.css}
          </style>
          ${overrideStyle}
        </head>
        <body style="outline: none;">
          ${displayHtml}
        </body>
      </html>
    `;

    const options = {
      margin: selectedFormat === "mindmap" ? [10, 10, 10, 10] : [15, 15, 15, 15],
      filename: `${title.toLowerCase().replace(/[^a-z0-9\u00C0-\u00FF]+/g, "_")}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: selectedFormat === "mindmap" ? "landscape" : "portrait"
      },
      pagebreak: { mode: ['css', 'legacy'] }
    };

    html2pdf().set(options).from(finalHTMLForDownload).save()
      .then(() => showToast("PDF baixado com sucesso!", "success"))
      .catch((err: any) => {
        console.error(err);
        showToast("Erro ao processar PDF.", "error");
      });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans overflow-x-hidden antialiased select-none">
      
      {/* Header Bar */}
      <header className="h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-20 shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Toggle Sidebar"
            id="toggle-sidebar-btn"
          >
            <History className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/10">
              <Printer className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-800">
                Print<span className="text-sky-600">Web</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono px-2 py-0.5 bg-sky-50 rounded text-sky-700 border border-sky-100/50">
                
              </span>
            </div>
          </div>
        </div>

        {/* User profile controls / Authentication */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5 bg-slate-100 pl-3 pr-1 py-1 rounded-full border border-slate-200/60">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-700">{username}</span>
                <span className="text-[9px] text-slate-500 font-mono">{userEmail}</span>
              </div>
              <div className="w-7 h-7 rounded-full bg-sky-600 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm">
                {username ? username[0] : "U"}
              </div>
              <button
                onClick={handleLogoutLocal}
                className="p-1.5 hover:bg-slate-200 rounded-full text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                title="Sair"
                id="logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthMode("login");
                setAuthModalOpen(true);
              }}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white text-xs font-semibold rounded-lg shadow-sm shadow-sky-600/10 transition-all cursor-pointer"
              id="open-login-btn"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Acessar Plataforma</span>
              <span className="sm:hidden">Entrar</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        
        {/* Mobile Backdrop Overlay for Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-25"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Left Sidebar: Document History & Custom Themes Panel */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="fixed lg:relative inset-y-0 left-0 z-30 h-full border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 overflow-hidden shadow-xl lg:shadow-none"
              id="sidebar-panel"
            >
              {/* Sidebar Header */}
              <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
                <span className="font-bold text-xs tracking-wider text-slate-700 uppercase flex items-center gap-2">
                  <History className="w-4 h-4 text-sky-500" />
                  Suas Fichas & Histórico
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={startNewDocument}
                    className="px-2 py-1 text-xs font-semibold text-sky-600 hover:text-sky-700 hover:bg-sky-50 border border-sky-100 rounded flex items-center gap-1 transition-colors cursor-pointer bg-white"
                    title="Criar novo rascunho em branco"
                    id="new-draft-btn"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Novo
                  </button>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-1 text-slate-400 hover:text-slate-600 rounded"
                    title="Fechar Histórico"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Saved Document History List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {isAuthenticated ? (
                  pdfsList.length > 0 ? (
                    pdfsList.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (isDirty) {
                            const confirmChange = window.confirm("Você possui alterações não salvas. Deseja descartar suas alterações atuais para carregar este documento?");
                            if (!confirmChange) return;
                          }
                          loadPdfDocument(item.id);
                          // Auto close sidebar on mobile after choosing a document
                          if (window.innerWidth < 1024) {
                            setSidebarOpen(false);
                          }
                        }}
                        className={`group p-3 rounded-lg flex items-center justify-between text-left cursor-pointer transition-all border ${
                          currentPdfId === item.id
                            ? "bg-sky-50/80 border-sky-200 text-sky-800"
                            : "bg-transparent hover:bg-slate-200/50 border-transparent text-slate-600 hover:text-slate-800"
                        }`}
                        id={`pdf-history-item-${item.id}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <FileText className={`w-4 h-4 shrink-0 ${currentPdfId === item.id ? "text-sky-500" : "text-slate-400"}`} />
                          <span className="text-xs font-semibold truncate">{item.title}</span>
                        </div>
                        <button
                          onClick={(e) => requestDeletePdf(item.id, e)}
                          className="p-1 hover:bg-slate-200/80 rounded text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          title="Excluir do histórico"
                          id={`delete-pdf-btn-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4">
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Nenhum documento salvo ainda. Escreva ou use a IA e salve para manter seu histórico.
                      </p>
                    </div>
                  )
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-4 bg-white rounded-lg border border-slate-200 shadow-xs mt-2">
                    <HelpCircle className="w-8 h-8 text-sky-400 mb-2" />
                    <h4 className="text-xs font-bold text-slate-700 mb-1">Modo Visitante (Offline)</h4>
                    <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed mb-3">
                      Seu progresso atual é temporário. Faça login para persistir suas fichas em nuvem.
                    </p>
                    <button
                      onClick={() => {
                        setAuthMode("login");
                        setAuthModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[10px] font-bold rounded text-slate-700 border border-slate-300 cursor-pointer"
                    >
                      Acessar Conta
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar Footer: Selection Options */}
              <div className="p-4 border-t border-slate-200 bg-white space-y-4">
                {/* Format selection */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Formato de Saída
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
                    <button
                      onClick={() => handleFormatChange("pdf")}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        selectedFormat === "pdf"
                          ? "bg-sky-600 text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-800 hover:bg-slate-200/50"
                      }`}
                    >
                      <BookOpenText className="w-3.5 h-3.5" />
                      Ficha PDF
                    </button>
                    <button
                      onClick={() => handleFormatChange("mindmap")}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        selectedFormat === "mindmap"
                          ? "bg-sky-600 text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-800 hover:bg-slate-200/50"
                      }`}
                    >
                      <GitFork className="w-3.5 h-3.5" />
                      Mapa Mental
                    </button>
                  </div>
                </div>

                {/* Theme selection */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Tema Visual
                  </label>
                  <select
                    value={selectedTheme}
                    onChange={(e) => setSelectedTheme(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-sky-500 cursor-pointer shadow-xs"
                    id="theme-select-dropdown"
                  >
                    {FORMAT_THEMES[selectedFormat].map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Info Note description */}
                <div className="p-3 bg-sky-50/50 rounded-lg border border-sky-100">
                  <div className="flex gap-2 text-[10px] leading-relaxed text-slate-600">
                    <Info className="w-3.5 h-3.5 shrink-0 text-sky-500" />
                    <div>
                      {selectedTheme === "classic" && "Azul escuro clássico com toques dourados finos, ideal para resumos acadêmicos e corporativos."}
                      {selectedTheme === "minimalist" && "Estilo moderno e escandinavo sem serifa, focado no conteúdo e elegância do espaço vazio."}
                      {selectedTheme === "executive" && "Editorial serifado sóbrio na cor Borgonha, ideal para leituras jurídicas e históricas de peso."}
                      {selectedTheme === "notebook" && "Caderno escolar pautado horizontalmente com linhas azuis de caneta e detalhes de post-it."}
                      {selectedTheme === "timeline" && "Design cronológico por marcos de linha vertical contínua, fantástico para história e processos seqüenciais."}
                      {selectedTheme === "mindmap" && "Neo-brutalist de alta energia. Distribui o assunto em ramos coloridos em disposição paisagem (landscape)."}
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Center Section: AI Generator, HTML Code Editor or Guide Tabs */}
        <section className={`flex-1 lg:flex flex-col min-w-0 bg-slate-50 border-r border-slate-200 ${mobileView === "edit" ? "flex" : "hidden"}`}>
          
          {/* Header Tab Menu */}
          <div className="h-12 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("ai")}
                className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "ai"
                    ? "bg-slate-50 text-sky-600 border border-slate-200/60 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                id="ai-tab-btn"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                Gerador com IA
              </button>
              <button
                onClick={() => setActiveTab("editor")}
                className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "editor"
                    ? "bg-slate-50 text-sky-600 border border-slate-200/60 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                id="editor-tab-btn"
              >
                <Code className="w-3.5 h-3.5 text-slate-500" />
                Editor HTML
              </button>
              <button
                onClick={() => setActiveTab("guide")}
                className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "guide"
                    ? "bg-slate-50 text-sky-600 border border-slate-200/60 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                id="guide-tab-btn"
              >
                <Info className="w-3.5 h-3.5 text-slate-500" />
                Guia do Tema
              </button>
            </div>
            
            {/* Title display & Save State badge (Heuristic 1: Visibility of system status) */}
            <div className="hidden md:flex items-center gap-2.5 max-w-[250px] lg:max-w-[400px]">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Título:</span>
              <div className="flex items-center gap-1.5 border-b border-transparent hover:border-slate-200 focus-within:border-sky-500 transition-all pb-0.5">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none px-1 min-w-[150px]"
                  placeholder="Título do Documento..."
                  id="document-title-input"
                />
                {isDirty ? (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/50 rounded flex items-center gap-1 shrink-0 animate-pulse" title="Alterações não salvas">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                    Alterado
                  </span>
                ) : (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/50 rounded flex items-center gap-1 shrink-0" title="Todas as alterações foram salvas">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    Salvo
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {activeTab === "ai" && (
                <motion.div
                  key="ai-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
                >
                  <div className="max-w-2xl mx-auto w-full space-y-6 py-2 sm:py-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-sky-50 text-sky-600 rounded text-[10px] font-bold font-mono tracking-wider uppercase border border-sky-100/50">
                          Inteligência Artificial
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                        Crie Materiais de Estudo em Segundos
                      </h2>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        Digite um assunto, conceitos chaves, ou escolha um dos nossos modelos didáticos rápidos abaixo. O assistente Gemini formatará o material instantaneamente seguindo a risca a identidade visual do tema.
                      </p>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4 relative overflow-hidden">
                      {/* Live Process Tracker (Heuristic 1: Visibility of system status) */}
                      {isGenerating && (
                        <div className="absolute inset-0 bg-white/95 backdrop-blur-xs z-15 flex flex-col items-center justify-center p-6 space-y-4 text-center">
                          <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
                          <div className="space-y-1.5">
                            <p className="text-xs font-bold text-slate-800">Processando com Inteligência Artificial...</p>
                            <p className="text-[10px] text-slate-500 max-w-xs animate-pulse">
                              Organizando dados estruturais, gerando tabelas didáticas e injetando as classes do tema. Por favor, aguarde.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="space-y-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Escolha um Modelo Rápido para Começar (Heurística de Reconhecimento):
                        </label>
                        <div className="flex flex-wrap gap-1.5 pb-1">
                          {QUICK_TEMPLATES.map((tpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setAiNotes(tpl.text);
                                showToast(`Modelo "${tpl.label.split(" ")[1]}" carregado!`, "info");
                              }}
                              className="px-2.5 py-1 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-200 rounded-full text-[10px] font-semibold text-slate-600 hover:text-sky-700 transition-all cursor-pointer shadow-2xs"
                            >
                              {tpl.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Seu Assunto, Roteiro ou Anotações Brutas
                        </label>
                        <div className="relative">
                          <textarea
                            value={aiNotes}
                            onChange={(e) => setAiNotes(e.target.value)}
                            rows={8}
                            className="w-full bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all font-sans leading-relaxed resize-none shadow-2xs"
                            placeholder="Cole aqui anotações de aula, tópicos avulsos ou escreva o tema desejado..."
                            id="ai-notes-textarea"
                          />
                          <div className="absolute bottom-3 right-3 text-[10px] text-slate-400 font-mono">
                            {aiNotes.length} caracteres
                          </div>
                        </div>
                      </div>

                      {/* Sparkle Generation Button */}
                      <button
                        onClick={generateWithAI}
                        disabled={isGenerating || !aiNotes.trim()}
                        className={`w-full py-3 px-6 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                          isGenerating
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                            : "bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 active:from-sky-700 active:to-blue-700 text-white shadow-sm shadow-sky-600/10 cursor-pointer pulsing-effect"
                        }`}
                        id="generate-ai-btn"
                      >
                        <Sparkles className="w-4 h-4 text-sky-200" />
                        Gerar Ficha de Estudos Estilizada
                      </button>

                      {/* Copy Prompt Button */}
                      <button
                        onClick={copyPromptToClipboard}
                        className="w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-[11px] font-bold transition-all bg-white text-slate-600 border border-slate-200 hover:border-sky-300 hover:text-sky-600 hover:bg-sky-50 active:bg-sky-100 shadow-2xs cursor-pointer mt-2"
                        title="Copie o prompt e cole no ChatGPT se a geração interna estiver fora do ar."
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copiar Prompt para usar em IA Externa
                      </button>
                      
                      {/* Loading status box */}
                      {isGenerating && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 bg-sky-50/60 border border-sky-100 rounded-xl text-center space-y-1"
                        >
                          <p className="text-xs font-bold text-sky-700">Heurística: Visibilidade de Status</p>
                          <p className="text-[10px] text-slate-500 italic">
                            O assistente Gemini está aplicando estruturas ergonômicas para otimizar sua leitura e memorização.
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "editor" && (
                <motion.div
                  key="editor-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full flex flex-col"
                >
                  <div className="flex-1 flex flex-col p-4 sm:p-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Código HTML Estrutural (Sua Ficha / Mapa Mental)
                      </label>
                      <div className="flex gap-1 overflow-x-auto pb-1" style={{ maxWidth: '60%' }}>
                        <span className="text-[10px] font-bold text-slate-400 mr-2 flex items-center">Blocos:</span>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<div class="info">\n  <span class="tag">Dica</span> Digite sua dica aqui...\n</div>\n')} className="bg-sky-50 text-sky-600 hover:bg-sky-100 px-2 py-1 rounded text-[10px] font-bold transition-colors whitespace-nowrap">💡 Dica</button>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<div class="warn">\n  <span class="tag">Aviso</span> Digite seu aviso aqui...\n</div>\n')} className="bg-amber-50 text-amber-600 hover:bg-amber-100 px-2 py-1 rounded text-[10px] font-bold transition-colors whitespace-nowrap">⚠️ Aviso</button>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<table class="lines">\n  <thead>\n    <tr><th>Coluna 1</th><th>Coluna 2</th><th>Coluna 3</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Dado 1</td><td>Dado 2</td><td>Dado 3</td></tr>\n  </tbody>\n</table>\n')} className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-2 py-1 rounded text-[10px] font-bold transition-colors whitespace-nowrap">📊 Tabela</button>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<hr style="border: 0; border-top: 2px dashed #ccc; margin: 20px 0;" />\n')} className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-2 py-1 rounded text-[10px] font-bold transition-colors whitespace-nowrap">✂️ Linha</button>
                        <button onMouseDown={(e) => e.preventDefault()} onClick={() => insertSnippet('<table style="width: 100%; border-spacing: 15px; border-collapse: separate;">\n  <tr>\n    <td style="width: 50%; padding: 20px; background-color: #f8fafc; border-radius: 10px; border: 2px solid #e2e8f0; vertical-align: top;">\n      <h3 style="margin-top: 0; color: #0f172a; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px;">Lado Esquerdo</h3>\n      <p>Escreva o conteúdo do lado esquerdo aqui...</p>\n    </td>\n    <td style="width: 50%; padding: 20px; background-color: #f8fafc; border-radius: 10px; border: 2px solid #e2e8f0; vertical-align: top;">\n      <h3 style="margin-top: 0; color: #0f172a; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px;">Lado Direito</h3>\n      <p>Escreva o conteúdo do lado direito aqui...</p>\n    </td>\n  </tr>\n</table>\n')} className="bg-purple-50 text-purple-600 hover:bg-purple-100 px-2 py-1 rounded text-[10px] font-bold transition-colors whitespace-nowrap">📑 Colunas</button>
                      </div>
                    </div>
                    <div className="flex-1 w-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                      <Editor
                        height="100%"
                        language="html"
                        theme="light"
                        value={htmlContent}
                        onChange={(val) => setHtmlContent(val || '')}
                        onMount={handleEditorDidMount}
                        options={{
                          minimap: { enabled: false },
                          fontSize: 14,
                          wordWrap: "on",
                          formatOnPaste: true,
                          padding: { top: 16 }
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "guide" && (
                <motion.div
                  key="guide-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full p-4 sm:p-6 overflow-y-auto space-y-6"
                >
                  <div className="max-w-2xl mx-auto w-full space-y-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-800">Guia de Classes Visual</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Este tema possui classes CSS exclusivas que você ou a IA podem utilizar no código HTML para criar caixas flutuantes, tabelas e avisos integrados.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <span className="text-[10px] font-mono font-bold text-blue-500 uppercase">Informação / Dica</span>
                        <div className="p-3 bg-blue-50 border-l-4 border-blue-500 text-blue-800 text-xs rounded-r-lg">
                          <strong>Dica:</strong> Seu texto explicativo vai aqui.
                        </div>
                        <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-2 rounded overflow-x-auto">
{`<div class="info">
  <span class="tag">Dica</span>
  Seu texto...
</div>`}
                        </pre>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <span className="text-[10px] font-mono font-bold text-green-600 uppercase">Exposição / Sucesso</span>
                        <div className="p-3 bg-green-50 border-l-4 border-green-500 text-green-800 text-xs rounded-r-lg">
                          <strong>Importante:</strong> Informações de alto valor.
                        </div>
                        <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-2 rounded overflow-x-auto">
{`<div class="what">
  <span class="tag">Importante</span>
  Seu texto...
</div>`}
                        </pre>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <span className="text-[10px] font-mono font-bold text-amber-600 uppercase">Atenção / Alerta</span>
                        <div className="p-3 bg-amber-50 border-l-4 border-amber-500 text-amber-800 text-xs rounded-r-lg">
                          <strong>Atenção:</strong> Pontos que requerem cuidado.
                        </div>
                        <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-2 rounded overflow-x-auto">
{`<div class="warn">
  <span class="tag">Atenção</span>
  Seu texto...
</div>`}
                        </pre>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <span className="text-[10px] font-mono font-bold text-rose-600 uppercase">Perigo / Crítico</span>
                        <div className="p-3 bg-rose-50 border-l-4 border-rose-500 text-rose-800 text-xs rounded-r-lg">
                          <strong>Cuidado:</strong> Evite erros e armadilhas.
                        </div>
                        <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-2 rounded overflow-x-auto">
{`<div class="crit">
  <span class="tag">Cuidado</span>
  Seu texto...
</div>`}
                        </pre>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <span className="text-[10px] font-mono font-bold text-sky-600 uppercase block">Linha de Tabela Formatada</span>
                      <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-3 rounded overflow-x-auto">
{`<table class="lines">
  <thead>
    <tr><th>Assunto</th><th>Detalhe</th></tr>
  </thead>
  <tbody>
    <tr><td>Ciclo de Krebs</td><td>Ocorre na mitocôndria.</td></tr>
  </tbody>
</table>`}
                      </pre>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <span className="text-[10px] font-mono font-bold text-sky-600 uppercase block">Quebra de Página Forçada (Impressão)</span>
                      <p className="text-[11px] text-slate-500">
                        Use para forçar o início de uma nova folha A4 em relatórios longos.
                      </p>
                      <pre className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 p-3 rounded">
{`<div class="pagebreak"></div>`}
                      </pre>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Section: Real-time Interactive Preview IFrame */}
        <section className={`flex-1 lg:flex flex-col min-w-0 bg-slate-100 overflow-hidden relative ${mobileView === "preview" ? "flex" : "hidden"}`}>
          
          {/* Preview Toolbar */}
          <div className="h-12 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-500" />
              <span className="text-xs font-bold text-slate-700">
                Visualização em Tempo Real (A4)
              </span>
            </div>

            {/* Print & Download actions */}
            <div className="flex gap-2">
              <button
                onClick={triggerPrint}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-850 rounded-lg flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
                title="Imprimir ou salvar PDF pelo navegador"
                id="print-btn"
              >
                <Printer className="w-4 h-4 text-sky-500" />
                <span className="hidden sm:inline">Imprimir</span>
              </button>
              
              <button
                onClick={downloadPdf}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer shadow-sm shadow-sky-600/10"
                title="Baixar PDF gerado de alta qualidade"
                id="download-pdf-btn"
              >
                <Download className="w-4 h-4" />
                Baixar PDF
              </button>

              <button
                onClick={savePdfDocument}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-sky-600 rounded-lg flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
                title="Salvar alterações no banco de dados"
                id="save-draft-btn"
              >
                <Save className="w-4 h-4 text-sky-500" />
                <span className="hidden sm:inline">Salvar</span>
              </button>
            </div>
          </div>

          {/* IFrame Area with sandboxed responsive styling */}
          <div className="flex-1 bg-slate-100 p-2 sm:p-4 overflow-y-auto flex flex-col items-center">
            <div className="w-full max-w-4xl flex gap-2 p-2 bg-white rounded-t-xl border border-slate-200 border-b-0">
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('bold')} className="p-1 px-2 font-bold bg-slate-100 rounded hover:bg-slate-200 text-xs">N</button>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('italic')} className="p-1 px-2 italic bg-slate-100 rounded hover:bg-slate-200 text-xs">I</button>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('underline')} className="p-1 px-2 underline bg-slate-100 rounded hover:bg-slate-200 text-xs">S</button>
              <input type="color" onMouseDown={(e) => e.preventDefault()} onChange={(e) => execIframeCommand('foreColor', e.target.value)} title="Cor do Texto" className="w-6 h-6 p-0 border-none cursor-pointer rounded" />
              <input type="color" onMouseDown={(e) => e.preventDefault()} defaultValue="#ffff00" onChange={(e) => execIframeCommand('hiliteColor', e.target.value)} title="Cor de Fundo" className="w-6 h-6 p-0 border-none cursor-pointer rounded" />
              <button onMouseDown={(e) => e.preventDefault()} onClick={triggerImageUpload} className="p-1 px-2 bg-slate-100 rounded hover:bg-slate-200 text-xs" title="Inserir Imagem">🖼️</button>
            </div>
            <div className="w-full h-full max-w-4xl bg-white rounded-b-xl overflow-hidden shadow-md relative border border-slate-200">
              <iframe
                ref={iframeRef}
                key={previewRefreshKey + selectedTheme}
                srcDoc={getBaseIframeHtml()}
                title="Visual Preview Frame"
                className="w-full h-full border-none bg-[#faf9f6]"
                sandbox="allow-same-origin allow-scripts allow-modals"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Bottom Navigation Bar (Toggle between Edit and Preview tabs) */}
      <div className="lg:hidden h-14 bg-white border-t border-slate-200 flex items-center justify-around px-6 shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] z-10">
        <button
          onClick={() => setMobileView("edit")}
          className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition-all cursor-pointer ${
            mobileView === "edit"
              ? "text-sky-600 bg-sky-50 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
          id="mobile-nav-edit-btn"
        >
          <Code className="w-4.5 h-4.5" />
          <span className="text-[10px] tracking-tight">Editar & IA</span>
        </button>
        <button
          onClick={() => setMobileView("preview")}
          className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition-all cursor-pointer ${
            mobileView === "preview"
              ? "text-sky-600 bg-sky-50 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
          id="mobile-nav-preview-btn"
        >
          <Eye className="w-4.5 h-4.5" />
          <span className="text-[10px] tracking-tight">Ficha (A4)</span>
        </button>
      </div>

      {/* Floating System Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border flex items-start gap-3 max-w-sm bg-white/95 backdrop-blur-md"
            style={{
              backgroundColor:
                notification.type === "success"
                  ? "rgba(16, 185, 129, 0.08)"
                  : notification.type === "error"
                  ? "rgba(239, 68, 68, 0.08)"
                  : "rgba(14, 165, 233, 0.08)",
              borderColor:
                notification.type === "success"
                  ? "rgba(16, 185, 129, 0.25)"
                  : notification.type === "error"
                  ? "rgba(239, 68, 68, 0.25)"
                  : "rgba(14, 165, 233, 0.25)",
              color:
                notification.type === "success"
                  ? "#065f46"
                  : notification.type === "error"
                  ? "#991b1b"
                  : "#0369a1"
            }}
            id="notification-toast"
          >
            {notification.type === "success" && <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />}
            {notification.type === "error" && <XCircle className="w-5 h-5 shrink-0 text-rose-600" />}
            {notification.type === "info" && <AlertTriangle className="w-5 h-5 shrink-0 text-sky-600" />}
            
            <div className="space-y-1">
              <p className="text-xs font-bold leading-relaxed">
                {notification.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authentication Modal Backdrop */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden"
              id="auth-modal"
            >
              {/* Close Button */}
              <button
                onClick={() => {
                  setAuthModalOpen(false);
                  setServerOtpHint(null);
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer"
                id="close-auth-modal-btn"
              >
                <XCircle className="w-5 h-5" />
              </button>

              <div className="text-center mb-6 space-y-2">
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  {authMode === "login" && "Acesse sua Conta"}
                  {authMode === "register" && "Crie sua Conta Grátis"}
                  {authMode === "forgot" && "Esqueceu sua senha?"}
                  {authMode === "reset" && "Defina sua Nova Senha"}
                </h3>
                <p className="text-xs text-slate-500 max-w-[280px] mx-auto leading-relaxed">
                  {authMode === "login" && "Entre para salvar suas fichas de estudo e manter seu histórico sincronizado."}
                  {authMode === "register" && "Cadastre-se para obter acesso a todos os recursos de formatação inteligente."}
                  {authMode === "forgot" && "Forneça seu e-mail registrado. Um código OTP de 6 dígitos será enviado."}
                  {authMode === "reset" && "Insira o código de 6 dígitos e sua nova senha de acesso."}
                </p>
              </div>

              {/* Form Submission */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === "register" && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nome de Usuário
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                        placeholder="Ex: João da Silva"
                        id="auth-username-input"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Endereço de E-mail
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                      placeholder="seu-email@provedor.com"
                      id="auth-email-input"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                {authMode === "reset" && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Código de Verificação (OTP de 6 dígitos)
                    </label>
                    <input
                      type="text"
                      required
                      value={authCode}
                      onChange={(e) => setAuthCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs text-slate-800 text-center font-mono tracking-widest placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                      placeholder="000000"
                      maxLength={6}
                      id="auth-otp-code-input"
                    />
                  </div>
                )}

                {(authMode === "login" || authMode === "register" || authMode === "reset") && (
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {authMode === "reset" ? "Nova Senha" : "Senha de Acesso"}
                      </label>
                      {authMode === "login" && (
                        <button
                          type="button"
                          onClick={() => setAuthMode("forgot")}
                          className="text-[10px] font-semibold text-sky-600 hover:text-sky-500 transition-colors cursor-pointer"
                        >
                          Esqueceu a senha?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                        placeholder="••••••••"
                        id="auth-password-input"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                )}

                {authMode === "reset" && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Confirme a Nova Senha
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={authConfirmPassword}
                        onChange={(e) => setAuthConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                        placeholder="••••••••"
                        id="auth-confirm-password-input"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-sky-600/10 cursor-pointer mt-2"
                  id="submit-auth-btn"
                >
                  {authMode === "login" && "Entrar na Conta"}
                  {authMode === "register" && "Criar minha Conta"}
                  {authMode === "forgot" && "Solicitar Código"}
                  {authMode === "reset" && "Redefinir minha Senha"}
                </button>
              </form>

              {/* Server OTP Hint Block for sandbox visual help */}
              {serverOtpHint && (
                <div className="mt-4 p-3 bg-sky-50 border border-sky-100 rounded-lg text-[10px] leading-relaxed text-sky-700 font-semibold">
                  {serverOtpHint}
                </div>
              )}

              {/* Mode Toggles */}
              <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                {authMode === "login" && (
                  <p className="text-[11px] text-slate-500">
                    Não possui uma conta?{" "}
                    <button
                      onClick={() => setAuthMode("register")}
                      className="font-bold text-sky-600 hover:text-sky-500 hover:underline transition-colors cursor-pointer"
                    >
                      Cadastre-se gratuitamente
                    </button>
                  </p>
                )}
                {authMode === "register" && (
                  <p className="text-[11px] text-slate-500">
                    Já possui registro?{" "}
                    <button
                      onClick={() => setAuthMode("login")}
                      className="font-bold text-sky-600 hover:text-sky-500 hover:underline transition-colors cursor-pointer"
                    >
                      Faça seu login
                    </button>
                  </p>
                )}
                {(authMode === "forgot" || authMode === "reset") && (
                  <button
                    onClick={() => {
                      setAuthMode("login");
                      setServerOtpHint(null);
                    }}
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-500 hover:underline transition-colors cursor-pointer"
                  >
                    Voltar para o Login
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Nielsen's Heuristics: Heuristic 3 & 5 - Beautiful Custom Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center"
              id="custom-delete-confirmation-modal"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-black text-slate-800 tracking-tight">Excluir Ficha de Estudos?</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Tem certeza de que deseja remover esta ficha do seu histórico na nuvem? Esta ação pode ser desfeita imediatamente após a exclusão.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmOpen(false);
                    setPdfIdToDelete(null);
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-lg text-slate-600 transition-colors cursor-pointer border border-slate-200"
                  id="cancel-delete-btn"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDeletePdf}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-xs font-bold text-white rounded-lg transition-all cursor-pointer shadow-sm shadow-rose-200"
                  id="confirm-delete-btn"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Nielsen's Heuristics: Heuristic 3 & 9 - Undo / Error Recovery Floating Toast */}
      <AnimatePresence>
        {lastDeletedPdf && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-45 bg-slate-900 text-white rounded-xl py-3.5 px-5 shadow-xl flex items-center gap-4 border border-slate-800 max-w-sm"
            id="undo-history-toast"
          >
            <div className="space-y-0.5">
              <p className="text-xs font-bold flex items-center gap-1 text-sky-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                Ficha Excluída
              </p>
              <p className="text-[10px] text-slate-300 font-medium truncate max-w-[200px]">
                "{lastDeletedPdf.title}"
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={restoreDeletedDocument}
                className="px-2.5 py-1 bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-[10px] font-bold text-slate-900 rounded-md transition-colors cursor-pointer"
                id="undo-deleted-pdf-btn"
              >
                Desfazer
              </button>
              <button
                type="button"
                onClick={() => setLastDeletedPdf(null)}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
                title="Fechar aviso"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
