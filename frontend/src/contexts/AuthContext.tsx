import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchWithAuth } from '../services/api';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  emailVerified: boolean;
  isPremium: boolean;
  aiUsageCount: number;
  subscriptionExpiresAt?: string;
}

interface AuthContextData {
  isAuthenticated: boolean;
  isInitializing: boolean;
  userEmail: string | null;
  username: string | null;
  userProfile: UserProfile | null;
  showLanding: boolean;
  setShowLanding: (val: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (val: boolean) => void;
  authMode: "login" | "register" | "forgot" | "reset";
  setAuthMode: (val: "login" | "register" | "forgot" | "reset") => void;
  authEmail: string;
  setAuthEmail: (val: string) => void;
  serverOtpHint: string | null;
  setServerOtpHint: (val: string | null) => void;
  login: () => void;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot" | "reset">("login");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [serverOtpHint, setServerOtpHint] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      const res = await fetchWithAuth("/me");
      if (res.ok) {
        const data = await res.json();
        // O endpoint /me retorna o perfil diretamente ou dentro da propriedade "user"
        const profileData = data.user || data; 
        
        setIsAuthenticated(true);
        setUserProfile(profileData);
        setUserEmail(profileData.email);
        setUsername(profileData.username);
        setShowLanding(false);
      } else {
        throw new Error("Não autenticado");
      }
    } catch (err) {
      console.log("Sessão não encontrada ou expirada.");
      handleLocalLogout();
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = () => {
    setIsAuthenticated(true);
    fetchProfile();
  };

  const handleLocalLogout = () => {
    setIsAuthenticated(false);
    setUserProfile(null);
    setUserEmail(null);
    setUsername(null);
    setShowLanding(true);
  }

  const logout = async () => {
    try {
      await fetchWithAuth("/logout", { method: "POST" });
    } catch (e) {
      console.error("Erro ao fazer logout no servidor", e);
    }
    handleLocalLogout();
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated, isInitializing, userEmail, username, userProfile,
      showLanding, setShowLanding,
      authModalOpen, setAuthModalOpen,
      authMode, setAuthMode,
      authEmail, setAuthEmail,
      serverOtpHint, setServerOtpHint,
      login, logout, fetchProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
