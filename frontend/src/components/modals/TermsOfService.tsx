import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { XCircle, ShieldCheck, FileText } from 'lucide-react';
import { TermsOfServiceContent } from '../legal/LegalContent';

interface TermsOfServiceProps {
  isOpen?: boolean;
  onClose: () => void;
}

export default function TermsOfService({ isOpen = true, onClose }: TermsOfServiceProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleOpenPrivacy = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('open-privacy-policy'));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-stone-950/50 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-of-service-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.16 }}
            className="bg-[var(--pw-paper)] text-[var(--pw-ink)] w-full max-w-4xl max-h-[86vh] rounded-2xl shadow-2xl border border-[var(--pw-border-strong)] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--pw-border)] bg-[var(--pw-surface)] sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--pw-accent-soft)] rounded-xl text-[var(--pw-accent)]">
                  <FileText className="w-5 h-5" />
                </div>
                <h2
                  id="terms-of-service-modal-title"
                  className="font-[family-name:var(--font-editorial)] text-xl font-bold text-[var(--pw-ink)]"
                >
                  Termos de Uso
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar Termos de Uso"
                className="p-1 text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] rounded-lg transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <TermsOfServiceContent />
            </div>

            <div className="px-6 py-4 border-t border-[var(--pw-border)] bg-[var(--pw-surface)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleOpenPrivacy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                Ver Política de Privacidade
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
