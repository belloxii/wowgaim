"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface UserProfile {
  id: string; email: string; username: string; displayName: string;
  avatarUrl: string | null; bio: string | null; role?: 'USER'|'ADMIN'; createdAt: string;
}
interface AuthContextValue {
  user: UserProfile | null; accessToken: string | null; loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: { email: string; username: string; displayName: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (input: { displayName?: string; bio?: string }) => Promise<void>;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const acceptSession = useCallback((payload: { accessToken: string; user: UserProfile }) => {
    setAccessToken(payload.accessToken); setUser(payload.user);
  }, []);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    const response = await fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" });
    if (!response.ok) { setAccessToken(null); setUser(null); return null; }
    const payload = await response.json();
    acceptSession(payload);
    return payload.accessToken as string;
  }, [acceptSession]);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        await refreshSession();
      } catch {
        // A missing or expired refresh session simply leaves the user signed out.
      } finally {
        if (active) setLoading(false);
      }
    };
    void restoreSession();
    return () => { active = false; };
  }, [refreshSession]);

  const login = useCallback(async (identifier: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? "Unable to sign in.");
    acceptSession(payload);
  }, [acceptSession]);

  const register = useCallback(async (input: { email: string; username: string; displayName: string; password: string }) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? "Unable to create your account.");
    acceptSession(payload);
  }, [acceptSession]);

  const logout = useCallback(async () => {
    await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" });
    setAccessToken(null); setUser(null);
  }, []);

  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const send = (token: string | null) => {
      const headers = new Headers(init.headers);
      headers.set("Content-Type", "application/json");
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(`${API_URL}${path}`, { ...init, credentials: "include", headers });
    };
    let response = await send(accessToken);
    if (response.status === 401) {
      const refreshedToken = await refreshSession();
      if (refreshedToken) response = await send(refreshedToken);
    }
    const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(payload?.message) ? payload.message.join(" ") : payload?.message;
      throw new Error(message ?? "The request could not be completed.");
    }
    return payload as T;
  }, [accessToken, refreshSession]);

  const updateProfile = useCallback(async (input: { displayName?: string; bio?: string }) => {
    const updated = await request<UserProfile>("/users/me", { method: "PATCH", body: JSON.stringify(input) });
    setUser(updated);
  }, [request]);

  const value = useMemo(() => ({ user, accessToken, loading, login, register, logout, updateProfile, request }),
    [user, accessToken, loading, login, register, logout, updateProfile, request]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
