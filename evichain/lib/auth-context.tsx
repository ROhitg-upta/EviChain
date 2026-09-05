"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

import {
  getServerSessionSnapshot,
  getSessionSnapshot,
  subscribeToSession,
  writeSession,
} from "@/lib/session-store";

export type UserRole = "Administrator" | "Investigator" | "Auditor";

export type CurrentUser = {
  name: string;
  email: string;
  role: UserRole;
  initials: string;
};

type AuthContextValue = {
  user: CurrentUser | null;
  signIn: (email: string, role: UserRole) => void;
  signOut: () => void;
  canEdit: boolean;
};

const ROLE_NAMES: Record<UserRole, string> = {
  Administrator: "Case Administrator",
  Investigator: "Lead Investigator",
  Auditor: "Independent Auditor",
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseUser(raw: string | null): CurrentUser | null {
  if (!raw) return null;

  try {
    return JSON.parse(raw) as CurrentUser;
  } catch {
    return null;
  }
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(
    subscribeToSession,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );

  const user = useMemo(() => parseUser(raw), [raw]);

  const signIn = useCallback((email: string, role: UserRole) => {
    const name = ROLE_NAMES[role];

    const nextUser: CurrentUser = {
      name,
      email,
      role,
      initials: initialsOf(name),
    };

    writeSession(JSON.stringify(nextUser));
  }, []);

  const signOut = useCallback(() => writeSession(null), []);

  const value = useMemo(
    () => ({
      user,
      signIn,
      signOut,
      canEdit: user?.role !== "Auditor",
    }),
    [user, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
