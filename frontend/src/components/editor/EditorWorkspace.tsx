import React from "react";
import { useDocument } from "../../contexts/DocumentContext";

export const EditorWorkspace: React.FC = () => {
  const { htmlContent, setHtmlContent, selectedFormat } = useDocument();

  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">
      <p>Componente do Workspace do Editor (Refatoração em andamento)</p>
    </div>
  );
};
