import React, { useState, useEffect } from "react";
import { BrainCircuit, Play, CheckCircle2, XCircle, ChevronRight, Inbox, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import DOMPurify from 'dompurify';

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

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({ token, isAuthenticated, showToast, openLoginModal }) => {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // Form states
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const fetchFlashcards = async () => {
    if (!isAuthenticated || !token) return;
    try {
      const res = await fetch("/api/flashcards", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFlashcards(Array.isArray(data) ? data : data.content || []);
      }
      
      const resDue = await fetch("/api/flashcards/due", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resDue.ok) {
        const dataDue = await resDue.json();
        setDueCards(Array.isArray(dataDue) ? dataDue : dataDue.content || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFlashcards();
  }, [isAuthenticated, token]);

  const handleCreate = async () => {
    if (!isAuthenticated) return openLoginModal();
    if (!newFront.trim() || !newBack.trim()) return showToast("Preencha frente e verso.", "error");

    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ front: newFront, back: newBack })
      });
      if (res.ok) {
        setNewFront("");
        setNewBack("");
        showToast("Cartão criado!", "success");
        fetchFlashcards();
      } else {
        showToast("Erro ao criar cartão.", "error");
      }
    } catch (err) {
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
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast("Cartão excluído.", "success");
        setConfirmDeleteId(null);
        fetchFlashcards();
      }
    } catch (err) {
      showToast("Erro ao excluir.", "error");
    }
  };

  const submitReview = async (quality: number) => {
    const card = dueCards[currentReviewIndex];
    if (!card) return;

    try {
      await fetch(`/api/flashcards/${card.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ quality })
      });
      
      setShowAnswer(false);
      if (currentReviewIndex + 1 < dueCards.length) {
        setCurrentReviewIndex(prev => prev + 1);
      } else {
        setIsReviewing(false);
        showToast("Revisão diária concluída! 🎉", "success");
        fetchFlashcards(); // refresh
      }
    } catch (err) {
      showToast("Erro ao enviar revisão.", "error");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-slate-50">
        <BrainCircuit className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Repetição Espaçada</h2>
        <p className="text-sm text-slate-500 mb-6 max-w-md">
          Memorize mais rápido com flashcards inteligentes! O PrintWeb avisa os cartões exatos que você está prestes a esquecer.
        </p>
        <button onClick={openLoginModal} className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800">
          Entrar e Criar Cartões
        </button>
      </div>
    );
  }

  if (isReviewing && dueCards.length > 0) {
    const currentCard = dueCards[currentReviewIndex];
    return (
      <div className="h-full bg-slate-100 flex flex-col p-4 sm:p-8 relative">
        <div className="flex items-center justify-between mb-8">
          <div className="text-sm font-bold text-slate-500">
            Revisão: {currentReviewIndex + 1} de {dueCards.length}
          </div>
          <button onClick={() => setIsReviewing(false)} className="text-slate-400 hover:text-slate-900">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCard.id + (showAnswer ? "-back" : "-front")}
              initial={{ opacity: 0, rotateY: 90 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: -90 }}
              transition={{ duration: 0.3 }}
              className="bg-white w-full min-h-[300px] p-8 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center border-2 border-slate-200"
            >
              <div 
                className="prose prose-slate max-w-none text-xl sm:text-2xl font-medium"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(showAnswer ? currentCard.back : currentCard.front) }}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-center w-full max-w-3xl mx-auto">
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="w-full sm:w-auto px-8 py-4 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all text-lg"
            >
              Mostrar Resposta
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
              <button aria-label="Errei (0) - Voltar ao início" onClick={() => submitReview(0)} className="py-3 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold rounded-xl transition-colors">
                Errei (0)
              </button>
              <button aria-label="Difícil (2) - Revisar em breve" onClick={() => submitReview(2)} className="py-3 bg-orange-100 hover:bg-orange-200 text-orange-700 font-bold rounded-xl transition-colors">
                Difícil (2)
              </button>
              <button aria-label="Bom (4) - Sei a resposta" onClick={() => submitReview(4)} className="py-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-bold rounded-xl transition-colors">
                Bom (4)
              </button>
              <button aria-label="Fácil (5) - Lembrarei por muito tempo" onClick={() => submitReview(5)} className="py-3 bg-sky-100 hover:bg-sky-200 text-sky-700 font-bold rounded-xl transition-colors">
                Fácil (5)
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto p-4 sm:p-6">
      {/* Header Panel */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 mb-8 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black mb-2 flex items-center gap-2">
            <BrainCircuit className="w-8 h-8 text-sky-400" />
            Flashcards & Revisão (SRS)
          </h1>
          <p className="text-slate-300 text-sm">
            Você tem <strong className="text-white">{dueCards.length}</strong> cartões para revisar hoje.
          </p>
        </div>
        
        <button
          onClick={() => {
            if (dueCards.length > 0) {
              setCurrentReviewIndex(0);
              setShowAnswer(false);
              setIsReviewing(true);
            }
          }}
          disabled={dueCards.length === 0}
          className="px-6 py-3 bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center gap-2 transition-all hover:scale-105"
        >
          {dueCards.length > 0 ? (
            <>
              <Play className="w-5 h-5 fill-current" />
              Revisar Agora
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Tudo em dia!
            </>
          )}
        </button>
      </div>

      {/* Add New Card */}
      <div className="mb-8 p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo Flashcard
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <textarea
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="Frente (Pergunta)..."
            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none h-24"
          />
          <textarea
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            placeholder="Verso (Resposta)..."
            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none h-24"
          />
        </div>
        <div className="flex justify-end">
          <button onClick={handleCreate} className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition-colors">
            Adicionar Cartão
          </button>
        </div>
      </div>

      {/* Cards List */}
      <div>
        <h3 className="font-bold text-slate-900 mb-4 flex items-center justify-between">
          <span>Seus Cartões ({flashcards.length})</span>
        </h3>
        {flashcards.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-300 rounded-xl">
            <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">Nenhum cartão criado ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashcards.map(card => (
              <div key={card.id} className="group p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-shadow relative overflow-hidden">
                {confirmDeleteId === card.id ? (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-xs z-10 p-4 flex flex-col justify-center items-center text-center gap-2">
                    <p className="text-xs font-bold text-slate-800">
                      Excluir este cartão?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDelete(card.id, true)}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                      >
                        Excluir
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(card.id)}
                    className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-lg hover:bg-rose-50"
                    title="Excluir cartão"
                    aria-label="Excluir cartão"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="mb-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Frente</span>
                  <p className="text-sm text-slate-900 font-medium line-clamp-2" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(card.front) }} />
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Verso</span>
                  <p className="text-sm text-slate-600 line-clamp-2" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(card.back) }} />
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-400">Intervalo: {card.intervalDays}d</span>
                  <span className={new Date(card.nextReview) <= new Date() ? "text-amber-500" : "text-emerald-500"}>
                    {new Date(card.nextReview) <= new Date() ? "Revisar hoje" : `Próx: ${new Date(card.nextReview).toLocaleDateString()}`}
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
