/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle,
  AlertCircle,
  Moon,
  Sun,
  Trash2,
  LogOut,
  Crown,
  Download,
  ShieldCheck,
  SlidersHorizontal,
  FileText,
  Pencil,
  Check,
  X,
  AlertTriangle
} from "lucide-react";
import { Link } from "react-router-dom";
import { DPO_EMAIL } from "../legal/LegalContent";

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
  handleDeleteAccount: () => Promise<void> | void;
  handleExportMyData?: () => Promise<void> | void;
  handleUpdateUsername?: (newUsername: string) => Promise<boolean>;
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
  handleExportMyData,
  handleUpdateUsername,
  handleLogoutLocal,
}) => {
  const currentUsername = userProfile?.username || username || "";
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(currentUsername);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  useEffect(() => {
    setNameInput(currentUsername);
  }, [currentUsername]);

  useEffect(() => {
    if (!deleteModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeletingAccount) {
        setDeleteModalOpen(false);
        setDeleteConfirmText("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteModalOpen, isDeletingAccount]);

  const onSaveUsername = async () => {
    if (!handleUpdateUsername) return;
    setIsSavingName(true);
    try {
      const ok = await handleUpdateUsername(nameInput);
      if (ok) {
        setIsEditingName(false);
      }
    } finally {
      setIsSavingName(false);
    }
  };

  const onExportData = async () => {
    if (!handleExportMyData) return;
    setIsExporting(true);
    try {
      await handleExportMyData();
    } finally {
      setIsExporting(false);
    }
  };

  const onConfirmDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== "EXCLUIR") return;
    setIsDeletingAccount(true);
    try {
      await handleDeleteAccount();
      setDeleteModalOpen(false);
      setDeleteConfirmText("");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <motion.div
      key="profile-tab"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.15 }}
      className="h-full overflow-y-auto p-4 sm:p-8 bg-[var(--pw-canvas)]"
    >
      <div className="max-w-xl mx-auto w-full space-y-6 py-2">
        <div className="space-y-1.5">
          <h2 className="font-[family-name:var(--font-editorial)] text-3xl font-bold text-[var(--pw-ink)] tracking-tight">
            Seu Perfil
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pw-ink-muted)]">
            Gerencie sua conta, verificação de e-mail, preferências de leitura e direitos LGPD.
          </p>
        </div>

        <div className="bg-[var(--pw-paper)] border border-[var(--pw-border)] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-semibold text-[var(--pw-ink-muted)]">
                  Usuário
                </label>
                {handleUpdateUsername && !isEditingName && (
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(currentUsername);
                      setIsEditingName(true);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--pw-accent)] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    Editar
                  </button>
                )}
              </div>

              {isEditingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    className="flex-1 min-w-0 text-sm font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] px-3 py-2 rounded-xl border border-[var(--pw-accent)] focus:outline-none"
                    aria-label="Novo nome de usuário"
                  />
                  <button
                    type="button"
                    onClick={onSaveUsername}
                    disabled={isSavingName}
                    title="Salvar nome"
                    aria-label="Salvar nome"
                    className="p-2 rounded-xl bg-[var(--pw-cta)] text-[var(--pw-cta-text)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingName(false);
                      setNameInput(currentUsername);
                    }}
                    disabled={isSavingName}
                    title="Cancelar edição"
                    aria-label="Cancelar edição"
                    className="p-2 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)] text-[var(--pw-ink-muted)] hover:text-[var(--pw-ink)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="text-sm font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] px-3.5 py-2.5 rounded-xl border border-[var(--pw-border)] truncate">
                  {currentUsername}
                </div>
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--pw-ink-muted)] mb-1.5">
                E-mail
              </label>
              <div className="text-sm font-semibold text-[var(--pw-ink)] bg-[var(--pw-surface)] px-3.5 py-2.5 rounded-xl border border-[var(--pw-border)] truncate">
                {userProfile?.email || userEmail}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--pw-ink-muted)] mb-1.5">
              Status da Conta
            </label>
            {userProfile?.emailVerified || userProfile?.role === "admin" ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-full text-xs font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                {userProfile?.role === "admin"
                  ? "Administrador (Acesso Total)"
                  : "E-mail Verificado"}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] border border-[var(--pw-accent)]/25 rounded-full text-xs font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                E-mail Não Verificado
              </div>
            )}
          </div>

          {!userProfile?.emailVerified && userProfile?.role !== "admin" && (
            <div className="pt-5 border-t border-[var(--pw-border)] space-y-3">
              <p className="text-xs font-semibold text-[var(--pw-ink)]">
                Verifique seu e-mail para liberar o assistente de IA.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRequestVerification}
                  className="px-3.5 py-2 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Enviar Código
                </button>
                <input
                  type="text"
                  value={verificationInput}
                  onChange={(e) => setVerificationInput(e.target.value)}
                  placeholder="Código recebido"
                  className="flex-1 min-w-[140px] px-3 py-2 bg-[var(--pw-surface)] border border-[var(--pw-border)] focus:border-[var(--pw-accent)] rounded-xl text-xs text-[var(--pw-ink)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyCode}
                  disabled={!verificationInput}
                  className="px-3.5 py-2 bg-[var(--pw-accent)] text-[#FFFDF9] disabled:opacity-50 text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Verificar
                </button>
              </div>
            </div>
          )}

          {/* Assinatura */}
          <div className="pt-5 border-t border-[var(--pw-border)]">
            {!userProfile?.isPremium ? (
              <div className="p-5 bg-[var(--pw-surface)] rounded-xl border border-[var(--pw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--pw-accent-soft)] text-[var(--pw-accent)] flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--pw-ink)]">Upgrade para Premium</h3>
                    <p className="text-xs text-[var(--pw-ink-muted)]">
                      Remova marcas d&apos;água e libere gerações avançadas.
                    </p>
                  </div>
                </div>
                <Link
                  to="/planos"
                  className="px-4 py-2 bg-[var(--pw-cta)] text-[var(--pw-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity shrink-0"
                >
                  Conhecer Planos
                </Link>
              </div>
            ) : (
              <div className="p-5 bg-[var(--pw-accent-soft)]/50 rounded-xl border border-[var(--pw-accent)]/30 flex items-center gap-3">
                <Crown className="w-6 h-6 text-[var(--pw-accent)] shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-[var(--pw-ink)]">Plano Premium Ativo</h3>
                  <p className="text-xs text-[var(--pw-ink-muted)]">
                    {userProfile.subscriptionExpiresAt
                      ? `Válido até ${new Date(userProfile.subscriptionExpiresAt).toLocaleDateString("pt-BR")}`
                      : "Você possui uma assinatura Premium ilimitada."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Aparência */}
          <div className="pt-5 border-t border-[var(--pw-border)] flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--pw-ink)]">
                Aparência do Aplicativo
              </h3>
              <p className="text-xs text-[var(--pw-ink-muted)] mt-0.5">
                Alterne entre Papel &amp; Tinta (Claro) e Carvão Quente (Escuro).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAppDarkMode(!isAppDarkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                isAppDarkMode ? "bg-[var(--pw-accent)]" : "bg-[var(--pw-border-strong)]"
              }`}
              aria-label="Alternar modo escuro"
            >
              <span
                className={`inline-flex h-4 w-4 transform rounded-full bg-[#FFFDF9] transition-transform items-center justify-center ${
                  isAppDarkMode ? "translate-x-6" : "translate-x-1"
                }`}
              >
                {isAppDarkMode ? (
                  <Moon className="h-2.5 w-2.5 text-[#1C1917]" />
                ) : (
                  <Sun className="h-2.5 w-2.5 text-[#C2592B]" />
                )}
              </span>
            </button>
          </div>

          {/* Privacidade e Seus Dados (LGPD) */}
          <div className="pt-5 border-t border-[var(--pw-border)] space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--pw-ink)] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--pw-accent)]" />
                Privacidade e Seus Dados (LGPD)
              </h3>
              <p className="text-xs text-[var(--pw-ink-muted)] mt-0.5">
                Exerça seus direitos de portabilidade, consentimento e transparência previstos no Art. 18 da LGPD.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {handleExportMyData && (
                <button
                  type="button"
                  onClick={onExportData}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] text-xs font-semibold border border-[var(--pw-border-strong)] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                  {isExporting ? "Exportando..." : "Baixar Meus Dados (JSON)"}
                </button>
              )}

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-cookie-preferences"))}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--pw-surface)] hover:bg-[var(--pw-surface-hover)] text-[var(--pw-ink)] text-xs font-semibold border border-[var(--pw-border-strong)] rounded-xl transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--pw-accent)]" />
                Preferências de Cookies
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--pw-ink-muted)] pt-1">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-privacy-policy"))}
                className="inline-flex items-center gap-1 hover:text-[var(--pw-ink)] hover:underline cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-[var(--pw-accent)]" />
                Política de Privacidade
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-terms"))}
                className="inline-flex items-center gap-1 hover:text-[var(--pw-ink)] hover:underline cursor-pointer"
              >
                <FileText className="w-3 h-3 text-[var(--pw-accent)]" />
                Termos de Uso
              </button>
              <a
                href={`mailto:${DPO_EMAIL}`}
                className="hover:text-[var(--pw-ink)] hover:underline"
              >
                DPO: {DPO_EMAIL}
              </a>
            </div>
          </div>

          {/* Ações da Conta */}
          <div className="pt-5 border-t border-[var(--pw-border)] flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText("");
                setDeleteModalOpen(true);
              }}
              className="flex items-center gap-2 px-3.5 py-2 bg-[var(--pw-surface)] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold border border-rose-500/30 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Excluir Conta
            </button>
            <button
              type="button"
              onClick={handleLogoutLocal}
              className="flex items-center gap-2 px-3.5 py-2 bg-[var(--pw-surface)] text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] text-xs font-semibold border border-[var(--pw-border-strong)] rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair da Conta
            </button>
          </div>
        </div>
      </div>

      {/* Modal Defensivo de Exclusão de Conta (LGPD) */}
      <AnimatePresence>
        {deleteModalOpen && (
          <div
            className="fixed inset-0 bg-stone-950/55 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isDeletingAccount) {
                setDeleteModalOpen(false);
                setDeleteConfirmText("");
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-lgpd-title"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              transition={{ duration: 0.16 }}
              className="bg-[var(--pw-paper)] text-[var(--pw-ink)] border border-[var(--pw-border-strong)] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 relative"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3
                    id="delete-account-lgpd-title"
                    className="font-[family-name:var(--font-editorial)] text-xl font-bold text-[var(--pw-ink)]"
                  >
                    Excluir Conta (LGPD)
                  </h3>
                  <p className="text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                    Ao confirmar a exclusão:
                  </p>
                </div>
              </div>

              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[var(--pw-ink-muted)] leading-relaxed">
                <li>
                  Todos os seus links públicos compartilhados (<code className="text-[11px]">/shared/...</code>) serão
                  despublicados imediatamente.
                </li>
                <li>Sua conta será desativada na hora.</li>
                <li>
                  Seus dados pessoais serão anonimizados de forma irreversível automaticamente em até{" "}
                  <strong className="text-[var(--pw-ink)]">7 dias</strong>.
                </li>
              </ul>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[var(--pw-ink)]">
                  Digite <span className="font-mono text-rose-600 dark:text-rose-400">EXCLUIR</span> para confirmar:
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="EXCLUIR"
                  className="w-full px-3.5 py-2 text-sm bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] focus:border-rose-500 rounded-xl text-[var(--pw-ink)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setDeleteConfirmText("");
                  }}
                  disabled={isDeletingAccount}
                  className="px-4 py-2 text-xs font-semibold bg-[var(--pw-surface)] border border-[var(--pw-border-strong)] text-[var(--pw-ink)] hover:bg-[var(--pw-surface-hover)] rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={onConfirmDeleteAccount}
                  disabled={deleteConfirmText.trim().toUpperCase() !== "EXCLUIR" || isDeletingAccount}
                  className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-500 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isDeletingAccount ? "Excluindo..." : "Confirmar Exclusão"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default UserProfileTab;
