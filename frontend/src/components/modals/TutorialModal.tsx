import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, BookOpen, Sparkles, Wand2, Blocks, Download } from "lucide-react";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Guia Definitivo: Como Usar</h2>
                  <p className="text-xs text-slate-500 font-medium">Tudo o que você precisa saber sobre o PrintWeb</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-8 bg-slate-50/50 text-slate-700">
              
              <section className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600 shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">1. O Início: O "Prompt Mestre" (Gerador com IA)</h3>
                  <p className="text-sm leading-relaxed mb-3">Quando você quiser criar uma ficha do zero ou um resumo completo:</p>
                  <ol className="list-decimal list-inside text-sm space-y-2 text-slate-600 font-medium bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <li>No painel esquerdo, clique em <strong>Gerador com IA</strong> (ícone de brilho).</li>
                    <li>Escolha o modo <strong>Prompt Mestre</strong>.</li>
                    <li><strong>Assunto:</strong> Digite sobre o que você quer estudar.</li>
                    <li><strong>Anotações:</strong> Cole o material bruto (aulas, textos) e peça formatos desejados.</li>
                    <li>Clique em <strong>Gerar Resumo Mágico</strong>. A IA vai compilar tudo no Editor Visual.</li>
                  </ol>
                </div>
              </section>

              <div className="w-full h-px bg-slate-200"></div>

              <section className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center text-sky-600 shrink-0">
                  <Wand2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">2. As Mágicas Flutuantes (Bubble Menu)</h3>
                  <p className="text-sm leading-relaxed mb-3">Você não precisa gerar a ficha inteira de novo se não gostar de uma frase. O editor visual agora tem IA embutida!</p>
                  <ul className="list-disc list-inside text-sm space-y-3 text-slate-600 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <li>Selecione qualquer frase ou parágrafo com o mouse dentro do <strong>Editor Visual</strong>.</li>
                    <li>Um menuzinho flutuante lindo aparecerá logo acima da seleção.</li>
                    <li><strong>Formatar Mágica:</strong> Clica nele para a IA reescrever aquele trecho específico de forma mais fluida e humana.</li>
                    <li><strong>Aprofundar Tema:</strong> Selecionou uma palavra ou conceito raso? Clica nesse botão e a IA substitui por uma explicação muito mais detalhada!</li>
                  </ul>
                </div>
              </section>

              <div className="w-full h-px bg-slate-200"></div>

              <section className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                  <Blocks className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">3. Inserindo Blocos e Design (Snippets)</h3>
                  <p className="text-sm leading-relaxed mb-3">Quer deixar o documento mais bonito manualmente sem usar a IA?</p>
                  <ul className="list-disc list-inside text-sm space-y-2 text-slate-600 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <li>Clique na aba <strong>Blocos & Design</strong> (ícone de mais <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-500">+</code>).</li>
                    <li>Lá você encontra Caixas de Dica (Azul), Alertas (Amarelo), Avisos (Vermelho) e Tabelas.</li>
                    <li>Ao clicar em <strong>Inserir</strong> de um bloco, ele será colado automaticamente no final do seu documento.</li>
                  </ul>
                </div>
              </section>

              <div className="w-full h-px bg-slate-200"></div>

              <section className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <Download className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">4. Visualização, Salvamento e Download</h3>
                  <p className="text-sm leading-relaxed mb-3">No painel da direita, você tem o Preview em tempo real da sua folha A4 perfeita.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm">
                      <strong className="text-slate-800 block mb-1">Scroll e Tela Cheia</strong>
                      Rola para baixo normalmente se a ficha for grande. Clique em "Expandir" para ver tela cheia.
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm">
                      <strong className="text-slate-800 block mb-1">Botão PDF (Download)</strong>
                      Clique no botão preto superior direito para gerar o PDF em altíssima qualidade.
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm sm:col-span-2">
                      <strong className="text-slate-800 block mb-1">Salvar na Nuvem (Disquete)</strong>
                      Não esqueça de clicar em <strong>Salvar</strong>! Suas fichas ficam na aba escura da lateral para você estudar ou alterar depois.
                    </div>
                  </div>
                </div>
              </section>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
              >
                Entendi, vamos lá!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TutorialModal;
