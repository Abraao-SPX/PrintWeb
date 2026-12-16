/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import {
  Printer,
  Sparkles,
  BookOpenText,
  Layers,
  ArrowRight,
  CheckCircle2,
  User,
  Code,
  GraduationCap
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
          className="fixed inset-0 z-[100] bg-[var(--pw-surface)] text-[var(--pw-ink)] overflow-y-auto"
        >
          {/* Navbar Minimalista */}
          <header className="sticky top-0 z-20 bg-[var(--pw-surface)]/95 backdrop-blur-sm border-b border-[var(--pw-border)]">
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] flex items-center justify-center shadow-2xs">
                  <Printer className="w-4 h-4 text-[var(--pw-accent)]" />
                </div>
                <span className="font-[family-name:var(--font-editorial)] font-bold text-xl tracking-tight">
                  PrintWeb
                </span>
              </div>

              <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-[var(--pw-ink-muted)]">
                <a href="#como-funciona" className="hover:text-[var(--pw-ink)] transition-colors">
                  Recursos
                </a>
                <a href="#perfis" className="hover:text-[var(--pw-ink)] transition-colors">
                  Para quem é
                </a>
                <Link to="/planos" className="hover:text-[var(--pw-ink)] transition-colors">
                  Planos
                </Link>
              </nav>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onStartWriting}
                  className="px-3.5 py-2 text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={onStartWriting}
                  className="px-4 py-2 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 rounded-xl text-xs font-semibold transition-opacity cursor-pointer shadow-xs"
                >
                  Começar Grátis
                </button>
              </div>
            </div>
          </header>

          {/* Hero Assimétrico */}
          <main>
            <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--pw-accent-soft)] border border-[var(--pw-accent)]/20 text-[var(--pw-accent-strong)] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  IA para Estudos • PDF A4, Mapa Mental &amp; Flashcards
                </div>

                <h1 className="font-[family-name:var(--font-editorial)] text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[var(--pw-ink)]">
                  Transforme anotações em fichas de estudo prontas para imprimir.
                </h1>

                <p className="text-base sm:text-lg text-[var(--pw-ink-muted)] leading-relaxed max-w-xl">
                  Crie resumos didáticos, mapas mentais e flashcards com repetição espaçada em segundos, com diagramação editorial limpa em papel A4.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onStartWriting}
                    className="px-6 py-3.5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-sm"
                  >
                    Criar minha primeira ficha
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#como-funciona"
                    className="px-6 py-3.5 bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] rounded-xl font-semibold text-sm flex items-center justify-center transition-colors"
                  >
                    Ver como funciona
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[var(--pw-ink-subtle)]">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                    Exportação PDF A4 real
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                    Revisão ativa com SRS
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                    Modo Leitura Noturna
                  </span>
                </div>
              </div>

              {/* Prévia Viva da Ficha A4 + Mini-Flashcard */}
              <div className="lg:col-span-6 relative">
                <div className="relative mx-auto max-w-md bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] rounded-2xl p-6 sm:p-7 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--pw-accent)]">
                      Biologia • Fisiologia
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] text-[10px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      PDF A4 Pronto
                    </span>
                  </div>

                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl font-bold text-[var(--pw-ink)] pb-2 border-b-2 border-[var(--pw-accent)] mb-4">
                    Sistema Cardiovascular
                  </h2>

                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed mb-4">
                    Responsável pelo transporte de oxigênio, nutrientes e hormônios por todo o organismo através do coração e vasos sanguíneos.
                  </p>

                  <div className="p-3 rounded-r-xl border-l-4 border-[var(--pw-accent)] bg-[var(--pw-surface)] mb-4">
                    <p className="text-[11px] font-bold text-[var(--pw-accent-strong)] uppercase tracking-wide mb-1">
                      Ponto-Chave
                    </p>
                    <p className="text-xs text-[var(--pw-ink)] leading-relaxed">
                      Circulação dupla e completa: o sangue venoso não se mistura ao sangue arterial.
                    </p>
                  </div>

                  <div className="border border-[var(--pw-border)] rounded-lg overflow-hidden text-[11px]">
                    <div className="grid grid-cols-2 bg-[var(--pw-surface)] font-bold text-[var(--pw-ink)] border-b border-[var(--pw-border)]">
                      <div className="p-2 border-r border-[var(--pw-border)]">Circuito</div>
                      <div className="p-2">Função</div>
                    </div>
                    <div className="grid grid-cols-2 text-[var(--pw-ink-muted)] border-b border-[var(--pw-border)]">
                      <div className="p-2 border-r border-[var(--pw-border)] font-medium text-[var(--pw-ink)]">Pulmonar</div>
                      <div className="p-2">Hematose nos pulmões</div>
                    </div>
                    <div className="grid grid-cols-2 text-[var(--pw-ink-muted)]">
                      <div className="p-2 border-r border-[var(--pw-border)] font-medium text-[var(--pw-ink)]">Sistêmica</div>
                      <div className="p-2">Irrigação dos tecidos</div>
                    </div>
                  </div>
                </div>

                {/* Mini-flashcard flutuante discreto */}
                <div className="hidden sm:block absolute -bottom-5 -right-2 w-56 bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] border-t-4 border-t-[var(--pw-accent)] rounded-xl p-3.5 shadow-lg">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[var(--pw-accent)] mb-1">
                    Flashcard • Revisão
                  </span>
                  <p className="font-[family-name:var(--font-editorial)] text-sm font-semibold text-[var(--pw-ink)] leading-snug">
                    Qual a função das artérias na circulação?
                  </p>
                </div>
              </div>
            </section>

            {/* Faixa de 3 Passos */}
            <section id="como-funciona" className="border-t border-[var(--pw-border)] bg-[var(--pw-canvas)]/60 py-14">
              <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--pw-ink)]">1. Gere com IA</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Cole suas anotações de aula ou digite o assunto para estruturar o resumo completo.
                  </p>
                </div>

                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center">
                    <BookOpenText className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--pw-ink)]">2. Personalize em A4</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Alterne entre temas editoriais, adicione caixas de destaque, tabelas e ajuste no editor visual.
                  </p>
                </div>

                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--pw-ink)]">3. Imprima ou Revise</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Baixe o PDF pronto para impressão ou transforme seus tópicos em flashcards com SRS.
                  </p>
                </div>
              </div>
            </section>

            {/* Perfis de Uso */}
            <section id="perfis" className="max-w-6xl mx-auto px-6 py-16">
              <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
                <h2 className="font-[family-name:var(--font-editorial)] text-3xl sm:text-4xl font-bold text-[var(--pw-ink)]">
                  Feito para quem estuda de verdade
                </h2>
                <p className="text-sm text-[var(--pw-ink-muted)]">
                  Sem poluição visual, pensado para foco prolongado e materiais que dão gosto de revisar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)]">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--pw-ink)]">Para Estudantes</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Fichas de revisão e mapas mentais gerados a partir das suas anotações de aula para ENEM, faculdade e concursos.
                  </p>
                </div>

                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)]">
                    <Code className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--pw-ink)]">Para Desenvolvedores</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Cheatsheets, resumos técnicos e documentação limpa com blocos de código e edição direta em HTML.
                  </p>
                </div>

                <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)] flex items-center justify-center text-[var(--pw-accent)]">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--pw-ink)]">Para Professores</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Produza apostilas, roteiros de aula e listas organizadas com paginação A4 confiável e link público.
                  </p>
                </div>
              </div>
            </section>
          </main>

          {/* Footer */}
          <footer className="border-t border-[var(--pw-border)] bg-[var(--pw-paper)]">
            <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2.5">
                <Printer className="w-4 h-4 text-[var(--pw-accent)]" />
                <span className="font-[family-name:var(--font-editorial)] font-bold text-lg text-[var(--pw-ink)]">
                  PrintWeb
                </span>
                <span className="text-xs text-[var(--pw-ink-subtle)] ml-2">
                  Anotações transformadas com clareza.
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[var(--pw-ink-muted)]">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-terms"))}
                  className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
                >
                  Termos de Uso
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-privacy-policy"))}
                  className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
                >
                  Política de Privacidade
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-cookie-preferences"))}
                  className="hover:text-[var(--pw-ink)] transition-colors cursor-pointer"
                >
                  Preferências de Cookies
                </button>
                <a
                  href="https://github.com/abraao-spx"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--pw-ink)] transition-colors"
                >
                  GitHub
                </a>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LandingPage;
