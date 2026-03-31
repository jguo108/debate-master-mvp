"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getDebateRepository } from "@/lib/db";
import type { DebateRecord, UserProfile } from "@/lib/db/types";
import { MOCK_USER, MOCK_USER_ID } from "@/lib/db/mock-data";

const SESSION_KEY = "debatemaster_session_v1";

type SessionUser = UserProfile;

type AppContextValue = {
  user: SessionUser | null;
  loading: boolean;
  debates: DebateRecord[];
  refreshDebates: () => Promise<void>;
  signIn: (username: string, password: string) => void;
  signUp: (username: string, email: string, password: string) => void;
  signOut: () => void;
  saveDebate: (record: DebateRecord) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [debates, setDebates] = useState<DebateRecord[]>([]);
  const repo = useMemo(() => getDebateRepository(), []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshDebates = useCallback(async () => {
    if (!user) {
      setDebates([]);
      return;
    }
    const rows = await repo.listDebates(user.id);
    setDebates(rows);
  }, [repo, user]);

  useEffect(() => {
    void refreshDebates();
  }, [refreshDebates]);

  const signIn = useCallback(
    (username: string, password: string) => {
      if (password.length < 1) return;
      const session: SessionUser = {
        ...MOCK_USER,
        username: username.trim() || MOCK_USER.username,
        email: MOCK_USER.email,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);
    },
    [],
  );

  const signUp = useCallback(
    (username: string, email: string, password: string) => {
      if (password.length < 6 || !email.includes("@")) return;
      const session: SessionUser = {
        ...MOCK_USER,
        id: MOCK_USER_ID,
        username: username.trim(),
        email: email.trim().toLowerCase(),
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);
    },
    [],
  );

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setDebates([]);
  }, []);

  const saveDebate = useCallback(
    async (record: DebateRecord) => {
      await repo.saveDebate(record);
      await refreshDebates();
    },
    [repo, refreshDebates],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      loading,
      debates,
      refreshDebates,
      signIn,
      signUp,
      signOut,
      saveDebate,
    }),
    [
      user,
      loading,
      debates,
      refreshDebates,
      signIn,
      signUp,
      signOut,
      saveDebate,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
