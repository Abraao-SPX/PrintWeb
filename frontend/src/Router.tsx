import React from 'react';
import App from './App';
import PricingPage from './pages/PricingPage';
import SysHealthPage from './pages/SysHealthPage';
import NotFoundPage from './pages/NotFoundPage';

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function Router() {
  const { isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
          <p className="text-slate-500 font-medium animate-pulse">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/shared/:token" element={<App />} />
        <Route path="/planos" element={<PricingPage />} />
        <Route path="/pricing" element={<Navigate to="/planos" replace />} />
        <Route path="/sys-health-check-m9x2" element={<SysHealthPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
