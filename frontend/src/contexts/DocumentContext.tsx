import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { SAMPLE_STUDY_SHEET } from '../themes';
import { useAuth } from './AuthContext';
import { fetchWithAuth } from '../services/api';

interface PdfItem {
  id: number;
  title: string;
}

interface DocumentContextData {
  pdfsList: PdfItem[];
  currentPdfId: number | null;
  title: string;
  setTitle: (val: string) => void;
  htmlContent: string;
  setHtmlContent: (val: string) => void;
  mindmapHtmlContent: string;
  setMindmapHtmlContent: (val: string) => void;
  
  initialTitle: string;
  initialHtml: string;
  isDirty: boolean;
  setIsDirty: (val: boolean) => void;
  
  lastDeletedPdf: { title: string; htmlContent: string } | null;
  setLastDeletedPdf: (val: { title: string; htmlContent: string } | null) => void;
  deleteConfirmOpen: boolean;
  setDeleteConfirmOpen: (val: boolean) => void;
  pdfIdToDelete: number | null;
  setPdfIdToDelete: (val: number | null) => void;
  
  selectedFormat: "pdf" | "mindmap";
  setSelectedFormat: (val: "pdf" | "mindmap") => void;

  fetchPdfsHistory: () => Promise<void>;
  loadPdfDocument: (id: number) => Promise<void>;
  savePdfDocument: (showToast: (message: string, type?: "success" | "error" | "info") => void) => Promise<void>;
  handleDeletePdf: (id: number) => Promise<void>;
  restoreDeletedDocument: () => Promise<void>;
}

const DocumentContext = createContext<DocumentContextData | undefined>(undefined);

