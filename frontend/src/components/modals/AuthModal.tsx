/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect } from "react";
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
  const handleClose = () => {
    setAuthModalOpen(false);
    setServerOtpHint(null);
  };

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

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-8 shadow-lg relative overflow-hidden"
            id="auth-modal"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-slate-50/50 backdrop-blur-sm rotate-2"></div>

            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 p-1 transition-colors cursor-pointer"
              id="close-auth-modal-btn"
              aria-label="Fechar modal de autenticação"
            >
              <XCircle className="w-6 h-6" />
            </button>

            <div className="text-center mb-8 mt-2 space-y-3">
              <h3 className="text-3xl font-bold text-slate-900 tracking-tighter">
                {authMode === "login" && "Acesse sua Conta"}
                {authMode === "register" && "Crie sua Conta"}
                {authMode === "forgot" && "Recuperar Acesso"}
                {authMode === "reset" && "Nova Senha"}
              </h3>
              <p className="text-sm text-slate-600 font-medium max-w-[280px] mx-auto leading-relaxed">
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

            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                    Nome de Usuário
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                      placeholder="Ex: João da Silva"
                      id="auth-username-input"
                    />
                    <User className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                  Endereço de E-mail
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                    placeholder="seu-email@provedor.com"
                    id="auth-email-input"
                  />
                  <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                </div>
              </div>

              {authMode === "reset" && (
                <div>
                  <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                    Código de Verificação
                  </label>
                  <input
                    type="text"
                    required
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-3 px-4 text-lg text-slate-900 text-center font-bold tracking-[0.3em] placeholder-slate-300 focus:outline-none focus:ring-0 focus:shadow-md transition-all uppercase"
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
                  <div className="flex justify-between items-end mb-2">
                    <label className="block text-xs font-bold font-medium text-slate-900">
                      {authMode === "reset" ? "Nova Senha" : "Senha"}
                    </label>
                    {authMode === "login" && (
                      <button
                        type="button"
                        onClick={() => setAuthMode("forgot")}
                        className="text-xs font-bold text-slate-500 hover:text-slate-900 underline decoration-2 decoration-transparent hover:decoration-yellow-300 transition-all cursor-pointer"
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
                      className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                      placeholder="••••••••"
                      id="auth-password-input"
                    />
                    <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3 text-slate-400 hover:text-slate-900 focus:outline-none cursor-pointer transition-colors"
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {authMode === "reset" && (
                <div>
                  <label className="block text-xs font-bold font-medium text-slate-900 mb-2">
                    Confirme a Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                      placeholder="••••••••"
                      id="auth-confirm-password-input"
                    />
                    <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-3 text-slate-400 hover:text-slate-900 focus:outline-none cursor-pointer transition-colors"
                      aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 px-4 bg-slate-900 text-white text-sm font-bold rounded-xl shadow-[4px_4px_0px_#cbd5e1] hover:shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 transition-all cursor-pointer mt-4 flex items-center justify-center gap-2"
                id="submit-auth-btn"
              >
                {authMode === "login" && "Entrar na Conta"}
                {authMode === "register" && "Criar minha Conta"}
                {authMode === "forgot" && "Solicitar Código"}
                {authMode === "reset" && "Redefinir minha Senha"}
                <ChevronRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-slate-500 text-center mt-3 leading-relaxed">
                Ao continuar você concorda com nossos{" "}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-terms"))}
                  className="font-bold underline text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Termos de Uso
                </button>{" "}
                e{" "}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-privacy-policy"))}
                  className="font-bold underline text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Política de Privacidade
                </button>
                .
              </p>
            </form>

            {serverOtpHint && (
              <div className="mt-5 p-4 bg-slate-100 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-900 font-bold shadow-sm">
                {serverOtpHint}
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              {authMode === "login" && (
                <p className="text-sm font-medium text-slate-600">
                  Não possui uma conta?{" "}
                  <button
                    onClick={() => setAuthMode("register")}
                    className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
                  >
                    Cadastre-se
                  </button>
                </p>
              )}
              {authMode === "register" && (
                <p className="text-sm font-medium text-slate-600">
                  Já possui registro?{" "}
                  <button
                    onClick={() => setAuthMode("login")}
                    className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
                  >
                    Faça seu login
                  </button>
                </p>
              )}
              {(authMode === "forgot" || authMode === "reset") && (
                <button
                  onClick={() => {
                    setAuthMode("login");
                    setServerOtpHint(null);
                  }}
                  className="text-sm font-bold text-slate-900 underline decoration-2 decoration-yellow-300 hover:bg-yellow-300 transition-colors cursor-pointer px-1"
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
