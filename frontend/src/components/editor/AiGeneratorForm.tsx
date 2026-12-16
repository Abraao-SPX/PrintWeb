/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";
import { Sparkles, AlertCircle, Loader2, PanelLeftClose, Copy } from "lucide-react";
import { FORMAT_THEMES } from "../../themes";

export const QUICK_TEMPLATES = [
  {
    label: "+ Resumo de História",
    text: "Fazer um resumo didático sobre a Revolução Industrial contendo causas, principais invenções (máquina a vapor, tear mecânico) e consequências sociais e econômicas. Adicionar uma tabela comparativa.",
  },
  {
    label: "+ Anatomia Cardíaca",
    text: "Ficha explicativa detalhada sobre o Sistema Cardiovascular. Descrever o trajeto do sangue (pequena e grande circulação), as funções do coração e vasos sanguíneos principais, com tabela comparativa.",
  },
  {
    label: "+ Fórmulas de Física",
    text: "Um guia de fórmulas rápidas para a Cinemática e Dinâmica no ENEM. Incluir explicações breves das variáveis, dicas práticas de resolução e blocos de atenção para armadilhas comuns.",
  },
  {
    label: "+ JavaScript Moderno",
    text: "Guia rápido passo a passo sobre os principais conceitos do JavaScript moderno (Arrow Functions, Promises, Destructuring, ES Modules) para revisão rápida.",
  },
];

interface AiGeneratorFormProps {
  aiMode: "generate" | "format" | "flashcard" | "quiz";
  setAiMode: (mode: "generate" | "format" | "flashcard" | "quiz") => void;
  aiNotes: string;
  setAiNotes: (notes: string) => void;
  isGenerating: boolean;
  userVerified: boolean;
  generateWithAI: () => void;
  copyPromptToClipboard?: () => void;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  onGoToProfile: () => void;
  selectedFormat?: "pdf" | "mindmap";
  selectedTheme?: string;
  setSelectedTheme?: (theme: string) => void;
  onCollapsePanel?: () => void;
}

