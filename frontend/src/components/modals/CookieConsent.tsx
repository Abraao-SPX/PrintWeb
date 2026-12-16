import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { XCircle, Settings2, ShieldCheck } from 'lucide-react';
import { LEGAL_POLICY_VERSION } from '../legal/LegalContent';

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  const loadSavedPreferences = () => {
    try {
      const saved = localStorage.getItem('printweb_cookie_consent');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setPreferences({
            essential: true,
            analytics: Boolean(parsed.analytics),
            marketing: Boolean(parsed.marketing),
          });
          return true;
        }
      }
    } catch {}
    return false;
  };

  useEffect(() => {
    const hasSaved = loadSavedPreferences();
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (!hasSaved) {
      timer = setTimeout(() => setIsVisible(true), 1200);
    }

    const handleOpenConsent = () => {
      loadSavedPreferences();
      setIsVisible(true);
      setShowPreferences(true);
    };

    window.addEventListener('open-cookie-preferences', handleOpenConsent);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('open-cookie-preferences', handleOpenConsent);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && localStorage.getItem('printweb_cookie_consent')) {
        setIsVisible(false);
        setShowPreferences(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  const saveConsent = async (prefs: CookiePreferences) => {
    const normalized: CookiePreferences = {
      essential: true,
      analytics: Boolean(prefs.analytics),
      marketing: Boolean(prefs.marketing),
    };

    localStorage.setItem('printweb_cookie_consent', JSON.stringify(normalized));
    setPreferences(normalized);
    setIsVisible(false);
    setShowPreferences(false);

    window.dispatchEvent(new CustomEvent('printweb_cookie_consent_updated', { detail: normalized }));

    const consentTypes = ['COOKIES_ESSENTIAL'];
    if (normalized.analytics) consentTypes.push('COOKIES_ANALYTICS');
    if (normalized.marketing) consentTypes.push('COOKIES_MARKETING');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('printweb_token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      await fetch('/api/lgpd/consent', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          consentTypes,
          consentVersion: LEGAL_POLICY_VERSION,
        }),
      });
    } catch (e) {
      console.error('Falha ao salvar log de consentimento', e);
    }
  };

  const handleAcceptAll = () => {
    saveConsent({ essential: true, analytics: true, marketing: true });
  };

  const handleRejectAll = () => {
    saveConsent({ essential: true, analytics: false, marketing: false });
  };

  const handleSavePreferences = () => {
    saveConsent(preferences);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-4 sm:p-6 pointer-events-none flex justify-center"
          role="dialog"
          aria-modal={showPreferences ? 'true' : undefined}
          aria-label="Preferências de Privacidade e Cookies"
        >
          <div className="bg-[var(--pw-paper)] text-[var(--pw-ink)] rounded-2xl shadow-2xl border border-[var(--pw-border-strong)] p-5 sm:p-6 w-full max-w-4xl pointer-events-auto">
            {!showPreferences ? (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-[var(--pw-accent-soft)] rounded-xl hidden sm:flex text-[var(--pw-accent)] shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-[family-name:var(--font-editorial)] font-bold text-lg flex items-center gap-2 text-[var(--pw-ink)]">
                      <ShieldCheck className="w-4 h-4 text-[var(--pw-accent)] sm:hidden shrink-0" />
                      Privacidade e Cookies (LGPD)
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--pw-ink-muted)] leading-relaxed">
                      Utilizamos cookies e armazenamento essencial para autenticação e rascunhos. Cookies opcionais de
                      análise e marketing ficam bloqueados até o seu consentimento. Consulte nossa{' '}
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-privacy-policy'))}
                        className="font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                      >
                        Política de Privacidade
                      </button>
                      .
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap w-full md:w-auto shrink-0 gap-2.5 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPreferences(true)}
                    className="px-3.5 py-2 text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Gerenciar
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectAll}
                    className="px-3.5 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Rejeitar Opcionais
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="px-4 py-2 text-xs font-semibold bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 rounded-xl transition-opacity whitespace-nowrap cursor-pointer shadow-xs"
                  >
                    Aceitar Todos
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-[family-name:var(--font-editorial)] font-bold text-xl flex items-center gap-2 text-[var(--pw-ink)]">
                    <Settings2 className="w-5 h-5 text-[var(--pw-accent)]" />
                    Preferências de Cookies
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      if (!localStorage.getItem('printweb_cookie_consent')) {
                        setShowPreferences(false);
                      } else {
                        setIsVisible(false);
                        setShowPreferences(false);
                      }
                    }}
                    aria-label="Fechar preferências de cookies"
                    className="text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] p-1 rounded-lg hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="flex items-start justify-between gap-4 p-3.5 bg-[var(--pw-surface)] rounded-xl border border-[var(--pw-border)]">
                    <div>
                      <span className="block text-sm font-bold text-[var(--pw-ink)]">Estritamente Necessários</span>
                      <span className="block text-xs text-[var(--pw-ink-muted)] mt-0.5">
                        Garantem sessão segura, tema escolhido, rascunho local e registro da sua preferência LGPD. Sempre ativos.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked
                      disabled
                      className="w-4 h-4 mt-1 accent-[var(--pw-accent)] cursor-not-allowed shrink-0"
                    />
                  </label>

                  <label className="flex items-start justify-between gap-4 p-3.5 bg-[var(--pw-paper)] border border-[var(--pw-border)] hover:border-[var(--pw-border-strong)] rounded-xl transition-colors cursor-pointer">
                    <div>
                      <span className="block text-sm font-bold text-[var(--pw-ink)]">Desempenho e Análise</span>
                      <span className="block text-xs text-[var(--pw-ink-muted)] mt-0.5">
                        Permitem medir o uso da plataforma (Google Analytics) respeitando o Google Consent Mode v2.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.analytics}
                      onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                      className="w-4 h-4 mt-1 accent-[var(--pw-accent)] cursor-pointer shrink-0"
                    />
                  </label>

                  <label className="flex items-start justify-between gap-4 p-3.5 bg-[var(--pw-paper)] border border-[var(--pw-border)] hover:border-[var(--pw-border-strong)] rounded-xl transition-colors cursor-pointer">
                    <div>
                      <span className="block text-sm font-bold text-[var(--pw-ink)]">Marketing</span>
                      <span className="block text-xs text-[var(--pw-ink-muted)] mt-0.5">
                        Controlam sinais de personalização e mensuração de campanhas (ad_storage, ad_user_data e ad_personalization).
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.marketing}
                      onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                      className="w-4 h-4 mt-1 accent-[var(--pw-accent)] cursor-pointer shrink-0"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--pw-border)]">
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-privacy-policy'))}
                    className="text-xs font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                  >
                    Ler Política de Privacidade
                  </button>
                  <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      onClick={handleRejectAll}
                      className="px-3.5 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
                    >
                      Rejeitar Opcionais
                    </button>
                    <button
                      type="button"
                      onClick={handleAcceptAll}
                      className="px-3.5 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
                    >
                      Aceitar Todos
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePreferences}
                      className="px-4 py-2 text-xs font-semibold bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 rounded-xl transition-opacity cursor-pointer"
                    >
                      Salvar Preferências
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
