import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useDocument } from "../../contexts/DocumentContext";

export const AIGeneratorPanel: React.FC = () => {
  const { htmlContent, setHtmlContent } = useDocument();
  const { isAuthenticated } = useAuth();
  const [aiNotes, setAiNotes] = useState("");

  return (
    <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
      <div className="p-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-800">Gerador IA (Scaffold)</h2>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        <p className="text-sm text-slate-500">Mova o código do painel esquerdo para cá.</p>
      </div>
    </aside>
  );
};
