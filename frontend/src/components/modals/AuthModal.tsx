/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  XCircle,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ChevronRight
} from "lucide-react";

interface AuthModalProps {
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  authMode: "login" | "register" | "forgot" | "reset";
  setAuthMode: (mode: "login" | "register" | "forgot" | "reset") => void;
  authUsername: string;
  setAuthUsername: (username: string) => void;
  authEmail: string;
  setAuthEmail: (email: string) => void;
  authCode: string;
  setAuthCode: (code: string) => void;
  authPassword: string;
  setAuthPassword: (password: string) => void;
  authConfirmPassword: string;
  setAuthConfirmPassword: (password: string) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
  serverOtpHint: string | null;
  setServerOtpHint: (hint: string | null) => void;
  handleAuthSubmit: (e: React.FormEvent) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  authModalOpen,
  setAuthModalOpen,
  isAuthenticated,
  authMode,
  setAuthMode,
  authUsername,
  setAuthUsername,
  authEmail,
  setAuthEmail,
  authCode,
  setAuthCode,
  authPassword,
  setAuthPassword,
  authConfirmPassword,
  setAuthConfirmPassword,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  serverOtpHint,
  setServerOtpHint,
  handleAuthSubmit,
}) => {
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const handleClose = () => {
    setAuthModalOpen(false);
    setServerOtpHint(null);
    setAcceptedLegal(false);
  };

  useEffect(() => {
    setAcceptedLegal(false);
  }, [authMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authModalOpen]);

  const onFormSubmit = (e: React.FormEvent) => {
    if (authMode === "register" && !acceptedLegal) {
      e.preventDefault();
      return;
    }
    handleAuthSubmit(e);
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="fixed inset-0 bg-stone-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="bg-[var(--pw-paper)] text-[var(--pw-ink)] border border-[var(--pw-border-strong)] rounded-2xl w-full max-w-md p-7 sm:p-8 shadow-2xl relative overflow-hidden max-h-[92vh] overflow-y-auto"
            id="auth-modal"
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] p-1 rounded-lg hover:bg-[var(--pw-surface-hover)] transition-colors cursor-pointer"
              id="close-auth-modal-btn"
              aria-label="Fechar modal de autenticação"
            >
              <XCircle className="w-6 h-6" />
            </button>

            <div className="text-center mb-7 mt-2 space-y-2.5">
              <h3 className="font-[family-name:var(--font-editorial)] text-3xl font-bold text-[var(--pw-ink)] tracking-tight">
                {authMode === "login" && "Acesse sua Conta"}
                {authMode === "register" && "Crie sua Conta"}
                {authMode === "forgot" && "Recuperar Acesso"}
                {authMode === "reset" && "Nova Senha"}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--pw-ink-muted)] font-medium max-w-[290px] mx-auto leading-relaxed">
                {authMode === "login" &&
                  "Entre para salvar suas fichas de estudo e manter seu histórico."}
                {authMode === "register" &&
                  "Cadastre-se grátis para recursos de formatação inteligente."}
                {authMode === "forgot" &&
                  "Forneça seu e-mail. Enviaremos um código OTP de 6 dígitos."}
                {authMode === "reset" &&
                  "Insira o código de 6 dígitos e sua nova senha."}
              </p>
            </div>

            <form onSubmit={onFormSubmit} className="space-y-4">
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--pw-ink)] mb-1.5">
                    Nome de Usuário
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl py-2.5 pl-11 pr-4 text-sm font-medium text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors"
                      placeholder="Ex: João da Silva"
                      id="auth-username-input"
                    />
                    <User className="w-4 h-4 text-[var(--pw-ink-subtle)] absolute left-4 top-3" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[var(--pw-ink)] mb-1.5">
                  Endereço de E-mail
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl py-2.5 pl-11 pr-4 text-sm font-medium text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors"
                    placeholder="seu-email@provedor.com"
                    id="auth-email-input"
                  />
                  <Mail className="w-4 h-4 text-[var(--pw-ink-subtle)] absolute left-4 top-3" />
                </div>
              </div>

              {authMode === "reset" && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--pw-ink)] mb-1.5">
                    Código de Verificação
                  </label>
                  <input
                    type="text"
                    required
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                    className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl py-2.5 px-4 text-lg text-[var(--pw-ink)] text-center font-bold tracking-[0.3em] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors uppercase"
                    placeholder="000000"
                    maxLength={6}
                    id="auth-otp-code-input"
                  />
                </div>
              )}

              {(authMode === "login" ||
                authMode === "register" ||
                authMode === "reset") && (
                <div>
                  <div className="flex justify-between items-end mb-1.5">
                    <label className="block text-xs font-semibold text-[var(--pw-ink)]">
                      {authMode === "reset" ? "Nova Senha" : "Senha"}
                    </label>
                    {authMode === "login" && (
                      <button
                        type="button"
                        onClick={() => setAuthMode("forgot")}
                        className="text-xs font-semibold text-[var(--pw-ink-muted)] hover:text-[var(--pw-accent)] transition-colors cursor-pointer"
                      >
                        Esqueceu a senha?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl py-2.5 pl-11 pr-11 text-sm font-medium text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors"
                      placeholder="••••••••"
                      id="auth-password-input"
                    />
                    <Lock className="w-4 h-4 text-[var(--pw-ink-subtle)] absolute left-4 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3 text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] focus:outline-none cursor-pointer transition-colors"
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {authMode === "reset" && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--pw-ink)] mb-1.5">
                    Confirme a Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      className="w-full bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl py-2.5 pl-11 pr-11 text-sm font-medium text-[var(--pw-ink)] placeholder-[var(--pw-ink-subtle)] focus:outline-none transition-colors"
                      placeholder="••••••••"
                      id="auth-confirm-password-input"
                    />
                    <Lock className="w-4 h-4 text-[var(--pw-ink-subtle)] absolute left-4 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-3 text-[var(--pw-ink-subtle)] hover:text-[var(--pw-ink)] focus:outline-none cursor-pointer transition-colors"
                      aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {authMode === "register" && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)] text-xs text-[var(--pw-ink-muted)] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={acceptedLegal}
                    onChange={(e) => setAcceptedLegal(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[var(--pw-accent)] shrink-0 cursor-pointer"
                    id="auth-accept-legal-checkbox"
                  />
                  <span>
                    Li e concordo com os{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent("open-terms"));
                      }}
                      className="font-semibold underline text-[var(--pw-ink)] hover:text-[var(--pw-accent)] cursor-pointer"
                    >
                      Termos de Uso
                    </button>{" "}
                    e a{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent("open-privacy-policy"));
                      }}
                      className="font-semibold underline text-[var(--pw-ink)] hover:text-[var(--pw-accent)] cursor-pointer"
                    >
                      Política de Privacidade (LGPD)
                    </button>
                    .
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={authMode === "register" && !acceptedLegal}
                className="w-full py-3.5 px-4 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer mt-2 flex items-center justify-center gap-2 shadow-xs"
                id="submit-auth-btn"
              >
                {authMode === "login" && "Entrar na Conta"}
                {authMode === "register" && "Criar minha Conta"}
                {authMode === "forgot" && "Solicitar Código"}
                {authMode === "reset" && "Redefinir minha Senha"}
                <ChevronRight className="w-4 h-4" />
              </button>

              {authMode !== "register" && (
                <p className="text-[11px] text-[var(--pw-ink-subtle)] text-center mt-2 leading-relaxed">
                  Consulte nossos{" "}
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("open-terms"))}
                    className="font-semibold underline text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                  >
                    Termos de Uso
                  </button>{" "}
                  e{" "}
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("open-privacy-policy"))}
                    className="font-semibold underline text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                  >
                    Política de Privacidade
                  </button>
                  .
                </p>
              )}
            </form>

            {serverOtpHint && (
              <div className="mt-5 p-4 bg-[var(--pw-surface)] border border-[var(--pw-border)] rounded-xl text-xs leading-relaxed text-[var(--pw-ink)] font-semibold">
                {serverOtpHint}
              </div>
            )}

            <div className="mt-7 pt-5 border-t border-[var(--pw-border)] text-center">
              {authMode === "login" && (
                <p className="text-sm font-medium text-[var(--pw-ink-muted)]">
                  Não possui uma conta?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthMode("register")}
                    className="font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                  >
                    Cadastre-se
                  </button>
                </p>
              )}
              {authMode === "register" && (
                <p className="text-sm font-medium text-[var(--pw-ink-muted)]">
                  Já possui registro?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className="font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                  >
                    Faça seu login
                  </button>
                </p>
              )}
              {(authMode === "forgot" || authMode === "reset") && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setServerOtpHint(null);
                  }}
                  className="text-sm font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                >
                  Voltar para o Login
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
