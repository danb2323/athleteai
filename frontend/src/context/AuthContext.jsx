import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi } from "../api/authApi";
import { setAccessToken } from "../api/axiosClient";

const AuthContext = createContext(null);

// Holds the authenticated user and access token in memory (never in
// localStorage — that keeps the token out of reach of XSS). On page load we
// try the refresh cookie to silently restore the session.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((userData, token) => {
    setAccessToken(token);
    setUser(userData);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  // Restore session on first mount using the httpOnly refresh cookie.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await authApi.refresh();
        setAccessToken(data.data.accessToken);
        const me = await authApi.me();
        if (!cancelled) setUser(me.data.data.user);
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // The axios interceptor fires this event when a refresh fails entirely.
  useEffect(() => {
    const handler = () => clearSession();
    window.addEventListener("auth:logout", handler);
    return () => window.removeEventListener("auth:logout", handler);
  }, [clearSession]);

  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    applySession(data.data.user, data.data.accessToken);
    return data.data.user;
  };

  const register = async (payload) => {
    const { data } = await authApi.register(payload);
    applySession(data.data.user, data.data.accessToken);
    return data.data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  };

  const refreshUser = async () => {
    const me = await authApi.me();
    setUser(me.data.data.user);
    return me.data.data.user;
  };

  const value = { user, loading, login, register, logout, refreshUser, setUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
