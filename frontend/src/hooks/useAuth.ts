import { useState, useEffect } from "react";
import type { FormEvent } from "react";

export function useAuth(showToast: (msg: string, type: "success" | "error" | "info") => void) {
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userProfile, setUserProfile] = useState<{ id: number; username: string; email: string; role: string; emailVerified: boolean } | null>(null);
  
  const [showLanding, setShowLanding] = useState<boolean>(!localStorage.getItem("printweb_token"));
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
    showToast("Sessão encerrada.", "info");
    setAuthModalOpen(false);
    setShowLanding(true);
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "ATENÇÃO! Esta ação não pode ser desfeita. Tem certeza que deseja excluir sua conta e todos os seus dados permanentemente?"
      )
    ) {
      return;
    }

    try {
      const res = await fetch("/api/lgpd/my-data", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Conta excluída com sucesso. Lamentamos ver você partir.", "success");
        handleLogoutLocal();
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
    if (!token) return;
    try {
      const res = await fetch("/request-verification", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Código enviado!", "success");
      } else {
        showToast(data.error || "Erro ao solicitar código", "error");
      }
    } catch (err) {
      showToast("Erro na comunicação com o servidor", "error");
    }
  };

  const handleVerifyCode = async () => {
    if (!token) return;
    try {
      const res = await fetch("/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: verificationInput }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "E-mail verificado!", "success");
        setVerificationInput("");
        fetchProtectedProfile(token);
      } else {
        showToast(data.error || "Código inválido", "error");
      }
    } catch (err) {
      showToast("Erro ao verificar código", "error");
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("printweb_token");
    if (savedToken) {
      setToken(savedToken);
      fetchProtectedProfile(savedToken);
    } else {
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

    window.addEventListener('printweb_token_refreshed', handleTokenRefreshed);
    window.addEventListener('printweb_unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('printweb_token_refreshed', handleTokenRefreshed);
      window.removeEventListener('printweb_unauthorized', handleUnauthorized);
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
    handleAuthSubmit,
    handleRequestVerification,
    handleVerifyCode,
    fetchProtectedProfile
  };
}
