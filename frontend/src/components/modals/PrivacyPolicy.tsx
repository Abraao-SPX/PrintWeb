import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { XCircle, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { PrivacyPolicyContent } from '../legal/LegalContent';

interface PrivacyPolicyProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyPolicy({ isOpen, onClose }: PrivacyPolicyProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleOpenCookies = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('open-cookie-preferences'));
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
          aria-labelledby="privacy-policy-modal-title"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.16 }}
            className="bg-[var(--pw-paper)] text-[var(--pw-ink)] border border-[var(--pw-border-strong)] rounded-2xl w-full max-w-4xl max-h-[86vh] flex flex-col shadow-2xl relative overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[var(--pw-border)] flex items-center justify-between bg-[var(--pw-surface)] sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2
                  id="privacy-policy-modal-title"
                  className="font-[family-name:var(--font-editorial)] text-xl font-bold text-[var(--pw-ink)]"
                >
                  Política de Privacidade (LGPD)
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar Política de Privacidade"
                className="text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] p-1 rounded-lg hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <PrivacyPolicyContent />
            </div>

            <div className="px-6 py-4 border-t border-[var(--pw-border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--pw-surface)]">
              <button
                type="button"
                onClick={handleOpenCookies}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                Gerenciar Cookies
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
