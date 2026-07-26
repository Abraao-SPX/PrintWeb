import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ThemeContextData {
  isAppDarkMode: boolean;
  setIsAppDarkMode: (val: boolean) => void;
  selectedTheme: string;
  setSelectedTheme: (val: string) => void;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextData | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [selectedTheme, setSelectedTheme] = useState<string>("classic");
  
  const [isAppDarkMode, setIsAppDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("printweb_darkmode") === "true";
  });

  useEffect(() => {
    if (isAppDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isAppDarkMode]);

  const toggleDarkMode = () => {
    const newVal = !isAppDarkMode;
    setIsAppDarkMode(newVal);
    localStorage.setItem("printweb_darkmode", newVal.toString());
  };

  return (
    <ThemeContext.Provider value={{
      isAppDarkMode, setIsAppDarkMode,
      selectedTheme, setSelectedTheme,
      toggleDarkMode
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
