"use client";

import type { User as SupabaseUser } from "@supabase/supabase-js";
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
import { MOCK_USER, MOCK_USER_ID, MOCK_AVATAR } from "@/lib/db/mock-data";
import { isSupabaseEnabled } from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const SESSION_KEY = "debatemaster_session_v1";

type SessionUser = UserProfile;

type AuthResult = { error: string | null };

type AppContextValue = {
  user: SessionUser | null;
  loading: boolean;
  debates: DebateRecord[];
  refreshDebates: () => Promise<void>;
  signIn: (username: string, password: string) => Promise<AuthResult>;
  signUp: (username: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  saveDebate: (record: DebateRecord) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

function profileFromSupabaseUser(authUser: SupabaseUser): UserProfile {
  const meta = authUser.user_metadata as Record<string, unknown> | undefined;
  const usernameFromMeta =
    typeof meta?.username === "string" ? meta.username : undefined;
  const email = authUser.email ?? "";
  return {
    id: authUser.id,
    username:
      usernameFromMeta?.trim() ||
      (email.includes("@") ? email.split("@")[0] : "User") ||
      "User",
    email,
    avatarUrl:
      typeof meta?.avatar_url === "string" && meta.avatar_url
        ? meta.avatar_url
        : MOCK_AVATAR,
    rankLabel:
      typeof meta?.rank_label === "string" && meta.rank_label
        ? meta.rank_label
        : "Novice",
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [debates, setDebates] = useState<DebateRecord[]>([]);
  const supabaseMode = useMemo(() => isSupabaseEnabled(), []);
  const supabase = useMemo(
    () => (supabaseMode ? createBrowserSupabaseClient() : null),
    [supabaseMode],
  );
  const repo = useMemo(() => getDebateRepository(), []);

  useEffect(() => {
    if (!supabaseMode) {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) setUser(JSON.parse(raw) as SessionUser);
      } catch {
        localStorage.removeItem(SESSION_KEY);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function applySession(session: { user: SupabaseUser } | null) {
      if (cancelled) return;
      if (!session?.user) {
        setUser(null);
        setDebates([]);
        setLoading(false);
        return;
      }
      const row = await repo.getUserProfile(session.user.id);
      if (cancelled) return;
      setUser(row ?? profileFromSupabaseUser(session.user));
      setLoading(false);
    }

    void supabase.auth.getSession().then(({ data: { session } }) => {
      void applySession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [repo, supabase, supabaseMode]);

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
    async (username: string, password: string): Promise<AuthResult> => {
      if (password.length < 1) {
        return { error: "Password is required." };
      }

      if (!supabaseMode) {
        const session: SessionUser = {
          ...MOCK_USER,
          username: username.trim() || MOCK_USER.username,
          email: MOCK_USER.email,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setUser(session);
        return { error: null };
      }

      if (!supabase) return { error: "Supabase client is not available." };

      const email = username.trim().toLowerCase();
      if (!email.includes("@")) {
        return {
          error: "Sign in with your email address (include an @ symbol).",
        };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    },
    [supabase, supabaseMode],
  );

  const signUp = useCallback(
    async (
      username: string,
      email: string,
      password: string,
    ): Promise<AuthResult> => {
      if (password.length < 6 || !email.includes("@")) {
        return { error: "Enter a valid email and a password of at least 6 characters." };
      }

      if (!supabaseMode) {
        const session: SessionUser = {
          ...MOCK_USER,
          id: MOCK_USER_ID,
          username: username.trim(),
          email: email.trim().toLowerCase(),
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setUser(session);
        return { error: null };
      }

      if (!supabase) return { error: "Supabase client is not available." };

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { username: username.trim() },
        },
      });

      if (error) {
        return { error: error.message };
      }

      if (data.user && !data.session) {
        return {
          error:
            "Account created. Check your email to confirm your address before signing in.",
        };
      }

      return { error: null };
    },
    [supabase, supabaseMode],
  );

  const signOut = useCallback(async () => {
    localStorage.removeItem(SESSION_KEY);
    setDebates([]);
    if (supabaseMode && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  }, [supabase, supabaseMode]);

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
