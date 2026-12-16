import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { LEGAL_POLICY_VERSION } from "../components/legal/LegalContent";

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  emailVerified: boolean;
  isPremium?: boolean;
  aiUsageCount?: number;
  subscriptionExpiresAt?: string | null;
}

export function useAuth(showToast: (msg: string, type: "success" | "error" | "info") => void) {
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  const isSharedInitial = typeof window !== "undefined" && (window.location.pathname.startsWith('/shared') || window.location.pathname.includes('/shared/'));
  const [showLanding, setShowLanding] = useState<boolean>(!isSharedInitial && !localStorage.getItem("printweb_token"));
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot" | "reset">("login");
  const [externalAIGuideOpen, setExternalAIGuideOpen] = useState<boolean>(false);
  
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authCode, setAuthCode] = useState<string>("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState<string>("");
  const [serverOtpHint, setServerOtpHint] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  
  const [verificationInput, setVerificationInput] = useState<string>("");

  const fetchProtectedProfile = async (sessionToken: string) => {
    try {
      const res = await fetch("/me", {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setIsAuthenticated(true);
        setUserEmail(data.email || "");
        setUsername(data.username || "Estudante");
        setUserProfile(data);
      } else {
        handleLogoutLocal();
      }
    } catch (err) {
      console.error("Error verifying profile:", err);
    }
  };

  const handleLogoutLocal = () => {
    localStorage.removeItem("printweb_token");
    localStorage.removeItem("printweb_refresh_token");
    setToken(null);
    setIsAuthenticated(false);
    setUserEmail("");
    setUsername("");
    setUserProfile(null);
    showToast("Sessão encerrada.", "info");
    setAuthModalOpen(false);
    setShowLanding(true);
  };

  const handleExportMyData = async () => {
    const activeToken = token || localStorage.getItem("printweb_token");
    if (!activeToken) {
      showToast("Faça login para exportar seus dados.", "error");
      return;
    }

    try {
      const res = await fetch("/api/lgpd/my-data", {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || "Não foi possível exportar seus dados.", "error");
        return;
      }

      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const link = document.createElement("a");
      link.href = url;
      link.download = `printweb-meus-dados-lgpd-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast("Seus dados (JSON) foram baixados com sucesso.", "success");
    } catch (err) {
      console.error("Erro ao exportar dados LGPD:", err);
      showToast("Erro de conexão ao exportar dados.", "error");
    }
  };

  const handleUpdateUsername = async (newUsername: string): Promise<boolean> => {
    const activeToken = token || localStorage.getItem("printweb_token");
    if (!activeToken) {
      showToast("Faça login para atualizar seus dados.", "error");
      return false;
    }

    const trimmed = newUsername.trim();
    if (trimmed.length < 2 || trimmed.length > 80) {
      showToast("O nome de usuário deve ter entre 2 e 80 caracteres.", "error");
      return false;
    }

    try {
      const res = await fetch("/api/lgpd/my-data", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
        body: JSON.stringify({ username: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Erro ao atualizar nome de usuário.", "error");
        return false;
      }

      const updatedName = data.username || trimmed;
      setUsername(updatedName);
      setUserProfile((prev) => (prev ? { ...prev, username: updatedName } : prev));
      window.dispatchEvent(new CustomEvent("printweb_profile_updated"));
      showToast("Nome de usuário atualizado com sucesso.", "success");
      return true;
    } catch (err) {
      console.error("Erro ao atualizar usuário LGPD:", err);
      showToast("Erro de conexão ao atualizar dados.", "error");
      return false;
    }
  };

  const handleDeleteAccount = async () => {
    const activeToken = token || localStorage.getItem("printweb_token");
    if (!activeToken) return;

    try {
      const res = await fetch("/api/lgpd/my-data", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.ok) {
        localStorage.removeItem("printweb_draft_v1");
        localStorage.removeItem("printweb_local_draft");
        handleLogoutLocal();
        showToast(
          "Conta desativada e links compartilhados removidos. A anonimização irreversível ocorrerá em até 7 dias.",
          "success"
        );
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Erro ao excluir conta.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Erro de conexão ao excluir conta.", "error");
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === "login") {
        const res = await fetch("/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, password: authPassword }),
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem("printweb_token", data.accessToken);
          localStorage.setItem("printweb_refresh_token", data.refreshToken);
          setToken(data.accessToken);
          setIsAuthenticated(true);
          setAuthModalOpen(false);
          fetchProtectedProfile(data.accessToken);
          showToast("Bem-vindo de volta ao PrintWeb!", "success");
        } else {
          showToast(data.error || "Erro ao realizar login.", "error");
        }
      } else if (authMode === "register") {
        const res = await fetch("/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: authUsername,
            email: authEmail,
            password: authPassword,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem("printweb_token", data.accessToken);
          localStorage.setItem("printweb_refresh_token", data.refreshToken);
          setToken(data.accessToken);
          setIsAuthenticated(true);
          setAuthModalOpen(false);
          fetchProtectedProfile(data.accessToken);
          showToast("Cadastro realizado com sucesso!", "success");

          // Registra evidência do aceite dos Termos e Política de Privacidade (LGPD)
          fetch("/api/lgpd/consent", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${data.accessToken}`,
            },
            body: JSON.stringify({
              consentTypes: ["TERMS_OF_SERVICE", "PRIVACY_POLICY"],
              consentVersion: LEGAL_POLICY_VERSION,
            }),
          }).catch(() => {});
        } else {
          showToast(data.error || "Erro ao realizar cadastro.", "error");
        }
      } else if (authMode === "forgot") {
        const res = await fetch("/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail }),
        });
        const data = await res.json();
        if (res.ok) {
          setAuthMode("reset");
          showToast("Código enviado com sucesso!", "success");
          setServerOtpHint(
            "Para testes locais, o código de 6 dígitos foi enviado no terminal do servidor."
          );
        } else {
          showToast(data.error || "Erro ao processar solicitação.", "error");
        }
      } else if (authMode === "reset") {
        const res = await fetch("/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: authEmail,
            code: authCode,
            newPassword: authPassword,
            confirmPassword: authConfirmPassword,
          }),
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

  const handleRequestVerification = async () => {
    const activeToken = token || localStorage.getItem("printweb_token");
    if (!activeToken) return;
    try {
      const res = await fetch("/request-verification", {
        method: "POST",
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Código enviado!", "success");
        if (data.simulation && data.code) {
          setVerificationInput(data.code);
          showToast(`Modo Simulação: Código de teste ${data.code} preenchido automaticamente!`, "info");
        }
      } else {
        showToast(data.error || "Erro ao solicitar código", "error");
      }
    } catch (err) {
      showToast("Erro na comunicação com o servidor", "error");
    }
  };

  const handleVerifyCode = async () => {
    const activeToken = token || localStorage.getItem("printweb_token");
    if (!activeToken) return;
    try {
      const res = await fetch("/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
        body: JSON.stringify({ code: verificationInput }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "E-mail verificado!", "success");
        setVerificationInput("");
        await fetchProtectedProfile(activeToken);
        window.dispatchEvent(new CustomEvent('printweb_profile_updated'));
      } else {
        showToast(data.error || "Código inválido", "error");
      }
    } catch (err) {
      showToast("Erro ao verificar código", "error");
    }
  };

  useEffect(() => {
    const isSharedRoute = typeof window !== "undefined" && (window.location.pathname.startsWith('/shared') || window.location.pathname.includes('/shared/'));
    const savedToken = localStorage.getItem("printweb_token");
    if (savedToken) {
      setToken(savedToken);
      fetchProtectedProfile(savedToken);
    } else if (!isSharedRoute) {
      setAuthModalOpen(true);
    }

    const handleTokenRefreshed = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setToken(customEvent.detail);
      }
    };

    const handleUnauthorized = () => {
      handleLogoutLocal();
    };

    const handleProfileUpdated = () => {
      const currentToken = localStorage.getItem("printweb_token");
      if (currentToken) {
        fetchProtectedProfile(currentToken);
      }
    };

    window.addEventListener('printweb_token_refreshed', handleTokenRefreshed);
    window.addEventListener('printweb_unauthorized', handleUnauthorized);
    window.addEventListener('printweb_profile_updated', handleProfileUpdated);

    return () => {
      window.removeEventListener('printweb_token_refreshed', handleTokenRefreshed);
      window.removeEventListener('printweb_unauthorized', handleUnauthorized);
      window.removeEventListener('printweb_profile_updated', handleProfileUpdated);
    };
  }, []);

  return {
    token,
    isAuthenticated,
    username,
    userEmail,
    userProfile,
    showLanding,
    setShowLanding,
    authModalOpen,
    setAuthModalOpen,
    authMode,
    setAuthMode,
    externalAIGuideOpen,
    setExternalAIGuideOpen,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authUsername,
    setAuthUsername,
    authCode,
    setAuthCode,
    authConfirmPassword,
    setAuthConfirmPassword,
    serverOtpHint,
    setServerOtpHint,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    verificationInput,
    setVerificationInput,
    handleLogoutLocal,
    handleDeleteAccount,
    handleExportMyData,
    handleUpdateUsername,
    handleAuthSubmit,
    handleRequestVerification,
    handleVerifyCode,
    fetchProtectedProfile
  };
}
