// src/services/api.ts

// Fallback no-ops para evitar quebrar importações de outros arquivos
export const getAuthToken = () => null;
export const setAuthToken = (token: string) => {};
export const clearAuthToken = () => {};

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = localStorage.getItem('printweb_token');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
    credentials: "include", // <-- Crucial para HttpOnly Cookies
  };

  const response = await fetch(endpoint, config);
  return response;
};
