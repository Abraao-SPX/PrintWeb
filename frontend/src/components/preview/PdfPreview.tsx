import React from "react";
import { useDocument } from "../../contexts/DocumentContext";
import { useTheme } from "../../contexts/ThemeContext";
import { THEME_CONFIGS } from "../../themes";

export const PdfPreview: React.FC = () => {
  const { htmlContent, selectedFormat } = useDocument();
  const { selectedTheme } = useTheme();

  return (
    <div className="flex-1 bg-slate-200 overflow-auto p-8">
      <p className="text-slate-400 text-sm text-center">Pdf Preview (Scaffold)</p>
    </div>
  );
};
