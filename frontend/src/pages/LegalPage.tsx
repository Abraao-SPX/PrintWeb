import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Printer, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { PrivacyPolicyContent, TermsOfServiceContent } from '../components/legal/LegalContent';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export default function LegalPage({ type }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="h-full overflow-y-auto bg-[var(--pw-surface)] text-[var(--pw-ink)] flex flex-col">
      <header className="sticky top-0 z-20 h-14 border-b border-[var(--pw-border)] bg-[var(--pw-surface)]/95 backdrop-blur-sm px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0">
            <div className="w-7 h-7 rounded-lg bg-[var(--pw-paper)] border border-[var(--pw-border-strong)] flex items-center justify-center">
              <Printer className="w-4 h-4 text-[var(--pw-accent)]" />
            </div>
            <span className="font-[family-name:var(--font-editorial)] font-bold text-lg">
              PrintWeb
            </span>
          </Link>
          <span className="text-[var(--pw-border-strong)]">|</span>
          <Link
            to="/"
            className="text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] flex items-center gap-1.5 transition-colors truncate"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            Voltar ao PrintWeb
          </Link>
        </div>

        <nav className="flex items-center gap-2 text-xs font-semibold">
          <Link
            to="/privacidade"
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              isPrivacy
                ? 'bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]'
                : 'text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)]'
            }`}
          >
            Privacidade
          </Link>
          <Link
            to="/termos"
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              !isPrivacy
                ? 'bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)]'
                : 'text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)]'
            }`}
          >
            Termos de Uso
          </Link>
        </nav>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <article className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-3 pb-2">
            <div className="w-10 h-10 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center shrink-0">
              {isPrivacy ? <ShieldCheck className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl font-bold text-[var(--pw-ink)] tracking-tight">
                {isPrivacy ? 'Política de Privacidade (LGPD)' : 'Termos de Uso'}
              </h1>
              <p className="text-xs text-[var(--pw-ink-muted)] mt-0.5">
                Documento oficial de transparência e governança de dados do PrintWeb.
              </p>
            </div>
          </div>

          {isPrivacy ? <PrivacyPolicyContent /> : <TermsOfServiceContent />}

          <div className="pt-6 border-t border-[var(--pw-border)] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-cookie-preferences'))}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
              Gerenciar Preferências de Cookies
            </button>
            <Link
              to="/"
              className="px-4 py-2 text-xs font-semibold bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 rounded-xl transition-opacity"
            >
              Ir para o PrintWeb
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
