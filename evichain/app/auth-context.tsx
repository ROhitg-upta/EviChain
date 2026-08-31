"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type UserRole = "Administrator" | "Investigator" | "Auditor";

export type CurrentUser = {
  name: string;
  email: string;
  role: UserRole;
  initials: string;
};

type AuthContextValue = {
  user: CurrentUser | null;
  loading: boolean;
  signIn: (email: string, role: UserRole) => void;
  signOut: () => void;
  canEdit: boolean;
};

const AUTH_KEY = "evichain-session-v1";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = window.sessionStorage.getItem(AUTH_KEY);

    if (stored) {
      try {
        setUser(JSON.parse(stored) as CurrentUser);
      } catch {
        window.sessionStorage.removeItem(AUTH_KEY);
      }
    }

    setLoading(false);
  }, []);

  function signIn(email: string, role: UserRole) {
    const name =
      role === "Administrator"
        ? "Case Administrator"
        : role === "Investigator"
          ? "Lead Investigator"
          : "Independent Auditor";

    const nextUser: CurrentUser = {
      name,
      email,
      role,
      initials: name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };

    window.sessionStorage.setItem(AUTH_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function signOut() {
    window.sessionStorage.removeItem(AUTH_KEY);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signOut,
      canEdit: user?.role !== "Auditor",
    }),
    [user, loading],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}