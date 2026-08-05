/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";
import { Sparkles, AlertCircle, Loader2 } from "lucide-react";

export const QUICK_TEMPLATES = [
  {
    label: "📝 Resumo de História",
    text: "Fazer um resumo didático sobre a Revolução Industrial contendo causas, principais invenções (máquina a vapor, tear mecânico) e consequências sociais e econômicas. Adicionar uma tabela comparativa dos blocos sociais.",
  },
  {
    label: "🧪 Ficha de Anatomia",
    text: "Ficha explicativa detalhada sobre o Sistema Cardiovascular. Descrever o trajeto do sangue (pequena e grande circulação), as funções do coração e vasos sanguíneos principais, usando caixas coloridas para termos chaves.",
  },
  {
    label: "📐 Fórmulas de Física",
    text: "Um guia de fórmulas rápidas para a Cinemática e Dinâmica no ENEM. Incluir explicações breves das variáveis, dicas práticas de resolução de exercícios e blocos de atenção para as armadilhas comuns.",
  },
  {
    label: "🗺️ Mapa de Programação",
    text: "Estrutura passo a passo sobre os principais conceitos do JavaScript moderno (Arrow Functions, Promises, Destructuring, ES Modules). Ideal para revisão rápida antes de uma prova prática.",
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
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  onGoToProfile: () => void;
}

export const AiGeneratorForm: React.FC<AiGeneratorFormProps> = ({
  aiMode,
  setAiMode,
  aiNotes,
  setAiNotes,
  isGenerating,
  userVerified,
  generateWithAI,
  showToast,
  onGoToProfile,
}) => {
  return (
    <motion.div
      key="ai-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
    >
      <div className="max-w-2xl mx-auto w-full space-y-6 py-2 sm:py-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-slate-900 text-white border border-slate-200 rounded font-bold text-[10px] uppercase shadow-sm">
              Inteligência Artificial
            </span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tighter">
            Crie Materiais em Segundos
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed font-bold">
            Digite um assunto, conceitos chaves, ou escolha um dos nossos modelos didáticos rápidos abaixo. O assistente formata o material instantaneamente seguindo a identidade visual do tema.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-lg space-y-6 relative overflow-hidden">
          {isGenerating && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-15 flex flex-col items-center justify-center p-6 space-y-4 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-slate-900" />
              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-900">
                  Processando com Inteligência Artificial...
                </p>
                <p className="text-xs text-slate-700 font-bold max-w-xs animate-pulse">
                  Organizando dados estruturais e gerando tabelas didáticas. Por favor, aguarde.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setAiMode("generate")}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer border-2 ${
                aiMode === "generate"
                  ? "bg-yellow-300 border-slate-200 text-slate-900 shadow-sm"
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
            >
              Gerar Tema
            </button>
            <button
              onClick={() => setAiMode("format")}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer border-2 ${
                aiMode === "format"
                  ? "bg-sky-400 border-slate-200 text-slate-900 shadow-sm"
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
            >
              Formatar
            </button>
            <button
              onClick={() => setAiMode("flashcard")}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer border-2 ${
                aiMode === "flashcard"
                  ? "bg-rose-400 border-slate-200 text-slate-900 shadow-sm"
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
            >
              Flashcards
            </button>
            <button
              onClick={() => setAiMode("quiz")}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer border-2 ${
                aiMode === "quiz"
                  ? "bg-emerald-400 border-slate-200 text-slate-900 shadow-sm"
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
            >
              Questões
            </button>
          </div>

          {aiMode === "generate" && (
            <div className="space-y-3">
              <label className="block text-xs font-bold font-medium text-slate-900">
                Modelos Rápidos (Gerador Mágico)
              </label>
              <div className="flex flex-wrap gap-2 pb-1">
                {QUICK_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAiNotes(tpl.text);
                      showToast(
                        `Modelo "${tpl.label.split(" ")[1]}" carregado!`,
                        "info"
                      );
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-none"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-bold font-medium text-slate-900">
              {aiMode === "generate"
                ? "Digite o assunto (ex: Revolução Francesa):"
                : aiMode === "flashcard"
                ? "Cole o texto para gerar os flashcards:"
                : aiMode === "quiz"
                ? "Cole o texto ou assunto para o simulado:"
                : "Cole suas anotações bagunçadas de aula:"}
            </label>
            <div className="relative">
              <textarea
                value={aiNotes}
                onChange={(e) => setAiNotes(e.target.value)}
                rows={8}
                className="w-full bg-[#FAFAFA] border border-slate-200 rounded-xl p-4 text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:shadow-md transition-all resize-none shadow-sm"
                placeholder={
                  aiMode === "generate"
                    ? "O que vamos criar hoje? Ex: Fazer um resumo de Física sobre Leis de Newton com dicas e fórmulas."
                    : aiMode === "flashcard"
                    ? "Cole aqui seu texto para a IA ler e gerar 10 flashcards de perguntas e respostas..."
                    : aiMode === "quiz"
                    ? "Ex: Faça 10 questões difíceis sobre a Segunda Guerra Mundial."
                    : "Cole aqui seu texto cru para a IA ler, destacar palavras-chave, criar subtítulos e organizar perfeitamente no template PDF..."
                }
                id="ai-notes-textarea"
              />
              <div className="absolute bottom-3 right-3 text-xs font-bold bg-slate-900 text-yellow-300 px-2 py-1 rounded-md border border-slate-200 shadow-sm">
                {aiNotes.length} caracteres
              </div>
            </div>
          </div>

          {!userVerified ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 shadow-sm">
              <AlertCircle className="w-6 h-6 text-slate-900 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Verificação Necessária
                </h4>
                <p className="text-xs font-bold text-slate-800 mt-1">
                  Para utilizar a Inteligência Artificial, você precisa verificar o seu e-mail.
                </p>
                <button
                  onClick={onGoToProfile}
                  className="mt-2 text-xs font-bold text-sky-600 hover:text-sky-800 underline cursor-pointer"
                >
                  Ir para o Perfil
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={generateWithAI}
              disabled={isGenerating || !aiNotes.trim()}
              className={`w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all border border-slate-200 ${
                isGenerating
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed shadow-none"
                  : "bg-slate-900 hover:bg-slate-800 text-white shadow-md hover:-translate-y-0.5 hover:shadow-none cursor-pointer pulsing-effect"
              }`}
              id="generate-ai-btn"
            >
              <Sparkles className="w-5 h-5 text-yellow-300" />
              {aiMode === "generate"
                ? "Criar Ficha do Zero"
                : aiMode === "flashcard"
                ? "Gerar 10 Flashcards"
                : aiMode === "quiz"
                ? "Gerar Simulado / Questões"
                : "Diagramar meu Texto"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AiGeneratorForm;
