/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { useState, useEffect, useRef, useTransition } from "react";
import {
  THEME_CONFIGS,
  SAMPLE_STUDY_SHEET,
  SAMPLE_MINDMAP
} from "../themes";
import { formatMindMapHTML } from "../utils/formatters";

declare var html2pdf: any;

import { useAuth } from "./useAuth";

export function useAppLogic() {
  const [notification, setNotification] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const auth = useAuth(showToast);

  // PDF / Document Management States
  const [pdfsList, setPdfsList] = useState<Array<{ id: number; title: string }>>([]);
  const [currentPdfId, setCurrentPdfId] = useState<number | null>(null);
  const [title, setTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [htmlContent, setHtmlContent] = useState<string>(SAMPLE_STUDY_SHEET);
  const [mindmapHtmlContent, setMindmapHtmlContent] = useState<string>("");

  // System Status Tracking
  const [initialTitle, setInitialTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [initialHtml, setInitialHtml] = useState<string>(SAMPLE_STUDY_SHEET);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Undo & Modals
  const [lastDeletedPdf, setLastDeletedPdf] = useState<{ title: string; htmlContent: string } | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [pdfIdToDelete, setPdfIdToDelete] = useState<number | null>(null);

  // Theme & Format selection
  const [selectedFormat, setSelectedFormat] = useState<"pdf" | "mindmap">("pdf");
  const [selectedTheme, setSelectedTheme] = useState<string>("classic");
  const [initialFormat, setInitialFormat] = useState<"pdf" | "mindmap">("pdf");
  const [initialTheme, setInitialTheme] = useState<string>("classic");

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
  const [activeTab, setActiveTab] = useState<"ai" | "editor" | "components" | "profile" | "srs">("ai");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(0);
  const [previewExpanded, setPreviewExpanded] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isZenMode, setIsZenMode] = useState<boolean>(false);

  // AI Generator Form States
  const [aiMode, setAiMode] = useState<"generate" | "format" | "flashcard" | "quiz">("generate");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGenerating, startGeneratingTransition] = useTransition();

  // Compartilhamento / Link Público
  const [isPublic, setIsPublic] = useState<boolean>(false);
  const [publicToken, setPublicToken] = useState<string | null>(null);
  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);
  const [termsModalOpen, setTermsModalOpen] = useState<boolean>(false);
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState<boolean>(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const monacoEditorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any) => {
    monacoEditorRef.current = editor;
  };

  const insertSnippet = (snippetHtml: string) => {
    const iframe = iframeRef.current;
    if (activeTab === "components" && iframe && iframe.contentDocument) {
      const doc = iframe.contentDocument;

      if (snippetHtml.includes("mindmap-node")) {
        const selection = doc.getSelection();
        let targetColumn = doc.querySelector(".column-left") || doc.querySelector(".mindmap-column");

        if (selection && selection.anchorNode) {
          const node = selection.anchorNode.nodeType === 3 ? selection.anchorNode.parentNode : selection.anchorNode;
          const closestColumn = (node as Element)?.closest?.(".mindmap-column");
          if (closestColumn) {
            targetColumn = closestColumn;
          }
        }

        if (targetColumn) {
          const tempDiv = doc.createElement("div");
          tempDiv.innerHTML = snippetHtml.trim();
          const newNode = tempDiv.firstElementChild;
          if (newNode) {
            targetColumn.appendChild(newNode);
            const editorNode = doc.getElementById("editor-content") || doc.body;
            editorNode.dispatchEvent(new Event("input", { bubbles: true }));
            return;
          }
        }
      }

      doc.execCommand("insertHTML", false, snippetHtml);
      const editorNode = doc.getElementById("editor-content") || doc.body;
      editorNode.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    if (iframe && document.activeElement === iframe) {
      iframe.contentDocument?.execCommand("insertHTML", false, snippetHtml);
      const editorNode = iframe.contentDocument?.getElementById("editor-content") || iframe.contentDocument?.body;
      editorNode?.dispatchEvent(new Event("input", { bubbles: true }));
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
        setMindmapHtmlContent((prev: string) => (prev || formatMindMapHTML(htmlContent)) + "\n" + snippetHtml);
      } else {
        setHtmlContent((prev: string) => prev + "\n" + snippetHtml);
        setMindmapHtmlContent("");
      }
    }
  };

  const [pageCount, setPageCount] = useState<number>(1);

  const insertPageBreak = () => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      const doc = iframe.contentWindow.document;
      const breakHtml = `<div class="pagebreak" contenteditable="false" data-pagebreak="true"><span class="pagebreak-label">✂ 📄 QUEBRA DE PÁGINA (A4) ✂</span><button class="pagebreak-del" title="Excluir quebra" onclick="this.parentElement.remove(); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}));">✕ Excluir</button></div><p><br></p>`;
      doc.execCommand("insertHTML", false, breakHtml);
      const editor = doc.getElementById("editor-content");
      if (editor) {
        editor.dispatchEvent(new Event("input", { bubbles: true }));
      }
      iframe.contentWindow.focus();
      showToast("Quebra de página A4 inserida!", "info");
    }
  };

  const execIframeCommand = (command: string, value: string | undefined = undefined) => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.document.execCommand(command, false, value);
      iframe.contentWindow.document.body.dispatchEvent(new Event("input", { bubbles: true }));
      iframe.contentWindow.focus();
    }
  };

  const triggerImageUpload = (alignment: "default" | "left" = "default") => {
    const maxFileSize = 4 * 1024 * 1024;
    const allowedFileTypes = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);

    const escapeHtmlAttribute = (value: string) => value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

    const normalizeExternalImageUrl = (value: string) => {
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return null;
        }
        return parsed.href;
      } catch {
        return null;
      }
    };
    const choice = window.confirm(
      "Deseja enviar um arquivo de imagem do seu computador/celular?\n\nClique em 'OK' para escolher um arquivo local ou 'Cancelar' para colar o link (URL) de uma imagem."
    );
    
    const getImageSnippet = (url: string) => {
      const alignmentClass = alignment === "left" ? " img-left" : "";
      const alignmentStyle = alignment === "left" ? "float: left; margin: 0 16px 16px 0;" : "margin: 12px;";
      const safeUrl = escapeHtmlAttribute(url);
      const imgTag = `<div class="resizable-img-container${alignmentClass}" style="display: inline-block; resize: both; overflow: hidden; width: 320px; height: 220px; ${alignmentStyle} border-radius: 12px; border: 2px dashed #0284c7; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);"><img src="${safeUrl}" style="width: 100%; height: 100%; object-fit: cover;" alt="Imagem do Usuário" /></div>`;
      if (selectedFormat === "mindmap") {
        return `<div class="mindmap-node node-purple"><div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div>${imgTag}</div>`;
      }
      return imgTag;
    };

    if (choice) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (file) {
          if (!allowedFileTypes.has(file.type)) {
            showToast("Formato inválido. Use PNG, JPEG, GIF ou WebP.", "error");
            return;
          }
          if (file.size > maxFileSize) {
            showToast("A imagem deve ter no máximo 4 MB.", "error");
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            const imgUrl = event.target?.result as string;
            if (imgUrl) {
              const snippet = getImageSnippet(imgUrl);
              insertSnippet(snippet);
              showToast("Imagem adicionada! Você pode redimensionar puxando o canto inferior da imagem.", "success");
            }
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    } else {
      const url = prompt("Digite ou cole a URL da imagem:");
      if (url) {
        const normalizedUrl = normalizeExternalImageUrl(url.trim());
        if (!normalizedUrl) {
          showToast("URL inválida. Use um endereço iniciado por http:// ou https://.", "error");
          return;
        }
        const snippet = getImageSnippet(normalizedUrl);
        insertSnippet(snippet);
        showToast("Imagem adicionada! Você pode redimensionar puxando o canto inferior da imagem.", "success");
      }
    }
  };

  const effectiveHtmlContent = selectedFormat === "mindmap"
    ? mindmapHtmlContent || formatMindMapHTML(htmlContent)
    : htmlContent;

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (
      title.trim() !== initialTitle.trim()
      || effectiveHtmlContent.trim() !== initialHtml.trim()
      || selectedFormat !== initialFormat
      || selectedTheme !== initialTheme
    ) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [title, effectiveHtmlContent, initialTitle, initialHtml, selectedFormat, selectedTheme, initialFormat, initialTheme]);

  // Persistência Automática de Rascunho no localStorage
  useEffect(() => {
    if (isDirty) {
      try {
        const draft = {
          title,
          htmlContent: effectiveHtmlContent,
          theme: selectedTheme,
          format: selectedFormat,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem("printweb_draft_v1", JSON.stringify(draft));
      } catch (err) {
        console.error("Erro ao salvar rascunho local no localStorage:", err);
      }
    }
  }, [isDirty, title, effectiveHtmlContent, selectedTheme, selectedFormat]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        savePdfDocument();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        triggerPrint();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
        e.preventDefault();
        if (window.innerWidth < 1024) {
          setMobileView((prev: "edit" | "preview") => (prev === "edit" ? "preview" : "edit"));
        } else {
          setActiveTab((prev: any) => (prev === "editor" ? "ai" : "editor"));
        }
        showToast("Visualização alternada via atalho!", "info");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [auth.token, auth.isAuthenticated, currentPdfId, title, htmlContent, isDirty]);

  const togglePublic = async () => {
    if (!currentPdfId || !auth.token) return;
    try {
      const res = await fetch(`/pdfs/${currentPdfId}/toggle-public`, {
        method: "POST",
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setIsPublic(data.isPublic);
        setPublicToken(data.publicToken);
        if (data.isPublic) {
          const url = `${window.location.origin}/shared/${data.publicToken}`;
          navigator.clipboard.writeText(url).then(() => {
            showToast("Link público copiado para a área de transferência!", "success");
          });
        } else {
          showToast(data.message, "success");
        }
      }
    } catch (err) {
      showToast("Erro ao alterar visibilidade.", "error");
    }
  };

  const loadPublicDocument = async (token: string) => {
    try {
      const res = await fetch(`/pdfs/public/${token}`);
      if (res.ok) {
        const data = await res.json();
        setTitle(data.title);
        setHtmlContent(data.htmlContent);
        setMindmapHtmlContent("");
        setInitialTitle(data.title);
        setInitialHtml(data.htmlContent);
        
        setIsReadOnly(true);
        setActiveTab("editor"); 
        setSidebarOpen(false);
        setPreviewExpanded(true);

        const inferredMindmap = data.htmlContent.includes("mindmap-container")
          || data.title.toLowerCase().includes("mapa mental");
        const loadedFormat = data.format === "mindmap" || inferredMindmap ? "mindmap" : "pdf";
        const loadedTheme = data.theme || (loadedFormat === "mindmap" ? "mindmap" : "classic");
        setSelectedFormat(loadedFormat);
        setSelectedTheme(loadedTheme);
        setInitialFormat(loadedFormat);
        setInitialTheme(loadedTheme);
        
        showToast(`Visualizando documento: "${data.title}"`, "info");
      } else {
        showToast("Link público inválido ou documento não encontrado.", "error");
        auth.setShowLanding(true);
      }
    } catch (err) {
      showToast("Falha ao carregar documento público.", "error");
    }
  };

  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/shared/")) {
      const token = path.split("/")[2];
      if (token) {
        auth.setShowLanding(false);
        loadPublicDocument(token);
      }
    }
  }, []);

  // Recuperação do rascunho salvo caso o usuário navegue entre páginas
  useEffect(() => {
    const path = window.location.pathname;
    const searchParams = new URLSearchParams(window.location.search);
    const hasUrlId = searchParams.has("id") || path.startsWith("/shared/");

    if (!currentPdfId && !hasUrlId) {
      try {
        const savedDraft = localStorage.getItem("printweb_draft_v1");
        if (savedDraft) {
          const draft = JSON.parse(savedDraft);
          if (draft && typeof draft === "object") {
            if (draft.title) setTitle(draft.title);
            if (draft.htmlContent) {
              setHtmlContent(draft.htmlContent);
              if (draft.format === "mindmap") {
                setMindmapHtmlContent(draft.htmlContent);
              }
            }
            if (draft.theme) setSelectedTheme(draft.theme);
            if (draft.format) setSelectedFormat(draft.format);
            setIsDirty(true);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar rascunho local:", err);
      }
    }
  }, []);

  useEffect(() => {
    const openPrivacy = () => setPrivacyPolicyOpen(true);
    const openTerms = () => setTermsModalOpen(true);
    window.addEventListener("open-privacy-policy", openPrivacy);
    window.addEventListener("open-terms", openTerms);

    return () => {
      window.removeEventListener("open-privacy-policy", openPrivacy);
      window.removeEventListener("open-terms", openTerms);
    };
  }, []);

  const handleFormatChange = (format: "pdf" | "mindmap") => {
    setSelectedFormat(format);
    if (format === "pdf") {
      setSelectedTheme("classic");
      if (htmlContent.trim() === SAMPLE_MINDMAP.trim() || htmlContent === "") {
        setHtmlContent(SAMPLE_STUDY_SHEET);
        setTitle("Ficha de Estudos - Ciclo de Krebs");
        setInitialHtml(SAMPLE_STUDY_SHEET);
        setInitialTitle("Ficha de Estudos - Ciclo de Krebs");
        setInitialFormat("pdf");
        setInitialTheme("classic");
      }
    } else {
      setSelectedTheme("mindmap");
      if (htmlContent.trim() === SAMPLE_STUDY_SHEET.trim() || htmlContent === "") {
        setHtmlContent(SAMPLE_MINDMAP);
        setTitle("Mapa Mental - React Hooks");
        setInitialHtml(SAMPLE_MINDMAP);
        setInitialTitle("Mapa Mental - React Hooks");
        setInitialFormat("mindmap");
        setInitialTheme("mindmap");
      }
    }
  };

  const fetchPdfsHistory = async () => {
    if (!auth.token) return;
    try {
      const res = await fetch("/pdfs", {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPdfsList(Array.isArray(data) ? data : (data?.content || []));
      }
    } catch (err) {
      console.error("Error fetching PDFs:", err);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated && auth.token) {
      fetchPdfsHistory();
    } else {
      setPdfsList([]);
    }
  }, [auth.isAuthenticated, auth.token]);

  const loadPdfDocument = async (id: number) => {
    if (!auth.token) return;
    try {
      const res = await fetch(`/pdfs/${id}`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentPdfId(data.id);
        setTitle(data.title);
        setHtmlContent(data.htmlContent);
        setMindmapHtmlContent("");
        setInitialTitle(data.title);
        setInitialHtml(data.htmlContent);
        setIsDirty(false);
        setIsPublic(data.isPublic || false);
        setPublicToken(data.publicToken || null);
        setIsReadOnly(false);

        const isMindmap = data.format === "mindmap" || data.htmlContent.includes("mindmap-container") ||
                          data.title.toLowerCase().includes("mapa mental") || 
                          data.title.toLowerCase().includes("mindmap");
        const loadedFormat = isMindmap ? "mindmap" : "pdf";
        const loadedTheme = data.theme || (isMindmap ? "mindmap" : "classic");
        setSelectedFormat(loadedFormat);
        setSelectedTheme(loadedTheme);
        setInitialFormat(loadedFormat);
        setInitialTheme(loadedTheme);
        showToast(`Documento "${data.title}" carregado.`, "success");
      } else {
        showToast("Erro ao carregar o documento.", "error");
      }
    } catch (err) {
      showToast("Não foi possível carregar o documento.", "error");
    }
  };

  const savePdfDocument = async (isAutoSave = false) => {
    if (!auth.isAuthenticated) {
      if (!isAutoSave) {
        auth.setAuthModalOpen(true);
        auth.setAuthMode("login");
        showToast("Por favor, faça login para salvar seus documentos.", "info");
      }
      return;
    }

    if (!title.trim() || !effectiveHtmlContent.trim()) {
      if (!isAutoSave) showToast("O título e o conteúdo não podem estar vazios.", "error");
      return;
    }

    try {
      const method = currentPdfId ? "PUT" : "POST";
      const url = currentPdfId ? `/pdfs/${currentPdfId}` : "/pdfs";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          title,
          theme: selectedTheme,
          format: selectedFormat,
          htmlContent: effectiveHtmlContent,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        if (!isAutoSave) showToast(data.message, "success");
        setInitialTitle(title);
        setInitialHtml(effectiveHtmlContent);
        setInitialFormat(selectedFormat);
        setInitialTheme(selectedTheme);
        setIsDirty(false);
        localStorage.removeItem("printweb_draft_v1");

        if (method === "POST" && data.pdf?.id) {
          setCurrentPdfId(data.pdf.id);
          setIsPublic(data.pdf.isPublic || false);
          setPublicToken(data.pdf.publicToken || null);
        }
        fetchPdfsHistory();
      } else {
        if (!isAutoSave) showToast(data.error || "Erro ao salvar documento.", "error");
      }
    } catch (err) {
      if (!isAutoSave) showToast("Falha ao salvar no banco de dados.", "error");
    }
  };

  useEffect(() => {
    if (isDirty && auth.isAuthenticated && currentPdfId) {
      const timer = setTimeout(() => {
        savePdfDocument(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [title, htmlContent, mindmapHtmlContent, selectedFormat, selectedTheme, isDirty, auth.isAuthenticated, currentPdfId]);

  const requestDeletePdf = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPdfIdToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const restoreDeletedDocument = async () => {
    if (!lastDeletedPdf || !auth.token) return;
    try {
      const res = await fetch("/pdfs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          title: lastDeletedPdf.title,
          htmlContent: lastDeletedPdf.htmlContent,
        }),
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

  const confirmDeletePdf = async () => {
    if (!pdfIdToDelete || !auth.token) return;
    const id = pdfIdToDelete;

    const itemToBackup = pdfsList.find((p: { id: number; title: string }) => p.id === id);
    if (itemToBackup) {
      if (currentPdfId === id) {
        setLastDeletedPdf({ title: title, htmlContent: htmlContent });
      } else {
        try {
          const detailRes = await fetch(`/pdfs/${id}`, {
            headers: { Authorization: `Bearer ${auth.token}` },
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
        headers: { Authorization: `Bearer ${auth.token}` },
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
          setInitialFormat(selectedFormat);
          setInitialTheme(selectedTheme);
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

  const startNewDocument = () => {
    if (isDirty) {
      const confirmReset = window.confirm(
        "Você possui alterações não salvas. Tem certeza que deseja descartar suas alterações atuais e iniciar uma nova ficha?"
      );
      if (!confirmReset) return;
    }

    localStorage.removeItem("printweb_draft_v1");

    setCurrentPdfId(null);
    const defaultTitle = selectedFormat === "pdf" ? "Nova Ficha de Estudos" : "Novo Mapa Mental";
    const defaultHtml = selectedFormat === "pdf" ? SAMPLE_STUDY_SHEET : SAMPLE_MINDMAP;

    setTitle(defaultTitle);
    setHtmlContent(defaultHtml);
    setMindmapHtmlContent("");
    setInitialTitle(defaultTitle);
    setInitialHtml(defaultHtml);
    setInitialFormat(selectedFormat);
    setInitialTheme(selectedTheme);
    setIsDirty(false);

    showToast("Rascunho limpo! Comece a escrever ou use a IA.", "info");
  };

  const generateWithAI = () => {
    if (!aiNotes.trim()) {
      showToast("Escreva o assunto ou anotações para gerar.", "error");
      return;
    }

    let themePrompt = THEME_CONFIGS[selectedTheme]?.prompt || THEME_CONFIGS["classic"].prompt;

    themePrompt += `\n\nREGRAS GERAIS ESTRITAMENTE OBRIGATÓRIAS:
1. USO OBRIGATÓRIO DE COMPONENTES VISUAIS: Você DEVE obrigatoriamente usar os componentes visuais disponíveis ao longo do material. Analise o conteúdo e aplique os que fizerem mais sentido:
   - Use <div class="info"><span class="tag">Dica</span>...</div> para destacar dicas, macetes ou curiosidades relevantes.
   - Use <div class="what"><span class="tag">Importante</span>...</div> para enfatizar conceitos-chave ou explicações essenciais.
   - Use <div class="warn"><span class="tag">Atenção</span>...</div> para alertar sobre pontos que geram confusão ou erros comuns.
   - Use <div class="crit"><span class="tag">Cuidado</span>...</div> para destacar armadilhas críticas ou informações que não podem ser ignoradas.
   - Use <table class="lines">...</table> para organizar dados, comparações, listas de termos, cronologias ou qualquer informação tabulável.
   - Use <blockquote> para citações de autores, trechos marcantes ou definições formais.
   O material gerado DEVE conter NO MÍNIMO 2 tipos diferentes desses componentes. Quanto mais relevante ao conteúdo, mais componentes devem ser usados. NUNCA retorne um material que seja apenas parágrafos e títulos — isso é considerado uma falha. O objetivo é um material visualmente rico, didático e agradável de estudar.
2. PROIBIDO INVENTAR CÓDIGO FONTE: Como o foco costuma ser teoria/resumo, NUNCA crie ou adicione exemplos inventados de código de programação, scripts ou tutoriais técnicos a menos que o usuário TENHA COLOCADO explicitamente código no texto original. Se o texto contiver código original, formate-o corretamente.
3. VARIEDADE É OBRIGATÓRIA: Distribua os componentes visuais ao longo de TODO o documento, não concentre tudo no início ou no final. Cada seção principal deve ter pelo menos um componente visual de destaque.`;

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
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token ? `Bearer ${auth.token}` : "",
          },
          body: JSON.stringify({
            notes: aiNotes,
            theme: selectedTheme,
            promptTemplate: themePrompt,
            mode: aiMode,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          setHtmlContent(data.htmlContent);
          setMindmapHtmlContent("");

          let newTitle =
            aiMode === "flashcard"
              ? `Flashcards - ${aiNotes.slice(0, 30)}...`
              : aiMode === "quiz"
              ? `Simulado - ${aiNotes.slice(0, 30)}...`
              : `Ficha - ${aiNotes.slice(0, 30)}...`;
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

    themePrompt += `\n\nREGRAS GERAIS ESTRITAMENTE OBRIGATÓRIAS:
1. USO OBRIGATÓRIO DE COMPONENTES VISUAIS: Você DEVE obrigatoriamente usar os componentes visuais disponíveis ao longo do material. Analise o conteúdo e aplique os que fizerem mais sentido:
   - Use <div class="info"><span class="tag">Dica</span>...</div> para destacar dicas, macetes ou curiosidades relevantes.
   - Use <div class="what"><span class="tag">Importante</span>...</div> para enfatizar conceitos-chave ou explicações essenciais.
   - Use <div class="warn"><span class="tag">Atenção</span>...</div> para alertar sobre pontos que geram confusão ou erros comuns.
   - Use <div class="crit"><span class="tag">Cuidado</span>...</div> para destacar armadilhas críticas ou informações que não podem ser ignoradas.
   - Use <table class="lines">...</table> para organizar dados, comparações, listas de termos, cronologias ou qualquer informação tabulável.
   - Use <blockquote> para citações de autores, trechos marcantes ou definições formais.
   O material gerado DEVE conter NO MÍNIMO 2 tipos diferentes desses componentes. Quanto mais relevante ao conteúdo, mais componentes devem ser usados. NUNCA retorne um material que seja apenas parágrafos e títulos — isso é considerado uma falha. O objetivo é um material visualmente rico, didático e agradável de estudar.
2. PROIBIDO INVENTAR CÓDIGO FONTE: Como o foco costuma ser teoria/resumo, NUNCA crie ou adicione exemplos inventados de código de programação, scripts ou tutoriais técnicos a menos que o usuário TENHA COLOCADO explicitamente código no texto original. Se o texto contiver código original, formate-o corretamente.
3. VARIEDADE É OBRIGATÓRIA: Distribua os componentes visuais ao longo de TODO o documento, não concentre tudo no início ou no final. Cada seção principal deve ter pelo menos um componente visual de destaque.`;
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
      auth.setExternalAIGuideOpen(true);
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
    const handleMessage = async (e: MessageEvent) => {
      const iframeWindow = iframeRef.current?.contentWindow;
      if (!iframeWindow || e.source !== iframeWindow || e.origin !== window.location.origin) {
        return;
      }
      if (e.data) {
        if (e.data.type === "IFRAME_CONTENT_UPDATE") {
          isSyncingRef.current = true;
          if (selectedFormatRef.current === "mindmap") {
            setMindmapHtmlContent(e.data.html);
          } else {
            setHtmlContent(e.data.html);
            setMindmapHtmlContent("");
          }
        } else if (e.data.type === "GENERATE_PARTIAL_REQUEST") {
          const expandedHtml = await generatePartial(e.data.text);
          if (expandedHtml && iframeRef.current && iframeRef.current.contentWindow) {
            iframeRef.current.contentWindow.postMessage({ type: 'GENERATE_PARTIAL_RESPONSE', html: expandedHtml }, window.location.origin);
          }
        } else if (e.data.type === "PAGE_COUNT_UPDATE") {
          if (typeof e.data.count === "number" && e.data.count > 0) {
            setPageCount(e.data.count);
          }
        }
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const getCleanHtmlContent = () => {
    const bodyMatch = htmlContent.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let clean = bodyMatch ? bodyMatch[1] : htmlContent;
    return clean.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, "");
  };

  useEffect(() => {
    const iframe = iframeRef.current;

    const updateIframe = () => {
      if (iframe && iframe.contentDocument) {
        if (!isSyncingRef.current) {
          const editorNode = iframe.contentDocument.getElementById("editor-content") || iframe.contentDocument.body;
          const displayHtml = selectedFormat === "mindmap" ? mindmapHtmlContent || formatMindMapHTML(htmlContent) : getCleanHtmlContent();
          if (editorNode && editorNode.innerHTML !== displayHtml) {
            const scrollTop = iframe.contentWindow?.scrollY || 0;
            editorNode.innerHTML = displayHtml;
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
      iframe.addEventListener("load", updateIframe);
      return () => iframe.removeEventListener("load", updateIframe);
    }
  }, [htmlContent, mindmapHtmlContent, selectedFormat, selectedTheme, previewRefreshKey, previewExpanded]);

  const getBaseIframeHtml = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const isMindMap = selectedFormat === "mindmap";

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
              padding: ${previewExpanded && isMindMap ? "12px" : "20px"};
              box-sizing: border-box;
              min-height: 100%;
            }
            body {
              max-width: ${previewExpanded && isMindMap ? "100%" : isMindMap ? "1120px" : "794px"};
              margin: 0 auto;
              background-color: #ffffff;
              min-height: ${isMindMap ? "794px" : "1123px"};
              padding: ${previewExpanded && isMindMap ? "24px" : isMindMap ? "24px" : "40px"};
              box-sizing: border-box;
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
              border-radius: 4px;
              position: relative;
              display: flex;
              flex-direction: column;
            }
            .resizable-img-container {
              resize: both !important;
              overflow: auto !important;
              max-width: 100%;
              min-width: 80px;
              min-height: 80px;
              display: inline-block;
              vertical-align: middle;
            }
            .resizable-img-container:hover {
              outline: 2px dashed #0284c7 !important;
            }
            .img-left {
              float: left !important;
              margin: 0 16px 16px 0 !important;
            }
            .img-right {
              float: right !important;
              margin: 0 0 16px 16px !important;
            }
            .img-center {
              display: block !important;
              margin: 16px auto !important;
            }
            #editor-content {
              position: relative;
            }
            /* Estilos da Folha A4 e Quebras de Página */
            .pagebreak {
              position: relative !important;
              display: flex !important;
              align-items: center !important;
              justify-content: space-between !important;
              margin: 32px 0 24px 0 !important;
              padding: 8px 16px !important;
              background: #f1f5f9 !important;
              border-top: 2px dashed #64748b !important;
              border-bottom: 2px dashed #64748b !important;
              color: #334155 !important;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
              font-size: 11px !important;
              font-weight: 700 !important;
              letter-spacing: 0.05em !important;
              user-select: none !important;
              border-radius: 4px !important;
              cursor: default !important;
            }
            .pagebreak-label {
              display: flex !important;
              align-items: center !important;
              gap: 8px !important;
            }
            .pagebreak-del {
              background: #fee2e2 !important;
              border: 1px solid #fca5a5 !important;
              color: #b91c1c !important;
              font-weight: bold !important;
              cursor: pointer !important;
              padding: 2px 8px !important;
              border-radius: 4px !important;
              font-size: 11px !important;
              transition: all 0.2s !important;
            }
            .pagebreak-del:hover {
              background: #fecaca !important;
              color: #991b1b !important;
            }
            #page-guides-container {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              pointer-events: none;
              z-index: 99;
            }
            .a4-page-boundary {
              position: absolute;
              left: 0;
              width: 100%;
              height: 0;
              border-bottom: 2px dashed #94a3b8;
              pointer-events: none;
            }
            .a4-page-badge {
              position: absolute;
              right: 12px;
              top: -12px;
              background: #f1f5f9;
              border: 1px solid #cbd5e1;
              color: #475569;
              font-size: 10px;
              font-weight: bold;
              padding: 2px 8px;
              border-radius: 10px;
              font-family: sans-serif;
              pointer-events: auto;
              box-shadow: 0 1px 3px rgba(0,0,0,0.08);
            }
            .a4-collision-warning {
              outline: 2px solid #ef4444 !important;
              background-color: rgba(254, 226, 226, 0.2) !important;
              border-radius: 4px !important;
            }
            .a4-collision-badge {
              position: absolute;
              right: 12px;
              background: #ef4444;
              color: white;
              font-size: 10px;
              font-weight: bold;
              padding: 4px 10px;
              border-radius: 6px;
              font-family: sans-serif;
              pointer-events: auto;
              cursor: pointer;
              box-shadow: 0 2px 6px rgba(239, 68, 68, 0.35);
              display: flex;
              align-items: center;
              gap: 4px;
              z-index: 100;
            }
            .a4-collision-badge:hover {
              background: #dc2626;
            }
            @media print {
              @page {
                size: A4 portrait;
                margin: 15mm 20mm;
              }
              html, body {
                width: 100% !important;
                max-width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                box-shadow: none !important;
                border: none !important;
              }
              h1, h2, h3, h4, h5, h6 {
                break-after: avoid !important;
                page-break-after: avoid !important;
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .info, .what, .warn, .crit, blockquote, .card, table, tr, figure, img, .resizable-img-container, .codewrap {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              p, li {
                orphans: 3 !important;
                widows: 3 !important;
              }
              .pagebreak {
                break-before: page !important;
                page-break-before: always !important;
                display: block !important;
                height: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                border: none !important;
                visibility: hidden !important;
              }
              .pagebreak-label, .pagebreak-del, #page-guides-container, .a4-collision-badge, .a4-page-boundary {
                display: none !important;
              }
            }
            .mindmap-node {
              position: relative;
              margin-top: 12px !important;
              transition: box-shadow 0.2s;
            }
            .mindmap-node:hover {
              box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15) !important;
            }
            .mindmap-handles {
              position: absolute;
              top: 6px;
              right: 6px;
              display: flex;
              gap: 6px;
              opacity: 0;
              transition: opacity 0.2s;
              pointer-events: none;
              user-select: none;
              -webkit-user-select: none;
              z-index: 10;
            }
            .mindmap-node:hover .mindmap-handles {
              opacity: 1;
              pointer-events: auto;
            }
            .mm-ligar, .mm-mover {
              font-size: 0;
              padding: 0;
              border: 2px solid white;
              cursor: pointer;
              box-shadow: 0 2px 8px rgba(0,0,0,0.2);
              transition: all 0.2s ease;
            }
            .mm-ligar::before {
              content: "🔗";
              font-size: 11px;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100%;
            }
            .mm-mover::before {
              content: "✋";
              font-size: 11px;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100%;
            }
            .mm-ligar {
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: #10b981;
            }
            .mm-ligar:hover {
              background: #059669;
              transform: scale(1.15);
            }
            .mm-mover {
              width: 40px;
              height: 24px;
              border-radius: 12px;
              background: #0284c7;
              cursor: grab;
            }
            .mm-mover:hover {
              background: #0369a1;
              transform: scale(1.05);
            }
            .mindmap-node.is-dragging .mm-mover {
              cursor: grabbing !important;
            }
            .mindmap-node.is-connecting-source {
              outline: 3px dashed #10b981 !important;
              box-shadow: 0 0 20px rgba(16, 185, 129, 0.4) !important;
            }
            svg.mindmap-connector {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              pointer-events: none;
              z-index: 5;
              overflow: visible;
            }
            .mindmap-node.is-dragging {
              cursor: grabbing !important;
              opacity: 0.92;
              user-select: none !important;
              -webkit-user-select: none !important;
              box-shadow: 0 15px 30px rgba(0, 0, 0, 0.25) !important;
              z-index: 9999 !important;
            }
            ${config.css}
            ${
              previewExpanded && isMindMap
                ? `
              @media screen {
                body {
                  max-width: 100% !important;
                  width: 100% !important;
                  margin: 0 !important;
                }
              }
            `
                : ""
            }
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
        <body class="${!auth.isAuthenticated || !auth.userProfile?.isPremium ? 'free-watermark' : ''}">
          <div id="page-guides-container"></div>
          <div id="editor-content" contenteditable="true"></div>
          <div id="floating-toolbar" contenteditable="false">
            <button onclick="document.execCommand('bold', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Negrito">B</button>
            <button onclick="document.execCommand('italic', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Itálico">I</button>
            <button onclick="document.execCommand('underline', false, null); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Sublinhado">U</button>
            <div class="divider"></div>
            <input type="color" oninput="document.execCommand('foreColor', false, this.value); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Cor do Texto" />
            <input type="color" value="#ffff00" oninput="document.execCommand('hiliteColor', false, this.value); document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}))" title="Cor de Fundo" />
            <div class="divider"></div>
            <button id="ai-expand-btn" title="Aprofundar com IA">✨ Aprofundar</button>
          </div>
        </body>
        <script>
          const editorContent = document.getElementById('editor-content');
          editorContent.addEventListener('input', function() {
            window.parent.postMessage({ type: 'IFRAME_CONTENT_UPDATE', html: editorContent.innerHTML }, window.location.origin);
          });

          editorContent.addEventListener('change', function(event) {
            const target = event.target;
            if (target instanceof HTMLInputElement && target.type === 'checkbox') {
              if (target.checked) target.setAttribute('checked', 'checked');
              else target.removeAttribute('checked');
              editorContent.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });

          function injectMindmapHandles() {
            const nodes = document.querySelectorAll('.mindmap-node');
            nodes.forEach(function(node) {
              let handles = node.querySelector('.mindmap-handles');
              if (!handles) {
                handles = document.createElement('div');
                handles.className = 'mindmap-handles';
                handles.contentEditable = 'false';
                node.insertBefore(handles, node.firstChild);
              }
              if (!handles.querySelector('.mm-ligar') || !handles.querySelector('.mm-mover')) {
                handles.innerHTML = '<button class="mm-ligar"></button><button class="mm-mover"></button>';
              }
            });
          }

          injectMindmapHandles();

          const observer = new MutationObserver(function(mutations) {
            let shouldInject = false;
            mutations.forEach(function(m) {
              m.addedNodes.forEach(function(n) {
                if (n.nodeType === 1 && (n.classList.contains('mindmap-node') || n.querySelector('.mindmap-node'))) {
                  shouldInject = true;
                }
              });
            });
            if (shouldInject) injectMindmapHandles();
          });
          observer.observe(editorContent, { childList: true, subtree: true });

          let dragNode = null;
          let dragStartX = 0;
          let dragStartY = 0;
          let nodeInitialLeft = 0;
          let nodeInitialTop = 0;
          let connectingSourceNode = null;

          document.addEventListener('mousedown', function(e) {
            const node = e.target.closest('.mindmap-node');
            if (!node) return;

            const isLigar = e.target.classList.contains('mm-ligar');
            const isMover = e.target.classList.contains('mm-mover');

            if (isLigar) {
              e.preventDefault();
              e.stopPropagation();
              if (!connectingSourceNode) {
                connectingSourceNode = node;
                node.classList.add('is-connecting-source');
              } else if (connectingSourceNode === node) {
                connectingSourceNode.classList.remove('is-connecting-source');
                connectingSourceNode = null;
              } else {
                if (!connectingSourceNode.id) connectingSourceNode.id = 'node-' + Math.random().toString(36).substr(2, 9);
                if (!node.id) node.id = 'node-' + Math.random().toString(36).substr(2, 9);

                const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('class', 'mindmap-connector');
                svg.setAttribute('data-from', connectingSourceNode.id);
                svg.setAttribute('data-to', node.id);

                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('stroke', '#0284c7');
                line.setAttribute('stroke-width', '3');
                line.setAttribute('stroke-dasharray', '6,4');
                svg.appendChild(line);

                const container = document.querySelector('.mindmap-container') || editorContent;
                container.appendChild(svg);

                connectingSourceNode.classList.remove('is-connecting-source');
                connectingSourceNode = null;

                updateConnectors();
                editorContent.dispatchEvent(new Event('input', { bubbles: true }));
              }
              return;
            }

            if (isMover) {
              e.preventDefault();
              e.stopPropagation();
              dragNode = node;
              dragStartX = e.clientX;
              dragStartY = e.clientY;
              document.body.style.userSelect = 'none';
              document.body.style.webkitUserSelect = 'none';

              const rect = node.getBoundingClientRect();
              const parentContainer = node.offsetParent || document.body;
              const parentRect = parentContainer.getBoundingClientRect();

              const computedStyle = window.getComputedStyle(node);
              if (computedStyle.position !== 'absolute') {
                node.style.position = 'absolute';
                node.style.left = (rect.left - parentRect.left + parentContainer.scrollLeft) + 'px';
                node.style.top = (rect.top - parentRect.top + parentContainer.scrollTop) + 'px';
              }

              nodeInitialLeft = parseFloat(node.style.left) || 0;
              nodeInitialTop = parseFloat(node.style.top) || 0;

              node.classList.add('is-dragging');

              function onMouseMove(moveEvent) {
                if (!dragNode) return;
                moveEvent.preventDefault();
                const dx = moveEvent.clientX - dragStartX;
                const dy = moveEvent.clientY - dragStartY;
                dragNode.style.left = (nodeInitialLeft + dx) + 'px';
                dragNode.style.top = (nodeInitialTop + dy) + 'px';
                updateConnectors();
              }

              function onMouseUp() {
                if (dragNode) {
                  dragNode.classList.remove('is-dragging');
                  dragNode = null;
                  document.body.style.userSelect = '';
                  document.body.style.webkitUserSelect = '';
                  updateConnectors();
                  const editor = document.getElementById('editor-content');
                  if (editor) {
                    editor.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                }
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
              }

              document.addEventListener('mousemove', onMouseMove);
              document.addEventListener('mouseup', onMouseUp);
            }
          });


          function updateConnectors() {
            const connectors = document.querySelectorAll('svg.mindmap-connector');
            connectors.forEach(function(svg) {
              const fromId = svg.getAttribute('data-from');
              const toId = svg.getAttribute('data-to');
              const fromEl = document.getElementById(fromId);
              const toEl = document.getElementById(toId);
              if (fromEl && toEl) {
                const container = document.querySelector('.mindmap-container') || editorContent;
                const containerRect = container.getBoundingClientRect();
                const r1 = fromEl.getBoundingClientRect();
                const r2 = toEl.getBoundingClientRect();

                const c1x = (r1.left + r1.width / 2) - containerRect.left + container.scrollLeft;
                const c1y = (r1.top + r1.height / 2) - containerRect.top + container.scrollTop;
                const c2x = (r2.left + r2.width / 2) - containerRect.left + container.scrollLeft;
                const c2y = (r2.top + r2.height / 2) - containerRect.top + container.scrollTop;

                const dx = c2x - c1x;
                const dy = c2y - c1y;

                let x1 = c1x, y1 = c1y, x2 = c2x, y2 = c2y;

                if (Math.abs(dx) > Math.abs(dy)) {
                  if (dx > 0) {
                    x1 = r1.right - containerRect.left + container.scrollLeft;
                    x2 = r2.left - containerRect.left + container.scrollLeft;
                  } else {
                    x1 = r1.left - containerRect.left + container.scrollLeft;
                    x2 = r2.right - containerRect.left + container.scrollLeft;
                  }
                  y1 = c1y;
                  y2 = c2y;
                } else {
                  if (dy > 0) {
                    y1 = r1.bottom - containerRect.top + container.scrollTop;
                    y2 = r2.top - containerRect.top + container.scrollTop;
                  } else {
                    y1 = r1.top - containerRect.top + container.scrollTop;
                    y2 = r2.bottom - containerRect.top + container.scrollTop;
                  }
                  x1 = c1x;
                  x2 = c2x;
                }

                const line = svg.querySelector('line');
                if (line) {
                  line.setAttribute('x1', x1);
                  line.setAttribute('y1', y1);
                  line.setAttribute('x2', x2);
                  line.setAttribute('y2', y2);
                }
              }
            });
          }

          document.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
              const sel = window.getSelection();
              if (!sel || !sel.rangeCount) return;
              const range = sel.getRangeAt(0);
              const containerNode = range.startContainer.nodeType === 3 ? range.startContainer.parentNode : range.startContainer;
              const box = containerNode.closest ? containerNode.closest('.info, .warn, .crit, .what, blockquote') : null;

              if (box && !e.shiftKey) {
                e.preventDefault();
                const newP = document.createElement('p');
                newP.innerHTML = '<br>';
                if (box.nextSibling) {
                  box.parentNode.insertBefore(newP, box.nextSibling);
                } else {
                  box.parentNode.appendChild(newP);
                }

                const newRange = document.createRange();
                newRange.setStart(newP, 0);
                newRange.collapse(true);
                sel.removeAllRanges();
                sel.addRange(newRange);

                editorContent.dispatchEvent(new Event('input', { bubbles: true }));
              }
            }
          });
          
          let lastRange = null;
          
          document.addEventListener('selectionchange', function() {
            const selection = window.getSelection();
            const toolbar = document.getElementById('floating-toolbar');
            if (selection && selection.toString().trim() !== '' && selection.rangeCount > 0) {
              lastRange = selection.getRangeAt(0);
              const rect = lastRange.getBoundingClientRect();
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

          const expandBtn = document.getElementById('ai-expand-btn');
          if(expandBtn) {
            expandBtn.addEventListener('click', function(e) {
              e.preventDefault();
              const text = window.getSelection().toString();
              if (text) {
                window.parent.postMessage({ type: 'GENERATE_PARTIAL_REQUEST', text: text }, window.location.origin);
              }
            });
          }

          window.addEventListener('message', function(event) {
            if (event.data.type === 'GENERATE_PARTIAL_RESPONSE' && event.data.html) {
              if (lastRange) {
                lastRange.deleteContents();
                const el = document.createElement("div");
                el.innerHTML = event.data.html;
                const frag = document.createDocumentFragment();
                let node;
                while ( (node = el.firstChild) ) {
                    frag.appendChild(node);
                }
                lastRange.insertNode(frag);
                document.getElementById('editor-content').dispatchEvent(new Event('input', {bubbles:true}));
              }
            }
          });

          document.getElementById('floating-toolbar').addEventListener('mousedown', function(e) {
            e.preventDefault();
          });

          document.addEventListener('click', function(e) {
            if (
              e.target === document.documentElement || 
              e.target === document.body || 
              e.target.id === 'editor-content' ||
              (e.target.classList && (e.target.classList.contains('mindmap-container') || e.target.classList.contains('mindmap-column')))
            ) {
              const editor = document.getElementById('editor-content');
              const lastChild = editor.lastElementChild;
              if (lastChild && ['TABLE', 'DIV', 'BLOCKQUOTE', 'UL', 'OL'].includes(lastChild.tagName)) {
                  const p = document.createElement('p');
                  p.innerHTML = '<br>';
                  editor.appendChild(p);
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

          document.addEventListener('dblclick', function(e) {
            const isText = e.target.tagName && ['P','H1','H2','H3','H4','SPAN','B','STRONG','I','EM'].includes(e.target.tagName);
            const isInsideNode = e.target.closest('.mindmap-node') || e.target.closest('table') || e.target.closest('.info') || e.target.closest('.warn');
            
            if (!isText && !isInsideNode) {
              const isMindmap = document.querySelector('.mindmap-container') !== null;
              if (!isMindmap) return;
              
              const div = document.createElement('div');
              div.className = 'mindmap-node node-blue';
              div.innerHTML = '<div class="mindmap-handles" contenteditable="false"><button class="mm-ligar">🔗 Ligar</button><button class="mm-mover">✋ Mover</button></div><h2>Novo Tópico</h2><p>Escreva aqui...</p>';
              
              div.style.position = 'absolute';
              div.style.left = e.pageX + 'px';
              div.style.top = e.pageY + 'px';
              div.style.zIndex = '100';
              
              const container = document.querySelector('.mindmap-container') || document.getElementById('editor-content');
              if (container.classList.contains('mindmap-container')) {
                 const rect = container.getBoundingClientRect();
                 div.style.left = (e.clientX - rect.left + container.scrollLeft) + 'px';
                 div.style.top = (e.clientY - rect.top + container.scrollTop) + 'px';
              }
              
              container.appendChild(div);
              const editor = document.getElementById('editor-content');
              editor.dispatchEvent(new Event('input', {bubbles:true}));
              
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

          function updateA4PageGuides() {
            const isMindMapMode = ${isMindMap};
            const container = document.getElementById('page-guides-container');
            const editor = document.getElementById('editor-content');
            if (!container || !editor) return;

            container.innerHTML = '';
            document.querySelectorAll('.a4-collision-warning').forEach(function(el) {
              el.classList.remove('a4-collision-warning');
            });

            if (isMindMapMode) {
              window.parent.postMessage({ type: 'PAGE_COUNT_UPDATE', count: 1 }, window.location.origin);
              return;
            }

            // Altura padrão de 1 página A4 a 96 DPI (~297mm)
            const PAGE_HEIGHT = 1123;
            const totalHeight = Math.max(editor.scrollHeight, document.body.scrollHeight);
            container.style.height = totalHeight + 'px';

            if (totalHeight <= PAGE_HEIGHT) {
              window.parent.postMessage({ type: 'PAGE_COUNT_UPDATE', count: 1 }, window.location.origin);
              return;
            }

            const pageBreaks = Array.from(editor.querySelectorAll('.pagebreak'));
            const allElements = Array.from(editor.querySelectorAll('h1, h2, h3, h4, h5, h6, p, blockquote, .info, .what, .warn, .crit, table, tr, figure, img, ul, ol, li, .codewrap, .card'));

            let currentPageStart = 0;
            let pageNumber = 1;
            const bodyRect = document.body.getBoundingClientRect();

            while (currentPageStart < totalHeight) {
              const pageNaturalEnd = currentPageStart + PAGE_HEIGHT;

              const manualBreak = pageBreaks.find(function(pb) {
                const pbRect = pb.getBoundingClientRect();
                const top = pbRect.top - bodyRect.top;
                return top >= currentPageStart && top < pageNaturalEnd;
              });

              if (manualBreak) {
                const pbRect = manualBreak.getBoundingClientRect();
                currentPageStart = (pbRect.bottom - bodyRect.top);
                pageNumber++;
              } else {
                if (pageNaturalEnd < totalHeight) {
                  const boundary = document.createElement('div');
                  boundary.className = 'a4-page-boundary';
                  boundary.style.top = pageNaturalEnd + 'px';

                  const badge = document.createElement('div');
                  badge.className = 'a4-page-badge';
                  badge.textContent = 'Fim da Pág. ' + pageNumber + ' (A4)';
                  boundary.appendChild(badge);

                  let collidingEl = null;
                  for (let i = 0; i < allElements.length; i++) {
                    const el = allElements[i];
                    const r = el.getBoundingClientRect();
                    const top = r.top - bodyRect.top;
                    const bottom = r.bottom - bodyRect.top;
                    if (top < pageNaturalEnd && bottom > pageNaturalEnd) {
                      collidingEl = el;
                      break;
                    }
                  }

                  if (collidingEl) {
                    const parentBox = collidingEl.closest('.info, .what, .warn, .crit, blockquote, table, .card');
                    const targetToBreak = (parentBox && parentBox !== editor) ? parentBox : collidingEl;

                    targetToBreak.classList.add('a4-collision-warning');

                    const warningBtn = document.createElement('button');
                    warningBtn.className = 'a4-collision-badge';
                    warningBtn.title = 'Texto ou bloco atravessa a margem da folha. Clique para quebrar a página aqui.';
                    warningBtn.innerHTML = '✂ Quebrar Página Aqui';

                    warningBtn.addEventListener('click', function(e) {
                      e.stopPropagation();
                      e.preventDefault();
                      const breakDiv = document.createElement('div');
                      breakDiv.className = 'pagebreak';
                      breakDiv.contentEditable = 'false';
                      breakDiv.setAttribute('data-pagebreak', 'true');
                      breakDiv.innerHTML = '<span class="pagebreak-label">✂ 📄 QUEBRA DE PÁGINA (A4) ✂</span><button class="pagebreak-del" title="Excluir quebra" onclick="this.parentElement.remove(); document.getElementById(\\'editor-content\\').dispatchEvent(new Event(\\'input\\', {bubbles:true}));">✕ Excluir</button>';
                      targetToBreak.parentNode.insertBefore(breakDiv, targetToBreak);
                      editor.dispatchEvent(new Event('input', { bubbles: true }));
                    });

                    boundary.appendChild(warningBtn);
                  }

                  container.appendChild(boundary);
                  currentPageStart = pageNaturalEnd;
                  pageNumber++;
                } else {
                  break;
                }
              }
            }

            window.parent.postMessage({ type: 'PAGE_COUNT_UPDATE', count: pageNumber }, window.location.origin);
          }

          let pageGuideTimer = null;
          function schedulePageGuideUpdate() {
            if (pageGuideTimer) clearTimeout(pageGuideTimer);
            pageGuideTimer = setTimeout(updateA4PageGuides, 150);
          }

          editorContent.addEventListener('input', schedulePageGuideUpdate);
          window.addEventListener('resize', schedulePageGuideUpdate);
          setTimeout(updateA4PageGuides, 300);
        </script>
      </html>
    `;
  };

  const triggerPrint = () => {
    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === "mindmap" ? mindmapHtmlContent || formatMindMapHTML(htmlContent) : getCleanHtmlContent();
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
            @page {
              size: ${selectedFormat === "mindmap" ? "A4 landscape" : "A4 portrait"};
              margin: 15mm 20mm;
            }
            @media print {
              html, body {
                width: 100% !important;
                max-width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                box-shadow: none !important;
                border: none !important;
              }
              h1, h2, h3, h4, h5, h6 {
                break-after: avoid !important;
                page-break-after: avoid !important;
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .info, .what, .warn, .crit, blockquote, .card, table, tr, figure, img, .resizable-img-container, .codewrap {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              p, li {
                orphans: 3 !important;
                widows: 3 !important;
              }
              .pagebreak {
                break-before: page !important;
                page-break-before: always !important;
                display: block !important;
                height: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                border: none !important;
                visibility: hidden !important;
              }
              .pagebreak-label, .pagebreak-del, #page-guides-container, .a4-collision-badge, .a4-page-boundary {
                display: none !important;
              }
            }
          </style>
        </head>
        <body style="outline: none;" class="${!auth.isAuthenticated || !auth.userProfile?.isPremium ? 'free-watermark' : ''}">
          ${displayHtml}
        </body>
      </html>
    `;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(printHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(function () {
        printWindow.print();
      }, 500);
    } else {
      showToast("Erro ao abrir caixa de impressão. Tente baixar o PDF.", "error");
    }
  };

  const downloadPdf = () => {
    if (typeof window.html2pdf === "undefined" && typeof html2pdf === "undefined") {
      showToast("Biblioteca PDF ainda não carregada. Aguarde.", "error");
      return;
    }

    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === "mindmap" ? mindmapHtmlContent || formatMindMapHTML(htmlContent) : getCleanHtmlContent();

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
        h1, h2, h3, h4, h5, h6 {
          break-after: avoid !important;
          page-break-after: avoid !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .info, .what, .warn, .crit, blockquote, .card, table, tr, figure, img, .resizable-img-container, .codewrap {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        p, li {
          orphans: 3 !important;
          widows: 3 !important;
        }
        .pagebreak {
          break-before: page !important;
          page-break-before: always !important;
          display: block !important;
          height: 0 !important;
          min-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          visibility: hidden !important;
        }
        .pagebreak-label, .pagebreak-del, #page-guides-container, .a4-collision-badge, .a4-page-boundary {
          display: none !important;
        }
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
        <body style="outline: none;" class="${!auth.isAuthenticated || !auth.userProfile?.isPremium ? 'free-watermark' : ''}">
          ${displayHtml}
        </body>
      </html>
    `;

    const options = {
      margin: selectedFormat === "mindmap" ? [10, 10, 10, 10] : [15, 15, 15, 15],
      filename: `${title.toLowerCase().replace(/[^a-z0-9\u00C0-\u00FF]+/g, "_")}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false, windowWidth: 794 },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: selectedFormat === "mindmap" ? "landscape" : "portrait",
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
        avoid: [
          "h1", "h2", "h3", "h4", "h5", "h6",
          "p", "blockquote",
          ".info", ".what", ".warn", ".crit", ".card",
          "table", "tr", "figure", "img", ".codewrap"
        ],
      },
    };

    html2pdf()
      .set(options)
      .from(finalHTMLForDownload)
      .save()
      .then(() => showToast("PDF baixado com sucesso!", "success"))
      .catch((err: any) => {
        console.error(err);
        showToast("Erro ao processar PDF.", "error");
      });
  };

  const downloadImage = () => {
    showToast("Gerando imagem PNG...", "info");
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument || !iframe.contentDocument.body) {
      showToast("Não foi possível acessar a visualização.", "error");
      return;
    }

    const config = THEME_CONFIGS[selectedTheme] || THEME_CONFIGS["classic"];
    const displayHtml = selectedFormat === "mindmap" ? mindmapHtmlContent || formatMindMapHTML(htmlContent) : getCleanHtmlContent();

    const container = document.createElement("div");
    container.style.position = "fixed";
    container.style.left = "-9999px";
    container.style.top = "-9999px";
    container.style.width = selectedFormat === "mindmap" ? "1200px" : "850px";
    container.style.background = "#ffffff";
    container.innerHTML = `
      <style>
        ${config.css}
        body { margin: 0 !important; padding: 24px !important; box-shadow: none !important; max-width: none !important; width: 100% !important; background: #ffffff !important; }
      </style>
      <div style="background: #ffffff; padding: 12px;">
        ${displayHtml}
      </div>
    `;
    document.body.appendChild(container);

    const renderCanvas = (html2canvasFn: any) => {
      html2canvasFn(container, { scale: 2, useCORS: true, logging: false })
        .then((canvas: HTMLCanvasElement) => {
          const link = document.createElement("a");
          link.download = `${title.toLowerCase().replace(/[^a-z0-9\u00C0-\u00FF]+/g, "_")}.png`;
          link.href = canvas.toDataURL("image/png");
          link.click();
          if (container.parentNode) document.body.removeChild(container);
          showToast("Imagem PNG baixada com sucesso!", "success");
        })
        .catch((err: any) => {
          console.error(err);
          if (container.parentNode) document.body.removeChild(container);
          showToast("Erro ao gerar imagem PNG.", "error");
        });
    };

    if (typeof window.html2canvas !== "undefined") {
      renderCanvas(window.html2canvas);
    } else if (typeof html2pdf !== "undefined") {
      const h2c = window.html2canvas || (window.html2pdf && window.html2pdf().Worker && window.html2pdf().Worker.prototype.from);
      if (h2c) {
        renderCanvas(h2c);
      } else {
        if (container.parentNode) document.body.removeChild(container);
        showToast("Gerador de imagem indisponível.", "error");
      }
    } else {
      if (container.parentNode) document.body.removeChild(container);
      showToast("Gerador de imagem indisponível.", "error");
    }
  };

  const askTutor = async (question: string): Promise<string> => {
    if (!auth.isAuthenticated || !auth.token) {
      showToast("Por favor, faça login para usar o Chat Tutor.", "info");
      return "Para utilizar o Tutor, você precisa estar logado na plataforma.";
    }
    
    try {
      const context = title + "\n\n" + (selectedFormat === "mindmap" ? mindmapHtmlContent : htmlContent);
      const safeContext = context.slice(0, 19500);
      const res = await fetch("/api/chat-tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          question,
          documentContext: safeContext,
        }),
      });

      const data = await res.json();
      if (res.ok && data.answer) {
        return data.answer;
      } else {
        showToast(data.error || "Erro ao consultar o tutor.", "error");
        return "Desculpe, ocorreu um erro ao tentar entender sua dúvida.";
      }
    } catch (err) {
      console.error(err);
      showToast("Falha de conexão com a IA.", "error");
      return "Desculpe, falha na conexão.";
    }
  };

  const generatePartial = async (text: string): Promise<string | null> => {
    if (!auth.isAuthenticated) {
      showToast("Por favor, faça login para expandir textos.", "info");
      return null;
    }
    
    try {
      showToast("Aprofundando com IA...", "info");
      const safeText = text.slice(0, 1950);
      const res = await fetch("/api/generate-partial", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ text: safeText }),
      });

      const data = await res.json();
      if (res.ok && data.expandedText) {
        showToast("Texto expandido com sucesso!", "success");
        return data.expandedText;
      } else {
        showToast(data.error || "Erro ao expandir texto.", "error");
        return null;
      }
    } catch (err) {
      console.error(err);
      showToast("Falha de conexão com a IA.", "error");
      return null;
    }
  };

  const humanizeText = async (text: string): Promise<string | null> => {
    if (!auth.isAuthenticated) {
      showToast("Por favor, faça login para humanizar textos.", "info");
      return null;
    }

    try {
      showToast("Humanizando texto com IA...", "info");
      const res = await fetch("/api/humanize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      if (res.ok && data.humanizedText) {
        if (data.humanizedText.startsWith("Erro:")) {
          showToast(data.humanizedText, "error");
        } else {
          showToast("Texto humanizado com sucesso!", "success");
        }
        return data.humanizedText;
      } else {
        showToast(data.error || "Erro ao humanizar texto.", "error");
        return null;
      }
    } catch (err) {
      console.error(err);
      showToast("Falha de conexão com a IA.", "error");
      return null;
    }
  };

  const downloadMarkdown = () => {
    // @ts-ignore
    if (typeof window.TurndownService === "undefined") {
      showToast("Biblioteca de Markdown não carregada.", "error");
      return;
    }
    
    // @ts-ignore
    const turndownService = new window.TurndownService({ headingStyle: 'atx' });
    const displayHtml = selectedFormat === "mindmap" ? mindmapHtmlContent || formatMindMapHTML(htmlContent) : getCleanHtmlContent();
    
    try {
      const markdown = turndownService.turndown(displayHtml);
      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${title.toLowerCase().replace(/[^a-z0-9\u00C0-\u00FF]+/g, "_")}.md`;
      link.click();
      URL.revokeObjectURL(link.href);
      showToast("Markdown baixado com sucesso!", "success");
    } catch (err) {
      console.error(err);
      showToast("Erro ao gerar Markdown.", "error");
    }
  };

  return {
    ...auth,
    pdfsList,
    currentPdfId,
    title,
    setTitle,
    htmlContent,
    setHtmlContent,
    mindmapHtmlContent,
    setMindmapHtmlContent,
    isDirty,
    lastDeletedPdf,
    setLastDeletedPdf,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    pdfIdToDelete,
    setPdfIdToDelete,
    selectedFormat,
    setSelectedFormat,
    selectedTheme,
    setSelectedTheme,
    isAppDarkMode,
    setIsAppDarkMode,
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    mobileView,
    setMobileView,
    previewRefreshKey,
    previewExpanded,
    setPreviewExpanded,
    zoomLevel,
    setZoomLevel,
    isZenMode,
    setIsZenMode,
    aiMode,
    setAiMode,
    aiNotes,
    setAiNotes,
    isGenerating,
    termsModalOpen,
    setTermsModalOpen,
    privacyPolicyOpen,
    setPrivacyPolicyOpen,
    notification,
    iframeRef,
    handleEditorDidMount,
    showToast,
    insertSnippet,
    execIframeCommand,
    triggerImageUpload,
    isPublic,
    publicToken,
    isReadOnly,
    togglePublic,
    handleFormatChange,
    loadPdfDocument,
    savePdfDocument,
    requestDeletePdf,
    restoreDeletedDocument,
    confirmDeletePdf,
    startNewDocument,
    generateWithAI,
    copyPromptToClipboard,
    getBaseIframeHtml,
    triggerPrint,
    downloadPdf,
    downloadImage,
    downloadMarkdown,
    formatMindMapHTML,
    askTutor,
    generatePartial,
    humanizeText,
    pageCount,
    insertPageBreak,
  };
}
