import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, XCircle, CheckCircle, Settings2, ShieldCheck } from 'lucide-react';
import { fetchWithAuth } from '../../services/api'; // Or just use fetch if not authenticated

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  
  const [preferences, setPreferences] = useState({
    essential: true, // Sempre true
    analytics: false,
    marketing: false
  });

  useEffect(() => {
    // Carrega preferências salvas do localStorage se existirem
    try {
      const saved = localStorage.getItem('printweb_cookie_consent');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setPreferences((prev) => ({ ...prev, ...parsed, essential: true }));
        }
      }
    } catch {}

    const consent = localStorage.getItem('printweb_cookie_consent');
    let timer: NodeJS.Timeout | null = null;
    if (!consent) {
      timer = setTimeout(() => setIsVisible(true), 1500);
    }
    
    // Configura o listener para reabrir via rodapé (SEMPRE registrado!)
    const handleOpenConsent = () => {
      try {
        const saved = localStorage.getItem('printweb_cookie_consent');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            setPreferences((prev) => ({ ...prev, ...parsed, essential: true }));
          }
        }
      } catch {}
      setIsVisible(true);
      setShowPreferences(true);
    };

    window.addEventListener('open-cookie-preferences', handleOpenConsent);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('open-cookie-preferences', handleOpenConsent);
    };
  }, []);

  const saveConsent = async (prefs: typeof preferences) => {
    localStorage.setItem('printweb_cookie_consent', JSON.stringify(prefs));
    setPreferences(prefs);
    setIsVisible(false);
    setShowPreferences(false);

    // Dispara evento global para o index.html (gtag) atualizar o consentimento em tempo real
    window.dispatchEvent(new CustomEvent('printweb_cookie_consent_updated', { detail: prefs }));

    // Salvar logs no backend
    const consentTypes = ['COOKIES_ESSENTIAL'];
    if (prefs.analytics) consentTypes.push('COOKIES_ANALYTICS');
    if (prefs.marketing) consentTypes.push('COOKIES_MARKETING');

    try {
      await fetch('/api/lgpd/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentTypes,
          consentVersion: 'v1.0'
        })
      });
    } catch (e) {
      console.error("Falha ao salvar log de consentimento", e);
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
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-4 sm:p-6 pointer-events-none flex justify-center"
        >
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-4xl pointer-events-auto shadow-[0px_-4px_20px_rgba(0,0,0,0.1)]">
            {!showPreferences ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="p-3 bg-slate-100 rounded-xl hidden sm:block">
                    <ShieldCheck className="w-6 h-6 text-sky-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-sky-600 sm:hidden" />
                      Privacidade e Cookies (LGPD)
                    </h3>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed">
                      Utilizamos cookies essenciais para o funcionamento da plataforma e, com seu consentimento, cookies de análise e marketing para melhorar sua experiência, em conformidade com a <strong>LGPD</strong>.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row w-full sm:w-auto shrink-0 gap-3 justify-end">
                  <button onClick={() => setShowPreferences(true)} className="px-4 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-all text-sm whitespace-nowrap">
                    Gerenciar Preferências
                  </button>
                  <button onClick={handleRejectAll} className="px-4 py-2.5 text-slate-900 font-bold border border-slate-300 hover:bg-slate-50 rounded-lg transition-all text-sm whitespace-nowrap">
                    Rejeitar Opcionais
                  </button>
                  <button onClick={handleAcceptAll} className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-lg transition-all text-sm whitespace-nowrap shadow-[2px_2px_0px_#0284c7] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#0284c7]">
                    Aceitar Todos
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-xl flex items-center gap-2 text-slate-900">
                    <Settings2 className="w-6 h-6 text-sky-600" />
                    Preferências de Cookies
                  </h3>
                  <button onClick={() => {
                      if (!localStorage.getItem('printweb_cookie_consent')) {
                          setShowPreferences(false);
                      } else {
                          setIsVisible(false);
                      }
                  }} className="text-slate-400 hover:text-slate-900">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h4 className="font-bold text-slate-900">Estritamente Necessários</h4>
                      <p className="text-xs text-slate-600 mt-1">Garantem o funcionamento básico do site e segurança da conta. Não podem ser desativados.</p>
                    </div>
                    <input type="checkbox" checked disabled className="w-5 h-5 text-slate-400 rounded cursor-not-allowed" />
                  </div>

                  <div className="flex items-start justify-between p-4 border border-slate-200 rounded-xl hover:border-sky-300 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-900">Desempenho e Análise</h4>
                      <p className="text-xs text-slate-600 mt-1">Ajudam-nos a entender como os visitantes interagem com o site, coletando métricas de forma anônima.</p>
                    </div>
                    <input type="checkbox" checked={preferences.analytics} onChange={(e) => setPreferences({...preferences, analytics: e.target.checked})} className="w-5 h-5 text-sky-600 rounded cursor-pointer mt-1" />
                  </div>

                  <div className="flex items-start justify-between p-4 border border-slate-200 rounded-xl hover:border-sky-300 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-900">Marketing</h4>
                      <p className="text-xs text-slate-600 mt-1">Usados para rastrear visitantes em sites para exibir anúncios relevantes e envolventes.</p>
                    </div>
                    <input type="checkbox" checked={preferences.marketing} onChange={(e) => setPreferences({...preferences, marketing: e.target.checked})} className="w-5 h-5 text-sky-600 rounded cursor-pointer mt-1" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                  <button onClick={handleAcceptAll} className="px-6 py-2.5 text-slate-900 font-bold border border-slate-300 hover:bg-slate-50 rounded-lg transition-all text-sm whitespace-nowrap">
                    Aceitar Todos
                  </button>
                  <button onClick={handleSavePreferences} className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-all text-sm whitespace-nowrap shadow-[2px_2px_0px_#475569] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#475569]">
                    Salvar Preferências
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
