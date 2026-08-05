/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";
import Editor from "@monaco-editor/react";

interface CodeEditorTabProps {
  selectedFormat: "pdf" | "mindmap";
  mindmapHtmlContent: string;
  formatMindMapHTML: (html: string) => string;
  htmlContent: string;
  setMindmapHtmlContent: (val: string) => void;
  setHtmlContent: (val: string) => void;
  handleEditorDidMount: (editor: any) => void;
  iframeRef?: React.RefObject<HTMLIFrameElement>;
}

export const CodeEditorTab: React.FC<CodeEditorTabProps> = ({
  selectedFormat,
  mindmapHtmlContent,
  formatMindMapHTML,
  htmlContent,
  setMindmapHtmlContent,
  setHtmlContent,
  handleEditorDidMount,
  iframeRef,
}) => {
  const onMountWrapped = (editor: any) => {
    handleEditorDidMount(editor);
    
    editor.onDidScrollChange((e: any) => {
      if (iframeRef && iframeRef.current && iframeRef.current.contentWindow) {
        const scrollHeight = editor.getScrollHeight();
        const clientHeight = editor.getLayoutInfo().height;
        const scrollTop = e.scrollTop;
        
        if (scrollHeight > clientHeight) {
          const scrollRatio = scrollTop / (scrollHeight - clientHeight);
          
          const iframeWindow = iframeRef.current.contentWindow;
          const iframeDoc = iframeWindow.document;
          const iframeScrollHeight = iframeDoc.documentElement.scrollHeight || iframeDoc.body.scrollHeight;
          const iframeClientHeight = iframeWindow.innerHeight;
          
          if (iframeScrollHeight > iframeClientHeight) {
            const targetScrollTop = scrollRatio * (iframeScrollHeight - iframeClientHeight);
            iframeWindow.scrollTo(0, targetScrollTop);
          }
        }
      }
    });
  };

  return (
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
            value={
              selectedFormat === "mindmap"
                ? mindmapHtmlContent || formatMindMapHTML(htmlContent)
                : htmlContent
            }
            onChange={(val) => {
              if (selectedFormat === "mindmap") {
                setMindmapHtmlContent(val || "");
              } else {
                setHtmlContent(val || "");
                setMindmapHtmlContent("");
              }
            }}
            onMount={onMountWrapped}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: "on",
              formatOnPaste: true,
              padding: { top: 16 },
            }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default CodeEditorTab;
