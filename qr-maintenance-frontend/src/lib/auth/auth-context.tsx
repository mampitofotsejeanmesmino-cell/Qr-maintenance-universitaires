"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { login as apiLogin, fetchMe } from "../api/auth";
import { STORAGE_KEYS } from "../api/config";
import { can, type Permission } from "../permissions";
import type { Utilisateur } from "../types";

interface AuthContextValue {
  user: Utilisateur | null;
  /** Vrai tant que le statut de session n'est pas encore résolu. */
  loading: boolean;
  login: (email: string, password: string) => Promise<Utilisateur>;
  logout: () => void;
  /** Met à jour le profil de l'utilisateur connecté (session locale + futur PATCH Django). */
  updateProfile: (patch: Partial<Utilisateur>) => void;
  /** Vérifie une permission du rôle connecté. */
  can: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [loading, setLoading] = useState(true);

  // Restaure la session conservée dans le navigateur. En mode démo, le profil
  // local est lu sans délai ; en mode API, la revalidation se fait en arrière-plan.
  useEffect(() => {
    let alive = true;
    fetchMe()
      .then((profile) => {
        if (alive && profile) setUser(profile);
      })
      .catch(() => {
        /* le profil local reste utilisé si la revalidation échoue */
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await apiLogin(email, password);
    localStorage.setItem(STORAGE_KEYS.token, session.access);
    localStorage.setItem(STORAGE_KEYS.refreshToken, session.refresh);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(session.user));
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
    setUser(null);
  }, []);

  const updateProfile = useCallback((patch: Partial<Utilisateur>) => {
    setUser((courant) => {
      if (!courant) return courant;
      const maj = { ...courant, ...patch };
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(maj));
      return maj;
    });
  }, []);

  const checkPermission = useCallback(
    (permission: Permission) => can(user?.role, permission),
    [user],
  );

  const value = useMemo(
    () => ({ user, loading, login, logout, updateProfile, can: checkPermission }),
    [user, loading, login, logout, updateProfile, checkPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  return context;
}
