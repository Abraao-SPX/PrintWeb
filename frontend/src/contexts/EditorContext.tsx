import { createContext, useContext, useState, ReactNode, useTransition, Dispatch, SetStateAction } from 'react';

type Tab = "ai" | "editor" | "components" | "profile" | "guide";
type AiMode = "generate" | "format" | "flashcard" | "quiz";
type MobileView = "edit" | "preview";

interface EditorContextData {
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean) => void;
  mobileView: MobileView;
  setMobileView: (val: MobileView) => void;
  activeTab: Tab;
  setActiveTab: (val: Tab) => void;
  
  aiMode: AiMode;
  setAiMode: (val: AiMode) => void;
  aiNotes: string;
  setAiNotes: (val: string) => void;
  
  isGenerating: boolean;
  startGeneratingTransition: (callback: () => void) => void;
  
  previewRefreshKey: number;
  setPreviewRefreshKey: Dispatch<SetStateAction<number>>;
  
  externalAIGuideOpen: boolean;
  setExternalAIGuideOpen: (val: boolean) => void;
  helpModalOpen: boolean;
  setHelpModalOpen: (val: boolean) => void;
  
  notification: { type: "success" | "error" | "info"; message: string } | null;
  setNotification: (val: { type: "success" | "error" | "info"; message: string } | null) => void;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  
  serverOtpHint: string | null;
  setServerOtpHint: (val: string | null) => void;
  
  verificationInput: string;
  setVerificationInput: (val: string) => void;
}

const EditorContext = createContext<EditorContextData | undefined>(undefined);

export const EditorProvider = ({ children }: { children: ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [activeTab, setActiveTab] = useState<Tab>("editor");
  const [aiMode, setAiMode] = useState<AiMode>("generate");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGenerating, startGeneratingTransition] = useTransition();
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(0);
  const [externalAIGuideOpen, setExternalAIGuideOpen] = useState<boolean>(false);
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  const [serverOtpHint, setServerOtpHint] = useState<string | null>(null);
  const [verificationInput, setVerificationInput] = useState<string>("");

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ type, message });
  };

  return (
    <EditorContext.Provider value={{
      sidebarOpen, setSidebarOpen,
      mobileView, setMobileView,
      activeTab, setActiveTab,
      aiMode, setAiMode,
      aiNotes, setAiNotes,
      isGenerating, startGeneratingTransition,
      previewRefreshKey, setPreviewRefreshKey,
      externalAIGuideOpen, setExternalAIGuideOpen,
      helpModalOpen, setHelpModalOpen,
      notification, setNotification,
      showToast,
      serverOtpHint, setServerOtpHint,
      verificationInput, setVerificationInput
    }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) throw new Error("useEditor must be used within EditorProvider");
  return context;
};
