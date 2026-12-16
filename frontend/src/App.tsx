/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  FileCode2,
  Eye,
  FolderOpen,
  PanelLeftOpen,
  PanelLeftClose,
  LayoutGrid,
  Code2
} from "lucide-react";

import LandingPage from "./components/landing/LandingPage";
import Sidebar from "./components/sidebar/Sidebar";
import AiGeneratorForm from "./components/editor/AiGeneratorForm";
import ComponentSnippetsTab from "./components/editor/ComponentSnippetsTab";
import UserProfileTab from "./components/editor/UserProfileTab";
import CodeEditorTab from "./components/editor/CodeEditorTab";
import PreviewPanel from "./components/preview/PreviewPanel";
import AuthModal from "./components/modals/AuthModal";
import FlashcardsTab from "./components/srs/FlashcardsTab";
import Header from "./components/layout/Header";
import TutorialModal from "./components/modals/TutorialModal";
import DeleteConfirmModal from "./components/modals/DeleteConfirmModal";

import { useAppLogic } from "./hooks/useAppLogic";

export default function App() {
  const [tutorialModalOpen, setTutorialModalOpen] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);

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
    isAutoSaving,
    lastDeletedPdf,
    setLastDeletedPdf,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    pdfIdToDelete,
    setPdfIdToDelete,
    selectedFormat,
    selectedTheme,
    setSelectedTheme,
    isAppDarkMode,
    setIsAppDarkMode,
    isPaperNightMode,
    setIsPaperNightMode,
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
    isReadOnly,
    togglePublic,
    handleFormatChange,
    handleRequestVerification,
    handleVerifyCode,
    handleLogoutLocal,
    handleDeleteAccount,
    handleExportMyData,
    handleUpdateUsername,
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
    generatePartial,
    humanizeText,
    pageCount,
    insertPageBreak,
  } = useAppLogic();

  const isFullWidthStageTab = activeTab === "srs" || activeTab === "profile";
  const isEditorOrBlocks = activeTab === "editor" || activeTab === "components";

  return (
    <div className="h-full w-full bg-[var(--pw-canvas)] text-[var(--pw-ink)] flex font-sans overflow-hidden antialiased">
      <TutorialModal isOpen={tutorialModalOpen} onClose={() => setTutorialModalOpen(false)} />

      {/* Landing Page */}
      <LandingPage
        isOpen={showLanding}
        onStartWriting={() => {
          setShowLanding(false);
          setAuthMode("register");
          setAuthModalOpen(true);
        }}
      />

      {/* Mobile Backdrop Overlay for Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-stone-950/35 backdrop-blur-xs z-25"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Left Editorial Sidebar */}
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
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isReadOnly={isReadOnly}
          username={username}
          isAppDarkMode={isAppDarkMode}
          setIsAppDarkMode={setIsAppDarkMode}
          setTutorialModalOpen={setTutorialModalOpen}
          onSelectWorkspaceTab={() => {
            setPanelCollapsed(false);
            setMobileView("edit");
          }}
        />
      )}

      {/* Right Shell: Topbar Única + Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title={title}
          setTitle={setTitle}
          isReadOnly={isReadOnly}
          isDirty={isDirty}
          isAutoSaving={isAutoSaving}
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
          selectedFormat={selectedFormat}
          handleFormatChange={handleFormatChange}
          downloadPdf={downloadPdf}
          triggerPrint={triggerPrint}
          downloadImage={downloadImage}
          downloadMarkdown={downloadMarkdown}
          savePdfDocument={savePdfDocument}
        />

        {/* Workspace Frame */}
        <div className="flex flex-1 min-h-0 relative overflow-hidden">
          {isFullWidthStageTab && !isZenMode ? (
            <div className="flex-1 min-w-0 min-h-0 overflow-hidden bg-[var(--pw-canvas)]">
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
                    handleExportMyData={handleExportMyData}
                    handleUpdateUsername={handleUpdateUsername}
                    handleLogoutLocal={handleLogoutLocal}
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
          ) : (
            <>
              {/* Painel Contextual Esquerdo (Assistente IA ou Editor & Blocos) */}
              {!isZenMode && !isReadOnly && !previewExpanded && (
                panelCollapsed ? (
                  <div className="hidden lg:flex flex-col items-center py-3 px-1.5 border-r border-[var(--pw-border)] bg-[var(--pw-surface)] shrink-0">
                    <button
                      type="button"
                      onClick={() => setPanelCollapsed(false)}
                      className="p-2 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:border-[var(--pw-border-strong)] transition-colors cursor-pointer"
                      title="Expandir painel de criação"
                    >
                      <PanelLeftOpen className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <section
                    className={`min-h-0 bg-[var(--pw-canvas)] border-r border-[var(--pw-border)] overflow-hidden flex-col ${
                      mobileView === "edit" ? "flex flex-1 lg:flex-none" : "hidden lg:flex"
                    } ${
                      activeTab === "editor"
                        ? "lg:w-[460px] xl:w-[520px] shrink-0"
                        : "lg:w-[390px] xl:w-[430px] 2xl:w-[460px] shrink-0"
                    }`}
                  >
                    {activeTab === "ai" && (
                      <AiGeneratorForm
                        aiMode={aiMode}
                        setAiMode={setAiMode}
                        aiNotes={aiNotes}
                        setAiNotes={setAiNotes}
                        isGenerating={isGenerating}
                        userVerified={!!userProfile?.emailVerified || userProfile?.role === "admin"}
                        generateWithAI={generateWithAI}
                        copyPromptToClipboard={copyPromptToClipboard}
                        showToast={showToast}
                        onGoToProfile={() => setActiveTab("profile")}
                        selectedFormat={selectedFormat}
                        selectedTheme={selectedTheme}
                        setSelectedTheme={setSelectedTheme}
                        onCollapsePanel={() => setPanelCollapsed(true)}
                      />
                    )}

                    {isEditorOrBlocks && (
                      <div className="h-full flex flex-col p-3 sm:p-4 overflow-hidden">
                        <div className="h-full flex flex-col bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl shadow-xs overflow-hidden">
                          {/* Header do Card Editor & Blocos */}
                          <div className="px-4 py-3 border-b border-[var(--pw-border)] flex items-center justify-between gap-2 shrink-0">
                            <div className="flex items-center p-0.5 bg-[var(--pw-canvas)] border border-[var(--pw-border)] rounded-lg">
                              <button
                                type="button"
                                id="components-tab-btn"
                                onClick={() => setActiveTab("components")}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                  activeTab === "components"
                                    ? "bg-[var(--pw-paper)] text-[var(--pw-ink)] shadow-2xs"
                                    : "text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)]"
                                }`}
                              >
                                <LayoutGrid className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                                Blocos Visuais
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTab("editor")}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                  activeTab === "editor"
                                    ? "bg-[var(--pw-paper)] text-[var(--pw-ink)] shadow-2xs"
                                    : "text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)]"
                                }`}
                              >
                                <Code2 className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                                Código HTML
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => setPanelCollapsed(true)}
                              className="hidden lg:flex p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
                              title="Recolher painel"
                            >
                              <PanelLeftClose className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex-1 min-h-0 overflow-hidden">
                            {activeTab === "components" ? (
                              <ComponentSnippetsTab
                                selectedFormat={selectedFormat}
                                insertSnippet={insertSnippet}
                                triggerImageUpload={triggerImageUpload}
                                execIframeCommand={execIframeCommand}
                              />
                            ) : (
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
                                    return result;
                                  }
                                }}
                                onAprofundar={async (text) => {
                                  const result = await generatePartial?.(text);
                                  if (result && !result.startsWith("Erro")) {
                                    return result;
                                  }
                                }}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                )
              )}

              {/* Palco Direito: Preview A4 / Mapa Mental */}
              <PreviewPanel
                isReadOnly={isReadOnly}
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
                pageCount={pageCount}
                insertPageBreak={insertPageBreak}
                isAppDarkMode={isAppDarkMode}
                isPaperNightMode={isPaperNightMode}
                setIsPaperNightMode={setIsPaperNightMode}
                isZenMode={isZenMode}
                setIsZenMode={setIsZenMode}
              />
            </>
          )}
        </div>

        {/* Mobile Bottom Navigation Bar (4 itens limpos: IA, Editor, Ficha, Docs) */}
        {!isZenMode && (
          <div className="lg:hidden h-14 bg-[var(--pw-surface)] border-t border-[var(--pw-border)] grid grid-cols-4 px-2 shrink-0 z-10">
            <button
              type="button"
              onClick={() => {
                setActiveTab("ai");
                setMobileView("edit");
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                mobileView === "edit" && activeTab === "ai"
                  ? "text-[var(--pw-accent)]"
                  : "text-[var(--pw-ink-muted)]"
              }`}
              id="mobile-nav-edit-btn"
            >
              <Sparkles className="w-4 h-4" />
              <span>IA</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("components");
                setMobileView("edit");
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                mobileView === "edit" && isEditorOrBlocks
                  ? "text-[var(--pw-accent)]"
                  : "text-[var(--pw-ink-muted)]"
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              <span>Editor</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isFullWidthStageTab) setActiveTab("ai");
                setMobileView("preview");
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                mobileView === "preview" && !isFullWidthStageTab
                  ? "text-[var(--pw-accent)]"
                  : "text-[var(--pw-ink-muted)]"
              }`}
              id="mobile-nav-preview-btn"
            >
              <Eye className="w-4 h-4" />
              <span>Ficha</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                sidebarOpen ? "text-[var(--pw-accent)]" : "text-[var(--pw-ink-muted)]"
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>Docs</span>
            </button>
          </div>
        )}
      </div>

      {/* Floating System Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className="fixed top-5 right-5 z-[999] px-4 py-3 rounded-xl bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] shadow-lg flex items-center gap-3 max-w-sm"
            id="notification-toast"
          >
            {notification.type === "success" && (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            {notification.type === "error" && (
              <XCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            {notification.type === "info" && (
              <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--pw-accent)]" />
            )}
            <p className="text-xs font-semibold text-[var(--pw-ink)]">{notification.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authentication Modal */}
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
      <DeleteConfirmModal
        isOpen={deleteConfirmOpen}
        title="Excluir Ficha de Estudos?"
        documentTitle={
          pdfsList?.find((p: any) => p.id === pdfIdToDelete)?.title ||
          (pdfIdToDelete === currentPdfId ? title : "")
        }
        onConfirm={confirmDeletePdf}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setPdfIdToDelete(null);
        }}
      />

      {/* Undo Toast */}
      <AnimatePresence>
        {lastDeletedPdf && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="fixed bottom-16 lg:bottom-6 right-5 z-45 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] rounded-xl py-3 px-4 shadow-xl flex items-center gap-4 border border-[var(--pw-border)] max-w-sm"
            id="undo-history-toast"
          >
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                Ficha Excluída
              </p>
              <p className="text-[11px] opacity-80 truncate max-w-[190px]">
                "{lastDeletedPdf.title}"
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={restoreDeletedDocument}
                className="px-2.5 py-1 bg-[var(--pw-accent)] hover:opacity-90 text-[11px] font-semibold text-[#FFFDF9] rounded-md transition-opacity cursor-pointer"
                id="undo-deleted-pdf-btn"
              >
                Desfazer
              </button>
              <button
                type="button"
                onClick={() => setLastDeletedPdf(null)}
                className="p-1 opacity-70 hover:opacity-100 rounded transition-opacity cursor-pointer"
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
