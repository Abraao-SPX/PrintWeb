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
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  XCircle,
  ExternalLink,
  ChevronRight,
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  Settings,
  HelpCircle,
  Copy,
  Menu,
  Moon,
  Sun,
  Maximize,
  Minimize
} from "lucide-react";
import {
  THEME_CONFIGS,
  FORMAT_THEMES,
  SAMPLE_STUDY_SHEET,
  SAMPLE_MINDMAP
} from "./themes";
import Editor from "@monaco-editor/react";
import CookieConsent from "./components/modals/CookieConsent";
import TermsOfService from "./components/modals/TermsOfService";
import PrivacyPolicy from "./components/modals/PrivacyPolicy";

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
  const [mindmapHtmlContent, setMindmapHtmlContent] = useState<string>("");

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
  
  // App Appearance
  const [isAppDarkMode, setIsAppDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("printweb-dark-mode") === "true";
  });

  useEffect(() => {
    if (isAppDarkMode) {
      document.documentElement.classList.add("dark-theme");
      localStorage.setItem("printweb-dark-mode", "true");
    } else {
      document.documentElement.classList.remove("dark-theme");
      localStorage.setItem("printweb-dark-mode", "false");
    }
  }, [isAppDarkMode]);

  // UI Tabs & Views
  const [activeTab, setActiveTab] = useState<"ai" | "editor" | "components" | "profile">("ai");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(0);
  const [previewExpanded, setPreviewExpanded] = useState<boolean>(false);

  // AI Generator Form States
  const [aiMode, setAiMode] = useState<"generate" | "format" | "flashcard" | "quiz">("generate");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGenerating, startGeneratingTransition] = useTransition();

  const [showLanding, setShowLanding] = useState<boolean>(!localStorage.getItem("printweb_token"));
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot" | "reset">("login");
  const [externalAIGuideOpen, setExternalAIGuideOpen] = useState<boolean>(false);
  
  // Nielsen's Heuristics: Help and Documentation (Heuristic 10)
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authCode, setAuthCode] = useState<string>("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState<string>("");
  const [serverOtpHint, setServerOtpHint] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [termsModalOpen, setTermsModalOpen] = useState<boolean>(false);
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState<boolean>(false);
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);

  // Notification Toast state
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const [userProfile, setUserProfile] = useState<{ id: number, username: string, email: string, role: string, emailVerified: boolean } | null>(null);
  const [verificationInput, setVerificationInput] = useState<string>("");

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const monacoEditorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any) => {
    monacoEditorRef.current = editor;
  };

  const insertSnippet = (snippetHtml: string) => {
    const iframe = iframeRef.current;
    if (activeTab === "components" && iframe && iframe.contentDocument) {
      const doc = iframe.contentDocument;
      
      // Tratamento especial para inserção de nós do mapa mental
      if (snippetHtml.includes('mindmap-node')) {
        const selection = doc.getSelection();
        let targetColumn = doc.querySelector('.column-left') || doc.querySelector('.mindmap-column');
        
        if (selection && selection.anchorNode) {
          const node = selection.anchorNode.nodeType === 3 ? selection.anchorNode.parentNode : selection.anchorNode;
          const closestColumn = (node as Element)?.closest?.('.mindmap-column');
          if (closestColumn) {
            targetColumn = closestColumn;
          }
        }
        
        if (targetColumn) {
          const tempDiv = doc.createElement('div');
          tempDiv.innerHTML = snippetHtml.trim();
          const newNode = tempDiv.firstElementChild;
          if (newNode) {
            targetColumn.appendChild(newNode);
            const editorNode = doc.getElementById('editor-content') || doc.body;
            editorNode.dispatchEvent(new Event('input', { bubbles: true }));
            return;
          }
        }
      }

      doc.execCommand('insertHTML', false, snippetHtml);
      const editorNode = doc.getElementById('editor-content') || doc.body;
      editorNode.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    
    if (iframe && document.activeElement === iframe) {
      iframe.contentDocument?.execCommand('insertHTML', false, snippetHtml);
      const editorNode = iframe.contentDocument?.getElementById('editor-content') || iframe.contentDocument?.body;
      editorNode?.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    const editor = monacoEditorRef.current;
    if (editor && activeTab === "editor") {
      const selection = editor.getSelection();
      const op = { identifier: { major: 1, minor: 1 }, range: selection, text: snippetHtml, forceMoveMarkers: true };
      editor.executeEdits("snippets", [op]);
      editor.focus();
    } else {
      if (selectedFormat === "mindmap") {
        setMindmapHtmlContent((prev: string) => (prev || formatMindMapHTML(htmlContent)) + '\n' + snippetHtml);
      } else {
        setHtmlContent((prev: string) => prev + '\n' + snippetHtml);
        setMindmapHtmlContent("");
      }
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
    } else {
      setAuthModalOpen(true);
    }
    
    // LGPD Modal listeners
    const openPrivacy = () => setPrivacyPolicyOpen(true);
    const openTerms = () => setTermsModalOpen(true);
    window.addEventListener('open-privacy-policy', openPrivacy);
    window.addEventListener('open-terms', openTerms);
    
    return () => {
      window.removeEventListener('open-privacy-policy', openPrivacy);
      window.removeEventListener('open-terms', openTerms);
    };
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
      const res = await fetch("/me", {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIsAuthenticated(true);
        setUserEmail(data.email || "");
        setUsername(data.username || "Estudante");
        setUserProfile(data);
      } else {
        // Se a rota /me falhar, tenta a antiga /protected para compatibilidade se necessário, ou desloga
        handleLogoutLocal();
      }
    } catch (err) {
      console.error("Error verifying profile:", err);
    }
  };

  const handleRequestVerification = async () => {
    const token = localStorage.getItem("printweb_token");
    if (!token) return;
    try {
      const res = await fetch("/request-verification", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Código enviado!", "success");
      } else {
        showToast(data.error || "Erro ao solicitar código", "error");
      }
    } catch (err) {
      showToast("Erro na comunicação com o servidor", "error");
    }
  };

  const handleVerifyCode = async () => {
    const token = localStorage.getItem("printweb_token");
    if (!token) return;
    try {
      const res = await fetch("/verify-email", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ code: verificationInput })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "E-mail verificado!", "success");
        setVerificationInput("");
        fetchProtectedProfile(token); // Reload profile
      } else {
        showToast(data.error || "Código inválido", "error");
      }
    } catch (err) {
      showToast("Erro ao verificar código", "error");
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
    setAuthModalOpen(false);
    setShowLanding(true);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("ATENÇÃO! Esta ação não pode ser desfeita. Tem certeza que deseja excluir sua conta e todos os seus dados permanentemente?")) {
      return;
    }
    
    try {
      const res = await fetch("/api/lgpd/my-data", { 
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast("Conta excluída com sucesso. Lamentamos ver você partir.", "success");
        handleLogoutLocal();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Erro ao excluir conta.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Erro de conexão ao excluir conta.", "error");
    }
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
        setMindmapHtmlContent("");
        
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
        body: JSON.stringify({ 
           title, 
           htmlContent: selectedFormat === 'mindmap' ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) : htmlContent 
        })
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
          setMindmapHtmlContent("");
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
          setMindmapHtmlContent("");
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
    setMindmapHtmlContent("");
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

    let themePrompt = THEME_CONFIGS[selectedTheme]?.prompt || THEME_CONFIGS["classic"].prompt;
    
    if (aiMode === "format") {
      themePrompt = `ATUE APENAS COMO UM DESIGNER/FORMATADOR. 
NÃO INVENTE MATÉRIA OU CONTEÚDO EXTRA. O usuário irá colar suas próprias anotações de aula ou textos crus.
Seu único objetivo é organizar esse texto usando as estruturas HTML visuais listadas abaixo.
Crie subtítulos pertinentes, converta blocos de texto em listas com bullet points, destaque palavras-chave em negrito, utilize tabelas ou caixas de dicas (quando apropriado), e distribua tudo perfeitamente dentro do layout. Mantenha a fidelidade da matéria original.

${themePrompt}`;
    } else if (aiMode === "flashcard") {
      themePrompt = `ATUE COMO UM CRIADOR DE FLASHCARDS.
O usuário enviou um texto ou anotações. Você deve ler e interpretar esse texto e criar EXATAMENTE 10 Flashcards (perguntas e respostas interativas) baseados nele.
MUITO IMPORTANTE: A sua resposta DEVE ser EXCLUSIVAMENTE o código HTML.
Você NÃO deve colocar Markdown de código (\`\`\`html ou similar). APENAS o HTML, que começa com <div class="flashcard-container">.
Siga EXATAMENTE esta estrutura HTML para CADA flashcard:

<div class="flashcard-container">
  <div class="flashcard" onclick="this.classList.toggle('flipped')">
    <div class="flashcard-inner">
      <div class="flashcard-front"><div class="flashcard-text">PERGUNTA AQUI?</div></div>
      <div class="flashcard-back"><div class="flashcard-text">RESPOSTA AQUI</div></div>
    </div>
  </div>
  <!-- repita o <div class="flashcard"...> 10 vezes -->
</div>`;
    } else if (aiMode === "quiz") {
      themePrompt = `ATUE COMO UM GERADOR DE QUESTÕES E SIMULADOS.
O usuário enviou um tema ou anotações. Você deve criar uma lista de questões sobre esse assunto.
REGRAS OBRIGATÓRIAS:
1. Numere cada questão sequencialmente (ex: 1., 2., 3.).
2. NÃO forneça a resposta ou a alternativa correta logo após a questão.
3. Se forem de múltipla escolha, liste as alternativas (a, b, c, d).
4. No FINAL do documento, crie uma seção separada chamada "Gabarito" ou "Respostas" e liste todas as respostas juntas de uma só vez (ex: 1-A, 2-C, etc., ou a explicação se for dissertativa).
5. O resultado DEVE ser apenas o código HTML formatado com as tags do tema (h1, h2, p, ul, li).
NÃO use \`\`\`html no início ou fim.

${themePrompt}`;
    }

    startGeneratingTransition(async () => {
      try {
        const token = localStorage.getItem("printweb_token");
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": token ? `Bearer ${token}` : ""
          },
          body: JSON.stringify({
            notes: aiNotes,
            theme: selectedTheme,
            promptTemplate: themePrompt
          })
        });

        const data = await res.json();
        if (res.ok) {
          setHtmlContent(data.htmlContent);
          setMindmapHtmlContent("");
          
          let newTitle = aiMode === "flashcard" ? `Flashcards - ${aiNotes.slice(0, 30)}...` : (aiMode === "quiz" ? `Simulado - ${aiNotes.slice(0, 30)}...` : `Ficha - ${aiNotes.slice(0, 30)}...`);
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
          showToast(data.error || "Falha ao gerar o material.", "error");
        }
      } catch (err: any) {
        console.error(err);
        showToast("Não foi possível conectar com a IA.", "error");
      }
    });
  };

  const copyPromptToClipboard = async () => {
    let themePrompt = THEME_CONFIGS[selectedTheme]?.prompt || THEME_CONFIGS["classic"].prompt;
    if (aiMode === "flashcard") {
      themePrompt = `ATUE COMO UM CRIADOR DE FLASHCARDS.
O usuário enviou um texto ou anotações. Você deve ler e interpretar esse texto e criar EXATAMENTE 10 Flashcards (perguntas e respostas interativas) baseados nele.
MUITO IMPORTANTE: A sua resposta DEVE ser EXCLUSIVAMENTE o código HTML.
Você NÃO deve colocar Markdown de código (\`\`\`html ou similar). APENAS o HTML, que começa com <div class="flashcard-container">.
Siga EXATAMENTE esta estrutura HTML para CADA flashcard:

<div class="flashcard-container">
  <div class="flashcard" onclick="this.classList.toggle('flipped')">
    <div class="flashcard-inner">
      <div class="flashcard-front"><div class="flashcard-text">PERGUNTA AQUI?</div></div>
      <div class="flashcard-back"><div class="flashcard-text">RESPOSTA AQUI</div></div>
    </div>
  </div>
  <!-- repita o <div class="flashcard"...> 10 vezes -->
</div>\n\nTexto:\n` + aiNotes;
    } else if (aiMode === "format") {
      themePrompt = `ATUE APENAS COMO UM DESIGNER/FORMATADOR. 
NÃO INVENTE MATÉRIA OU CONTEÚDO EXTRA. O usuário irá colar suas próprias anotações de aula ou textos crus.
Seu único objetivo é organizar esse texto usando as estruturas HTML visuais listadas abaixo.
Crie subtítulos pertinentes, converta blocos de texto em listas com bullet points, destaque palavras-chave em negrito, utilize tabelas ou caixas de dicas (quando apropriado), e distribua tudo perfeitamente dentro do layout. Mantenha a fidelidade da matéria original.

${themePrompt}\n\nTexto:\n` + aiNotes;
    } else {
        themePrompt = `Atue como um gerador inteligente de material didático. Transforme as seguintes anotações em um material de estudo bem formatado usando exclusivamente tags HTML (como <h1>, <h2>, <p>, <ul>, <li>, <strong>, etc.). Você não precisa incluir as tags <html>, <head> ou <body>. Apenas o conteúdo interno.
Tema selecionado pelo usuário: ${selectedTheme}.

${themePrompt}
\n\nAqui estão as anotações do usuário: \n` + aiNotes;
    }

    try {
      await navigator.clipboard.writeText(themePrompt);
      setExternalAIGuideOpen(true);
    } catch (err) {
      showToast("Erro ao copiar o prompt.", "error");
    }
  };

  const isSyncingRef = useRef(false);

  const selectedFormatRef = useRef(selectedFormat);
  useEffect(() => {
    selectedFormatRef.current = selectedFormat;
  }, [selectedFormat]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'IFRAME_CONTENT_UPDATE') {
        isSyncingRef.current = true;
        if (selectedFormatRef.current === 'mindmap') {
            setMindmapHtmlContent(e.data.html);
        } else {
            setHtmlContent(e.data.html);
            setMindmapHtmlContent("");
        }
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
          const editorNode = iframe.contentDocument.getElementById('editor-content') || iframe.contentDocument.body;
          const displayHtml = selectedFormat === 'mindmap' ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) : getCleanHtmlContent();
          if (editorNode && editorNode.innerHTML !== displayHtml) {
            const scrollTop = iframe.contentWindow?.scrollY || 0;
            editorNode.innerHTML = displayHtml;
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
  }, [htmlContent, mindmapHtmlContent, selectedFormat, selectedTheme, previewRefreshKey]);

  // Strip <style> tags generated by AI so the Theme CSS takes full effect
  const getCleanHtmlContent = () => {
    const bodyMatch = htmlContent.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let clean = bodyMatch ? bodyMatch[1] : htmlContent;
    return clean.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '');
  };

  // Build the live visual preview styled code to put in iframe srcDoc (without content to prevent reloads)
  const getBaseIframeHtml = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Fira+Code:wght@300..700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
          <style>
            html {
              background-color: #f1f5f9;
              padding: 20px;
              box-sizing: border-box;
              min-height: 100%;
            }
            body {
              max-width: 794px;
              margin: 0 auto;
              background-color: #ffffff;
              min-height: 1123px;
              padding: 40px;
              box-sizing: border-box;
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
              border-radius: 4px;
              position: relative;
              display: flex;
              flex-direction: column;
            }
            #editor-content {
              outline: none;
              flex-grow: 1;
              min-height: 100%;
              cursor: text;
            }
            ${config.css}
            #floating-toolbar {
              display: none;
              position: absolute;
              background: #0f172a;
              border-radius: 8px;
              padding: 6px;
              box-shadow: 0 10px 15px -3px rgba(0,0,0,0.2);
              z-index: 99999;
              gap: 4px;
              align-items: center;
              transition: opacity 0.2s;
            }
            #floating-toolbar button {
              background: transparent;
              border: none;
              color: white;
              cursor: pointer;
              padding: 6px 10px;
              border-radius: 4px;
              font-family: sans-serif;
              font-size: 14px;
              font-weight: bold;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            #floating-toolbar button:hover {
              background: #334155;
            }
            #floating-toolbar input[type="color"] {
              width: 24px;
              height: 24px;
              border: none;
              padding: 0;
              border-radius: 4px;
              cursor: pointer;
              background: transparent;
              margin: 0 4px;
            }
            .divider {
              width: 1px;
              height: 20px;
              background: #334155;
              margin: 0 4px;
            }
          </style>
        </head>
        <body>
          <div id="editor-content" contenteditable="true"></div>
          <div id="floating-toolbar" contenteditable="false">
            <button onclick="document.execCommand('bold', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Negrito">B</button>
            <button onclick="document.execCommand('italic', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Itálico">I</button>
            <button onclick="document.execCommand('underline', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Sublinhado">U</button>
            <div class="divider"></div>
            <input type="color" oninput="document.execCommand('foreColor', false, this.value); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Cor do Texto" />
            <input type="color" value="#ffff00" oninput="document.execCommand('hiliteColor', false, this.value); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Cor de Fundo" />
          </div>
        </body>
        <script>
          const editorContent = document.getElementById('editor-content');
          editorContent.addEventListener('input', function() {
            window.parent.postMessage({ type: 'IFRAME_CONTENT_UPDATE', html: editorContent.innerHTML }, '*');
          });
          
          document.addEventListener('selectionchange', function() {
            const selection = window.getSelection();
            const toolbar = document.getElementById('floating-toolbar');
            if (selection && selection.toString().trim() !== '' && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              const rect = range.getBoundingClientRect();
              const bodyRect = document.body.getBoundingClientRect();
              
              toolbar.style.display = 'flex';
              
              const toolbarHeight = toolbar.offsetHeight || 40;
              const top = rect.top - bodyRect.top - toolbarHeight - 12;
              const left = rect.left - bodyRect.left + (rect.width / 2) - (toolbar.offsetWidth / 2);
              
              toolbar.style.top = Math.max(0, top) + 'px';
              toolbar.style.left = Math.max(0, left) + 'px';
            } else {
              toolbar.style.display = 'none';
            }
          });

          document.getElementById('floating-toolbar').addEventListener('mousedown', function(e) {
            e.preventDefault();
          });

          // Permite clicar em qualquer lugar da tela (margens ou fundo) para focar no editor
          document.addEventListener('click', function(e) {
            if (
              e.target === document.documentElement || 
              e.target === document.body || 
              e.target.id === 'editor-content' ||
              (e.target.classList && (e.target.classList.contains('mindmap-container') || e.target.classList.contains('mindmap-column')))
            ) {
              const editor = document.getElementById('editor-content');
              
              // Se o último elemento for tabela, aviso ou bloco e o usuário clicou no fundo,
              // injetamos um parágrafo vazio para ele conseguir digitar abaixo!
              const lastChild = editor.lastElementChild;
              if (lastChild && ['TABLE', 'DIV', 'BLOCKQUOTE', 'UL', 'OL'].includes(lastChild.tagName)) {
                  const p = document.createElement('p');
                  p.innerHTML = '<br>';
                  editor.appendChild(p);
                  // Dispara o evento de input para salvar a nova linha
                  editor.dispatchEvent(new Event('input', {bubbles:true}));
              }

              editor.focus();
              
              const sel = window.getSelection();
              const range = document.createRange();
              range.selectNodeContents(editor);
              range.collapse(false);
              sel.removeAllRanges();
              sel.addRange(range);
            }
          });

          // Permite dar duplo clique em qualquer área vazia para criar uma caixa livre (posição absoluta)
          document.addEventListener('dblclick', function(e) {
            // Ignora se o usuário clicou dentro de textos ou caixas já existentes
            const isText = e.target.tagName && ['P','H1','H2','H3','H4','SPAN','B','STRONG','I','EM'].includes(e.target.tagName);
            const isInsideNode = e.target.closest('.mindmap-node') || e.target.closest('table') || e.target.closest('.info') || e.target.closest('.warn');
            
            // Só executa se for numa área de fundo / em branco
            if (!isText && !isInsideNode) {
              const isMindmap = document.querySelector('.mindmap-container') !== null;
              
              // O usuário solicitou que caixas flutuantes só sejam criadas no Mapa Mental
              if (!isMindmap) {
                 return;
              }
              
              const div = document.createElement('div');
              div.className = 'mindmap-node node-blue';
              div.innerHTML = '<h2>Novo Tópico</h2><p>Escreva aqui...</p>';
              
              div.style.position = 'absolute';
              // Posição exata do clique
              div.style.left = e.pageX + 'px';
              div.style.top = e.pageY + 'px';
              div.style.zIndex = '100';
              
              // Se tivermos um container de mapa mental, anexa nele, senão no editor principal
              const container = document.querySelector('.mindmap-container') || document.getElementById('editor-content');
              
              // Se anexar no container do mapa mental, a posição precisa ser ajustada caso o container seja relativo
              if (container.classList.contains('mindmap-container')) {
                 const rect = container.getBoundingClientRect();
                 div.style.left = (e.clientX - rect.left + container.scrollLeft) + 'px';
                 div.style.top = (e.clientY - rect.top + container.scrollTop) + 'px';
              }
              
              container.appendChild(div);
              
              // Notifica o React da nova caixa
              const editor = document.getElementById('editor-content');
              editor.dispatchEvent(new Event('input', {bubbles:true}));
              
              // Foca no novo elemento
              const targetFocus = isMindmap ? div.querySelector('h2') : div.querySelector('p');
              if (targetFocus) {
                const sel = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(targetFocus);
                sel.removeAllRanges();
                sel.addRange(range);
              }
            }
          });
        </script>
      </html>
    `;
  };

  // Print PDF using native engine from Iframe context
  const triggerPrint = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === 'mindmap' ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) : getCleanHtmlContent();
    const printHtml = `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <title>${title}</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Fira+Code:wght@300..700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
          <style>
            ${config.css}
            @media print {
              @page { margin: 0; }
              body { padding: 1.5cm !important; }
            }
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
    // @ts-ignore
    if (typeof window.html2pdf === 'undefined' && typeof html2pdf === 'undefined') {
      showToast("Biblioteca PDF ainda não carregada. Aguarde.", "error");
      return;
    }

    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === 'mindmap' ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) : getCleanHtmlContent();
    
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
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Fira+Code:wght@300..700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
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
      <CookieConsent />
      <PrivacyPolicy isOpen={privacyPolicyOpen} onClose={() => setPrivacyPolicyOpen(false)} />
      <AnimatePresence>
        {termsModalOpen && <TermsOfService onClose={() => setTermsModalOpen(false)} />}
      </AnimatePresence>
      
      <AnimatePresence>
        {showLanding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#FAFAFA] text-slate-900 overflow-y-auto selection:bg-slate-50"
          >
            {/* DOT GRID BACKGROUND */}
            <div 
              className="fixed inset-0 z-0 pointer-events-none opacity-[0.4]"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }}
            ></div>

            <div className="relative z-10">
              {/* HERO SECTION */}
              <div className="max-w-6xl mx-auto px-6 pt-32 pb-24 text-center flex flex-col items-center min-h-[90vh] justify-center">
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-bold shadow-md mb-10 transform -rotate-2"
                >
                  <FileText className="w-4 h-4" /> Inteligência Acadêmica
                </motion.div>
                
                <motion.h1 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-6xl md:text-8xl font-bold tracking-tighter leading-[1.05] mb-8"
                >
                  Do rascunho ao <br className="hidden md:block"/>
                  <span className="relative inline-block mt-2">
                    <span className="relative z-10 px-2">PDF perfeito.</span>
                    <motion.span 
                      initial={{ scaleX: 0 }} 
                      animate={{ scaleX: 1 }} 
                      transition={{ duration: 0.8, delay: 0.5, ease: "circOut" }}
                      className="absolute bottom-2 left-0 w-full h-8 bg-yellow-300 -z-10 origin-left -rotate-1"
                    ></motion.span>
                  </span>
                </motion.h1>
                
                <motion.p 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-xl md:text-2xl text-slate-600 font-medium max-w-2xl mx-auto mb-12 leading-relaxed"
                >
                  O PrintWeb estrutura as suas anotações caóticas. <br className="hidden md:block"/>
                  Gere resumos, mapas mentais e fichas de estudo em segundos.
                </motion.p>
                
                <motion.div 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col sm:flex-row items-center justify-center gap-6"
                >
                  <button
                    onClick={() => {
                      setShowLanding(false);
                      setAuthMode("register");
                      setAuthModalOpen(true);
                    }}
                    className="px-10 py-5 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-[6px_6px_0px_#cbd5e1] hover:shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all flex items-center gap-3 w-full sm:w-auto justify-center"
                  >
                    Começar a escrever <ChevronRight className="w-5 h-5" />
                  </button>
                  <a 
                    href="#demo" 
                    className="px-10 py-5 bg-white border-2 border-slate-200 text-slate-800 rounded-xl font-bold text-lg shadow-[6px_6px_0px_rgba(0,0,0,0.05)] hover:shadow-[2px_2px_0px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 transition-all flex items-center gap-3 w-full sm:w-auto justify-center"
                  >
                    Ver como funciona
                  </a>
                </motion.div>
              </div>

              {/* A MESA DE ESTUDOS (DEMO) */}
              <div id="demo" className="max-w-6xl mx-auto px-6 py-24">
                <div className="flex flex-col items-center mb-16">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-center">Como mágica (ou quase isso).</h2>
                  <p className="text-xl text-slate-500 font-medium text-center">Nossa IA lê sua bagunça e devolve diagramação editorial.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 items-stretch justify-center relative">
                  {/* Seta animada no desktop */}
                  <div className="hidden lg:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-white p-4 rounded-full border border-slate-200 shadow-md">
                    <ChevronRight className="w-8 h-8 text-slate-900" />
                  </div>

                  {/* ANTES: Rascunho */}
                  <motion.div 
                    initial={{ rotate: -3, x: -20, opacity: 0 }}
                    whileInView={{ rotate: -2, x: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    className="w-full lg:w-1/2 bg-[#FEF9C3] p-8 rounded-lg shadow-md border border-[#FDE047] relative"
                  >
                    {/* Fita adesiva */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-8 bg-white/40 backdrop-blur-sm shadow-sm rotate-2"></div>
                    
                    <div className="font-mono text-slate-500 mb-6 text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4"/> rascunho_rapido.txt
                    </div>
                    <div className="font-mono text-slate-700 text-lg space-y-3 leading-relaxed">
                      <p className="line-through decoration-red-400 decoration-2">revolucao industrial seculo 18</p>
                      <p>- maquina a vapor james watt</p>
                      <p>- pessoas indo pra cidade exodo rural</p>
                      <p className="bg-slate-50 inline-block">- condicoes mt ruins 16h/dia</p>
                    </div>
                  </motion.div>

                  {/* DEPOIS: A4 PDF */}
                  <motion.div 
                    initial={{ rotate: 3, x: 20, opacity: 0 }}
                    whileInView={{ rotate: 1, x: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    className="w-full lg:w-1/2 bg-white p-8 rounded-sm shadow-2xl border border-slate-200 relative aspect-[1/1.2] flex flex-col"
                  >
                    <div className="border-b border-slate-200 pb-4 mb-6">
                      <div className="text-3xl font-bold font-serif text-slate-900">A Revolução Industrial</div>
                      <p className="text-sm font-bold text-slate-400 font-medium mt-2">Síntese Histórica</p>
                    </div>
                    
                    <div className="flex-1 space-y-6">
                      <div className="flex gap-4">
                        <div className="w-1 bg-slate-900 rounded"></div>
                        <p className="text-slate-800 font-medium">Período de transição tecnológica no século XVIII, caracterizado pela mudança de processos artesanais para manufatura mecanizada.</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded">
                          <div className="font-bold text-slate-900 mb-1 text-sm">Inovação</div>
                          <p className="text-sm text-slate-600">Aperfeiçoamento da Máquina a Vapor por James Watt.</p>
                        </div>
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded">
                          <div className="font-bold text-slate-900 mb-1 text-sm">Demografia</div>
                          <p className="text-sm text-slate-600">Êxodo rural em massa em direção aos centros urbanos.</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute top-4 right-4 flex gap-1">
                      <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                      <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                    </div>
                  </motion.div>
                </div>
              </div>
              
              {/* OS FORMATOS */}
              <div className="py-24 border-y-2 border-slate-200 bg-white relative overflow-hidden">
                <div 
                  className="absolute inset-0 z-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
                    backgroundSize: '24px 24px'
                  }}
                ></div>
                <div className="max-w-6xl mx-auto px-6 relative z-10">
                  <div className="flex flex-col items-center mb-20 text-center">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Escolha a sua arquitetura.</h2>
                    <p className="text-xl text-slate-500 font-medium max-w-2xl">O mesmo rascunho pode ser transformado em diferentes estruturas visuais com um clique.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* PDF View */}
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-sky-500 border border-slate-200 rounded-full flex items-center justify-center shadow-sm">
                          <FileText className="text-white w-6 h-6" />
                        </div>
                        <div>
                           <h3 className="text-2xl font-bold">Ficha Estendida (PDF)</h3>
                           <p className="text-slate-500 font-medium">Para leitura linear e aprofundada.</p>
                        </div>
                      </div>
                      
                      <div className="bg-white text-slate-900 p-6 rounded shadow-xl aspect-[1/1.2] flex flex-col transform hover:scale-[1.02] transition-transform origin-top-left cursor-default border-2 border-slate-200">
                         <div className="border-b border-slate-200 pb-3 mb-4">
                           <div className="text-2xl font-bold font-serif">Neurociência Básica</div>
                           <p className="text-xs font-bold text-slate-400 font-medium mt-1">Resumo Executivo</p>
                         </div>
                         <div className="flex gap-3 mb-4">
                           <div className="w-1 bg-sky-500 rounded"></div>
                           <p className="text-slate-700 font-medium text-sm">O sistema nervoso é responsável por coordenar as ações voluntárias e involuntárias do corpo.</p>
                         </div>
                         <ul className="space-y-3 pl-4 list-disc text-sm text-slate-600 marker:text-sky-500">
                           <li><strong className="text-slate-900">Neurônios:</strong> Células primárias transmissoras de impulsos.</li>
                           <li><strong className="text-slate-900">Sinapses:</strong> Conexões de transferência de informação.</li>
                         </ul>
                      </div>
                    </div>
                    
                    {/* Mindmap View */}
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-fuchsia-500 border border-slate-200 rounded-full flex items-center justify-center shadow-sm">
                          <GitFork className="text-white w-6 h-6" />
                        </div>
                        <div>
                           <h3 className="text-2xl font-bold">Mapa Mental</h3>
                           <p className="text-slate-500 font-medium">Para memorização espacial e visual.</p>
                        </div>
                      </div>
                      
                      <div className="bg-[#f8fafc] text-slate-900 p-6 rounded shadow-xl aspect-[1/1.2] flex flex-col transform hover:scale-[1.02] transition-transform origin-top-left cursor-default overflow-hidden border-2 border-slate-200 relative">
                        <div className="flex-1 flex items-center justify-center relative w-full h-full">
                          {/* Linhas conectoras abstratas */}
                          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                             <path d="M 50% 50% L 25% 30%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                             <path d="M 50% 50% L 75% 30%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                             <path d="M 50% 50% L 50% 80%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                          </svg>
                          
                          {/* Tópico Central */}
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border border-slate-200 px-4 py-3 rounded-xl shadow-md z-10 whitespace-nowrap">
                            <span className="font-bold text-lg">💡 Neurociência</span>
                          </div>
                          
                          {/* Ramos */}
                          <div className="absolute top-[20%] left-[10%] bg-pink-100 border-2 border-pink-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#ec4899] z-10 w-32">
                            <span className="font-bold text-xs text-pink-900">Neurônios</span>
                            <div className="w-full h-1 bg-pink-200 mt-1"></div>
                          </div>
                          
                          <div className="absolute top-[20%] right-[10%] bg-emerald-100 border-2 border-emerald-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#10b981] z-10 w-32">
                            <span className="font-bold text-xs text-emerald-900">Sinapses</span>
                            <div className="w-full h-1 bg-emerald-200 mt-1"></div>
                          </div>
                          
                          <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 bg-sky-100 border-2 border-sky-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#0ea5e9] z-10 w-32 text-center">
                            <span className="font-bold text-xs text-sky-900">Córtex</span>
                            <div className="w-full h-1 bg-sky-200 mt-1"></div>
                          </div>
                          
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* FLASHCARDS DE FUNCIONALIDADES */}
              <div className="py-24">
                <div className="max-w-6xl mx-auto px-6">
                  <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-4">Feito para mentes brilhantes.</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Card 1 */}
                    <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#f8fafc] hover:shadow-[4px_4px_0px_#f8fafc] hover:-translate-y-0.5 transition-all">
                      <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center mb-6">
                        <User className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold mb-3">Para Estudantes</h3>
                      <p className="text-slate-600 font-medium">Fichas de revisão e mapas mentais gerados a partir da anotação de aula. Estude menos, absorva mais.</p>
                    </div>
                    {/* Card 2 */}
                    <div className="bg-slate-900 text-white border border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#cbd5e1] hover:shadow-[4px_4px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all">
                      <div className="w-12 h-12 bg-slate-800 text-yellow-400 rounded-xl flex items-center justify-center mb-6">
                        <Code className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold mb-3">Para Desenvolvedores</h3>
                      <p className="text-slate-300 font-medium">Gere documentações, cheatsheets e estruturas neo-brutalistas com blocos de código formatados nativamente.</p>
                    </div>
                    {/* Card 3 */}
                    <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#f8fafc] hover:shadow-[4px_4px_0px_#f8fafc] hover:-translate-y-0.5 transition-all">
                      <div className="w-12 h-12 bg-fuchsia-100 text-fuchsia-600 rounded-xl flex items-center justify-center mb-6">
                        <BookOpenText className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold mb-3">Para Professores</h3>
                      <p className="text-slate-600 font-medium">Produza listas de exercícios e apostilas com layout executivo prontas para a sala de aula.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <footer className="mt-20 border-t border-slate-200 bg-white relative z-20">
                <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-900 p-2.5 rounded-lg text-white">
                      <Printer className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-2xl text-slate-900 tracking-tight">PrintWeb</span>
                  </div>
                  <div className="text-slate-500 font-medium">
                    Anotações transformadas com maestria.
                  </div>
                  <div className="flex gap-6 font-bold text-sm">
                    <a href="https://github.com/abraao-spx" target="_blank" className="text-slate-400 hover:text-slate-900 transition-colors">GITHUB</a>
                  </div>
                </div>
              </footer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Bar */}
      <header className="h-20 border-b border-slate-200 bg-[#FAFAFA] flex items-center justify-between px-4 sm:px-6 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-200 rounded-md text-slate-900 transition-colors cursor-pointer"
            title="Toggle Sidebar"
            id="toggle-sidebar-btn"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-400 border border-slate-200 flex items-center justify-center shadow-sm">
              <Printer className="w-6 h-6 text-slate-900" />
            </div>
            <div>
              <span className="font-bold text-2xl tracking-tighter text-slate-900">
                PrintWeb
              </span>
            </div>
          </div>

          <div className="hidden md:block w-0.5 h-8 bg-slate-900 mx-2 opacity-20"></div>
          
          {/* Title display & Save State badge */}
          <div className="hidden md:flex items-center gap-3 max-w-[250px] lg:max-w-[400px]">
            <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Título</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-white border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:shadow-sm px-2 py-1.5 min-w-[200px] rounded-md transition-all"
                placeholder="Título do Documento..."
                id="document-title-input"
              />
              {isDirty ? (
                <span className="text-[9px] font-bold uppercase px-2 py-1 bg-slate-50 text-slate-900 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Alterações não salvas">
                  <span className="w-1.5 h-1.5 bg-slate-900 rounded-full animate-pulse" />
                  Alterado
                </span>
              ) : (
                <span className="text-[9px] font-bold uppercase px-2 py-1 bg-emerald-200 text-slate-900 border border-slate-200 rounded-md flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#0f172a]" title="Todas as alterações foram salvas">
                  <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                  Salvo
                </span>
              )}
            </div>
          </div>
        </div>

        {/* User profile controls / Authentication */}
        <div className="flex items-center gap-4">
          {/* Copy Prompt Button */}
          <button
            onClick={copyPromptToClipboard}
            className="flex items-center gap-2 px-3 py-2 bg-white text-slate-900 border border-slate-200 hover:bg-yellow-300 text-xs font-bold rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
            title="Copie o prompt e cole no ChatGPT se a geração interna estiver fora do ar."
          >
            <Copy className="w-4 h-4" />
            <span className="hidden sm:inline">Copiar Prompt</span>
            <span className="sm:hidden">Prompt</span>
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
                    className="px-2 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-yellow-400 border border-slate-200 rounded flex items-center gap-1 shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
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
                            const confirmChange = window.confirm("Você possui alterações não salvas. Deseja descartar suas alterações atuais para carregar este documento?");
                            if (!confirmChange) return;
                          }
                          loadPdfDocument(item.id);
                          // Auto close sidebar on mobile after choosing a document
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
                          <FileText className={`w-4 h-4 shrink-0 ${currentPdfId === item.id ? "text-slate-900" : "text-slate-400 group-hover:text-slate-900"}`} />
                          <span className={`text-xs font-bold truncate ${currentPdfId === item.id ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"}`}>{item.title}</span>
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
                    <h4 className="text-sm font-bold text-slate-900 mb-1">Modo Visitante</h4>
                    <p className="text-[10px] text-slate-600 font-medium max-w-[200px] leading-relaxed mb-4">
                      Seu progresso atual é temporário. Faça login para persistir suas fichas em nuvem.
                    </p>
                    <button
                      onClick={() => {
                        setAuthMode("login");
                        setAuthModalOpen(true);
                      }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] transition-all cursor-pointer"
                    >
                      Acessar Conta
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar Footer: Selection Options */}
              <div className="p-4 border-t border-slate-200 bg-white space-y-5">
                {/* Format selection */}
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

                {/* Theme selection */}
                <div>
                  <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                    Tema Visual
                  </label>
                  <select
                    value={selectedTheme}
                    onChange={(e) => setSelectedTheme(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-900 focus:outline-none focus:shadow-sm shadow-sm cursor-pointer"
                    id="theme-select-dropdown"
                    aria-label="Escolher Tema Visual"
                  >
                    {FORMAT_THEMES[selectedFormat].map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Info Note description */}
                <div className="p-3 bg-slate-100 rounded-lg border border-slate-200 shadow-sm">
                  <div className="flex gap-2 text-[10px] leading-relaxed text-slate-900 font-medium">
                    <Info className="w-4 h-4 shrink-0 text-slate-900" />
                    <div>
                      {selectedTheme === "classic" && "Azul escuro clássico com toques dourados finos, ideal para resumos acadêmicos e corporativos."}
                      {selectedTheme === "minimalist" && "Estilo moderno e escandinavo sem serifa, focado no conteúdo e elegância do espaço vazio."}
                      {selectedTheme === "executive" && "Editorial serifado sóbrio na cor Borgonha, ideal para leituras jurídicas e históricas de peso."}
                      {selectedTheme === "notebook" && "Caderno escolar pautado horizontalmente com linhas azuis de caneta e detalhes de post-it."}
                      {selectedTheme === "timeline" && "Design cronológico por marcos de linha vertical contínua, fantástico para história e processos seqüenciais."}
                      {selectedTheme === "mindmap" && "Neo-brutalist de alta energia. Distribui o assunto em ramos coloridos em disposição paisagem."}
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Center Section: AI Generator, HTML Code Editor or Guide Tabs */}
        <section className={`flex-1 lg:flex flex-col min-w-0 bg-slate-50 border-r border-slate-200 ${mobileView === "edit" ? "flex" : "hidden"} ${previewExpanded ? "lg:hidden" : ""}`}>
          
          {/* Header Tab Menu */}
          <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab("ai")}
                className={`h-9 px-4 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-2 ${
                  activeTab === "ai"
                    ? "bg-slate-900 text-white border-slate-200 shadow-sm"
                    : "bg-transparent text-slate-500 border-transparent hover:bg-slate-100 hover:text-slate-900"
                }`}
                id="ai-tab-btn"
              >
                <Sparkles className={`w-4 h-4 ${activeTab === "ai" ? "text-slate-900" : "text-slate-400"}`} />
                Gerador com IA
              </button>
              <button
                onClick={() => setActiveTab("editor")}
                className={`h-9 px-4 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-2 ${
                  activeTab === "editor"
                    ? "bg-slate-900 text-white border-slate-200 shadow-sm"
                    : "bg-transparent text-slate-500 border-transparent hover:bg-slate-100 hover:text-slate-900"
                }`}
                id="editor-tab-btn"
              >
                <Code className={`w-4 h-4 ${activeTab === "editor" ? "text-slate-900" : "text-slate-400"}`} />
                Editor HTML
              </button>
              <button
                onClick={() => setActiveTab("components")}
                className={`h-9 px-4 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-2 ${
                  activeTab === "components"
                    ? "bg-slate-900 text-white border-slate-200 shadow-sm"
                    : "bg-transparent text-slate-500 border-transparent hover:bg-slate-100 hover:text-slate-900"
                }`}
                id="components-tab-btn"
              >
                <Plus className={`w-4 h-4 ${activeTab === "components" ? "text-slate-900" : "text-slate-400"}`} />
                Blocos & Design
              </button>
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <motion.div
                  key="profile-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
                >
                  <div className="max-w-xl mx-auto w-full space-y-8 py-2 sm:py-6">
                    <div className="space-y-3">
                      <h2 className="text-3xl font-bold text-slate-900 tracking-tighter">
                        Seu Perfil
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium">
                        Gerencie suas informações e verifique sua conta.
                      </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-lg space-y-8">
                      <div className="space-y-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-900 font-medium mb-2">Usuário</label>
                          <div className="text-sm font-bold text-slate-900 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">{userProfile?.username || username}</div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-900 font-medium mb-2">E-mail</label>
                          <div className="text-sm font-bold text-slate-900 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">{userProfile?.email || userEmail}</div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-900 font-medium mb-2">Status da Conta</label>
                          <div className="flex items-center gap-3">
                            {userProfile?.emailVerified ? (
                              <div className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-100 text-emerald-900 border-2 border-emerald-900 rounded-lg text-xs font-bold shadow-[2px_2px_0px_#064e3b]">
                                <CheckCircle className="w-4 h-4" />
                                E-mail Verificado (Acesso Liberado)
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg text-xs font-bold shadow-sm">
                                <AlertCircle className="w-4 h-4" />
                                E-mail Não Verificado
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {!userProfile?.emailVerified && (
                        <div className="pt-6 border-t border-slate-100 space-y-4">
                          <p className="text-sm text-slate-600 font-bold">
                            Verifique seu e-mail para utilizar o gerador de IA.
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={handleRequestVerification}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg border border-slate-200 shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] transition-all"
                            >
                              Enviar Código
                            </button>
                            <input
                              type="text"
                              value={verificationInput}
                              onChange={(e) => setVerificationInput(e.target.value)}
                              placeholder="Código recebido"
                              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:shadow-sm transition-all"
                            />
                            <button
                              onClick={handleVerifyCode}
                              disabled={!verificationInput}
                              className="px-4 py-2 bg-yellow-300 hover:bg-yellow-400 disabled:opacity-50 text-slate-900 text-xs font-bold border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all"
                            >
                              Verificar
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="pt-6 border-t border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">Aparência do Aplicativo</h3>
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              Alterne entre o tema claro e escuro.
                            </p>
                          </div>
                          <button
                            onClick={() => setIsAppDarkMode(!isAppDarkMode)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 ${
                              isAppDarkMode ? 'bg-slate-900' : 'bg-slate-200'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                isAppDarkMode ? 'translate-x-6' : 'translate-x-1'
                              } flex items-center justify-center`}
                            >
                              {isAppDarkMode ? (
                                <Moon className="h-3 w-3 text-slate-900" />
                              ) : (
                                <Sun className="h-3 w-3 text-amber-500" />
                              )}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100 flex justify-between">
                        <button
                          onClick={handleDeleteAccount}
                          className="flex items-center gap-2 px-4 py-2 bg-white text-red-600 hover:bg-red-50 text-xs font-bold border-2 border-red-500 rounded-lg shadow-[2px_2px_0px_#ef4444] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#ef4444] transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Excluir Conta
                        </button>
                        <button
                          onClick={handleLogoutLocal}
                          className="flex items-center gap-2 px-4 py-2 bg-white text-rose-600 hover:bg-rose-50 text-xs font-bold border-2 border-rose-500 rounded-lg shadow-[2px_2px_0px_#f43f5e] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#f43f5e] transition-all cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sair da Conta
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "ai" && (
                <motion.div
                  key="ai-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
                >
                  <div className="max-w-2xl mx-auto w-full space-y-6 py-2 sm:py-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-slate-900 text-white border border-slate-200 rounded font-bold text-[10px] font-medium shadow-sm">
                          Inteligência Artificial
                        </span>
                      </div>
                      <h2 className="text-3xl font-bold text-slate-900 tracking-tighter">
                        Crie Materiais em Segundos
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed font-bold">
                        Digite um assunto, conceitos chaves, ou escolha um dos nossos modelos didáticos rápidos abaixo. O assistente formata o material instantaneamente seguindo a risca a identidade visual do tema.
                      </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-lg space-y-6 relative overflow-hidden">
                      {/* Live Process Tracker (Heuristic 1: Visibility of system status) */}
                      {isGenerating && (
                        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-15 flex flex-col items-center justify-center p-6 space-y-4 text-center">
                          <Loader2 className="w-12 h-12 animate-spin text-slate-900" />
                          <div className="space-y-2">
                            <p className="text-sm font-bold text-slate-900">Processando com Inteligência Artificial...</p>
                            <p className="text-xs text-slate-700 font-bold max-w-xs animate-pulse">
                              Organizando dados estruturais e gerando tabelas didáticas. Por favor, aguarde.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 mb-4">
                        <button
                          onClick={() => setAiMode("generate")}
                          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg font-medium transition-all cursor-pointer border-2 ${
                            aiMode === "generate"
                              ? "bg-yellow-300 border-slate-200 text-slate-900 shadow-sm"
                              : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
                          }`}
                        >
                          Gerar Tema
                        </button>
                        <button
                          onClick={() => setAiMode("format")}
                          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg font-medium transition-all cursor-pointer border-2 ${
                            aiMode === "format"
                              ? "bg-sky-400 border-slate-200 text-slate-900 shadow-sm"
                              : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
                          }`}
                        >
                          Formatar
                        </button>
                        <button
                          onClick={() => setAiMode("flashcard")}
                          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg font-medium transition-all cursor-pointer border-2 ${
                            aiMode === "flashcard"
                              ? "bg-rose-400 border-slate-200 text-slate-900 shadow-sm"
                              : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
                          }`}
                        >
                          Flashcards
                        </button>
                        <button
                          onClick={() => setAiMode("quiz")}
                          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg font-medium transition-all cursor-pointer border-2 ${
                            aiMode === "quiz"
                              ? "bg-emerald-400 border-slate-200 text-slate-900 shadow-sm"
                              : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
                          }`}
                        >
                          Questões
                        </button>
                      </div>

                      {aiMode === "generate" && (
                        <div className="space-y-3">
                          <label className="block text-xs font-bold font-medium text-slate-900">
                            Modelos Rápidos (Gerador Mágico)
                          </label>
                          <div className="flex flex-wrap gap-2 pb-1">
                            {QUICK_TEMPLATES.map((tpl, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setAiNotes(tpl.text);
                                  showToast(`Modelo "${tpl.label.split(" ")[1]}" carregado!`, "info");
                                }}
                                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-none"
                              >
                                {tpl.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="block text-xs font-bold font-medium text-slate-900">
                          {aiMode === "generate" ? "Digite o assunto (ex: Revolução Francesa):" : (aiMode === "flashcard" ? "Cole o texto para gerar os flashcards:" : (aiMode === "quiz" ? "Cole o texto ou assunto para o simulado:" : "Cole suas anotações bagunçadas de aula:"))}
                        </label>
                        <div className="relative">
                          <textarea
                            value={aiNotes}
                            onChange={(e) => setAiNotes(e.target.value)}
                            rows={8}
                            className="w-full bg-[#FAFAFA] border border-slate-200 rounded-xl p-4 text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:shadow-md transition-all resize-none shadow-sm"
                            placeholder={aiMode === "generate" ? "O que vamos criar hoje? Ex: Fazer um resumo de Física sobre Leis de Newton com dicas e fórmulas." : (aiMode === "flashcard" ? "Cole aqui seu texto para a IA ler e gerar 10 flashcards de perguntas e respostas..." : (aiMode === "quiz" ? "Ex: Faça 10 questões difíceis sobre a Segunda Guerra Mundial." : "Cole aqui seu texto cru para a IA ler, destacar palavras-chave, criar subtítulos e organizar perfeitamente no template PDF..."))}
                            id="ai-notes-textarea"
                          />
                          <div className="absolute bottom-3 right-3 text-xs font-bold bg-slate-900 text-yellow-300 px-2 py-1 rounded-md border border-slate-200 shadow-sm">
                            {aiNotes.length} caracteres
                          </div>
                        </div>
                      </div>

                      {/* Sparkle Generation Button */}
                      {!userProfile?.emailVerified ? (
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 shadow-sm">
                          <AlertCircle className="w-6 h-6 text-slate-900 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">Verificação Necessária</h4>
                            <p className="text-xs font-bold text-slate-800 mt-1">Para utilizar a Inteligência Artificial, você precisa verificar o seu e-mail.</p>
                            <button onClick={() => setActiveTab("profile")} className="mt-2 text-xs font-bold text-sky-600 hover:text-sky-800 underline cursor-pointer">
                              Ir para o Perfil
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={generateWithAI}
                          disabled={isGenerating || !aiNotes.trim()}
                          className={`w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-bold font-medium transition-all border border-slate-200 ${
                            isGenerating
                              ? "bg-slate-200 text-slate-500 cursor-not-allowed shadow-none"
                              : "bg-slate-900 hover:bg-slate-800 text-white shadow-md hover:-translate-y-0.5 hover:shadow-none cursor-pointer pulsing-effect"
                          }`}
                          id="generate-ai-btn"
                        >
                          <Sparkles className="w-5 h-5 text-slate-900" />
                          {aiMode === "generate" ? "Criar Ficha do Zero" : (aiMode === "flashcard" ? "Gerar 10 Flashcards" : (aiMode === "quiz" ? "Gerar Simulado / Questões" : "Diagramar meu Texto"))}
                        </button>
                      )}


                      {/* Loading status box */}
                      {isGenerating && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 bg-sky-100 border border-slate-200 rounded-xl text-center space-y-2 shadow-sm"
                        >
                          <p className="text-xs font-bold text-slate-900 font-medium">Aviso de Sistema</p>
                          <p className="text-xs text-slate-700 font-bold">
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
                    </div>
                    <div className="flex-1 w-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                      <Editor
                        height="100%"
                        language="html"
                        theme="light"
                        value={selectedFormat === 'mindmap' ? (mindmapHtmlContent || formatMindMapHTML(htmlContent)) : htmlContent}
                        onChange={(val) => {
                            if (selectedFormat === 'mindmap') {
                                setMindmapHtmlContent(val || '');
                            } else {
                                setHtmlContent(val || '');
                                setMindmapHtmlContent("");
                            }
                        }}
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

              {activeTab === "components" && (
                <motion.div
                  key="components-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="h-full p-4 sm:p-6 overflow-y-auto space-y-6"
                >
                  <div className="max-w-2xl mx-auto w-full space-y-6">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900 tracking-tighter">Blocos Interativos (Drag & Drop)</h3>
                      <p className="text-sm font-bold text-slate-600 mt-2 leading-relaxed">
                        Clique ou arraste um bloco abaixo para inseri-lo no documento e edite diretamente na folha A4 ao lado.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedFormat === 'pdf' ? (
                        <>
                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<h1 style="font-size: 24px; font-weight: bold; margin-bottom: 10px;">Título Principal</h1>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-sky-400 flex items-center justify-center font-bold text-slate-900 text-lg border border-slate-200 shadow-sm">H1</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Título Principal</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Título de nível 1.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<p style="font-size: 14px; line-height: 1.5; margin-bottom: 10px;">Escreva seu texto aqui...</p>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-yellow-300 flex items-center justify-center font-bold text-slate-900 text-lg border border-slate-200 shadow-sm">P</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Parágrafo</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Bloco de texto normal.</p>
                            </div>
                          </button>
                          
                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="info"><span class="tag">Dica</span>Escreva sua dica aqui...</div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-emerald-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">💡</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Caixa de Dica</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Info formatada.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="warn"><span class="tag">Atenção</span>Escreva seu aviso aqui...</div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-rose-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">⚠️</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Alerta / Warning</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Chamar atenção.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<table class="lines" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;"><thead><tr><th>Coluna 1</th><th>Coluna 2</th></tr></thead><tbody><tr><td>Dado 1</td><td>Dado 2</td></tr></tbody></table>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-blue-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">📊</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Tabela de Dados</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Grade estruturada.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<blockquote style="border-left: 4px solid #38bdf8; padding-left: 16px; margin: 16px 0; font-style: italic; color: #475569;">"Escreva uma citação ou texto importante aqui..."</blockquote>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-purple-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">💬</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Citação (Quote)</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Bloco destacado.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px;"><h3 style="margin-top: 0; color: #0f172a; font-size: 16px;">Título do Cartão</h3><p style="margin-bottom: 0; color: #475569; font-size: 14px;">Conteúdo do cartão...</p></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-indigo-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">🗂️</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Cartão de Resumo</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Cartão simples.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<ul style="list-style-type: none; padding-left: 0;"><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 1</li><li style="margin-bottom: 8px;"><input type="checkbox" style="margin-right: 8px;"> Tarefa 2</li></ul>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-teal-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">✅</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Lista de Tarefas</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Checkboxes interativos.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div style="text-align: center; margin: 20px 0;"><img src="https://via.placeholder.com/600x300?text=Sua+Imagem+Aqui" alt="Imagem" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" /><p style="font-size: 12px; color: #64748b; margin-top: 8px;">Legenda da Imagem</p></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-fuchsia-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">🖼️</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Bloco de Imagem</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Espaço para imagens.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="pagebreak"></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-slate-300 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">📄</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Quebra de Página</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Força próxima folha.</p>
                            </div>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="mindmap-node node-blue"><h2>Novo Tópico Simples</h2><p>Escreva um resumo rápido aqui sobre esse ramo.</p></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-blue-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">🟦</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Caixa de Tópico</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Caixa clássica.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="mindmap-node node-green"><h2>Tópico em Lista</h2><ul><li>Primeiro detalhe chave</li><li>Segundo detalhe chave</li><li>Terceiro ponto</li></ul></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-emerald-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">🟩</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Tópico com Lista</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Caixa formatada para lista.</p>
                            </div>
                          </button>

                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertSnippet('<div class="mindmap-node node-orange"><h2>⚠️ Atenção Importante</h2><p>Destaque visual forte para avisos ou fórmulas que não podem ser esquecidas.</p></div>')}
                            className="p-4 bg-white border border-slate-200 rounded-xl flex items-center gap-4 transition-all cursor-pointer text-left shadow-md hover:-translate-y-0.5 hover:shadow-none"
                          >
                            <div className="w-12 h-12 rounded-lg bg-orange-400 flex items-center justify-center font-bold text-slate-900 text-2xl border border-slate-200 shadow-sm">🟧</div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">Tópico de Alerta</p>
                              <p className="text-[10px] font-bold text-slate-500 uppercase">Caixa laranja chamativa.</p>
                            </div>
                          </button>
                        </>
                      )}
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
          <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-slate-900" />
              <span className="text-xs font-bold font-medium text-slate-900">
                Visualização (A4)
              </span>
            </div>

            {/* Print & Download actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setPreviewExpanded(!previewExpanded)}
                className="p-2 hover:bg-slate-200 text-slate-900 rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer border-2 border-transparent hover:border-slate-200"
                title={previewExpanded ? "Restaurar layout" : "Expandir PDF"}
              >
                {previewExpanded ? <Minimize className="w-4 h-4 text-slate-900" /> : <Maximize className="w-4 h-4 text-slate-900" />}
                <span className="hidden sm:inline">{previewExpanded ? "Minimizar" : "Expandir"}</span>
              </button>
              
              <button
                onClick={triggerPrint}
                className="p-2 hover:bg-slate-200 text-slate-900 rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer border-2 border-transparent hover:border-slate-200"
                title="Imprimir ou salvar PDF pelo navegador"
                id="print-btn"
              >
                <Printer className="w-4 h-4 text-slate-900" />
                <span className="hidden sm:inline">Imprimir</span>
              </button>
              
              <button
                onClick={downloadPdf}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg flex items-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-sm border border-slate-200 hover:-translate-y-0.5 hover:shadow-none"
                title="Baixar PDF gerado de alta qualidade"
                id="download-pdf-btn"
              >
                <Download className="w-4 h-4" />
                Baixar PDF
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

          {/* IFrame Area with sandboxed responsive styling */}
          <div className="flex-1 bg-[#FAFAFA] p-4 sm:p-6 overflow-y-auto flex flex-col items-center">
            <div className="w-full max-w-4xl flex gap-2 p-3 bg-white rounded-t-xl border border-slate-200 border-b-0 shadow-sm">
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('bold')} className="p-1 px-3 font-bold bg-white border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none text-slate-900 text-xs">N</button>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('italic')} className="p-1 px-3 italic font-bold bg-white border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none text-slate-900 text-xs">I</button>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => execIframeCommand('underline')} className="p-1 px-3 underline font-bold bg-white border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none text-slate-900 text-xs">S</button>
              <input type="color" onMouseDown={(e) => e.preventDefault()} onChange={(e) => execIframeCommand('foreColor', e.target.value)} title="Cor do Texto" className="w-8 h-8 p-0 border border-slate-200 cursor-pointer rounded-lg shadow-sm" />
              <input type="color" onMouseDown={(e) => e.preventDefault()} defaultValue="#ffff00" onChange={(e) => execIframeCommand('hiliteColor', e.target.value)} title="Cor de Fundo" className="w-8 h-8 p-0 border border-slate-200 cursor-pointer rounded-lg shadow-sm" />
              <button onMouseDown={(e) => e.preventDefault()} onClick={triggerImageUpload} className="p-1 px-3 font-bold bg-white border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none text-slate-900 text-xs" title="Inserir Imagem">🖼️</button>
            </div>
            <div className="w-full h-full max-w-4xl bg-white rounded-b-xl overflow-hidden relative border border-slate-200 shadow-lg mb-8">
              <iframe
                ref={iframeRef}
                key={previewRefreshKey + selectedTheme}
                srcDoc={getBaseIframeHtml()}
                title="Visual Preview Frame"
                className="w-full h-full border-none bg-white"
                sandbox="allow-same-origin allow-scripts allow-modals"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Bottom Navigation Bar (Toggle between Edit and Preview tabs) */}
      <div className="lg:hidden h-16 bg-white border-t border-slate-200 flex items-center justify-around px-4 shrink-0 z-10">
        <button
          onClick={() => setMobileView("edit")}
          className={`flex flex-col items-center gap-1 py-1.5 px-6 rounded-lg transition-all cursor-pointer border-2 ${
            mobileView === "edit"
              ? "bg-slate-900 text-white border-slate-200 shadow-sm"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
          id="mobile-nav-edit-btn"
        >
          <Code className={`w-5 h-5 ${mobileView === "edit" ? "text-slate-900" : ""}`} />
          <span className="text-[10px] font-bold tracking-widest uppercase">Editar</span>
        </button>
        <button
          onClick={() => setMobileView("preview")}
          className={`flex flex-col items-center gap-1 py-1.5 px-6 rounded-lg transition-all cursor-pointer border-2 ${
            mobileView === "preview"
              ? "bg-slate-900 text-white border-slate-200 shadow-sm"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
          id="mobile-nav-preview-btn"
        >
          <Eye className={`w-5 h-5 ${mobileView === "preview" ? "text-slate-900" : ""}`} />
          <span className="text-[10px] font-bold tracking-widest uppercase">Ficha</span>
        </button>
      </div>

      {/* Floating System Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-[999] p-4 rounded-xl border border-slate-200 shadow-md flex items-start gap-3 max-w-sm ${
              notification.type === "success"
                ? "bg-emerald-300 text-slate-900"
                : notification.type === "error"
                ? "bg-rose-300 text-slate-900"
                : "bg-sky-300 text-slate-900"
            }`}
            id="notification-toast"
          >
            {notification.type === "success" && <CheckCircle2 className="w-5 h-5 shrink-0 text-slate-900" />}
            {notification.type === "error" && <XCircle className="w-5 h-5 shrink-0 text-slate-900" />}
            {notification.type === "info" && <AlertTriangle className="w-5 h-5 shrink-0 text-slate-900" />}
            
            <div className="space-y-1">
              <p className="text-sm font-bold tracking-tight text-slate-900">
                {notification.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authentication Modal Backdrop */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-8 shadow-lg relative overflow-hidden"
              id="auth-modal"
            >
              {/* Decorative tape for presentation style */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-slate-50/50 backdrop-blur-sm rotate-2"></div>

              {/* Close Button */}
              {isAuthenticated && (
                <button
                  onClick={() => {
                    setAuthModalOpen(false);
                    setServerOtpHint(null);
                  }}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 p-1 transition-colors cursor-pointer"
                  id="close-auth-modal-btn"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              )}

              <div className="text-center mb-8 mt-2 space-y-3">
                <h3 className="text-3xl font-bold text-slate-900 tracking-tighter">
                  {authMode === "login" && "Acesse sua Conta"}
                  {authMode === "register" && "Crie sua Conta"}
                  {authMode === "forgot" && "Recuperar Acesso"}
                  {authMode === "reset" && "Nova Senha"}
                </h3>
                <p className="text-sm text-slate-600 font-medium max-w-[280px] mx-auto leading-relaxed">
                  {authMode === "login" && "Entre para salvar suas fichas de estudo e manter seu histórico."}
                  {authMode === "register" && "Cadastre-se grátis para recursos de formatação inteligente."}
                  {authMode === "forgot" && "Forneça seu e-mail. Enviaremos um código OTP de 6 dígitos."}
                  {authMode === "reset" && "Insira o código de 6 dígitos e sua nova senha."}
                </p>
              </div>

              {/* Form Submission */}
              <form onSubmit={handleAuthSubmit} className="space-y-5">
                {authMode === "register" && (
                  <div>
                    <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                      Nome de Usuário
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                        placeholder="Ex: João da Silva"
                        id="auth-username-input"
                      />
                      <User className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                    Endereço de E-mail
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                      placeholder="seu-email@provedor.com"
                      id="auth-email-input"
                    />
                    <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                  </div>
                </div>

                {authMode === "reset" && (
                  <div>
                    <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                      Código de Verificação
                    </label>
                    <input
                      type="text"
                      required
                      value={authCode}
                      onChange={(e) => setAuthCode(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-3 px-4 text-lg text-slate-900 text-center font-bold tracking-[0.3em] placeholder-slate-300 focus:outline-none focus:ring-0 focus:shadow-md transition-all uppercase"
                      placeholder="000000"
                      maxLength={6}
                      id="auth-otp-code-input"
                    />
                  </div>
                )}

                {(authMode === "login" || authMode === "register" || authMode === "reset") && (
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <label className="block text-xs font-bold font-medium text-slate-900">
                        {authMode === "reset" ? "Nova Senha" : "Senha"}
                      </label>
                      {authMode === "login" && (
                        <button
                          type="button"
                          onClick={() => setAuthMode("forgot")}
                          className="text-xs font-bold text-slate-500 hover:text-slate-900 underline decoration-2 decoration-transparent hover:decoration-yellow-300 transition-all cursor-pointer"
                        >
                          Esqueceu a senha?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                        placeholder="••••••••"
                        id="auth-password-input"
                      />
                      <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3 text-slate-400 hover:text-slate-900 focus:outline-none cursor-pointer transition-colors"
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}

                {authMode === "reset" && (
                  <div>
                    <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                      Confirme a Nova Senha
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={authConfirmPassword}
                        onChange={(e) => setAuthConfirmPassword(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                        placeholder="••••••••"
                        id="auth-confirm-password-input"
                      />
                      <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                      <button 
                        type="button" 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-3 text-slate-400 hover:text-slate-900 focus:outline-none cursor-pointer transition-colors"
                        aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-4 px-4 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-[4px_4px_0px_#cbd5e1] hover:shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all cursor-pointer mt-4 flex items-center justify-center gap-2"
                  id="submit-auth-btn"
                >
                  {authMode === "login" && "Entrar na Conta"}
                  {authMode === "register" && "Criar minha Conta"}
                  {authMode === "forgot" && "Solicitar Código"}
                  {authMode === "reset" && "Redefinir minha Senha"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>

              {/* Server OTP Hint Block for sandbox visual help */}
              {serverOtpHint && (
                <div className="mt-5 p-4 bg-slate-100 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-900 font-bold shadow-sm">
                  {serverOtpHint}
                </div>
              )}

              {/* Mode Toggles */}
              <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                {authMode === "login" && (
                  <p className="text-sm font-medium text-slate-600">
                    Não possui uma conta?{" "}
                    <button
                      onClick={() => setAuthMode("register")}
                      className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
                    >
                      Cadastre-se
                    </button>
                  </p>
                )}
                {authMode === "register" && (
                  <p className="text-sm font-medium text-slate-600">
                    Já possui registro?{" "}
                    <button
                      onClick={() => setAuthMode("login")}
                      className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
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
                    className="text-sm font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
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
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Excluir Ficha de Estudos?</h3>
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
