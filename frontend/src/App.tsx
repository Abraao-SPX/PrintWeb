/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Printer,
  Sparkles,
  Menu,
  User,
  LogIn,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Code,
  Eye,
  Copy,
  Plus,
  Share2,
  Users,
  BrainCircuit
} from "lucide-react";

import CookieConsent from "./components/modals/CookieConsent";
import TermsOfService from "./components/modals/TermsOfService";
import PrivacyPolicy from "./components/modals/PrivacyPolicy";

import LandingPage from "./components/landing/LandingPage";
import Sidebar from "./components/sidebar/Sidebar";
import AiGeneratorForm from "./components/editor/AiGeneratorForm";
import ComponentSnippetsTab from "./components/editor/ComponentSnippetsTab";
import UserProfileTab from "./components/editor/UserProfileTab";
import CodeEditorTab from "./components/editor/CodeEditorTab";
import PreviewPanel from "./components/preview/PreviewPanel";
import AuthModal from "./components/modals/AuthModal";
import ChatTutor from "./components/chat/ChatTutor";
import FlashcardsTab from "./components/srs/FlashcardsTab";
import Header from "./components/layout/Header";
import TutorialModal from "./components/modals/TutorialModal";

import { useAppLogic } from "./hooks/useAppLogic";

export default function App() {
  const [tutorialModalOpen, setTutorialModalOpen] = React.useState(false);
  const {
    token,
    isAuthenticated,
    userEmail,
    username,
    userProfile,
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
    aiMode,
    setAiMode,
    aiNotes,
    setAiNotes,
    isGenerating,
    isZenMode,
    setIsZenMode,
    showLanding,
    setShowLanding,
    authModalOpen,
    setAuthModalOpen,
    authMode,
    setAuthMode,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authUsername,
    setAuthUsername,
    authCode,
    setAuthCode,
    authConfirmPassword,
    setAuthConfirmPassword,
    serverOtpHint,
    setServerOtpHint,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    termsModalOpen,
    setTermsModalOpen,
    privacyPolicyOpen,
    setPrivacyPolicyOpen,
    notification,
    verificationInput,
    setVerificationInput,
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
    handleRequestVerification,
    handleVerifyCode,
    handleLogoutLocal,
    handleDeleteAccount,
    handleAuthSubmit,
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
  } = useAppLogic();


  return (
    <div className="h-full w-full bg-slate-100 text-slate-800 flex flex-col font-sans overflow-hidden antialiased select-none">
      <CookieConsent />
      <PrivacyPolicy isOpen={privacyPolicyOpen} onClose={() => setPrivacyPolicyOpen(false)} />
      <TutorialModal isOpen={tutorialModalOpen} onClose={() => setTutorialModalOpen(false)} />
      <AnimatePresence>
        {termsModalOpen && <TermsOfService onClose={() => setTermsModalOpen(false)} />}
      </AnimatePresence>

      {/* Landing Page */}
      <LandingPage
        isOpen={showLanding}
        onStartWriting={() => {
          setShowLanding(false);
          setAuthMode("register");
          setAuthModalOpen(true);
        }}
      />

      {/* Header Bar */}
      <Header
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title={title}
        setTitle={setTitle}
        isReadOnly={isReadOnly}
        isDirty={isDirty}
        isZenMode={isZenMode}
        setIsZenMode={setIsZenMode}
        currentPdfId={currentPdfId}
        togglePublic={togglePublic}
        isPublic={isPublic}
        copyPromptToClipboard={copyPromptToClipboard}
        isAuthenticated={isAuthenticated}
        username={username}
        userEmail={userEmail}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setAuthMode={setAuthMode}
        setAuthModalOpen={setAuthModalOpen}
        setTutorialModalOpen={setTutorialModalOpen}
      />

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

        {/* Left Sidebar */}
        {!isZenMode && (
          <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          startNewDocument={startNewDocument}
          isAuthenticated={isAuthenticated}
          pdfsList={pdfsList}
          currentPdfId={currentPdfId}
          isDirty={isDirty}
          loadPdfDocument={loadPdfDocument}
          requestDeletePdf={requestDeletePdf}
          openLoginModal={() => {
            setAuthMode("login");
            setAuthModalOpen(true);
          }}
          selectedFormat={selectedFormat}
          handleFormatChange={handleFormatChange}
          selectedTheme={selectedTheme}
          setSelectedTheme={setSelectedTheme}
        />
        )}

        {/* Center Section: AI Generator, HTML Code Editor or Guide Tabs */}
        {!isZenMode && (
          <section className={`flex-1 lg:flex flex-col min-w-0 min-h-0 bg-slate-50 border-r border-slate-200 overflow-hidden ${mobileView === "edit" ? "flex" : "hidden"} ${previewExpanded ? "lg:hidden" : ""}`}>
          
          {/* Header Tab Menu */}
          <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
            <div className="flex gap-2">
              {!isReadOnly && (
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
              )}
              {!isReadOnly && (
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
              )}
              {!isReadOnly && (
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
              )}
              <button
                onClick={() => setActiveTab("srs")}
                className={`h-9 px-4 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-2 ${
                  activeTab === "srs"
                    ? "bg-sky-500 text-white border-sky-500 shadow-sm"
                    : "bg-transparent text-slate-500 border-transparent hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <BrainCircuit className={`w-4 h-4 ${activeTab === "srs" ? "text-white" : "text-slate-400"}`} />
                Flashcards
              </button>
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 min-h-0 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <UserProfileTab
                  userProfile={userProfile}
                  username={username}
                  userEmail={userEmail}
                  handleRequestVerification={handleRequestVerification}
                  verificationInput={verificationInput}
                  setVerificationInput={setVerificationInput}
                  handleVerifyCode={handleVerifyCode}
                  isAppDarkMode={isAppDarkMode}
                  setIsAppDarkMode={setIsAppDarkMode}
                  handleDeleteAccount={handleDeleteAccount}
                  handleLogoutLocal={handleLogoutLocal}
                />
              )}

              {activeTab === "ai" && (
                <AiGeneratorForm
                  aiMode={aiMode}
                  setAiMode={setAiMode}
                  aiNotes={aiNotes}
                  setAiNotes={setAiNotes}
                  isGenerating={isGenerating}
                  userVerified={!!userProfile?.emailVerified}
                  generateWithAI={generateWithAI}
                  showToast={showToast}
                  onGoToProfile={() => setActiveTab("profile")}
                />
              )}

              {activeTab === "editor" && !isReadOnly && (
                <CodeEditorTab
                  selectedFormat={selectedFormat}
                  mindmapHtmlContent={mindmapHtmlContent}
                  formatMindMapHTML={formatMindMapHTML}
                  htmlContent={htmlContent}
                  setMindmapHtmlContent={setMindmapHtmlContent}
                  setHtmlContent={setHtmlContent}
                  handleEditorDidMount={handleEditorDidMount}
                  iframeRef={iframeRef}
                  onMagicFormat={async (text) => {
                    const result = await humanizeText?.(text);
                    if (result && result !== "Erro: A chave da API do Gemini não foi configurada.") {
                      // O ideal é repassar para o TipTap, mas no momento o CodeEditorTab pode fazer um replace via document/estado se quisermos.
                      // O TipTap lida com a inserção interna no VisualEditor, então a prop pode retornar Promise
                    }
                  }}
                  onAprofundar={async (text) => {
                    const result = await generatePartial?.(text);
                    if (result && !result.startsWith("Erro")) {
                      // O TipTap precisará receber esse texto.
                    }
                  }}
                />
              )}

              {activeTab === "components" && !isReadOnly && (
                <ComponentSnippetsTab
                  selectedFormat={selectedFormat}
                  insertSnippet={insertSnippet}
                  triggerImageUpload={triggerImageUpload}
                />
              )}

              {activeTab === "srs" && (
                <FlashcardsTab
                  token={token}
                  isAuthenticated={isAuthenticated}
                  showToast={showToast}
                  openLoginModal={() => {
                    setAuthMode("login");
                    setAuthModalOpen(true);
                  }}
                />
              )}
            </AnimatePresence>
          </div>
        </section>
        )}

        {/* Right Section: Real-time Interactive Preview IFrame */}
        <PreviewPanel
          mobileView={mobileView}
          previewExpanded={previewExpanded}
          setPreviewExpanded={setPreviewExpanded}
          selectedFormat={selectedFormat}
          triggerPrint={triggerPrint}
          downloadPdf={downloadPdf}
          downloadImage={downloadImage}
          downloadMarkdown={downloadMarkdown}
          savePdfDocument={savePdfDocument}
          execIframeCommand={execIframeCommand}
          triggerImageUpload={triggerImageUpload}
          iframeRef={iframeRef}
          previewRefreshKey={previewRefreshKey}
          selectedTheme={selectedTheme}
          getBaseIframeHtml={getBaseIframeHtml}
          zoomLevel={zoomLevel}
          setZoomLevel={setZoomLevel}
        />
      </div>

      {/* 
      <ChatTutor 
        askTutor={askTutor} 
        isAuthenticated={isAuthenticated} 
        openLoginModal={() => {
          setAuthMode("login");
          setAuthModalOpen(true);
        }} 
      /> 
      */}

      {/* Mobile Bottom Navigation Bar (Toggle between Edit and Preview tabs) */}
      <div className="lg:hidden h-16 bg-[#FAFAFA] border-t border-slate-200 flex items-center justify-around px-4 shrink-0 z-10">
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
      <AuthModal
        authModalOpen={authModalOpen}
        setAuthModalOpen={setAuthModalOpen}
        isAuthenticated={isAuthenticated}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authUsername={authUsername}
        setAuthUsername={setAuthUsername}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authCode={authCode}
        setAuthCode={setAuthCode}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authConfirmPassword={authConfirmPassword}
        setAuthConfirmPassword={setAuthConfirmPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        showConfirmPassword={showConfirmPassword}
        setShowConfirmPassword={setShowConfirmPassword}
        serverOtpHint={serverOtpHint}
        setServerOtpHint={setServerOtpHint}
        handleAuthSubmit={handleAuthSubmit}
      />

      {/* Delete Confirmation Modal */}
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

      {/* Undo Toast */}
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
