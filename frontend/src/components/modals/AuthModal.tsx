import React, { useState } from 'react';
import { motion } from "motion/react";
import { User, Lock, Mail, Eye, EyeOff, XCircle, ChevronRight } from "lucide-react";
import { useAuth } from '../../contexts/AuthContext';
import { fetchWithAuth } from '../../services/api';

// Usaremos alert temporariamente se não tivermos um Toast global, 
// mas o ideal é criar/usar o context de Toast se existir
const showToast = (msg: string, type: string) => {
  if (type === 'error') console.error(msg);
  else console.log(msg);
  alert(msg); // Fallback até integrarmos o ToastContext, se necessário
};

export const AuthModal = () => {
  const { 
    isAuthenticated,
    authMode, setAuthMode,
    setAuthModalOpen,
    authEmail, setAuthEmail,
    serverOtpHint, setServerOtpHint,
    login
  } = useAuth();

  const [authPassword, setAuthPassword] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authCode, setAuthCode] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authTermsAccepted, setAuthTermsAccepted] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === "login") {
        const res = await fetchWithAuth("/login", {
          method: "POST",
          body: JSON.stringify({ email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (res.ok) {
          login();
          setAuthModalOpen(false);
          showToast("Bem-vindo de volta ao PrintWeb!", "success");
        } else {
          showToast(data.error || "Erro ao realizar login.", "error");
        }
      } else if (authMode === "register") {
        if (!authTermsAccepted) {
          showToast("Você precisa aceitar a Política de Privacidade e os Termos de Uso.", "error");
          return;
        }
        const res = await fetchWithAuth("/register", {
          method: "POST",
          body: JSON.stringify({ username: authUsername, email: authEmail, password: authPassword })
        });
        const data = await res.json();
        if (res.ok) {
          login();
          setAuthModalOpen(false);
          showToast("Cadastro realizado com sucesso!", "success");
        } else {
          showToast(data.error || "Erro ao realizar cadastro.", "error");
        }
      } else if (authMode === "forgot") {
        const res = await fetchWithAuth("/forgot-password", {
          method: "POST",
          body: JSON.stringify({ email: authEmail })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthMode("reset");
          showToast("Código enviado com sucesso!", "success");
          setServerOtpHint("Para testes locais, o código de 6 dígitos foi enviado no terminal do servidor.");
        } else {
          showToast(data.error || "Erro ao processar solicitação.", "error");
        }
      } else if (authMode === "reset") {
        const res = await fetchWithAuth("/reset-password", {
          method: "POST",
          body: JSON.stringify({
            email: authEmail,
            code: authCode,
            newPassword: authPassword,
            confirmPassword: authConfirmPassword
          })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthMode("login");
          setServerOtpHint(null);
          showToast("Senha redefinida com sucesso! Faça seu login.", "success");
        } else {
          showToast(data.error || "Erro ao redefinir senha.", "error");
        }
      }
    } catch (err) {
      console.error("Auth action error:", err);
      showToast("Falha ao comunicar com o servidor.", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-8 shadow-lg relative overflow-hidden"
        id="auth-modal"
      >
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-slate-50/50 backdrop-blur-sm rotate-2"></div>

        {isAuthenticated && (
          <button
            onClick={() => {
              setAuthModalOpen(false);
              setServerOtpHint(null);
            }}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 p-1 transition-colors cursor-pointer"
            id="close-auth-modal-btn"
          >
            <XCircle className="w-6 h-6" />
          </button>
        )}

        <div className="text-center mb-8 mt-2 space-y-3">
          <h3 className="text-3xl font-bold text-slate-900 tracking-tighter">
            {authMode === "login" && "Acesse sua Conta"}
            {authMode === "register" && "Crie sua Conta"}
            {authMode === "forgot" && "Recuperar Acesso"}
            {authMode === "reset" && "Nova Senha"}
          </h3>
          <p className="text-sm text-slate-600 font-medium max-w-[280px] mx-auto leading-relaxed">
            {authMode === "login" && "Entre para salvar suas fichas de estudo e manter seu histórico."}
            {authMode === "register" && "Cadastre-se grátis para recursos de formatação inteligente."}
            {authMode === "forgot" && "Forneça seu e-mail. Enviaremos um código OTP de 6 dígitos."}
            {authMode === "reset" && "Insira o código de 6 dígitos e sua nova senha."}
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          {authMode === "register" && (
            <div>
              <label className="block text-xs font-bold font-medium text-slate-900 mb-2">Nome de Usuário</label>
              <div className="relative">
                <input
                  type="text" required
                  value={authUsername} onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                  placeholder="Ex: João da Silva"
                />
                <User className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold font-medium text-slate-900 mb-2">Endereço de E-mail</label>
            <div className="relative">
              <input
                type="email" required
                value={authEmail} onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-0 focus:shadow-md transition-all"
                placeholder="seu-email@provedor.com"
              />
              <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
            </div>
          </div>

          {authMode === "reset" && (
            <div>
              <label className="block text-xs font-bold font-medium text-slate-900 mb-2">Código de Verificação</label>
              <input
                type="text" required maxLength={6}
                value={authCode} onChange={(e) => setAuthCode(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-3 px-4 text-lg text-slate-900 text-center font-bold tracking-[0.3em] uppercase transition-all"
                placeholder="000000"
              />
            </div>
          )}

          {(authMode === "login" || authMode === "register" || authMode === "reset") && (
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="block text-xs font-bold font-medium text-slate-900">
                  {authMode === "reset" ? "Nova Senha" : "Senha"}
                </label>
                {authMode === "login" && (
                  <button type="button" onClick={() => setAuthMode("forgot")} className="text-xs font-bold text-slate-500 hover:text-slate-900 underline">
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} required
                  value={authPassword} onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium transition-all"
                  placeholder="••••••••"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3 text-slate-400 hover:text-slate-900">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {authMode === "reset" && (
            <div>
              <label className="block text-xs font-bold font-medium text-slate-900 mb-2">Confirme a Nova Senha</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"} required
                  value={authConfirmPassword} onChange={(e) => setAuthConfirmPassword(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-11 pr-11 text-sm font-medium transition-all"
                  placeholder="••••••••"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-3 text-slate-400 hover:text-slate-900">
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {authMode === "register" && (
            <div className="flex items-start gap-2 mt-4">
              <input
                type="checkbox"
                id="terms-checkbox"
                checked={authTermsAccepted}
                onChange={(e) => setAuthTermsAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
              />
              <label htmlFor="terms-checkbox" className="text-xs text-slate-600 leading-relaxed font-medium">
                Ao enviar, você concorda com nossa <a href="/privacy" className="text-sky-600 underline font-bold" target="_blank">Política de Privacidade</a> e <a href="/terms" className="text-sky-600 underline font-bold" target="_blank">Termos de Uso</a>.
              </label>
            </div>
          )}

          <button type="submit" className="w-full py-4 px-4 bg-slate-900 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-all shadow-[4px_4px_0px_#cbd5e1] hover:shadow-[2px_2px_0px_#cbd5e1]">
            {authMode === "login" && "Entrar na Conta"}
            {authMode === "register" && "Criar minha Conta"}
            {authMode === "forgot" && "Solicitar Código"}
            {authMode === "reset" && "Redefinir minha Senha"}
            <ChevronRight className="w-4 h-4" />
          </button>
        </form>

        {serverOtpHint && (
          <div className="mt-5 p-4 bg-slate-100 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-900 font-bold shadow-sm">
            {serverOtpHint}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          {authMode === "login" && (
            <p className="text-sm font-medium text-slate-600">Não possui uma conta? <button onClick={() => setAuthMode("register")} className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300">Cadastre-se</button></p>
          )}
          {authMode === "register" && (
            <p className="text-sm font-medium text-slate-600">Já possui registro? <button onClick={() => setAuthMode("login")} className="font-bold text-slate-900 underline decoration-2 decoration-yellow-300">Faça seu login</button></p>
          )}
          {(authMode === "forgot" || authMode === "reset") && (
            <button onClick={() => { setAuthMode("login"); setServerOtpHint(null); }} className="text-sm font-bold text-slate-900 underline decoration-2 decoration-yellow-300">Voltar para o Login</button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
