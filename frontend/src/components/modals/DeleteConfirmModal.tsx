import React from 'react';
import { motion } from "motion/react";
import { AlertTriangle } from "lucide-react";
import { useDocument } from '../../contexts/DocumentContext';

export const DeleteConfirmModal = () => {
  const { setDeleteConfirmOpen, setPdfIdToDelete, pdfIdToDelete, handleDeletePdf } = useDocument();

  const confirmDeletePdf = () => {
    if (pdfIdToDelete) {
      handleDeletePdf(pdfIdToDelete);
    }
    setDeleteConfirmOpen(false);
    setPdfIdToDelete(null);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center"
        id="custom-delete-confirmation-modal"
      >
        <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
          <AlertTriangle className="w-6 h-6 animate-pulse" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Excluir Ficha de Estudos?</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Tem certeza de que deseja remover esta ficha do seu histórico na nuvem? Esta ação pode ser desfeita imediatamente após a exclusão.
          </p>
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmOpen(false);
              setPdfIdToDelete(null);
            }}
            className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-lg text-slate-600 transition-colors cursor-pointer border border-slate-200"
            id="cancel-delete-btn"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmDeletePdf}
            className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-xs font-bold text-white rounded-lg transition-all cursor-pointer shadow-sm shadow-rose-200"
            id="confirm-delete-btn"
          >
            Excluir
          </button>
        </div>
      </motion.div>
    </div>
  );
};
