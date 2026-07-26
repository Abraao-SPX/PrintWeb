import React from "react";
import { useDocument } from "../../contexts/DocumentContext";

export const EditorToolbar: React.FC = () => {
  const { selectedFormat, setSelectedFormat, savePdfDocument } = useDocument();

  return (
    <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4">
      <p className="text-slate-400 text-sm">Toolbar do Editor (Scaffold)</p>
    </div>
  );
};
