import React, { useState, useEffect, useCallback } from "react";
import {
  BrainCircuit,
  Play,
  CheckCircle2,
  XCircle,
  Inbox,
  Plus,
  Trash2,
  Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DOMPurify from "dompurify";

interface Flashcard {
  id: number;
  front: string;
  back: string;
  nextReview: string;
  intervalDays: number;
}

interface FlashcardsTabProps {
  token: string | null;
  isAuthenticated: boolean;
  showToast: (msg: string, type: "success" | "error" | "info") => void;
  openLoginModal: () => void;
}

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({
  token,
  isAuthenticated,
  showToast,
  openLoginModal,
}) => {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const fetchFlashcards = useCallback(async () => {
    if (!isAuthenticated || !token) return;
    try {
      const res = await fetch("/api/flashcards", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFlashcards(Array.isArray(data) ? data : data.content || []);
      }

      const resDue = await fetch("/api/flashcards/due", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resDue.ok) {
        const dataDue = await resDue.json();
        setDueCards(Array.isArray(dataDue) ? dataDue : dataDue.content || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    fetchFlashcards();
  }, [fetchFlashcards]);

  const handleCreate = async () => {
    if (!isAuthenticated) return openLoginModal();
    if (!newFront.trim() || !newBack.trim()) {
      return showToast("Preencha frente e verso.", "error");
    }

    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ front: newFront, back: newBack }),
      });
      if (res.ok) {
        setNewFront("");
        setNewBack("");
        setShowCreateForm(false);
        showToast("Cartão criado!", "success");
        fetchFlashcards();
      } else {
        showToast("Erro ao criar cartão.", "error");
      }
    } catch {
      showToast("Erro de conexão.", "error");
    }
  };

  const handleDelete = async (id: number, force = false) => {
    if (!force && confirmDeleteId !== id) {
      if (!window.confirm("Tem certeza de que deseja excluir este flashcard?")) {
        return;
      }
    }
    try {
      const res = await fetch(`/api/flashcards/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Cartão excluído.", "success");
        setConfirmDeleteId(null);
        fetchFlashcards();
      }
    } catch {
      showToast("Erro ao excluir.", "error");
    }
  };

  const submitReview = useCallback(
    async (quality: number) => {
      const card = dueCards[currentReviewIndex];
      if (!card) return;

      try {
        await fetch(`/api/flashcards/${card.id}/review`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ quality }),
        });

        setShowAnswer(false);
        if (currentReviewIndex + 1 < dueCards.length) {
          setCurrentReviewIndex((prev) => prev + 1);
        } else {
          setIsReviewing(false);
          showToast("Revisão diária concluída!", "success");
          fetchFlashcards();
        }
      } catch {
        showToast("Erro ao enviar revisão.", "error");
      }
    },
    [dueCards, currentReviewIndex, token, showToast, fetchFlashcards]
  );

  // Atalhos de teclado durante a revisão ativa (Espaço para revelar, 1-4 para avaliar)
  useEffect(() => {
    if (!isReviewing || dueCards.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.code === "Space" && !showAnswer) {
        e.preventDefault();
        setShowAnswer(true);
      } else if (showAnswer) {
        if (e.key === "1") submitReview(0);
        if (e.key === "2") submitReview(2);
        if (e.key === "3") submitReview(4);
        if (e.key === "4") submitReview(5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isReviewing, dueCards.length, showAnswer, submitReview]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[var(--pw-canvas)]">
        <div className="max-w-md bg-[var(--pw-paper)] border border-[var(--pw-border)] border-t-4 border-t-[var(--pw-accent)] rounded-2xl p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center mx-auto">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <h2 className="font-[family-name:var(--font-editorial)] text-2xl font-bold text-[var(--pw-ink)]">
            Repetição Espaçada (SRS)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pw-ink-muted)] leading-relaxed">
            Memorize mais rápido com flashcards inteligentes. O PrintWeb agenda a revisão exata antes de você esquecer o conteúdo.
          </p>
          <button
            type="button"
            onClick={openLoginModal}
            className="w-full py-2.5 px-5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
          >
            Entrar e Criar Cartões
          </button>
        </div>
      </div>
    );
  }

  const masteredCount = flashcards.filter((c) => (c.intervalDays || 0) >= 7).length;

  // Modo Revisão Focada (Tela 4 do Redesign)
  if (isReviewing && dueCards.length > 0) {
    const currentCard = dueCards[currentReviewIndex];
    const progressPct = Math.round(((currentReviewIndex + 1) / dueCards.length) * 100);

    return (
      <div className="h-full bg-[var(--pw-canvas)] flex flex-col p-4 sm:p-8 overflow-y-auto">
        {/* Barra Superior de Progresso */}
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 bg-[var(--pw-surface)] border border-[var(--pw-border)] rounded-full px-4 py-1.5 text-xs font-semibold text-[var(--pw-ink)]">
            <span>
              Card {currentReviewIndex + 1} de {dueCards.length}
            </span>
            <div className="w-20 h-1.5 bg-[var(--pw-border)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--pw-accent)] rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[var(--pw-ink-muted)]">{progressPct}%</span>
          </div>

          <button
            type="button"
            onClick={() => setIsReviewing(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--pw-border)] bg-[var(--pw-paper)] text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            Encerrar
          </button>
        </div>

        {/* Cartão Central Editorial */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full gap-5">
          <AnimatePresence mode="wait">
            <motion.article
              key={currentCard.id + (showAnswer ? "-revealed" : "-front")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="w-full bg-[var(--pw-paper)] border border-[var(--pw-border)] border-t-4 border-t-[var(--pw-accent)] rounded-2xl p-6 sm:p-9 shadow-md space-y-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--pw-accent)]">
                  Flashcard • Revisão Espaçada
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--pw-surface)] border border-[var(--pw-border)] text-[var(--pw-ink-muted)]">
                  Intervalo: {currentCard.intervalDays || 0}d
                </span>
              </div>

              <div
                className="font-[family-name:var(--font-editorial)] text-xl sm:text-2xl font-semibold text-[var(--pw-ink)] leading-snug"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentCard.front) }}
              />

              {showAnswer && (
                <div className="pt-4 border-t border-dashed border-[var(--pw-border-strong)] space-y-2">
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-[var(--pw-ink-subtle)]">
                    Resposta
                  </span>
                  <div
                    className="bg-[var(--pw-surface)] border-l-3 border-[var(--pw-accent)] rounded-r-xl p-4 text-sm text-[var(--pw-ink)] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentCard.back) }}
                  />
                </div>
              )}
            </motion.article>
          </AnimatePresence>

          {/* Ações */}
          {!showAnswer ? (
            <button
              type="button"
              onClick={() => setShowAnswer(true)}
              className="px-8 py-3 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] font-semibold text-sm rounded-xl hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
            >
              Mostrar Resposta
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
              <button
                type="button"
                aria-label="Errei (0) - Voltar ao início"
                onClick={() => submitReview(0)}
                className="py-3 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span className="block font-bold">Errei</span>
                <span className="text-[10px] opacity-80">Reiniciar (1)</span>
              </button>
              <button
                type="button"
                aria-label="Difícil (2) - Revisar em breve"
                onClick={() => submitReview(2)}
                className="py-3 px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span className="block font-bold">Difícil</span>
                <span className="text-[10px] opacity-80">Em breve (2)</span>
              </button>
              <button
                type="button"
                aria-label="Bom (4) - Sei a resposta"
                onClick={() => submitReview(4)}
                className="py-3 px-3 rounded-xl border border-[var(--pw-border-strong)] bg-[var(--pw-paper)] hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] font-semibold text-xs transition-colors cursor-pointer"
              >
                <span className="block font-bold">Bom</span>
                <span className="text-[10px] opacity-75">Padrão (3)</span>
              </button>
              <button
                type="button"
                aria-label="Fácil (5) - Lembrarei por muito tempo"
                onClick={() => submitReview(5)}
                className="py-3 px-3 rounded-xl border border-emerald-600/30 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span className="block font-bold">Fácil</span>
                <span className="text-[10px] opacity-80">Longo prazo (4)</span>
              </button>
            </div>
          )}

          <p className="text-[11px] text-[var(--pw-ink-subtle)]">
            Atalhos: <kbd className="px-1.5 py-0.5 bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded text-[10px]">Espaço</kbd> mostrar resposta · <kbd className="px-1.5 py-0.5 bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded text-[10px]">1</kbd>–<kbd className="px-1.5 py-0.5 bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded text-[10px]">4</kbd> avaliar
          </p>
        </div>
      </div>
    );
  }

  // Visão Geral dos Flashcards
  return (
    <div className="h-full overflow-y-auto bg-[var(--pw-canvas)] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Cabeçalho & Contadores */}
        <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--pw-accent)]">
              <Layers className="w-4 h-4" />
              Repetição Espaçada (SRS)
            </div>
            <h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl font-bold text-[var(--pw-ink)]">
              Seus Flashcards de Estudo
            </h1>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--pw-surface)] border border-[var(--pw-border)] text-xs text-[var(--pw-ink-muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--pw-accent)]" />
                Para revisar hoje: <strong className="text-[var(--pw-ink)]">{dueCards.length}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--pw-surface)] border border-[var(--pw-border)] text-xs text-[var(--pw-ink-muted)]">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Total: <strong className="text-[var(--pw-ink)]">{flashcards.length}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--pw-surface)] border border-[var(--pw-border)] text-xs text-[var(--pw-ink-muted)]">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                Dominados (7d+): <strong className="text-[var(--pw-ink)]">{masteredCount}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="flex-1 md:flex-none px-4 py-2.5 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] border border-[var(--pw-border-strong)] text-[var(--pw-ink)] text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[var(--pw-accent)]" />
              Novo Card
            </button>

            <button
              type="button"
              onClick={() => {
                if (dueCards.length > 0) {
                  setCurrentReviewIndex(0);
                  setShowAnswer(false);
                  setIsReviewing(true);
                }
              }}
              disabled={dueCards.length === 0}
              className="flex-1 md:flex-none px-5 py-2.5 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
            >
              {dueCards.length > 0 ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Revisar Agora ({dueCards.length})
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Tudo em dia!
                </>
              )}
            </button>
          </div>
        </div>

        {/* Formulário Novo Flashcard */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-[var(--pw-ink)] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[var(--pw-accent)]" />
                  Criar Novo Flashcard
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <textarea
                    value={newFront}
                    onChange={(e) => setNewFront(e.target.value)}
                    placeholder="Frente (Pergunta)..."
                    className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl p-3 text-xs sm:text-sm text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none resize-none h-24"
                  />
                  <textarea
                    value={newBack}
                    onChange={(e) => setNewBack(e.target.value)}
                    placeholder="Verso (Resposta)..."
                    className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl p-3 text-xs sm:text-sm text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none resize-none h-24"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 rounded-xl border border-[var(--pw-border)] text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleCreate}
                    className="px-4 py-2 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 cursor-pointer"
                  >
                    Adicionar Cartão
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grade de Cartões */}
        {flashcards.length === 0 ? (
          <div className="text-center py-14 bg-[var(--pw-paper)] border border-dashed border-[var(--pw-border-strong)] rounded-2xl space-y-2">
            <Inbox className="w-8 h-8 text-[var(--pw-ink-subtle)] mx-auto" />
            <p className="text-sm font-medium text-[var(--pw-ink-muted)]">
              Nenhum flashcard criado ainda.
            </p>
            <p className="text-xs text-[var(--pw-ink-subtle)]">
              Clique em &ldquo;Novo Card&rdquo; acima ou gere automaticamente no Assistente IA.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashcards.map((card) => (
              <div
                key={card.id}
                className="group p-4 bg-[var(--pw-paper)] border border-[var(--pw-border)] hover:border-[var(--pw-border-strong)] rounded-2xl transition-all relative overflow-hidden flex flex-col justify-between"
              >
                {confirmDeleteId === card.id ? (
                  <div className="absolute inset-0 bg-[var(--pw-paper)]/95 backdrop-blur-xs z-10 p-4 flex flex-col justify-center items-center text-center gap-2.5">
                    <p className="text-xs font-semibold text-[var(--pw-ink)]">
                      Excluir este cartão?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(card.id, true)}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Excluir
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 bg-[var(--pw-surface)] border border-[var(--pw-border)] text-[var(--pw-ink)] text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(card.id)}
                    className="absolute top-3 right-3 p-1.5 text-[var(--pw-ink-subtle)] hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-lg hover:bg-rose-500/10"
                    title="Excluir cartão"
                    aria-label="Excluir cartão"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--pw-accent)]">
                      Frente
                    </span>
                    <div
                      className="text-sm text-[var(--pw-ink)] font-semibold line-clamp-2 mt-0.5"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(card.front) }}
                    />
                  </div>
                  <div className="pt-2.5 border-t border-[var(--pw-border)]">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--pw-ink-subtle)]">
                      Verso
                    </span>
                    <div
                      className="text-xs text-[var(--pw-ink-muted)] line-clamp-2 mt-0.5"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(card.back) }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[var(--pw-border)] flex items-center justify-between text-[11px] font-medium">
                  <span className="text-[var(--pw-ink-subtle)]">Intervalo: {card.intervalDays}d</span>
                  <span
                    className={
                      new Date(card.nextReview) <= new Date()
                        ? "text-[var(--pw-accent)] font-semibold"
                        : "text-emerald-700 dark:text-emerald-400"
                    }
                  >
                    {new Date(card.nextReview) <= new Date()
                      ? "Revisar hoje"
                      : `Próx: ${new Date(card.nextReview).toLocaleDateString("pt-BR")}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlashcardsTab;
