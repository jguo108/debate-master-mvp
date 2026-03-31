import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseEnabled, requireSupabaseEnv } from "@/lib/supabase/config";
import type { DebateRepository } from "./repository";
import { createMockRepository } from "./mock-repository";
import { createSupabaseRepository } from "./supabase-repository";

/**
 * Single switch point for backend:
 * - Mock: localStorage (NEXT_PUBLIC_USE_SUPABASE not "true" or env incomplete)
 * - Supabase: Postgres via anon client + RLS (requires real auth session for writes)
 */
export function getDebateRepository(): DebateRepository {
  if (isSupabaseEnabled()) {
    const { url, anonKey } = requireSupabaseEnv();
    return createSupabaseRepository(createBrowserClient(url, anonKey));
  }
  return createMockRepository();
}

export type { DebateRepository } from "./repository";
export * from "./types";
