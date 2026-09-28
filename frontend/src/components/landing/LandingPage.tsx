/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Printer,
  FileText,
  GitFork,
  BookOpenText,
  User,
  Code,
  ChevronRight
} from "lucide-react";

interface LandingPageProps {
  isOpen: boolean;
  onStartWriting: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isOpen,
  onStartWriting,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#FAFAFA] text-slate-900 overflow-y-auto selection:bg-slate-50"
        >
          {/* DOT GRID BACKGROUND */}
          <div
            className="fixed inset-0 z-0 pointer-events-none opacity-[0.4]"
            style={{
              backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          ></div>

          <div className="relative z-10">
            {/* HERO SECTION */}
            <div className="max-w-6xl mx-auto px-6 pt-32 pb-24 text-center flex flex-col items-center min-h-[90vh] justify-center">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-bold shadow-md mb-10 transform -rotate-2"
              >
                <FileText className="w-4 h-4" /> Inteligência Acadêmica
              </motion.div>

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-6xl md:text-8xl font-bold tracking-tighter leading-[1.05] mb-8"
              >
                Do rascunho ao <br className="hidden md:block" />
                <span className="relative inline-block mt-2">
                  <span className="relative z-10 px-2">PDF perfeito.</span>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.8, delay: 0.5, ease: "circOut" }}
                    className="absolute bottom-2 left-0 w-full h-8 bg-yellow-300 -z-10 origin-left -rotate-1"
                  ></motion.span>
                </span>
              </motion.h1>

              <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xl md:text-2xl text-slate-600 font-medium max-w-2xl mx-auto mb-12 leading-relaxed"
              >
                O PrintWeb estrutura as suas anotações caóticas. <br className="hidden md:block" />
                Gere resumos, mapas mentais e fichas de estudo em segundos.
              </motion.p>

              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-6"
              >
                <button
                  onClick={onStartWriting}
                  className="px-10 py-5 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-[6px_6px_0px_#cbd5e1] hover:shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all flex items-center gap-3 w-full sm:w-auto justify-center cursor-pointer"
                >
                  Começar a escrever <ChevronRight className="w-5 h-5" />
                </button>
                <a
                  href="#demo"
                  className="px-10 py-5 bg-white border-2 border-slate-200 text-slate-800 rounded-xl font-bold text-lg shadow-[6px_6px_0px_rgba(0,0,0,0.05)] hover:shadow-[2px_2px_0px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 transition-all flex items-center gap-3 w-full sm:w-auto justify-center"
                >
                  Ver como funciona
                </a>
              </motion.div>
            </div>

            {/* A MESA DE ESTUDOS (DEMO) */}
            <div id="demo" className="max-w-6xl mx-auto px-6 py-24">
              <div className="flex flex-col items-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-center">
                  Como mágica (ou quase isso).
                </h2>
                <p className="text-xl text-slate-500 font-medium text-center">
                  Nossa IA lê sua bagunça e devolve diagramação editorial.
                </p>
              </div>

              <div className="flex flex-col lg:flex-row gap-8 items-stretch justify-center relative">
                <div className="hidden lg:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-white p-4 rounded-full border border-slate-200 shadow-md">
                  <ChevronRight className="w-8 h-8 text-slate-900" />
                </div>