export const DocumentProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, setAuthModalOpen, setAuthMode } = useAuth();
  const [pdfsList, setPdfsList] = useState<PdfItem[]>([]);
  const [currentPdfId, setCurrentPdfId] = useState<number | null>(null);
  const [title, setTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [htmlContent, setHtmlContent] = useState<string>(SAMPLE_STUDY_SHEET);
  const [mindmapHtmlContent, setMindmapHtmlContent] = useState<string>("");

  const [initialTitle, setInitialTitle] = useState<string>("Ficha de Estudos - Ciclo de Krebs");
  const [initialHtml, setInitialHtml] = useState<string>(SAMPLE_STUDY_SHEET);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const [lastDeletedPdf, setLastDeletedPdf] = useState<{ title: string; htmlContent: string } | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [pdfIdToDelete, setPdfIdToDelete] = useState<number | null>(null);

  const [selectedFormat, setSelectedFormat] = useState<"pdf" | "mindmap">("pdf");

  const fetchPdfsHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchWithAuth("/pdfs");
      if (res.ok) {
        const data = await res.json();
        setPdfsList(Array.isArray(data) ? data : (data?.content || []));
      }
    } catch (err) {
      console.error("Error fetching PDFs:", err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPdfsHistory();
    } else {
      setPdfsList([]);
    }
  }, [isAuthenticated, fetchPdfsHistory]);

  const loadPdfDocument = useCallback(async (id: number) => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchWithAuth(`/pdfs/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentPdfId(data.id);
        setTitle(data.title);
        
        // Sanição do HTML proveniente do backend para mitigar XSS
        const safeHtml = DOMPurify.sanitize(data.htmlContent);
        setHtmlContent(safeHtml);
        
        setMindmapHtmlContent("");
        setInitialTitle(data.title);
        setInitialHtml(safeHtml);
        setIsDirty(false);
        if (safeHtml.includes("mindmap-container")) {
          setSelectedFormat("mindmap");
        } else {
          setSelectedFormat("pdf");
        }
      } else {
        console.error("Failed to load PDF, status:", res.status);
      }
    } catch (err) {
      console.error("Error loading PDF:", err);
    }
  }, [isAuthenticated]);

  const savePdfDocument = useCallback(async (showToast: (message: string, type?: "success" | "error" | "info") => void) => {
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
      // Sanição antes de salvar
      const safeHtml = DOMPurify.sanitize(htmlContent);
      
      const method = currentPdfId ? "PUT" : "POST";
      const url = currentPdfId ? `/pdfs/${currentPdfId}` : "/pdfs";
      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify({ title, htmlContent: safeHtml })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentPdfId(data.id || data.pdf?.id);
        setInitialTitle(title);
        setInitialHtml(safeHtml);
        setHtmlContent(safeHtml); // atualiza localmente com a versão segura
        setIsDirty(false);
        fetchPdfsHistory();
        showToast("PDF salvo com sucesso!", "success");
      } else {
        showToast(data.error || "Erro ao salvar.", "error");
      }
    } catch (err) {
      console.error("Save error:", err);
      showToast("Falha ao comunicar com o servidor.", "error");
    }
  }, [isAuthenticated, currentPdfId, title, htmlContent, setAuthModalOpen, setAuthMode, fetchPdfsHistory]);

  const handleDeletePdf = useCallback(async (id: number) => {
    if (!isAuthenticated) return;
    try {
      const pdfToDelete = pdfsList.find(p => p.id === id);
      let contentToBackup = "";
      if (currentPdfId === id) contentToBackup = htmlContent;
      else if (pdfToDelete) {
        const res = await fetchWithAuth(`/pdfs/${id}`);
        if (res.ok) {
          const data = await res.json();
          contentToBackup = data.htmlContent;
        }
      }

      if (pdfToDelete && contentToBackup) {
        setLastDeletedPdf({ title: pdfToDelete.title, htmlContent: contentToBackup });
      }

      const res = await fetchWithAuth(`/pdfs/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (currentPdfId === id) {
          setCurrentPdfId(null);
          setTitle("Novo Documento");
          setHtmlContent(SAMPLE_STUDY_SHEET);
          setInitialTitle("Novo Documento");
          setInitialHtml(SAMPLE_STUDY_SHEET);
          setIsDirty(false);
        }
        fetchPdfsHistory();
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  }, [isAuthenticated, currentPdfId, htmlContent, pdfsList, fetchPdfsHistory]);

  const restoreDeletedDocument = useCallback(async () => {
    if (!lastDeletedPdf || !isAuthenticated) return;
    try {
      const safeHtml = DOMPurify.sanitize(lastDeletedPdf.htmlContent);
      const res = await fetchWithAuth("/pdfs", {
        method: "POST",
        body: JSON.stringify({
          title: lastDeletedPdf.title,
          htmlContent: safeHtml
        })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.pdf?.id) {
          setCurrentPdfId(data.pdf.id);
          setTitle(lastDeletedPdf.title);
          setHtmlContent(safeHtml);
          setMindmapHtmlContent("");
          setInitialTitle(lastDeletedPdf.title);
          setInitialHtml(safeHtml);
          setIsDirty(false);
        }
        setLastDeletedPdf(null);
        fetchPdfsHistory();
      }
    } catch (err) {
      console.error("Restore error:", err);
    }
  }, [isAuthenticated, lastDeletedPdf, fetchPdfsHistory]);

  return (
    <DocumentContext.Provider value={{
      pdfsList, currentPdfId,
      title, setTitle,
      htmlContent, setHtmlContent,
      mindmapHtmlContent, setMindmapHtmlContent,
      initialTitle, initialHtml,
      isDirty, setIsDirty,
      lastDeletedPdf, setLastDeletedPdf,
      deleteConfirmOpen, setDeleteConfirmOpen,
      pdfIdToDelete, setPdfIdToDelete,
      selectedFormat, setSelectedFormat,
      fetchPdfsHistory, loadPdfDocument, savePdfDocument,
      handleDeletePdf, restoreDeletedDocument
    }}>
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocument = () => {
  const context = useContext(DocumentContext);
  if (!context) throw new Error("useDocument must be used within a DocumentProvider");
  return context;
};