export const AiGeneratorForm: React.FC<AiGeneratorFormProps> = ({
  aiMode,
  setAiMode,
  aiNotes,
  setAiNotes,
  isGenerating,
  userVerified,
  generateWithAI,
  copyPromptToClipboard,
  showToast,
  onGoToProfile,
  selectedFormat = "pdf",
  selectedTheme = "editorial-warm",
  setSelectedTheme,
  onCollapsePanel,
}) => {
  const themesForFormat = FORMAT_THEMES[selectedFormat] || FORMAT_THEMES.pdf;

  const modes: Array<{ id: "generate" | "format" | "flashcard" | "quiz"; label: string }> = [
    { id: "generate", label: "Gerar" },
    { id: "format", label: "Formatar" },
    { id: "flashcard", label: "Flashcards" },
    { id: "quiz", label: "Questões" },
  ];

  return (
    <motion.div
      key="ai-tab"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.15 }}
      className="h-full flex flex-col p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 relative overflow-hidden">
        {isGenerating && (
          <div className="absolute inset-0 bg-[var(--pw-paper)]/92 backdrop-blur-xs z-15 flex flex-col items-center justify-center p-6 space-y-3 text-center">
            <Loader2 className="w-9 h-9 animate-spin text-[var(--pw-accent)]" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--pw-ink)]">
                Estruturando material com IA...
              </p>
              <p className="text-xs text-[var(--pw-ink-muted)] max-w-xs">
                Formatando blocos visuais, tabelas e hierarquia editorial.
              </p>
            </div>
          </div>
        )}

        {/* Cabeçalho compacto */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--pw-accent)]" />
            <h2 className="text-sm font-bold text-[var(--pw-ink)] tracking-tight">
              Assistente IA
            </h2>
          </div>
          {onCollapsePanel && (
            <button
              type="button"
              onClick={onCollapsePanel}
              className="hidden lg:flex p-1.5 rounded-lg text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
              title="Recolher painel"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Abas Monocromáticas com Indicador Terracota */}
        <div className="grid grid-cols-4 border-b border-[var(--pw-border)]">
          {modes.map((m) => {
            const active = aiMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setAiMode(m.id)}
                className={`py-2 text-[11px] font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--pw-accent)] text-[var(--pw-ink)]"
                    : "border-transparent text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)]"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Campo de Texto */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-[var(--pw-ink-muted)]">
            {aiMode === "generate"
              ? "Tema ou instruções para a ficha"
              : aiMode === "flashcard"
              ? "Texto base para gerar flashcards"
              : aiMode === "quiz"
              ? "Assunto ou texto para o simulado"
              : "Cole suas anotações para diagramar"}
          </label>
          <div className="relative">
            <textarea
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              rows={6}
              className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl p-3 pb-7 text-xs sm:text-[13px] leading-relaxed text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors resize-y min-h-[130px] max-h-[260px]"
              placeholder={
                aiMode === "generate"
                  ? "Ex: Resumir anatomia cardíaca, circulação pulmonar e sistêmica com tabela comparativa."
                  : aiMode === "flashcard"
                  ? "Cole aqui o conteúdo para extrair 10 flashcards de pergunta e resposta..."
                  : aiMode === "quiz"
                  ? "Ex: 10 questões de vestibular sobre Segunda Guerra Mundial com gabarito."
                  : "Cole suas anotações brutas de aula para estruturar em A4..."
              }
              id="ai-notes-textarea"
            />
            <span className="absolute bottom-2 right-2.5 text-[10px] font-medium text-[var(--pw-ink-subtle)] pointer-events-none">
              {aiNotes.length} caracteres
            </span>
          </div>
        </div>

        {/* Chips de Modelos Rápidos */}
        {aiMode === "generate" && (
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map((tpl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAiNotes(tpl.text);
                  showToast(`Modelo "${tpl.label.replace("+ ", "")}" carregado!`, "info");
                }}
                className="px-2.5 py-1 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border)] rounded-full text-[11px] font-medium text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        )}

        {/* Seletor Visual de Tema (Miniaturas) */}
        {setSelectedTheme && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-[var(--pw-ink-muted)]">
                Tema Visual
              </label>
              <span className="text-[10px] font-medium text-[var(--pw-ink-subtle)]">
                {themesForFormat.find((t) => t.value === selectedTheme)?.label || themesForFormat[0]?.label}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2" id="theme-select-dropdown">
              {themesForFormat.map((t: any) => {
                const isSelected = selectedTheme === t.value;
                const accentColor = t.accent || "#C2592B";
                const paperBg = t.bg || "#FFFDF9";
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setSelectedTheme(t.value)}
                    title={t.label}
                    className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                      isSelected
                        ? "border-[var(--pw-accent)] bg-[var(--pw-accent-soft)]/50 ring-1 ring-[var(--pw-accent)]/30"
                        : "border-[var(--pw-border)] bg-[var(--pw-surface)] hover:border-[var(--pw-border-strong)]"
                    }`}
                  >
                    {/* Miniatura visual da folha */}
                    <div
                      className="w-full h-9 rounded-md border border-black/10 p-1.5 flex flex-col justify-between overflow-hidden"
                      style={{ backgroundColor: paperBg }}
                    >
                      <div
                        className="h-1 w-3/4 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      <div className="space-y-0.5">
                        <div className="h-0.5 w-full bg-stone-400/50 rounded-full" />
                        <div className="h-0.5 w-5/6 bg-stone-400/35 rounded-full" />
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold truncate w-full text-center ${
                        isSelected ? "text-[var(--pw-accent-strong)]" : "text-[var(--pw-ink-muted)]"
                      }`}
                    >
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Verificação ou CTA Principal (colado abaixo, zero espaço morto) */}
        {!userVerified ? (
          <div className="p-3.5 bg-[var(--pw-surface)] border border-[var(--pw-border)] rounded-xl flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[var(--pw-accent)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--pw-ink)]">
                Verificação necessária
              </p>
              <p className="text-[11px] text-[var(--pw-ink-muted)] leading-relaxed">
                Confirme seu e-mail no perfil para liberar a geração com IA.
              </p>
              <button
                type="button"
                onClick={onGoToProfile}
                className="text-[11px] font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
              >
                Ir para o Perfil →
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={generateWithAI}
            disabled={isGenerating || !aiNotes.trim()}
            className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
              isGenerating || !aiNotes.trim()
                ? "bg-[var(--pw-surface-hover)] text-[var(--pw-ink-subtle)] cursor-not-allowed"
                : "bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 cursor-pointer shadow-xs"
            }`}
            id="generate-ai-btn"
          >
            <Sparkles className="w-4 h-4 text-[var(--pw-accent)]" />
            {aiMode === "generate"
              ? "Criar com IA"
              : aiMode === "flashcard"
              ? "Gerar 10 Flashcards"
              : aiMode === "quiz"
              ? "Gerar Simulado"
              : "Diagramar Texto"}
          </button>
        )}

        {copyPromptToClipboard && (
          <button
            type="button"
            onClick={copyPromptToClipboard}
            className="w-full py-2 px-3 rounded-xl border border-[var(--pw-border)] bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] text-[11px] font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
            Copiar Prompt para ChatGPT / Gemini
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default AiGeneratorForm;
