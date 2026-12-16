import React, { useEffect, useState } from 'react';
import App from './App';
import PricingPage from './pages/PricingPage';
import LegalPage from './pages/LegalPage';
import SysHealthPage from './pages/SysHealthPage';
import NotFoundPage from './pages/NotFoundPage';
import CookieConsent from './components/modals/CookieConsent';
import PrivacyPolicy from './components/modals/PrivacyPolicy';
import TermsOfService from './components/modals/TermsOfService';

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Loader2 } from 'lucide-react';

function GlobalLegalShell() {
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  useEffect(() => {
    const openPrivacy = () => setPrivacyPolicyOpen(true);
    const openTerms = () => setTermsModalOpen(true);

    window.addEventListener('open-privacy-policy', openPrivacy);
    window.addEventListener('open-terms', openTerms);
    return () => {
      window.removeEventListener('open-privacy-policy', openPrivacy);
      window.removeEventListener('open-terms', openTerms);
    };
  }, []);

  return (
    <>
      <CookieConsent />
      <PrivacyPolicy isOpen={privacyPolicyOpen} onClose={() => setPrivacyPolicyOpen(false)} />
      <TermsOfService isOpen={termsModalOpen} onClose={() => setTermsModalOpen(false)} />
    </>
  );
}

export default function Router() {
  const { isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--pw-surface)]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-[var(--pw-accent)]" />
          <p className="text-[var(--pw-ink-muted)] font-medium animate-pulse">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <GlobalLegalShell />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/shared/:token" element={<App />} />
        <Route path="/planos" element={<PricingPage />} />
        <Route path="/pricing" element={<Navigate to="/planos" replace />} />
        <Route path="/privacidade" element={<LegalPage type="privacy" />} />
        <Route path="/privacy" element={<Navigate to="/privacidade" replace />} />
        <Route path="/termos" element={<LegalPage type="terms" />} />
        <Route path="/terms" element={<Navigate to="/termos" replace />} />
        <Route path="/sys-health-check-m9x2" element={<SysHealthPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
