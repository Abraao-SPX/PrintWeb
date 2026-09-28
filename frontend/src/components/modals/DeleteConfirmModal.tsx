import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  documentTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  title = "Excluir Ficha de Estudos?",
  documentTitle = "",
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center relative"
            id="custom-delete-confirmation-modal"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Fechar"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <h3 id="delete-confirm-title" className="text-sm font-bold text-slate-800 tracking-tight">
                {title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tem certeza de que deseja remover {documentTitle ? <span className="font-semibold text-slate-700">"{documentTitle}"</span> : "esta ficha"} do seu histórico na nuvem? Esta ação pode ser desfeita imediatamente após a exclusão.
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-lg text-slate-600 transition-colors cursor-pointer border border-slate-200"
                id="cancel-delete-btn"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-xs font-bold text-white rounded-lg transition-all cursor-pointer shadow-sm shadow-rose-200 flex items-center justify-center gap-1.5"
                id="confirm-delete-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeleteConfirmModal;
