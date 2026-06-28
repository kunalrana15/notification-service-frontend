"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AuthState {
  apiKey: string | null;
  tenantName: string;
  isAuthenticated: boolean;
  login: (key: string, name: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState>({
  apiKey: null,
  tenantName: "",
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("naas_api_key");
    const name = localStorage.getItem("naas_tenant_name");
    if (stored) { setApiKey(stored); setTenantName(name || "My Workspace"); }
  }, []);

  const login = (key: string, name: string) => {
    localStorage.setItem("naas_api_key", key);
    localStorage.setItem("naas_tenant_name", name);
    setApiKey(key);
    setTenantName(name);
  };

  const logout = () => {
    localStorage.removeItem("naas_api_key");
    localStorage.removeItem("naas_tenant_name");
    setApiKey(null);
    setTenantName("");
  };

  return (
    <AuthContext.Provider value={{ apiKey, tenantName, isAuthenticated: !!apiKey, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
