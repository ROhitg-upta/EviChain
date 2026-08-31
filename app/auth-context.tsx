"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ReactNode } from "react";
import { login, register } from "@/lib/api";

export type UserRole =
  | "Administrator"
  | "Investigator"
  | "Auditor"
  | "Custodian";

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  initials: string;
};

type AuthContextValue = {
  user: CurrentUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ) => Promise<void>;
  signOut: () => void;
  canEdit: boolean;
  accessToken: string | null;
};

const AUTH_KEY = "evichain-session-v1";
const TOKEN_KEY = "evichain-token-v1";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = window.localStorage.getItem(AUTH_KEY);
      const storedToken = window.localStorage.getItem(TOKEN_KEY);

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser) as CurrentUser);
        setAccessToken(storedToken);
      }
    } catch {
      window.localStorage.removeItem(AUTH_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  async function signIn(email: string, password: string) {
    const response = await login(email, password);

    const nextUser: CurrentUser = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      role: response.user.role as UserRole,
      initials: response.user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };

    window.localStorage.setItem(AUTH_KEY, JSON.stringify(nextUser));
    window.localStorage.setItem(TOKEN_KEY, response.accessToken);

    setUser(nextUser);
    setAccessToken(response.accessToken);
  }

  async function signUp(
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ) {
    const response = await register(email, password, name, role);

    const nextUser: CurrentUser = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      role: response.user.role as UserRole,
      initials: response.user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };

    window.localStorage.setItem(AUTH_KEY, JSON.stringify(nextUser));
    window.localStorage.setItem(TOKEN_KEY, response.accessToken);

    setUser(nextUser);
    setAccessToken(response.accessToken);
  }

  function signOut() {
    window.localStorage.removeItem(AUTH_KEY);
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setAccessToken(null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      canEdit: user?.role !== "Auditor",
      accessToken,
    }),
    [user, loading, accessToken],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}