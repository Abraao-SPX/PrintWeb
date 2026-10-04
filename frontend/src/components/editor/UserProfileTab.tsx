/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { motion } from "motion/react";
import {
  CheckCircle,
  AlertCircle,
  Moon,
  Sun,
  Trash2,
  LogOut,
  Crown
} from "lucide-react";
import { Link } from "react-router-dom";

interface UserProfileTabProps {
  userProfile: any;
  username: string | null;
  userEmail: string | null;
  handleRequestVerification: () => void;
  verificationInput: string;
  setVerificationInput: (input: string) => void;
  handleVerifyCode: () => void;
  isAppDarkMode: boolean;
  setIsAppDarkMode: (dark: boolean) => void;
  handleDeleteAccount: () => void;
  handleLogoutLocal: () => void;
}

export const UserProfileTab: React.FC<UserProfileTabProps> = ({
  userProfile,
  username,
  userEmail,
  handleRequestVerification,
  verificationInput,
  setVerificationInput,
  handleVerifyCode,
  isAppDarkMode,
  setIsAppDarkMode,
  handleDeleteAccount,
  handleLogoutLocal,
}) => {
  return (
    <motion.div
      key="profile-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="h-full flex flex-col p-4 sm:p-6 overflow-y-auto space-y-6"
    >
      <div className="max-w-xl mx-auto w-full space-y-8 py-2 sm:py-6">
        <div className="space-y-3">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tighter">
            Seu Perfil
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            Gerencie suas informações e verifique sua conta.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-lg space-y-8">
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-900 font-medium mb-2">
                Usuário
              </label>
              <div className="text-sm font-bold text-slate-900 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                {userProfile?.username || username}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-900 font-medium mb-2">
                E-mail
              </label>
              <div className="text-sm font-bold text-slate-900 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                {userProfile?.email || userEmail}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-900 font-medium mb-2">
                Status da Conta
              </label>
              <div className="flex items-center gap-3">
                {userProfile?.emailVerified || userProfile?.role === "admin" ? (
                  <div className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-100 text-emerald-900 border-2 border-emerald-900 rounded-lg text-xs font-bold shadow-[2px_2px_0px_#064e3b]">
                    <CheckCircle className="w-4 h-4" />
                    {userProfile?.role === "admin" ? "Administrador (Acesso Total Liberado)" : "E-mail Verificado (Acesso Liberado)"}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg text-xs font-bold shadow-sm">
                    <AlertCircle className="w-4 h-4" />
                    E-mail Não Verificado
                  </div>
                )}
              </div>
            </div>
          </div>

          {!userProfile?.emailVerified && userProfile?.role !== "admin" && (
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <p className="text-sm text-slate-600 font-bold">
                Verifique seu e-mail para utilizar o gerador de IA.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleRequestVerification}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg border border-slate-200 shadow-[2px_2px_0px_#cbd5e1] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#cbd5e1] transition-all cursor-pointer"
                >
                  Enviar Código
                </button>
                <input
                  type="text"
                  value={verificationInput}
                  onChange={(e) => setVerificationInput(e.target.value)}
                  placeholder="Código recebido"
                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:shadow-sm transition-all"
                />
                <button
                  onClick={handleVerifyCode}
                  disabled={!verificationInput}
                  className="px-4 py-2 bg-yellow-300 hover:bg-yellow-400 disabled:opacity-50 text-slate-900 text-xs font-bold border border-slate-200 rounded-lg shadow-sm hover:-translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
                >
                  Verificar
                </button>
              </div>
            </div>
          )}

          {!userProfile?.isPremium ? (
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                <Crown className="w-8 h-8 text-indigo-500 mb-3" />
                <h3 className="text-lg font-bold text-slate-900 mb-1">Upgrade para Premium</h3>
                <Link
                  to="/planos"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md w-full text-center block transition-colors cursor-pointer"
                >
                  Conhecer Planos
                </Link>
              </div>
            </div>
          ) : (
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 shadow-sm relative overflow-hidden">
                <div className="absolute -right-4 -top-4 text-amber-500/10">
                  <Crown className="w-24 h-24" />
                </div>
                <Crown className="w-8 h-8 text-amber-500 mb-3 relative z-10" />
                <h3 className="text-lg font-bold text-slate-900 mb-1 relative z-10">Plano Premium Ativo</h3>
                {userProfile.subscriptionExpiresAt ? (
                  <p className="text-sm text-slate-700 text-center font-medium relative z-10 bg-amber-100/50 px-3 py-1 rounded-full border border-amber-200">
                    Válido até: <span className="font-bold">{new Date(userProfile.subscriptionExpiresAt).toLocaleDateString('pt-BR')}</span>
                  </p>
                ) : (
                  <p className="text-sm text-slate-700 text-center font-medium relative z-10">Você possui uma assinatura Premium ilimitada.</p>
                )}
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Aparência do Aplicativo
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Alterne entre o tema claro e escuro.
                </p>
              </div>
              <button
                onClick={() => setIsAppDarkMode(!isAppDarkMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 cursor-pointer ${
                  isAppDarkMode ? "bg-slate-900" : "bg-slate-200"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isAppDarkMode ? "translate-x-6" : "translate-x-1"
                  } flex items-center justify-center`}
                >
                  {isAppDarkMode ? (
                    <Moon className="h-3 w-3 text-slate-900" />
                  ) : (
                    <Sun className="h-3 w-3 text-amber-500" />
                  )}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-between">
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 px-4 py-2 bg-white text-red-600 hover:bg-red-50 text-xs font-bold border-2 border-red-500 rounded-lg shadow-[2px_2px_0px_#ef4444] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#ef4444] transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Excluir Conta
            </button>
            <button
              onClick={handleLogoutLocal}
              className="flex items-center gap-2 px-4 py-2 bg-white text-rose-600 hover:bg-rose-50 text-xs font-bold border-2 border-rose-500 rounded-lg shadow-[2px_2px_0px_#f43f5e] hover:-translate-y-0.5 hover:shadow-[0px_0px_0px_#f43f5e] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair da Conta
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UserProfileTab;