                {/* ANTES: Rascunho */}
                <motion.div
                  initial={{ rotate: -3, x: -20, opacity: 0 }}
                  whileInView={{ rotate: -2, x: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  className="w-full lg:w-1/2 bg-[#FEF9C3] p-8 rounded-lg shadow-md border border-[#FDE047] relative"
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-8 bg-white/40 backdrop-blur-sm shadow-sm rotate-2"></div>

                  <div className="font-mono text-slate-500 mb-6 text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4" /> rascunho_rapido.txt
                  </div>
                  <div className="font-mono text-slate-700 text-lg space-y-3 leading-relaxed">
                    <p className="line-through decoration-red-400 decoration-2">
                      revolucao industrial seculo 18
                    </p>
                    <p>- maquina a vapor james watt</p>
                    <p>- pessoas indo pra cidade exodo rural</p>
                    <p className="bg-slate-50 inline-block">
                      - condicoes mt ruins 16h/dia
                    </p>
                  </div>
                </motion.div>

                {/* DEPOIS: A4 PDF */}
                <motion.div
                  initial={{ rotate: 3, x: 20, opacity: 0 }}
                  whileInView={{ rotate: 1, x: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  className="w-full lg:w-1/2 bg-white p-8 rounded-sm shadow-2xl border border-slate-200 relative aspect-[1/1.2] flex flex-col"
                >
                  <div className="border-b border-slate-200 pb-4 mb-6">
                    <div className="text-3xl font-bold font-serif text-slate-900">
                      A Revolução Industrial
                    </div>
                    <p className="text-sm font-bold text-slate-400 font-medium mt-2">
                      Síntese Histórica
                    </p>
                  </div>

                  <div className="flex-1 space-y-6">
                    <div className="flex gap-4">
                      <div className="w-1 bg-slate-900 rounded"></div>
                      <p className="text-slate-800 font-medium">
                        Período de transição tecnológica no século XVIII, caracterizado pela mudança de processos artesanais para manufatura mecanizada.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded">
                        <div className="font-bold text-slate-900 mb-1 text-sm">
                          Inovação
                        </div>
                        <p className="text-sm text-slate-600">
                          Aperfeiçoamento da Máquina a Vapor por James Watt.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded">
                        <div className="font-bold text-slate-900 mb-1 text-sm">
                          Demografia
                        </div>
                        <p className="text-sm text-slate-600">
                          Êxodo rural em massa em direção aos centros urbanos.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 flex gap-1">
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* OS FORMATOS */}
            <div className="py-24 border-y-2 border-slate-200 bg-white relative overflow-hidden">
              <div
                className="absolute inset-0 z-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage: "radial-gradient(#475569 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              ></div>
              <div className="max-w-6xl mx-auto px-6 relative z-10">
                <div className="flex flex-col items-center mb-20 text-center">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                    Escolha a sua arquitetura.
                  </h2>
                  <p className="text-xl text-slate-500 font-medium max-w-2xl">
                    O mesmo rascunho pode ser transformado em diferentes estruturas visuais com um clique.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  {/* PDF View */}
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-sky-500 border border-slate-200 rounded-full flex items-center justify-center shadow-sm">
                        <FileText className="text-white w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">Ficha Estendida (PDF)</h3>
                        <p className="text-slate-500 font-medium">
                          Para leitura linear e aprofundada.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white text-slate-900 p-6 rounded shadow-xl aspect-[1/1.2] flex flex-col transform hover:scale-[1.02] transition-transform origin-top-left cursor-default border-2 border-slate-200">
                      <div className="border-b border-slate-200 pb-3 mb-4">
                        <div className="text-2xl font-bold font-serif">
                          Neurociência Básica
                        </div>
                        <p className="text-xs font-bold text-slate-400 font-medium mt-1">
                          Resumo Executivo
                        </p>
                      </div>
                      <div className="flex gap-3 mb-4">
                        <div className="w-1 bg-sky-500 rounded"></div>
                        <p className="text-slate-700 font-medium text-sm">
                          O sistema nervoso é responsável por coordenar as ações voluntárias e involuntárias do corpo.
                        </p>
                      </div>
                      <ul className="space-y-3 pl-4 list-disc text-sm text-slate-600 marker:text-sky-500">
                        <li>
                          <strong className="text-slate-900">Neurônios:</strong> Células primárias transmissoras de impulsos.
                        </li>
                        <li>
                          <strong className="text-slate-900">Sinapses:</strong> Conexões de transferência de informação.
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Mindmap View */}
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-fuchsia-500 border border-slate-200 rounded-full flex items-center justify-center shadow-sm">
                        <GitFork className="text-white w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">Mapa Mental</h3>
                        <p className="text-slate-500 font-medium">
                          Para memorização espacial e visual.
                        </p>
                      </div>
                    </div>

                    <div className="bg-[#f8fafc] text-slate-900 p-6 rounded shadow-xl aspect-[1/1.2] flex flex-col transform hover:scale-[1.02] transition-transform origin-top-left cursor-default overflow-hidden border-2 border-slate-200 relative">
                      <div className="flex-1 flex items-center justify-center relative w-full h-full">
                        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                          <path d="M 50% 50% L 25% 30%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                          <path d="M 50% 50% L 75% 30%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                          <path d="M 50% 50% L 50% 80%" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                        </svg>

                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border border-slate-200 px-4 py-3 rounded-xl shadow-md z-10 whitespace-nowrap">
                          <span className="font-bold text-lg">💡 Neurociência</span>
                        </div>

                        <div className="absolute top-[20%] left-[10%] bg-pink-100 border-2 border-pink-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#ec4899] z-10 w-32">
                          <span className="font-bold text-xs text-pink-900">Neurônios</span>
                          <div className="w-full h-1 bg-pink-200 mt-1"></div>
                        </div>

                        <div className="absolute top-[20%] right-[10%] bg-emerald-100 border-2 border-emerald-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#10b981] z-10 w-32">
                          <span className="font-bold text-xs text-emerald-900">Sinapses</span>
                          <div className="w-full h-1 bg-emerald-200 mt-1"></div>
                        </div>

                        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 bg-sky-100 border-2 border-sky-500 px-3 py-2 rounded-lg shadow-[3px_3px_0px_#0ea5e9] z-10 w-32 text-center">
                          <span className="font-bold text-xs text-sky-900">Córtex</span>
                          <div className="w-full h-1 bg-sky-200 mt-1"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FLASHCARDS DE FUNCIONALIDADES */}
            <div className="py-24">
              <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                  <h2 className="text-4xl font-bold mb-4">Feito para mentes brilhantes.</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#f8fafc] hover:shadow-[4px_4px_0px_#f8fafc] hover:-translate-y-0.5 transition-all">
                    <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center mb-6">
                      <User className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3">Para Estudantes</h3>
                    <p className="text-slate-600 font-medium">
                      Fichas de revisão e mapas mentais gerados a partir da anotação de aula. Estude menos, absorva mais.
                    </p>
                  </div>
                  <div className="bg-slate-900 text-white border border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#cbd5e1] hover:shadow-[4px_4px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all">
                    <div className="w-12 h-12 bg-slate-800 text-yellow-400 rounded-xl flex items-center justify-center mb-6">
                      <Code className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3">Para Desenvolvedores</h3>
                    <p className="text-slate-300 font-medium">
                      Gere documentações, cheatsheets e estruturas neo-brutalistas com blocos de código formatados nativamente.
                    </p>
                  </div>
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-[8px_8px_0px_#f8fafc] hover:shadow-[4px_4px_0px_#f8fafc] hover:-translate-y-0.5 transition-all">
                    <div className="w-12 h-12 bg-fuchsia-100 text-fuchsia-600 rounded-xl flex items-center justify-center mb-6">
                      <BookOpenText className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3">Para Professores</h3>
                    <p className="text-slate-600 font-medium">
                      Produza listas de exercícios e apostilas com layout executivo prontas para a sala de aula.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <footer className="mt-20 border-t border-slate-200 bg-white relative z-20">
              <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="bg-slate-900 p-2.5 rounded-lg text-white">
                    <Printer className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-2xl text-slate-900 tracking-tight">PrintWeb</span>
                </div>
                <div className="text-slate-500 font-medium">
                  Anotações transformadas com maestria.
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-end gap-6 font-bold text-sm">
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-terms'))}
                    className="text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Termos de Uso
                  </button>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-privacy-policy'))}
                    className="text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Política de Privacidade
                  </button>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-cookie-preferences'))}
                    className="text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Preferências de Cookies
                  </button>
                  <a
                    href="https://github.com/abraao-spx"
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    GITHUB
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LandingPage;
